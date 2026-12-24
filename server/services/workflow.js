import crypto from 'crypto';
import db, { dbHelpers } from '../db.js';

export const PAYMENT_DEADLINE_MS = 24 * 60 * 60 * 1000;
export const MANAGER_ROLES = new Set(['manager', 'bdm', 'ops_manager', 'super_admin']);
export const APPROVAL_ROLES = new Set(['manager', 'bdm', 'ops_manager', 'super_admin', 'recee_manager']);
export const FINANCE_ROLES = new Set(['manager', 'bdm', 'ops_manager', 'super_admin']);
export const PM_ROLES = new Set(['manager', 'bdm', 'ops_manager', 'super_admin']);
export const OPS_ROLES = new Set(['ops_executive', 'ops_manager', 'manager', 'bdm', 'super_admin']);

export const RECCE_STATUSES = ['pending_assignment', 'assigned', 'scheduled', 'submitted', 'under_review', 'approved', 'correction_requested', 'rejected'];
export const PROOF_STATUSES = ['submitted', 'under_review', 'approved', 'rejected', 'correction_requested'];
export const LOCATION_CLASSIFICATIONS = ['planned', 'classified', 'recee_pending', 'recee_approved', 'vendor_managed', 'ready', 'executed'];
export const CHECKLIST_DEFAULTS = [
  { key: 'permission', label: 'Permission / society approval obtained' },
  { key: 'branding_area', label: 'Branding area measured and photographed' },
  { key: 'power', label: 'Power source available' },
  { key: 'logistics', label: 'Material storage and logistics verified' },
  { key: 'access', label: 'Entry / access timings confirmed' },
];

export function httpError(status, message, extra = {}) {
  const err = new Error(message);
  err.status = status;
  Object.assign(err, extra);
  return err;
}

export const isElevated = (staff) => FINANCE_ROLES.has(staff?.role);
export const canApprove = (staff) => APPROVAL_ROLES.has(staff?.role);
export const canAssign = (staff) => MANAGER_ROLES.has(staff?.role) || staff?.role === 'recee_manager';
export const canManageFinance = (staff) => FINANCE_ROLES.has(staff?.role);

export function canAccessProject(staff, project) {
  if (!staff || !project) return false;
  if (MANAGER_ROLES.has(staff.role)) return true;
  const id = Number(staff.id);
  if (Number(project.primary_project_manager_id) === id) return true;
  if ((project.project_manager_ids || []).map(Number).includes(id)) return true;
  if ((project.team_member_ids || []).map(Number).includes(id)) return true;
  if (Number(project.created_by) === id) return true;
  if (project.lead_id) {
    const lead = dbHelpers.getLeadById(project.lead_id);
    if (lead && (Number(lead.assigned_to) === id || Number(lead.assigned_by) === id)) return true;
  }
  if ((dbHelpers.getAssignments(project.id) || []).some((a) => Number(a.assignee_id) === id)) return true;
  return false;
}

export function assertProjectAccess(staff, projectId) {
  const project = dbHelpers.getProjectById(projectId);
  if (!project) throw httpError(404, 'Project not found');
  if (!canAccessProject(staff, project)) throw httpError(403, 'Not authorized for this project');
  return project;
}

export function assertRole(staff, allowed, message = 'Insufficient permissions') {
  if (!staff || !allowed.has(staff.role)) throw httpError(403, message);
}

export function audit(projectId, action, actor, detail = {}, bookingRef = null) {
  return dbHelpers.addAuditLog({
    project_id: projectId != null ? Number(projectId) : null,
    booking_id: bookingRef || (projectId != null ? `PRJ-${projectId}` : null),
    action,
    actor_id: actor?.id || null,
    actor_name: actor?.name || actor?.email || 'system',
    detail,
  });
}

export function notifyStaff({ user_id, title, body, project_id, kind = 'workflow', actor = null }) {
  if (user_id == null) return null;
  return dbHelpers.addNotification({
    audience: 'staff',
    user_id: Number(user_id),
    title,
    body,
    project_id: project_id != null ? Number(project_id) : null,
    kind,
    actor_id: actor?.id || null,
    actor_name: actor?.name || null,
    link: project_id != null ? `/admin?tab=workflow&project=${project_id}` : '/admin?tab=workflow',
  });
}

export function notifyClient({ project_id, title, body, kind = 'payment' }) {
  return dbHelpers.addNotification({
    audience: 'client',
    project_id: Number(project_id),
    title,
    body,
    kind,
  });
}

const roundMoney = (n) => Math.round((Number(n) || 0) * 100) / 100;
const cleanText = (v, max = 2000) => String(v ?? '').trim().slice(0, max);
const cleanArray = (v, max = 40) => Array.isArray(v) ? v.slice(0, max).map((x) => typeof x === 'string' ? cleanText(x, 1000) : x) : [];
const num = (v) => Number(v);

function uniqueKey(projectId, kind, tag) {
  return `${Number(projectId)}:${kind}:${tag}`;
}

function ensureCollections() {
  for (const key of ['booking_locations', 'booking_assignments', 'booking_recee', 'execution_updates', 'proof_of_work', 'campaign_reports', 'audit_log', 'payment_reminders']) {
    if (!Array.isArray(db.data[key])) db.data[key] = [];
  }
}

export function getProjectForLead(leadId) {
  return (dbHelpers.getProjects() || []).find((p) => Number(p.lead_id) === Number(leadId)) || null;
}

export function createProjectFromLead(leadId, actor = null, overrides = {}) {
  const lead = dbHelpers.getLeadById(leadId);
  if (!lead) throw httpError(404, 'Lead not found');
  const existing = getProjectForLead(lead.id);
  if (existing) return existing;
  const company = lead.company_id ? dbHelpers.getCompanyById(lead.company_id) : null;
  const project = dbHelpers.addProject({
    brand: lead.businessName || lead.business_name || company?.name || '',
    name: overrides.name || lead.campaignTitle || lead.businessName || company?.name || `Campaign ${lead.id}`,
    description: overrides.description || lead.notes || lead.message || '',
    company_id: lead.company_id || company?.id || null,
    lead_id: lead.id,
    project_value: roundMoney(lead.invoice?.total ?? lead.amountQuoted ?? lead.amount_quoted ?? overrides.project_value ?? 0),
    status: 'approved',
    created_by: actor?.id || null,
    city: lead.pincode || lead.zone || '',
  });
  seedLocationsFromLead(project, lead);
  audit(project.id, 'booking_created_from_lead', actor, { lead_id: lead.id, company_id: project.company_id }, `LEAD-${lead.id}`);
  return project;
}

export function seedLocationsFromLead(project, lead) {
  ensureCollections();
  const existing = dbHelpers.getBookingLocations(project.id);
  if (existing.length) return existing;
  const picks = Array.isArray(lead?.selectedLocations) ? lead.selectedLocations : [];
  if (!picks.length) return [];
  const rows = picks.map((loc) => ({
    project_id: Number(project.id),
    name: loc.name || loc.location_name || loc.title || 'Unnamed location',
    type: loc.type || loc.category || '',
    address: loc.address || '',
    pincode: loc.pincode || lead.pincode || '',
    latitude: loc.lat != null ? num(loc.lat) : (loc.latitude != null ? num(loc.latitude) : null),
    longitude: loc.lng != null ? num(loc.lng) : (loc.longitude != null ? num(loc.longitude) : null),
    source: loc.source || 'inhouse',
    status: 'planned',
    classification: 'planned',
    managed_by: 'inhouse',
    vendor_id: null,
    vendor_name: '',
    coordinator_name: '',
    coordinator_phone: '',
    notes: '',
    lead_location_id: loc.id || null,
  }));
  return dbHelpers.upsertBookingLocations(project.id, rows);
}

