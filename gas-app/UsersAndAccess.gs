/**
 * Invincible Vault - Users, Roles & Granular Access Grants
 * Supports Co-founder full-company privileged grants with audit & session revocation.
 */

function apiSaveUser(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  if (!payload || !payload.email || !payload.fullName || !payload.role) {
    throw new Error('Email, Full Name, and Role are required.');
  }
  const email = String(payload.email).toLowerCase().trim();
  const now = vaultNowIso_();
  const users = dbReadAll_('Users', true);

  let record;
  if (payload.id) {
    const prev = users.find(function (u) { return u.id === payload.id; });
    if (!prev) throw new Error('User not found.');
    const patch = {
      email: email,
      fullName: String(payload.fullName).trim(),
      phone: String(payload.phone !== undefined ? payload.phone : (prev.phone || '')).trim(),
      role: String(payload.role).trim(),
      status: String(payload.status || prev.status).trim(),
      updatedAt: now
    };
    if (payload.password && String(payload.password).length >= 8) {
      patch.passwordHash = hashPassword_(payload.password);
    }
    record = dbUpdateByKey_('Users', 'id', payload.id, patch);
    if (record.role !== prev.role || record.status !== 'Active') {
      revokeUserSessions_(record.id, ctx.user.email);
    }
  } else {
    if (users.some(function (u) { return u.email.toLowerCase() === email; })) {
      throw new Error('A user with this email already exists.');
    }
    record = {
      id: vaultUuid_(),
      email: email,
      fullName: String(payload.fullName).trim(),
      phone: String(payload.phone || '').trim(),
      role: String(payload.role).trim(),
      passwordHash: (payload.password && String(payload.password).length >= 8) ? hashPassword_(payload.password) : '',
      googleSubject: '',
      status: String(payload.status || 'Active'),
      lastLoginAt: '',
      createdAt: now,
      updatedAt: now,
      createdBy: ctx.user.email
    };
    dbInsert_('Users', record);
  }

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: payload.id ? 'USER_UPDATED' : 'USER_CREATED',
    targetType: 'User',
    targetId: record.id,
    result: 'ALLOW',
    details: { email: record.email, role: record.role, status: record.status }
  });

  return record;
}

/**
 * Grants scoped access (company + department/vertical + actions + optional co-founder full grant).
 */
function apiGrantUserAccess(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  if (!payload || !payload.userId || !payload.companyId) {
    throw new Error('User and Company are required for an access grant.');
  }
  const targetUser = dbReadAll_('Users').find(function (u) { return u.id === payload.userId; });
  if (!targetUser) throw new Error('Target user not found.');

  const isFullCompany = payload.scopeType === 'COMPANY_FULL';
  if (isFullCompany && !payload.confirmedPrivilegedGrant) {
    throw new Error('Explicit confirmation required for Co-founder / Full-Company privileged grant.');
  }

  const now = vaultNowIso_();
  const grant = {
    id: vaultUuid_(),
    userId: payload.userId,
    companyId: payload.companyId,
    departmentId: isFullCompany ? '' : String(payload.departmentId || ''),
    verticalId: isFullCompany ? '' : String(payload.verticalId || ''),
    scopeType: isFullCompany ? 'COMPANY_FULL' : 'SCOPED',
    actionsJson: JSON.stringify(payload.actions || ['read']),
    canViewConfidential: payload.canViewConfidential ? 'true' : 'false',
    canDownload: payload.canDownload ? 'true' : 'false',
    canViewMis: payload.canViewMis ? 'true' : 'false',
    excludeFounderOnly: payload.excludeFounderOnly ? 'true' : 'false',
    expiresAt: String(payload.expiresAt || ''),
    status: 'Active',
    grantedBy: ctx.user.email,
    grantedAt: now,
    revokedBy: '',
    revokedAt: '',
    notes: String(payload.notes || '')
  };

  dbInsert_('User_Access', grant);
  revokeUserSessions_(payload.userId, ctx.user.email);

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: isFullCompany ? 'COFOUNDER_FULL_ACCESS_GRANTED' : 'ACCESS_GRANTED',
    targetType: 'User_Access',
    targetId: grant.id,
    companyId: grant.companyId,
    result: 'ALLOW',
    details: {
      targetEmail: targetUser.email,
      scopeType: grant.scopeType,
      department: grant.departmentId,
      canViewConfidential: grant.canViewConfidential,
      canDownload: grant.canDownload,
      canViewMis: grant.canViewMis,
      expiresAt: grant.expiresAt
    }
  });

  return grant;
}

