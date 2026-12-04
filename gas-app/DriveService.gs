/**
 * Invincible Vault - Private Drive Storage, Folder Provisioning, Upload & Retrieval
 * Never creates public links. Enforces MIME, extension, size & authorization checks.
 */

/**
 * Finds or creates a child Drive folder privately under parentFolder.
 */
function getOrCreatePrivateFolder_(parentFolder, folderName) {
  const iter = parentFolder.getFoldersByName(folderName);
  if (iter.hasNext()) {
    return iter.next();
  }
  const folder = parentFolder.createFolder(folderName);
  try {
    folder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  } catch (e) {}
  return folder;
}

/**
 * Super Admin: Validates Drive Root, Database Sheet, and Backup Folder access & privacy.
 */
function apiValidateStorageSettings(token, overrides) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  overrides = overrides || {};
  const props = getProps_();

  const rootId = (overrides.rootFolderId || props.getProperty(VAULT_PROP_KEYS.ROOT_FOLDER_ID) || '').trim();
  const dbId = (overrides.dbSheetId || props.getProperty(VAULT_PROP_KEYS.DB_SHEET_ID) || '').trim();
  const backupId = (overrides.backupFolderId || props.getProperty(VAULT_PROP_KEYS.BACKUP_FOLDER_ID) || '').trim();

  const checks = {
    rootFolder: { id: rootId, ok: false, privateSharing: false, message: '' },
    databaseSheet: { id: dbId, ok: false, privateSharing: false, message: '' },
    backupFolder: { id: backupId, ok: false, privateSharing: false, message: '' }
  };

  if (rootId) {
    try {
      const f = DriveApp.getFolderById(rootId);
      const access = f.getSharingAccess();
      checks.rootFolder.ok = true;
      checks.rootFolder.name = f.getName();
      checks.rootFolder.privateSharing = (access === DriveApp.Access.PRIVATE);
      checks.rootFolder.message = checks.rootFolder.privateSharing
        ? 'Verified private root folder: ' + f.getName()
        : 'WARNING: Sharing is ' + access + '. Recommend PRIVATE.';
      if (overrides.save && overrides.rootFolderId) {
        props.setProperty(VAULT_PROP_KEYS.ROOT_FOLDER_ID, rootId);
      }
    } catch (e) {
      checks.rootFolder.message = 'Cannot access folder: ' + e.message;
    }
  } else {
    checks.rootFolder.message = 'Not configured.';
  }

  if (dbId) {
    try {
      const ss = SpreadsheetApp.openById(dbId);
      const file = DriveApp.getFileById(dbId);
      const access = file.getSharingAccess();
      checks.databaseSheet.ok = true;
      checks.databaseSheet.name = ss.getName();
      checks.databaseSheet.privateSharing = (access === DriveApp.Access.PRIVATE);
      checks.databaseSheet.message = checks.databaseSheet.privateSharing
        ? 'Verified private DB Sheet: ' + ss.getName()
        : 'WARNING: Sharing is ' + access + '. Recommend PRIVATE.';
      if (overrides.save && overrides.dbSheetId) {
        props.setProperty(VAULT_PROP_KEYS.DB_SHEET_ID, dbId);
      }
    } catch (e) {
      checks.databaseSheet.message = 'Cannot access DB Sheet: ' + e.message;
    }
  }

  if (backupId) {
    try {
      const bf = DriveApp.getFolderById(backupId);
      const access = bf.getSharingAccess();
      checks.backupFolder.ok = true;
      checks.backupFolder.name = bf.getName();
      checks.backupFolder.privateSharing = (access === DriveApp.Access.PRIVATE);
      checks.backupFolder.message = checks.backupFolder.privateSharing
        ? 'Verified private backup folder: ' + bf.getName()
        : 'WARNING: Sharing is ' + access + '. Recommend PRIVATE.';
      if (overrides.save && overrides.backupFolderId) {
        props.setProperty(VAULT_PROP_KEYS.BACKUP_FOLDER_ID, backupId);
      }
    } catch (e) {
      checks.backupFolder.message = 'Cannot access backup folder: ' + e.message;
    }
  } else {
    checks.backupFolder.message = 'Not configured.';
  }

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: overrides.save ? 'STORAGE_CONFIG_SAVED' : 'STORAGE_HEALTH_CHECK',
    targetType: 'System',
    result: 'ALLOW',
    details: checks
  });

  return checks;
}

/**
 * Super Admin: Provisions private Drive folder structure for a company:
 * Private Root / Company UUID + Legal Name / Departments...
 */
function apiProvisionCompanyDriveFolders(token, companyId) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  const rootId = getProps_().getProperty(VAULT_PROP_KEYS.ROOT_FOLDER_ID);
  if (!rootId) throw new Error('Root Drive Folder ID is not configured.');

  const rootFolder = DriveApp.getFolderById(rootId);
  const company = dbReadAll_('Organisations').find(function (c) { return c.id === companyId; });
  if (!company) throw new Error('Company not found.');

  let companyFolder;
  if (company.driveFolderId) {
    try {
      companyFolder = DriveApp.getFolderById(company.driveFolderId);
    } catch (e) {
      companyFolder = null;
    }
  }
  if (!companyFolder) {
    const folderLabel = company.id + ' - ' + company.legalName;
    companyFolder = getOrCreatePrivateFolder_(rootFolder, folderLabel);
    dbUpdateByKey_('Organisations', 'id', company.id, {
      driveFolderId: companyFolder.getId(),
      updatedAt: vaultNowIso_()
    });
  }

  const depts = dbReadAll_('Departments').filter(function (d) { return d.companyId === company.id; });
  let provisionedCount = 0;
  depts.forEach(function (d) {
    if (!d.driveFolderId) {
      const df = getOrCreatePrivateFolder_(companyFolder, d.name);
      dbUpdateByKey_('Departments', 'id', d.id, {
        driveFolderId: df.getId(),
        updatedAt: vaultNowIso_()
      });
      provisionedCount++;
    }
  });

  // Also ensure Product Verticals root branch exists
  getOrCreatePrivateFolder_(companyFolder, 'Product Verticals');

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'DRIVE_FOLDERS_PROVISIONED',
    targetType: 'Organisation',
    targetId: company.id,
    companyId: company.id,
    result: 'ALLOW',
    details: { companyFolderId: companyFolder.getId(), departmentsProvisioned: provisionedCount }
  });

  return {
    companyId: company.id,
    companyFolderId: companyFolder.getId(),
    departmentsProvisioned: provisionedCount
  };
}

/**
 * Resolves the target private Drive folder for an upload using Folder Convention:
 * Root / Company UUID + Name / Department / Category / FY / Period
 */
function resolveUploadTargetFolder_(company, departmentName, categoryName, fy, period, verticalName) {
  const rootId = getProps_().getProperty(VAULT_PROP_KEYS.ROOT_FOLDER_ID);
  if (!rootId) throw new Error('Root Drive Folder ID is not configured.');
  const rootFolder = DriveApp.getFolderById(rootId);

  let compFolder;
  if (company.driveFolderId) {
    try { compFolder = DriveApp.getFolderById(company.driveFolderId); } catch (e) {}
  }
  if (!compFolder) {
    compFolder = getOrCreatePrivateFolder_(rootFolder, company.id + ' - ' + company.legalName);
    dbUpdateByKey_('Organisations', 'id', company.id, { driveFolderId: compFolder.getId() });
  }

  let branchFolder = compFolder;
  if (verticalName) {
    const pv = getOrCreatePrivateFolder_(compFolder, 'Product Verticals');
    branchFolder = getOrCreatePrivateFolder_(pv, verticalName);
  }

  const deptFolder = getOrCreatePrivateFolder_(branchFolder, departmentName || 'Corporate/Secretarial');
  const catSegments = String(categoryName || 'General').split(/\s*\/\s*/).map(function (s) { return s.trim(); }).filter(Boolean);
  let catFolder = deptFolder;
  if (!catSegments.length) {
    catFolder = getOrCreatePrivateFolder_(deptFolder, 'General');
  } else {
    catSegments.forEach(function (seg) {
      catFolder = getOrCreatePrivateFolder_(catFolder, seg);
    });
  }
  const fyFolder = getOrCreatePrivateFolder_(catFolder, fy || 'FY-Current');
  const periodFolder = getOrCreatePrivateFolder_(fyFolder, period || 'General');
  return periodFolder;
}

/**
 * Validates file upload metadata (extension, MIME, filename safety, size).
 */