export function ensureBookingProject(bookingKeyOrId) {
  const raw = String(bookingKeyOrId || '');
  if (raw.startsWith('LEAD-')) {
    return createProjectFromLead(raw.slice(5));
  }
  if (raw.startsWith('PRJ-')) {
    return dbHelpers.getProjectById(raw.slice(4));
  }
  return dbHelpers.getProjectById(raw);
}

export function resolveBookingKey(project) {
  return `PRJ-${project.id}`;
}

export function computePaymentSummary(projectId) {
  const project = dbHelpers.getProjectById(projectId);
  if (!project) return null;
  const payments = dbHelpers.getPaymentsForProject(project.id);
  const leadPayments = project.lead_id ? dbHelpers.getPaymentsForLead(project.lead_id) : [];
  const all = [];
  const seen = new Set();
  for (const p of [...payments, ...leadPayments]) {
    if (!seen.has(p.id)) { seen.add(p.id); all.push(p); }
  }
  const confirmed = all.filter((p) => p.status === 'paid');
  const received = roundMoney(confirmed.reduce((sum, p) => sum + (Number(p.amount) || 0), 0));
  const invoices = dbHelpers.getInvoicesByProject(project.id);
  const report = dbHelpers.getCampaignReport(project.id);
  const quoted = roundMoney(project.project_value || 0);
  const invoiced = roundMoney(invoices.reduce((sum, i) => sum + (Number(i.total) || 0), 0));
  const dueBase = Math.max(quoted, invoiced, Number(report?.final_invoice_amount) || 0);
  const outstanding = Math.max(0, roundMoney(dueBase - received));
  const deadline_at = report?.payment_deadline_at || null;
  const now = Date.now();
  const remaining_ms = deadline_at ? Math.max(0, new Date(deadline_at).getTime() - now) : null;
  const overdue = !!(deadline_at && outstanding > 0 && now > new Date(deadline_at).getTime());
  return {
    project_id: Number(project.id),
    quoted,
    invoiced,
    received,
    outstanding,
    confirmed_payments: confirmed,
    all_payments: all.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)),
    invoices,
    deadline_at,
    remaining_ms,
    overdue,
    final_invoice_id: report?.final_invoice_id || null,
    payment_receipt_id: report?.payment_receipt_id || null,
  };
}

export function getBookingDetail(projectId) {
  const project = dbHelpers.getProjectById(projectId);
  if (!project) return null;
  const lead = project.lead_id ? dbHelpers.getLeadById(project.lead_id) : null;
  const company = project.company_id ? dbHelpers.getCompanyById(project.company_id) : null;
  const order = lead?.order_id ? (dbHelpers.getOrders() || []).find((o) => o.id === lead.order_id) : null;
  return {
    booking_key: resolveBookingKey(project),
    project,
    lead,
    company,
    order,
    locations: dbHelpers.getBookingLocations(project.id),
    assignments: dbHelpers.getAssignments(project.id),
    recee: dbHelpers.getReceeItems(project.id),
    execution: dbHelpers.getExecutionUpdates(project.id),
    proof: dbHelpers.getProofItems(project.id),
    report: dbHelpers.getCampaignReport(project.id),
    payments: computePaymentSummary(project.id),
    reminders: dbHelpers.getPaymentReminders(project.id),
    audit: dbHelpers.getAuditLog({ project_id: project.id }),
    closure: getClosureChecklist(project.id),
  };
}

export function listBookings({ search = '', status = '', staff = null } = {}) {
  ensureCollections();
  const projects = dbHelpers.getProjects() || [];
  const leads = dbHelpers.getLeads() || [];
  const q = cleanText(search, 100).toLowerCase();
  const rows = [];
  for (const project of projects) {
    if (staff && !canAccessProject(staff, project)) continue;
    const lead = project.lead_id ? leads.find((l) => Number(l.id) === Number(project.lead_id)) : null;
    const company = project.company_id ? dbHelpers.getCompanyById(project.company_id) : null;
    const pay = computePaymentSummary(project.id);
    const locations = dbHelpers.getBookingLocations(project.id);
    const assignments = dbHelpers.getAssignments(project.id);
    rows.push({
      booking_key: resolveBookingKey(project),
      id: project.id,
      project,
      lead,
      company,
      client_name: company?.name || lead?.businessName || lead?.business_name || project.brand || '',
      contact_name: lead?.contactName || lead?.contact_name || company?.contact_name || '',
      contact_phone: lead?.phone || company?.phone || '',
      location_count: locations.length,
      assignment_count: assignments.length,
      payment_status: pay.outstanding <= 0 && pay.quoted > 0 ? 'paid' : (pay.received > 0 ? 'partial' : 'unpaid'),
      outstanding: pay.outstanding,
      received: pay.received,
      quoted: pay.quoted,
      deadline_at: pay.deadline_at,
      overdue: pay.overdue,
      status: project.status || 'draft',
      created_at: project.created_at,
    });
  }
  for (const lead of leads) {
    if (getProjectForLead(lead.id)) continue;
    if (staff && staff.role === 'bd_executive' && Number(lead.assigned_to) !== Number(staff.id)) continue;
    if (staff && ['member', 'recee', 'ops_executive'].includes(staff.role)) continue;
    rows.push({
      booking_key: `LEAD-${lead.id}`,
      id: lead.id,
      lead,
      company: lead.company_id ? dbHelpers.getCompanyById(lead.company_id) : null,
      client_name: lead.businessName || lead.business_name || '',
      contact_name: lead.contactName || lead.contact_name || '',
      contact_phone: lead.phone || '',
      location_count: (lead.selectedLocations || []).length,
      assignment_count: 0,
      payment_status: lead.payment_status || 'unpaid',
      outstanding: Math.max(0, roundMoney((lead.amountQuoted || lead.invoice?.total || 0) - (lead.amountPaid || 0))),
      received: roundMoney(lead.amountPaid || 0),
      quoted: roundMoney(lead.amountQuoted || lead.invoice?.total || 0),
      deadline_at: null,
      overdue: false,
      status: 'booking_pending',
      created_at: lead.submittedAt || lead.created_at,
    });
  }
  let filtered = rows;
  if (q) {
    filtered = filtered.filter((r) => [r.booking_key, r.client_name, r.contact_name, r.contact_phone, r.project?.name, r.project?.project_number, r.project?.city, r.lead?.pincode]
      .some((v) => String(v || '').toLowerCase().includes(q)));
  }
  if (status) {
    filtered = filtered.filter((r) => r.status === status || r.payment_status === status || (status === 'overdue' && r.overdue));
  }
  return filtered.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
}

export function getDashboardStats(staff) {
  const bookings = listBookings({ staff });
  const allProjects = (dbHelpers.getProjects() || []).filter((p) => canAccessProject(staff, p));
  const reports = (db.data.campaign_reports || []).filter((r) => allProjects.some((p) => p.id === r.project_id));
  const assignments = (db.data.booking_assignments || []).filter((a) => allProjects.some((p) => p.id === a.project_id));
  const recee = (db.data.booking_recee || []).filter((r) => allProjects.some((p) => p.id === r.project_id));
  const proof = (db.data.proof_of_work || []).filter((r) => allProjects.some((p) => p.id === r.project_id));
  const outstanding = bookings.reduce((sum, b) => sum + (Number(b.outstanding) || 0), 0);
  return {
    total_bookings: bookings.length,
    active_projects: allProjects.filter((p) => ['active', 'in_progress', 'approved'].includes(p.status)).length,
    completed_projects: allProjects.filter((p) => p.status === 'completed').length,
    overdue_projects: bookings.filter((b) => b.overdue).length,
    total_locations: allProjects.reduce((sum, p) => sum + dbHelpers.getBookingLocations(p.id).length, 0),
    pending_assignments: assignments.filter((a) => a.status === 'assigned').length,
    recee_pending: recee.filter((r) => !['approved', 'rejected'].includes(r.status)).length,
    proof_pending: proof.filter((r) => ['submitted', 'under_review'].includes(r.status)).length,
    reports_published: reports.filter((r) => ['published', 'client_approved'].includes(r.status)).length,
    outstanding_balance: roundMoney(outstanding),
    assignments,
  };
}

