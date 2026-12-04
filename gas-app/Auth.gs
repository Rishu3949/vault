/**
 * Invincible Vault - Identity, Session & Access Control Module
 * Deny-by-default server-side authorization. Never trusts client-supplied role or email.
 */

/**
 * Resolves the verified caller Google identity from Apps Script Session
 * or (if configured for cross-domain) a Google Identity Services ID token.
 */
function resolveVerifiedGoogleIdentity_(idToken) {
  let email = '';
  let subject = '';

  try {
    email = (Session.getActiveUser().getEmail() || '').toLowerCase().trim();
  } catch (e) {}

  // Optional GIS ID Token verification for cross-domain Google logins
  if (!email && idToken) {
    const gisClientId = getProps_().getProperty(VAULT_PROP_KEYS.GIS_CLIENT_ID) || '';
    if (gisClientId) {
      const resp = UrlFetchApp.fetch(
        'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken),
        { muteHttpExceptions: true }
      );
      if (resp.getResponseCode() === 200) {
        const claims = JSON.parse(resp.getContentText());
        const validIssuer = claims.iss === 'https://accounts.google.com' || claims.iss === 'accounts.google.com';
        const validAud = claims.aud === gisClientId;
        const notExpired = Number(claims.exp || 0) * 1000 > Date.now();
        const emailVerified = claims.email_verified === true || claims.email_verified === 'true';
        if (validIssuer && validAud && notExpired && emailVerified && claims.email) {
          email = String(claims.email).toLowerCase().trim();
          subject = String(claims.sub || '');
        }
      }
    }
  }

  return { email: email, subject: subject };
}

/**
 * Checks per-user rate limiting using ScriptCache.
 */
function enforceRateLimit_(email) {
  const cfg = getSystemConfigMap_();
  const maxRpm = Number(cfg.rate_limit_rpm || 120);
  const minuteBucket = Math.floor(Date.now() / 60000);
  const key = 'rl_' + email + '_' + minuteBucket;
  try {
    const cache = CacheService.getScriptCache();
    const cur = Number(cache.get(key) || 0) + 1;
    cache.put(key, String(cur), 65);
    if (cur > maxRpm) {
      throw new Error('RATE_LIMIT_EXCEEDED: Too many requests. Please wait a moment.');
    }
  } catch (e) {
    if (e.message.indexOf('RATE_LIMIT_EXCEEDED') === 0) throw e;
  }
}

/**
 * Authenticates the caller and returns { user, session, accessGrants }.
 * Verifies allowlist, active status, and active non-revoked server-side session.
 */
