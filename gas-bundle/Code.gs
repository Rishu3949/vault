// === FILE: Config.gs ===
/**
 * Invincible Vault - Configuration, Schema & Master Seed Definitions
 * Founder's Office Corporate Governance, Document Repository & Business Intelligence
 */

const VAULT_SCHEMA_VERSION = '1.0.0';

const VAULT_PROP_KEYS = {
  DB_SHEET_ID: 'VAULT_DB_SHEET_ID',
  ROOT_FOLDER_ID: 'VAULT_ROOT_FOLDER_ID',
  BACKUP_FOLDER_ID: 'VAULT_BACKUP_FOLDER_ID',
  GIS_CLIENT_ID: 'VAULT_GIS_CLIENT_ID',
  RECAPTCHA_SITE_KEY: 'COSMO_RECAPTCHA_SITE_KEY',
  RECAPTCHA_SECRET_KEY: 'COSMO_RECAPTCHA_SECRET_KEY',
  INITIALIZED_AT: 'VAULT_INITIALIZED_AT'
};

const VAULT_ROLES = {
  SUPER_ADMIN: 'Super Admin',
  CO_FOUNDER: 'Co-founder / Director',
  COMPANY_ADMIN: 'Company Admin',
  DEPT_HEAD: 'Department Head',
  CONTRIBUTOR: 'Contributor',
  REVIEWER: 'Reviewer / Viewer',
  EXTERNAL_AUDITOR: 'External Auditor'
};

const VAULT_DEPARTMENTS_DEFAULT = [
  'Corporate/Secretarial',
  'Finance',
  'HR',
  'Technology',
  'Legal',
  'Sales',
  'Operations'
];

const VAULT_SENSITIVE_CATEGORIES = [
  'Employee KYC',
  'Payroll & Salary',
  'Legal Disputes',
  'Investor Records',
  'Security Diagrams'
];

const VAULT_TABLES = {
  Organisations: [
    'id', 'legalName', 'shortCode', 'registrationNumber', 'jurisdiction',
    'entityType', 'operatingStatus', 'incorporationDate', 'registeredAddress',
    'financialYear', 'currency', 'parentEntityId', 'ownershipPercent',
    'driveFolderId', 'status', 'createdAt', 'updatedAt'
  ],
  Departments: [
    'id', 'companyId', 'name', 'code', 'headUserId', 'driveFolderId',
    'status', 'createdAt', 'updatedAt'
  ],
  Verticals: [
    'id', 'companyId', 'departmentId', 'name', 'description', 'hasMis',
    'driveFolderId', 'status', 'createdAt', 'updatedAt'
  ],
  Categories: [
    'id', 'companyId', 'departmentId', 'verticalId', 'parentCategoryId',
    'name', 'confidentiality', 'retentionDays', 'driveFolderId', 'status', 'createdAt'
  ],
  Users: [
    'id', 'email', 'fullName', 'role', 'googleSubject', 'status',
    'lastLoginAt', 'createdAt', 'updatedAt', 'createdBy', 'phone', 'passwordHash'
  ],
  Access_Requests: [
    'id', 'fullName', 'phone', 'email', 'passwordHash', 'location', 'designation',
    'requestedRole', 'requestedCompaniesJson', 'requestedDepartmentsJson', 'notes',
    'status', 'reviewedBy', 'reviewedAt', 'reviewComment', 'createdAt'
  ],
  User_Access: [
    'id', 'userId', 'companyId', 'departmentId', 'verticalId', 'scopeType',
    'actionsJson', 'canViewConfidential', 'canDownload', 'canViewMis',
    'excludeFounderOnly', 'expiresAt', 'status', 'grantedBy', 'grantedAt',
    'revokedBy', 'revokedAt', 'notes'
  ],
  Sessions: [
    'sessionId', 'userId', 'email', 'role', 'issuedAt', 'expiresAt',
    'revokedAt', 'ipHint', 'status'
  ],
  Employees: [
    'id', 'employeeCode', 'fullName', 'email', 'legalEmployerId',
    'primaryTitle', 'employmentType', 'joiningDate', 'status', 'createdAt', 'updatedAt'
  ],
  Employee_Assignments: [
    'id', 'employeeId', 'companyId', 'departmentName', 'title',
    'reportingManagerEmpId', 'allocationPercent', 'effectiveFrom',
    'effectiveTo', 'status', 'updatedBy', 'updatedAt'
  ],
  Checklist_Templates: [
    'id', 'jurisdiction', 'entityType', 'department', 'category',
    'itemName', 'frequency', 'applicabilityDefault', 'reviewerRole',
    'dueRule', 'expiryRule', 'confidentiality', 'instructions', 'status', 'createdAt'
  ],
  Checklist_Items: [
    'id', 'templateId', 'companyId', 'verticalId', 'department', 'category',
    'itemName', 'frequency', 'financialYear', 'period', 'dueDate', 'expiryDate',
    'assignedUserId', 'reviewerUserId', 'status', 'naReason', 'naEffectivePeriod',
    'naProposedBy', 'naApprovedBy', 'naApprovedAt', 'remarks', 'latestDocumentId',
    'idempotencyKey', 'createdAt', 'updatedAt'
  ],
  Documents: [
    'id', 'companyId', 'departmentId', 'verticalId', 'categoryId',
    'checklistItemId', 'title', 'docType', 'tags', 'financialYear', 'period',
    'confidentiality', 'latestVersionId', 'latestApprovedVersionId',
    'driveFolderId', 'uploaderUserId', 'status', 'createdAt', 'updatedAt'
  ],
  Document_Versions: [
    'id', 'documentId', 'versionNumber', 'driveFileId', 'fileName',
    'mimeType', 'sizeBytes', 'checksumSha256', 'uploaderUserId',
    'reviewStatus', 'reviewerUserId', 'reviewComment', 'reviewedAt',
    'createdAt'
  ],
  Document_Shares: [
    'id', 'documentId', 'companyId', 'targetUserId', 'targetEmail',
    'canDownload', 'expiresAt', 'status', 'sharedBy', 'sharedAt',
    'revokedBy', 'revokedAt', 'note'
  ],
  Tasks: [
    'id', 'companyId', 'checklistItemId', 'documentId', 'title', 'description',
    'assignedUserId', 'department', 'priority', 'dueDate', 'status',
    'createdBy', 'createdAt', 'updatedAt'
  ],
  Approvals: [
    'id', 'targetType', 'targetId', 'companyId', 'requestedBy', 'reviewerUserId',
    'decision', 'reason', 'effectivePeriod', 'evidenceDocId', 'createdAt', 'decidedAt'
  ],
  MIS_Integrations: [
    'id', 'companyId', 'verticalId', 'dashboardName', 'reportType',
    'sheetId', 'tabName', 'allowedRange', 'chartIdsJson', 'currency',
    'financialYear', 'refreshIntervalMins', 'lastRefreshedAt', 'lastStatus',
    'lastError', 'cachedPayloadJson', 'status', 'updatedAt'
  ],
  Notifications: [
    'id', 'recipientUserId', 'recipientEmail', 'companyId', 'targetType',
    'targetId', 'channel', 'subject', 'bodyPreview', 'dedupeKey',
    'status', 'sentAt'
  ],
  Audit_Logs: [
    'id', 'actorEmail', 'actorRole', 'action', 'targetType', 'targetId',
    'companyId', 'result', 'detailsJson', 'timestamp'
  ],
  System_Config: [
    'key', 'value', 'category', 'description', 'updatedBy', 'updatedAt'
  ]
};

/**
 * Generates a RFC-4122 style UUID v4 string.
 */
function vaultUuid_() {
  return Utilities.getUuid();
}

/**
 * Returns current ISO timestamp in UTC.
 */
function vaultNowIso_() {
  return new Date().toISOString();
}

/**
 * Initial 7 Legal Entities from Section 02 of Requirements.
 */