/**
 * Revokes an access grant and immediately invalidates the target user's sessions.
 */
function apiRevokeUserAccess(token, grantId) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  const now = vaultNowIso_();
  const updated = dbUpdateByKey_('User_Access', 'id', grantId, {
    status: 'Revoked',
    revokedBy: ctx.user.email,
    revokedAt: now
  });
  if (!updated) throw new Error('Access grant not found.');

  revokeUserSessions_(updated.userId, ctx.user.email);

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'ACCESS_REVOKED',
    targetType: 'User_Access',
    targetId: grantId,
    companyId: updated.companyId,
    result: 'ALLOW',
    details: { userId: updated.userId, scopeType: updated.scopeType }
  });

  return updated;
}

/**
 * Super Admin: Force-revoke all active sessions for a user.
 */
function apiForceRevokeUserSessions(token, userId) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  revokeUserSessions_(userId, ctx.user.email);
  return { ok: true };
}

/**
 * Super Admin: Fully revokes a user's allowlist access, all active company grants,
 * and all active sessions (soft-offboard preserving immutable audit history).
 */
function apiRevokeUserCompletely(token, userId) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  if (ctx.user.id === userId) {
    throw new Error('Cannot revoke your own active Super Admin account.');
  }

  const now = vaultNowIso_();
  const updatedUser = dbUpdateByKey_('Users', 'id', userId, {
    status: 'Revoked',
    updatedAt: now
  });
  if (!updatedUser) throw new Error('User not found.');

  // Revoke all active User_Access grants for this user
  const grants = dbReadAll_('User_Access', true);
  let grantsChanged = false;
  const updatedGrants = grants.map(function (g) {
    if (g.userId === userId && g.status === 'Active') {
      grantsChanged = true;
      return Object.assign({}, g, {
        status: 'Revoked',
        revokedBy: ctx.user.email,
        revokedAt: now
      });
    }
    return g;
  });
  if (grantsChanged) {
    dbReplaceAll_('User_Access', updatedGrants);
  }

  // Revoke all active sessions
  revokeUserSessions_(userId, ctx.user.email);

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'USER_ACCESS_FULLY_REVOKED',
    targetType: 'User',
    targetId: userId,
    result: 'ALLOW',
    details: { revokedEmail: updatedUser.email }
  });

  return { ok: true, userId: userId };
}

/**
 * Super Admin: Approves or Rejects a pending "Request access" application.
 * On Approve, creates the active User with their hashed password and creates scoped User_Access grants.
 */
