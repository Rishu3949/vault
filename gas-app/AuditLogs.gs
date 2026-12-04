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

