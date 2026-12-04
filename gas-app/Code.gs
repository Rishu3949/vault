/**
 * Invincible Vault - Web App Entrypoint & High-Performance Batched RPC API
 */

function doGet(e) {
  const template = HtmlService.createTemplateFromFile('Index');
  return template.evaluate()
    .setTitle('COSMOS | Founder\'s Office Governance')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

/**
 * Partial HTML include helper for Styles.html and AppScript.html.
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Checks whether the Vault has been initialized yet, and who the caller is.
 */
function apiGetBootstrapStatus(idToken) {
  const identity = resolveVerifiedGoogleIdentity_(idToken);
  const ownerEmail = (Session.getEffectiveUser().getEmail() || '').toLowerCase().trim();
  const dbSheetId = getDatabaseSheetId_();

  return {
    initialized: !!dbSheetId,
    callerEmail: identity.email,
    ownerEmail: ownerEmail,
    isDeploymentOwner: !!identity.email && identity.email === ownerEmail,
    gisClientId: getProps_().getProperty(VAULT_PROP_KEYS.GIS_CLIENT_ID) || ''
  };
}

/**
 * First-run setup by Deployment Owner / Super Admin.
 * Creates or binds private Sheet DB + Drive Root + Backup folder and seeds 7 entities + master checklists.
 */
function apiInitializeVault(setupOpts) {
  const callerEmail = (Session.getActiveUser().getEmail() || '').toLowerCase().trim();
  const ownerEmail = (Session.getEffectiveUser().getEmail() || '').toLowerCase().trim();
  if (!callerEmail || callerEmail !== ownerEmail) {
    throw new Error('ONLY_DEPLOYMENT_OWNER: Only the founder deployment owner (' + ownerEmail + ') can initialize production storage.');
  }
  if (getDatabaseSheetId_()) {
    throw new Error('Vault is already initialized.');
  }

  const result = initializeVaultDatabase_(setupOpts || {});
  writeAuditLog_({
    actorEmail: callerEmail,
    actorRole: VAULT_ROLES.SUPER_ADMIN,
    action: 'VAULT_INITIALIZED',
    targetType: 'System',
    result: 'ALLOW',
    details: result
  });

  return apiGetWorkspaceState('', '');
}

/**
 * Single-call high-performance workspace bootstrap!
 * Returns user context, authorized companies, metrics, checklists, documents,
 * employees, MIS summaries, and (for Super Admin) full governance & config tables.
 */
function apiGetWorkspaceState(sessionToken, idToken) {
  if (!getDatabaseSheetId_()) {
    return {
      needsSetup: true,
      bootstrap: apiGetBootstrapStatus(idToken)
    };
  }

  let ctx;
  try {
    ctx = authenticateRequest_(sessionToken, idToken);
  } catch (authErr) {
    const msg = authErr && authErr.message ? authErr.message : String(authErr);
    if (msg.indexOf('UNAUTHORIZED:') === 0 || msg.indexOf('SESSION_') === 0) {
      const identity = resolveVerifiedGoogleIdentity_(idToken);
      const props = getProps_();
      const rcSite = props.getProperty(VAULT_PROP_KEYS.RECAPTCHA_SITE_KEY) || '';
      const rcSecret = props.getProperty(VAULT_PROP_KEYS.RECAPTCHA_SECRET_KEY) || '';
      return {
        needsLogin: true,
        callerEmail: identity.email || '',
        gisClientId: props.getProperty(VAULT_PROP_KEYS.GIS_CLIENT_ID) || '',
        recaptchaSiteKey: (rcSite && rcSecret) ? rcSite : '',
        authNotice: identity.email
          ? 'Your Google account (' + identity.email + ') is not on the COSMOS allowlist.'
          : 'Sign in with your approved COSMOS credentials.'
      };
    }
    throw authErr;
  }
  const isSuperAdmin = ctx.user.role === VAULT_ROLES.SUPER_ADMIN;

  const companies = getAuthorizedCompanies_(ctx);
  const allowedCompIds = {};
  companies.forEach(function (c) { allowedCompIds[c.id] = true; });

  const departments = dbReadAll_('Departments').filter(function (d) { return allowedCompIds[d.companyId]; });
  const verticals = dbReadAll_('Verticals').filter(function (v) { return allowedCompIds[v.companyId]; });
  const categories = dbReadAll_('Categories').filter(function (c) {
    return String(c.status || 'Active') === 'Active' && allowedCompIds[c.companyId];
  });

  // Filter documents via company/dept rules OR active internal Document_Shares
  const nowIso = vaultNowIso_();
  const activeShares = dbReadAll_('Document_Shares').filter(function (s) {
    if (s.status !== 'Active') return false;
    if (s.expiresAt && s.expiresAt < nowIso) return false;
    return true;
  });
  const sharedDocIdsForUser = {};
  activeShares.forEach(function (s) {
    if (s.targetUserId === ctx.user.id) sharedDocIdsForUser[s.documentId] = true;
  });

  const allDocRows = dbReadAll_('Documents');
  const allDocs = allDocRows.filter(function (d) {
    if (d.status !== 'Active') return false;
    if (sharedDocIdsForUser[d.id]) return true;
    if (!allowedCompIds[d.companyId]) return false;
    const isConf = d.confidentiality === 'Confidential' || d.confidentiality === 'Restricted';
    return hasAccessToCompany_(ctx, d.companyId, 'read', d.departmentId, isConf, false);
  });
  const canManageArchive = isSuperAdmin || ctx.user.role === VAULT_ROLES.COMPANY_ADMIN;
  const archivedDocs = canManageArchive ? allDocRows.filter(function (d) {
    if (d.status !== 'Archived') return false;
    return isSuperAdmin || (allowedCompIds[d.companyId] && hasAccessToCompany_(ctx, d.companyId, 'write', d.departmentId, true, false));
  }) : [];
  const docIds = {};
  allDocs.forEach(function (d) { docIds[d.id] = true; });
  const docVersions = dbReadAll_('Document_Versions').filter(function (v) { return docIds[v.documentId]; });
  const documentShares = activeShares.filter(function (s) { return isSuperAdmin || docIds[s.documentId]; });

  const checklistItems = dbReadAll_('Checklist_Items').filter(function (it) {
    return allowedCompIds[it.companyId] && hasAccessToCompany_(ctx, it.companyId, 'read', it.department, false, false);
  });

  const tasks = dbReadAll_('Tasks').filter(function (t) {
    return allowedCompIds[t.companyId] && hasAccessToCompany_(ctx, t.companyId, 'read', t.department, false, false);
  });

  const approvals = dbReadAll_('Approvals').filter(function (a) {
    return allowedCompIds[a.companyId];
  });

  const misList = dbReadAll_('MIS_Integrations').filter(function (m) {
    return String(m.status || 'Active') === 'Active' && allowedCompIds[m.companyId] && hasAccessToCompany_(ctx, m.companyId, 'read', 'Finance', true, true);
  });

  const employees = dbReadAll_('Employees');
  const assignments = dbReadAll_('Employee_Assignments').filter(function (a) {
    return isSuperAdmin || allowedCompIds[a.companyId];
  });

  const configMap = getSystemConfigMap_();
  if (configMap.portal_name === 'Invincible Vault' || configMap.portal_name === 'COSMO') {
    dbSetSystemConfig_('portal_name', 'COSMOS', 'Branding', 'Application display title', 'system');
    configMap.portal_name = 'COSMOS';
  }
  if (configMap.allowed_extensions === 'pdf,xlsx,xls,csv,docx,doc,pptx,png,jpg,jpeg,txt,zip') {
    const expandedExt = 'pdf,xlsx,xls,csv,tsv,docx,doc,pptx,ppt,odt,ods,png,jpg,jpeg,webp,gif,txt,md,rtf,json,xml,zip';
    dbSetSystemConfig_('allowed_extensions', expandedExt, 'Storage', 'Allowed upload file extensions', 'system');
    configMap.allowed_extensions = expandedExt;
  }
  const orgMetrics = computeOrganisationMetrics_(companies, employees, assignments);
  const misSummary = computeGroupMisSummary_(companies, misList, configMap);

  // Per-company dashboard rollups (computed using exact same authorization filter!)
  const companySummaries = {};
  companies.forEach(function (c) {
    const compItems = checklistItems.filter(function (i) { return i.companyId === c.id; });
    const compDocs = allDocs.filter(function (d) { return d.companyId === c.id; });
    const compTasks = tasks.filter(function (t) { return t.companyId === c.id && t.status !== 'Completed'; });
    const compApprovals = approvals.filter(function (a) { return a.companyId === c.id && a.decision === 'Pending'; });
    const comp = computeCompanyCompletion_(compItems);
    const empMet = orgMetrics.byCompany[c.id] || { assignedHeadcount: 0, allocatedFte: 0, sharedStaffCount: 0 };
    const finMet = misSummary.byCompany[c.id] || { revenueInr: 0, netProfitInr: 0, revenueLocal: 0, netProfitLocal: 0, currency: c.currency };

    companySummaries[c.id] = {
      completion: comp,
      docCount: compDocs.length,
      openTasks: compTasks.length,
      pendingApprovals: compApprovals.length,
      headcount: empMet.assignedHeadcount,
      allocatedFte: empMet.allocatedFte,
      sharedStaff: empMet.sharedStaffCount,
      financials: finMet
    };
  });

  // Super Admin extra governance payloads
  let adminData = null;
  if (isSuperAdmin) {
    const props = getProps_();
    adminData = {
      users: dbReadAll_('Users').map(sanitizeUser_),
      userAccess: dbReadAll_('User_Access'),
      accessRequests: dbReadAll_('Access_Requests').map(function (r) {
        return {
          id: r.id,
          fullName: r.fullName,
          phone: r.phone,
          email: r.email,
          location: r.location,
          designation: r.designation,
          requestedRole: r.requestedRole,
          requestedCompaniesJson: r.requestedCompaniesJson,
          requestedDepartmentsJson: r.requestedDepartmentsJson,
          notes: r.notes,
          status: r.status,
          reviewedBy: r.reviewedBy,
          reviewedAt: r.reviewedAt,
          reviewComment: r.reviewComment,
          createdAt: r.createdAt
        };
      }),
      checklistTemplates: dbReadAll_('Checklist_Templates'),
      systemConfig: dbReadAll_('System_Config'),
      recentAuditLogs: dbReadAll_('Audit_Logs').slice(-100).reverse(),
      recentNotifications: dbReadAll_('Notifications').slice(-50).reverse(),
      storageIds: {
        dbSheetId: props.getProperty(VAULT_PROP_KEYS.DB_SHEET_ID) || '',
        rootFolderId: props.getProperty(VAULT_PROP_KEYS.ROOT_FOLDER_ID) || '',
        backupFolderId: props.getProperty(VAULT_PROP_KEYS.BACKUP_FOLDER_ID) || '',
        gisClientId: props.getProperty(VAULT_PROP_KEYS.GIS_CLIENT_ID) || '',
        recaptchaSiteKey: props.getProperty(VAULT_PROP_KEYS.RECAPTCHA_SITE_KEY) || '',
        hasRecaptchaSecret: !!(props.getProperty(VAULT_PROP_KEYS.RECAPTCHA_SECRET_KEY) || '')
      }
    };
  } else {
    // Non-admin still needs user directory names for assignees and checklist templates
    adminData = {
      users: dbReadAll_('Users').map(function (u) {
        return { id: u.id, fullName: u.fullName, role: u.role, status: u.status };
      }),
      checklistTemplates: dbReadAll_('Checklist_Templates')
    };
  }

  const propsForMeta = getProps_();
  const rcSiteMeta = propsForMeta.getProperty(VAULT_PROP_KEYS.RECAPTCHA_SITE_KEY) || '';
  const rcSecretMeta = propsForMeta.getProperty(VAULT_PROP_KEYS.RECAPTCHA_SECRET_KEY) || '';

  return {
    needsSetup: false,
    sessionToken: ctx.session.sessionId,
    recaptchaSiteKey: (rcSiteMeta && rcSecretMeta) ? rcSiteMeta : '',
    gisClientId: propsForMeta.getProperty(VAULT_PROP_KEYS.GIS_CLIENT_ID) || '',
    isDeploymentOwner: (ctx.user.email || '').toLowerCase().trim() === (Session.getEffectiveUser().getEmail() || '').toLowerCase().trim(),
    currentUser: sanitizeUser_(ctx.user),
    accessGrants: ctx.accessGrants,
    companies: companies,
    departments: departments,
    verticals: verticals,
    categories: categories,
    documents: allDocs,
    archivedDocuments: archivedDocs,
    documentVersions: docVersions,
    documentShares: documentShares,
    checklistItems: checklistItems,
    tasks: tasks,
    approvals: approvals,
    employees: employees,
    employeeAssignments: assignments,
    misIntegrations: misList,
    orgMetrics: orgMetrics,
    misSummary: misSummary,
    companySummaries: companySummaries,
    configMap: configMap,
    adminData: adminData,
    serverTimestamp: vaultNowIso_()
  };
}

/**
 * Super Admin: Updates multiple System_Config settings in one call.
 */
function apiSaveSystemSettings(token, updates, propertyOverrides) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  if (updates && typeof updates === 'object') {
    Object.keys(updates).forEach(function (k) {
      dbSetSystemConfig_(k, updates[k], null, null, ctx.user.email);
    });
  }
  if (propertyOverrides) {
    const props = getProps_();
    if (propertyOverrides.gisClientId !== undefined) {
      props.setProperty(VAULT_PROP_KEYS.GIS_CLIENT_ID, String(propertyOverrides.gisClientId).trim());
    }
    if (propertyOverrides.recaptchaSiteKey !== undefined) {
      props.setProperty(VAULT_PROP_KEYS.RECAPTCHA_SITE_KEY, String(propertyOverrides.recaptchaSiteKey).trim());
    }
    if (propertyOverrides.recaptchaSecretKey !== undefined && String(propertyOverrides.recaptchaSecretKey).trim() !== '') {
      props.setProperty(VAULT_PROP_KEYS.RECAPTCHA_SECRET_KEY, String(propertyOverrides.recaptchaSecretKey).trim());
    }
  }

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'SYSTEM_CONFIG_UPDATED',
    targetType: 'System_Config',
    result: 'ALLOW',
    details: { keys: updates ? Object.keys(updates) : [] }
  });

  return { ok: true, configMap: getSystemConfigMap_() };
}

/**
 * One-Click Document Retrieval Search (server-side authorized).
 */
function apiSearchDocuments(token, filters) {
  const ctx = authenticateRequest_(token);
  filters = filters || {};
  const q = String(filters.query || '').toLowerCase().trim();

  const docs = dbReadAll_('Documents').filter(function (d) {
    if (d.status !== 'Active') return false;
    const isConf = d.confidentiality === 'Confidential' || d.confidentiality === 'Restricted';
    if (!hasAccessToCompany_(ctx, d.companyId, 'read', d.departmentId, isConf, false)) return false;
    if (filters.companyId && d.companyId !== filters.companyId) return false;
    if (filters.department && d.departmentId !== filters.department) return false;
    if (filters.financialYear && d.financialYear !== filters.financialYear) return false;
    if (filters.period && d.period !== filters.period) return false;
    if (q) {
      const hay = [d.title, d.docType, d.tags, d.departmentId, d.verticalId, d.categoryId, d.financialYear, d.period].join(' ').toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  });

  return docs;
}

