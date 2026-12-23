import express from 'express';
import { dbHelpers } from '../db.js';
import { requireStaff, requireManager } from '../middleware/staffAuth.js';

const router = express.Router();

function isManagerPlus(staff) {
  return ['manager', 'bdm', 'ops_manager', 'super_admin'].includes(staff?.role);
}

function canAccessProject(staff, project) {
  if (!staff || !project) return false;
  if (isManagerPlus(staff)) return true;
  if (project.created_by === staff.id) return true;
  if (project.primary_project_manager_id === staff.id) return true;
  if (Array.isArray(project.project_manager_ids) && project.project_manager_ids.includes(staff.id)) return true;
  return false;
}

// PUT /api/admin/invoices/:id
router.put('/:id', requireManager, (req, res) => {
  try {
    const invoice = dbHelpers.getInvoiceById(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    const project = dbHelpers.getProjectById(invoice.project_id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    const updated = dbHelpers.updateInvoice(req.params.id, req.body || {});
    try { dbHelpers.addProjectActivity({ project_id: project.id, type: 'invoice_updated', message: `Invoice ${updated.invoice_number} updated`, actor_id: req.staff.id }); } catch (e) {}
    res.json({ success: true, invoice: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update invoice', details: error.message });
  }
});

// POST /api/admin/invoices/:id/issue
router.post('/:id/issue', requireManager, (req, res) => {
  try {
    const invoice = dbHelpers.getInvoiceById(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    const project = dbHelpers.getProjectById(invoice.project_id);
    const updated = dbHelpers.updateInvoice(req.params.id, { status: 'issued', issued_at: new Date().toISOString() });
    dbHelpers.updateProject(project.id, { status: 'invoiced' });
    try { dbHelpers.addProjectActivity({ project_id: project.id, type: 'invoice_issued', message: `Invoice ${updated.invoice_number} issued`, actor_id: req.staff.id }); } catch (e) {}
    res.json({ success: true, invoice: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to issue invoice', details: error.message });
  }
});

// DELETE /api/admin/invoices/:id
router.delete('/:id', requireManager, (req, res) => {
  try {
    const invoice = dbHelpers.getInvoiceById(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    const project = dbHelpers.getProjectById(invoice.project_id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    const deleted = dbHelpers.deleteInvoice(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Invoice not found' });
    try { dbHelpers.addProjectActivity({ project_id: project.id, type: 'invoice_deleted', message: `Invoice ${invoice.invoice_number} deleted`, actor_id: req.staff.id }); } catch (e) {}
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete invoice', details: error.message });
  }
});

export default router;