function authenticateRequest_(sessionToken, idToken) {
  if (!getDatabaseSheetId_()) {
    throw new Error('VAULT_NOT_INITIALIZED');
  }

  const identity = resolveVerifiedGoogleIdentity_(idToken);
  const ownerEmail = (Session.getEffectiveUser().getEmail() || '').toLowerCase().trim();
  const users = dbReadAll_('Users', true);
  let user = null;
  let activeSession = null;

  // 1. Honor an explicit active server-side session token first (e.g. Email+Password / OTP login)
  // so signing in as a specific COSMOS user is never overridden by another Google account in the browser.
  if (sessionToken) {
    const sessions = dbReadAll_('Sessions');
    const found = sessions.find(function (s) {
      return s.sessionId === sessionToken;
    });
    if (found) {
      if (found.status !== 'Active' || found.revokedAt) {
        throw new Error('SESSION_REVOKED: Your session was revoked. Please reload.');
      }
      if (new Date(found.expiresAt).getTime() <= Date.now()) {
        throw new Error('SESSION_EXPIRED: Your session expired. Please reload.');
      }
      user = users.find(function (u) { return u.id === found.userId; }) || null;
      if (user) {
        activeSession = found;
      }
    }
  }

  // 2. Fallback to verified Google identity when no explicit COSMOS session token is present
  if (!user && identity.email) {
    user = users.find(function (u) {
      return u.email.toLowerCase() === identity.email;
    });
    // Self-heal verified deployment owner row if an earlier schema update shifted columns
    if (user && ownerEmail && identity.email === ownerEmail && (user.status !== 'Active' || user.role !== VAULT_ROLES.SUPER_ADMIN)) {
      user = dbUpdateByKey_('Users', 'id', user.id, {
        role: VAULT_ROLES.SUPER_ADMIN,
        status: 'Active',
        googleSubject: (user.googleSubject === VAULT_ROLES.SUPER_ADMIN ? '' : user.googleSubject),
        createdAt: (user.createdAt === 'Active' ? vaultNowIso_() : user.createdAt),
        createdBy: (user.createdAt === 'Active' ? 'bootstrap' : user.createdBy),
        updatedAt: vaultNowIso_()
      });
    }
  }

  if (!user) {
    writeAuditLog_({
      actorEmail: identity.email || 'anonymous',
      actorRole: 'Unknown',
      action: 'AUTH_LOGIN_DENIED',
      targetType: 'Session',
      result: 'DENY',
      details: { reason: 'Email not on allowlist or unverified identity' }
    });
    throw new Error('UNAUTHORIZED: Your Google account (' + (identity.email || 'unknown') + ') is not on the COSMOS allowlist.');
  }

  if (user.status !== 'Active') {
    writeAuditLog_({
      actorEmail: user.email,
      actorRole: user.role,
      action: 'AUTH_INACTIVE_USER_DENIED',
      targetType: 'User',
      targetId: user.id,
      result: 'DENY'
    });
    throw new Error('UNAUTHORIZED: Account is suspended or offboarded.');
  }

  // Bind Google subject on first Google-verified login for identity stability (only if email matches!)
  if (identity.email && identity.email === user.email.toLowerCase() && identity.subject && !user.googleSubject) {
    dbUpdateByKey_('Users', 'id', user.id, {
      googleSubject: identity.subject,
      lastLoginAt: vaultNowIso_(),
      updatedAt: vaultNowIso_()
    });
  }

  enforceRateLimit_(user.email);

  if (!activeSession) {
    const cfg = getSystemConfigMap_();
    const ttlHours = Number(cfg.session_ttl_hours || 12);
    const nowMs = Date.now();
    activeSession = {
      sessionId: vaultUuid_(),
      userId: user.id,
      email: user.email,
      role: user.role,
      issuedAt: new Date(nowMs).toISOString(),
      expiresAt: new Date(nowMs + ttlHours * 3600 * 1000).toISOString(),
      revokedAt: '',
      ipHint: 'GAS-WebApp',
      status: 'Active'
    };
    dbInsert_('Sessions', activeSession);
    dbUpdateByKey_('Users', 'id', user.id, { lastLoginAt: vaultNowIso_() });
  }

  const nowIso = vaultNowIso_();
  const grants = dbReadAll_('User_Access').filter(function (g) {
    if (g.userId !== user.id || g.status !== 'Active') return false;
    if (g.expiresAt && g.expiresAt < nowIso) return false;
    return true;
  });

  return {
    user: user,
    session: activeSession,
    accessGrants: grants
  };
}

/**
 * Asserts the caller has one of the allowed roles; logs denied attempts.
 */
function assertRole_(sessionToken, allowedRoles, idToken) {
  const ctx = authenticateRequest_(sessionToken, idToken);
  if (allowedRoles.indexOf(ctx.user.role) < 0) {
    writeAuditLog_({
      actorEmail: ctx.user.email,
      actorRole: ctx.user.role,
      action: 'AUTH_ROLE_DENIED',
      targetType: 'API',
      result: 'DENY',
      details: { requiredRoles: allowedRoles }
    });
    throw new Error('FORBIDDEN: Insufficient role privileges.');
  }
  return ctx;
}

/**
 * Checks whether a user context has permission for a company/department/action.
 * Deny by default.
 */
