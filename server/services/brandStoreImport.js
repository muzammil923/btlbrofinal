import XLSX from 'xlsx';
import { dbHelpers } from '../db.js';
import { coordinatePair, parseMapLocation, resolveBrandStoreLocation } from './locationResolver.js';

const HEADER_ALIASES = {
  store_code: ['store_code', 'store code', 'code', 'store_id'],
  store_name: ['store_name', 'store name', 'name'],
  address: ['address', 'store_address', 'store address'],
  city: ['city'],
  state: ['state'],
  pincode: ['pincode', 'pin_code', 'pin code', 'postal_code'],
  google_maps_url: ['google_maps_link', 'google maps link', 'google_maps_url', 'google maps url', 'gmap_link', 'gmap link', 'maps_link', 'google maps url link'],
  latitude: ['latitude', 'lat'],
  longitude: ['longitude', 'lng', 'long'],
  contact_name: ['contact_name', 'contact name'],
  contact_phone: ['contact_phone', 'contact phone', 'phone'],
  email: ['email', 'email_id'],
  status: ['status'],
};

const REQUIRED_COLUMNS = ['store_code', 'store_name', 'address', 'city', 'state', 'pincode', 'status'];
const VALID_STATUSES = new Set(['active', 'inactive', 'temporarily_closed']);
const TEMPLATE_HEADERS = ['store_code', 'store_name', 'address', 'city', 'state', 'pincode', 'google_maps_url', 'latitude', 'longitude', 'contact_name', 'contact_phone', 'email', 'status'];

function normalizeHeader(value) {
  return String(value || '').toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function resolveHeaders(row) {
  const headers = {};
  const columns = Object.keys(row || {});
  for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
    const found = columns.find((column) => aliases.some((alias) => normalizeHeader(alias) === normalizeHeader(column)));
    if (found) headers[field] = found;
  }
  return headers;
}

function normalizeStatus(value) {
  const raw = String(value || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (['active', 'a', 'yes', '1'].includes(raw)) return 'active';
  if (['inactive', 'in_active', 'deactivated', 'closed'].includes(raw)) return 'inactive';
  if (['temporarily_closed', 'temporary_closed', 'temp_closed', 'temporarily closed'].includes(raw)) return 'temporarily_closed';
  return raw;
}

export function parseBrandStoreWorkbook(buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: true });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) return [];
  return XLSX.utils.sheet_to_json(sheet, { defval: '', raw: false }).filter((row) => Object.values(row || {}).some((value) => String(value ?? '').trim()));
}

