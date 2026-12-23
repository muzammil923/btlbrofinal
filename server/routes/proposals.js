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

// PUT /api/admin/proposals/:id
router.put('/:id', requireStaff, (req, res) => {
  try {
    const proposal = dbHelpers.getProposalById(req.params.id);
    if (!proposal) return res.status(404).json({ error: 'Proposal not found' });
    const project = dbHelpers.getProjectById(proposal.project_id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    // recompute totals if line_items provided
    const patch = { ...req.body };
    if (patch.line_items) {
      const subtotal = patch.line_items.reduce((s, li) => s + (Number(li.quantity) || 0) * (Number(li.unit_price) || 0), 0);
      patch.subtotal = subtotal;
      const discount = Number(patch.discount ?? proposal.discount) || 0;
      const tax = Number(patch.tax ?? proposal.tax) || 0;
      patch.total = subtotal - discount + tax;
    }
    const updated = dbHelpers.updateProposal(req.params.id, patch);
    try { dbHelpers.addProjectActivity({ project_id: project.id, type: 'proposal_updated', message: `Proposal v${updated.version} updated`, actor_id: req.staff.id }); } catch (e) {}
    res.json({ success: true, proposal: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update proposal', details: error.message });
  }
});

// POST /api/admin/proposals/:id/approve
router.post('/:id/approve', requireManager, (req, res) => {
  try {
    const proposal = dbHelpers.getProposalById(req.params.id);
    if (!proposal) return res.status(404).json({ error: 'Proposal not found' });
    const project = dbHelpers.getProjectById(proposal.project_id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (proposal.status === 'approved') return res.status(400).json({ error: 'Already approved' });
    const approved = dbHelpers.approveProposal(req.params.id, req.staff.id);
    // move project to approved/active
    dbHelpers.updateProject(project.id, { status: 'approved' });
    try { dbHelpers.addProjectActivity({ project_id: project.id, type: 'proposal_approved', message: `Proposal v${approved.version} approved`, actor_id: req.staff.id }); } catch (e) {}
    res.json({ success: true, proposal: approved });
  } catch (error) {
    res.status(500).json({ error: 'Failed to approve proposal', details: error.message });
  }
});

// DELETE /api/admin/proposals/:id
router.delete('/:id', requireManager, (req, res) => {
  try {
    const proposal = dbHelpers.getProposalById(req.params.id);
    if (!proposal) return res.status(404).json({ error: 'Proposal not found' });
    const project = dbHelpers.getProjectById(proposal.project_id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    const deleted = dbHelpers.deleteProposal(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Proposal not found' });
    try { dbHelpers.addProjectActivity({ project_id: project.id, type: 'proposal_deleted', message: `Proposal v${proposal.version} deleted`, actor_id: req.staff.id }); } catch (e) {}
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete proposal', details: error.message });
  }
});

export default router;
