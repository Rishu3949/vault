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

