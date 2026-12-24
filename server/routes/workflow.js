import express from 'express';
import multer from 'multer';
import db, { dbHelpers } from '../db.js';
import { requireStaff } from '../middleware/staffAuth.js';
import { uploadDir, storage } from './upload.js';
import { buildReportPdf } from '../services/reportPdf.js';
import * as W from '../services/workflow.js';

const router = express.Router();
router.use(requireStaff);

const evidenceUpload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024, files: 12 },
  fileFilter: (req, file, cb) => {
    const ok = /^image\/(png|jpe?g|webp|gif)$/.test(file.mimetype)
      || /^video\/(mp4|webm|quicktime|mpeg)$/.test(file.mimetype)
      || file.mimetype === 'application/pdf';
    if (ok) cb(null, true);
    else cb(new Error('Only images, videos and PDF evidence are allowed'));
  },
});

function handle(fn) {
  return async (req, res) => {
    try {
      const data = await fn(req, res);
      if (data !== undefined) res.json(data);
    } catch (err) {
      const status = err.status || 500;
      if (status >= 500) console.error('[workflow]', err);
      res.status(status).json({ error: err.message || 'Workflow error', ...(err.checklist ? { checklist: err.checklist } : {}), ...(err.external_verification_unavailable ? { external_verification_unavailable: true } : {}) });
    }
  };
}

function setPublicReportHeaders(res) {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.set('X-Robots-Tag', 'noindex, nofollow');
  res.set('Referrer-Policy', 'no-referrer');
}

router.get('/dashboard', handle((req) => W.getDashboardStats(req.staff)));

router.get('/bookings', handle((req) => ({
  bookings: W.listBookings({ search: req.query.search, status: req.query.status, staff: req.staff }),
})));

router.post('/bookings/convert', handle((req) => {
  W.assertRole(req.staff, W.MANAGER_ROLES, 'Manager access required to convert a booking');
  const key = String(req.body?.booking_key || '');
  if (!key.startsWith('LEAD-')) throw W.httpError(400, 'Provide an unconverted LEAD- booking key');
  const project = W.createProjectFromLead(Number(key.slice(5)), req.staff, req.body || {});
  return { success: true, project, booking: W.getBookingDetail(project.id) };
}));

router.get('/bookings/:bookingKey', handle((req) => {
  const project = W.ensureBookingProject(req.params.bookingKey);
  if (!project) throw W.httpError(404, 'Booking not found');
  W.assertProjectAccess(req.staff, project.id);
  return { booking: W.getBookingDetail(project.id) };
}));

router.get('/projects/:projectId', handle((req) => W.assertProjectAccess(req.staff, req.params.projectId) && ({ booking: W.getBookingDetail(req.params.projectId) })));

router.put('/projects/:projectId/locations', handle((req) => ({
  locations: W.upsertLocations(req.params.projectId, req.body?.locations, req.staff),
})));

router.put('/projects/:projectId/locations/:locationId', handle((req) => ({
  location: W.updateLocation(req.params.projectId, req.params.locationId, req.body || {}, req.staff),
})));

router.get('/assignments', handle((req) => ({
  assignments: W.listAssignments({ project_id: req.query.project_id, assignee_id: req.query.assignee_id, status: req.query.status, staff: req.staff }),
})));

router.get('/assignments/workloads', handle((req) => ({
  workloads: W.getStaffWorkloads(req.staff),
  team: W.getTeamRoles(),
})));

router.get('/projects/:projectId/assignments/history', handle((req) => {
  W.assertProjectAccess(req.staff, req.params.projectId);
  return { history: W.getAssignmentHistory(req.params.projectId) };
}));

router.post('/projects/:projectId/assignments/pm', handle((req) => W.assignProjectManager(req.params.projectId, req.body || {}, req.staff)));

router.post('/projects/:projectId/assignments', handle((req) => W.assignOperations(req.params.projectId, req.body || {}, req.staff)));

router.put('/projects/:projectId/assignments/:assignmentId', handle((req) => ({
  assignment: W.updateAssignmentStatus(req.params.projectId, req.params.assignmentId, req.body?.status, req.staff),
})));

