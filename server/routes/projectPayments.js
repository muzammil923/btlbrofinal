import express from 'express';
import { dbHelpers } from '../db.js';
import { requireStaff, PAYOUT_ROLES } from '../middleware/staffAuth.js';

const router = express.Router();

const REIMBURSEMENT = new Set(['not_applicable', 'pending', 'approved', 'paid', 'rejected']);
const isElevated = (staff) => PAYOUT_ROLES.has(staff?.role);
const fail = (res, status, message) => res.status(status).json({ error: message });
const money = (n) => Math.round((Number(n) || 0) * 100) / 100;
const text = (value, max = 120) => String(value ?? '').trim().slice(0, max);

function canAccessProject(staff, project) {
  if (!staff || !project) return false;
  if (isElevated(staff)) return true;
  if (project.created_by === staff.id) return true;
  if (project.primary_project_manager_id === staff.id) return true;
  if (Array.isArray(project.project_manager_ids) && project.project_manager_ids.includes(staff.id)) return true;
  if (Array.isArray(project.team_member_ids) && project.team_member_ids.includes(staff.id)) return true;
  if (dbHelpers.isProjectTeamMember(project.id, staff.id)) return true;
  return false;
}

function scopedPayments(staff) {
  const rows = (dbHelpers.getPayments() || []).filter((p) => p.direction === 'out' && p.status !== 'cancelled');
  if (isElevated(staff)) return rows;
  const projectIds = new Set((dbHelpers.getProjects() || []).filter((p) => canAccessProject(staff, p)).map((p) => p.id));
  return rows.filter((p) => projectIds.has(Number(p.project_id))
    || Number(p.paid_by_member_id) === Number(staff.id)
    || Number(p.created_by) === Number(staff.id));
}

function canSeePayment(staff, payment) {
  if (!payment) return false;
  if (isElevated(staff)) return true;
  const project = dbHelpers.getProjectById(payment.project_id);
  if (canAccessProject(staff, project)) return true;
  return Number(payment.paid_by_member_id) === Number(staff.id) || Number(payment.created_by) === Number(staff.id);
}

function decorate(payment) {
  const project = dbHelpers.getProjectById(payment.project_id);
  const vendor = payment.vendor_id ? dbHelpers.getVendorById(payment.vendor_id) : null;
  return {
    ...payment,
    project_name: project?.name || '',
    vendor_name: vendor?.name || '',
    paid_by: payment.payment_source === 'team_member' || payment.paid_by_type === 'team_member'
      ? (payment.paid_by_user_name || payment.paid_by_member_name || 'Team member')
      : 'BTLbro account',
    verified_payer: payment.payer_account_owner_verified ? (payment.actual_payer || '') : '',
  };
}

function summary(rows) {
  const total = (list) => money(list.reduce((s, p) => s + (Number(p.amount) || 0), 0));
  const paid = rows.filter((p) => p.status === 'paid');
  const team = paid.filter((p) => p.payment_source === 'team_member');
  const pending = team.filter((p) => (p.reimbursement_status || 'pending') === 'pending');
  return {
    count: paid.length,
    total: total(paid),
    awaiting: total(rows.filter((p) => p.status === 'awaiting')),
    by_source: {
      btlbro_account: total(paid.filter((p) => p.payment_source === 'btlbro_account' || !p.payment_source)),
      team_member: total(team),
    },
    by_type: {
      vendor_payment: total(paid.filter((p) => p.payment_type === 'vendor_payment' || (!p.payment_type && p.vendor_id))),
      direct_expense: total(paid.filter((p) => p.payment_type === 'direct_expense')),
    },
    pending_team_reimbursement: total(pending),
  };
}

function audit(payment, action, staff, before, after, detail = '') {
  dbHelpers.addPaymentAudit({
    payment_id: payment.id,
    action,
    actor_id: staff?.id ?? null,
    actor_name: staff?.name || '',
    previous_value: before,
    new_value: after,
    detail,
  });
}

router.use(requireStaff);

