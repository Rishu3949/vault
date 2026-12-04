/**
 * Invincible Vault - Checklists, Bulk Import, Idempotent Periods, N/A & Review Workflows
 */

/**
 * Computes completion percentage per Section 06:
 * Verified applicable / Total applicable due; approved N/A excluded;
 * pending N/A stays applicable; future items separated; 0 applicable -> 'N/A'.
 */
function computeCompanyCompletion_(items, referenceDateIso) {
  const refDate = referenceDateIso || vaultNowIso_().slice(0, 10);
  let applicableDue = 0;
  let verifiedDue = 0;
  let approvedNa = 0;
  let pendingNa = 0;
  let overdue = 0;
  let pendingReview = 0;
  let futureItems = 0;

  items.forEach(function (it) {
    if (it.status === 'Approved N/A') {
      approvedNa++;
      return;
    }
    if (it.status === 'Pending N/A') {
      pendingNa++;
    }

    const isFuture = it.dueDate && it.dueDate > refDate && it.status === 'Pending';
    if (isFuture) {
      futureItems++;
      return;
    }

    applicableDue++;
    if (it.status === 'Verified') {
      verifiedDue++;
    } else if (it.status === 'Submitted' || it.status === 'Under Review') {
      pendingReview++;
    } else if (it.status === 'Overdue' || (it.dueDate && it.dueDate < refDate && it.status === 'Pending')) {
      overdue++;
    }
  });

  return {
    applicableDue: applicableDue,
    verifiedDue: verifiedDue,
    approvedNa: approvedNa,
    pendingNa: pendingNa,
    overdue: overdue,
    pendingReview: pendingReview,
    futureItems: futureItems,
    completionDisplay: applicableDue === 0 ? 'N/A' : Math.round((verifiedDue / applicableDue) * 100) + '%',
    completionPercent: applicableDue === 0 ? null : Math.round((verifiedDue / applicableDue) * 100)
  };
}

/**
 * Super Admin: Create or update a checklist template.
 */
function apiSaveChecklistTemplate(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  if (!payload || !payload.itemName || !payload.department) {
    throw new Error('Item Name and Department are required.');
  }
  const now = vaultNowIso_();
  let record;

  if (payload.id) {
    record = dbUpdateByKey_('Checklist_Templates', 'id', payload.id, {
      jurisdiction: String(payload.jurisdiction || 'India').trim(),
      entityType: String(payload.entityType || 'Private Limited').trim(),
      department: String(payload.department).trim(),
      category: String(payload.category || 'General').trim(),
      itemName: String(payload.itemName).trim(),
      frequency: String(payload.frequency || 'Annual').trim(),
      applicabilityDefault: String(payload.applicabilityDefault || 'Required').trim(),
      reviewerRole: String(payload.reviewerRole || VAULT_ROLES.COMPANY_ADMIN).trim(),
      dueRule: String(payload.dueRule || '').trim(),
      expiryRule: String(payload.expiryRule || '').trim(),
      confidentiality: String(payload.confidentiality || 'Internal').trim(),
      instructions: String(payload.instructions || '').trim(),
      status: String(payload.status || 'Active').trim()
    });
  } else {
    record = {
      id: 'tpl-' + vaultUuid_().slice(0, 8),
      jurisdiction: String(payload.jurisdiction || 'India').trim(),
      entityType: String(payload.entityType || 'Private Limited').trim(),
      department: String(payload.department).trim(),
      category: String(payload.category || 'General').trim(),
      itemName: String(payload.itemName).trim(),
      frequency: String(payload.frequency || 'Annual').trim(),
      applicabilityDefault: String(payload.applicabilityDefault || 'Required').trim(),
      reviewerRole: String(payload.reviewerRole || VAULT_ROLES.COMPANY_ADMIN).trim(),
      dueRule: String(payload.dueRule || '').trim(),
      expiryRule: String(payload.expiryRule || '').trim(),
      confidentiality: String(payload.confidentiality || 'Internal').trim(),
      instructions: String(payload.instructions || '').trim(),
      status: 'Active',
      createdAt: now
    };
    dbInsert_('Checklist_Templates', record);
  }

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: payload.id ? 'TEMPLATE_UPDATED' : 'TEMPLATE_CREATED',
    targetType: 'Checklist_Template',
    targetId: record.id,
    result: 'ALLOW',
    details: { itemName: record.itemName, jurisdiction: record.jurisdiction }
  });

  return record;
}

