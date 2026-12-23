import express from 'express';
import fs from 'fs';
import path from 'path';
import { dbHelpers, PRINTABLE_CATEGORY_LABELS, PRINTABLE_STATUS_LABELS } from '../db.js';
import { requireStaff, requireManager, PAYOUT_ROLES } from '../middleware/staffAuth.js';
import { pdfUpload, uploadDir } from './upload.js';

const router = express.Router();
const PRINTABLE_CATEGORY_VALUES = new Set(Object.keys(PRINTABLE_CATEGORY_LABELS));
const PRINTABLE_STATUS_VALUES = new Set(Object.keys(PRINTABLE_STATUS_LABELS));

function isManagerPlus(staff) {
  return ['manager', 'bdm', 'ops_manager', 'super_admin'].includes(staff?.role);
}

function canAccessProject(staff, project) {
  if (!staff || !project) return false;
  if (isManagerPlus(staff)) return true;
  if (project.created_by === staff.id) return true;
  if (project.primary_project_manager_id === staff.id) return true;
  if (Array.isArray(project.project_manager_ids) && project.project_manager_ids.includes(staff.id)) return true;
  if (Array.isArray(project.team_member_ids) && project.team_member_ids.includes(staff.id)) return true;
  if (dbHelpers.isProjectTeamMember(project.id, staff.id)) return true;
  return false;
}

function logActivity(projectId, type, message, staff) {
  try { dbHelpers.addProjectActivity({ project_id: projectId, type, message, actor_id: staff?.id || null }); } catch (e) { /* ignore */ }
}

function requirePrintableProject(req, res, next) {
  const project = dbHelpers.getProjectById(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
  req.project = project;
  return next();
}

async function removeUploadedFile(file) {
  if (!file?.path) return;
  try { await fs.promises.unlink(file.path); } catch { /* ignore */ }
}

async function removeStoredFile(fileUrl) {
  const name = path.basename(String(fileUrl || ''));
  if (!name) return;
  try { await fs.promises.unlink(path.join(uploadDir, name)); } catch { /* ignore */ }
}

function rejectPrintableUpload(res, status, message, file) {
  return removeUploadedFile(file).then(() => res.status(status).json({ error: message }));
}

function printableVendorName(vendor) {
  return vendor?.business_name || vendor?.name || `Vendor #${vendor?.id || ''}`.trim();
}

// GET /api/admin/projects
router.get('/', requireStaff, (req, res) => {
  try {
    const { status, company_id, manager_id, search } = req.query || {};
    let projects = dbHelpers.getProjects();
    if (!isManagerPlus(req.staff)) {
      projects = projects.filter((p) => canAccessProject(req.staff, p));
    }
    if (status) projects = projects.filter((p) => p.status === status);
    if (company_id) projects = projects.filter((p) => Number(p.company_id) === Number(company_id));
    if (manager_id) projects = projects.filter((p) => p.primary_project_manager_id === Number(manager_id) || (p.project_manager_ids || []).includes(Number(manager_id)));
    if (search) {
      const q = String(search).toLowerCase();
      projects = projects.filter((p) => [p.project_number, p.name, p.brand, p.status].some((v) => String(v || '').toLowerCase().includes(q)));
    }
    res.json({ projects });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load projects', details: error.message });
  }
});

// GET /api/admin/projects/:id
router.get('/:id', requireStaff, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized for this project' });
    res.json({ project });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load project', details: error.message });
  }
});

// POST /api/admin/projects
router.post('/', requireStaff, (req, res) => {
  try {
    const { brand, brand_id, category, category_id, name, company_id, lead_id, other_cities, cities, ...rest } = req.body || {};
    if (!name || !name.trim()) return res.status(400).json({ error: 'Project name is required' });
    let selectedBrand = null;
    if (brand_id != null && brand_id !== '') {
      selectedBrand = dbHelpers.getBrandById(brand_id);
      if (!selectedBrand) return res.status(400).json({ error: 'Selected brand not found' });
    }
    let selectedCategory = null;
    if (category_id != null && category_id !== '') {
      selectedCategory = dbHelpers.getCategoryById(category_id);
      if (!selectedCategory) return res.status(400).json({ error: 'Selected category not found' });
    }
    const project = dbHelpers.addProject({
      ...rest,
      brand_id: selectedBrand?.id ?? null,
      brand: selectedBrand?.name || (brand || '').trim(),
      category_id: selectedCategory?.id ?? null,
      category: selectedCategory?.name || (category || '').trim(),
      name: name.trim(),
      company_id: company_id != null ? Number(company_id) : null,
      lead_id: lead_id != null ? Number(lead_id) : null,
      created_by: req.staff.id,
    });
    logActivity(project.id, 'created', `Project created: ${project.name}`, req.staff);
    res.json({ success: true, project });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create project', details: error.message });
  }
});