function hasAccessToCompany_(ctx, companyId, requiredAction, departmentName, isConfidential, isMis) {
  if (ctx.user.role === VAULT_ROLES.SUPER_ADMIN) return true;

  const grants = ctx.accessGrants || [];
  for (let i = 0; i < grants.length; i++) {
    const g = grants[i];
    if (g.companyId !== companyId && g.companyId !== '*') continue;
    if (isConfidential && g.canViewConfidential !== 'true' && ctx.user.role !== VAULT_ROLES.CO_FOUNDER) {
      continue;
    }
    if (isMis && g.canViewMis !== 'true') continue;
    if (requiredAction === 'download' && g.canDownload !== 'true') continue;

    let actions = [];
    try { actions = JSON.parse(g.actionsJson || '[]'); } catch (e) {}
    if (actions.indexOf('*') >= 0 || actions.indexOf(requiredAction) >= 0) {
      if (!departmentName || g.scopeType === 'COMPANY_FULL' || !g.departmentId || g.departmentId === departmentName) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Asserts company-level access or logs DENY and throws.
 */
function assertCompanyAccess_(ctx, companyId, requiredAction, departmentName, isConfidential, isMis) {
  if (!hasAccessToCompany_(ctx, companyId, requiredAction, departmentName, isConfidential, isMis)) {
    writeAuditLog_({
      actorEmail: ctx.user.email,
      actorRole: ctx.user.role,
      action: 'ACCESS_DENIED_' + String(requiredAction || 'READ').toUpperCase(),
      targetType: 'Company',
      targetId: companyId,
      companyId: companyId,
      result: 'DENY',
      details: { departmentName: departmentName || '', isConfidential: !!isConfidential, isMis: !!isMis }
    });
    throw new Error('FORBIDDEN: You do not have ' + requiredAction + ' access for this company scope.');
  }
}

/**
 * Revokes all active sessions for a user (used on offboarding or permission change).
 */
function revokeUserSessions_(userId, actorEmail) {
  const sessions = dbReadAll_('Sessions', true);
  const now = vaultNowIso_();
  let changed = false;
  const updated = sessions.map(function (s) {
    if (s.userId === userId && s.status === 'Active') {
      changed = true;
      return Object.assign({}, s, { status: 'Revoked', revokedAt: now });
    }
    return s;
  });
  if (changed) {
    dbReplaceAll_('Sessions', updated);
    writeAuditLog_({
      actorEmail: actorEmail,
      actorRole: VAULT_ROLES.SUPER_ADMIN,
      action: 'SESSION_REVOKED',
      targetType: 'User',
      targetId: userId,
      result: 'ALLOW'
    });
  }
}

/**
 * Generates a strong 6-digit OTP using SHA-256 over UUID + timestamp.
 */
function generateOtpCode_() {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, vaultUuid_() + '|' + Date.now());
  const num = Math.abs(((bytes[0] & 0xff) << 24) | ((bytes[1] & 0xff) << 16) | ((bytes[2] & 0xff) << 8) | (bytes[3] & 0xff));
  return String(num % 1000000).padStart(6, '0');
}

function hashOtp_(email, code) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, email + '::' + String(code).trim());
  return bytes.map(function (b) {
    const v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

/**
 * Issues a new server-side session for a verified active user.
 */
function createServerSession_(user) {
  const cfg = getSystemConfigMap_();
  const ttlHours = Number(cfg.session_ttl_hours || 12);
  const nowMs = Date.now();
  const sess = {
    sessionId: vaultUuid_(),
    userId: user.id,
    email: user.email,
    role: user.role,
    issuedAt: new Date(nowMs).toISOString(),
    expiresAt: new Date(nowMs + ttlHours * 3600 * 1000).toISOString(),
    revokedAt: '',
    ipHint: 'GAS-WebApp',
    status: 'Active'
  };
  dbInsert_('Sessions', sess);
  dbUpdateByKey_('Users', 'id', user.id, { lastLoginAt: vaultNowIso_() });
  return sess;
}

/**
 * Sends a 6-digit OTP to an allowlisted user's email for cross-domain verification.
 * Never reveals allowlist membership to callers; logs denied requests in Audit_Logs.
 */
function apiRequestLoginOtp(emailInput) {
  if (!getDatabaseSheetId_()) throw new Error('VAULT_NOT_INITIALIZED');
  const email = String(emailInput || '').toLowerCase().trim();
  if (!email || email.indexOf('@') < 1) {
    throw new Error('Please enter a valid email address.');
  }

  enforceRateLimit_(email);

  const users = dbReadAll_('Users', true);
  const user = users.find(function (u) { return u.email.toLowerCase() === email; });

  if (!user || user.status !== 'Active') {
    writeAuditLog_({
      actorEmail: email,
      actorRole: 'Unknown',
      action: 'AUTH_OTP_DENIED',
      targetType: 'Session',
      result: 'DENY',
      details: { reason: user ? 'User suspended' : 'Not on allowlist' }
    });
    return {
      sent: true,
      message: 'If your email is on the COSMOS allowlist, a 6-digit verification code has been sent to your inbox.'
    };
  }

  const code = generateOtpCode_();
  const cacheKey = 'vault_otp_' + email;
  const payload = {
    hash: hashOtp_(email, code),
    userId: user.id,
    attempts: 0
  };
  CacheService.getScriptCache().put(cacheKey, JSON.stringify(payload), 600);

  MailApp.sendEmail(
    user.email,
    'COSMOS — Your 6-Digit Sign-In Code',
    'Hello ' + user.fullName + ',\n\n' +
    'Your COSMOS verification code is: ' + code + '\n\n' +
    'This code expires in 10 minutes. Do not share it with anyone.\n' +
    'If you did not request this login, please notify the Super Admin immediately.'
  );

  writeAuditLog_({
    actorEmail: user.email,
    actorRole: user.role,
    action: 'AUTH_OTP_SENT',
    targetType: 'Session',
    targetId: user.id,
    result: 'ALLOW'
  });

  return {
    sent: true,
    message: 'If your email is on the Invincible Vault allowlist, a 6-digit verification code has been sent to your inbox.'
  };
}

/**
 * Verifies the 6-digit OTP and returns full authenticated workspace state.
 */
function apiVerifyLoginOtp(emailInput, codeInput) {
  if (!getDatabaseSheetId_()) throw new Error('VAULT_NOT_INITIALIZED');
  const email = String(emailInput || '').toLowerCase().trim();
  const code = String(codeInput || '').trim();
  if (!email || !code) throw new Error('Email and verification code are required.');

  enforceRateLimit_(email);

  const cache = CacheService.getScriptCache();
  const cacheKey = 'vault_otp_' + email;
  const raw = cache.get(cacheKey);
  if (!raw) {
    throw new Error('Verification code expired or not requested. Please request a new code.');
  }

  const record = JSON.parse(raw);
  if (record.attempts >= 5) {
    cache.remove(cacheKey);
    throw new Error('Too many incorrect attempts. Please request a new code.');
  }

  if (hashOtp_(email, code) !== record.hash) {
    record.attempts += 1;
    cache.put(cacheKey, JSON.stringify(record), 600);
    writeAuditLog_({
      actorEmail: email,
      actorRole: 'Unknown',
      action: 'AUTH_OTP_INVALID',
      targetType: 'Session',
      result: 'DENY',
      details: { attempts: record.attempts }
    });
    throw new Error('Invalid verification code. Please try again.');
  }

  cache.remove(cacheKey);
  const user = dbReadAll_('Users', true).find(function (u) {
    return u.id === record.userId && u.status === 'Active';
  });
  if (!user) throw new Error('Account is no longer active.');

  const sess = createServerSession_(user);
  writeAuditLog_({
    actorEmail: user.email,
    actorRole: user.role,
    action: 'AUTH_OTP_LOGIN_SUCCESS',
    targetType: 'Session',
    targetId: sess.sessionId,
    result: 'ALLOW'
  });

  return apiGetWorkspaceState(sess.sessionId, '');
}

/**
 * Signs out the current user by revoking their active server-side session.
 */
function apiLogout(sessionToken) {
  if (!sessionToken || !getDatabaseSheetId_()) return { ok: true };
  const now = vaultNowIso_();
  const updated = dbUpdateByKey_('Sessions', 'sessionId', sessionToken, {
    status: 'Revoked',
    revokedAt: now
  });
  if (updated) {
    writeAuditLog_({
      actorEmail: updated.email,
      actorRole: updated.role,
      action: 'AUTH_LOGOUT',
      targetType: 'Session',
      targetId: sessionToken,
      result: 'ALLOW'
    });
  }
  return { ok: true };
}

/**
 * Computes a salted, iterated SHA-256 password hash (salt$hex).
 */
function hashPassword_(password, existingSalt) {
  const salt = existingSalt || vaultUuid_().replace(/-/g, '').slice(0, 16);
  let acc = salt + '::' + String(password);
  for (let i = 0; i < 120; i++) {
    const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, acc);
    acc = bytes.map(function (b) {
      const v = (b < 0 ? b + 256 : b).toString(16);
      return v.length === 1 ? '0' + v : v;
    }).join('');
  }
  return salt + '$' + acc;
}

/**
 * Verifies a plaintext password against a stored salt$hash string.
 */
function verifyPassword_(password, storedHash) {
  if (!storedHash || storedHash.indexOf('$') < 1) return false;
  const parts = storedHash.split('$');
  const expected = hashPassword_(password, parts[0]);
  return expected === storedHash;
}

/**
 * Strips sensitive fields from a User record before sending to browser.
 */
function sanitizeUser_(u) {
  if (!u) return null;
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    phone: u.phone || '',
    role: u.role,
    hasPassword: !!(u.passwordHash && u.passwordHash.indexOf('$') > 0),
    status: u.status,
    lastLoginAt: u.lastLoginAt,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
    createdBy: u.createdBy
  };
}

/**
 * Verifies Google reCAPTCHA v2 token if both site & secret keys are configured.
 */
function verifyRecaptchaIfEnabled_(recaptchaToken) {
  const props = getProps_();
  const siteKey = props.getProperty(VAULT_PROP_KEYS.RECAPTCHA_SITE_KEY) || '';
  const secretKey = props.getProperty(VAULT_PROP_KEYS.RECAPTCHA_SECRET_KEY) || '';
  if (!siteKey || !secretKey) return;

  if (!recaptchaToken) {
    throw new Error('CAPTCHA_REQUIRED: Please complete the "I\'m not a robot" verification.');
  }

  const resp = UrlFetchApp.fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'post',
    payload: {
      secret: secretKey,
      response: String(recaptchaToken)
    },
    muteHttpExceptions: true
  });
  if (resp.getResponseCode() !== 200) {
    throw new Error('CAPTCHA_ERROR: Unable to verify reCAPTCHA with Google.');
  }
  const body = JSON.parse(resp.getContentText() || '{}');
  if (!body.success) {
    throw new Error('CAPTCHA_FAILED: Human verification failed. Please retry.');
  }
}

