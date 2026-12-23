export function googleGeocodeConfigured() {
  return Boolean(String(process.env.GOOGLE_MAPS_API_KEY || '').trim());
}