// PUT /api/admin/projects/:id
router.put('/:id', requireStaff, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    const updates = { ...(req.body || {}) };
    if (updates.brand_id != null && updates.brand_id !== '') {
      const selectedBrand = dbHelpers.getBrandById(updates.brand_id);
      if (!selectedBrand) return res.status(400).json({ error: 'Selected brand not found' });
      updates.brand = selectedBrand.name;
    }
    if (updates.category_id != null && updates.category_id !== '') {
      const selectedCategory = dbHelpers.getCategoryById(updates.category_id);
      if (!selectedCategory) return res.status(400).json({ error: 'Selected category not found' });
      updates.category = selectedCategory.name;
    } else if (updates.category_id === '' || updates.category_id === null) {
      updates.category = '';
    }
    const updated = dbHelpers.updateProject(req.params.id, updates);
    logActivity(project.id, 'updated', 'Project updated', req.staff);
    res.json({ success: true, project: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update project', details: error.message });
  }
});

// DELETE
router.delete('/:id', requireManager, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    dbHelpers.deleteProject(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete project', details: error.message });
  }
});

// Status
router.put('/:id/status', requireStaff, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    const { status } = req.body || {};
    const allowed = ['draft','proposal','pending_approval','approved','active','in_progress','closure','completed','invoiced','paid','cancelled'];
    if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const updated = dbHelpers.updateProject(req.params.id, { status, actual_end_date: ['completed','paid','cancelled'].includes(status) ? (project.actual_end_date || new Date().toISOString()) : project.actual_end_date });
    logActivity(project.id, 'status_changed', `Status changed to ${status}`, req.staff);
    res.json({ success: true, project: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status', details: error.message });
  }
});

// Managers
router.put('/:id/managers', requireManager, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    const { primary_project_manager_id, project_manager_ids } = req.body || {};
    const updated = dbHelpers.updateProject(req.params.id, {
      primary_project_manager_id: primary_project_manager_id != null ? Number(primary_project_manager_id) : null,
      project_manager_ids: Array.isArray(project_manager_ids) ? project_manager_ids.map(Number) : project.project_manager_ids,
    });
    logActivity(project.id, 'managers_changed', 'Project managers updated', req.staff);
    res.json({ success: true, project: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update managers', details: error.message });
  }
});

router.get('/:id/team', requireStaff, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    res.json({ team: dbHelpers.getProjectTeam(project.id) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load project team', details: error.message });
  }
});

router.put('/:id/team', requireManager, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    const rawIds = Array.isArray(req.body?.member_ids) ? req.body.member_ids : [];
    const memberIds = [...new Set(rawIds.map(Number).filter((id) => {
      const member = dbHelpers.getUserById(id);
      return member && member.is_team && member.is_active !== false;
    }))];
    const team = dbHelpers.setProjectTeam(project.id, memberIds, req.staff);
    logActivity(project.id, 'team_changed', `Project team updated (${memberIds.length} members)`, req.staff);
    res.json({ success: true, team });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update project team', details: error.message });
  }
});