export function upsertLocations(projectId, locations, actor = null) {
  assertProjectAccess(actor, projectId);
  if (!Array.isArray(locations) || !locations.length) throw httpError(400, 'At least one location is required');
  if (locations.length > 500) throw httpError(400, 'Maximum 500 locations per project');
  const existing = dbHelpers.getBookingLocations(projectId);
  const byId = new Map(existing.map((r) => [Number(r.id), r]));
  const updated = [];
  for (const raw of locations) {
    if (!raw || !cleanText(raw.name, 200)) throw httpError(400, 'Location name is required');
    const classification = LOCATION_CLASSIFICATIONS.includes(raw.classification) ? raw.classification : 'classified';
    const row = {
      id: raw.id != null && byId.has(Number(raw.id)) ? Number(raw.id) : undefined,
      project_id: Number(projectId),
      name: cleanText(raw.name, 200),
      type: cleanText(raw.type, 100),
      address: cleanText(raw.address, 400),
      pincode: cleanText(raw.pincode, 20),
      latitude: raw.latitude != null && raw.latitude !== '' ? num(raw.latitude) : null,
      longitude: raw.longitude != null && raw.longitude !== '' ? num(raw.longitude) : null,
      source: cleanText(raw.source, 50) || 'inhouse',
      classification,
      status: raw.status || (classification === 'vendor_managed' ? 'vendor_managed' : 'classified'),
      managed_by: raw.managed_by === 'vendor' ? 'vendor' : 'inhouse',
      vendor_id: raw.vendor_id != null && raw.vendor_id !== '' ? Number(raw.vendor_id) : null,
      vendor_name: cleanText(raw.vendor_name, 150),
      coordinator_name: cleanText(raw.coordinator_name, 120),
      coordinator_phone: cleanText(raw.coordinator_phone, 30),
      permissions: cleanText(raw.permissions, 500),
      notes: cleanText(raw.notes, 1000),
    };
    if (row.id) dbHelpers.updateBookingLocation(projectId, row.id, row);
    else updated.push(row);
  }
  if (updated.length) {
    const nextId = Math.max(0, ...existing.map((r) => Number(r.id) || 0)) + 1;
    updated.forEach((r, i) => { r.id = nextId + i; });
    db.data.booking_locations.push(...updated);
    db.write();
  }
  audit(projectId, 'locations_upserted', actor, { added: updated.length, updated: locations.length - updated.length });
  return dbHelpers.getBookingLocations(projectId);
}

export function updateLocation(projectId, locationId, updates, actor = null) {
  assertProjectAccess(actor, projectId);
  const fields = ['name', 'type', 'address', 'pincode', 'latitude', 'longitude', 'classification', 'status', 'managed_by', 'vendor_id', 'vendor_name', 'coordinator_name', 'coordinator_phone', 'permissions', 'notes'];
  const patch = {};
  for (const f of fields) if (updates[f] !== undefined) patch[f] = updates[f];
  if (patch.classification && !LOCATION_CLASSIFICATIONS.includes(patch.classification)) throw httpError(400, 'Invalid classification');
  if (patch.managed_by && !['inhouse', 'vendor'].includes(patch.managed_by)) throw httpError(400, 'Invalid managed_by');
  const row = dbHelpers.updateBookingLocation(projectId, locationId, patch);
  if (!row) throw httpError(404, 'Location not found');
  audit(projectId, 'location_updated', actor, { location_id: Number(locationId), patch });
  return row;
}

function addAssignmentRecord(projectId, data, actor) {
  ensureCollections();
  const row = dbHelpers.addAssignment({
    project_id: Number(projectId),
    assignment_type: data.assignment_type || 'operations_executive',
    assignee_id: data.assignee_id != null ? Number(data.assignee_id) : null,
    assignee_name: cleanText(data.assignee_name, 120),
    location_id: data.location_id != null ? Number(data.location_id) : null,
    location_name: cleanText(data.location_name, 200),
    status: 'assigned',
    notes: cleanText(data.notes, 1000),
    assigned_by: actor?.id || null,
    assigned_by_name: actor?.name || 'system',
  });
  return row;
}

function notifyAssignment(projectId, row, actor, kind) {
  const project = dbHelpers.getProjectById(projectId);
  notifyStaff({
    user_id: row.assignee_id,
    title: `New ${kind} assignment`,
    body: `${project?.name || `Project #${projectId}`}${row.location_name ? ` Ã¢â‚¬â€ ${row.location_name}` : ''}`,
    project_id: projectId,
    kind: 'assignment',
    actor,
  });
}

export function assignProjectManager(projectId, payload, actor) {
  assertRole(actor, MANAGER_ROLES, 'Only managers can assign Project Managers');
  const project = assertProjectAccess(actor, projectId);
  const pmId = Number(payload.pm_id ?? payload.assignee_id);
  const member = dbHelpers.getUserById(pmId);
  if (!member || !member.is_team) throw httpError(400, 'Invalid Project Manager');
  const ids = new Set((project.project_manager_ids || []).map(Number));
  ids.add(pmId);
  dbHelpers.updateProject(project.id, {
    project_manager_ids: [...ids],
    primary_project_manager_id: payload.primary ? pmId : (project.primary_project_manager_id || pmId),
  });
  const row = addAssignmentRecord(project.id, {
    assignment_type: 'project_manager',
    assignee_id: pmId,
    assignee_name: member.name,
    notes: payload.notes,
  }, actor);
  notifyAssignment(project.id, row, actor, 'Project Manager');
  audit(project.id, 'project_manager_assigned', actor, { pm_id: pmId, primary: !!payload.primary });
  return { assignment: row, project: dbHelpers.getProjectById(project.id) };
}

export function assignOperations(projectId, payload, actor) {
  assertRole(actor, canAssign(actor) ? new Set([...MANAGER_ROLES, 'recee_manager']) : MANAGER_ROLES, 'Assignment permission required');
  const project = assertProjectAccess(actor, projectId);
  const assigneeId = Number(payload.assignee_id);
  const member = dbHelpers.getUserById(assigneeId);
  if (!member || !member.is_team) throw httpError(400, 'Invalid staff assignee');
  const type = payload.assignment_type || 'operations_executive';
  if (!['operations_executive', 'recee', 'vendor', 'project_manager'].includes(type)) throw httpError(400, 'Invalid assignment type');
  const location = payload.location_id != null ? dbHelpers.getBookingLocations(project.id).find((l) => Number(l.id) === Number(payload.location_id)) : null;
  if (payload.location_id != null && !location) throw httpError(404, 'Location not found');
  const row = addAssignmentRecord(project.id, {
    assignment_type: type,
    assignee_id: assigneeId,
    assignee_name: member.name,
    location_id: location?.id,
    location_name: location?.name || payload.location_name,
    notes: payload.notes,
  }, actor);
  notifyAssignment(project.id, row, actor, type.replace('_', ' '));
  if (location && type === 'recee') dbHelpers.updateBookingLocation(project.id, location.id, { status: 'recee_pending' });
  audit(project.id, 'assignment_created', actor, { assignment_id: row.id, assignee_id: assigneeId, type, location_id: location?.id || null });
  return row;
}

