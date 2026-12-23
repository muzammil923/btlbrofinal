import { dbHelpers } from '../db.js';
import { geocodeQuery, geocodeVariants, parseGmapsUrl } from './geocode.js';
import { googleGeocode } from './googleGeocode.js';

const RESOLVE_CACHE = new Map();
const RESULT_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const FAILURE_TTL_MS = 24 * 60 * 60 * 1000;

function toNumber(value) {
  if (value == null || value === '' || typeof value === 'boolean') return null;
  const text = String(value).trim();
  if (!text) return null;
  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}

export function coordinatePair(latitude, longitude) {
  const lat = toNumber(latitude);
  const lng = toNumber(longitude);
  if (lat == null || lng == null) return { valid: false, latitude: null, longitude: null, error: 'Coordinates are missing' };
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return { valid: false, latitude: null, longitude: null, error: 'Coordinates are outside valid ranges' };
  if (lat === 0 && lng === 0) return { valid: false, latitude: null, longitude: null, error: 'Placeholder coordinates are not allowed' };
  return { valid: true, latitude: lat, longitude: lng, error: null };
}

export function hasCoordinates(record) {
  return coordinatePair(record?.latitude, record?.longitude).valid;
}

export function parseMapLocation(value) {
  const raw = String(value || '').trim();
  if (!raw) return { valid: false, malformed: false, coords: null, query: '' };
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    return { valid: false, malformed: true, coords: null, query: '' };
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return { valid: false, malformed: true, coords: null, query: '' };
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const googleHost = host === 'google.com' || host.endsWith('.google.com') || host === 'goo.gl' || host.endsWith('.goo.gl');
  if (!googleHost) return { valid: false, malformed: false, unsupported: true, coords: null, query: '' };
  const parsedLink = parseGmapsUrl(raw);
  const pair = coordinatePair(parsedLink.lat, parsedLink.lng);
  if (pair.valid) return { valid: true, malformed: false, coords: { latitude: pair.latitude, longitude: pair.longitude }, query: '' };
  return { valid: true, malformed: false, coords: null, query: String(parsedLink.query || '').trim() };
}

function buildQuery(record, hint = '') {
  if (hint) {
    const tail = [record?.city, record?.state, record?.pincode].filter(Boolean).join(', ');
    return `${hint}${tail ? `, ${tail}` : ''}`.trim();
  }
  return [record?.store_name, record?.address, record?.city, record?.state, record?.pincode, 'India']
    .filter(Boolean)
    .map((part) => String(part).trim())
    .filter(Boolean)
    .join(', ');
}

function cachedGeocode(key, retry) {
  if (retry) return null;
  const hit = RESOLVE_CACHE.get(key);
  if (!hit) return null;
  const ttl = hit.value ? RESULT_TTL_MS : FAILURE_TTL_MS;
  if (Date.now() - hit.at > ttl) {
    RESOLVE_CACHE.delete(key);
    return null;
  }
  return hit.value;
}

async function geocodeAddress(query, options = {}) {
  const key = String(query || '').toLowerCase().trim();
  if (!key) return null;
  const cached = cachedGeocode(key, options.retry);
  if (cached !== null) return cached;

  let hit = null;
  if (!options.skipGoogle) {
    try {
      const googleFn = options.deps?.googleGeocodeFn || googleGeocode;
      const result = await googleFn(query);
      const pair = coordinatePair(result?.lat ?? result?.latitude, result?.lng ?? result?.longitude);
      if (pair.valid) {
        hit = {
          ...pair,
          provider: 'google_maps',
          place_id: result?.place_id || null,
          accuracy: result?.location_type || result?.accuracy || 'geocoded',
        };
      }
    } catch {}
  }

  if (!hit) {
    const nominatimFn = options.deps?.nominatimFn || geocodeQuery;
    for (const variant of geocodeVariants(query)) {
      try {
        const result = await nominatimFn(variant);
        const pair = coordinatePair(result?.lat, result?.lng);
        if (pair.valid) {
          hit = { ...pair, provider: 'nominatim', place_id: null, accuracy: 'address_match' };
          break;
        }
      } catch {}
    }
  }

  RESOLVE_CACHE.set(key, { at: Date.now(), value: hit });
  return hit;
}

function resolved(pair, status, provider, source, metadata = {}) {
  return {
    latitude: pair.latitude,
    longitude: pair.longitude,
    location_status: status,
    location_verified: status !== 'needs_review',
    geocoding_provider: provider,
    geocoding_place_id: metadata.place_id || null,
    geocoding_accuracy: metadata.accuracy || null,
    geocoded_at: metadata.accuracy || metadata.provider !== 'manual' ? new Date().toISOString() : null,
    coordinate_source: source,
    issue: null,
  };
}

function needsReview() {
  return {
    latitude: null,
    longitude: null,
    location_status: 'needs_review',
    location_verified: false,
    geocoding_provider: null,
    geocoding_place_id: null,
    geocoding_accuracy: null,
    geocoded_at: null,
    coordinate_source: null,
    issue: {
      code: 'LOCATION_REQUIRES_COORDINATES',
      field: 'latitude',
      severity: 'warning',
      message: 'Location requires coordinates before route optimization.',
      problem: 'Coordinates are missing or invalid',
      suggested_fix: 'Add valid latitude and longitude to Excel, use a coordinate-bearing Google Maps link, or resolve this location from the Brand Store screen.',
    },
  };
}

export async function resolveBrandStoreLocation(record, options = {}) {
  const explicit = coordinatePair(record?.latitude, record?.longitude);
  if (explicit.valid) return resolved(explicit, 'verified', 'manual', 'excel_or_form');

  const existing = coordinatePair(options.existing?.latitude, options.existing?.longitude);
  if (existing.valid) return resolved(existing, 'verified', 'stored', 'existing_store');

  const link = parseMapLocation(record?.google_maps_url);
  if (link.coords) return resolved(coordinatePair(link.coords.latitude, link.coords.longitude), 'resolved', 'google_maps_url', 'google_maps_link');

  if (options.skipGeocoding) return needsReview();
  const hit = await geocodeAddress(buildQuery(record, link.query), options);
  if (!hit) return needsReview();
  return resolved(hit, 'resolved', hit.provider, 'address_geocoding', hit);
}

export async function backfillBrandStoreLocations(brandId, actor = null, options = {}) {
  const stores = dbHelpers.getBrandStores({ brandId, includeInactive: true });
  const candidates = stores.filter((store) => !hasCoordinates(store));
  const resolvedStores = [];
  const failedStores = [];

  for (const store of candidates) {
    const result = await resolveBrandStoreLocation(store, { existing: store, ...options });
    if (!hasCoordinates(result)) {
      failedStores.push({ id: store.id, store_code: store.store_code, store_name: store.store_name, issue: result.issue });
      continue;
    }
    dbHelpers.applyBrandStoreLocationUpdates([{
      id: store.id,
      ...result,
      location_verified: true,
      updated_by: actor?.id || null,
      updated_by_name: actor?.name || '',
    }], actor);
    resolvedStores.push({ id: store.id, store_code: store.store_code, latitude: result.latitude, longitude: result.longitude, provider: result.geocoding_provider });
  }

  return {
    scanned: candidates.length,
    resolved_count: resolvedStores.length,
    failed_count: failedStores.length,
    resolved: resolvedStores,
    failed: failedStores,
  };
}