// Printables
router.get('/:id/printables', requireStaff, requirePrintableProject, (req, res) => {
  try {
    res.json({ printables: dbHelpers.getPrintables(req.project.id) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load printables', details: error.message });
  }
});

router.post('/:id/printables', requireStaff, requirePrintableProject, (req, res) => {
  pdfUpload.single('image')(req, res, async (uploadError) => {
    if (uploadError) return res.status(400).json({ error: uploadError.message || 'PDF upload failed' });
    const body = req.body || {};
    try {
      if (!req.file) return res.status(400).json({ error: 'Select a PDF to upload' });
      const category = String(body.category || '').trim().toLowerCase();
      if (!PRINTABLE_CATEGORY_VALUES.has(category)) return rejectPrintableUpload(res, 400, 'Please select a valid PDF category.', req.file);
      const vendorId = Number(body.vendor_id);
      const vendor = dbHelpers.getVendorById(vendorId);
      if (!vendor || vendor.is_active === false) return rejectPrintableUpload(res, 400, 'Selected vendor is no longer available.', req.file);
      if (req.file.mimetype !== 'application/pdf' || !/\.pdf$/i.test(req.file.originalname || '')) {
        return rejectPrintableUpload(res, 400, 'Only PDF files are allowed.', req.file);
      }
      const vendorName = printableVendorName(vendor);
      const categoryLabel = PRINTABLE_CATEGORY_LABELS[category];
      const printable = await dbHelpers.createPrintableWithStep(req.project.id, {
        file_url: `/uploads/${req.file.filename}`,
        file_name: req.file.originalname,
        file_mime_type: req.file.mimetype,
        file_size: req.file.size,
        category,
        vendor_id: vendor.id,
        vendor_name: vendorName,
        status: 'assigned',
        notes: String(body.notes || '').trim().slice(0, 2000),
        created_by: req.staff.id,
        created_by_name: req.staff.name || req.staff.email || '',
      }, {
        name: `Printable — ${req.file.originalname}`,
        description: `Category: ${categoryLabel} · Vendor: ${vendorName}`,
        vendor_id: vendor.id,
        status: 'pending',
      });
      logActivity(req.project.id, 'printable_created', `Printable uploaded: ${printable.printable.file_name} · ${categoryLabel} · ${vendorName}`, req.staff);
      res.json({ success: true, printable: printable.printable, step: printable.step });
    } catch (error) {
      await removeUploadedFile(req.file);
      res.status(500).json({ error: 'Printable was not created. Please try again.', details: error.message });
    }
  });
});

router.put('/:id/printables/:printableId', requireStaff, requirePrintableProject, (req, res) => {
  pdfUpload.single('image')(req, res, async (uploadError) => {
    if (uploadError) return res.status(400).json({ error: uploadError.message || 'PDF upload failed' });
    const body = req.body || {};
    try {
      const existing = dbHelpers.getPrintableById(req.project.id, req.params.printableId);
      if (!existing) return rejectPrintableUpload(res, 404, 'Printable not found.', req.file);
      const updates = {};
      if (body.category !== undefined) {
        const category = String(body.category || '').trim().toLowerCase();
        if (!PRINTABLE_CATEGORY_VALUES.has(category)) return rejectPrintableUpload(res, 400, 'Please select a valid PDF category.', req.file);
        updates.category = category;
      }
      if (body.vendor_id !== undefined) {
        const vendorId = Number(body.vendor_id);
        const vendor = dbHelpers.getVendorById(vendorId);
        if (!vendor || vendor.is_active === false) return rejectPrintableUpload(res, 400, 'Selected vendor is no longer available.', req.file);
        updates.vendor_id = vendor.id;
        updates.vendor_name = printableVendorName(vendor);
      }
      if (body.status !== undefined) {
        const status = String(body.status || '').trim().toLowerCase();
        if (!PRINTABLE_STATUS_VALUES.has(status)) return rejectPrintableUpload(res, 400, 'Please select a valid printable status.', req.file);
        updates.status = status;
      }
      if (body.notes !== undefined) updates.notes = String(body.notes || '').trim().slice(0, 2000);
      if (req.file) {
        if (req.file.mimetype !== 'application/pdf' || !/\.pdf$/i.test(req.file.originalname || '')) {
          return rejectPrintableUpload(res, 400, 'Only PDF files are allowed.', req.file);
        }
        updates.file_url = `/uploads/${req.file.filename}`;
        updates.file_name = req.file.originalname;
        updates.file_mime_type = req.file.mimetype;
        updates.file_size = req.file.size;
      }
      if (!Object.keys(updates).length) return rejectPrintableUpload(res, 400, 'No printable changes were provided.', req.file);
      const result = await dbHelpers.updatePrintable(req.project.id, existing.id, updates);
      if (updates.file_url && existing.file_url && existing.file_url !== updates.file_url) {
        await removeStoredFile(existing.file_url);
      }
      const changes = [];
      if (updates.category) changes.push(`category: ${PRINTABLE_CATEGORY_LABELS[updates.category]}`);
      if (updates.vendor_name) changes.push(`vendor: ${updates.vendor_name}`);
      if (updates.status) changes.push(`status: ${PRINTABLE_STATUS_LABELS[updates.status]}`);
      if (updates.file_url) changes.push('PDF replaced');
      if (updates.notes !== undefined) changes.push('notes updated');
      logActivity(req.project.id, 'printable_updated', `Printable updated: ${result.printable.file_name}${changes.length ? ` (${changes.join(', ')})` : ''}`, req.staff);
      res.json({ success: true, printable: result.printable, step: result.step });
    } catch (error) {
      await removeUploadedFile(req.file);
      res.status(500).json({ error: 'Printable was not updated. Please try again.', details: error.message });
    }
  });
});

router.delete('/:id/printables/:printableId', requireStaff, requirePrintableProject, async (req, res) => {
  try {
    const existing = dbHelpers.getPrintableById(req.project.id, req.params.printableId);
    if (!existing) return res.status(404).json({ error: 'Printable not found' });
    const removed = await dbHelpers.deletePrintable(req.project.id, existing.id);
    if (!removed) return res.status(404).json({ error: 'Printable not found' });
    await removeStoredFile(removed.file_url);
    logActivity(req.project.id, 'printable_deleted', `Printable deleted: ${removed.file_name}`, req.staff);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Printable was not deleted. Please try again.', details: error.message });
  }
});

// Steps
router.get('/:id/steps', requireStaff, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    res.json({ steps: dbHelpers.getStepsByProject(req.params.id) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load steps', details: error.message });
  }
});

router.post('/:id/steps', requireStaff, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    const { name } = req.body || {};
    if (!name || !name.trim()) return res.status(400).json({ error: 'Step name is required' });
    const step = dbHelpers.addStep({ ...req.body, project_id: Number(req.params.id), name: name.trim() });
    logActivity(project.id, 'step_created', `Step added: ${step.name}`, req.staff);
    res.json({ success: true, step });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create step', details: error.message });
  }
});