export function updateAssignmentStatus(projectId, assignmentId, status, actor) {
  if (!['assigned', 'in_progress', 'completed', 'reassigned'].includes(status)) throw httpError(400, 'Invalid assignment status');
  assertProjectAccess(actor, projectId);
  const row = (dbHelpers.getAssignments(projectId) || []).find((a) => Number(a.id) === Number(assignmentId));
  if (!row) throw httpError(404, 'Assignment not found');
  if (!canManageWorkflowRole(actor) && Number(row.assignee_id) !== Number(actor.id)) throw httpError(403, 'Not authorized');
  row.status = status;
  row.updated_at = new Date().toISOString();
  row.completed_at = status === 'completed' ? new Date().toISOString() : row.completed_at || null;
  db.write();
  audit(projectId, 'assignment_status_changed', actor, { assignment_id: row.id, status });
  return row;
}

export function canManageWorkflowRole(staff) {
  return MANAGER_ROLES.has(staff?.role) || staff?.role === 'recee_manager';
}

export function listAssignments({ project_id, assignee_id, status, staff = null } = {}) {
  ensureCollections();
  let rows = (db.data.booking_assignments || []).slice();
  if (project_id != null) rows = rows.filter((r) => Number(r.project_id) === Number(project_id));
  if (assignee_id != null) rows = rows.filter((r) => Number(r.assignee_id) === Number(assignee_id));
  if (status) rows = rows.filter((r) => r.status === status);
  if (staff && !canManageWorkflowRole(staff)) rows = rows.filter((r) => Number(r.assignee_id) === Number(staff.id) || canAccessProject(staff, r.project_id));
  return rows.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)).map((r) => ({
    ...r,
    project_name: dbHelpers.getProjectById(r.project_id)?.name || '',
  }));
}

export function getStaffWorkloads(staff) {
  const assignments = listAssignments({ staff });
  const members = dbHelpers.getTeamMembers() || [];
  return members.map((m) => {
    const mine = assignments.filter((a) => Number(a.assignee_id) === Number(m.id));
    return {
      id: m.id,
      name: m.name,
      email: m.email,
      role: m.role,
      active: mine.filter((a) => ['assigned', 'in_progress'].includes(a.status)).length,
      completed: mine.filter((a) => a.status === 'completed').length,
      total: mine.length,
      assignments: mine,
    };
  }).sort((a, b) => b.active - a.active);
}

export function getAssignmentHistory(projectId) {
  return (dbHelpers.getAuditLog({ project_id: projectId }) || []).filter((e) => /assign|project_manager|recee|proof|report|payment|closure|execution/.test(e.action || ''));
}

export function createRecee(projectId, payload, actor) {
  assertProjectAccess(actor, projectId);
  validateReceePayload(payload, 'create');
  const location = payload.location_id != null ? dbHelpers.getBookingLocations(projectId).find((l) => Number(l.id) === Number(payload.location_id)) : null;
  const ops = payload.operations_executive_id != null ? dbHelpers.getUserById(payload.operations_executive_id) : null;
  const row = dbHelpers.addReceeItem({
    project_id: Number(projectId),
    location_id: location?.id || null,
    location_name: cleanText(payload.location_name || location?.name, 200),
    contact_name: cleanText(payload.contact_name, 120),
    contact_phone: cleanText(payload.contact_phone, 30),
    address: cleanText(payload.address || location?.address, 400),
    latitude: payload.latitude != null ? num(payload.latitude) : (location?.latitude ?? null),
    longitude: payload.longitude != null ? num(payload.longitude) : (location?.longitude ?? null),
    operations_executive_id: ops?.id || null,
    operations_executive_name: ops?.name || cleanText(payload.operations_executive_name, 120),
    scheduled_at: payload.scheduled_at || null,
    permission_requirements: cleanText(payload.permission_requirements, 1000),
    site_photos: cleanArray(payload.site_photos, 20),
    measurements: typeof payload.measurements === 'object' && payload.measurements ? payload.measurements : {},
    branding_feasibility: cleanText(payload.branding_feasibility, 1000),
    power_requirements: cleanText(payload.power_requirements, 1000),
    logistics_requirements: cleanText(payload.logistics_requirements, 1000),
    access_requirements: cleanText(payload.access_requirements, 1000),
    checklist: normalizeChecklist(payload.checklist),
    final_report: cleanText(payload.final_report, 4000),
    status: ops ? 'assigned' : 'pending_assignment',
    created_by: actor?.id || null,
    created_by_name: actor?.name || '',
  });
  if (location && ops) dbHelpers.updateBookingLocation(projectId, location.id, { status: 'recee_pending', classification: 'recee_pending' });
  if (ops) notifyStaff({ user_id: ops.id, title: 'RECCE inspection assigned', body: row.location_name, project_id: projectId, kind: 'recee', actor });
  audit(projectId, 'recee_created', actor, { recee_id: row.id, location_id: row.location_id, ops_id: row.operations_executive_id });
  return row;
}

function normalizeChecklist(list) {
  const base = CHECKLIST_DEFAULTS.map((d) => ({ ...d, checked: false, note: '' }));
  if (!Array.isArray(list) || !list.length) return base;
  const byKey = new Map(list.map((x) => [String(x.key || x.label || '').toLowerCase(), x]));
  return base.map((d) => {
    const found = byKey.get(d.key) || byKey.get(d.label.toLowerCase());
    return found ? { ...d, checked: !!found.checked, note: cleanText(found.note, 500) } : d;
  });
}

function validateReceePayload(payload, stage) {
  if (stage === 'submit') {
    if (!cleanText(payload.location_name, 200) && payload.location_id == null) throw httpError(400, 'Location is required');
    if (!cleanText(payload.contact_name, 120) || !cleanText(payload.contact_phone, 30)) throw httpError(400, 'Site contact name and phone are required');
    if (!cleanText(payload.branding_feasibility, 1000)) throw httpError(400, 'Branding feasibility is required');
    if (!Array.isArray(payload.site_photos) || !payload.site_photos.length) throw httpError(400, 'At least one site photograph is required');
    const checklist = normalizeChecklist(payload.checklist);
    if (!checklist.every((c) => c.checked)) throw httpError(400, 'Complete every inspection checklist item');
  }
}

export function assignRecee(projectId, receeId, payload, actor) {
  assertRole(actor, new Set([...MANAGER_ROLES, 'recee_manager']), 'Manager or RECCE Manager required');
  assertProjectAccess(actor, projectId);
  const row = (dbHelpers.getReceeItems(projectId) || []).find((r) => Number(r.id) === Number(receeId));
  if (!row) throw httpError(404, 'RECCE item not found');
  if (!['pending_assignment', 'correction_requested'].includes(row.status)) throw httpError(409, 'RECCE item cannot be assigned in this state');
  const opsId = Number(payload.operations_executive_id);
  const ops = dbHelpers.getUserById(opsId);
  if (!ops || !ops.is_team) throw httpError(400, 'Invalid Operations executive');
  Object.assign(row, {
    operations_executive_id: ops.id,
    operations_executive_name: ops.name,
    scheduled_at: payload.scheduled_at || row.scheduled_at,
    permission_requirements: payload.permission_requirements != null ? cleanText(payload.permission_requirements, 1000) : row.permission_requirements,
    status: 'assigned',
    updated_at: new Date().toISOString(),
  });
  db.write();
  notifyStaff({ user_id: ops.id, title: 'RECCE inspection assigned', body: row.location_name, project_id: projectId, kind: 'recee', actor });
  audit(projectId, 'recee_assigned', actor, { recee_id: row.id, ops_id: ops.id, scheduled_at: row.scheduled_at });
  return row;
}