function getInitialCompaniesSeed_() {
  const now = vaultNowIso_();
  return [
    {
      id: 'comp-iopl-001',
      legalName: 'Invincible Ocean Private Limited',
      shortCode: 'IOPL',
      registrationNumber: '',
      jurisdiction: 'India',
      entityType: 'Private Limited',
      operatingStatus: 'Active',
      incorporationDate: '',
      registeredAddress: '',
      financialYear: 'Apr-Mar',
      currency: 'INR',
      parentEntityId: '',
      ownershipPercent: '',
      driveFolderId: '',
      status: 'Active',
      createdAt: now,
      updatedAt: now
    },
    {
      id: 'comp-rpl-002',
      legalName: 'Roboi Private Limited',
      shortCode: 'RPL',
      registrationNumber: '',
      jurisdiction: 'India',
      entityType: 'Private Limited',
      operatingStatus: 'Active',
      incorporationDate: '',
      registeredAddress: '',
      financialYear: 'Apr-Mar',
      currency: 'INR',
      parentEntityId: '',
      ownershipPercent: '',
      driveFolderId: '',
      status: 'Active',
      createdAt: now,
      updatedAt: now
    },
    {
      id: 'comp-bepl-003',
      legalName: 'Babyaura Essentials Private Limited',
      shortCode: 'BEPL',
      registrationNumber: '',
      jurisdiction: 'India',
      entityType: 'Private Limited',
      operatingStatus: 'Active',
      incorporationDate: '',
      registeredAddress: '',
      financialYear: 'Apr-Mar',
      currency: 'INR',
      parentEntityId: '',
      ownershipPercent: '',
      driveFolderId: '',
      status: 'Active',
      createdAt: now,
      updatedAt: now
    },
    {
      id: 'comp-ippl-004',
      legalName: 'Invincible Publication Private Limited',
      shortCode: 'IPPL',
      registrationNumber: '',
      jurisdiction: 'India',
      entityType: 'Private Limited',
      operatingStatus: 'Active',
      incorporationDate: '',
      registeredAddress: '',
      financialYear: 'Apr-Mar',
      currency: 'INR',
      parentEntityId: '',
      ownershipPercent: '',
      driveFolderId: '',
      status: 'Active',
      createdAt: now,
      updatedAt: now
    },
    {
      id: 'comp-iipl-005',
      legalName: 'Invincible Intelligence Private Limited',
      shortCode: 'IIPL',
      registrationNumber: '',
      jurisdiction: 'India',
      entityType: 'Holding Company (No Current Business)',
      operatingStatus: 'Holding / Pre-Operational',
      incorporationDate: '',
      registeredAddress: '',
      financialYear: 'Apr-Mar',
      currency: 'INR',
      parentEntityId: '',
      ownershipPercent: '',
      driveFolderId: '',
      status: 'Active',
      createdAt: now,
      updatedAt: now
    },
    {
      id: 'comp-riit-006',
      legalName: 'Robo Intelligence Information Technology LLC',
      shortCode: 'RIIT',
      registrationNumber: '',
      jurisdiction: 'UAE - Dubai Mainland',
      entityType: 'LLC (Mainland)',
      operatingStatus: 'Active',
      incorporationDate: '',
      registeredAddress: 'Dubai, UAE',
      financialYear: 'Jan-Dec',
      currency: 'AED',
      parentEntityId: '',
      ownershipPercent: '',
      driveFolderId: '',
      status: 'Active',
      createdAt: now,
      updatedAt: now
    },
    {
      id: 'comp-mmrl-007',
      legalName: 'Mind Machines Rakez LLC',
      shortCode: 'MMRL',
      registrationNumber: '',
      jurisdiction: 'UAE - RAKEZ Free Zone',
      entityType: 'LLC (Free Zone)',
      operatingStatus: 'Active',
      incorporationDate: '',
      registeredAddress: 'RAKEZ, Ras Al Khaimah, UAE',
      financialYear: 'Jan-Dec',
      currency: 'AED',
      parentEntityId: '',
      ownershipPercent: '',
      driveFolderId: '',
      status: 'Active',
      createdAt: now,
      updatedAt: now
    }
  ];
}

/**
 * Default System Config rows.
 */
function getInitialSystemConfigSeed_(actorEmail) {
  const now = vaultNowIso_();
  const rows = [
    ['schema_version', VAULT_SCHEMA_VERSION, 'System', 'Current database schema version'],
    ['portal_name', 'COSMOS', 'Branding', 'Application display title'],
    ['org_group_name', "Founder's Office", 'Branding', 'Group header subtitle'],
    ['max_file_size_mb', '25', 'Storage', 'Maximum single upload size in MB for Apps Script delivery'],
    ['allowed_extensions', 'pdf,xlsx,xls,csv,tsv,docx,doc,pptx,ppt,odt,ods,png,jpg,jpeg,webp,gif,txt,md,rtf,json,xml,zip', 'Storage', 'Allowed upload file extensions'],
    ['blocked_extensions', 'exe,bat,cmd,sh,ps1,js,vbs,msi,dll,html,htm,svg', 'Storage', 'Explicitly blocked executable or script extensions'],
    ['session_ttl_hours', '12', 'Security', 'Server-side session lifetime in hours'],
    ['rate_limit_rpm', '120', 'Security', 'Per-user server RPC requests per minute'],
    ['reminder_intervals_days', '90,60,30,15,7,1', 'Notifications', 'Compliance expiry and due-date reminder days'],
    ['daily_escalation_enabled', 'true', 'Notifications', 'Escalate overdue filings to Department Head / Founder'],
    ['fx_rate_aed_to_inr', '23.15', 'Finance', 'Configurable AED to INR conversion rate for group MIS'],
    ['fx_rate_usd_to_inr', '85.00', 'Finance', 'Configurable USD to INR conversion rate for group MIS'],
    ['fx_rate_usd_to_aed', '3.6725', 'Finance', 'Configurable USD to AED peg rate'],
    ['retention_years_default', '8', 'Governance', 'Minimum retention period in years before permanent purge'],
    ['backup_schedule', 'Weekly', 'Backup', 'Private snapshot backup cadence']
  ];
  return rows.map(function (r) {
    return {
      key: r[0],
      value: r[1],
      category: r[2],
      description: r[3],
      updatedBy: actorEmail || 'system',
      updatedAt: now
    };
  });
}

/**
 * Master Checklist Templates from Sections 07, 08, 09 and 10.
 * Every semicolon-separated entry is expanded into its own configurable checklist item.
 */