function validateUploadPayload_(fileName, mimeType, sizeBytes) {
  const cfg = getSystemConfigMap_();
  const maxMb = Number(cfg.max_file_size_mb || 25);
  const maxBytes = maxMb * 1024 * 1024;

  if (!fileName || fileName.indexOf('..') >= 0 || /[\/\\<>:"|?*]/.test(fileName)) {
    throw new Error('INVALID_FILENAME: Unsafe characters in filename.');
  }
  if (sizeBytes > maxBytes) {
    throw new Error('FILE_TOO_LARGE: File exceeds ' + maxMb + ' MB limit.');
  }

  const parts = fileName.split('.');
  const ext = parts.length > 1 ? parts[parts.length - 1].toLowerCase().trim() : '';
  const blocked = (cfg.blocked_extensions || 'exe,bat,cmd,sh,ps1,js,vbs,msi,dll,html,htm,svg')
    .split(',').map(function (s) { return s.trim().toLowerCase(); });
  const allowed = (cfg.allowed_extensions || 'pdf,xlsx,xls,csv,docx,doc,pptx,png,jpg,jpeg,txt,zip')
    .split(',').map(function (s) { return s.trim().toLowerCase(); });

  if (!ext || blocked.indexOf(ext) >= 0 || allowed.indexOf(ext) < 0) {
    throw new Error('INVALID_FILE_TYPE: Extension .' + ext + ' is not permitted.');
  }
  if (mimeType && /html|javascript|executable|x-msdownload/i.test(mimeType)) {
    throw new Error('INVALID_MIME_TYPE: Executable or unsafe HTML MIME rejected.');
  }
}

/**
 * Uploads a document (or new version of an existing document) into private Drive.
 */
function apiUploadDocument(token, payload) {
  const ctx = authenticateRequest_(token);
  if (!payload || !payload.companyId || !payload.fileName || !payload.base64Data) {
    throw new Error('Missing required upload parameters.');
  }

  const isConfidential = payload.confidentiality === 'Confidential' || payload.confidentiality === 'Restricted';
  assertCompanyAccess_(ctx, payload.companyId, 'upload', payload.departmentName, isConfidential, false);

  const company = dbReadAll_('Organisations').find(function (c) { return c.id === payload.companyId; });
  if (!company) throw new Error('Company not found.');

  const bytes = Utilities.base64Decode(payload.base64Data);
  validateUploadPayload_(payload.fileName, payload.mimeType, bytes.length);

  // Compute SHA-256 checksum
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes);
  const checksum = digest.map(function (b) {
    const v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');

  const targetFolder = resolveUploadTargetFolder_(
    company,
    payload.departmentName,
    payload.categoryName,
    payload.financialYear,
    payload.period,
    payload.verticalName
  );

  const blob = Utilities.newBlob(bytes, payload.mimeType || 'application/octet-stream', payload.fileName);
  const driveFile = targetFolder.createFile(blob);
  try {
    driveFile.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  } catch (e) {}

  const now = vaultNowIso_();
  let documentId = payload.documentId || '';
  let versionNumber = 1;

  if (documentId) {
    const existingDoc = dbReadAll_('Documents').find(function (d) { return d.id === documentId; });
    if (!existingDoc || existingDoc.companyId !== payload.companyId) {
      throw new Error('Target document not found in authorized company.');
    }
    const existingVersions = dbReadAll_('Document_Versions').filter(function (v) { return v.documentId === documentId; });
    versionNumber = existingVersions.length + 1;
  } else {
    documentId = vaultUuid_();
  }

  const versionId = vaultUuid_();
  const autoVerify = ctx.user.role === VAULT_ROLES.SUPER_ADMIN && payload.markVerified;
  const reviewStatus = autoVerify ? 'Verified' : 'Submitted';

  const versionRec = {
    id: versionId,
    documentId: documentId,
    versionNumber: String(versionNumber),
    driveFileId: driveFile.getId(),
    fileName: payload.fileName,
    mimeType: payload.mimeType || blob.getContentType(),
    sizeBytes: String(bytes.length),
    checksumSha256: checksum,
    uploaderUserId: ctx.user.id,
    reviewStatus: reviewStatus,
    reviewerUserId: autoVerify ? ctx.user.id : '',
    reviewComment: autoVerify ? 'Uploaded and verified by Super Admin' : '',
    reviewedAt: autoVerify ? now : '',
    createdAt: now
  };
  dbInsert_('Document_Versions', versionRec);

  if (payload.documentId) {
    dbUpdateByKey_('Documents', 'id', documentId, function (cur) {
      return Object.assign({}, cur, {
        latestVersionId: versionId,
        latestApprovedVersionId: autoVerify ? versionId : cur.latestApprovedVersionId,
        updatedAt: now
      });
    });
  } else {
    dbInsert_('Documents', {
      id: documentId,
      companyId: payload.companyId,
      departmentId: payload.departmentName || '',
      verticalId: payload.verticalName || '',
      categoryId: payload.categoryName || '',
      checklistItemId: payload.checklistItemId || '',
      title: payload.title || payload.fileName,
      docType: payload.docType || 'Compliance Record',
      tags: payload.tags || '',
      financialYear: payload.financialYear || 'FY 2026-27',
      period: payload.period || 'General',
      confidentiality: payload.confidentiality || 'Internal',
      latestVersionId: versionId,
      latestApprovedVersionId: autoVerify ? versionId : '',
      driveFolderId: targetFolder.getId(),
      uploaderUserId: ctx.user.id,
      status: 'Active',
      createdAt: now,
      updatedAt: now
    });
  }

  // Update linked Checklist Item if present
  if (payload.checklistItemId) {
    dbUpdateByKey_('Checklist_Items', 'id', payload.checklistItemId, {
      status: autoVerify ? 'Verified' : 'Submitted',
      latestDocumentId: documentId,
      updatedAt: now
    });
  }

  // Update linked Task (or any task tied to this checklistItemId) automatically on upload
  const taskMatchIds = {};
  if (payload.taskId) taskMatchIds[payload.taskId] = true;
  const allTasks = dbReadAll_('Tasks', true);
  allTasks.forEach(function (t) {
    if (taskMatchIds[t.id] || (payload.checklistItemId && t.checklistItemId === payload.checklistItemId)) {
      dbUpdateByKey_('Tasks', 'id', t.id, {
        documentId: documentId,
        status: autoVerify ? 'Completed' : 'Pending Review',
        updatedAt: now
      });
    }
  });

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'DOCUMENT_UPLOADED',
    targetType: 'Document',
    targetId: documentId,
    companyId: payload.companyId,
    result: 'ALLOW',
    details: { fileName: payload.fileName, version: versionNumber, sizeBytes: bytes.length, checksum: checksum }
  });

  return { documentId: documentId, version: versionRec };
}

/**
 * Checks whether a user has an active, non-expired Document_Shares grant for a document.
 */
function hasDocumentShareAccess_(userId, documentId, mode) {
  if (!userId || !documentId) return false;
  const nowIso = vaultNowIso_();
  const shares = dbReadAll_('Document_Shares');
  return shares.some(function (s) {
    if (s.documentId !== documentId || s.targetUserId !== userId || s.status !== 'Active') return false;
    if (s.expiresAt && s.expiresAt < nowIso) return false;
    if (mode === 'download' && s.canDownload !== 'true') return false;
    return true;
  });
}

/**
 * Authorized in-app document retrieval (preview or download) without public Drive links.
 */