export function submitRecee(projectId, receeId, payload, actor) {
  assertProjectAccess(actor, projectId);
  const row = (dbHelpers.getReceeItems(projectId) || []).find((r) => Number(r.id) === Number(receeId));
  if (!row) throw httpError(404, 'RECCE item not found');
  if (!['assigned', 'scheduled', 'correction_requested'].includes(row.status)) throw httpError(409, `Cannot submit RECCE from ${row.status}`);
  if (!canManageWorkflowRole(actor) && Number(row.operations_executive_id) !== Number(actor.id)) throw httpError(403, 'Only the assigned executive can submit this RECCE');
  const merged = { ...row, ...payload };
  validateReceePayload(merged, 'submit');
  for (const key of ['location_name', 'contact_name', 'contact_phone', 'address', 'permission_requirements', 'branding_feasibility', 'power_requirements', 'logistics_requirements', 'access_requirements', 'final_report']) {
    if (payload[key] !== undefined) row[key] = cleanText(payload[key], key === 'final_report' ? 4000 : 1000);
  }
  row.site_photos = cleanArray(payload.site_photos || row.site_photos, 20);
  row.measurements = payload.measurements ? { ...(row.measurements || {}), ...payload.measurements } : (row.measurements || {});
  row.checklist = normalizeChecklist(payload.checklist || row.checklist);
  row.scheduled_at = payload.scheduled_at || row.scheduled_at;
  row.status = 'submitted';
  row.submitted_at = new Date().toISOString();
  row.submitted_by = actor?.id || null;
  row.correction_notes = null;
  row.updated_at = new Date().toISOString();
  db.write();
  audit(projectId, 'recee_submitted', actor, { recee_id: row.id, photos: row.site_photos.length });
  return row;
}

export function reviewRecee(projectId, receeId, payload, actor) {
  assertRole(actor, new Set([...MANAGER_ROLES, 'recee_manager']), 'Manager or RECCE Manager approval required');
  assertProjectAccess(actor, projectId);
  const row = (dbHelpers.getReceeItems(projectId) || []).find((r) => Number(r.id) === Number(receeId));
  if (!row) throw httpError(404, 'RECCE item not found');
  const decision = payload.decision || payload.status;
  if (!['approve', 'request_correction', 'reject'].includes(decision)) throw httpError(400, 'Invalid RECCE decision');
  if (!['submitted', 'under_review'].includes(row.status)) throw httpError(409, `Cannot review RECCE from ${row.status}`);
  if (decision === 'request_correction' && !cleanText(payload.notes, 1000)) throw httpError(400, 'Correction notes are required');
  row.status = decision === 'approve' ? 'approved' : (decision === 'request_correction' ? 'correction_requested' : 'rejected');
  row.reviewed_by = actor?.id || null;
  row.reviewed_by_name = actor?.name || '';
  row.reviewed_at = new Date().toISOString();
  row.review_notes = cleanText(payload.notes, 1000);
  if (decision === 'request_correction') row.correction_notes = row.review_notes;
  if (decision === 'approve') row.approved_at = row.reviewed_at;
  row.updated_at = row.reviewed_at;
  db.write();
  if (row.location_id) {
    dbHelpers.updateBookingLocation(projectId, row.location_id, {
      status: decision === 'approve' ? 'recee_approved' : (decision === 'request_correction' ? 'recee_pending' : 'classified'),
      classification: decision === 'approve' ? 'recee_approved' : 'classified',
    });
  }
  if (row.operations_executive_id) {
    notifyStaff({
      user_id: row.operations_executive_id,
      title: decision === 'approve' ? 'RECCE approved' : 'RECCE correction required',
      body: `${row.location_name}${row.review_notes ? ` Ã¢â‚¬â€ ${row.review_notes}` : ''}`,
      project_id: projectId,
      kind: 'recee_review',
      actor,
    });
  }
  audit(projectId, `recee_${decision}`, actor, { recee_id: row.id, notes: row.review_notes });
  return row;
}

export function addExecutionUpdate(projectId, payload, actor) {
  assertProjectAccess(actor, projectId);
  if (!cleanText(payload.activity_description, 2000)) throw httpError(400, 'Activity description is required');
  const type = ['progress', 'issue', 'checklist', 'note', 'completion'].includes(payload.update_type) ? payload.update_type : 'progress';
  const location = payload.location_id != null ? dbHelpers.getBookingLocations(projectId).find((l) => Number(l.id) === Number(payload.location_id)) : null;
  if (payload.location_id != null && !location) throw httpError(404, 'Location not found');
  const row = dbHelpers.addExecutionUpdate({
    project_id: Number(projectId),
    location_id: location?.id || null,
    location_name: location?.name || cleanText(payload.location_name, 200),
    update_type: type,
    status: cleanText(payload.status, 50) || (type === 'issue' ? 'open' : 'recorded'),
    progress_percent: Math.min(100, Math.max(0, Number(payload.progress_percent) || 0)),
    activity_description: cleanText(payload.activity_description, 2000),
    checklist: Array.isArray(payload.checklist) ? payload.checklist : [],
    issues: cleanArray(payload.issues, 20),
    photos: cleanArray(payload.photos, 20),
    created_by: actor?.id || null,
    created_by_name: actor?.name || '',
  });
  if (location && (type === 'progress' || type === 'completion')) {
    dbHelpers.updateBookingLocation(projectId, location.id, {
      status: type === 'completion' ? 'executed' : 'ready',
      classification: type === 'completion' ? 'executed' : 'ready',
    });
  }
  audit(projectId, 'execution_update_added', actor, { update_id: row.id, type, location_id: row.location_id });
  return row;
}

export function getExecutionProgress(projectId) {
  const locations = dbHelpers.getBookingLocations(projectId);
  const recee = dbHelpers.getReceeItems(projectId);
  const updates = dbHelpers.getExecutionUpdates(projectId);
  const proof = dbHelpers.getProofItems(projectId);
  const executed = locations.filter((l) => ['executed', 'ready'].includes(l.status)).length;
  const receeApproved = recee.filter((r) => r.status === 'approved').length;
  const openIssues = updates.filter((u) => u.update_type === 'issue' && u.status !== 'resolved').length;
  const approvedProof = proof.filter((p) => p.status === 'approved').length;
  const percent = locations.length ? Math.round((executed / locations.length) * 100) : 0;
  return {
    total_locations: locations.length,
    executed_locations: executed,
    recee_total: recee.length,
    recee_approved: receeApproved,
    execution_ready: recee.length === 0 || receeApproved === recee.length,
    execution_complete: locations.length > 0 && executed === locations.length,
    open_issues: openIssues,
    approved_proof: approvedProof,
    progress_percent: percent,
    updates,
  };
}