function getInitialChecklistTemplatesSeed_() {
  const now = vaultNowIso_();
  const out = [];
  let idx = 1;

  function addItems(jurisdiction, entityType, department, category, frequency, applicability, reviewerRole, confidentiality, items) {
    items.forEach(function (itemName) {
      out.push({
        id: 'tpl-' + String(idx++).padStart(4, '0'),
        jurisdiction: jurisdiction,
        entityType: entityType,
        department: department,
        category: category,
        itemName: itemName.trim(),
        frequency: frequency,
        applicabilityDefault: applicability,
        reviewerRole: reviewerRole,
        dueRule: frequency === 'Annual' ? 'FY+180d' : (frequency === 'Monthly' ? 'M+10d' : (frequency === 'Quarterly' ? 'Q+15d' : 'Event')),
        expiryRule: frequency === 'Renewal' ? 'Before Expiry' : '',
        confidentiality: confidentiality,
        instructions: 'Upload verified record and supporting acknowledgement. Retain prior versions.',
        status: 'Active',
        createdAt: now
      });
    });
  }

  // Section 07: India Master Checklist - Corporate
  addItems('India', 'Private Limited', 'Corporate/Secretarial', 'Incorporation', 'One-Time', 'Required', VAULT_ROLES.COMPANY_ADMIN, 'Internal', [
    'Certificate of Incorporation', 'MOA', 'AOA', 'Registered office proof', 'PAN', 'TAN', 'GST registration', 'Udyam', 'DPIIT recognition (if applicable)'
  ]);
  addItems('India', 'Private Limited', 'Corporate/Secretarial', 'Shareholding', 'Event-Based', 'Required', VAULT_ROLES.SUPER_ADMIN, 'Confidential', [
    'Share certificates', 'Cap table', 'Register of members', 'Share allotment/transfer records', 'Shareholder agreements', 'Subscription agreements', 'Beneficial ownership records', 'ISIN/demat records where applicable'
  ]);
  addItems('India', 'Private Limited', 'Corporate/Secretarial', 'Board', 'Event-Based', 'Required', VAULT_ROLES.COMPANY_ADMIN, 'Confidential', [
    'Director register', 'DIN/KYC records', 'Appointment and resignation documents', 'Board resolutions', 'Board minutes', 'AGM notices and minutes', 'Statutory registers'
  ]);
  addItems('India', 'Private Limited', 'Corporate/Secretarial', 'ROC Filings', 'Annual', 'Required', VAULT_ROLES.COMPANY_ADMIN, 'Internal', [
    'AOC-4', 'MGT-7/MGT-7A', 'ADT-1', 'PAS-3', 'DIR-12', 'DPT-3', 'MSME-1', 'BEN-2', 'Other applicable filings and acknowledgements'
  ]);
  addItems('India', 'Private Limited', 'Legal', 'Investment', 'Event-Based', 'Conditional', VAULT_ROLES.SUPER_ADMIN, 'Restricted', [
    'Investment agreements', 'Investor exit documents', 'Valuation reports', 'Share purchase agreements', 'FEMA/FDI/ODI records', 'RBI filings as applicable'
  ]);
  addItems('India', 'Private Limited', 'Legal', 'Licences', 'Renewal', 'Required', VAULT_ROLES.DEPT_HEAD, 'Internal', [
    'Trade or sector licences', 'Trademark registrations', 'Insurance', 'Leases', 'Powers of attorney', 'Regulatory correspondence'
  ]);

  // Section 08: India Master Checklist - Finance
  addItems('India', 'Private Limited', 'Finance', 'Annual Statutory & Tax', 'Annual', 'Required', VAULT_ROLES.DEPT_HEAD, 'Confidential', [
    'Audited balance sheet', 'Audited P&L', 'Cash flow statement', 'Statutory audit report', 'Tax audit report (if applicable)', 'ITR and acknowledgement', 'Tax computation', 'GSTR-9/GSTR-9C (if applicable)', 'Budget', 'Financial projections'
  ]);
  addItems('India', 'Private Limited', 'Finance', 'Monthly / Quarterly Tax', 'Monthly', 'Required', VAULT_ROLES.DEPT_HEAD, 'Internal', [
    'GSTR-1', 'GSTR-3B', 'GSTR-2B reconciliation', 'GSTR-2A reconciliation as needed', 'GST payment challans', 'TDS payment challans', 'TDS returns 24Q/26Q/27Q as applicable', 'Advance tax records'
  ]);
  addItems('India', 'Private Limited', 'Finance', 'Monthly Management', 'Monthly', 'Required', VAULT_ROLES.DEPT_HEAD, 'Confidential', [
    'Management P&L', 'Revenue MIS', 'Sales MIS', 'Expense MIS', 'Bank statements', 'Bank reconciliation', 'Receivables ageing', 'Payables ageing', 'Cash flow forecast', 'Payroll MIS'
  ]);
  addItems('India', 'Private Limited', 'Finance', 'Periodic / Event-Based', 'Event-Based', 'Conditional', VAULT_ROLES.DEPT_HEAD, 'Confidential', [
    'Form 16', 'Form 16A', 'Fixed asset register', 'Borrowing and loan documents', 'Related-party records', 'Tax notices and responses', 'Transfer pricing documentation', 'Bank account and signatory records'
  ]);

  // Section 09: UAE Master Checklist (Mainland Dubai & RAKEZ Free Zone)
  ['UAE - Dubai Mainland', 'UAE - RAKEZ Free Zone'].forEach(function (uaeJur) {
    const uaeType = uaeJur.indexOf('RAKEZ') >= 0 ? 'LLC (Free Zone)' : 'LLC (Mainland)';
    addItems(uaeJur, uaeType, 'Corporate/Secretarial', 'Corporate / Licensing', 'Renewal', 'Required', VAULT_ROLES.COMPANY_ADMIN, 'Confidential', [
      'Trade licence', 'Incorporation/registration certificate', 'MOA', 'AOA if applicable', 'Share certificates', 'Shareholder register', 'UBO declaration', 'Manager appointment', 'Board/shareholder resolutions', 'Approved activities', 'Powers of attorney'
    ]);
    addItems(uaeJur, uaeType, 'Corporate/Secretarial', 'Immigration / Premises', 'Renewal', 'Required', VAULT_ROLES.COMPANY_ADMIN, 'Internal', [
      'Establishment card', 'Immigration records', 'Ejari/tenancy/free-zone lease', 'Chamber registration where applicable', 'Shareholder passport and Emirates ID records', 'Authority correspondence', 'NOCs', 'Customs/importer registration', 'Sector approvals'
    ]);
    addItems(uaeJur, uaeType, 'Finance', 'Tax / Annual', 'Annual', 'Required', VAULT_ROLES.DEPT_HEAD, 'Confidential', [
      'Corporate tax registration/TRN', 'Corporate tax return', 'Tax computation', 'Audited financial statements where required', 'Auditor appointment', 'Transfer pricing', 'Qualifying free zone person evidence', 'Tax residency certificate as needed'
    ]);
    addItems(uaeJur, uaeType, 'Finance', 'VAT / Periodic', 'Quarterly', 'Required', VAULT_ROLES.DEPT_HEAD, 'Internal', [
      'VAT registration', 'VAT returns', 'Payment acknowledgements', 'VAT reconciliation', 'FTA notices and responses'
    ]);
    addItems(uaeJur, uaeType, 'Finance', 'Management Finance', 'Monthly', 'Required', VAULT_ROLES.DEPT_HEAD, 'Confidential', [
      'Monthly P&L', 'Sales/revenue MIS', 'Bank statements', 'Cash flow', 'Receivables/payables', 'Intercompany agreements', 'Bank signatory records'
    ]);
    addItems(uaeJur, uaeType, 'HR', 'Employment / Insurance', 'Renewal', 'Required', VAULT_ROLES.DEPT_HEAD, 'Restricted', [
      'Work permits', 'Visas', 'Employment contracts', 'WPS records where applicable', 'Medical insurance', 'Gratuity provisions', 'Other insurance policies'
    ]);
  });

  // Section 10: Shared Departmental Checklists (Global across jurisdictions)
  addItems('Global', 'All', 'HR', 'People & Payroll', 'Monthly', 'Required', VAULT_ROLES.DEPT_HEAD, 'Restricted', [
    'Employee register', 'Organisation chart', 'Offer letters', 'Employment contracts', 'KYC', 'Payroll', 'Salary structure', 'Attendance/leave', 'PF/ESI/professional tax where applicable', 'HR policies', 'POSH records where applicable', 'Appraisals', 'NDAs', 'ESOP', 'Exit settlement', 'Relieving letters'
  ]);
  addItems('Global', 'All', 'Technology', 'Technology & Security', 'Quarterly', 'Required', VAULT_ROLES.DEPT_HEAD, 'Restricted', [
    'Application architecture', 'Network diagrams', 'Cloud diagrams', 'API documentation', 'Database architecture', 'Data flow diagrams', 'Infrastructure inventory', 'GPU/hardware inventory', 'DR plan', 'BCP', 'Backup policy', 'Restoration tests', 'ISO 27001', 'SOC 2', 'VAPT', 'Security policies', 'Incidents', 'Retention policy', 'DPA', 'Software licences', 'Domains', 'SSL inventory', 'Vendor assessments', 'Source repository inventory', 'Open-source compliance'
  ]);
  addItems('Global', 'All', 'Legal', 'Contracts & Litigation', 'Event-Based', 'Required', VAULT_ROLES.DEPT_HEAD, 'Confidential', [
    'Customer/vendor agreements', 'NDAs', 'Partnership/JV agreements', 'Shareholder and investment agreements', 'IP assignments', 'Distribution agreements', 'SLAs', 'DPAs', 'Legal notices', 'Litigation', 'Insurance', 'Leases', 'Purchase/work orders'
  ]);
  addItems('Global', 'All', 'Sales', 'Sales & Product', 'Monthly', 'Required', VAULT_ROLES.DEPT_HEAD, 'Internal', [
    'Product decks', 'Pricing', 'Proposals', 'Contracts', 'Sales MIS', 'Customer concentration', 'Product P&L', 'Roadmaps', 'SOPs', 'Certifications', 'Deployment records'
  ]);
  addItems('Global', 'All', 'Operations', 'Operations & Procurement', 'Quarterly', 'Required', VAULT_ROLES.DEPT_HEAD, 'Internal', [
    'Asset register', 'Procurement records', 'Vendor onboarding', 'Insurance', 'Operating SOPs', 'Facility records', 'Operational audits'
  ]);

  return out;
}

// === FILE: Database.gs ===
/**
 * Invincible Vault - High-Performance Sheet Database Layer
 * Uses in-execution memory memoization, ScriptCache read-through,
 * batch getValues()/setValues(), and LockService write synchronization.
 */

const _VAULT_EXEC_MEM_ = {
  ss: null,
  sheetsByName: null,
  tables: {}
};

/**
 * Returns ScriptProperties instance.
 */
function getProps_() {
  return PropertiesService.getScriptProperties();
}

/**
 * Gets configured database Spreadsheet ID or null if not yet initialized.
 */
function getDatabaseSheetId_() {
  return getProps_().getProperty(VAULT_PROP_KEYS.DB_SHEET_ID) || '';
}

/**
 * Opens and caches the private database Spreadsheet object for this execution.
 */
function getDbSpreadsheet_() {
  if (_VAULT_EXEC_MEM_.ss) return _VAULT_EXEC_MEM_.ss;
  const sheetId = getDatabaseSheetId_();
  if (!sheetId) {
    throw new Error('VAULT_NOT_INITIALIZED: Database Sheet ID is not configured.');
  }
  const ss = SpreadsheetApp.openById(sheetId);
  _VAULT_EXEC_MEM_.ss = ss;
  return ss;
}

/**
 * Fast sheet lookup cached per execution to avoid repeated getSheetByName RPCs.
 */
function getSheetCached_(ss, tableName) {
  if (!_VAULT_EXEC_MEM_.sheetsByName) {
    _VAULT_EXEC_MEM_.sheetsByName = {};
    ss.getSheets().forEach(function (sh) {
      _VAULT_EXEC_MEM_.sheetsByName[sh.getName()] = sh;
    });
  }
  return _VAULT_EXEC_MEM_.sheetsByName[tableName] || null;
}

/**
 * Ensures a sheet exists with expected headers; returns Sheet.
 */
function ensureTableSheet_(ss, tableName, checkMissingCols) {
  const headers = VAULT_TABLES[tableName];
  if (!headers) throw new Error('Unknown table: ' + tableName);
  let sheet = getSheetCached_(ss, tableName);
  if (!sheet) {
    sheet = ss.insertSheet(tableName);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    try {
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    } catch (e) {}
    _VAULT_EXEC_MEM_.sheetsByName[tableName] = sheet;
  } else if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  } else if (checkMissingCols) {
    // Non-destructive schema migration: append any new columns added in newer versions
    const existingCols = Math.max(sheet.getLastColumn(), 1);
    const currentHeaders = sheet.getRange(1, 1, 1, existingCols).getValues()[0].map(function (h) {
      return String(h || '').trim();
    });
    const missing = headers.filter(function (h) { return currentHeaders.indexOf(h) < 0; });
    if (missing.length > 0) {
      sheet.getRange(1, currentHeaders.length + 1, 1, missing.length).setValues([missing]);
      try {
        sheet.getRange(1, currentHeaders.length + 1, 1, missing.length).setFontWeight('bold');
      } catch (e) {}
    }
  }
  return sheet;
}

/**
 * Invalidates in-memory and ScriptCache for a table.
 */
function invalidateTableCache_(tableName) {
  delete _VAULT_EXEC_MEM_.tables[tableName];
  try {
    CacheService.getScriptCache().remove('vault_tbl_' + tableName);
  } catch (e) {}
}

/**
 * Reads all rows from a table as an array of plain objects.
 * Uses execution memory + ScriptCache (60s TTL, max 90KB) for blazing read performance.
 */