/**
 * Standard Email + Password sign-in for allowlisted active users.
 * Enforces optional reCAPTCHA v2, 5-attempt brute-force lockout (15 min) and issues a server-side session.
 */
function apiLoginWithPassword(emailInput, passwordInput, recaptchaToken) {
  if (!getDatabaseSheetId_()) throw new Error('VAULT_NOT_INITIALIZED');
  verifyRecaptchaIfEnabled_(recaptchaToken);
  const email = String(emailInput || '').toLowerCase().trim();
  const password = String(passwordInput || '');
  if (!email || !password) {
    throw new Error('Email and password are required.');
  }

  enforceRateLimit_(email);

  const cache = CacheService.getScriptCache();
  const lockKey = 'pw_lock_' + email;
  const failKey = 'pw_fail_' + email;
  if (cache.get(lockKey)) {
    throw new Error('ACCOUNT_LOCKED: Too many failed sign-in attempts. Try again in 15 minutes or reset via Email OTP.');
  }

  const users = dbReadAll_('Users', true);
  const user = users.find(function (u) { return u.email.toLowerCase() === email; });

  if (!user || user.status !== 'Active') {
    const reqs = dbReadAll_('Access_Requests', true);
    const pending = reqs.find(function (r) { return r.email.toLowerCase() === email && r.status === 'Pending'; });
    writeAuditLog_({
      actorEmail: email,
      actorRole: 'Unknown',
      action: 'AUTH_PASSWORD_DENIED',
      targetType: 'Session',
      result: 'DENY',
      details: { reason: pending ? 'Request pending approval' : (user ? 'Account suspended' : 'Not allowlisted') }
    });
    if (pending) {
      throw new Error('PENDING_APPROVAL: Your access request is awaiting Super Admin approval.');
    }
    throw new Error('INVALID_CREDENTIALS: Invalid email or password, or account not yet approved.');
  }

  if (!user.passwordHash) {
    throw new Error('PASSWORD_NOT_SET: Click "Forgot / Set Password?" below to set your password via one-time email verification.');
  }

  if (!verifyPassword_(password, user.passwordHash)) {
    const fails = Number(cache.get(failKey) || 0) + 1;
    cache.put(failKey, String(fails), 900);
    if (fails >= 5) {
      cache.put(lockKey, '1', 900);
      writeAuditLog_({
        actorEmail: email,
        actorRole: user.role,
        action: 'AUTH_LOCKOUT',
        targetType: 'User',
        targetId: user.id,
        result: 'DENY',
        details: { failedAttempts: fails }
      });
      throw new Error('ACCOUNT_LOCKED: 5 failed attempts. Locked for 15 minutes.');
    }
    writeAuditLog_({
      actorEmail: email,
      actorRole: user.role,
      action: 'AUTH_PASSWORD_FAILED',
      targetType: 'User',
      targetId: user.id,
      result: 'DENY',
      details: { attempt: fails }
    });
    throw new Error('INVALID_CREDENTIALS: Invalid email or password.');
  }

  cache.remove(failKey);
  cache.remove(lockKey);

  const sess = createServerSession_(user);
  writeAuditLog_({
    actorEmail: user.email,
    actorRole: user.role,
    action: 'AUTH_PASSWORD_LOGIN_SUCCESS',
    targetType: 'Session',
    targetId: sess.sessionId,
    result: 'ALLOW'
  });

  return apiGetWorkspaceState(sess.sessionId, '');
}

