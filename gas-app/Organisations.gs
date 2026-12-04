/**
 * Invincible Vault - Organisations, Departments, Verticals & Categories
 */

/**
 * Lists all companies visible to the authenticated user.
 */
function getAuthorizedCompanies_(ctx) {
  const all = dbReadAll_('Organisations');
  if (ctx.user.role === VAULT_ROLES.SUPER_ADMIN) {
    return all;
  }
  return all.filter(function (c) {
    return hasAccessToCompany_(ctx, c.id, 'read');
  });
}

/**
 * Super Admin: Create or update a legal entity without code changes.
 */
function apiSaveCompany(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  if (!payload || !payload.legalName) {
    throw new Error('Legal Name is required.');
  }
  const now = vaultNowIso_();
  const isNew = !payload.id;
  const companyId = payload.id || ('comp-' + vaultUuid_().slice(0, 8));

  let record;
  if (isNew) {
    record = {
      id: companyId,
      legalName: String(payload.legalName).trim(),
      shortCode: String(payload.shortCode || payload.legalName.slice(0, 4)).toUpperCase().trim(),
      registrationNumber: String(payload.registrationNumber || '').trim(),
      jurisdiction: String(payload.jurisdiction || 'India').trim(),
      entityType: String(payload.entityType || 'Private Limited').trim(),
      operatingStatus: String(payload.operatingStatus || 'Active').trim(),
      incorporationDate: String(payload.incorporationDate || '').trim(),
      registeredAddress: String(payload.registeredAddress || '').trim(),
      financialYear: String(payload.financialYear || 'Apr-Mar').trim(),
      currency: String(payload.currency || 'INR').trim(),
      parentEntityId: String(payload.parentEntityId || '').trim(),
      ownershipPercent: String(payload.ownershipPercent || '').trim(),
      driveFolderId: String(payload.driveFolderId || '').trim(),
      status: String(payload.status || 'Active').trim(),
      createdAt: now,
      updatedAt: now
    };
    dbInsert_('Organisations', record);

    // Automatically seed default 7 departments for the new company
    const deptRows = VAULT_DEPARTMENTS_DEFAULT.map(function (dName) {
      return {
        id: vaultUuid_(),
        companyId: companyId,
        name: dName,
        code: dName.replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase(),
        headUserId: '',
        driveFolderId: '',
        status: 'Active',
        createdAt: now,
        updatedAt: now
      };
    });
    dbInsertMany_('Departments', deptRows);
  } else {
    record = dbUpdateByKey_('Organisations', 'id', companyId, function (cur) {
      return Object.assign({}, cur, {
        legalName: String(payload.legalName).trim(),
        shortCode: String(payload.shortCode || cur.shortCode).toUpperCase().trim(),
        registrationNumber: String(payload.registrationNumber !== undefined ? payload.registrationNumber : cur.registrationNumber).trim(),
        jurisdiction: String(payload.jurisdiction || cur.jurisdiction).trim(),
        entityType: String(payload.entityType || cur.entityType).trim(),
        operatingStatus: String(payload.operatingStatus || cur.operatingStatus).trim(),
        incorporationDate: String(payload.incorporationDate !== undefined ? payload.incorporationDate : cur.incorporationDate).trim(),
        registeredAddress: String(payload.registeredAddress !== undefined ? payload.registeredAddress : cur.registeredAddress).trim(),
        financialYear: String(payload.financialYear || cur.financialYear).trim(),
        currency: String(payload.currency || cur.currency).trim(),
        parentEntityId: String(payload.parentEntityId !== undefined ? payload.parentEntityId : cur.parentEntityId).trim(),
        ownershipPercent: String(payload.ownershipPercent !== undefined ? payload.ownershipPercent : cur.ownershipPercent).trim(),
        status: String(payload.status || cur.status).trim(),
        updatedAt: now
      });
    });
    if (!record) throw new Error('Company not found.');
  }

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: isNew ? 'COMPANY_CREATED' : 'COMPANY_UPDATED',
    targetType: 'Organisation',
    targetId: companyId,
    companyId: companyId,
    result: 'ALLOW',
    details: { legalName: record.legalName, operatingStatus: record.operatingStatus }
  });

  return record;
}

