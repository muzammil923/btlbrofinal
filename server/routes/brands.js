import express from 'express';
import multer from 'multer';
import { dbHelpers } from '../db.js';
import { requireStaff } from '../middleware/staffAuth.js';
import { buildBrandStoreTemplate, previewBrandStoreImport, applyBrandStoreImport } from '../services/brandStoreImport.js';
import { backfillBrandStoreLocations, coordinatePair, hasCoordinates, resolveBrandStoreLocation } from '../services/locationResolver.js';

const router = express.Router();
const BRAND_MANAGE_ROLES = new Set(['manager', 'bdm', 'ops_manager', 'super_admin']);
const BRAND_STATUSES = new Set(['active', 'inactive']);
const STORE_STATUSES = new Set(['active', 'inactive', 'temporarily_closed']);

const importUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const name = String(file.originalname || '').toLowerCase();
    const allowed = /\.(xlsx|xls|csv)$/.test(name);
    if (allowed) cb(null, true);
    else cb(new Error('Upload an Excel (.xlsx/.xls) or CSV file'));
  },
});

function canManage(staff) {
  return !!staff && BRAND_MANAGE_ROLES.has(staff.role);
}

function requireBrandManage(req, res, next) {
  if (!canManage(req.staff)) return res.status(403).json({ error: 'Brand management access required' });
  next();
}

function loadBrand(req, res) {
  const brand = dbHelpers.getBrandById(req.params.brandId);
  if (!brand) {
    res.status(404).json({ error: 'Brand not found' });
    return null;
  }
  return brand;
}