router.get('/projects/:projectId/recee', handle((req) => {
  W.assertProjectAccess(req.staff, req.params.projectId);
  return { recee: dbHelpers.getReceeItems(req.params.projectId) };
}));

router.post('/projects/:projectId/recee', handle((req) => ({
  recee: W.createRecee(req.params.projectId, req.body || {}, req.staff),
})));

router.post('/projects/:projectId/recee/:receeId/assign', handle((req) => ({
  recee: W.assignRecee(req.params.projectId, req.params.receeId, req.body || {}, req.staff),
})));

router.post('/projects/:projectId/recee/:receeId/submit', handle((req) => ({
  recee: W.submitRecee(req.params.projectId, req.params.receeId, req.body || {}, req.staff),
})));

router.post('/projects/:projectId/recee/:receeId/review', handle((req) => ({
  recee: W.reviewRecee(req.params.projectId, req.params.receeId, req.body || {}, req.staff),
})));

router.get('/projects/:projectId/execution', handle((req) => {
  W.assertProjectAccess(req.staff, req.params.projectId);
  return { progress: W.getExecutionProgress(req.params.projectId) };
}));

router.post('/projects/:projectId/execution', handle((req) => ({
  update: W.addExecutionUpdate(req.params.projectId, req.body || {}, req.staff),
  progress: W.getExecutionProgress(req.params.projectId),
})));

router.get('/projects/:projectId/proof', handle((req) => {
  W.assertProjectAccess(req.staff, req.params.projectId);
  return { proof: dbHelpers.getProofItems(req.params.projectId) };
}));

router.post('/projects/:projectId/proof', handle((req) => ({
  proof: W.submitProof(req.params.projectId, req.body || {}, req.staff),
})));

router.post('/projects/:projectId/proof/:proofId/review', handle((req) => ({
  proof: W.reviewProof(req.params.projectId, req.params.proofId, req.body || {}, req.staff),
})));

router.post('/evidence/upload', (req, res) => {
  evidenceUpload.array('files', 12)(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message || 'Evidence upload failed' });
    if (!req.files?.length) return res.status(400).json({ error: 'No files provided (field "files")' });
    res.json({ success: true, files: req.files.map((f) => ({ url: `/uploads/${f.filename}`, name: f.originalname, type: f.mimetype, size: f.size })) });
  });
});

router.get('/projects/:projectId/report', handle((req) => {
  W.assertProjectAccess(req.staff, req.params.projectId);
  return { report: dbHelpers.getCampaignReport(req.params.projectId) || null, payment: W.computePaymentSummary(req.params.projectId) };
}));

router.post('/projects/:projectId/report/generate', handle((req) => ({
  report: W.generateReport(req.params.projectId, req.staff),
})));

router.post('/projects/:projectId/report/publish', handle((req) => W.publishReport(req.params.projectId, req.staff, {
  baseUrl: `${req.protocol}://${req.headers.host || 'localhost:8082'}`,
  ...req.body,
})));

router.get('/projects/:projectId/report/pdf', handle((req, res) => {
  W.assertProjectAccess(req.staff, req.params.projectId);
  const report = dbHelpers.getCampaignReport(req.params.projectId);
  if (!report) throw W.httpError(404, 'Report not found');
  const payload = W.buildReportPayload(report) || { report, evidence: [] };
  const pdf = buildReportPdf(payload);
  res.set('Content-Type', 'application/pdf');
  res.set('Content-Disposition', `attachment; filename="campaign-report-${req.params.projectId}.pdf"`);
  res.send(pdf);
}));

router.get('/payments', handle((req) => {
  const bookings = W.listBookings({ staff: req.staff });
  return {
    payments: bookings.map((b) => ({
      booking_key: b.booking_key,
      client_name: b.client_name,
      project_name: b.project?.name || '',
      quoted: b.quoted,
      received: b.received,
      outstanding: b.outstanding,
      deadline_at: b.deadline_at,
      remaining_ms: W.computePaymentSummary(b.id)?.remaining_ms ?? null,
      overdue: b.overdue,
      payment_status: b.payment_status,
    })),
    reminders: (db.data.payment_reminders || []).filter((r) => W.canAccessProject(req.staff, r.project_id)),
  };
}));