router.put('/:id/steps/reorder', requireStaff, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    const { ordered_ids } = req.body || {};
    if (!Array.isArray(ordered_ids)) return res.status(400).json({ error: 'ordered_ids array required' });
    const steps = dbHelpers.reorderSteps(req.params.id, ordered_ids);
    logActivity(project.id, 'steps_reordered', 'Process steps reordered', req.staff);
    res.json({ success: true, steps });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reorder steps', details: error.message });
  }
});

router.put('/:id/steps/:stepId', requireStaff, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    const step = dbHelpers.getStepById(req.params.stepId);
    if (!step || Number(step.project_id) !== Number(req.params.id)) return res.status(404).json({ error: 'Step not found' });
    const updated = dbHelpers.updateStep(req.params.stepId, req.body || {});
    logActivity(project.id, 'step_updated', `Step updated: ${updated.name} (${updated.status})`, req.staff);
    res.json({ success: true, step: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update step', details: error.message });
  }
});

router.delete('/:id/steps/:stepId', requireStaff, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    const step = dbHelpers.getStepById(req.params.stepId);
    if (!step || Number(step.project_id) !== Number(req.params.id)) return res.status(404).json({ error: 'Step not found' });
    if (step.printable_id != null) return res.status(400).json({ error: 'Printable process steps are managed from Printables' });
    dbHelpers.deleteStep(req.params.stepId);
    logActivity(project.id, 'step_deleted', 'Step removed', req.staff);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete step', details: error.message });
  }
});

// Proposals
router.get('/:id/proposals', requireStaff, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    res.json({ proposals: dbHelpers.getProposalsByProject(req.params.id) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load proposals', details: error.message });
  }
});