/**
 * Sets or resets a password using a valid 6-digit Email OTP, then signs the user in.
 */
function apiResetPasswordWithOtp(emailInput, codeInput, newPasswordInput) {
  if (!getDatabaseSheetId_()) throw new Error('VAULT_NOT_INITIALIZED');
  const email = String(emailInput || '').toLowerCase().trim();
  const code = String(codeInput || '').trim();
  const newPassword = String(newPasswordInput || '');

  if (!email || !code) throw new Error('Email and 6-digit verification code are required.');
  if (newPassword.length < 8) throw new Error('New password must be at least 8 characters.');

  enforceRateLimit_(email);
  const cache = CacheService.getScriptCache();
  const cacheKey = 'vault_otp_' + email;
  const raw = cache.get(cacheKey);
  if (!raw) throw new Error('Verification code expired or not requested.');

  const record = JSON.parse(raw);
  if (record.attempts >= 5) {
    cache.remove(cacheKey);
    throw new Error('Too many incorrect attempts. Please request a new code.');
  }
  if (hashOtp_(email, code) !== record.hash) {
    record.attempts += 1;
    cache.put(cacheKey, JSON.stringify(record), 600);
    throw new Error('Invalid verification code.');
  }

  cache.remove(cacheKey);
  cache.remove('pw_fail_' + email);
  cache.remove('pw_lock_' + email);

  const user = dbReadAll_('Users', true).find(function (u) {
    return u.id === record.userId && u.status === 'Active';
  });
  if (!user) throw new Error('Account is not active.');

  const hashed = hashPassword_(newPassword);
  dbUpdateByKey_('Users', 'id', user.id, {
    passwordHash: hashed,
    updatedAt: vaultNowIso_()
  });
  revokeUserSessions_(user.id, user.email);

  const sess = createServerSession_(user);
  writeAuditLog_({
    actorEmail: user.email,
    actorRole: user.role,
    action: 'AUTH_PASSWORD_SET_VIA_OTP',
    targetType: 'User',
    targetId: user.id,
    result: 'ALLOW'
  });

  return apiGetWorkspaceState(sess.sessionId, '');
}