function apiGetDocumentContent(token, documentId, versionId, mode) {
  const ctx = authenticateRequest_(token);
  const doc = dbReadAll_('Documents').find(function (d) { return d.id === documentId; });
  if (!doc || doc.status !== 'Active') {
    throw new Error('Document not found or archived.');
  }

  const isConfidential = doc.confidentiality === 'Confidential' || doc.confidentiality === 'Restricted';
  const action = mode === 'download' ? 'download' : 'read';
  if (!hasDocumentShareAccess_(ctx.user.id, doc.id, mode)) {
    assertCompanyAccess_(ctx, doc.companyId, action, doc.departmentId, isConfidential, false);
  }

  const versions = dbReadAll_('Document_Versions').filter(function (v) { return v.documentId === documentId; });
  const targetVerId = versionId || doc.latestApprovedVersionId || doc.latestVersionId;
  const ver = versions.find(function (v) { return v.id === targetVerId; }) || versions[versions.length - 1];
  if (!ver) throw new Error('Document version not found.');

  const file = DriveApp.getFileById(ver.driveFileId);
  const size = file.getSize();
  const driveMime = String(file.getMimeType() || ver.mimeType || '');
  const ext = ver.fileName && ver.fileName.indexOf('.') >= 0 ? ver.fileName.split('.').pop().toLowerCase() : '';
  const isGoogleNative = driveMime.indexOf('application/vnd.google-apps.') === 0;
  const isOfficeDoc = ['xlsx', 'xls', 'docx', 'doc', 'pptx', 'ppt', 'odt', 'ods'].indexOf(ext) >= 0;
  const drivePreviewUrl = 'https://drive.google.com/file/d/' + ver.driveFileId + '/preview';

  if (mode !== 'download' && !isGoogleNative && (size > 15 * 1024 * 1024 || isOfficeDoc)) {
    writeAuditLog_({
      actorEmail: ctx.user.email,
      actorRole: ctx.user.role,
      action: 'DOCUMENT_PREVIEWED',
      targetType: 'Document',
      targetId: documentId,
      companyId: doc.companyId,
      result: 'ALLOW',
      details: { versionId: ver.id, versionNumber: ver.versionNumber, fileName: ver.fileName, mode: 'drive_iframe' }
    });
    return {
      document: doc,
      version: ver,
      previewMode: 'drive_iframe',
      drivePreviewUrl: drivePreviewUrl,
      base64Data: '',
      mimeType: driveMime || 'application/octet-stream',
      fileName: ver.fileName,
      privateDriveUrl: ctx.user.role === VAULT_ROLES.SUPER_ADMIN ? file.getUrl() : ''
    };
  }

  if (size > 15 * 1024 * 1024 && !isGoogleNative) {
    throw new Error('File exceeds 15 MB Apps Script download limit. Open via Drive link.');
  }

  let blob;
  if (isGoogleNative && mode !== 'download') {
    blob = file.getAs('application/pdf');
  } else {
    blob = file.getBlob();
  }
  const base64 = Utilities.base64Encode(blob.getBytes());
  let outMime = blob.getContentType() || ver.mimeType || 'application/octet-stream';
  if (outMime === 'application/octet-stream' && ver.fileName) {
    const mimeMap = {
      pdf: 'application/pdf',
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      webp: 'image/webp',
      gif: 'image/gif',
      csv: 'text/csv',
      tsv: 'text/plain',
      md: 'text/plain',
      txt: 'text/plain',
      json: 'application/json',
      xml: 'text/plain'
    };
    if (mimeMap[ext]) outMime = mimeMap[ext];
  }

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: mode === 'download' ? 'DOCUMENT_DOWNLOADED' : 'DOCUMENT_PREVIEWED',
    targetType: 'Document',
    targetId: documentId,
    companyId: doc.companyId,
    result: 'ALLOW',
    details: { versionId: ver.id, versionNumber: ver.versionNumber, fileName: ver.fileName }
  });

  return {
    document: doc,
    version: ver,
    previewMode: 'inline',
    drivePreviewUrl: drivePreviewUrl,
    base64Data: base64,
    mimeType: outMime,
    fileName: ver.fileName,
    privateDriveUrl: ctx.user.role === VAULT_ROLES.SUPER_ADMIN ? file.getUrl() : ''
  };
}

/**
 * Soft-archives a document (retains versions in Drive per retention policy).
 */
function apiArchiveDocument(token, documentId) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.COMPANY_ADMIN]);
  const doc = dbReadAll_('Documents').find(function (d) { return d.id === documentId; });
  if (!doc) throw new Error('Document not found.');
  assertCompanyAccess_(ctx, doc.companyId, 'write', doc.departmentId);

  dbUpdateByKey_('Documents', 'id', documentId, {
    status: 'Archived',
    updatedAt: vaultNowIso_()
  });

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'DOCUMENT_ARCHIVED',
    targetType: 'Document',
    targetId: documentId,
    companyId: doc.companyId,
    result: 'ALLOW'
  });

  return { ok: true };
}

/**
 * Restores an archived document back to Active status.
 */
function apiRestoreDocument(token, documentId) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.COMPANY_ADMIN]);
  const doc = dbReadAll_('Documents').find(function (d) { return d.id === documentId; });
  if (!doc || doc.status !== 'Archived') throw new Error('Archived document not found.');
  assertCompanyAccess_(ctx, doc.companyId, 'write', doc.departmentId);

  dbUpdateByKey_('Documents', 'id', documentId, {
    status: 'Active',
    updatedAt: vaultNowIso_()
  });

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'DOCUMENT_RESTORED',
    targetType: 'Document',
    targetId: documentId,
    companyId: doc.companyId,
    result: 'ALLOW'
  });

  return { ok: true };
}

/**
 * Super Admin Custodian Delete: moves all Drive file versions of a document
 * to Google Drive Trash (recoverable for 30 days in Drive), marks doc Deleted,
 * revokes active shares, and resets any linked checklist item back to Pending.
 */
function apiDeleteDocumentToTrash(token, documentId) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  const doc = dbReadAll_('Documents', true).find(function (d) { return d.id === documentId; });
  if (!doc || doc.status === 'Deleted') throw new Error('Document not found.');

  const versions = dbReadAll_('Document_Versions', true).filter(function (v) { return v.documentId === documentId; });
  let trashedCount = 0;
  versions.forEach(function (v) {
    if (v.driveFileId) {
      try {
        DriveApp.getFileById(v.driveFileId).setTrashed(true);
        trashedCount++;
      } catch (e) {}
    }
  });

  const now = vaultNowIso_();
  dbUpdateByKey_('Documents', 'id', documentId, {
    status: 'Deleted',
    updatedAt: now
  });

  // Revoke any active shares on this document
  const shares = dbReadAll_('Document_Shares', true);
  let sharesChanged = false;
  const nextShares = shares.map(function (s) {
    if (s.documentId === documentId && s.status === 'Active') {
      sharesChanged = true;
      return Object.assign({}, s, { status: 'Revoked', revokedBy: ctx.user.email, revokedAt: now });
    }
    return s;
  });
  if (sharesChanged) {
    dbReplaceAll_('Document_Shares', nextShares);
  }

  // If linked to a checklist item, reset pointer if it pointed to this deleted doc
  if (doc.checklistItemId) {
    const item = dbReadAll_('Checklist_Items', true).find(function (i) { return i.id === doc.checklistItemId; });
    if (item && item.latestDocumentId === documentId) {
      dbUpdateByKey_('Checklist_Items', 'id', item.id, {
        latestDocumentId: '',
        status: 'Pending',
        updatedAt: now
      });
    }
  }

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'DOCUMENT_MOVED_TO_DRIVE_TRASH',
    targetType: 'Document',
    targetId: documentId,
    companyId: doc.companyId,
    result: 'ALLOW',
    details: { title: doc.title, versionsTrashed: trashedCount }
  });

  return { ok: true, versionsTrashed: trashedCount };
}

/**
 * Privately shares a document with an allowlisted COSMOS user (zero public Drive links).
 */
function apiShareDocument(token, payload) {
  const ctx = authenticateRequest_(token);
  if (!payload || !payload.documentId || !payload.targetUserId) {
    throw new Error('Document and Target User are required.');
  }
  const doc = dbReadAll_('Documents').find(function (d) { return d.id === payload.documentId && d.status !== 'Archived'; });
  if (!doc) throw new Error('Document not found.');

  const isConf = doc.confidentiality === 'Confidential' || doc.confidentiality === 'Restricted';
  assertCompanyAccess_(ctx, doc.companyId, 'read', doc.departmentId, isConf, false);
  if (ctx.user.role !== VAULT_ROLES.SUPER_ADMIN && ctx.user.role !== VAULT_ROLES.CO_FOUNDER && ctx.user.role !== VAULT_ROLES.COMPANY_ADMIN) {
    throw new Error('FORBIDDEN: Only Super Admin, Co-founder, or Company Admin can share documents.');
  }

  const targetUser = dbReadAll_('Users', true).find(function (u) {
    return u.id === payload.targetUserId && u.status === 'Active';
  });
  if (!targetUser) throw new Error('Target user not found or inactive.');

  const now = vaultNowIso_();
  const share = {
    id: vaultUuid_(),
    documentId: doc.id,
    companyId: doc.companyId,
    targetUserId: targetUser.id,
    targetEmail: targetUser.email,
    canDownload: payload.canDownload ? 'true' : 'false',
    expiresAt: String(payload.expiresAt || '').trim(),
    status: 'Active',
    sharedBy: ctx.user.email,
    sharedAt: now,
    revokedBy: '',
    revokedAt: '',
    note: String(payload.note || '').trim()
  };
  dbInsert_('Document_Shares', share);

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'DOCUMENT_SHARED',
    targetType: 'Document',
    targetId: doc.id,
    companyId: doc.companyId,
    result: 'ALLOW',
    details: { targetEmail: targetUser.email, canDownload: share.canDownload, expiresAt: share.expiresAt }
  });

  try {
    MailApp.sendEmail(
      targetUser.email,
      '[COSMOS] Document Shared With You: ' + doc.title,
      'Hello ' + targetUser.fullName + ',\n\n' +
      ctx.user.fullName + ' (' + ctx.user.email + ') has shared a private document with you in COSMOS:\n' +
      'Document: ' + doc.title + '\n' +
      'Access: ' + (share.canDownload === 'true' ? 'View & Download' : 'View Only') + '\n' +
      (share.expiresAt ? 'Expires: ' + share.expiresAt + '\n' : '') +
      (share.note ? 'Note: ' + share.note + '\n' : '') +
      '\nSign in to COSMOS -> Document Vault to view this record.'
    );
  } catch (e) {}

  return share;
}

/**
 * Revokes an internal document share.
 */