/**
 * Super Admin: Preview & validate or execute bulk checklist template import.
 * Never silently overwrites existing records; reports duplicates and validation errors.
 */
function apiImportChecklistTemplates(token, rows, commit) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  if (!Array.isArray(rows)) throw new Error('Import rows must be an array.');

  const existing = dbReadAll_('Checklist_Templates', true);
  const existingKeys = {};
  existing.forEach(function (t) {
    const k = (t.jurisdiction + '|' + t.entityType + '|' + t.department + '|' + t.category + '|' + t.itemName).toLowerCase();
    existingKeys[k] = t.id;
  });

  const valid = [];
  const duplicates = [];
  const errors = [];
  const seenBatch = {};
  const now = vaultNowIso_();

  rows.forEach(function (r, idx) {
    const rowNum = idx + 1;
    const jurisdiction = String(r.jurisdiction || '').trim();
    const entityType = String(r.entityType || r.entity_type || 'All').trim();
    const department = String(r.department || '').trim();
    const category = String(r.category || 'General').trim();
    const itemName = String(r.itemName || r.item_name || '').trim();
    const frequency = String(r.frequency || 'Annual').trim();

    if (!jurisdiction || !department || !itemName) {
      errors.push({ row: rowNum, reason: 'Missing required jurisdiction, department, or item name.' });
      return;
    }

    const key = (jurisdiction + '|' + entityType + '|' + department + '|' + category + '|' + itemName).toLowerCase();
    if (existingKeys[key] || seenBatch[key]) {
      duplicates.push({ row: rowNum, itemName: itemName, jurisdiction: jurisdiction, department: department });
      return;
    }
    seenBatch[key] = true;

    valid.push({
      id: 'tpl-' + vaultUuid_().slice(0, 8),
      jurisdiction: jurisdiction,
      entityType: entityType,
      department: department,
      category: category,
      itemName: itemName,
      frequency: frequency,
      applicabilityDefault: String(r.applicabilityDefault || r.applicability_default || 'Required').trim(),
      reviewerRole: String(r.reviewerRole || r.reviewer_role || VAULT_ROLES.COMPANY_ADMIN).trim(),
      dueRule: String(r.dueRule || r.due_rule || '').trim(),
      expiryRule: String(r.expiryRule || r.expiry_rule || '').trim(),
      confidentiality: String(r.confidentiality || 'Internal').trim(),
      instructions: String(r.instructions || '').trim(),
      status: 'Active',
      createdAt: now
    });
  });

  if (commit && valid.length > 0) {
    dbInsertMany_('Checklist_Templates', valid);
    writeAuditLog_({
      actorEmail: ctx.user.email,
      actorRole: ctx.user.role,
      action: 'CHECKLIST_BULK_IMPORTED',
      targetType: 'Checklist_Template',
      result: 'ALLOW',
      details: { importedCount: valid.length, duplicateCount: duplicates.length, errorCount: errors.length }
    });
  }

  return {
    committed: !!commit,
    validCount: valid.length,
    duplicateCount: duplicates.length,
    errorCount: errors.length,
    validPreview: valid.slice(0, 50),
    duplicates: duplicates,
    errors: errors
  };
}

/**
 * Idempotent checklist instance generator for a company, FY, and period.
 * Guarantees zero duplicate instances on rerun using idempotencyKey.
 */