export function buildBrandStoreTemplate() {
  const worksheet = XLSX.utils.aoa_to_sheet([
    TEMPLATE_HEADERS,
    ['NIKE-001', 'Nike Yelahanka', '123 Main Road', 'Bengaluru', 'Karnataka', '560064', 'https://www.google.com/maps/search/?api=1&query=Nike+Yelahanka+Bengaluru', '', '', 'Rahul', '9876543210', 'rahul@example.com', 'active'],
  ]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Brand Stores');
  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
}

export async function previewBrandStoreImport(buffer, brandId, filename = '', options = {}) {
  const rawRows = parseBrandStoreWorkbook(buffer);
  const headers = rawRows.length ? resolveHeaders(rawRows[0]) : {};
  const missingColumns = REQUIRED_COLUMNS.filter((field) => !headers[field]);
  const issues = [];
  if (!rawRows.length) issues.push({ row: 0, store_code: null, field: 'file', severity: 'error', message: 'Excel file has no data rows', problem: 'Empty file', suggested_fix: 'Upload the brand store master Excel with at least one data row.' });
  for (const column of missingColumns) {
    issues.push({ row: 1, store_code: null, field: column, severity: 'error', message: `Missing required column: ${column}`, problem: 'Missing column', suggested_fix: `Add a ${column} column using the downloaded template.` });
  }

  const seenCodes = new Map();
  const existingCodes = new Map();
  for (const store of dbHelpers.getBrandStores({ brandId, includeInactive: true })) {
    existingCodes.set(dbHelpers.normalizeStoreCode(store.store_code), store);
  }

  const candidates = [];
  rawRows.forEach((row, index) => {
    const rowNumber = index + 2;
    const read = (field) => (headers[field] ? String(row[headers[field]] ?? '').trim() : '');
    const storeCode = dbHelpers.normalizeStoreCode(read('store_code'));
    const storeName = read('store_name');
    const address = read('address');
    const city = read('city');
    const state = read('state');
    const pincode = read('pincode');
    const googleMapsUrl = read('google_maps_url');
    const latitudeText = read('latitude');
    const longitudeText = read('longitude');
    const status = normalizeStatus(read('status'));
    const rowIssues = [];

    if (!storeCode) rowIssues.push({ field: 'store_code', message: 'store_code is required', problem: 'Missing value', suggested_fix: 'Enter a unique store code.' });
    if (storeCode && seenCodes.has(storeCode)) rowIssues.push({ field: 'store_code', message: `Duplicate store_code in Excel: ${storeCode}`, problem: 'Duplicate store code', suggested_fix: 'Use a different store code or remove the duplicate row.' });
    if (storeCode) seenCodes.set(storeCode, rowNumber);
    if (!storeName) rowIssues.push({ field: 'store_name', message: 'store_name is required', problem: 'Missing value', suggested_fix: 'Enter the store name.' });
    if (!address) rowIssues.push({ field: 'address', message: 'address is required', problem: 'Missing value', suggested_fix: 'Enter the full store address.' });
    if (!city) rowIssues.push({ field: 'city', message: 'city is required', problem: 'Missing value', suggested_fix: 'Enter the city.' });
    if (!state) rowIssues.push({ field: 'state', message: 'state is required', problem: 'Missing value', suggested_fix: 'Enter the state.' });
    if (!/^\d{6}$/.test(pincode)) rowIssues.push({ field: 'pincode', message: 'pincode must be 6 digits', problem: 'Invalid PIN code', suggested_fix: 'Enter a valid 6-digit Indian PIN code.' });
    if (!VALID_STATUSES.has(status)) rowIssues.push({ field: 'status', message: `Invalid status: ${read('status') || 'empty'}`, problem: 'Invalid value', suggested_fix: 'Use active, inactive or temporarily_closed.' });
    if ((latitudeText || longitudeText) && !coordinatePair(latitudeText, longitudeText).valid) {
      rowIssues.push({
        field: latitudeText && !longitudeText ? 'longitude' : 'latitude',
        message: 'Latitude and longitude must be valid coordinate pairs',
        problem: 'Invalid coordinates',
        suggested_fix: 'Use latitude between -90 and 90 and longitude between -180 and 180. Leave both blank to resolve the location.',
      });
    }
    const mapLink = parseMapLocation(googleMapsUrl);
    if (googleMapsUrl && !mapLink.valid) {
      rowIssues.push({
        field: 'google_maps_url',
        severity: 'warning',
        message: 'Google Maps link cannot be validated; coordinates will be resolved from the address',
        problem: 'Unusable Maps link',
        suggested_fix: 'Add a coordinate-bearing Google Maps link or valid latitude and longitude.',
      });
    }

    issues.push(...rowIssues.map((issue) => ({ ...issue, severity: issue.severity || 'error', row: rowNumber, store_code: storeCode || null })));
    if (rowIssues.some((issue) => (issue.severity || 'error') === 'error')) return;

    candidates.push({
      row: rowNumber,
      source: {
        brand_id: Number(brandId),
        store_code: storeCode,
        store_name: storeName,
        address,
        city,
        state,
        pincode,
        google_maps_url: googleMapsUrl,
        latitude: latitudeText,
        longitude: longitudeText,
        contact_name: read('contact_name'),
        contact_phone: read('contact_phone'),
        email: read('email'),
        status,
      },
      existing: existingCodes.get(storeCode) || null,
    });
  });

  const rows = [];
  for (const candidate of candidates) {
    const result = await resolveBrandStoreLocation(candidate.source, {
      existing: candidate.existing,
      retry: options.retry === true,
      skipGeocoding: options.skipGeocoding === true,
      deps: options.deps,
    });
    const row = {
      ...candidate.source,
      latitude: result.latitude,
      longitude: result.longitude,
      location_status: result.location_status,
      location_verified: result.location_verified,
      geocoding_provider: result.geocoding_provider,
      geocoding_place_id: result.geocoding_place_id,
      geocoding_accuracy: result.geocoding_accuracy,
      geocoded_at: result.geocoded_at,
      coordinate_source: result.coordinate_source,
    };
    rows.push(row);
    if (result.issue) {
      issues.push({
        ...result.issue,
        row: candidate.row,
        store_code: row.store_code,
      });
    }
  }

  const validCodes = new Set(rows.map((row) => dbHelpers.normalizeStoreCode(row.store_code)));
  const updates = rows.filter((row) => existingCodes.has(dbHelpers.normalizeStoreCode(row.store_code))).length;
  const created = rows.length - updates;
  const deactivated = [...existingCodes.entries()].filter(([code, store]) => !validCodes.has(code) && (store.status || 'active') === 'active').length;
  const coordinateSourceCounts = {};
  for (const row of rows) {
    if (row.coordinate_source) coordinateSourceCounts[row.coordinate_source] = (coordinateSourceCounts[row.coordinate_source] || 0) + 1;
  }
  const readyCount = rows.filter((row) => row.location_status !== 'needs_review').length;
  const needsReviewCount = rows.length - readyCount;

  return {
    filename,
    rows,
    issues,
    summary: {
      total_rows: rawRows.length,
      valid_rows: rows.length,
      ready_rows: readyCount,
      needs_review_rows: needsReviewCount,
      resolved_rows: rows.filter((row) => ['google_maps_link', 'address_geocoding'].includes(row.coordinate_source)).length,
      created_count: created,
      updated_count: updates,
      deactivated_count: deactivated,
      invalid_count: rawRows.length - rows.length,
      coordinate_source_counts: coordinateSourceCounts,
    },
  };
}

export function applyBrandStoreImport(preview, actor = null) {
  const changes = dbHelpers.applyBrandStoreImport(preview.rows[0]?.brand_id, preview.rows, actor);
  const history = dbHelpers.addBrandStoreImport({
    brand_id: preview.rows[0]?.brand_id,
    filename: preview.filename,
    uploaded_by: actor?.id || null,
    uploaded_by_name: actor?.name || '',
    total_rows: preview.summary.total_rows,
    valid_rows: preview.summary.valid_rows,
    created_count: changes.created.length,
    updated_count: changes.updated.length,
    deactivated_count: changes.deactivated.length,
    invalid_count: preview.summary.invalid_count,
    issues: preview.issues,
    status: 'completed',
  });
  return { ...preview.summary, ...changes, history };
}
