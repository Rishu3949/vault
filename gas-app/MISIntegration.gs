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

