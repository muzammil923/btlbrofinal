import { googleGeocodeConfigured } from './googleConfig.js';

const CACHE = new Map();
const MIN_GAP_MS = 1100;
const REQUEST_TIMEOUT_MS = 12000;
const RESULT_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const ERROR_TTL_MS = 60 * 60 * 1000;

let lastCallAt = 0;

async function politeGap() {
  const wait = lastCallAt + MIN_GAP_MS - Date.now();
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
  lastCallAt = Date.now();
}

function cached(key) {
  const hit = CACHE.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > (hit.error ? ERROR_TTL_MS : RESULT_TTL_MS)) {
    CACHE.delete(key);
    return null;
  }
  return hit;
}

export async function googleGeocodeResult(input) {
  const address = String(input || '').trim();
  if (!address) return { result: null, error: 'input is required' };
  if (!googleGeocodeConfigured()) return { result: null, error: 'GOOGLE_MAPS_API_KEY not set' };

  const key = address.toLowerCase();
  const hit = cached(key);
  if (hit) return hit.value;

  await politeGap();
  const params = new URLSearchParams({
    key: process.env.GOOGLE_MAPS_API_KEY,
    address,
    components: 'country:IN',
  });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?${params}`, { signal: controller.signal });
    const data = await response.json();
    const first = data?.results?.[0];
    if (!response.ok || data?.status !== 'OK' || !first?.geometry?.location) {
      const value = { result: null, error: `Geocode status: ${data?.status || response.status}` };
      CACHE.set(key, { at: Date.now(), error: true, value });
      return value;
    }
    const value = {
      result: {
        lat: Number(first.geometry.location.lat),
        lng: Number(first.geometry.location.lng),
        formatted_address: first.formatted_address || '',
        place_id: first.place_id || null,
        location_type: first.geometry.location_type || '',
      },
      error: null,
    };
    CACHE.set(key, { at: Date.now(), error: false, value });
    return value;
  } catch (error) {
    const value = { result: null, error: `Geocode failed: ${error.message}` };
    CACHE.set(key, { at: Date.now(), error: true, value });
    return value;
  } finally {
    clearTimeout(timeout);
  }
}

export async function googleGeocode(input) {
  const { result } = await googleGeocodeResult(input);
  return result;
}

export { googleGeocodeConfigured };