function autoBrandCode(name) {
  const base = String(name || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'BRAND';
  let code = base;
  let suffix = 2;
  while (dbHelpers.getBrandByCode(code)) code = `${base}${suffix++}`;
  return code;
}

function cleanBrandBody(body) {
  return {
    name: String(body.name || '').trim(),
    code: String(body.code || '').trim().toUpperCase(),
    category: String(body.category || '').trim(),
    description: String(body.description || '').trim(),
    contact_name: String(body.contact_name || '').trim(),
    contact_phone: String(body.contact_phone || '').trim(),
    contact_email: String(body.contact_email || '').trim(),
    status: String(body.status || 'active').trim(),
  };
}

function cleanStoreBody(body, brandId) {
  return {
    brand_id: Number(brandId),
    store_code: String(body.store_code || body.code || '').trim().toUpperCase().replace(/\s+/g, ''),
    store_name: String(body.store_name || body.name || '').trim(),
    address: String(body.address || '').trim(),
    city: String(body.city || '').trim(),
    state: String(body.state || '').trim(),
    pincode: String(body.pincode || body.pin_code || '').trim(),
    google_maps_url: String(body.google_maps_url || body.google_maps_link || body.gmap_link || '').trim(),
    latitude: body.latitude === '' || body.latitude == null ? null : body.latitude,
    longitude: body.longitude === '' || body.longitude == null ? null : body.longitude,
    location_status: ['verified', 'resolved', 'needs_review'].includes(body.location_status) ? body.location_status : null,
    geocoding_provider: body.geocoding_provider || null,
    geocoding_place_id: body.geocoding_place_id || null,
    geocoding_accuracy: body.geocoding_accuracy || null,
    geocoded_at: body.geocoded_at || null,
    coordinate_source: body.coordinate_source || null,
    contact_name: String(body.contact_name || '').trim(),
    contact_phone: String(body.contact_phone || '').trim(),
    email: String(body.email || '').trim(),
    status: String(body.status || 'active').trim(),
    location_verified: body.location_verified === true || body.location_verified === 'true',
  };
}

function validateStoreBody(data) {
  if (!data.store_code) return 'store_code is required';
  if (!data.store_name) return 'store_name is required';
  if (!data.address) return 'address is required';
  if (!data.pincode || !/^\d{6}$/.test(data.pincode)) return 'pincode must be 6 digits';
  if (!STORE_STATUSES.has(data.status)) return 'Invalid store status';
  if (data.latitude != null || data.longitude != null) {
    const pair = coordinatePair(data.latitude, data.longitude);
    if (!pair.valid) return pair.error;
  }
  return null;
}

function applyResolvedLocation(data, result, actor) {
  return {
    ...data,
    latitude: result.latitude,
    longitude: result.longitude,
    location_status: result.location_status,
    location_verified: result.location_verified,
    geocoding_provider: result.geocoding_provider,
    geocoding_place_id: result.geocoding_place_id || null,
    geocoding_accuracy: result.geocoding_accuracy || null,
    geocoded_at: result.geocoded_at || null,
    coordinate_source: result.coordinate_source || null,
    updated_by: actor?.id || null,
    updated_by_name: actor?.name || '',
  };
}

async function prepareStoreLocation(data, actor, options = {}) {
  const pair = coordinatePair(data.latitude, data.longitude);
  if (pair.valid) {
    return applyResolvedLocation(data, {
      ...pair,
      location_status: 'verified',
      location_verified: true,
      geocoding_provider: 'manual',
      geocoding_place_id: null,
      geocoding_accuracy: null,
      geocoded_at: null,
      coordinate_source: 'manual',
    }, actor);
  }
  if (!options.resolve && data.latitude == null && data.longitude == null && !options.existing) return data;
  const result = await resolveBrandStoreLocation(data, {
    existing: options.existing,
    retry: options.retry === true,
  });
  if (result.latitude == null || result.longitude == null) {
    return { ...data, location_status: 'needs_review', location_verified: false };
  }
  return applyResolvedLocation(data, result, actor);
}

router.get('/vehicles', requireStaff, (req, res) => {
  try {
    res.json({ vehicles: dbHelpers.getVehicles({ search: req.query.search, status: req.query.status }) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load vehicles', details: error.message });
  }
});

router.post('/vehicles', requireStaff, requireBrandManage, (req, res) => {
  try {
    const body = req.body || {};
    const registration = String(body.registration_number || '').trim();
    if (!registration) return res.status(400).json({ error: 'registration_number is required' });
    const existing = dbHelpers.getVehicles().find((row) => String(row.registration_number || '').trim().toUpperCase() === registration.toUpperCase());
    if (existing) return res.status(409).json({ error: 'Vehicle already exists', vehicle: existing });
    res.json({ success: true, vehicle: dbHelpers.addVehicle(body) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create vehicle', details: error.message });
  }
});

router.put('/vehicles/:id', requireStaff, requireBrandManage, (req, res) => {
  try {
    const vehicle = dbHelpers.updateVehicle(req.params.id, req.body || {});
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
    res.json({ success: true, vehicle });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update vehicle', details: error.message });
  }
});

router.get('/', requireStaff, (req, res) => {
  try {
    const brands = dbHelpers.getBrands({ search: req.query.search, status: req.query.status }).map((brand) => ({
      ...brand,
      active_store_count: dbHelpers.getBrandStores({ brandId: brand.id, status: 'active' }).length,
      total_store_count: dbHelpers.getBrandStores({ brandId: brand.id, includeInactive: true }).length,
    }));
    res.json({ brands });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load brands', details: error.message });
  }
});

router.post('/', requireStaff, requireBrandManage, (req, res) => {
  try {
    const data = cleanBrandBody(req.body || {});
    if (!data.name) return res.status(400).json({ error: 'Brand name is required' });
    if (!BRAND_STATUSES.has(data.status)) return res.status(400).json({ error: 'Invalid brand status' });
    if (!data.code) data.code = autoBrandCode(data.name);
    if (dbHelpers.getBrandByCode(data.code)) return res.status(409).json({ error: 'Brand code already exists' });
    res.json({ success: true, brand: dbHelpers.addBrand(data) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create brand', details: error.message });
  }
});

router.get('/:brandId', requireStaff, (req, res) => {
  try {
    const brand = loadBrand(req, res);
    if (!brand) return;
    res.json({
      brand: {
        ...brand,
        store_count: dbHelpers.getBrandStores({ brandId: brand.id, status: 'active' }).length,
        needs_location_count: dbHelpers.getBrandStores({ brandId: brand.id, status: 'active', location_status: 'needs_review' }).length,
        last_updated_at: dbHelpers.getBrandStores({ brandId: brand.id, includeInactive: true }).reduce((latest, row) => (new Date(row.updated_at) > new Date(latest) ? row.updated_at : latest), brand.updated_at),
      },
      imports: dbHelpers.getBrandStoreImports(brand.id).slice(0, 5),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load brand', details: error.message });
  }
});

router.put('/:brandId', requireStaff, requireBrandManage, (req, res) => {
  try {
    const brand = loadBrand(req, res);
    if (!brand) return;
    const data = cleanBrandBody(req.body || {});
    if (!data.name) return res.status(400).json({ error: 'Brand name is required' });
    if (!BRAND_STATUSES.has(data.status)) return res.status(400).json({ error: 'Invalid brand status' });
    if (!data.code) {
      data.code = brand.code || autoBrandCode(data.name);
    } else {
      const duplicate = dbHelpers.getBrandByCode(data.code);
      if (duplicate && Number(duplicate.id) !== Number(brand.id)) return res.status(409).json({ error: 'Brand code already exists' });
    }
    res.json({ success: true, brand: dbHelpers.updateBrand(brand.id, data) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update brand', details: error.message });
  }
});

router.get('/:brandId/stores', requireStaff, (req, res) => {
  try {
    const brand = loadBrand(req, res);
    if (!brand) return;
    const stores = dbHelpers.getBrandStores({
      brandId: brand.id,
      status: req.query.status,
      search: req.query.search,
      city: req.query.city,
      state: req.query.state,
      pincode: req.query.pincode,
      includeInactive: String(req.query.includeInactive || '') === 'true',
    });
    res.json({ stores });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load brand stores', details: error.message });
  }
});

router.post('/:brandId/stores', requireStaff, requireBrandManage, async (req, res) => {
  try {
    const brand = loadBrand(req, res);
    if (!brand) return;
    const data = cleanStoreBody(req.body || {}, brand.id);
    const error = validateStoreBody(data);
    if (error) return res.status(400).json({ error });
    if (dbHelpers.getBrandStoreByCode(brand.id, data.store_code)) return res.status(409).json({ error: 'store_code already exists for this brand' });
    const prepared = await prepareStoreLocation(data, req.staff, { resolve: String(req.body?.resolve_location || '') === 'true' });
    res.json({ success: true, store: dbHelpers.addBrandStore(prepared, req.staff) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create brand store', details: error.message });
  }
});

router.get('/:brandId/stores/template', requireStaff, (req, res) => {
  try {
    if (!loadBrand(req, res)) return;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="brand-store-template.xlsx"`);
    res.send(buildBrandStoreTemplate());
  } catch (error) {
    res.status(500).json({ error: 'Failed to build template', details: error.message });
  }
});

router.post('/:brandId/stores/import/preview', requireStaff, requireBrandManage, importUpload.single('file'), async (req, res) => {
  try {
    const brand = loadBrand(req, res);
    if (!brand) return;
    if (!req.file) return res.status(400).json({ error: 'Excel file is required' });
    const preview = await previewBrandStoreImport(req.file.buffer, brand.id, req.file.originalname, {
      retry: String(req.body.retry || '') === 'true',
      skipGeocoding: String(req.body.skip_geocoding || '') === 'true',
    });
    res.json({ preview });
  } catch (error) {
    res.status(500).json({ error: 'Failed to preview brand store import', details: error.message });
  }
});

router.post('/:brandId/stores/import', requireStaff, requireBrandManage, importUpload.single('file'), async (req, res) => {
  try {
    const brand = loadBrand(req, res);
    if (!brand) return;
    if (!req.file) return res.status(400).json({ error: 'Excel file is required' });
    if (String(req.body.confirmed || '') !== 'true') return res.status(400).json({ error: 'Import must be confirmed' });
    const preview = await previewBrandStoreImport(req.file.buffer, brand.id, req.file.originalname, {
      retry: String(req.body.retry || '') === 'true',
      skipGeocoding: String(req.body.skip_geocoding || '') === 'true',
    });
    if (preview.issues.some((issue) => issue.severity === 'error')) return res.status(400).json({ error: 'Fix import issues before importing', preview });
    if (preview.summary.needs_review_rows > 0 && String(req.body.acknowledge_needs_review || '') !== 'true') {
      return res.status(400).json({ error: 'Acknowledge rows that need location verification before importing', preview });
    }
    res.json({ success: true, import: applyBrandStoreImport(preview, req.staff) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to import brand stores', details: error.message });
  }
});

router.post('/:brandId/stores/import/resolve', requireStaff, requireBrandManage, importUpload.single('file'), async (req, res) => {
  try {
    const brand = loadBrand(req, res);
    if (!brand) return;
    if (!req.file) return res.status(400).json({ error: 'Excel file is required' });
    const preview = await previewBrandStoreImport(req.file.buffer, brand.id, req.file.originalname, { retry: true });
    res.json({ preview });
  } catch (error) {
    res.status(500).json({ error: 'Failed to resolve import locations', details: error.message });
  }
});

router.get('/:brandId/stores/imports', requireStaff, (req, res) => {
  try {
    const brand = loadBrand(req, res);
    if (!brand) return;
    res.json({ imports: dbHelpers.getBrandStoreImports(brand.id) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load import history', details: error.message });
  }
});

router.post('/:brandId/stores/backfill-locations', requireStaff, requireBrandManage, async (req, res) => {
  try {
    const brand = loadBrand(req, res);
    if (!brand) return;
    const result = await backfillBrandStoreLocations(brand.id, req.staff, {
      retry: String(req.body?.retry || '') === 'true',
      skipGeocoding: String(req.body?.skip_geocoding || '') === 'true',
    });
    res.json({ success: true, backfill: result });
  } catch (error) {
    res.status(500).json({ error: 'Failed to backfill store locations', details: error.message });
  }
});

router.get('/:brandId/stores/:storeId', requireStaff, (req, res) => {
  try {
    const brand = loadBrand(req, res);
    if (!brand) return;
    const store = dbHelpers.getBrandStoreById(req.params.storeId);
    if (!store || Number(store.brand_id) !== Number(brand.id)) return res.status(404).json({ error: 'Brand store not found' });
    res.json({ store, history: dbHelpers.getBrandStoreHistory(store.id) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load brand store', details: error.message });
  }
});

router.put('/:brandId/stores/:storeId', requireStaff, requireBrandManage, async (req, res) => {
  try {
    const brand = loadBrand(req, res);
    if (!brand) return;
    const store = dbHelpers.getBrandStoreById(req.params.storeId);
    if (!store || Number(store.brand_id) !== Number(brand.id)) return res.status(404).json({ error: 'Brand store not found' });
    const data = cleanStoreBody({ ...store, ...(req.body || {}) }, brand.id);
    const error = validateStoreBody(data);
    if (error) return res.status(400).json({ error });
    const duplicate = dbHelpers.getBrandStoreByCode(brand.id, data.store_code);
    if (duplicate && Number(duplicate.id) !== Number(store.id)) return res.status(409).json({ error: 'store_code already exists for this brand' });
    const prepared = await prepareStoreLocation(data, req.staff, {
      existing: store,
      resolve: String(req.body?.resolve_location || '') === 'true',
      retry: String(req.body?.retry || '') === 'true',
    });
    res.json({ success: true, store: dbHelpers.updateBrandStore(store.id, prepared, req.staff) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update brand store', details: error.message });
  }
});

router.post('/:brandId/stores/:storeId/resolve-location', requireStaff, requireBrandManage, async (req, res) => {
  try {
    const brand = loadBrand(req, res);
    if (!brand) return;
    const store = dbHelpers.getBrandStoreById(req.params.storeId);
    if (!store || Number(store.brand_id) !== Number(brand.id)) return res.status(404).json({ error: 'Brand store not found' });
    const result = await resolveBrandStoreLocation(store, {
      existing: store,
      retry: String(req.body?.retry || '') === 'true',
      skipGeocoding: String(req.body?.skip_geocoding || '') === 'true',
    });
    if (!hasCoordinates(result)) return res.status(422).json({ error: 'Location requires coordinates before route optimization.', store, issue: result.issue });
    const updated = dbHelpers.applyBrandStoreLocationUpdates([{
      id: store.id,
      ...result,
      location_verified: true,
      updated_by: req.staff?.id || null,
      updated_by_name: req.staff?.name || '',
    }], req.staff);
    res.json({ success: true, store: dbHelpers.getBrandStoreById(updated[0]), history: dbHelpers.getBrandStoreHistory(store.id) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to resolve brand store location', details: error.message });
  }
});

router.post('/:brandId/stores/:storeId/status', requireStaff, requireBrandManage, (req, res) => {
  try {
    const brand = loadBrand(req, res);
    if (!brand) return;
    const store = dbHelpers.getBrandStoreById(req.params.storeId);
    if (!store || Number(store.brand_id) !== Number(brand.id)) return res.status(404).json({ error: 'Brand store not found' });
    const status = String(req.body?.status || '').trim();
    if (!STORE_STATUSES.has(status)) return res.status(400).json({ error: 'Invalid store status' });
    res.json({ success: true, store: dbHelpers.setBrandStoreStatus(store.id, status, req.staff) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update store status', details: error.message });
  }
});

router.get('/:brandId/stores/:storeId/history', requireStaff, (req, res) => {
  try {
    const brand = loadBrand(req, res);
    if (!brand) return;
    const store = dbHelpers.getBrandStoreById(req.params.storeId);
    if (!store || Number(store.brand_id) !== Number(brand.id)) return res.status(404).json({ error: 'Brand store not found' });
    res.json({ history: dbHelpers.getBrandStoreHistory(store.id) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load store history', details: error.message });
  }
});

export default router;