export function submitProof(projectId, payload, actor) {
  assertProjectAccess(actor, projectId);
  const photos = cleanArray(payload.photos, 50);
  const videos = cleanArray(payload.videos, 20);
  if (!photos.length && !videos.length && !cleanText(payload.activity_description, 2000)) throw httpError(400, 'Provide photographs, videos or an activity description');
  const location = payload.location_id != null ? dbHelpers.getBookingLocations(projectId).find((l) => Number(l.id) === Number(payload.location_id)) : null;
  if (payload.location_id != null && !location) throw httpError(404, 'Location not found');
  const existing = dbHelpers.getProofItems(projectId).filter((p) => Number(p.location_id) === Number(location?.id || 0));
  const round = existing.length + 1;
  const row = dbHelpers.addProofItem({
    project_id: Number(projectId),
    location_id: location?.id || null,
    location_name: location?.name || cleanText(payload.location_name, 200),
    submission_round: round,
    photos,
    videos,
    activity_description: cleanText(payload.activity_description, 3000),
    attendance_records: cleanArray(payload.attendance_records, 100),
    sampling_records: cleanArray(payload.sampling_records, 100),
    checklist: Array.isArray(payload.checklist) ? payload.checklist : [],
    report_text: cleanText(payload.report_text, 4000),
    notes: cleanText(payload.notes, 1000),
    delivery_proof_id: payload.delivery_proof_id != null ? Number(payload.delivery_proof_id) : null,
    status: 'submitted',
    client_visible: false,
    created_by: actor?.id || null,
    created_by_name: actor?.name || '',
  });
  audit(projectId, 'proof_submitted', actor, { proof_id: row.id, location_id: row.location_id, round });
  return row;
}

export function reviewProof(projectId, proofId, payload, actor) {
  assertRole(actor, MANAGER_ROLES, 'Project Manager approval required');
  assertProjectAccess(actor, projectId);
  const row = (dbHelpers.getProofItems(projectId) || []).find((p) => Number(p.id) === Number(proofId));
  if (!row) throw httpError(404, 'Proof item not found');
  const decision = payload.decision || payload.status;
  if (!['approve', 'reject', 'request_correction'].includes(decision)) throw httpError(400, 'Invalid proof decision');
  if (!['submitted', 'under_review', 'correction_requested'].includes(row.status)) throw httpError(409, `Cannot review proof from ${row.status}`);
  if (decision !== 'approve' && !cleanText(payload.notes, 1000)) throw httpError(400, 'Review notes are required');
  row.status = decision === 'approve' ? 'approved' : (decision === 'reject' ? 'rejected' : 'correction_requested');
  row.client_visible = decision === 'approve';
  row.reviewed_by = actor?.id || null;
  row.reviewed_by_name = actor?.name || '';
  row.reviewed_at = new Date().toISOString();
  row.review_notes = cleanText(payload.notes, 1000);
  if (decision === 'request_correction') row.correction_notes = row.review_notes;
  row.updated_at = row.reviewed_at;
  db.write();
  if (row.created_by) {
    notifyStaff({
      user_id: row.created_by,
      title: decision === 'approve' ? 'Proof of Work approved' : 'Proof of Work needs attention',
      body: `${row.location_name || `Proof #${row.id}`}${row.review_notes ? ` Ã¢â‚¬â€ ${row.review_notes}` : ''}`,
      project_id: projectId,
      kind: 'proof_review',
      actor,
    });
  }
  audit(projectId, `proof_${decision}`, actor, { proof_id: row.id, notes: row.review_notes, client_visible: row.client_visible });
  return row;
}

export function getClientVisibleProof(projectId) {
  return (dbHelpers.getProofItems(projectId) || []).filter((p) => p.status === 'approved' && p.client_visible === true);
}

export function generateReport(projectId, actor) {
  assertProjectAccess(actor, projectId);
  const project = dbHelpers.getProjectById(projectId);
  const approved = getClientVisibleProof(projectId);
  const locations = dbHelpers.getBookingLocations(projectId);
  const progress = getExecutionProgress(projectId);
  const summaries = locations.map((loc) => {
    const items = approved.filter((p) => Number(p.location_id) === Number(loc.id));
    return {
      location_id: loc.id,
      location_name: loc.name,
      status: loc.status,
      evidence_count: items.length,
      activity: items.map((p) => p.activity_description).filter(Boolean).join('; '),
      photos: items.flatMap((p) => (p.photos || []).map((url) => ({ url, proof_id: p.id }))),
      videos: items.flatMap((p) => (p.videos || []).map((url) => ({ url, proof_id: p.id }))),
    };
  });
  const row = dbHelpers.upsertCampaignReport(projectId, {
    title: cleanText(project.name, 200) || `Campaign Report #${projectId}`,
    summary: cleanText(project.description, 2000),
    status: 'draft',
    approved_evidence_ids: approved.map((p) => p.id),
    location_summaries: summaries,
    progress_snapshot: {
      execution_percent: progress.progress_percent,
      executed_locations: progress.executed_locations,
      total_locations: progress.total_locations,
      approved_proof: progress.approved_proof,
    },
    generated_by: actor?.id || null,
    generated_by_name: actor?.name || '',
    generated_at: new Date().toISOString(),
  });
  audit(projectId, 'report_generated', actor, { report_id: row.id, evidence_count: approved.length });
  return row;
}

export function buildSecureReportToken() {
  return `rpt_${crypto.randomBytes(24).toString('base64url')}`;
}

export function hashReportToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

export function publishReport(projectId, actor, options = {}) {
  assertRole(actor, MANAGER_ROLES, 'Manager approval required to publish reports');
  assertProjectAccess(actor, projectId);
  const progress = getExecutionProgress(projectId);
  if (!progress.execution_complete) throw httpError(409, 'Execution must be completed before publishing the client report');
  if (progress.open_issues > 0) throw httpError(409, 'Resolve open execution issues before publishing');
  const approved = getClientVisibleProof(projectId);
  if (!approved.length) throw httpError(409, 'Approve Proof of Work before publishing the client report');
  let report = dbHelpers.getCampaignReport(projectId);
  if (!report) report = generateReport(projectId, actor);
  else report = dbHelpers.upsertCampaignReport(projectId, { approved_evidence_ids: approved.map((p) => p.id) });
  const payment = computePaymentSummary(projectId);
  const now = new Date().toISOString();
  const deadline_at = new Date(Date.now() + PAYMENT_DEADLINE_MS).toISOString();
  let token = null;
  if (report.token_hash && options.regenerate_token) token = buildSecureReportToken();
  else if (!report.token_hash) token = buildSecureReportToken();
  let finalInvoice = null;
  if (payment.outstanding > 0 && !report.final_invoice_id) {
    finalInvoice = dbHelpers.addInvoice({
      project_id: Number(projectId),
      company_id: dbHelpers.getProjectById(projectId)?.company_id || null,
      amount: payment.outstanding,
      total: payment.outstanding,
      status: 'issued',
      issued_at: now,
      due_date: deadline_at,
      notes: 'Final campaign balance Ã¢â‚¬â€ payable within 24 hours of report publication',
      created_by: actor?.id || null,
    });
  }
  const updated = dbHelpers.upsertCampaignReport(projectId, {
    status: payment.outstanding > 0 ? 'published' : 'client_approved',
    published_at: report.published_at || now,
    published_by: actor?.id || null,
    published_by_name: actor?.name || '',
    requires_client_approval: options.requires_client_approval !== false,
    client_approval_status: payment.outstanding > 0 ? 'pending' : 'approved',
    client_approval_at: payment.outstanding <= 0 ? now : null,
    payment_deadline_at: payment.outstanding > 0 ? (report.payment_deadline_at || deadline_at) : null,
    payment_status: payment.outstanding > 0 ? 'pending' : 'paid',
    outstanding_at_publication: payment.outstanding,
    final_invoice_id: finalInvoice?.id || report.final_invoice_id || null,
    final_invoice_amount: finalInvoice?.total || report.final_invoice_amount || payment.outstanding,
    ...(token ? { token_hash: hashReportToken(token), token_hint: token.slice(0, 8) } : {}),
  });
  const base = (options.baseUrl || process.env.PUBLIC_BASE_URL || 'http://localhost:5174').replace(/\/+$/, '');
  const secure_url = token ? `${base}/report/${token}` : (updated.secure_url || null);
  if (secure_url !== updated.secure_url) dbHelpers.upsertCampaignReport(projectId, { secure_url });
  const result = dbHelpers.getCampaignReport(projectId);
  if (payment.outstanding > 0) {
    notifyClient({ project_id: Number(projectId), title: 'Campaign report published', body: 'Your campaign report is ready. Balance is payable within 24 hours.', kind: 'report_published' });
  }
  audit(projectId, 'report_published', actor, {
    report_id: result.id,
    deadline_at: result.payment_deadline_at,
    outstanding: payment.outstanding,
    final_invoice_id: result.final_invoice_id,
    token_regenerated: !!options.regenerate_token,
  });
  return { report: result, token, secure_url };
}