function apiReviewAccessRequest(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  if (!payload || !payload.requestId || !payload.decision) {
    throw new Error('Request ID and decision are required.');
  }

  const req = dbReadAll_('Access_Requests', true).find(function (r) { return r.id === payload.requestId; });
  if (!req) throw new Error('Access request not found.');
  if (req.status !== 'Pending') throw new Error('This access request has already been reviewed.');

  const now = vaultNowIso_();
  if (payload.decision === 'Reject') {
    const rejected = dbUpdateByKey_('Access_Requests', 'id', req.id, {
      status: 'Rejected',
      reviewedBy: ctx.user.email,
      reviewedAt: now,
      reviewComment: String(payload.comment || 'Rejected by Super Admin')
    });
    writeAuditLog_({
      actorEmail: ctx.user.email,
      actorRole: ctx.user.role,
      action: 'ACCESS_REQUEST_REJECTED',
      targetType: 'Access_Request',
      targetId: req.id,
      result: 'ALLOW',
      details: { applicantEmail: req.email, comment: payload.comment || '' }
    });
    return rejected;
  }

  // Approve flow
  const approvedRole = String(payload.role || req.requestedRole || VAULT_ROLES.CONTRIBUTOR);
  const scopeType = payload.scopeType === 'COMPANY_FULL' ? 'COMPANY_FULL' : 'SCOPED';
  if (scopeType === 'COMPANY_FULL' && !payload.confirmedPrivilegedGrant) {
    throw new Error('Explicit privileged confirmation required for Full-Company / Co-founder access.');
  }

  const users = dbReadAll_('Users', true);
  let user = users.find(function (u) { return u.email.toLowerCase() === req.email.toLowerCase(); });
  if (user) {
    user = dbUpdateByKey_('Users', 'id', user.id, {
      fullName: req.fullName,
      phone: req.phone || user.phone,
      role: approvedRole,
      passwordHash: req.passwordHash || user.passwordHash,
      status: 'Active',
      updatedAt: now
    });
  } else {
    user = {
      id: vaultUuid_(),
      email: req.email.toLowerCase().trim(),
      fullName: req.fullName,
      phone: req.phone || '',
      role: approvedRole,
      passwordHash: req.passwordHash || '',
      googleSubject: '',
      status: 'Active',
      lastLoginAt: '',
      createdAt: now,
      updatedAt: now,
      createdBy: ctx.user.email
    };
    dbInsert_('Users', user);
  }

  let companyIds = Array.isArray(payload.companyIds) ? payload.companyIds : [];
  if (companyIds.length === 0) {
    try { companyIds = JSON.parse(req.requestedCompaniesJson || '[]'); } catch (e) {}
  }
  let deptIds = Array.isArray(payload.departments) ? payload.departments : [];
  if (deptIds.length === 0) {
    try { deptIds = JSON.parse(req.requestedDepartmentsJson || '[]'); } catch (e) {}
  }

  if (companyIds.indexOf('ALL') >= 0) {
    companyIds = dbReadAll_('Organisations').filter(function (c) { return c.status === 'Active'; }).map(function (c) { return c.id; });
  }

  const grantsToCreate = [];
  companyIds.forEach(function (cid) {
    if (scopeType === 'COMPANY_FULL' || deptIds.length === 0) {
      grantsToCreate.push({
        id: vaultUuid_(),
        userId: user.id,
        companyId: cid,
        departmentId: '',
        verticalId: '',
        scopeType: scopeType,
        actionsJson: JSON.stringify(payload.actions || ['read', 'write', 'upload', 'approve']),
        canViewConfidential: payload.canViewConfidential ? 'true' : 'false',
        canDownload: payload.canDownload !== false ? 'true' : 'false',
        canViewMis: payload.canViewMis ? 'true' : 'false',
        excludeFounderOnly: 'false',
        expiresAt: String(payload.expiresAt || ''),
        status: 'Active',
        grantedBy: ctx.user.email,
        grantedAt: now,
        revokedBy: '',
        revokedAt: '',
        notes: 'Approved from access request ' + req.id
      });
    } else {
      deptIds.forEach(function (dep) {
        grantsToCreate.push({
          id: vaultUuid_(),
          userId: user.id,
          companyId: cid,
          departmentId: dep,
          verticalId: '',
          scopeType: 'SCOPED',
          actionsJson: JSON.stringify(payload.actions || ['read', 'write', 'upload']),
          canViewConfidential: payload.canViewConfidential ? 'true' : 'false',
          canDownload: payload.canDownload !== false ? 'true' : 'false',
          canViewMis: payload.canViewMis ? 'true' : 'false',
          excludeFounderOnly: 'false',
          expiresAt: String(payload.expiresAt || ''),
          status: 'Active',
          grantedBy: ctx.user.email,
          grantedAt: now,
          revokedBy: '',
          revokedAt: '',
          notes: 'Approved from access request ' + req.id
        });
      });
    }
  });

  if (grantsToCreate.length > 0) {
    dbInsertMany_('User_Access', grantsToCreate);
  }

  const approvedReq = dbUpdateByKey_('Access_Requests', 'id', req.id, {
    status: 'Approved',
    reviewedBy: ctx.user.email,
    reviewedAt: now,
    reviewComment: String(payload.comment || 'Approved by Super Admin')
  });

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'ACCESS_REQUEST_APPROVED',
    targetType: 'Access_Request',
    targetId: req.id,
    result: 'ALLOW',
    details: { applicantEmail: req.email, approvedRole: approvedRole, grantsCreated: grantsToCreate.length }
  });

  try {
    MailApp.sendEmail(
      user.email,
      'COSMOS — Your Access Request Has Been Approved',
      'Hello ' + user.fullName + ',\n\n' +
      'Your COSMOS access request has been approved with the role: ' + approvedRole + '.\n' +
      'You can now sign in using your email and the password you chose during registration.\n\n' +
      '— COSMOS Governance'
    );
  } catch (e) {}

  return approvedReq;
}

