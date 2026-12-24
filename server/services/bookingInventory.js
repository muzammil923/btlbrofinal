import { dbHelpers } from '../db.js';
import { catchmentIdForType } from './catchmentCatalog.js';

const nearbyInventory = new Map();
const nearbyLifetime = 24 * 60 * 60 * 1000;

export function rememberNearbyLocation(place, type) {
  if (!place.place_id || !place.name || !Number.isFinite(place.lat) || !Number.isFinite(place.lng) || !catchmentIdForType(type)) return;
  const id = `nearby_${place.place_id}`;
  nearbyInventory.delete(id);
  nearbyInventory.set(id, { data: { name: place.name, lat: place.lat, lng: place.lng, type, source: 'google' }, expires: Date.now() + nearbyLifetime });
  if (nearbyInventory.size > 10000) nearbyInventory.delete(nearbyInventory.keys().next().value);
  return id;
}

export function validateBookingSelections(selections) {
  if (!Array.isArray(selections) || !selections.length || selections.length > 500) {
    throw { status: 400, error: 'Select at least one valid marketing location before booking.' };
  }
  const records = new Map(dbHelpers.getAllRecords().map(record => [String(record.id), record]));
  const seen = new Set();
  return selections.map(selection => {
    const id = String(selection?.locationId ?? '');
    const nearby = nearbyInventory.get(id);
    const record = records.get(id) || (nearby?.expires > Date.now() ? nearby : null);
    const data = record?.data;
    const categoryId = catchmentIdForType(data?.type);
    if (!data?.name || !categoryId || categoryId !== selection?.categoryId || seen.has(id)) {
      throw { status: 400, error: 'A selected location is no longer available or has an invalid category. Return to the Marketing Tool and select it again.' };
    }
    seen.add(id);
    return {
      locationId: id, categoryId, record, isNearby: record === nearby,
      services: [...new Set((Array.isArray(selection.services) ? selection.services : []).slice(0, 50).map(key => String(key).toLowerCase().replace(/[\s_]+/g, ' ').trim()))],
    };
  });
}

export function bookingLocations(selections) {
  return selections.map(({ locationId, categoryId, record, services }) => {
    const { name, type, lat, lng, source } = record.data;
    return { id: locationId, categoryId, name, type, lat, lng, source: source === 'google' || source === 'from google' ? 'from google' : 'inhouse', serviceSelections: Object.fromEntries(services.map(key => [key, true])) };
  });
}