/**
 * Submits a new "Request Access" (Sign Up) application into Pending Approval queue.
 * Zero-trust: NEVER grants immediate access. Cannot request Super Admin role.
 */
function apiSubmitAccessRequest(payload) {
  if (!getDatabaseSheetId_()) throw new Error('VAULT_NOT_INITIALIZED');
  if (!payload) throw new Error('Invalid request payload.');
  verifyRecaptchaIfEnabled_(payload.recaptchaToken);

  const fullName = String(payload.fullName || '').trim();
  const phone = String(payload.phone || '').trim();
  const email = String(payload.email || '').toLowerCase().trim();
  const password = String(payload.password || '');
  const location = String(payload.location || '').trim();
  const designation = String(payload.designation || '').trim();
  const requestedRole = String(payload.requestedRole || VAULT_ROLES.CONTRIBUTOR).trim();
  const companies = Array.isArray(payload.requestedCompanies) ? payload.requestedCompanies : [];
  const departments = Array.isArray(payload.requestedDepartments) ? payload.requestedDepartments : [];

  if (!fullName || !phone || !email || email.indexOf('@') < 1) {
    throw new Error('Full Name, Phone, and a valid Email are required.');
  }
  if (password.length < 8) {
    throw new Error('Password must be at least 8 characters.');
  }
  if (requestedRole === VAULT_ROLES.SUPER_ADMIN) {
    throw new Error('Super Admin cannot be self-requested.');
  }
  if (companies.length === 0) {
    throw new Error('Select at least one Company you are requesting access to.');
  }
  if (departments.length === 0) {
    throw new Error('Select at least one Department.');
  }

  enforceRateLimit_(email);

  const existingUser = dbReadAll_('Users', true).find(function (u) {
    return u.email.toLowerCase() === email;
  });
  if (existingUser && existingUser.status === 'Active') {
    throw new Error('An active account with this email already exists. Please use Sign In.');
  }

  const pendingReq = dbReadAll_('Access_Requests', true).find(function (r) {
    return r.email.toLowerCase() === email && r.status === 'Pending';
  });
  if (pendingReq) {
    throw new Error('An access request for this email is already pending Super Admin approval.');
  }

  const reqRecord = {
    id: vaultUuid_(),
    fullName: fullName,
    phone: phone,
    email: email,
    passwordHash: hashPassword_(password),
    location: location,
    designation: designation,
    requestedRole: requestedRole,
    requestedCompaniesJson: JSON.stringify(companies),
    requestedDepartmentsJson: JSON.stringify(departments),
    notes: String(payload.notes || '').trim(),
    status: 'Pending',
    reviewedBy: '',
    reviewedAt: '',
    reviewComment: '',
    createdAt: vaultNowIso_()
  };

  dbInsert_('Access_Requests', reqRecord);

  writeAuditLog_({
    actorEmail: email,
    actorRole: 'Applicant',
    action: 'ACCESS_REQUEST_SUBMITTED',
    targetType: 'Access_Request',
    targetId: reqRecord.id,
    result: 'ALLOW',
    details: { requestedRole: requestedRole, companiesCount: companies.length, departments: departments }
  });

  // Notify Super Admin(s) by email (best-effort)
  try {
    const admins = dbReadAll_('Users', true).filter(function (u) {
      return u.role === VAULT_ROLES.SUPER_ADMIN && u.status === 'Active' && u.email;
    });
    admins.forEach(function (adm) {
      MailApp.sendEmail(
        adm.email,
        '[COSMOS] New Access Request: ' + fullName + ' (' + requestedRole + ')',
        'A new user has requested access to COSMOS:\n\n' +
        'Name: ' + fullName + '\n' +
        'Email: ' + email + '\n' +
        'Phone: ' + phone + '\n' +
        'Designation / Location: ' + designation + ' / ' + location + '\n' +
        'Requested Role: ' + requestedRole + '\n' +
        'Companies: ' + companies.join(', ') + '\n' +
        'Departments: ' + departments.join(', ') + '\n\n' +
        'Open Super Admin Console -> Users, Roles & Access Requests to Approve or Reject.'
      );
    });
  } catch (e) {}

  return {
    ok: true,
    requestId: reqRecord.id,
    message: 'Access request submitted! The Founder / Super Admin will review and approve your account.'
  };
}