function apiGenerateChecklistInstances(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.COMPANY_ADMIN]);
  if (!payload || !payload.companyId || !payload.financialYear || !payload.period) {
    throw new Error('Company, Financial Year, and Period are required.');
  }
  assertCompanyAccess_(ctx, payload.companyId, 'write');

  const company = dbReadAll_('Organisations').find(function (c) { return c.id === payload.companyId; });
  if (!company) throw new Error('Company not found.');

  const selectedIds = Array.isArray(payload.templateIds) ? payload.templateIds : null;
  if (selectedIds && selectedIds.length === 0) {
    throw new Error('Please tick at least one checklist item to generate.');
  }

  const templates = dbReadAll_('Checklist_Templates').filter(function (t) {
    if (t.status !== 'Active') return false;
    if (selectedIds) {
      return selectedIds.indexOf(t.id) >= 0;
    }
    const matchJur = t.jurisdiction === 'Global' ||
      (company.jurisdiction.indexOf('India') === 0 && t.jurisdiction === 'India') ||
      t.jurisdiction === company.jurisdiction;
    if (!matchJur) return false;
    if (payload.frequencies && payload.frequencies.length > 0) {
      return payload.frequencies.indexOf(t.frequency) >= 0;
    }
    return true;
  });

  const existingItems = dbReadAll_('Checklist_Items', true);
  const existingKeys = {};
  existingItems.forEach(function (it) {
    if (it.idempotencyKey) existingKeys[it.idempotencyKey] = true;
  });

  const now = vaultNowIso_();
  const dueDate = payload.defaultDueDate || new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10);
  const toCreate = [];

  templates.forEach(function (tpl) {
    const idemKey = [company.id, tpl.id, payload.financialYear, payload.period].join('::');
    if (existingKeys[idemKey]) return;
    existingKeys[idemKey] = true;

    toCreate.push({
      id: vaultUuid_(),
      templateId: tpl.id,
      companyId: company.id,
      verticalId: payload.verticalId || '',
      department: tpl.department,
      category: tpl.category,
      itemName: tpl.itemName,
      frequency: tpl.frequency,
      financialYear: payload.financialYear,
      period: payload.period,
      dueDate: dueDate,
      expiryDate: payload.defaultExpiryDate || '',
      assignedUserId: payload.defaultAssigneeId || '',
      reviewerUserId: '',
      status: 'Pending',
      naReason: '',
      naEffectivePeriod: '',
      naProposedBy: '',
      naApprovedBy: '',
      naApprovedAt: '',
      remarks: '',
      latestDocumentId: '',
      idempotencyKey: idemKey,
      createdAt: now,
      updatedAt: now
    });
  });

  if (toCreate.length > 0) {
    dbInsertMany_('Checklist_Items', toCreate);
  }

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'CHECKLIST_INSTANCES_GENERATED',
    targetType: 'Checklist_Item',
    companyId: company.id,
    result: 'ALLOW',
    details: { financialYear: payload.financialYear, period: payload.period, createdCount: toCreate.length }
  });

  return { createdCount: toCreate.length, skippedDuplicates: templates.length - toCreate.length };
}

/**
 * Proposes Not Applicable (e.g., for Holding company Invincible Intelligence Pvt Ltd).
 */
function apiProposeNotApplicable(token, payload) {
  const ctx = authenticateRequest_(token);
  const item = dbReadAll_('Checklist_Items').find(function (i) { return i.id === payload.checklistItemId; });
  if (!item) throw new Error('Checklist item not found.');
  assertCompanyAccess_(ctx, item.companyId, 'write', item.department);

  if (!payload.reason || !payload.effectivePeriod) {
    throw new Error('Reason and effective period are required for Not Applicable proposal.');
  }

  const now = vaultNowIso_();
  const updated = dbUpdateByKey_('Checklist_Items', 'id', item.id, {
    status: 'Pending N/A',
    naReason: String(payload.reason).trim(),
    naEffectivePeriod: String(payload.effectivePeriod).trim(),
    naProposedBy: ctx.user.email,
    remarks: String(payload.remarks || '').trim(),
    updatedAt: now
  });

  dbInsert_('Approvals', {
    id: vaultUuid_(),
    targetType: 'Checklist_NA',
    targetId: item.id,
    companyId: item.companyId,
    requestedBy: ctx.user.email,
    reviewerUserId: '',
    decision: 'Pending',
    reason: String(payload.reason).trim(),
    effectivePeriod: String(payload.effectivePeriod).trim(),
    evidenceDocId: String(payload.evidenceDocId || ''),
    createdAt: now,
    decidedAt: ''
  });

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'NA_PROPOSED',
    targetType: 'Checklist_Item',
    targetId: item.id,
    companyId: item.companyId,
    result: 'ALLOW',
    details: { reason: payload.reason, effectivePeriod: payload.effectivePeriod }
  });

  return updated;
}

