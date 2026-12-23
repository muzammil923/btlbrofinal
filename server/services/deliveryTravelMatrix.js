const EARTH_RADIUS_M = 6371000;
const ROAD_FACTOR = 1.3;
const SPEED_MPS = 30 / 3.6;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const cache = new Map();

function toNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function rounded(value) {
  return Math.round(toNumber(value) * 100000) / 100000;
}

function haversine(a, b) {
  const lat1 = toNumber(a.latitude) * Math.PI / 180;
  const lat2 = toNumber(b.latitude) * Math.PI / 180;
  const dLat = (toNumber(b.latitude) - toNumber(a.latitude)) * Math.PI / 180;
  const dLng = (toNumber(b.longitude) - toNumber(a.longitude)) * Math.PI / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

function haversineCell(a, b) {
  const distance_m = haversine(a, b) * ROAD_FACTOR;
  return { distance_m: Math.round(distance_m), duration_s: Math.round(distance_m / SPEED_MPS) };
}

function baseMatrix(points) {
  return points.map((a) => points.map((b) => haversineCell(a, b)));
}

function cacheKey(a, b) {
  return `${rounded(a.latitude)},${rounded(a.longitude)}|${rounded(b.latitude)},${rounded(b.longitude)}`;
}

function getCached(a, b) {
  const hit = cache.get(cacheKey(a, b));
  if (!hit) return null;
  if (Date.now() - hit.at > CACHE_TTL_MS) {
    cache.delete(cacheKey(a, b));
    return null;
  }
  return hit.value;
}

function setCached(a, b, value) {
  cache.set(cacheKey(a, b), { at: Date.now(), value });
}

async function googleCell(apiKey, origins, destinations) {
  const url = new URL('https://maps.googleapis.com/maps/api/distancematrix/json');
  url.searchParams.set('origins', origins.map((p) => `${rounded(p.latitude)},${rounded(p.longitude)}`).join('|'));
  url.searchParams.set('destinations', destinations.map((p) => `${rounded(p.latitude)},${rounded(p.longitude)}`).join('|'));
  url.searchParams.set('mode', 'driving');
  url.searchParams.set('region', 'in');
  url.searchParams.set('units', 'metric');
  url.searchParams.set('key', apiKey);
  const response = await fetch(url.toString(), { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`Distance Matrix HTTP ${response.status}`);
  const data = await response.json();
  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') throw new Error(`Distance Matrix ${data.status || 'invalid response'}`);
  return data.rows || [];
}

export async function buildTravelMatrix(points, options = {}) {
  const list = Array.isArray(points) ? points : [];
  const warnings = [];
  const result = baseMatrix(list);
  const preferences = options.preferences || {};
  const apiKey = typeof process.env.GOOGLE_MAPS_API_KEY === 'string' ? process.env.GOOGLE_MAPS_API_KEY.trim() : '';
  const useGoogle = apiKey.length > 0 && preferences.provider !== 'haversine';
  const meta = {
    point_count: list.length,
    provider_requested: preferences.provider || 'auto',
    chunks: 0,
    cache_hits: 0,
    google_cells: 0,
  };

  if (!useGoogle) {
    warnings.push(apiKey ? 'Haversine provider requested; using road-factor distance and 30 km/h estimate.' : 'Google Maps key unavailable; using road-factor distance and 30 km/h estimate.');
    return { matrix: result, provider: 'haversine_estimate', warnings, meta };
  }

  let googleCells = 0;
  let failed = false;
  try {
    for (let originStart = 0; originStart < list.length; originStart += 10) {
      const origins = list.slice(originStart, originStart + 10);
      for (let destStart = 0; destStart < list.length; destStart += 10) {
        const destinations = list.slice(destStart, destStart + 10);
        meta.chunks++;
        let rows = null;
        const uncached = [];
        for (let i = 0; i < origins.length; i++) {
          for (let j = 0; j < destinations.length; j++) {
            const hit = getCached(origins[i], destinations[j]);
            if (hit) {
              result[originStart + i][destStart + j] = hit;
              meta.cache_hits++;
            } else {
              uncached.push([i, j]);
            }
          }
        }
        if (!uncached.length) continue;
        try {
          rows = await googleCell(apiKey, origins, destinations);
        } catch (error) {
          failed = true;
          warnings.push(`Google Distance Matrix failed: ${error.message}. Falling back to haversine estimates.`);
          continue;
        }
        for (const [i, j] of uncached) {
          const element = rows[i]?.elements?.[j];
          if (element?.status === 'OK' && element.distance?.value != null && element.duration?.value != null) {
            const cell = { distance_m: Number(element.distance.value), duration_s: Number(element.duration.value) };
            result[originStart + i][destStart + j] = cell;
            setCached(origins[i], destinations[j], cell);
            googleCells++;
          } else {
            warnings.push('Google Distance Matrix omitted one or more cells; using haversine estimates.');
          }
        }
      }
    }
  } catch (error) {
    failed = true;
    warnings.push(`Google Distance Matrix failed: ${error.message}. Falling back to haversine estimates.`);
  }

  meta.google_cells = googleCells;
  if (!googleCells) {
    warnings.push('Google Distance Matrix returned no usable cells; using haversine estimates.');
    return { matrix: result, provider: 'haversine_estimate', warnings, meta };
  }
  if (failed || googleCells < list.length * list.length) {
    warnings.push('Travel matrix combined Google data with haversine estimates for unavailable cells.');
    return { matrix: result, provider: 'haversine_estimate', warnings, meta };
  }
  return { matrix: result, provider: 'google_distance_matrix', warnings, meta };
}

export default buildTravelMatrix;