router.post('/:id/proposals', requireStaff, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    const { line_items = [] } = req.body || {};
    const subtotal = line_items.reduce((s, li) => s + (Number(li.quantity) || 0) * (Number(li.unit_price) || 0), 0);
    const discount = Number(req.body.discount) || 0;
    const taxRate = Number(req.body.tax_rate) || 0;
    const tax = req.body.tax != null ? (Number(req.body.tax) || 0) : (subtotal - discount) * taxRate / 100;
    const total = subtotal - discount + tax;
    const proposal = dbHelpers.addProposal({
      project_id: Number(req.params.id),
      line_items,
      subtotal,
      discount,
      tax,
      tax_rate: taxRate,
      total,
      terms: req.body.terms,
      notes: req.body.notes,
      valid_until: req.body.valid_until,
      status: req.body.status || 'draft',
      created_by: req.staff.id,
    });
    logActivity(project.id, 'proposal_created', `Proposal v${proposal.version} created`, req.staff);
    res.json({ success: true, proposal });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create proposal', details: error.message });
  }
});

// Invoices
router.get('/:id/invoices', requireStaff, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    res.json({ invoices: dbHelpers.getInvoicesByProject(req.params.id) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load invoices', details: error.message });
  }
});

router.post('/:id/invoices', requireManager, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    const { amount = 0, tax = 0, discount = 0, total, line_items } = req.body || {};
    const computedTotal = total != null ? Number(total) : (Number(amount) || 0) - (Number(discount) || 0) + (Number(tax) || 0);
    const invoice = dbHelpers.addInvoice({
      project_id: Number(req.params.id),
      company_id: project.company_id,
      proposal_id: req.body.proposal_id,
      amount: Number(amount) || 0,
      tax: Number(tax) || 0,
      discount: Number(discount) || 0,
      total: computedTotal,
      status: req.body.status || 'draft',
      due_date: req.body.due_date,
      notes: req.body.notes,
      currency: req.body.currency,
      invoice_date: req.body.invoice_date,
      client_name: req.body.client_name,
      client_email: req.body.client_email,
      client_address: req.body.client_address,
      line_items: Array.isArray(line_items) ? line_items : [],
      tax_rate: req.body.tax_rate,
      terms: req.body.terms,
      created_by: req.staff.id,
    });
    logActivity(project.id, 'invoice_created', `Invoice ${invoice.invoice_number} created`, req.staff);
    res.json({ success: true, invoice });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create invoice', details: error.message });
  }
});

// Activity
router.get('/:id/activity', requireStaff, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    res.json({ activity: dbHelpers.getProjectActivity(req.params.id) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load activity', details: error.message });
  }
});

router.post('/:id/activity', requireStaff, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    const { message, type } = req.body || {};
    if (!message || !message.trim()) return res.status(400).json({ error: 'Message required' });
    const act = dbHelpers.addProjectActivity({ project_id: Number(req.params.id), type: type || 'note', message: message.trim(), actor_id: req.staff.id });
    res.json({ success: true, activity: act });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add activity', details: error.message });
  }
});

// Financials
router.get('/:id/financials', requireStaff, (req, res) => {
  try {
    const project = dbHelpers.getProjectById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (!canAccessProject(req.staff, project)) return res.status(403).json({ error: 'Not authorized' });
    res.json({ financials: dbHelpers.getProjectFinancials(req.params.id) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load financials', details: error.message });
  }
});

// Create project from a lead (prefill)
router.post('/from-lead/:leadId', requireStaff, (req, res) => {
  try {
    const lead = dbHelpers.getLeadById(req.params.leadId);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    const company = lead.company_id ? dbHelpers.getCompanyById ? dbHelpers.getCompanyById(lead.company_id) : null : null;
    const project = dbHelpers.addProject({
      brand: lead.businessName || lead.business_name || company?.name || '',
      name: req.body?.name || lead.campaignTitle || lead.businessName || 'Project',
      description: req.body?.description || lead.notes || '',
      company_id: lead.company_id || company?.id || null,
      lead_id: lead.id,
      project_value: req.body?.project_value || 0,
      created_by: req.staff.id,
      ...req.body,
    });
    logActivity(project.id, 'created_from_lead', `Project created from lead #${lead.id}`, req.staff);
    res.json({ success: true, project });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create project from lead', details: error.message });
  }
});

export default router;