router.post('/payments/confirm', handle(async (req) => {
  const projectId = req.body?.project_id;
  if (projectId == null) throw W.httpError(400, 'project_id is required');
  return W.confirmPayment(projectId, req.body || {}, req.staff);
}));

router.post('/payments/process-reminders', handle((req) => {
  W.assertRole(req.staff, W.FINANCE_ROLES, 'Finance manager access required');
  return { processed: W.processReminders(new Date(req.body?.now || Date.now())) };
}));

router.get('/projects/:projectId/closure', handle((req) => W.assertProjectAccess(req.staff, req.params.projectId) && ({ closure: W.getClosureChecklist(req.params.projectId) })));

router.post('/projects/:projectId/close', handle((req) => ({ closure: W.closeProject(req.params.projectId, req.staff) })));

router.get('/team-roles', handle(() => ({ team: W.getTeamRoles() })));

router.get('/audit', handle((req) => {
  const projects = (dbHelpers.getProjects() || []).filter((p) => W.canAccessProject(req.staff, p));
  const allowed = new Set(projects.map((p) => Number(p.id)));
  return { audit: (dbHelpers.getAuditLog() || []).filter((e) => e.project_id != null && allowed.has(Number(e.project_id))) };
}));

export const publicRouter = express.Router();

publicRouter.get('/:token', (req, res) => {
  setPublicReportHeaders(res);
  const payload = W.getPublicReport(req.params.token);
  if (!payload) return res.status(404).json({ error: 'Report link unavailable' });
  res.json(payload);
});

publicRouter.get('/:token/pdf', (req, res) => {
  setPublicReportHeaders(res);
  const payload = W.getPublicReport(req.params.token);
  if (!payload) return res.status(404).json({ error: 'Report link unavailable' });
  const pdf = buildReportPdf(payload);
  res.set('Content-Type', 'application/pdf');
  res.set('Content-Disposition', `attachment; filename="campaign-report-${payload.report.id}.pdf"`);
  res.send(pdf);
});

publicRouter.post('/:token/approval', (req, res) => {
  setPublicReportHeaders(res);
  try {
    const report = W.approveReportByClient(req.params.token, req.body || {});
    res.json({ success: true, report: { status: report.status, client_approval_status: report.client_approval_status, client_approval_at: report.client_approval_at } });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Unable to record approval' });
  }
});

publicRouter.post('/:token/pay', async (req, res) => {
  setPublicReportHeaders(res);
  const report = W.getReportByToken(req.params.token);
  if (!report) return res.status(404).json({ error: 'Report link unavailable' });
  const project = dbHelpers.getProjectById(report.project_id);
  const summary = W.computePaymentSummary(report.project_id);
  if (!summary || summary.outstanding <= 0) return res.status(400).json({ error: 'No outstanding balance' });
  const amount = req.body?.amount != null ? Math.min(Number(req.body.amount), summary.outstanding) : summary.outstanding;
  try {
    const { createCollectRequest } = await import('./upiPayments.js');
    const built = await createCollectRequest({
      amount,
      note: `Campaign balance ${project?.name || report.project_id}`,
      customerName: req.body?.payer_name,
      customerPhone: req.body?.payer_phone,
      customerEmail: req.body?.payer_email,
      trackWithPayu: true,
      callbackBase: process.env.PAYU_CALLBACK_BASE ? String(process.env.PAYU_CALLBACK_BASE).replace(/\/+$/, '') : `${req.protocol}://${req.headers.host || ''}`,
      links: { project_id: report.project_id, lead_id: project?.lead_id || null, company_id: project?.company_id || null },
    });
    if (built.error) return res.status(built.error.status || 503).json({ error: built.error.message, external_verification_unavailable: true });
    if (built.payment?.id) dbHelpers.updatePayment(built.payment.id, { project_id: Number(report.project_id) });
    W.audit(report.project_id, 'payment_request_created', { name: req.body?.payer_name || 'Client' }, { amount, reference: built.payment?.reference });
    return res.json({ success: true, amount, reference: built.payment?.reference, intent_uri: built.intent_uri, payu: built.payu, mode: 'awaiting_provider_confirmation' });
  } catch (err) {
    return res.status(503).json({ error: 'Payment collection is unavailable: provider credentials are not configured', external_verification_unavailable: true, details: err.message });
  }
});

export default router;