function dbReadAll_(tableName, skipCache) {
  if (!skipCache && _VAULT_EXEC_MEM_.tables[tableName]) {
    return _VAULT_EXEC_MEM_.tables[tableName];
  }

  const cacheKey = 'vault_tbl_' + tableName;
  if (!skipCache) {
    try {
      const cached = CacheService.getScriptCache().get(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        _VAULT_EXEC_MEM_.tables[tableName] = parsed;
        return parsed;
      }
    } catch (e) {}
  }

  const ss = getDbSpreadsheet_();
  const sheet = ensureTableSheet_(ss, tableName, false);
  const lastRow = sheet.getLastRow();
  const expectedHeaders = VAULT_TABLES[tableName];

  if (lastRow <= 1) {
    _VAULT_EXEC_MEM_.tables[tableName] = [];
    return [];
  }

  const lastCol = Math.max(sheet.getLastColumn(), expectedHeaders.length);
  const raw = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  const headers = raw[0].map(function (h) { return String(h || '').trim(); });

  const rows = [];
  for (let r = 1; r < raw.length; r++) {
    const rowArr = raw[r];
    let hasValue = false;
    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      const key = headers[c];
      if (!key) continue;
      let val = rowArr[c];
      if (val instanceof Date) {
        val = val.toISOString();
      } else if (val === null || val === undefined) {
        val = '';
      } else {
        val = String(val);
      }
      if (val !== '') hasValue = true;
      obj[key] = val;
    }
    if (hasValue) rows.push(obj);
  }

  _VAULT_EXEC_MEM_.tables[tableName] = rows;
  try {
    const serialized = JSON.stringify(rows);
    if (serialized.length < 92000) {
      CacheService.getScriptCache().put(cacheKey, serialized, 60);
    }
  } catch (e) {}

  return rows;
}

/**
 * Converts an array of row objects into a 2D array aligned to the provided headers.
 */
function objectsToRows2D_(tableName, objects, overrideHeaders) {
  const headers = overrideHeaders || VAULT_TABLES[tableName];
  return objects.map(function (obj) {
    return headers.map(function (h) {
      const v = obj[h];
      return v === undefined || v === null ? '' : v;
    });
  });
}

/**
 * Reads row 1 headers directly from a Sheet so writes always match actual column positions.
 */
function getSheetHeaders_(sheet, tableName) {
  const expected = VAULT_TABLES[tableName];
  const lastCol = Math.max(sheet.getLastColumn(), expected.length);
  const row1 = sheet.getRange(1, 1, 1, lastCol).getValues()[0]
    .map(function (h) { return String(h || '').trim(); })
    .filter(function (h) { return !!h; });
  return row1.length ? row1 : expected;
}

/**
 * Appends one or more records to a table in a single locked batch write.
 */
function dbInsertMany_(tableName, records) {
  if (!records || !records.length) return [];
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = getDbSpreadsheet_();
    const sheet = ensureTableSheet_(ss, tableName, true);
    const sheetHeaders = getSheetHeaders_(sheet, tableName);
    const values = objectsToRows2D_(tableName, records, sheetHeaders);
    const startRow = Math.max(sheet.getLastRow() + 1, 2);
    sheet.getRange(startRow, 1, values.length, sheetHeaders.length).setValues(values);
    invalidateTableCache_(tableName);
    return records;
  } finally {
    lock.releaseLock();
  }
}

/**
 * Inserts a single record.
 */
function dbInsert_(tableName, record) {
  dbInsertMany_(tableName, [record]);
  return record;
}

/**
 * Updates records matching keyField === keyValue using patch object or updater fn.
 * Always reads and writes using the actual sheet header order to prevent column drift.
 */
function dbUpdateByKey_(tableName, keyField, keyValue, patchOrFn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = getDbSpreadsheet_();
    const sheet = ensureTableSheet_(ss, tableName, true);
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) return null;

    const sheetHeaders = getSheetHeaders_(sheet, tableName);
    const raw = sheet.getRange(1, 1, lastRow, sheetHeaders.length).getValues();
    const cleanHeaders = raw[0].map(function (h) { return String(h || '').trim(); });
    const keyIdx = cleanHeaders.indexOf(keyField);
    if (keyIdx < 0) throw new Error('Key field not found: ' + keyField);

    let targetRowNum = -1;
    let currentObj = {};
    for (let r = 1; r < raw.length; r++) {
      if (String(raw[r][keyIdx]) === String(keyValue)) {
        targetRowNum = r + 1;
        for (let c = 0; c < cleanHeaders.length; c++) {
          let val = raw[r][c];
          if (val instanceof Date) val = val.toISOString();
          currentObj[cleanHeaders[c]] = val === null || val === undefined ? '' : String(val);
        }
        break;
      }
    }

    if (targetRowNum < 0) return null;

    const updated = typeof patchOrFn === 'function'
      ? patchOrFn(currentObj)
      : Object.assign({}, currentObj, patchOrFn);

    const row2D = [cleanHeaders.map(function (h) {
      const v = updated[h];
      return v === undefined || v === null ? '' : v;
    })];

    sheet.getRange(targetRowNum, 1, 1, cleanHeaders.length).setValues(row2D);
    invalidateTableCache_(tableName);
    return updated;
  } finally {
    lock.releaseLock();
  }
}

/**
 * Replaces all rows in a table cleanly (used for bulk config updates or restore).
 */
function dbReplaceAll_(tableName, records) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = getDbSpreadsheet_();
    const sheet = ensureTableSheet_(ss, tableName, true);
    const headers = VAULT_TABLES[tableName];
    sheet.clearContents();
    const allRows = [headers].concat(objectsToRows2D_(tableName, records || []));
    sheet.getRange(1, 1, allRows.length, headers.length).setValues(allRows);
    sheet.setFrozenRows(1);
    invalidateTableCache_(tableName);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Upserts a System_Config key/value pair.
 */
function dbSetSystemConfig_(key, value, category, description, actorEmail) {
  const now = vaultNowIso_();
  const existing = dbReadAll_('System_Config', true).find(function (r) { return r.key === key; });
  if (existing) {
    return dbUpdateByKey_('System_Config', 'key', key, {
      value: String(value),
      category: category || existing.category,
      description: description || existing.description,
      updatedBy: actorEmail || 'system',
      updatedAt: now
    });
  }
  return dbInsert_('System_Config', {
    key: key,
    value: String(value),
    category: category || 'General',
    description: description || '',
    updatedBy: actorEmail || 'system',
    updatedAt: now
  });
}

/**
 * Returns System_Config as a key->value map.
 */
function getSystemConfigMap_() {
  const rows = dbReadAll_('System_Config');
  const map = {};
  rows.forEach(function (r) {
    if (r.key) map[r.key] = r.value;
  });
  return map;
}

/**
 * Bootstraps the private founder database Spreadsheet, Drive Root (optional),
 * initial 7 companies, 7 departments each, system config, master checklists,
 * and registers the deployment owner as founding Super Admin.
 */
function initializeVaultDatabase_(opts) {
  opts = opts || {};
  const props = getProps_();
  const ownerEmail = (Session.getEffectiveUser().getEmail() || Session.getActiveUser().getEmail() || '').toLowerCase().trim();
  if (!ownerEmail) {
    throw new Error('Unable to determine founder deployment owner email.');
  }

  let sheetId = (opts.sheetId || getDatabaseSheetId_() || '').trim();
  let ss;
  if (sheetId) {
    ss = SpreadsheetApp.openById(sheetId);
  } else {
    ss = SpreadsheetApp.create('COSMOS - Private Master DB');
    sheetId = ss.getId();
    // Keep strictly private to owner
    try {
      const file = DriveApp.getFileById(sheetId);
      file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
    } catch (e) {}
  }

  props.setProperty(VAULT_PROP_KEYS.DB_SHEET_ID, sheetId);
  _VAULT_EXEC_MEM_.ss = ss;

  // Ensure all schema sheets exist
  Object.keys(VAULT_TABLES).forEach(function (tbl) {
    ensureTableSheet_(ss, tbl, true);
  });

  // Remove default empty "Sheet1" if extra sheets exist
  try {
    const s1 = ss.getSheetByName('Sheet1');
    if (s1 && ss.getSheets().length > 1 && s1.getLastRow() <= 1) {
      ss.deleteSheet(s1);
    }
  } catch (e) {}

  // Seed System_Config if empty
  if (dbReadAll_('System_Config', true).length === 0) {
    dbInsertMany_('System_Config', getInitialSystemConfigSeed_(ownerEmail));
  }

  // Seed 7 Companies + 7 Departments each if Organisations is empty
  if (dbReadAll_('Organisations', true).length === 0) {
    const companies = getInitialCompaniesSeed_();
    dbInsertMany_('Organisations', companies);

    const now = vaultNowIso_();
    const deptRows = [];
    companies.forEach(function (c) {
      VAULT_DEPARTMENTS_DEFAULT.forEach(function (dName) {
        deptRows.push({
          id: vaultUuid_(),
          companyId: c.id,
          name: dName,
          code: dName.replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase(),
          headUserId: '',
          driveFolderId: '',
          status: 'Active',
          createdAt: now,
          updatedAt: now
        });
      });
    });
    dbInsertMany_('Departments', deptRows);
  }

  // Seed Master Checklist Templates if empty
  if (dbReadAll_('Checklist_Templates', true).length === 0) {
    dbInsertMany_('Checklist_Templates', getInitialChecklistTemplatesSeed_());
  }

  // Ensure Root Drive Folder if requested or missing
  let rootFolderId = (opts.rootFolderId || props.getProperty(VAULT_PROP_KEYS.ROOT_FOLDER_ID) || '').trim();
  if (!rootFolderId && opts.createPrivateRoot !== false) {
    const rootFolder = DriveApp.createFolder('COSMOS - Private Root');
    try {
      rootFolder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
    } catch (e) {}
    rootFolderId = rootFolder.getId();
  }
  if (rootFolderId) {
    props.setProperty(VAULT_PROP_KEYS.ROOT_FOLDER_ID, rootFolderId);
  }

  // Ensure Backup Folder if requested or missing
  let backupFolderId = (opts.backupFolderId || props.getProperty(VAULT_PROP_KEYS.BACKUP_FOLDER_ID) || '').trim();
  if (!backupFolderId && opts.createPrivateRoot !== false) {
    const backupFolder = DriveApp.createFolder('COSMOS - Private Backups');
    try {
      backupFolder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
    } catch (e) {}
    backupFolderId = backupFolder.getId();
  }
  if (backupFolderId) {
    props.setProperty(VAULT_PROP_KEYS.BACKUP_FOLDER_ID, backupFolderId);
  }

  // Seed founding Super Admin in Users if empty
  const existingUsers = dbReadAll_('Users', true);
  if (existingUsers.length === 0) {
    const now = vaultNowIso_();
    dbInsert_('Users', {
      id: vaultUuid_(),
      email: ownerEmail,
      fullName: opts.founderName || 'Founder (Super Admin)',
      phone: '',
      role: VAULT_ROLES.SUPER_ADMIN,
      passwordHash: '',
      googleSubject: '',
      status: 'Active',
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now,
      createdBy: 'bootstrap'
    });
  }

  props.setProperty(VAULT_PROP_KEYS.INITIALIZED_AT, vaultNowIso_());

  return {
    sheetId: sheetId,
    rootFolderId: rootFolderId,
    backupFolderId: backupFolderId,
    ownerEmail: ownerEmail
  };
}