function apiRevokeDocumentShare(token, shareId) {
  const ctx = authenticateRequest_(token);
  const share = dbReadAll_('Document_Shares', true).find(function (s) { return s.id === shareId; });
  if (!share) throw new Error('Share record not found.');
  if (ctx.user.role !== VAULT_ROLES.SUPER_ADMIN && share.sharedBy !== ctx.user.email) {
    assertCompanyAccess_(ctx, share.companyId, 'write');
  }

  const updated = dbUpdateByKey_('Document_Shares', 'id', shareId, {
    status: 'Revoked',
    revokedBy: ctx.user.email,
    revokedAt: vaultNowIso_()
  });

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'DOCUMENT_SHARE_REVOKED',
    targetType: 'Document',
    targetId: share.documentId,
    companyId: share.companyId,
    result: 'ALLOW',
    details: { targetEmail: share.targetEmail }
  });

  return updated;
}

/**
 * Extracts a Google Drive Folder or File ID from either a full URL or raw ID string.
 */
function extractDriveIdFromInput_(urlOrId) {
  const s = String(urlOrId || '').trim();
  if (!s) return '';
  const mFolder = s.match(/\/folders\/([a-zA-Z0-9_-]{10,})/);
  if (mFolder) return mFolder[1];
  const mFile = s.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
  if (mFile) return mFile[1];
  const mQuery = s.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (mQuery) return mQuery[1];
  return s;
}

/**
 * Previews files inside an owner-accessible Google Drive folder before importing into COSMOS.
 * Supports nested subfolders and Google Drive shortcuts.
 */
function assertDriveImporter_(token) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.COMPANY_ADMIN, VAULT_ROLES.DEPT_HEAD, VAULT_ROLES.CONTRIBUTOR]);
  if (ctx.user.role !== VAULT_ROLES.SUPER_ADMIN) {
    const canUploadAnywhere = (ctx.accessGrants || []).some(function (g) {
      try {
        const acts = JSON.parse(g.actionsJson || '[]');
        return acts.indexOf('*') >= 0 || acts.indexOf('upload') >= 0 || acts.indexOf('write') >= 0;
      } catch (e) { return false; }
    });
    if (!canUploadAnywhere) {
      throw new Error('FORBIDDEN: Upload/write access is required to import from Google Drive.');
    }
  }
  return ctx;
}

function assertFounderDriveOnly_(token) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  const ownerEmail = (Session.getEffectiveUser().getEmail() || '').toLowerCase().trim();
  if (ownerEmail && (ctx.user.email || '').toLowerCase().trim() !== ownerEmail) {
    throw new Error('FORBIDDEN: Only the deployment owner can browse the Founder Drive directly. Please connect your personal Google Drive instead.');
  }
  return ctx;
}

function isDriveFilePermitted_(fileName, mimeType, sizeBytes, allowed, blocked) {
  const isGoogleNative = mimeType && mimeType.indexOf('application/vnd.google-apps.') === 0;
  if (isGoogleNative) return { ok: true };
  const parts = String(fileName || '').split('.');
  const ext = parts.length > 1 ? parts[parts.length - 1].toLowerCase().trim() : '';
  if (!ext || blocked.indexOf(ext) >= 0 || allowed.indexOf(ext) < 0) {
    return { ok: false, reason: 'Extension .' + (ext || 'none') + ' not permitted' };
  }
  if (sizeBytes > 5 * 1024 * 1024 * 1024) {
    return { ok: false, reason: 'Exceeds 5 GB Drive copy limit' };
  }
  return { ok: true };
}

/**
 * Interactive Full Google Drive Explorer: lists BOTH Folders and Files from My Drive,
 * Shared with Me, nested subfolders, or live search results.
 */
function apiBrowseDriveFolders(token, parentFolderId, searchQuery) {
  const ctx = assertFounderDriveOnly_(token);
  const cfg = getSystemConfigMap_();
  const blocked = (cfg.blocked_extensions || 'exe,bat,cmd,sh,ps1,js,vbs,msi,dll,html,htm,svg')
    .split(',').map(function (s) { return s.trim().toLowerCase(); });
  const allowed = (cfg.allowed_extensions || 'pdf,xlsx,xls,csv,tsv,docx,doc,pptx,ppt,odt,ods,png,jpg,jpeg,webp,gif,txt,md,rtf,json,xml,zip')
    .split(',').map(function (s) { return s.trim().toLowerCase(); });

  const folders = [];
  const files = [];
  const breadcrumbs = [];
  const seenFolders = {};
  const seenFiles = {};
  const q = String(searchQuery || '').trim();
  const MAX_ITEMS = 80;

  function addFolderItem(f, srcLabel) {
    const id = f.getId();
    if (seenFolders[id]) return;
    seenFolders[id] = true;
    folders.push({ id: id, name: f.getName(), source: srcLabel });
  }

  function addFileItem(fi, srcLabel) {
    let target = fi;
    let mime = fi.getMimeType();
    if (mime === 'application/vnd.google-apps.shortcut') {
      try {
        const tid = fi.getTargetId();
        const tMime = fi.getTargetMimeType ? fi.getTargetMimeType() : '';
        if (tMime === 'application/vnd.google-apps.folder') {
          if (tid && !seenFolders[tid]) {
            seenFolders[tid] = true;
            folders.push({ id: tid, name: fi.getName() + ' (Shortcut)', source: 'Shortcut' });
          }
          return;
        }
        target = DriveApp.getFileById(tid);
        mime = target.getMimeType();
      } catch (e) { return; }
    }
    if (mime === 'application/vnd.google-apps.folder') return;
    const id = target.getId();
    if (seenFiles[id]) return;
    const name = target.getName();
    const size = target.getSize();
    const chk = isDriveFilePermitted_(name, mime, size, allowed, blocked);
    if (!chk.ok) return;
    seenFiles[id] = true;
    files.push({ id: id, name: name, mimeType: mime, sizeBytes: size, source: srcLabel });
  }

  if (q) {
    const safeQ = q.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    const fIter = DriveApp.searchFolders("title contains '" + safeQ + "' and trashed = false");
    while (fIter.hasNext() && folders.length < MAX_ITEMS) {
      try { addFolderItem(fIter.next(), 'Search Folder'); } catch (e) {}
    }
    const fileIter = DriveApp.searchFiles("title contains '" + safeQ + "' and trashed = false");
    while (fileIter.hasNext() && files.length < MAX_ITEMS) {
      try { addFileItem(fileIter.next(), 'Search File'); } catch (e) {}
    }
    return { parentId: '', parentName: 'Search: ' + q, breadcrumbs: [], folders: folders, files: files, actor: ctx.user.email };
  }

  if (!parentFolderId) {
    try {
      const root = DriveApp.getRootFolder();
      const myFolders = root.getFolders();
      while (myFolders.hasNext() && folders.length < MAX_ITEMS) {
        try { addFolderItem(myFolders.next(), 'My Drive'); } catch (e) {}
      }
      const myFiles = root.getFiles();
      while (myFiles.hasNext() && files.length < MAX_ITEMS) {
        try { addFileItem(myFiles.next(), 'My Drive'); } catch (e) {}
      }
    } catch (e) {}

    try {
      const sharedFolders = DriveApp.searchFolders('sharedWithMe = true and trashed = false');
      while (sharedFolders.hasNext() && folders.length < MAX_ITEMS * 2) {
        try { addFolderItem(sharedFolders.next(), 'Shared with Me'); } catch (e) {}
      }
      const sharedFiles = DriveApp.searchFiles('sharedWithMe = true and trashed = false');
      while (sharedFiles.hasNext() && files.length < MAX_ITEMS * 2) {
        try { addFileItem(sharedFiles.next(), 'Shared with Me'); } catch (e) {}
      }
    } catch (e) {}

    folders.sort(function (a, b) { return a.name.localeCompare(b.name); });
    files.sort(function (a, b) { return a.name.localeCompare(b.name); });
    return { parentId: '', parentName: 'My Drive & Shared with Me', breadcrumbs: [], folders: folders, files: files, actor: ctx.user.email };
  }

  const folder = DriveApp.getFolderById(parentFolderId);
  const subIter = folder.getFolders();
  while (subIter.hasNext() && folders.length < MAX_ITEMS) {
    try { addFolderItem(subIter.next(), 'Subfolder'); } catch (e) {}
  }
  const fileIter = folder.getFiles();
  while (fileIter.hasNext() && files.length < MAX_ITEMS) {
    try { addFileItem(fileIter.next(), folder.getName()); } catch (e) {}
  }

  try {
    let cur = folder;
    for (let depth = 0; depth < 4; depth++) {
      breadcrumbs.unshift({ id: cur.getId(), name: cur.getName() });
      const ps = cur.getParents();
      if (!ps.hasNext()) break;
      const p = ps.next();
      if (p.getId() === DriveApp.getRootFolder().getId()) break;
      cur = p;
    }
  } catch (e) {}

  folders.sort(function (a, b) { return a.name.localeCompare(b.name); });
  files.sort(function (a, b) { return a.name.localeCompare(b.name); });
  return {
    parentId: folder.getId(),
    parentName: folder.getName(),
    breadcrumbs: breadcrumbs,
    folders: folders,
    files: files,
    actor: ctx.user.email
  };
}