export function approveReportByClient(token, payload = {}) {
  const report = getReportByToken(token);
  if (!report) throw httpError(404, 'Report link not found');
  if (!['published', 'changes_requested'].includes(report.status)) throw httpError(409, 'Report is not awaiting client approval');
  const decision = payload.decision || 'approve';
  if (!['approve', 'request_changes'].includes(decision)) throw httpError(400, 'Invalid decision');
  const now = new Date().toISOString();
  const patched = dbHelpers.upsertCampaignReport(report.project_id, {
    status: decision === 'approve' ? 'client_approved' : 'changes_requested',
    client_approval_status: decision === 'approve' ? 'approved' : 'changes_requested',
    client_approval_at: decision === 'approve' ? now : null,
    client_approval_notes: cleanText(payload.notes, 1000),
    client_approved_by: cleanText(payload.name, 120) || 'Client',
  });
  audit(report.project_id, decision === 'approve' ? 'report_client_approved' : 'report_client_changes_requested', { name: patched.client_approved_by }, { notes: patched.client_approval_notes });
  return patched;
}

export function getReportByToken(token) {
  if (!token) return null;
  const hash = hashReportToken(token);
  return (db.data.campaign_reports || []).find((r) => r.token_hash === hash) || null;
}

export function getPublicReport(token) {
  const report = getReportByToken(token);
  if (!report) return null;
  return buildReportPayload(report, token);
}

export function buildReportPayload(report, token = null) {
  if (!report || ['revoked', 'draft'].includes(report.status)) return null;
  const project = dbHelpers.getProjectById(report.project_id);
  if (!project) return null;
  const approved = getClientVisibleProof(project.id);
  const allowedIds = new Set((report.approved_evidence_ids || approved.map((p) => p.id)).map(Number));
  const publicEvidence = approved.filter((p) => allowedIds.has(Number(p.id))).map((p) => ({
    id: p.id,
    location_name: p.location_name,
    activity_description: p.activity_description,
    photos: p.photos || [],
    videos: p.videos || [],
    attendance_records: p.attendance_records || [],
    sampling_records: p.sampling_records || [],
    checklist: p.checklist || [],
    report_text: p.report_text,
    submitted_at: p.created_at,
    approved_at: p.reviewed_at,
  }));
  const payment = computePaymentSummary(project.id);
  return {
    report: {
      id: report.id,
      title: report.title,
      summary: report.summary,
      status: report.status,
      published_at: report.published_at,
      progress_snapshot: report.progress_snapshot,
      location_summaries: report.location_summaries,
      requires_client_approval: report.requires_client_approval,
      client_approval_status: report.client_approval_status,
      client_approval_at: report.client_approval_at,
      payment_deadline_at: report.payment_deadline_at,
      payment_status: payment.outstanding > 0 ? (payment.overdue ? 'overdue' : 'pending') : 'paid',
      outstanding_balance: payment.outstanding,
      remaining_ms: payment.remaining_ms,
      overdue: payment.overdue,
      final_invoice_id: report.final_invoice_id,
      payment_receipt_id: report.payment_receipt_id,
      pdf_url: token ? `/api/public/reports/${encodeURIComponent(token)}/pdf` : null,
    },
    client: { name: dbHelpers.getCompanyById(project.company_id)?.name || project.brand || '' },
    evidence: publicEvidence,
    payment: {
      outstanding: payment.outstanding,
      received: payment.received,
      quoted: payment.quoted,
      deadline_at: payment.deadline_at,
      remaining_ms: payment.remaining_ms,
      overdue: payment.overdue,
    },
  };
}

let paymentVerifier = null;
export function setPaymentVerifier(fn) { paymentVerifier = fn; }

export async function verifyProviderPayment(payload = {}) {
  if (paymentVerifier) return paymentVerifier(payload);
  const { isPaymentsConfigured, verifyPayment } = await import('./payu.js');
  if (!isPaymentsConfigured()) {
    throw httpError(503, 'External payment verification is unavailable: payment provider credentials are not configured', { external_verification_unavailable: true });
  }
  const result = await verifyPayment({
    txnid: payload.reference || payload.txnid,
    amount: payload.amount,
    hash: payload.hash,
  });
  if (!result || result.status !== 'success') throw httpError(400, 'Payment verification failed', { provider: result });
  return { verified: true, simulated: false, provider: 'payu', provider_response: result };
}

function paymentReceiptExists(projectId, reference) {
  return (db.data.audit_log || []).some((e) => e.action === 'payment_confirmed' && Number(e.project_id) === Number(projectId) && e.detail?.reference === reference);
}

export async function confirmPayment(projectId, payload, actor) {
  assertRole(actor, FINANCE_ROLES, 'Only finance managers can confirm payments');
  const project = assertProjectAccess(actor, projectId);
  const reference = cleanText(payload.reference || payload.transaction_ref, 120);
  if (!reference) throw httpError(400, 'Payment reference is required');
  if (paymentReceiptExists(projectId, reference)) throw httpError(409, 'Payment reference already processed');
  const summary = computePaymentSummary(projectId);
  const amount = payload.amount != null ? roundMoney(payload.amount) : summary.outstanding;
  if (!Number.isFinite(amount) || amount <= 0) throw httpError(400, 'A positive payment amount is required');
  const cappedAmount = Math.min(amount, Math.max(summary.outstanding, amount));
  let verification = { verified: false, simulated: false, provider: 'manual_record', provider_response: null };
  if (payload.verify_with_provider) {
    verification = await verifyProviderPayment({ ...payload, amount: cappedAmount });
    if (verification.simulated) throw httpError(400, 'Simulated provider responses cannot be recorded as real payments');
  }
  const row = dbHelpers.addPayment({
    direction: 'in',
    status: 'paid',
    amount: cappedAmount,
    reference,
    project_id: Number(project.id),
    lead_id: project.lead_id || null,
    order_id: null,
    company_id: project.company_id || null,
    method: cleanText(payload.method, 40) || 'upi',
    payer_name: cleanText(payload.payer_name, 120),
    note: cleanText(payload.note, 300) || 'Campaign balance payment',
    verification_mode: verification.provider,
    verified: !!verification.verified,
    simulated: !!verification.simulated,
    confirmed_by: actor?.id || null,
    confirmed_by_name: actor?.name || '',
    provider_response: verification.provider_response,
  });
  const invoices = dbHelpers.getInvoicesByProject(project.id);
  const report = dbHelpers.getCampaignReport(project.id);
  const invoice = (report?.final_invoice_id && dbHelpers.getInvoiceById(report.final_invoice_id))
    || invoices.find((i) => i.status !== 'paid');
  if (invoice) dbHelpers.updateInvoice(invoice.id, { status: 'paid', paid_at: new Date().toISOString() });
  const receipt = {
    id: `RCPT-${row.id}`,
    payment_id: row.id,
    invoice_id: invoice?.id || null,
    amount: cappedAmount,
    reference,
    issued_at: new Date().toISOString(),
    issued_by: actor?.name || '',
    project_id: Number(project.id),
  };
  if (report) {
    const after = computePaymentSummary(project.id);
    dbHelpers.upsertCampaignReport(project.id, {
      payment_receipt_id: receipt.id,
      payment_status: after.outstanding <= 0 ? 'paid' : 'partial',
      ...(after.outstanding <= 0 ? { client_approval_at: report.client_approval_at || new Date().toISOString(), client_approval_status: report.client_approval_status === 'changes_requested' ? 'changes_requested' : 'approved' } : {}),
    });
  }
  for (const reminder of dbHelpers.getPaymentReminders(project.id)) {
    if (reminder.status === 'pending') dbHelpers.updatePaymentReminder(reminder.id, { status: 'cancelled', reason: 'payment_confirmed' });
  }
  audit(project.id, 'payment_confirmed', actor, { ...receipt, verification_mode: verification.provider, simulated: verification.simulated });
  notifyStaff({ user_id: project.primary_project_manager_id, title: 'Payment confirmed', body: `${project.name} Ã¢â‚¬â€ Ã¢â€šÂ¹${cappedAmount}`, project_id: project.id, kind: 'payment', actor });
  return { payment: row, receipt, summary: computePaymentSummary(project.id) };
}