// === FILE: AuditLogs.gs ===
/**
 * Invincible Vault - Audit Logging Module
 * Immutable append-only audit trail for security, access, compliance & config events.
 */

function writeAuditLog_(params) {
  try {
    if (!getDatabaseSheetId_()) return;
    const entry = {
      id: vaultUuid_(),
      actorEmail: String(params.actorEmail || 'system').toLowerCase(),
      actorRole: String(params.actorRole || 'System'),
      action: String(params.action || 'UNKNOWN'),
      targetType: String(params.targetType || ''),
      targetId: String(params.targetId || ''),
      companyId: String(params.companyId || ''),
      result: String(params.result || 'ALLOW'),
      detailsJson: params.details ? JSON.stringify(params.details) : '{}',
      timestamp: vaultNowIso_()
    };
    dbInsert_('Audit_Logs', entry);
  } catch (err) {
    console.error('Audit log write failed: ' + err.message);
  }
}

/**
 * Returns filtered, paginated audit logs for Super Admin.
 */
function apiGetAuditLogs(token, filters) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  filters = filters || {};
  let logs = dbReadAll_('Audit_Logs');

  if (filters.companyId) {
    logs = logs.filter(function (l) { return l.companyId === filters.companyId; });
  }
  if (filters.result) {
    logs = logs.filter(function (l) { return l.result === filters.result; });
  }
  if (filters.action) {
    const act = filters.action.toLowerCase();
    logs = logs.filter(function (l) { return l.action.toLowerCase().indexOf(act) >= 0; });
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    logs = logs.filter(function (l) {
      return (l.actorEmail + ' ' + l.action + ' ' + l.targetType + ' ' + l.targetId + ' ' + l.detailsJson)
        .toLowerCase().indexOf(q) >= 0;
    });
  }

  // Sort newest first
  logs.sort(function (a, b) {
    return a.timestamp < b.timestamp ? 1 : (a.timestamp > b.timestamp ? -1 : 0);
  });

  const limit = Math.min(Number(filters.limit) || 100, 500);
  const offset = Math.max(Number(filters.offset) || 0, 0);

  return {
    total: logs.length,
    items: logs.slice(offset, offset + limit),
    actor: ctx.user.email
  };
}

// === FILE: Auth.gs ===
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

// === FILE: Organisations.gs ===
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

// === FILE: DriveService.gs ===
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

// === FILE: UsersAndAccess.gs ===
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

// === FILE: Employees.gs ===
/**
 * Invincible Vault - Group Employee Master, Shared Allocations & Org Chart
 * Enforces <= 100% total active allocation, reporting-cycle prevention, and FTE metrics.
 */

function apiSaveEmployee(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.COMPANY_ADMIN, VAULT_ROLES.DEPT_HEAD]);
  if (!payload || !payload.fullName || !payload.legalEmployerId) {
    throw new Error('Employee Full Name and Legal Employer are required.');
  }
  const now = vaultNowIso_();

  if (payload.id) {
    const updated = dbUpdateByKey_('Employees', 'id', payload.id, {
      employeeCode: String(payload.employeeCode || '').trim(),
      fullName: String(payload.fullName).trim(),
      email: String(payload.email || '').toLowerCase().trim(),
      legalEmployerId: String(payload.legalEmployerId).trim(),
      primaryTitle: String(payload.primaryTitle || '').trim(),
      employmentType: String(payload.employmentType || 'Full-Time').trim(),
      joiningDate: String(payload.joiningDate || '').trim(),
      status: String(payload.status || 'Active').trim(),
      updatedAt: now
    });
    writeAuditLog_({
      actorEmail: ctx.user.email,
      actorRole: ctx.user.role,
      action: 'EMPLOYEE_UPDATED',
      targetType: 'Employee',
      targetId: payload.id,
      companyId: payload.legalEmployerId,
      result: 'ALLOW'
    });
    return updated;
  }

  const emp = {
    id: vaultUuid_(),
    employeeCode: String(payload.employeeCode || ('EMP-' + String(Date.now()).slice(-5))).trim(),
    fullName: String(payload.fullName).trim(),
    email: String(payload.email || '').toLowerCase().trim(),
    legalEmployerId: String(payload.legalEmployerId).trim(),
    primaryTitle: String(payload.primaryTitle || '').trim(),
    employmentType: String(payload.employmentType || 'Full-Time').trim(),
    joiningDate: String(payload.joiningDate || '').trim(),
    status: String(payload.status || 'Active').trim(),
    createdAt: now,
    updatedAt: now
  };
  dbInsert_('Employees', emp);

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'EMPLOYEE_CREATED',
    targetType: 'Employee',
    targetId: emp.id,
    companyId: emp.legalEmployerId,
    result: 'ALLOW',
    details: { fullName: emp.fullName }
  });

  return emp;
}

/**
 * Detects reporting manager cycles within a company assignment graph.
 */
function hasReportingCycle_(assignments, companyId, employeeId, proposedManagerId) {
  if (!proposedManagerId) return false;
  if (proposedManagerId === employeeId) return true;

  const mgrMap = {};
  assignments.forEach(function (a) {
    if (a.companyId === companyId && a.status === 'Active' && a.reportingManagerEmpId) {
      mgrMap[a.employeeId] = a.reportingManagerEmpId;
    }
  });
  mgrMap[employeeId] = proposedManagerId;

  const visited = {};
  let cursor = proposedManagerId;
  while (cursor) {
    if (cursor === employeeId || visited[cursor]) return true;
    visited[cursor] = true;
    cursor = mgrMap[cursor];
  }
  return false;
}

/**
 * Creates or updates a company allocation assignment for an employee.
 * Enforces total active allocation <= 100% across all companies.
 */
function apiSaveEmployeeAssignment(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.COMPANY_ADMIN, VAULT_ROLES.DEPT_HEAD]);
  if (!payload || !payload.employeeId || !payload.companyId) {
    throw new Error('Employee and Company are required.');
  }

  const pct = Number(payload.allocationPercent);
  if (isNaN(pct) || pct < 0 || pct > 100) {
    throw new Error('Allocation percentage must be between 0 and 100.');
  }

  const allAssignments = dbReadAll_('Employee_Assignments', true);
  const status = String(payload.status || 'Active');

  if (status === 'Active') {
    const otherTotal = allAssignments
      .filter(function (a) {
        return a.employeeId === payload.employeeId &&
          a.status === 'Active' &&
          a.id !== payload.id;
      })
      .reduce(function (sum, a) { return sum + Number(a.allocationPercent || 0); }, 0);

    if (otherTotal + pct > 100) {
      throw new Error(
        'ALLOCATION_LIMIT_EXCEEDED: Total active allocation would reach ' +
        (otherTotal + pct) + '% (maximum 100% allowed). Current other allocations: ' + otherTotal + '%.'
      );
    }

    if (hasReportingCycle_(allAssignments, payload.companyId, payload.employeeId, payload.reportingManagerEmpId)) {
      throw new Error('REPORTING_CYCLE_DETECTED: Reporting manager selection creates a circular hierarchy.');
    }
  }

  const now = vaultNowIso_();
  let record;
  if (payload.id) {
    record = dbUpdateByKey_('Employee_Assignments', 'id', payload.id, {
      companyId: payload.companyId,
      departmentName: String(payload.departmentName || '').trim(),
      title: String(payload.title || '').trim(),
      reportingManagerEmpId: String(payload.reportingManagerEmpId || '').trim(),
      allocationPercent: String(pct),
      effectiveFrom: String(payload.effectiveFrom || now.slice(0, 10)),
      effectiveTo: String(payload.effectiveTo || ''),
      status: status,
      updatedBy: ctx.user.email,
      updatedAt: now
    });
  } else {
    record = {
      id: vaultUuid_(),
      employeeId: payload.employeeId,
      companyId: payload.companyId,
      departmentName: String(payload.departmentName || '').trim(),
      title: String(payload.title || '').trim(),
      reportingManagerEmpId: String(payload.reportingManagerEmpId || '').trim(),
      allocationPercent: String(pct),
      effectiveFrom: String(payload.effectiveFrom || now.slice(0, 10)),
      effectiveTo: String(payload.effectiveTo || ''),
      status: status,
      updatedBy: ctx.user.email,
      updatedAt: now
    };
    dbInsert_('Employee_Assignments', record);
  }

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'ALLOCATION_SAVED',
    targetType: 'Employee_Assignment',
    targetId: record.id,
    companyId: record.companyId,
    result: 'ALLOW',
    details: { employeeId: record.employeeId, allocationPercent: pct, status: status }
  });

  return record;
}

