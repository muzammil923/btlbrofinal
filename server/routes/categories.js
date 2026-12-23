import express from 'express';
import { dbHelpers } from '../db.js';
import { requireStaff } from '../middleware/staffAuth.js';

const router = express.Router();
const MANAGE_ROLES = new Set(['manager', 'bdm', 'ops_manager', 'super_admin']);
const STATUSES = new Set(['active', 'inactive']);
const TYPES = new Set(['brand', 'vendor']);

function requireCategoryManage(req, res, next) {
  if (!req.staff || !MANAGE_ROLES.has(req.staff.role)) {
    return res.status(403).json({ error: 'Category management access required' });
  }
  next();
}

function cleanBody(body = {}) {
  return {
    name: String(body.name || '').trim(),
    description: String(body.description || '').trim(),
    type: String(body.type || 'brand').trim(),
    status: body.status === undefined ? 'active' : String(body.status).trim(),
  };
}

function validate(data, ignoreId = null) {
  if (!data.name) return 'Category name is required';
  if (data.name.length > 80) return 'Category name must be 80 characters or fewer';
  if (data.description.length > 500) return 'Description must be 500 characters or fewer';
  if (!TYPES.has(data.type)) return 'Invalid category type';
  if (!STATUSES.has(data.status)) return 'Invalid category status';
  const duplicate = dbHelpers.getCategories({ type: data.type }).find((row) => (
    String(row.name || '').toLowerCase() === data.name.toLowerCase() && row.id !== Number(ignoreId)
  ));
  if (duplicate) return 'A category with this name already exists';
  return null;
}

router.get('/', requireStaff, requireCategoryManage, (req, res) => {
  try {
    const type = req.query.type;
    const filters = TYPES.has(type) ? { type } : {};
    res.json({ categories: dbHelpers.getCategories(filters) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load categories', details: error.message });
  }
});

router.post('/', requireStaff, requireCategoryManage, (req, res) => {
  try {
    const data = cleanBody(req.body);
    const error = validate(data);
    if (error) {
      const status = error === 'A category with this name already exists' ? 409 : 400;
      return res.status(status).json({ error });
    }
    const category = dbHelpers.addCategory(data);
    res.json({ success: true, category });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create category', details: error.message });
  }
});

router.put('/:id', requireStaff, requireCategoryManage, (req, res) => {
  try {
    const existing = dbHelpers.getCategoryById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Category not found' });
    const data = cleanBody({ ...existing, ...req.body });
    const error = validate(data, existing.id);
    if (error) {
      const status = error === 'A category with this name already exists' ? 409 : 400;
      return res.status(status).json({ error });
    }
    const category = dbHelpers.updateCategory(existing.id, data);
    res.json({ success: true, category });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update category', details: error.message });
  }
});

router.delete('/:id', requireStaff, requireCategoryManage, (req, res) => {
  try {
    const deleted = dbHelpers.deleteCategory(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Category not found' });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete category', details: error.message });
  }
});

export default router;