export function getPaymentRemindersWithStatus(projectId) {
  return dbHelpers.getPaymentReminders(projectId).sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
}

export function processReminders(now = new Date(), options = {}) {
  ensureCollections();
  const reports = (db.data.campaign_reports || []).filter((r) => r.status === 'published' && r.payment_deadline_at);
  const results = [];
  for (const report of reports) {
    const summary = computePaymentSummary(report.project_id);
    if (!summary || summary.outstanding <= 0) continue;
    const deadline = new Date(report.payment_deadline_at).getTime();
    if (!Number.isFinite(deadline)) continue;
    const msLeft = deadline - now.getTime();
    let stage = null;
    if (msLeft <= 0 && msLeft > -PAYMENT_DEADLINE_MS) stage = 'overdue';
    else if (msLeft > 0 && msLeft <= 2 * 60 * 60 * 1000) stage = 'due_soon';
    if (!stage && msLeft < -PAYMENT_DEADLINE_MS) {
      const daysOverdue = Math.floor(-msLeft / PAYMENT_DEADLINE_MS);
      stage = `overdue_day_${daysOverdue}`;
    }
    if (!stage) continue;
    const key = uniqueKey(report.project_id, 'reminder', `${stage}:${report.payment_deadline_at}`);
    if ((db.data.payment_reminders || []).some((r) => r.reminder_key === key)) continue;
    const delivery = options.deliver ? options.deliver(report, stage, summary) : { channel: 'in_app', sent: true, mocked: false };
    const reminder = dbHelpers.addPaymentReminder({
      project_id: Number(report.project_id),
      reminder_key: key,
      stage,
      deadline_at: report.payment_deadline_at,
      amount: summary.outstanding,
      status: delivery.sent ? 'sent' : 'failed',
      channel: delivery.channel || 'in_app',
      mocked: !!delivery.mocked,
      provider_response: delivery.provider_response || null,
      sent_at: delivery.sent ? now.toISOString() : null,
    });
    const project = dbHelpers.getProjectById(report.project_id);
    if (stage === 'overdue' || String(stage).startsWith('overdue_day_')) {
      if (report.payment_status !== 'overdue') dbHelpers.upsertCampaignReport(report.project_id, { payment_status: 'overdue' });
      notifyStaff({
        user_id: project?.primary_project_manager_id,
        title: 'Payment overdue',
        body: `${project?.name || `Project #${report.project_id}`} Ã¢â‚¬â€ Ã¢â€šÂ¹${summary.outstanding} past 24h deadline`,
        project_id: report.project_id,
        kind: 'payment_overdue',
      });
    }
    notifyClient({
      project_id: Number(report.project_id),
      title: stage === 'due_soon' ? 'Payment due within 24 hours' : 'Payment overdue',
      body: `Outstanding balance Ã¢â€šÂ¹${summary.outstanding} for ${project?.name || 'your campaign'}.`,
      kind: 'payment_reminder',
    });
    audit(report.project_id, 'payment_reminder_sent', null, { reminder_id: reminder.id, stage, channel: reminder.channel, mocked: reminder.mocked, amount: summary.outstanding });
    results.push(reminder);
  }
  return results;
}

export function getClosureChecklist(projectId) {
  const project = dbHelpers.getProjectById(projectId);
  if (!project) return null;
  const progress = getExecutionProgress(projectId);
  const approved = getClientVisibleProof(projectId);
  const report = dbHelpers.getCampaignReport(projectId);
  const summary = computePaymentSummary(projectId);
  const items = [
    { key: 'execution_completed', label: 'Campaign execution completed', done: progress.execution_complete, detail: `${progress.executed_locations}/${progress.total_locations} locations executed` },
    { key: 'proof_of_work_approved', label: 'Proof of Work approved', done: approved.length > 0, detail: `${approved.length} approved evidence items` },
    { key: 'client_report_published', label: 'Client report published', done: !!report && ['published', 'client_approved', 'closed'].includes(report.status), detail: report?.published_at ? `Published ${report.published_at}` : 'Not published' },
    { key: 'client_approval_obtained', label: 'Required client approval obtained', done: !report || report.requires_client_approval === false || report.client_approval_status === 'approved' || project.status === 'completed', detail: report?.client_approval_status || 'Pending' },
    { key: 'outstanding_balance_received', label: 'Outstanding balance received', done: summary.outstanding <= 0, detail: `Outstanding Ã¢â€šÂ¹${summary.outstanding}` },
    { key: 'final_invoice_recorded', label: 'Final invoice recorded', done: !!report?.final_invoice_id && !!dbHelpers.getInvoiceById(report.final_invoice_id), detail: report?.final_invoice_id ? `Invoice #${report.final_invoice_id}` : 'Missing' },
    { key: 'payment_receipt_recorded', label: 'Payment receipt recorded', done: !!report?.payment_receipt_id, detail: report?.payment_receipt_id || 'Missing' },
  ];
  return {
    project_id: Number(projectId),
    ready: items.every((i) => i.done),
    completed: project.status === 'completed',
    completed_at: project.actual_end_date || null,
    items,
    audit: getAssignmentHistory(projectId),
  };
}

export function closeProject(projectId, actor) {
  assertRole(actor, MANAGER_ROLES, 'Manager approval required for project closure');
  const project = assertProjectAccess(actor, projectId);
  if (project.status === 'completed') throw httpError(409, 'Project already closed');
  const checklist = getClosureChecklist(projectId);
  if (!checklist.ready) throw httpError(409, 'Closure requirements not met', { checklist });
  const now = new Date().toISOString();
  dbHelpers.updateProject(project.id, { status: 'completed', actual_end_date: now });
  dbHelpers.upsertCampaignReport(project.id, { status: 'closed', closed_at: now });
  audit(project.id, 'project_closed', actor, { checklist: checklist.items.map((i) => ({ key: i.key, done: i.done })) });
  return getClosureChecklist(projectId);
}

export function getTeamRoles() {
  const members = dbHelpers.getTeamMembers() || [];
  const workloads = getStaffWorkloads(null);
  const byId = new Map(workloads.map((w) => [Number(w.id), w]));
  return members.map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    role: m.role,
    is_active: m.is_active !== false,
    designation: m.designation || '',
    department_id: m.department_id || null,
    is_project_manager: PM_ROLES.has(m.role),
    is_operations_executive: OPS_ROLES.has(m.role),
    workload: byId.get(Number(m.id)) || { active: 0, completed: 0, total: 0 },
  }));
}
