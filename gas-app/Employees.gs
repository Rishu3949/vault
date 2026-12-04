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