/**
 * Super Admin: Soft-archive rather than delete a company.
 */
function apiArchiveCompany(token, companyId, targetStatus) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  const status = targetStatus === 'Active' ? 'Active' : 'Archived';
  const updated = dbUpdateByKey_('Organisations', 'id', companyId, {
    status: status,
    updatedAt: vaultNowIso_()
  });
  if (!updated) throw new Error('Company not found.');

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: status === 'Archived' ? 'COMPANY_ARCHIVED' : 'COMPANY_RESTORED',
    targetType: 'Organisation',
    targetId: companyId,
    companyId: companyId,
    result: 'ALLOW'
  });

  return updated;
}

/**
 * Super Admin / Company Admin: Add or update Department for a company.
 */
function apiSaveDepartment(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.COMPANY_ADMIN]);
  assertCompanyAccess_(ctx, payload.companyId, 'write');
  const now = vaultNowIso_();

  if (payload.id) {
    const updated = dbUpdateByKey_('Departments', 'id', payload.id, {
      name: String(payload.name).trim(),
      code: String(payload.code || '').toUpperCase().trim(),
      headUserId: String(payload.headUserId || ''),
      status: String(payload.status || 'Active'),
      updatedAt: now
    });
    return updated;
  }

  const record = {
    id: vaultUuid_(),
    companyId: payload.companyId,
    name: String(payload.name).trim(),
    code: String(payload.code || payload.name.slice(0, 4)).toUpperCase().trim(),
    headUserId: String(payload.headUserId || ''),
    driveFolderId: '',
    status: 'Active',
    createdAt: now,
    updatedAt: now
  };
  dbInsert_('Departments', record);
  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'DEPARTMENT_CREATED',
    targetType: 'Department',
    targetId: record.id,
    companyId: record.companyId,
    result: 'ALLOW',
    details: { name: record.name }
  });
  return record;
}

/**
 * Super Admin / Company Admin: Add or update Product Vertical.
 */
function apiSaveVertical(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.COMPANY_ADMIN]);
  assertCompanyAccess_(ctx, payload.companyId, 'write');
  const now = vaultNowIso_();

  if (payload.id) {
    return dbUpdateByKey_('Verticals', 'id', payload.id, {
      name: String(payload.name).trim(),
      departmentId: String(payload.departmentId || ''),
      description: String(payload.description || ''),
      hasMis: payload.hasMis ? 'true' : 'false',
      status: String(payload.status || 'Active'),
      updatedAt: now
    });
  }

  const record = {
    id: vaultUuid_(),
    companyId: payload.companyId,
    departmentId: String(payload.departmentId || ''),
    name: String(payload.name).trim(),
    description: String(payload.description || ''),
    hasMis: payload.hasMis ? 'true' : 'false',
    driveFolderId: '',
    status: 'Active',
    createdAt: now
  };
  record.updatedAt = now;
  dbInsert_('Verticals', record);
  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'VERTICAL_CREATED',
    targetType: 'Vertical',
    targetId: record.id,
    companyId: record.companyId,
    result: 'ALLOW',
    details: { name: record.name }
  });
  return record;
}

/**
 * Super Admin / Company Admin: Add nested Category/Folder metadata.
 */
function apiSaveCategory(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.COMPANY_ADMIN]);
  assertCompanyAccess_(ctx, payload.companyId, 'write');

  const record = {
    id: payload.id || vaultUuid_(),
    companyId: payload.companyId,
    departmentId: String(payload.departmentId || ''),
    verticalId: String(payload.verticalId || ''),
    parentCategoryId: String(payload.parentCategoryId || ''),
    name: String(payload.name).trim(),
    confidentiality: String(payload.confidentiality || 'Internal'),
    retentionDays: String(payload.retentionDays || '2920'),
    driveFolderId: String(payload.driveFolderId || ''),
    status: String(payload.status || 'Active'),
    createdAt: vaultNowIso_()
  };

  if (payload.id) {
    return dbUpdateByKey_('Categories', 'id', payload.id, record);
  }
  dbInsert_('Categories', record);
  return record;
}