/**
 * Previews files inside an owner-accessible Google Drive folder before importing into COSMOS.
 * Supports nested subfolders (including empty folders), Drive shortcuts, and large MB/GB files via server-side Drive copy.
 */
function apiPreviewDriveFolder(token, folderUrlOrId, includeSubfolders) {
  const ctx = assertFounderDriveOnly_(token);
  const folderId = extractDriveIdFromInput_(folderUrlOrId);
  if (!folderId) throw new Error('Google Drive Folder URL or ID is required.');

  const folder = DriveApp.getFolderById(folderId);
  const cfg = getSystemConfigMap_();
  const maxDriveBytes = 5 * 1024 * 1024 * 1024; // 5 GB cap for Drive-to-Drive makeCopy
  const blocked = (cfg.blocked_extensions || 'exe,bat,cmd,sh,ps1,js,vbs,msi,dll,html,htm,svg')
    .split(',').map(function (s) { return s.trim().toLowerCase(); });
  const allowed = (cfg.allowed_extensions || 'pdf,xlsx,xls,csv,tsv,docx,doc,pptx,ppt,odt,ods,png,jpg,jpeg,webp,gif,txt,md,rtf,json,xml,zip')
    .split(',').map(function (s) { return s.trim().toLowerCase(); });

  const files = [];
  const skipped = [];
  const subfolders = [];
  const visitedFolders = {};
  const MAX_SCAN = 2000;

  function processFile(f, relPath) {
    let targetFile = f;
    let mime = f.getMimeType();
    if (mime === 'application/vnd.google-apps.shortcut') {
      try {
        const targetId = f.getTargetId();
        const targetMime = f.getTargetMimeType ? f.getTargetMimeType() : '';
        if (targetMime === 'application/vnd.google-apps.folder') {
          if (includeSubfolders) {
            const subF = DriveApp.getFolderById(targetId);
            scanFolder(subF, relPath ? (relPath + ' / ' + f.getName()) : f.getName());
          }
          return;
        }
        targetFile = DriveApp.getFileById(targetId);
        mime = targetFile.getMimeType();
      } catch (e) {
        skipped.push({ id: f.getId(), name: f.getName(), reason: 'Inaccessible Drive shortcut' });
        return;
      }
    }

    const name = targetFile.getName();
    const size = targetFile.getSize();
    const isGoogleNative = mime && mime.indexOf('application/vnd.google-apps.') === 0;
    const parts = name.split('.');
    const ext = parts.length > 1 ? parts[parts.length - 1].toLowerCase().trim() : '';

    if (!isGoogleNative && (!ext || blocked.indexOf(ext) >= 0 || allowed.indexOf(ext) < 0)) {
      skipped.push({ id: targetFile.getId(), name: name, reason: 'Extension .' + (ext || 'none') + ' not permitted' });
      return;
    }
    if (!isGoogleNative && size > maxDriveBytes) {
      skipped.push({ id: targetFile.getId(), name: name, reason: 'Exceeds 5 GB Drive copy limit' });
      return;
    }
    files.push({
      id: targetFile.getId(),
      name: name,
      mimeType: mime,
      sizeBytes: size,
      subfolder: relPath
    });
  }

  function scanFolder(fObj, relPath) {
    const fId = fObj.getId();
    if (visitedFolders[fId] || (files.length + skipped.length) >= MAX_SCAN) return;
    visitedFolders[fId] = true;
    if (relPath) subfolders.push(relPath);

    const it = fObj.getFiles();
    while (it.hasNext() && (files.length + skipped.length) < MAX_SCAN) {
      try {
        processFile(it.next(), relPath);
      } catch (e) {}
    }
    if (includeSubfolders) {
      const subIt = fObj.getFolders();
      while (subIt.hasNext() && (files.length + skipped.length) < MAX_SCAN) {
        try {
          const sf = subIt.next();
          scanFolder(sf, relPath ? (relPath + ' / ' + sf.getName()) : sf.getName());
        } catch (e) {}
      }
    }
  }

  scanFolder(folder, '');

  return {
    folderId: folder.getId(),
    folderName: folder.getName(),
    subfolders: subfolders,
    files: files,
    skipped: skipped,
    truncated: (files.length + skipped.length) >= MAX_SCAN,
    actor: ctx.user.email
  };
}

/**
 * Imports files from an existing Google Drive folder directly into COSMOS's private Vault
 * (server-side copy, zero public links, batched Sheet metadata insert).
 */
function apiImportDriveFolder(token, payload) {
  const ctx = assertFounderDriveOnly_(token);
  if (!payload || !payload.companyId || !payload.folderUrlOrId) {
    throw new Error('Company and Google Drive Folder URL/ID are required.');
  }
  const isConf = payload.confidentiality === 'Confidential' || payload.confidentiality === 'Restricted';
  assertCompanyAccess_(ctx, payload.companyId, 'upload', payload.departmentName, isConf, false);

  const company = dbReadAll_('Organisations').find(function (c) { return c.id === payload.companyId; });
  if (!company) throw new Error('Company not found.');

  const preview = apiPreviewDriveFolder(token, payload.folderUrlOrId, !!payload.includeSubfolders);
  const selectedSet = Array.isArray(payload.fileIds) && payload.fileIds.length > 0
    ? payload.fileIds.reduce(function (m, id) { m[id] = true; return m; }, {})
    : null;

  const toImport = preview.files.filter(function (f) { return !selectedSet || selectedSet[f.id]; });
  const baseCat = (payload.categoryName && String(payload.categoryName).trim() && String(payload.categoryName).trim() !== 'General')
    ? String(payload.categoryName).trim()
    : preview.folderName;
  if (toImport.length === 0 && (!preview.subfolders || preview.subfolders.length === 0)) {
    throw new Error('No permitted files or subfolders found to import.');
  }

  const now = vaultNowIso_();
  const autoVerify = ctx.user.role === VAULT_ROLES.SUPER_ADMIN && payload.markVerified;
  const docsBatch = [];
  const versBatch = [];
  const folderCache = {};
  const failedItems = [];

  const existingCatMap = {};
  dbReadAll_('Categories').forEach(function (c) {
    if (c.companyId === payload.companyId && String(c.status || 'Active') === 'Active') {
      existingCatMap[String(c.name || '').trim().toLowerCase()] = true;
    }
  });
  const newCatRows = [];
  [baseCat].concat((preview.subfolders || []).map(function (sf) { return baseCat + ' / ' + sf; })).forEach(function (catPath) {
    const key = catPath.trim().toLowerCase();
    if (!folderCache[catPath]) {
      folderCache[catPath] = resolveUploadTargetFolder_(
        company,
        payload.departmentName,
        catPath,
        payload.financialYear,
        payload.period,
        payload.verticalName
      );
    }
    if (!existingCatMap[key]) {
      existingCatMap[key] = true;
      newCatRows.push({
        id: vaultUuid_(),
        companyId: payload.companyId,
        departmentId: payload.departmentName || 'Corporate/Secretarial',
        verticalId: payload.verticalName || '',
        parentCategoryId: '',
        name: catPath,
        confidentiality: payload.confidentiality || 'Internal',
        retentionDays: '2920',
        driveFolderId: folderCache[catPath].getId(),
        status: 'Active',
        createdAt: now
      });
    }
  });
  if (newCatRows.length > 0) dbInsertMany_('Categories', newCatRows);

  toImport.forEach(function (item) {
    try {
      const srcFile = DriveApp.getFileById(item.id);
      const catPath = item.subfolder ? (baseCat + ' / ' + item.subfolder) : baseCat;
      if (!folderCache[catPath]) {
        folderCache[catPath] = resolveUploadTargetFolder_(
          company,
          payload.departmentName,
          catPath,
          payload.financialYear,
          payload.period,
          payload.verticalName
        );
      }
      const targetFolder = folderCache[catPath];

      const destFile = srcFile.makeCopy(item.name, targetFolder);
      const finalMime = item.mimeType;
      const finalName = item.name;
      const sizeBytes = item.sizeBytes;
      let checksum = '';

      if ((!finalMime || finalMime.indexOf('application/vnd.google-apps.') !== 0) && sizeBytes <= 10 * 1024 * 1024) {
        try {
          const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, destFile.getBlob().getBytes());
          checksum = digest.map(function (b) {
            const v = (b < 0 ? b + 256 : b).toString(16);
            return v.length === 1 ? '0' + v : v;
          }).join('');
        } catch (e) {}
      }

      try {
        destFile.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
      } catch (e) {}

      const docId = vaultUuid_();
      const verId = vaultUuid_();
      const reviewStatus = autoVerify ? 'Verified' : 'Submitted';

      docsBatch.push({
        id: docId,
        companyId: payload.companyId,
        departmentId: payload.departmentName || '',
        verticalId: payload.verticalName || '',
        categoryId: catPath,
        checklistItemId: '',
        title: finalName,
        docType: 'Imported Folder Record',
        tags: payload.tags || ('folder-import,' + preview.folderName),
        financialYear: payload.financialYear || 'FY 2026-27',
        period: payload.period || 'General',
        confidentiality: payload.confidentiality || 'Internal',
        latestVersionId: verId,
        latestApprovedVersionId: autoVerify ? verId : '',
        driveFolderId: targetFolder.getId(),
        uploaderUserId: ctx.user.id,
        status: 'Active',
        createdAt: now,
        updatedAt: now
      });

      versBatch.push({
        id: verId,
        documentId: docId,
        versionNumber: '1',
        driveFileId: destFile.getId(),
        fileName: finalName,
        mimeType: finalMime || 'application/octet-stream',
        sizeBytes: String(sizeBytes || 0),
        checksumSha256: checksum,
        uploaderUserId: ctx.user.id,
        reviewStatus: reviewStatus,
        reviewerUserId: autoVerify ? ctx.user.id : '',
        reviewComment: autoVerify ? 'Imported and verified by Super Admin' : '',
        reviewedAt: autoVerify ? now : '',
        createdAt: now
      });
    } catch (err) {
      failedItems.push({ name: item.name, reason: err.message });
    }
  });

  if (docsBatch.length) dbInsertMany_('Documents', docsBatch);
  if (versBatch.length) dbInsertMany_('Document_Versions', versBatch);

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'DRIVE_FOLDER_IMPORTED',
    targetType: 'Organisation',
    targetId: company.id,
    companyId: company.id,
    result: 'ALLOW',
    details: { sourceFolderId: preview.folderId, sourceFolderName: preview.folderName, importedCount: docsBatch.length, subfolderCount: (preview.subfolders || []).length, failedCount: failedItems.length }
  });

  return {
    importedCount: docsBatch.length,
    subfolderCount: (preview.subfolders || []).length,
    skippedCount: preview.skipped.length,
    failedCount: failedItems.length,
    folderName: preview.folderName
  };
}