/**
 * Computes Group & per-Company Headcount, Allocated FTE, and Unallocated Capacity.
 */
function computeOrganisationMetrics_(companies, employees, assignments) {
  const activeEmps = employees.filter(function (e) { return e.status === 'Active'; });
  const activeAssigns = assignments.filter(function (a) { return a.status === 'Active'; });

  const empAllocTotals = {};
  const empCompanyCount = {};
  activeEmps.forEach(function (e) {
    empAllocTotals[e.id] = 0;
    empCompanyCount[e.id] = {};
  });

  const byCompany = {};
  companies.forEach(function (c) {
    byCompany[c.id] = {
      companyId: c.id,
      assignedHeadcount: 0,
      allocatedFte: 0,
      sharedStaffCount: 0
    };
  });

  activeAssigns.forEach(function (a) {
    const pct = Number(a.allocationPercent || 0);
    if (empAllocTotals[a.employeeId] !== undefined) {
      empAllocTotals[a.employeeId] += pct;
      empCompanyCount[a.employeeId][a.companyId] = true;
    }
    if (byCompany[a.companyId]) {
      byCompany[a.companyId].assignedHeadcount += 1;
      byCompany[a.companyId].allocatedFte += (pct / 100);
    }
  });

  let totalAllocatedFte = 0;
  let totalUnallocatedFte = 0;
  let sharedStaffTotal = 0;

  activeEmps.forEach(function (e) {
    const pct = empAllocTotals[e.id] || 0;
    totalAllocatedFte += (pct / 100);
    totalUnallocatedFte += Math.max(0, (100 - pct) / 100);
    if (Object.keys(empCompanyCount[e.id] || {}).length > 1) {
      sharedStaffTotal++;
    }
  });

  activeAssigns.forEach(function (a) {
    if (byCompany[a.companyId] && Object.keys(empCompanyCount[a.employeeId] || {}).length > 1) {
      byCompany[a.companyId].sharedStaffCount += 1;
    }
  });

  Object.keys(byCompany).forEach(function (cid) {
    byCompany[cid].allocatedFte = Number(byCompany[cid].allocatedFte.toFixed(2));
  });

  return {
    uniqueHeadcount: activeEmps.length,
    sharedStaffCount: sharedStaffTotal,
    totalAllocatedFte: Number(totalAllocatedFte.toFixed(2)),
    totalUnallocatedFte: Number(totalUnallocatedFte.toFixed(2)),
    byCompany: byCompany
  };
}

// === FILE: Checklist.gs ===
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

// === FILE: MISIntegration.gs ===
/**
 * Invincible Vault - Private Financial MIS & Google Sheets Integration
 * Reads ONLY configured ranges on the server, caches summaries, supports INR/AED/USD FX.
 */

/**
 * Extracts Google Spreadsheet ID from a full Docs/Sheets URL or raw ID.
 */
function extractSpreadsheetId_(urlOrId) {
  const s = String(urlOrId || '').trim();
  if (!s) return '';
  const m = s.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]{10,})/);
  if (m) return m[1];
  const m2 = s.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (m2) return m2[1];
  return s;
}

/**
 * Inspects a private Google Sheet's title and tab names on the server.
 */
function apiInspectSpreadsheetTabs(token, urlOrId) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.COMPANY_ADMIN, VAULT_ROLES.DEPT_HEAD]);
  const sheetId = extractSpreadsheetId_(urlOrId);
  if (!sheetId) throw new Error('Google Sheet URL or ID is required.');
  const ss = SpreadsheetApp.openById(sheetId);
  const tabs = ss.getSheets().map(function (sh) {
    return {
      name: sh.getName(),
      gid: sh.getSheetId(),
      rows: sh.getLastRow(),
      cols: sh.getLastColumn()
    };
  });
  return {
    sheetId: sheetId,
    title: ss.getName(),
    tabs: tabs,
    actor: ctx.user.email
  };
}

function apiSaveMisIntegration(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.COMPANY_ADMIN, VAULT_ROLES.DEPT_HEAD]);
  if (!payload || !payload.companyId || !payload.sheetId) {
    throw new Error('Company and Google Sheet URL/ID are required.');
  }
  assertCompanyAccess_(ctx, payload.companyId, 'write', 'Finance', true, true);

  const cleanSheetId = extractSpreadsheetId_(payload.sheetId);
  let dashName = String(payload.dashboardName || '').trim();
  let tabName = String(payload.tabName || '').trim();
  const allowedRange = String(payload.allowedRange || 'A1:Z80').trim() || 'A1:Z80';

  if (!dashName || !tabName || tabName === '__first__') {
    const ss = SpreadsheetApp.openById(cleanSheetId);
    if (!dashName) dashName = ss.getName();
    if (!tabName || tabName === '__first__') tabName = ss.getSheets()[0].getName();
  }

  const now = vaultNowIso_();
  let record;
  if (payload.id) {
    record = dbUpdateByKey_('MIS_Integrations', 'id', payload.id, {
      companyId: payload.companyId,
      verticalId: String(payload.verticalId || ''),
      dashboardName: dashName,
      reportType: String(payload.reportType || 'P&L').trim(),
      sheetId: cleanSheetId,
      tabName: tabName,
      allowedRange: allowedRange,
      chartIdsJson: JSON.stringify(payload.chartIds || []),
      currency: String(payload.currency || 'INR').trim(),
      financialYear: String(payload.financialYear || 'FY 2026-27').trim(),
      refreshIntervalMins: String(payload.refreshIntervalMins || '60'),
      status: String(payload.status || 'Active'),
      updatedAt: now
    });
  } else {
    record = {
      id: vaultUuid_(),
      companyId: payload.companyId,
      verticalId: String(payload.verticalId || ''),
      dashboardName: dashName,
      reportType: String(payload.reportType || 'P&L').trim(),
      sheetId: cleanSheetId,
      tabName: tabName,
      allowedRange: allowedRange,
      chartIdsJson: JSON.stringify(payload.chartIds || []),
      currency: String(payload.currency || 'INR').trim(),
      financialYear: String(payload.financialYear || 'FY 2026-27').trim(),
      refreshIntervalMins: String(payload.refreshIntervalMins || '60'),
      lastRefreshedAt: '',
      lastStatus: 'Pending',
      lastError: '',
      cachedPayloadJson: '{}',
      status: 'Active',
      updatedAt: now
    };
    dbInsert_('MIS_Integrations', record);
  }

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'MIS_CONFIG_SAVED',
    targetType: 'MIS_Integration',
    targetId: record.id,
    companyId: record.companyId,
    result: 'ALLOW',
    details: { dashboardName: record.dashboardName, sheetId: record.sheetId, range: record.allowedRange }
  });

  return record;
}

/**
 * Bulk-adds multiple Google Sheets links for Finance MIS in one batch operation.
 */
function apiBulkSaveMisIntegrations(token, payload) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.COMPANY_ADMIN, VAULT_ROLES.DEPT_HEAD]);
  if (!payload || !payload.companyId || !Array.isArray(payload.items) || !payload.items.length) {
    throw new Error('Company and at least one Google Sheet link are required.');
  }
  assertCompanyAccess_(ctx, payload.companyId, 'write', 'Finance', true, true);

  const now = vaultNowIso_();
  const created = [];
  const errors = [];

  payload.items.forEach(function (it, idx) {
    const cleanId = extractSpreadsheetId_(it.urlOrId);
    if (!cleanId) {
      errors.push({ row: idx + 1, reason: 'Missing Sheet URL or ID' });
      return;
    }

    let dashName = String(it.dashboardName || '').trim();
    let tabName = String(it.tabName || '').trim();
    let allowedRange = String(it.allowedRange || 'A1:Z100').trim();

    if (!dashName || !tabName) {
      try {
        const ss = SpreadsheetApp.openById(cleanId);
        if (!dashName) dashName = ss.getName();
        if (!tabName) tabName = ss.getSheets()[0].getName();
      } catch (e) {
        errors.push({ row: idx + 1, sheetId: cleanId, reason: 'Cannot access Sheet: ' + e.message });
        return;
      }
    }

    created.push({
      id: vaultUuid_(),
      companyId: payload.companyId,
      verticalId: String(it.verticalId || ''),
      dashboardName: dashName,
      reportType: String(it.reportType || payload.defaultReportType || 'P&L').trim(),
      sheetId: cleanId,
      tabName: tabName,
      allowedRange: allowedRange,
      chartIdsJson: '[]',
      currency: String(it.currency || payload.defaultCurrency || 'INR').trim(),
      financialYear: String(it.financialYear || payload.defaultFy || 'FY 2026-27').trim(),
      refreshIntervalMins: '60',
      lastRefreshedAt: '',
      lastStatus: 'Pending',
      lastError: '',
      cachedPayloadJson: '{}',
      status: 'Active',
      updatedAt: now
    });
  });

  if (created.length > 0) {
    dbInsertMany_('MIS_Integrations', created);
    if (payload.autoRefresh) {
      created.forEach(function (rec) {
        try { apiRefreshMisIntegration(token, rec.id); } catch (e) {}
      });
    }
  }

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'MIS_BULK_LINKS_ADDED',
    targetType: 'MIS_Integration',
    companyId: payload.companyId,
    result: 'ALLOW',
    details: { addedCount: created.length, errorCount: errors.length }
  });

  return {
    addedCount: created.length,
    errorCount: errors.length,
    errors: errors
  };
}

