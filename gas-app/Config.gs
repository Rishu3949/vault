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