/**
 * Imports individually selected Google Drive files directly from Drive Explorer into COSMOS.
 */
function apiImportDriveFiles(token, payload) {
  const ctx = assertFounderDriveOnly_(token);
  if (!payload || !payload.companyId || !Array.isArray(payload.fileIds) || !payload.fileIds.length) {
    throw new Error('Company and at least one Google Drive file must be selected.');
  }
  const isConf = payload.confidentiality === 'Confidential' || payload.confidentiality === 'Restricted';
  assertCompanyAccess_(ctx, payload.companyId, 'upload', payload.departmentName, isConf, false);

  const company = dbReadAll_('Organisations').find(function (c) { return c.id === payload.companyId; });
  if (!company) throw new Error('Company not found.');

  const cfg = getSystemConfigMap_();
  const blocked = (cfg.blocked_extensions || 'exe,bat,cmd,sh,ps1,js,vbs,msi,dll,html,htm,svg')
    .split(',').map(function (s) { return s.trim().toLowerCase(); });
  const allowed = (cfg.allowed_extensions || 'pdf,xlsx,xls,csv,tsv,docx,doc,pptx,ppt,odt,ods,png,jpg,jpeg,webp,gif,txt,md,rtf,json,xml,zip')
    .split(',').map(function (s) { return s.trim().toLowerCase(); });

  const catPath = (payload.categoryName && String(payload.categoryName).trim()) ? String(payload.categoryName).trim() : 'General';
  const targetFolder = resolveUploadTargetFolder_(
    company,
    payload.departmentName,
    catPath,
    payload.financialYear,
    payload.period,
    payload.verticalName
  );

  const now = vaultNowIso_();
  const autoVerify = ctx.user.role === VAULT_ROLES.SUPER_ADMIN && payload.markVerified;
  const docsBatch = [];
  const versBatch = [];
  const failedItems = [];

  payload.fileIds.forEach(function (fileId) {
    try {
      const srcFile = DriveApp.getFileById(fileId);
      const finalName = srcFile.getName();
      const finalMime = srcFile.getMimeType();
      const sizeBytes = srcFile.getSize();
      const chk = isDriveFilePermitted_(finalName, finalMime, sizeBytes, allowed, blocked);
      if (!chk.ok) {
        failedItems.push({ name: finalName, reason: chk.reason });
        return;
      }

      const destFile = srcFile.makeCopy(finalName, targetFolder);
      try { destFile.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (e) {}

      let checksum = '';
      if ((!finalMime || finalMime.indexOf('application/vnd.google-apps.') !== 0) && sizeBytes <= 10 * 1024 * 1024) {
        try {
          const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, destFile.getBlob().getBytes());
          checksum = digest.map(function (b) {
            const v = (b < 0 ? b + 256 : b).toString(16);
            return v.length === 1 ? '0' + v : v;
          }).join('');
        } catch (e) {}
      }

      const docId = vaultUuid_();
      const verId = vaultUuid_();
      const reviewStatus = autoVerify ? 'Verified' : 'Submitted';

      docsBatch.push({
        id: docId,
        companyId: payload.companyId,
        departmentId: payload.departmentName || '',
        verticalId: payload.verticalName || '',
        categoryId: catPath,
        checklistItemId: '',
        title: finalName,
        docType: 'Drive File Import',
        tags: payload.tags || 'drive-import',
        financialYear: payload.financialYear || 'FY 2026-27',
        period: payload.period || 'General',
        confidentiality: payload.confidentiality || 'Internal',
        latestVersionId: verId,
        latestApprovedVersionId: autoVerify ? verId : '',
        driveFolderId: targetFolder.getId(),
        uploaderUserId: ctx.user.id,
        status: 'Active',
        createdAt: now,
        updatedAt: now
      });

      versBatch.push({
        id: verId,
        documentId: docId,
        versionNumber: '1',
        driveFileId: destFile.getId(),
        fileName: finalName,
        mimeType: finalMime || 'application/octet-stream',
        sizeBytes: String(sizeBytes || 0),
        checksumSha256: checksum,
        uploaderUserId: ctx.user.id,
        reviewStatus: reviewStatus,
        reviewerUserId: autoVerify ? ctx.user.id : '',
        reviewComment: autoVerify ? 'Imported from Drive & verified by Super Admin' : '',
        reviewedAt: autoVerify ? now : '',
        createdAt: now
      });
    } catch (err) {
      failedItems.push({ name: fileId, reason: err.message });
    }
  });

  if (docsBatch.length) dbInsertMany_('Documents', docsBatch);
  if (versBatch.length) dbInsertMany_('Document_Versions', versBatch);

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'DRIVE_FILES_IMPORTED',
    targetType: 'Organisation',
    targetId: company.id,
    companyId: company.id,
    result: 'ALLOW',
    details: { importedCount: docsBatch.length, failedCount: failedItems.length, category: catPath }
  });

  return {
    importedCount: docsBatch.length,
    failedCount: failedItems.length
  };
}

/**
 * Creates a private folder (or nested subfolder) in Google Drive and registers it in Categories.
 */
function apiCreateVaultFolder(token, payload) {
  const ctx = authenticateRequest_(token);
  if (!payload || !payload.companyId || !payload.folderName) {
    throw new Error('Company and Folder Name are required.');
  }
  const deptName = String(payload.departmentId || 'Corporate/Secretarial').trim();
  assertCompanyAccess_(ctx, payload.companyId, 'write', deptName, false, false);

  const rawName = String(payload.folderName || '').trim();
  if (!rawName || rawName.indexOf('..') >= 0 || /[\/\\<>:"|?*]/.test(rawName)) {
    throw new Error('Folder name cannot contain / \\ < > : " | ? * or ..');
  }

  const company = dbReadAll_('Organisations').find(function (c) { return c.id === payload.companyId; });
  if (!company) throw new Error('Company not found.');

  const rootId = getProps_().getProperty(VAULT_PROP_KEYS.ROOT_FOLDER_ID);
  if (!rootId) throw new Error('Root Drive Folder ID is not configured.');
  const rootFolder = DriveApp.getFolderById(rootId);

  let compFolder = null;
  if (company.driveFolderId) {
    try { compFolder = DriveApp.getFolderById(company.driveFolderId); } catch (e) {}
  }
  if (!compFolder) {
    compFolder = getOrCreatePrivateFolder_(rootFolder, company.id + ' - ' + company.legalName);
    dbUpdateByKey_('Organisations', 'id', company.id, { driveFolderId: compFolder.getId(), updatedAt: vaultNowIso_() });
  }

  const deptFolder = getOrCreatePrivateFolder_(compFolder, deptName);
  const parentParts = String(payload.parentPath || '').split(/\s*\/\s*/).map(function (s) { return s.trim(); }).filter(Boolean);
  let targetParent = deptFolder;
  parentParts.forEach(function (seg) {
    targetParent = getOrCreatePrivateFolder_(targetParent, seg);
  });

  const createdDriveFolder = getOrCreatePrivateFolder_(targetParent, rawName);
  const fullPath = parentParts.concat([rawName]).join(' / ');

  const existing = dbReadAll_('Categories', true).find(function (c) {
    return c.companyId === company.id &&
      String(c.departmentId || '') === deptName &&
      String(c.name || '').trim().toLowerCase() === fullPath.toLowerCase() &&
      String(c.status || 'Active') === 'Active';
  });

  if (existing) {
    return { category: existing, folderPath: existing.name, driveFolderId: existing.driveFolderId || createdDriveFolder.getId(), existed: true };
  }

  const record = {
    id: vaultUuid_(),
    companyId: company.id,
    departmentId: deptName,
    verticalId: '',
    parentCategoryId: '',
    name: fullPath,
    confidentiality: String(payload.confidentiality || 'Internal'),
    retentionDays: '2920',
    driveFolderId: createdDriveFolder.getId(),
    status: 'Active',
    createdAt: vaultNowIso_()
  };
  dbInsert_('Categories', record);

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'FOLDER_CREATED',
    targetType: 'Category',
    targetId: record.id,
    companyId: company.id,
    result: 'ALLOW',
    details: { department: deptName, folderPath: fullPath, driveFolderId: record.driveFolderId }
  });

  return { category: record, folderPath: fullPath, driveFolderId: record.driveFolderId, existed: false };
}