/**
 * Refreshes a configured private Sheet integration on the server (reads only allowedRange).
 */
function apiRefreshMisIntegration(token, misId) {
  const ctx = authenticateRequest_(token);
  const mis = dbReadAll_('MIS_Integrations', true).find(function (m) { return m.id === misId; });
  if (!mis) throw new Error('MIS Integration not found.');
  assertCompanyAccess_(ctx, mis.companyId, 'read', 'Finance', true, true);

  const now = vaultNowIso_();
  try {
    const ss = SpreadsheetApp.openById(mis.sheetId);
    const sheet = ss.getSheetByName(mis.tabName);
    if (!sheet) throw new Error('Tab "' + mis.tabName + '" not found in source Sheet.');

    // Read ONLY configured range on server
    const values = sheet.getRange(mis.allowedRange).getValues();
    if (!values || values.length === 0) throw new Error('Configured range returned empty data.');

    const headers = values[0].map(function (h) { return String(h || '').trim(); });
    const rows = values.slice(1).map(function (r) {
      return r.map(function (cell) {
        if (cell instanceof Date) return cell.toISOString().slice(0, 10);
        return cell;
      });
    });

    // Attempt to extract summary metrics if Revenue / EBITDA / Profit / Net Profit columns exist
    const metrics = extractMisMetrics_(headers, rows);

    // Check embedded charts availability (metadata only; UI renders interactive charts from authorized range)
    let chartTitles = [];
    try {
      const charts = sheet.getCharts();
      chartTitles = charts.map(function (ch) {
        return { id: ch.getChartId(), title: (ch.getOptions().get('title') || 'Embedded Chart') };
      });
    } catch (e) {}

    const payload = {
      headers: headers,
      rows: rows.slice(0, 200), // Keep cache compact & safe
      totalRows: rows.length,
      metrics: metrics,
      embeddedCharts: chartTitles
    };

    const updated = dbUpdateByKey_('MIS_Integrations', 'id', mis.id, {
      lastRefreshedAt: now,
      lastStatus: 'Healthy',
      lastError: '',
      cachedPayloadJson: JSON.stringify(payload),
      updatedAt: now
    });

    writeAuditLog_({
      actorEmail: ctx.user.email,
      actorRole: ctx.user.role,
      action: 'MIS_REFRESHED',
      targetType: 'MIS_Integration',
      targetId: mis.id,
      companyId: mis.companyId,
      result: 'ALLOW',
      details: { rowCount: rows.length }
    });

    return updated;
  } catch (err) {
    const failed = dbUpdateByKey_('MIS_Integrations', 'id', mis.id, {
      lastRefreshedAt: now,
      lastStatus: 'Error',
      lastError: err.message,
      updatedAt: now
    });
    return failed;
  }
}

/**
 * Fetches live formatted First-Sheet (Tab 1) Dashboard grid + embedded Google Charts as PNGs
 * directly from the connected private Google Sheet (zero public links).
 */
function apiGetMisLiveDashboard(token, misId, requestedTabName) {
  const ctx = authenticateRequest_(token);
  const mis = dbReadAll_('MIS_Integrations', true).find(function (m) { return m.id === misId; });
  if (!mis) throw new Error('MIS Integration not found.');
  assertCompanyAccess_(ctx, mis.companyId, 'read', 'Finance', true, true);

  const now = vaultNowIso_();
  const ss = SpreadsheetApp.openById(mis.sheetId);
  const allSheets = ss.getSheets();
  if (!allSheets.length) throw new Error('Spreadsheet has no tabs.');

  // Always default to Sheet 1 (index 0 = Dashboard tab) unless explicitly switched
  let sheet = allSheets[0];
  if (requestedTabName) {
    const found = ss.getSheetByName(requestedTabName);
    if (found) sheet = found;
  }

  const gid = sheet.getSheetId();
  const lastRow = Math.min(Math.max(sheet.getLastRow(), 1), 55);
  const lastCol = Math.min(Math.max(sheet.getLastColumn(), 1), 20);
  const rng = sheet.getRange(1, 1, lastRow, lastCol);

  const displayValues = rng.getDisplayValues();
  const backgrounds = rng.getBackgrounds();
  const fontColors = rng.getFontColors();
  const fontWeights = rng.getFontWeights();

  // Trim completely empty trailing rows and columns for clean rendering
  let maxUsedRow = 0;
  let maxUsedCol = 0;
  for (let r = 0; r < displayValues.length; r++) {
    for (let c = 0; c < displayValues[r].length; c++) {
      if (String(displayValues[r][c] || '').trim() !== '') {
        if (r > maxUsedRow) maxUsedRow = r;
        if (c > maxUsedCol) maxUsedCol = c;
      }
    }
  }

  const rows = [];
  const bgs = [];
  const fgColors = [];
  const weights = [];
  for (let r = 0; r <= maxUsedRow; r++) {
    rows.push(displayValues[r].slice(0, maxUsedCol + 1));
    bgs.push(backgrounds[r].slice(0, maxUsedCol + 1));
    fgColors.push(fontColors[r].slice(0, maxUsedCol + 1));
    weights.push(fontWeights[r].slice(0, maxUsedCol + 1));
  }

  // Render live embedded Google Sheet charts on this tab as crisp PNGs
  const charts = [];
  try {
    const sheetCharts = sheet.getCharts();
    sheetCharts.slice(0, 8).forEach(function (ch, idx) {
      try {
        const blob = ch.getBlob().getAs('image/png');
        const titleOpt = ch.getOptions ? (ch.getOptions().get('title') || '') : '';
        charts.push({
          id: ch.getChartId(),
          title: titleOpt || ('Chart ' + (idx + 1)),
          base64Png: Utilities.base64Encode(blob.getBytes())
        });
      } catch (ce) {}
    });
  } catch (e) {}

  // Update cached status & metrics if numeric columns exist
  const rawVals = rng.getValues();
  const headers = (rawVals[0] || []).map(function (h) { return String(h || '').trim(); });
  const bodyRows = rawVals.slice(1).map(function (r) {
    return r.map(function (cell) { return cell instanceof Date ? cell.toISOString().slice(0, 10) : cell; });
  });
  const metrics = extractMisMetrics_(headers, bodyRows);

  dbUpdateByKey_('MIS_Integrations', 'id', mis.id, {
    lastRefreshedAt: now,
    lastStatus: 'Healthy',
    lastError: '',
    cachedPayloadJson: JSON.stringify({
      headers: headers.slice(0, maxUsedCol + 1),
      rows: bodyRows.slice(0, 120),
      totalRows: bodyRows.length,
      metrics: metrics,
      firstTabName: sheet.getName(),
      firstTabGid: gid,
      chartCount: charts.length
    }),
    updatedAt: now
  });

  return {
    misId: mis.id,
    sheetId: mis.sheetId,
    spreadsheetTitle: ss.getName(),
    tabName: sheet.getName(),
    gid: gid,
    sheetUrl: 'https://docs.google.com/spreadsheets/d/' + mis.sheetId + '/edit#gid=' + gid,
    allTabs: allSheets.map(function (s) { return { name: s.getName(), gid: s.getSheetId() }; }),
    rows: rows,
    bgs: bgs,
    fgColors: fgColors,
    weights: weights,
    charts: charts,
    metrics: metrics,
    fetchedAt: now
  };
}

/**
 * Disconnects/removes a linked Google Sheet from Financial MIS (does not delete the source Drive file).
 */
function apiDeleteMisIntegration(token, misId) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN, VAULT_ROLES.COMPANY_ADMIN, VAULT_ROLES.DEPT_HEAD]);
  if (!misId) throw new Error('MIS integration ID is required.');
  const mis = dbReadAll_('MIS_Integrations', true).find(function (m) { return m.id === misId; });
  if (!mis) throw new Error('MIS Integration not found.');
  assertCompanyAccess_(ctx, mis.companyId, 'write', 'Finance', true, true);

  const now = vaultNowIso_();
  dbUpdateByKey_('MIS_Integrations', 'id', misId, {
    status: 'Removed',
    cachedPayloadJson: '{}',
    updatedAt: now
  });

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'MIS_REMOVED',
    targetType: 'MIS_Integration',
    targetId: mis.id,
    companyId: mis.companyId,
    result: 'ALLOW',
    details: { dashboardName: mis.dashboardName, sheetId: mis.sheetId }
  });

  return { ok: true, id: misId };
}

