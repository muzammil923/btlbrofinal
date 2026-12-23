// Public CMS routes — no auth. The frontend consumes these.
//   GET /api/content         → full content map
//   GET /api/content/:key    → one content block
//   GET /api/products        → active products list

import express from 'express';
import { dbHelpers } from '../db.js';

const router = express.Router();

router.get('/content', (req, res) => {
  try {
    res.json({ content: dbHelpers.getSiteContent() });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load content', details: error.message });
  }
});

router.get('/content/:key', (req, res) => {
  try {
    res.json({ block: dbHelpers.getContentBlock(req.params.key) || {} });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load block', details: error.message });
  }
});

router.get('/products', (req, res) => {
  try {
    const products = dbHelpers.getProducts().filter((p) => p.is_active !== false);
    res.json({ products });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load products', details: error.message });
  }
});

// Public read-only location/catchment data for the marketing tool & checkout.
router.get('/locations/files', (req, res) => {
  try {
    const files = (dbHelpers.getFiles() || []).map((f) => ({
      id: f.id,
      file_name: f.file_name,
      file_type: f.file_type,
      mime_type: f.mime_type,
      records_count: f.records_count,
      updated_at: f.updated_at,
    }));
    res.json({ files });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get files', details: error.message });
  }
});

router.get('/locations/data/:fileDbId', (req, res) => {
  try {
    const { fileDbId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const file = dbHelpers.getFileById(parseInt(fileDbId));
    if (!file) return res.status(404).json({ error: 'File not found' });
    const result = dbHelpers.getFileRecords(parseInt(fileDbId), parseInt(page), parseInt(limit), '');
    const parsedRecords = result.records
      .map((r) => ({ id: r.id, row: r.row_index, ...(r.data || {}) }))
      .filter((r) => r.is_active !== false && String(r.name || '').trim());
    res.json({ file: { id: file.id, file_name: file.file_name, file_type: file.file_type }, records: parsedRecords, pagination: result.pagination });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get records', details: error.message });
  }
});

export default router;