/**
 * Deletes a Vault folder (and optional subfolders).
 * Moves Drive folders to Trash; optionally moves contained documents to 'General' (safe)
 * OR moves files to Google Drive Trash (Super Admin explicit choice).
 */
function apiDeleteVaultFolder(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.COMPANY_ADMIN]);
  if (!payload || !payload.folderPath) {
    throw new Error('Folder path is required.');
  }
  const folderPath = String(payload.folderPath).trim();
  if (!folderPath || folderPath === 'General') {
    throw new Error('The default "General" folder cannot be deleted.');
  }
  const compId = String(payload.companyId || '').trim();
  const deptId = String(payload.departmentId || '').trim();

  if (compId) {
    assertCompanyAccess_(ctx, compId, 'write', deptId);
  } else if (ctx.user.role !== VAULT_ROLES.SUPER_ADMIN) {
    throw new Error('FORBIDDEN: Select a specific company or contact Super Admin to delete cross-entity folders.');
  }

  const deleteFiles = !!payload.deleteFiles && ctx.user.role === VAULT_ROLES.SUPER_ADMIN;
  const prefix = folderPath + ' / ';
  const now = vaultNowIso_();

  function pathMatches(p) {
    const clean = String(p || '').trim();
    return clean === folderPath || clean.indexOf(prefix) === 0;
  }

  // 1. Remove matching Categories rows & trash their private Drive folders
  const allCats = dbReadAll_('Categories', true);
  let removedCategories = 0;
  let trashedDriveFolders = 0;
  allCats.forEach(function (c) {
    if (String(c.status || 'Active') !== 'Active') return;
    if (compId && c.companyId !== compId) return;
    if (deptId && c.departmentId && c.departmentId !== deptId) return;
    if (!pathMatches(c.name)) return;

    if (c.driveFolderId) {
      try {
        DriveApp.getFolderById(c.driveFolderId).setTrashed(true);
        trashedDriveFolders++;
      } catch (e) {}
    }
    dbUpdateByKey_('Categories', 'id', c.id, { status: 'Removed' });
    removedCategories++;
  });

  // 2. Handle documents inside this folder (or subfolders)
  const allDocs = dbReadAll_('Documents', true);
  const matchingDocs = allDocs.filter(function (d) {
    if (d.status === 'Deleted') return false;
    if (compId && d.companyId !== compId) return false;
    if (deptId && d.departmentId !== deptId) return false;
    return pathMatches(d.categoryId);
  });

  let movedDocs = 0;
  let trashedFiles = 0;
  if (deleteFiles && matchingDocs.length > 0) {
    const allVers = dbReadAll_('Document_Versions', true);
    const allShares = dbReadAll_('Document_Shares', true);
    matchingDocs.forEach(function (doc) {
      allVers.filter(function (v) { return v.documentId === doc.id; }).forEach(function (v) {
        if (v.driveFileId) {
          try {
            DriveApp.getFileById(v.driveFileId).setTrashed(true);
            trashedFiles++;
          } catch (e) {}
        }
      });
      allShares.filter(function (s) { return s.documentId === doc.id && s.status === 'Active'; }).forEach(function (s) {
        dbUpdateByKey_('Document_Shares', 'id', s.id, { status: 'Revoked' });
      });
      dbUpdateByKey_('Documents', 'id', doc.id, { status: 'Deleted', updatedAt: now });
    });
  } else if (matchingDocs.length > 0) {
    matchingDocs.forEach(function (doc) {
      dbUpdateByKey_('Documents', 'id', doc.id, { categoryId: 'General', updatedAt: now });
      movedDocs++;
    });
  }

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'FOLDER_DELETED',
    targetType: 'Category',
    companyId: compId || '*',
    result: 'ALLOW',
    details: {
      folderPath: folderPath,
      removedCategories: removedCategories,
      trashedDriveFolders: trashedDriveFolders,
      deleteFiles: deleteFiles,
      movedDocsToGeneral: movedDocs,
      trashedFiles: trashedFiles
    }
  });

  return {
    ok: true,
    folderPath: folderPath,
    removedCategories: removedCategories,
    trashedDriveFolders: trashedDriveFolders,
    movedDocs: movedDocs,
    deletedDocs: deleteFiles ? matchingDocs.length : 0,
    trashedFiles: trashedFiles
  };
}

function userDriveApiJson_(url, accessToken) {
  const resp = UrlFetchApp.fetch(url, {
    method: 'get',
    headers: { Authorization: 'Bearer ' + accessToken },
    muteHttpExceptions: true
  });
  const code = resp.getResponseCode();
  if (code === 401 || code === 403) {
    throw new Error('USER_DRIVE_AUTH_EXPIRED: Your Google Drive authorization expired or was denied. Please reconnect your Google Drive.');
  }
  if (code < 200 || code >= 300) {
    throw new Error('USER_DRIVE_API_ERROR (' + code + '): ' + resp.getContentText().slice(0, 200));
  }
  return JSON.parse(resp.getContentText() || '{}');
}

function getGoogleExportSpec_(mimeType, origName) {
  const map = {
    'application/vnd.google-apps.document': {
      exportMime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ext: '.docx'
    },
    'application/vnd.google-apps.spreadsheet': {
      exportMime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ext: '.xlsx'
    },
    'application/vnd.google-apps.presentation': {
      exportMime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      ext: '.pptx'
    },
    'application/vnd.google-apps.drawing': {
      exportMime: 'application/pdf',
      ext: '.pdf'
    }
  };
  const spec = map[mimeType];
  if (!spec) return null;
  const cleanName = String(origName || 'document');
  const finalName = cleanName.toLowerCase().endsWith(spec.ext) ? cleanName : (cleanName + spec.ext);
  return { exportMime: spec.exportMime, finalName: finalName };
}

/**
 * Imports files or folders from the logged-in user's OWN Google Drive using their
 * browser-issued OAuth access token (never reads the Founder's Drive).
 */