router.get('/', (req, res) => {
  let rows = scopedPayments(req.staff);
  const { project_id, paid_by_member_id, payment_source, payment_type, vendor_id, reimbursement_status, status, date_from, date_to, limit } = req.query;
  if (project_id) rows = rows.filter((p) => Number(p.project_id) === Number(project_id));
  if (paid_by_member_id) rows = rows.filter((p) => Number(p.paid_by_member_id || p.paid_by_user_id) === Number(paid_by_member_id));
  if (payment_source) rows = rows.filter((p) => p.payment_source === payment_source);
  if (payment_type) rows = rows.filter((p) => p.payment_type === payment_type);
  if (vendor_id) rows = rows.filter((p) => Number(p.vendor_id) === Number(vendor_id));
  if (reimbursement_status) rows = rows.filter((p) => (p.reimbursement_status || 'pending') === reimbursement_status);
  if (status) rows = rows.filter((p) => p.status === status);
  if (date_from) rows = rows.filter((p) => String(p.payment_date || '').slice(0, 10) >= String(date_from));
  if (date_to) rows = rows.filter((p) => String(p.payment_date || '').slice(0, 10) <= String(date_to));
  rows.sort((a, b) => new Date(b.payment_date || b.created_at) - new Date(a.payment_date || a.created_at));
  const cap = Math.min(Number(limit) || 500, 2000);
  res.json({ payments: rows.slice(0, cap).map(decorate), summary: summary(rows) });
});

router.get('/summary', (req, res) => {
  res.json(summary(scopedPayments(req.staff)));
});

router.get('/eligible', (req, res) => {
  const projectId = Number(req.query.project_id);
  const project = dbHelpers.getProjectById(projectId);
  if (!project) return fail(res, 400, 'A valid project is required');
  if (!canAccessProject(req.staff, project)) return fail(res, 403, 'You are not assigned to this project');
  const ids = new Set(dbHelpers.getProjectTeamMemberIds(projectId));
  if (project.primary_project_manager_id) ids.add(Number(project.primary_project_manager_id));
  for (const id of project.project_manager_ids || []) ids.add(Number(id));
  for (const id of project.team_member_ids || []) ids.add(Number(id));
  const members = [...ids]
    .map((id) => dbHelpers.getUserById(id))
    .filter((u) => u && u.is_active !== false)
    .map((u) => ({ member_id: u.id, name: u.name, email: u.email, role: u.role, designation: u.designation }));
  if (isElevated(req.staff)) {
    const all = (dbHelpers.getTeamMembers() || []).filter((u) => u.is_active !== false).map((u) => ({
      member_id: u.id, name: u.name, email: u.email, role: u.role, designation: u.designation,
    }));
    return res.json({ members: all });
  }
  res.json({ members });
});

router.get('/team-expenses', (req, res) => {
  const result = dbHelpers.getTeamExpenses({
    project_id: req.query.project_id || undefined,
    reimbursement_status: req.query.reimbursement_status || undefined,
  });
  if (!isElevated(req.staff)) {
    result.members = result.members.filter((m) => Number(m.member_id) === Number(req.staff.id));
  }
  res.json(result);
});

router.get('/vendor-payments', (req, res) => {
  const rows = scopedPayments(req.staff).filter((p) => p.payment_type === 'vendor_payment' || (!p.payment_type && p.vendor_id));
  res.json({ payments: rows.map(decorate), summary: summary(rows) });
});

router.get('/direct-expenses', (req, res) => {
  const rows = scopedPayments(req.staff).filter((p) => p.payment_type === 'direct_expense');
  res.json({ payments: rows.map(decorate), summary: summary(rows) });
});

router.get('/projects/:projectId', (req, res) => {
  const projectId = Number(req.params.projectId);
  const project = dbHelpers.getProjectById(projectId);
  if (!project) return fail(res, 404, 'Project not found');
  if (!canAccessProject(req.staff, project)) return fail(res, 403, 'You are not assigned to this project');
  const rows = scopedPayments(req.staff).filter((p) => Number(p.project_id) === projectId);
  res.json({ project, payments: rows.map(decorate), financials: dbHelpers.getProjectFinancials(projectId), team: dbHelpers.getProjectTeam(projectId) });
});

router.get('/members/:memberId', (req, res) => {
  const memberId = Number(req.params.memberId);
  if (!isElevated(req.staff) && Number(req.staff.id) !== memberId) return fail(res, 403, 'You can only see your own payments');
  const member = dbHelpers.getUserById(memberId);
  if (!member) return fail(res, 404, 'Member not found');
  const rows = scopedPayments(req.staff).filter((p) => Number(p.paid_by_member_id || p.paid_by_user_id) === memberId);
  res.json({ member: { id: member.id, name: member.name, role: member.role }, payments: rows.map(decorate), totals: summary(rows) });
});