/**
 * Extracts numeric totals from common MIS columns (Revenue, EBITDA, Net Profit, Collected, Outstanding).
 */
function extractMisMetrics_(headers, rows) {
  const result = { revenue: 0, ebitda: 0, netProfit: 0, expense: 0 };
  const lowerHeaders = headers.map(function (h) { return h.toLowerCase(); });

  function sumCol(keywords) {
    const idx = lowerHeaders.findIndex(function (h) {
      return keywords.some(function (kw) { return h.indexOf(kw) >= 0; });
    });
    if (idx < 0) return 0;
    let total = 0;
    rows.forEach(function (r) {
      const n = Number(String(r[idx] || '0').replace(/[^0-9.-]/g, ''));
      if (!isNaN(n)) total += n;
    });
    return Math.round(total * 100) / 100;
  }

  result.revenue = sumCol(['revenue', 'sales', 'invoiced', 'turnover']);
  result.ebitda = sumCol(['ebitda']);
  result.netProfit = sumCol(['net profit', 'pat', 'profit']);
  result.expense = sumCol(['expense', 'cost', 'opex']);
  return result;
}

/**
 * Computes Group Aggregated Management Financials in INR and USD using System_Config FX rates.
 */
function computeGroupMisSummary_(companies, misList, configMap) {
  const aedToInr = Number(configMap.fx_rate_aed_to_inr || 23.15);
  const usdToInr = Number(configMap.fx_rate_usd_to_inr || 85.0);

  function toInr(amount, currency) {
    if (currency === 'AED') return amount * aedToInr;
    if (currency === 'USD') return amount * usdToInr;
    return amount;
  }

  const byCompany = {};
  companies.forEach(function (c) {
    byCompany[c.id] = {
      currency: c.currency,
      revenueLocal: 0,
      ebitdaLocal: 0,
      netProfitLocal: 0,
      revenueInr: 0,
      netProfitInr: 0,
      hasHealthyFeed: false,
      hasErrorFeed: false
    };
  });

  let totalRevInr = 0;
  let totalEbitdaInr = 0;
  let totalProfitInr = 0;

  misList.forEach(function (m) {
    if (String(m.status || 'Active') !== 'Active') return;
    const target = byCompany[m.companyId];
    if (!target) return;
    if (m.lastStatus === 'Healthy') target.hasHealthyFeed = true;
    if (m.lastStatus === 'Error') target.hasErrorFeed = true;

    try {
      const p = JSON.parse(m.cachedPayloadJson || '{}');
      if (p.metrics) {
        const rev = Number(p.metrics.revenue || 0);
        const eb = Number(p.metrics.ebitda || 0);
        const np = Number(p.metrics.netProfit || 0);
        target.revenueLocal += rev;
        target.ebitdaLocal += eb;
        target.netProfitLocal += np;
        target.revenueInr += toInr(rev, m.currency);
        target.netProfitInr += toInr(np, m.currency);
        totalRevInr += toInr(rev, m.currency);
        totalEbitdaInr += toInr(eb, m.currency);
        totalProfitInr += toInr(np, m.currency);
      }
    } catch (e) {}
  });

  return {
    fxRates: { aedToInr: aedToInr, usdToInr: usdToInr },
    aggregatedManagementLabel: 'Aggregated Management Figures (Not Consolidated Statutory Accounts)',
    totalRevenueInr: Math.round(totalRevInr),
    totalEbitdaInr: Math.round(totalEbitdaInr),
    totalNetProfitInr: Math.round(totalProfitInr),
    byCompany: byCompany
  };
}

// === FILE: BackupAndOps.gs ===
/**
 * Invincible Vault - Private Backups, Daily Compliance Reminders & Ops
 */

/**
 * Super Admin: Creates an immutable timestamped backup Spreadsheet in BACKUP_FOLDER_ID.
 */
function apiRunPrivateBackup(token) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  const backupFolderId = getProps_().getProperty(VAULT_PROP_KEYS.BACKUP_FOLDER_ID);
  if (!backupFolderId) throw new Error('Backup Folder ID is not configured.');

  const folder = DriveApp.getFolderById(backupFolderId);
  const stamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd_HH-mm-ss');
  const backupName = 'InvincibleVault_Backup_' + stamp;

  const sourceDbId = getDatabaseSheetId_();
  const backupFile = DriveApp.getFileById(sourceDbId).makeCopy(backupName, folder);
  try {
    backupFile.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  } catch (e) {}

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'BACKUP_CREATED',
    targetType: 'Backup',
    targetId: backupFile.getId(),
    result: 'ALLOW',
    details: { name: backupName }
  });

  return {
    backupId: backupFile.getId(),
    backupName: backupName,
    createdAt: vaultNowIso_()
  };
}

/**
 * Super Admin: Validates a backup file schema & row counts without overwriting live DB.
 */
function apiValidateBackupRestoreDryRun(token, backupFileId) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  if (!backupFileId) throw new Error('Backup File ID is required.');

  const ss = SpreadsheetApp.openById(backupFileId);
  const tableNames = Object.keys(VAULT_TABLES);
  const report = [];

  tableNames.forEach(function (tbl) {
    const s = ss.getSheetByName(tbl);
    report.push({
      table: tbl,
      present: !!s,
      rowCount: s ? Math.max(0, s.getLastRow() - 1) : 0
    });
  });

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'BACKUP_RESTORE_DRY_RUN',
    targetType: 'Backup',
    targetId: backupFileId,
    result: 'ALLOW',
    details: { name: ss.getName() }
  });

  return { name: ss.getName(), tables: report };
}

/**
 * Super Admin: Installs or verifies the daily time-driven maintenance trigger.
 */
function apiInstallDailyMaintenanceTrigger(token) {
  const ctx = assertRole_(token, [VAULT_ROLES.SUPER_ADMIN]);
  const triggers = ScriptApp.getProjectTriggers();
  let exists = false;
  triggers.forEach(function (t) {
    if (t.getHandlerFunction() === 'runDailyVaultMaintenance') exists = true;
  });

  if (!exists) {
    ScriptApp.newTrigger('runDailyVaultMaintenance')
      .timeBased()
      .everyDays(1)
      .atHour(8)
      .create();
  }

  writeAuditLog_({
    actorEmail: ctx.user.email,
    actorRole: ctx.user.role,
    action: 'DAILY_TRIGGER_ENSURED',
    targetType: 'System',
    result: 'ALLOW',
    details: { alreadyExisted: exists }
  });

  return { ok: true, alreadyExisted: exists };
}

/**
 * Daily scheduled maintenance: marks overdue items and sends deduplicated reminders
 * at configured intervals (90,60,30,15,7,1 days).
 */
function runDailyVaultMaintenance() {
  if (!getDatabaseSheetId_()) return;
  const cfg = getSystemConfigMap_();
  const intervals = (cfg.reminder_intervals_days || '90,60,30,15,7,1')
    .split(',').map(function (s) { return Number(s.trim()); }).filter(function (n) { return !isNaN(n); });

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayMs = new Date(todayStr).getTime();

  const items = dbReadAll_('Checklist_Items', true);
  const users = dbReadAll_('Users', true);
  const existingNotifs = dbReadAll_('Notifications', true);
  const sentKeys = {};
  existingNotifs.forEach(function (n) { if (n.dedupeKey) sentKeys[n.dedupeKey] = true; });

  const userById = {};
  users.forEach(function (u) { userById[u.id] = u; });

  items.forEach(function (it) {
    if (it.status === 'Verified' || it.status === 'Approved N/A') return;
    const targetDateStr = it.expiryDate || it.dueDate;
    if (!targetDateStr) return;

    const diffDays = Math.round((new Date(targetDateStr).getTime() - todayMs) / 86400000);

    // Mark overdue automatically if past due
    if (diffDays < 0 && it.status === 'Pending') {
      dbUpdateByKey_('Checklist_Items', 'id', it.id, { status: 'Overdue', updatedAt: vaultNowIso_() });
    }

    const shouldNotify = diffDays < 0 || intervals.indexOf(diffDays) >= 0;
    if (!shouldNotify || !it.assignedUserId) return;

    const assignee = userById[it.assignedUserId];
    if (!assignee || !assignee.email) return;

    const dedupeKey = [it.id, todayStr, diffDays < 0 ? 'OVERDUE' : ('D' + diffDays)].join('::');
    if (sentKeys[dedupeKey]) return;
    sentKeys[dedupeKey] = true;

    const subject = diffDays < 0
      ? '[COSMOS] OVERDUE: ' + it.itemName + ' (' + it.period + ')'
      : '[COSMOS] Reminder (' + diffDays + 'd left): ' + it.itemName;

    const body = 'Item: ' + it.itemName + '\nDepartment: ' + it.department +
      '\nPeriod: ' + it.period + '\nDue/Expiry Date: ' + targetDateStr +
      '\nPlease upload the record in COSMOS.';

    try {
      MailApp.sendEmail(assignee.email, subject, body);
      dbInsert_('Notifications', {
        id: vaultUuid_(),
        recipientUserId: assignee.id,
        recipientEmail: assignee.email,
        companyId: it.companyId,
        targetType: 'Checklist_Item',
        targetId: it.id,
        channel: 'Email',
        subject: subject,
        bodyPreview: body.slice(0, 140),
        dedupeKey: dedupeKey,
        status: 'Sent',
        sentAt: vaultNowIso_()
      });
    } catch (e) {}
  });
}

// === FILE: Code.gs ===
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