function apiImportFromUserDriveToken(token, payload) {
  const ctx = assertDriveImporter_(token);
  if (!payload || !payload.companyId || !payload.driveAccessToken) {
    throw new Error('Company and user Google Drive authorization token are required.');
  }
  const accessToken = String(payload.driveAccessToken).trim();
  const isConf = payload.confidentiality === 'Confidential' || payload.confidentiality === 'Restricted';
  assertCompanyAccess_(ctx, payload.companyId, 'upload', payload.departmentName, isConf, false);

  const company = dbReadAll_('Organisations').find(function (c) { return c.id === payload.companyId; });
  if (!company) throw new Error('Company not found.');

  const cfg = getSystemConfigMap_();
  const blocked = (cfg.blocked_extensions || 'exe,bat,cmd,sh,ps1,js,vbs,msi,dll,html,htm,svg')
    .split(',').map(function (s) { return s.trim().toLowerCase(); });
  const allowed = (cfg.allowed_extensions || 'pdf,xlsx,xls,csv,tsv,docx,doc,pptx,ppt,odt,ods,png,jpg,jpeg,webp,gif,txt,md,rtf,json,xml,zip')
    .split(',').map(function (s) { return s.trim().toLowerCase(); });
  const maxFetchBytes = 45 * 1024 * 1024; // UrlFetchApp 50MB response cap

  let itemsToImport = [];
  const subFoldersSeen = {};
  let rootFolderName = '';

  if (payload.folderId) {
    const fMeta = userDriveApiJson_(
      'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(payload.folderId) + '?fields=id,name,mimeType&supportsAllDrives=true',
      accessToken
    );
    rootFolderName = fMeta.name || 'Imported Folder';
    const includeSub = !!payload.includeSubfolders;
    const visited = {};
    const selectedSet = Array.isArray(payload.fileIds) && payload.fileIds.length
      ? payload.fileIds.reduce(function (m, id) { m[id] = true; return m; }, {})
      : null;

    function walkUserFolder(fId, relPath) {
      if (visited[fId] || itemsToImport.length >= 250) return;
      visited[fId] = true;
      if (relPath) subFoldersSeen[relPath] = true;

      let pageToken = '';
      do {
        const q = encodeURIComponent("'" + fId.replace(/'/g, "\\'") + "' in parents and trashed = false");
        const url = 'https://www.googleapis.com/drive/v3/files?q=' + q +
          '&fields=nextPageToken,files(id,name,mimeType,size,shortcutDetails)&pageSize=200&supportsAllDrives=true&includeItemsFromAllDrives=true' +
          (pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : '');
        const res = userDriveApiJson_(url, accessToken);
        (res.files || []).forEach(function (it) {
          let effId = it.id;
          let effMime = it.mimeType;
          if (effMime === 'application/vnd.google-apps.shortcut' && it.shortcutDetails && it.shortcutDetails.targetId) {
            effId = it.shortcutDetails.targetId;
            effMime = it.shortcutDetails.targetMimeType || effMime;
          }
          if (effMime === 'application/vnd.google-apps.folder') {
            if (includeSub) walkUserFolder(effId, relPath ? (relPath + ' / ' + it.name) : it.name);
          } else {
            if (!selectedSet || selectedSet[effId] || selectedSet[it.id]) {
              itemsToImport.push({
                id: effId,
                name: it.name,
                mimeType: effMime,
                sizeBytes: Number(it.size || 0),
                subfolder: relPath
              });
            }
          }
        });
        pageToken = res.nextPageToken || '';
      } while (pageToken && itemsToImport.length < 250);
    }
    walkUserFolder(payload.folderId, '');
  } else if (Array.isArray(payload.files) && payload.files.length) {
    itemsToImport = payload.files.slice(0, 100);
  } else if (Array.isArray(payload.fileIds) && payload.fileIds.length) {
    payload.fileIds.slice(0, 100).forEach(function (fid) {
      const meta = userDriveApiJson_(
        'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(fid) + '?fields=id,name,mimeType,size&supportsAllDrives=true',
        accessToken
      );
      itemsToImport.push({
        id: meta.id,
        name: meta.name,
        mimeType: meta.mimeType,
        sizeBytes: Number(meta.size || 0),
        subfolder: ''
      });
    });
  }

  if (!itemsToImport.length && !Object.keys(subFoldersSeen).length) {
    throw new Error('No files or folders selected from your Google Drive.');
  }

  const baseCat = (payload.categoryName && String(payload.categoryName).trim() && String(payload.categoryName).trim() !== 'General')
    ? String(payload.categoryName).trim()
    : (rootFolderName || 'General');

  const now = vaultNowIso_();
  const autoVerify = ctx.user.role === VAULT_ROLES.SUPER_ADMIN && payload.markVerified;
  const docsBatch = [];
  const versBatch = [];
  const failedItems = [];
  const folderCache = {};
  const existingCats = dbReadAll_('Categories');
  const existingCatNames = {};
  existingCats.forEach(function (c) {
    if (c.companyId === payload.companyId && String(c.status || 'Active') === 'Active') {
      existingCatNames[(c.departmentId || '') + '::' + String(c.name || '').trim()] = true;
    }
  });
  const newCatRows = [];

  function ensureCat(catName) {
    const key = (payload.departmentName || '') + '::' + catName;
    if (!existingCatNames[key]) {
      existingCatNames[key] = true;
      newCatRows.push({
        id: vaultUuid_(),
        companyId: payload.companyId,
        departmentId: payload.departmentName || '',
        verticalId: payload.verticalName || '',
        parentCategoryId: '',
        name: catName,
        confidentiality: payload.confidentiality || 'Internal',
        retentionDays: '2555',
        driveFolderId: '',
        status: 'Active',
        createdAt: now
      });
    }
    if (!folderCache[catName]) {
      folderCache[catName] = resolveUploadTargetFolder_(
        company,
        payload.departmentName,
        catName,
        payload.financialYear,
        payload.period,
        payload.verticalName
      );
    }
    return folderCache[catName];
  }

  Object.keys(subFoldersSeen).forEach(function (subPath) {
    const fullCat = baseCat === 'General' ? subPath : (baseCat + ' / ' + subPath);
    ensureCat(fullCat);
  });

  itemsToImport.forEach(function (item) {
    try {
      const exportSpec = getGoogleExportSpec_(item.mimeType, item.name);
      const finalName = exportSpec ? exportSpec.finalName : item.name;
      const finalMime = exportSpec ? exportSpec.exportMime : (item.mimeType || 'application/octet-stream');

      if (!exportSpec) {
        if (item.sizeBytes > maxFetchBytes) {
          failedItems.push({ name: item.name, reason: 'Exceeds 45 MB user-Drive transfer limit (use PC upload or share with Founder)' });
          return;
        }
        const chk = isDriveFilePermitted_(finalName, finalMime, item.sizeBytes, allowed, blocked);
        if (!chk.ok) {
          failedItems.push({ name: item.name, reason: chk.reason });
          return;
        }
      }

      const dlUrl = exportSpec
        ? 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(item.id) + '/export?mimeType=' + encodeURIComponent(exportSpec.exportMime)
        : 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(item.id) + '?alt=media&supportsAllDrives=true';
      const fileResp = UrlFetchApp.fetch(dlUrl, {
        method: 'get',
        headers: { Authorization: 'Bearer ' + accessToken },
        muteHttpExceptions: true
      });
      if (fileResp.getResponseCode() < 200 || fileResp.getResponseCode() >= 300) {
        failedItems.push({ name: item.name, reason: 'Download HTTP ' + fileResp.getResponseCode() });
        return;
      }

      const blob = fileResp.getBlob().setName(finalName);
      const actualSize = blob.getBytes().length;
      const catPath = item.subfolder ? (baseCat === 'General' ? item.subfolder : (baseCat + ' / ' + item.subfolder)) : baseCat;
      const targetFolder = ensureCat(catPath);
      const destFile = targetFolder.createFile(blob);
      try { destFile.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (e) {}

      let checksum = '';
      if (actualSize <= 10 * 1024 * 1024) {
        try {
          const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, blob.getBytes());
          checksum = digest.map(function (b) {
            const v = (b < 0 ? b + 256 : b).toString(16);
            return v.length === 1 ? '0' + v : v;
          }).join('');
        } catch (e) {}
      }

      const docId = vaultUuid_();
      const verId = vaultUuid_();
      const reviewStatus = autoVerify ? 'Verified' : 'Submitted';

      docsBatch.push({
        id: docId,
        companyId: payload.companyId,
        departmentId: payload.departmentName || '',
        verticalId: payload.verticalName || '',
        categoryId: catPath,
        checklistItemId: '',
        title: finalName,
        docType: 'User Drive Import',
        tags: payload.tags || 'user-drive-import',
        financialYear: payload.financialYear || 'FY 2026-27',
        period: payload.period || 'General',
        confidentiality: payload.confidentiality || 'Internal',
        latestVersionId: verId,
        latestApprovedVersionId: autoVerify ? verId : '',
        driveFolderId: targetFolder.getId(),
        uploaderUserId: ctx.user.id,
        status: 'Active',
        createdAt: now,
        updatedAt: now
      });

      versBatch.push({
        id: verId,
        documentId: docId,
        versionNumber: '1',
        driveFileId: destFile.getId(),
        fileName: finalName,
        mimeType: finalMime,
        sizeBytes: String(actualSize),
        checksumSha256: checksum,
        uploaderUserId: ctx.user.id,
        reviewStatus: reviewStatus,
        reviewerUserId: autoVerify ? ctx.user.id : '',
        reviewComment: autoVerify ? 'Imported from user Google Drive & verified by Super Admin' : '',
        reviewedAt: autoVerify ? now : '',
        createdAt: now
      });
    } catch (err) {
      failedItems.push({ name: item.name || item.id, reason: err.message });
    }
  });

  if (newCatRows.length) dbInsertMany_('Categories', newCatRows);
  if (docsBatch.length) dbInsertMany_('Documents', docsBatch);
  if (versBatch.length) dbInsertMany_('Document_Versions', versBatch);

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'USER_DRIVE_IMPORTED',
    targetType: 'Organisation',
    targetId: company.id,
    companyId: company.id,
    result: 'ALLOW',
    details: { importedCount: docsBatch.length, failedCount: failedItems.length, folderName: rootFolderName, category: baseCat }
  });

  return {
    importedCount: docsBatch.length,
    failedCount: failedItems.length,
    failedItems: failedItems.slice(0, 10),
    subfolderCount: Object.keys(subFoldersSeen).length,
    folderName: rootFolderName || baseCat
  };
}