router.put('/:id', (req, res) => {
  const payment = dbHelpers.getPaymentById(Number(req.params.id));
  if (!payment) return fail(res, 404, 'Payment not found');
  if (!canSeePayment(req.staff, payment)) return fail(res, 403, 'You cannot edit this payment');
  const body = req.body || {};
  const patch = {};
  for (const key of ['purpose', 'note', 'payment_method', 'transaction_ref', 'proof_url', 'proof_name', 'proof_type']) {
    if (body[key] !== undefined) patch[key] = text(body[key], key === 'purpose' || key === 'note' ? 200 : 120);
  }
  if (patch.proof_url) patch.proof_uploaded = true;
  const before = { ...payment };
  const updated = dbHelpers.updatePayment(payment.id, patch);
  if (Object.keys(patch).length) audit(updated, 'payment_updated', req.staff, before, patch);
  res.json({ success: true, payment: decorate(updated) });
});

router.post('/:id/verify-proof', (req, res) => {
  if (!isElevated(req.staff)) return fail(res, 403, 'Only finance managers can verify proof');
  const payment = dbHelpers.getPaymentById(Number(req.params.id));
  if (!payment) return fail(res, 404, 'Payment not found');
  if (!payment.proof_uploaded) return fail(res, 400, 'No proof has been uploaded for this payment');
  const verified = req.body?.verified !== false;
  const before = { proof_verified: payment.proof_verified, verified_by: payment.verified_by, verified_at: payment.verified_at };
  const updated = dbHelpers.updatePayment(payment.id, {
    proof_verified: verified,
    verified_by: verified ? req.staff.id : null,
    verified_at: verified ? new Date().toISOString() : null,
  });
  audit(payment, verified ? 'proof_verified' : 'proof_rejected', req.staff, before, updated);
  res.json({ success: true, payment: decorate(updated) });
});

router.post('/:id/reimbursement', (req, res) => {
  if (!isElevated(req.staff)) return fail(res, 403, 'Only finance managers can settle reimbursements');
  const payment = dbHelpers.getPaymentById(Number(req.params.id));
  if (!payment) return fail(res, 404, 'Payment not found');
  if (payment.payment_source !== 'team_member') return fail(res, 400, 'This payment is not a team-member expense');
  const status = String(req.body?.reimbursement_status || '');
  if (!REIMBURSEMENT.has(status)) return fail(res, 400, 'Select a valid reimbursement status');
  const before = { reimbursement_status: payment.reimbursement_status };
  const updated = dbHelpers.updatePayment(payment.id, {
    reimbursement_status: status,
    reimbursement_processed_by: req.staff.id,
    reimbursement_processed_at: new Date().toISOString(),
  });
  audit(payment, 'reimbursement_updated', req.staff, before, { reimbursement_status: status });
  res.json({ success: true, payment: decorate(updated) });
});

router.post('/:id/reconcile', (req, res) => {
  if (!isElevated(req.staff)) return fail(res, 403, 'Only finance managers can reconcile payments');
  const payment = dbHelpers.getPaymentById(Number(req.params.id));
  if (!payment) return fail(res, 404, 'Payment not found');
  const status = String(req.body?.status || payment.status);
  if (!['paid', 'awaiting', 'failed', 'cancelled'].includes(status)) return fail(res, 400, 'Select a valid payment status');
  const before = { status: payment.status };
  const updated = dbHelpers.updatePayment(payment.id, {
    status,
    reconciled_by: req.staff.id,
    reconciled_at: new Date().toISOString(),
  });
  audit(payment, 'payment_reconciled', req.staff, before, { status });
  res.json({ success: true, payment: decorate(updated) });
});

router.get('/:id/audit', (req, res) => {
  const payment = dbHelpers.getPaymentById(Number(req.params.id));
  if (!payment) return fail(res, 404, 'Payment not found');
  if (!canSeePayment(req.staff, payment)) return fail(res, 403, 'You cannot see this payment');
  res.json({ audit: dbHelpers.getPaymentAudit(payment.id) });
});

export default router;