/**
 * Approves, rejects, or reopens a Not Applicable checklist item.
 */
function apiReviewNotApplicable(token, checklistItemId, decision, comment) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.CO_FOUNDER, VAULT_ROLES.COMPANY_ADMIN, VAULT_ROLES.DEPT_HEAD, VAULT_ROLES.REVIEWER]);
  const item = dbReadAll_('Checklist_Items').find(function (i) { return i.id === checklistItemId; });
  if (!item) throw new Error('Checklist item not found.');
  assertCompanyAccess_(ctx, item.companyId, 'approve', item.department);

  const now = vaultNowIso_();
  let newStatus = 'Pending';
  if (decision === 'Approve') {
    newStatus = 'Approved N/A';
  } else if (decision === 'Reopen') {
    newStatus = 'Pending';
  } else {
    newStatus = 'Pending';
  }

  const updated = dbUpdateByKey_('Checklist_Items', 'id', item.id, {
    status: newStatus,
    naApprovedBy: decision === 'Approve' ? ctx.user.email : '',
    naApprovedAt: decision === 'Approve' ? now : '',
    remarks: comment ? String(comment).trim() : item.remarks,
    updatedAt: now
  });

  // Update latest pending approval record if exists
  const pendingApp = dbReadAll_('Approvals', true).find(function (a) {
    return a.targetId === item.id && a.targetType === 'Checklist_NA' && a.decision === 'Pending';
  });
  if (pendingApp) {
    dbUpdateByKey_('Approvals', 'id', pendingApp.id, {
      reviewerUserId: ctx.user.id,
      decision: decision,
      decidedAt: now
    });
  }

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'NA_REVIEW_' + decision.toUpperCase(),
    targetType: 'Checklist_Item',
    targetId: item.id,
    companyId: item.companyId,
    result: 'ALLOW',
    details: { newStatus: newStatus, comment: comment || '' }
  });

  return updated;
}

/**
 * Reviews a submitted Document Version / Checklist Item (Verified or Rejected).
 */
function apiReviewSubmission(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.CO_FOUNDER, VAULT_ROLES.COMPANY_ADMIN, VAULT_ROLES.DEPT_HEAD, VAULT_ROLES.REVIEWER]);
  const doc = dbReadAll_('Documents').find(function (d) { return d.id === payload.documentId; });
  if (!doc) throw new Error('Document not found.');
  assertCompanyAccess_(ctx, doc.companyId, 'approve', doc.departmentId);

  const decision = payload.decision === 'Verified' ? 'Verified' : (payload.decision === 'Under Review' ? 'Under Review' : 'Rejected');
  if (decision === 'Rejected' && !payload.comment) {
    throw new Error('Rejection reason is mandatory.');
  }

  const now = vaultNowIso_();
  const verId = payload.versionId || doc.latestVersionId;
  dbUpdateByKey_('Document_Versions', 'id', verId, {
    reviewStatus: decision,
    reviewerUserId: ctx.user.id,
    reviewComment: String(payload.comment || ''),
    reviewedAt: now
  });

  if (decision === 'Verified') {
    dbUpdateByKey_('Documents', 'id', doc.id, {
      latestApprovedVersionId: verId,
      updatedAt: now
    });
  }

  if (doc.checklistItemId) {
    dbUpdateByKey_('Checklist_Items', 'id', doc.checklistItemId, {
      status: decision,
      reviewerUserId: ctx.user.id,
      remarks: String(payload.comment || ''),
      updatedAt: now
    });
  }

  // Sync linked Task status when a submitted document is Verified or Rejected
  const linkedTasks = dbReadAll_('Tasks', true).filter(function (t) {
    return t.documentId === doc.id || (doc.checklistItemId && t.checklistItemId === doc.checklistItemId);
  });
  linkedTasks.forEach(function (t) {
    dbUpdateByKey_('Tasks', 'id', t.id, {
      documentId: doc.id,
      status: decision === 'Verified' ? 'Completed' : (decision === 'Rejected' ? 'Upload Pending' : 'Pending Review'),
      updatedAt: now
    });
  });

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'DOCUMENT_REVIEW_' + decision.toUpperCase().replace(/\s+/g, '_'),
    targetType: 'Document',
    targetId: doc.id,
    companyId: doc.companyId,
    result: 'ALLOW',
    details: { versionId: verId, comment: payload.comment || '' }
  });

  return { ok: true, decision: decision };
}

