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

