// Google Nearby → catchment tab auto-surface
//
// When the Marketing Tool calls /api/places/nearby, real Google places are
// returned. Places not yet inhouse are persisted as CRM records immediately;
// the optional Google Sheet backfill remains a separate concern.

import { dbHelpers } from '../db.js';
import { queueGoogleSurface, flushGoogleSoon } from './sheetBackfill.js';

// Reverse of frontend getTypeFromGoogleTypes — map google types to our type key
export function getTypeFromGoogleTypes(types) {
  const t = (types || []).join(' ').toLowerCase();
  if (t.includes('apartment')) return 'apartments';
  if (t.includes('cafe') || t.includes('coffee')) return 'cafes';
  if (t.includes('restaurant')) return 'cafes';
  if (t.includes('supermarket') || t.includes('grocery') || t.includes('convenience')) return 'supermarkets';
  if (t.includes('shopping_mall') || t.includes('department_store')) return 'malls';
  if (t.includes('school')) return 'schools';
  if (t.includes('university')) return 'colleges';
  if (t.includes('movie_theater') || t.includes('cinema')) return 'cinema';
  if (t.includes('park')) return 'parks';
  if (t.includes('office') || t.includes('corporate')) return 'corporates';
  if (t.includes('hospital') || t.includes('clinic')) return 'hospitals';
  if (t.includes('convention') || t.includes('banquet') || t.includes('event_venue')) return 'convention_centers';
  return 'others';
}

// Keywords to match a google type against known catchment tab names
const TYPE_KEYWORDS = {
  apartments: ['apartment', 'residential'],
  cafes: ['cafe', 'coffee'],
  corporates: ['corporate', 'office', 'business'],
  supermarkets: ['supermarket', 'grocery', 'store', 'mart'],
  malls: ['mall'],
  schools: ['school'],
  colleges: ['college', 'university'],
  cinema: ['cinema', 'theatre', 'theater', 'movie'],
  parks: ['park', 'garden'],
  hospitals: ['hospital', 'clinic'],
  convention_centers: ['convention', 'banquet', 'event'],
};

// Find a matching catchment tab from the known active tabs.
// Returns the original tab name (e.g. "Apartment services") or null.
function resolveSurfaceTab(typeKey, knownTabs) {
  const keywords = TYPE_KEYWORDS[typeKey];
  if (!keywords) return null;
  for (const tab of knownTabs) {
    const lower = tab.toLowerCase();
    for (const kw of keywords) {
      if (lower.includes(kw)) return tab;
    }
  }
  return null;
}

// Main entry: call after nearby returns. Fire-and-forget safe (never throws).
export function surfaceNearby(places) {
  try {
    const knownTabs = dbHelpers.getActiveTabNames();
    if (knownTabs.length === 0) return;

    let queued = 0;
    for (const place of places) {
      const typeKey = getTypeFromGoogleTypes(place.types);
      const tab = resolveSurfaceTab(typeKey, knownTabs);
      if (!tab) continue;

      const baseName = (place.name || '').trim();
      if (!baseName) continue;

      // Skip if this place is already inhouse
      if (dbHelpers.isNameInhouse(baseName)) continue;

      // Count sightings independently from the real location name. Prefer
      // Google's stable place ID; fall back to tab + normalized name.
      const placeId = String(place.place_id || '').trim();
      const key = placeId
        ? `place:${placeId}`
        : `${tab.toLowerCase()}|${baseName.toLowerCase()}`;
      const count = dbHelpers.bumpGoogleSeen(key);

      // Reuse a previously-created Google record by place ID, or by tab/name
      // for older records created before place IDs were stored.
      const allRecords = dbHelpers.getAllRecordsRaw();
      const normalizedName = baseName.toLowerCase().replace(/\\s+/g, ' ').trim();
      const existing = allRecords.find((r) => {
        const d = r.data || {};
        if (placeId && String(d.google_place_id || '').trim() === placeId) return true;
        return dbHelpers.recordSource(r) === 'google'
          && String(d.tab_name || '').toLowerCase() === tab.toLowerCase()
          && String(d.name || '').toLowerCase().replace(/\\s+/g, ' ').trim() === normalizedName;
      });

      // Match the parser's catchment-tab identity so a later full Sheet sync
      // updates this same CRM row instead of inserting a duplicate.
      const sheetId = String(existing?.data?.sheet_id || '').trim()
        || `${tab} | ${baseName}`;
      dbHelpers.upsertRecord({
        ...(existing?.data || {}),
        sheet_id: sheetId,
        google_place_id: placeId || existing?.data?.google_place_id || '',
        name: baseName,
        source: 'google',
        type: typeKey,
        tab_name: tab,
        lat: Number(place.lat) || 0,
        lng: Number(place.lng) || 0,
        gmap_query: baseName,
        services: existing?.data?.services || {},
        search_count: count,
        needs_recee: true,
        recee_status: existing?.data?.recee_status || 'pending',
        is_active: true,
      });

      // Keep the existing Sheets queue, but never decorate the real name.
      queueGoogleSurface({ tab, baseName, name: baseName, lat: place.lat, lng: place.lng, place_id: placeId });
      queued++;
    }

    if (queued > 0) {
      console.log(`[GoogleSurface] Queued ${queued} place(s) for catchment backfill`);
      flushGoogleSoon();
    }
  } catch (err) {
    console.warn('[GoogleSurface] Error:', err.message);
  }
}