/**
 * Assigns a checklist item / creates an action task.
 */
function apiAssignChecklistItem(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.COMPANY_ADMIN, VAULT_ROLES.DEPT_HEAD]);
  const item = dbReadAll_('Checklist_Items').find(function (i) { return i.id === payload.checklistItemId; });
  if (!item) throw new Error('Checklist item not found.');
  assertCompanyAccess_(ctx, item.companyId, 'write', item.department);

  const now = vaultNowIso_();
  const updated = dbUpdateByKey_('Checklist_Items', 'id', item.id, {
    assignedUserId: String(payload.assignedUserId || ''),
    dueDate: String(payload.dueDate || item.dueDate),
    remarks: String(payload.instructions || item.remarks),
    updatedAt: now
  });

  const cleanPeriod = /^\d{4}-\d{2}-\d{2}T/.test(String(item.period || '')) ? String(item.period).slice(0, 10) : String(item.period || '');
  dbInsert_('Tasks', {
    id: vaultUuid_(),
    companyId: item.companyId,
    checklistItemId: item.id,
    documentId: item.latestDocumentId || '',
    title: item.itemName + (cleanPeriod ? ' (' + cleanPeriod + ')' : ''),
    description: String(payload.instructions || ''),
    assignedUserId: String(payload.assignedUserId || ''),
    department: item.department,
    priority: String(payload.priority || 'High'),
    dueDate: String(payload.dueDate || item.dueDate),
    status: item.latestDocumentId ? 'Pending Review' : 'Upload Pending',
    createdBy: ctx.user.email,
    createdAt: now,
    updatedAt: now
  });

  return updated;
}

/**
 * Creates a standalone or checklist-linked task (Super Admin / Company Admin / Dept Head).
 */
function apiCreateTask(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.COMPANY_ADMIN, VAULT_ROLES.DEPT_HEAD]);
  if (!payload || !payload.companyId || !payload.title) {
    throw new Error('Company and Task Title are required.');
  }
  assertCompanyAccess_(ctx, payload.companyId, 'write', payload.department || '');

  const now = vaultNowIso_();
  const task = {
    id: vaultUuid_(),
    companyId: String(payload.companyId).trim(),
    checklistItemId: String(payload.checklistItemId || '').trim(),
    documentId: String(payload.documentId || '').trim(),
    title: String(payload.title).trim(),
    description: String(payload.description || '').trim(),
    assignedUserId: String(payload.assignedUserId || '').trim(),
    department: String(payload.department || 'Corporate/Secretarial').trim(),
    priority: String(payload.priority || 'High').trim(),
    dueDate: String(payload.dueDate || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)).trim(),
    status: String(payload.status || 'Upload Pending').trim(),
    createdBy: ctx.user.email,
    createdAt: now,
    updatedAt: now
  };
  dbInsert_('Tasks', task);

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'TASK_CREATED',
    targetType: 'Task',
    targetId: task.id,
    companyId: task.companyId,
    result: 'ALLOW',
    details: { title: task.title, assignedUserId: task.assignedUserId, priority: task.priority }
  });

  return task;
}

/**
 * Updates a task status (Open -> In Progress -> Completed).
 */
function apiUpdateTaskStatus(token, taskId, newStatus) {
  const ctx = authenticateRequest_(token);
  const task = dbReadAll_('Tasks').find(function (t) { return t.id === taskId; });
  if (!task) throw new Error('Task not found.');
  assertCompanyAccess_(ctx, task.companyId, 'write', task.department);

  const allowed = ['Open', 'Upload Pending', 'Pending Review', 'In Progress', 'Completed'];
  const status = allowed.indexOf(newStatus) >= 0 ? newStatus : 'Open';
  const updated = dbUpdateByKey_('Tasks', 'id', taskId, {
    status: status,
    updatedAt: vaultNowIso_()
  });

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'TASK_STATUS_UPDATED',
    targetType: 'Task',
    targetId: taskId,
    companyId: task.companyId,
    result: 'ALLOW',
    details: { status: status }
  });

  return updated;
}
