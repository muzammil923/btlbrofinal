import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import XLSX from 'xlsx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const tmpDir = path.join(__dirname, '.test-run-delivery');
fs.rmSync(tmpDir, { recursive: true, force: true });
fs.mkdirSync(tmpDir, { recursive: true });
fs.mkdirSync(path.join(tmpDir, 'routes'), { recursive: true });
fs.mkdirSync(path.join(tmpDir, 'uploads'), { recursive: true });
const dbSource = fs.readFileSync(path.join(__dirname, 'db.js'), 'utf8')
  .replace(`path.join(__dirname, 'data')`, `path.join(__dirname, 'test-data')`);
fs.writeFileSync(path.join(tmpDir, 'db.js'), dbSource);
fs.cpSync(path.join(__dirname, 'middleware'), path.join(tmpDir, 'middleware'), { recursive: true });
fs.cpSync(path.join(__dirname, 'services'), path.join(tmpDir, 'services'), { recursive: true });
for (const file of ['deliveries.js', 'projects.js', 'brands.js']) {
  fs.copyFileSync(path.join(__dirname, 'routes', file), path.join(tmpDir, 'routes', file));
}

const { dbHelpers, default: db } = await import(pathToFileURL(path.join(tmpDir, 'db.js')));
const deliveriesRouter = (await import(pathToFileURL(path.join(tmpDir, 'routes/deliveries.js')))).default;
const projectsRouter = (await import(pathToFileURL(path.join(tmpDir, 'routes/projects.js')))).default;
const brandsRouter = (await import(pathToFileURL(path.join(tmpDir, 'routes/brands.js')))).default;
const locationResolver = await import(pathToFileURL(path.join(tmpDir, 'services/locationResolver.js')));

const people = [
  ['manager', 9101, 'manager'],
  ['ops', 9102, 'ops_manager'],
  ['driver', 9103, 'bd_executive'],
  ['driver2', 9104, 'ops_executive'],
  ['member', 9105, 'member'],
];
const tokens = {};
const ids = {};
db.data.users = [];
db.data.sessions = [];
for (const [key, id, role] of people) {
  ids[key] = id;
  db.data.users.push({ id, name: `Test ${key}`, email: `${key}@test.local`, role, is_team: true, is_active: true });
  tokens[key] = `tok_${key}`;
  db.data.sessions.push({
    token: tokens[key], user_id: id,
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 864e5).toISOString(),
  });
}

db.data.files = [{ id: 1, file_id: 'sheet', file_name: 'Test Sheet', file_type: 'Google Sheet', mime_type: 'text/csv', records_count: 0 }];
db.data.records = [];
const seedLocation = (name, lat, lng, type = 'catchment', pin_code = '560001') => dbHelpers.appendRecord(1, {
  name, type, address: `${name}, Bengaluru`, lat, lng, latitude: lat, longitude: lng, pin_code,
  contact_name: 'Site Manager', contact_phone: '9999999999', source: 'inhouse', is_active: true,
});
const warehouse = seedLocation('BTLbro Warehouse', 12.9716, 77.5946, 'warehouse');
const spots = [
  seedLocation('Whitefield', 12.9698, 77.7500),
  seedLocation('Electronic City', 12.8456, 77.6602),
  seedLocation('Hebbal', 13.0358, 77.5970),
  seedLocation('Banashankari', 12.9250, 77.5460),
  seedLocation('Malleshwaram', 13.0050, 77.5870),
  seedLocation('HSR Layout', 12.9116, 77.6389),
  seedLocation('Jayanagar', 12.9250, 77.5938),
  seedLocation('Koramangala', 12.9352, 77.6245),
  seedLocation('Indiranagar', 12.9784, 77.6408),
  seedLocation('MG Road', 12.9758, 77.6050),
];
dbHelpers.write();
const brand = dbHelpers.addBrand({ name: 'Brand One', code: 'BR1', status: 'active' });
const otherBrand = dbHelpers.addBrand({ name: 'Brand Two', code: 'BR2', status: 'active' });
const brandStore = dbHelpers.addBrandStore({ brand_id: brand.id, store_code: 'B1ST01', store_name: 'Brand One Store 1', address: 'B1 Store 1, Bengaluru', city: 'Bengaluru', state: 'Karnataka', pincode: '560001', latitude: 12.9716, longitude: 77.5946, status: 'active' }, { id: ids.manager, name: 'Test manager' });
const otherBrandStore = dbHelpers.addBrandStore({ brand_id: otherBrand.id, store_code: 'B2ST01', store_name: 'Brand Two Store 1', address: 'B2 Store 1, Bengaluru', city: 'Bengaluru', state: 'Karnataka', pincode: '560001', latitude: 12.972, longitude: 77.595, status: 'active' }, { id: ids.manager, name: 'Test manager' });
const inactiveStore = dbHelpers.addBrandStore({ brand_id: brand.id, store_code: 'B1ST02', store_name: 'Brand One Store 2', address: 'B1 Store 2, Bengaluru', city: 'Bengaluru', state: 'Karnataka', pincode: '560002', latitude: 12.973, longitude: 77.596, status: 'inactive' }, { id: ids.manager, name: 'Test manager' });
const project = dbHelpers.addProject({ name: 'Delivery Activation', brand: brand.name, brand_id: brand.id, status: 'active', created_by: ids.manager });

const app = express();
app.use(express.json());
app.use('/api/admin', deliveriesRouter);
app.use('/api/admin/projects', projectsRouter);
app.use('/api/admin/brands', brandsRouter);
const server = app.listen(0);
await new Promise((r) => server.once('listening', r));
const R = `http://127.0.0.1:${server.address().port}`;

let pass = 0;
let fail = 0;
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log('  OK  ' + name); }
  else { fail++; console.log('  FAIL ' + name + (detail ? ' -> ' + detail : '')); }
};
async function call(method, route, { role, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (role) headers.Authorization = 'Bearer ' + tokens[role];
  const res = await fetch(R + route, { method, headers, body: body ? JSON.stringify(body) : undefined });
  let parsed = null;
  try { parsed = await res.json(); } catch (error) { parsed = { error: error.message }; }
  return { status: res.status, body: parsed };
}
async function upload(role, route, { field = 'photo', filename = 'proof.jpg', mime = 'image/jpeg', bytes = jpegBytes, fields = {} } = {}) {
  const form = new FormData();
  form.append(field, new Blob([bytes], { type: mime }), filename);
  for (const [key, value] of Object.entries(fields)) form.append(key, value);
  const res = await fetch(R + route, { method: 'POST', headers: { Authorization: 'Bearer ' + tokens[role] }, body: form });
  return { status: res.status, body: await res.json() };
}
const jpegBytes = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00,
  0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xff, 0xd9,
]);

function exifJpegBytes() {
  const le16 = (n) => { const b = Buffer.alloc(2); b.writeUInt16LE(n); return b; };
  const le32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
  const ascii = (value) => Buffer.from(`${value}\0`, 'ascii');
  const entry = (tag, type, count, value) => Buffer.concat([le16(tag), le16(type), le32(count), value]);
  const rational = (numerator, denominator) => Buffer.concat([le32(numerator), le32(denominator)]);
  const tiff = Buffer.concat([
    Buffer.from('II', 'ascii'), le16(42), le32(8),
    le16(5),
    entry(0x010f, 2, 9, le32(146)),
    entry(0x0110, 2, 10, le32(155)),
    entry(0x0112, 3, 1, Buffer.concat([le16(6), le16(0)])),
    entry(0x8769, 4, 1, le32(74)),
    entry(0x8825, 4, 1, le32(92)),
    le32(0),
    le16(1),
    entry(0x9003, 2, 20, le32(165)),
    le32(0),
    le16(4),
    entry(0x0001, 2, 2, Buffer.from('N\0\0\0', 'ascii')),
    entry(0x0002, 5, 3, le32(185)),
    entry(0x0003, 2, 2, Buffer.from('E\0\0\0', 'ascii')),
    entry(0x0004, 5, 3, le32(209)),
    le32(0),
    ascii('TestMake'),
    ascii('TestModel'),
    Buffer.from('2026:11:30 09:45:12\0', 'ascii'),
    Buffer.concat([rational(12, 1), rational(58, 1), rational(1776, 100)]),
    Buffer.concat([rational(77, 1), rational(35, 1), rational(4056, 100)]),
  ]);
  const payload = Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff]);
  const app1Length = payload.length + 2;
  const length = Buffer.alloc(2);
  length.writeUInt16BE(app1Length);
  return Buffer.concat([
    Buffer.from([0xff, 0xd8, 0xff, 0xe1]),
    length,
    payload,
    Buffer.from([0xff, 0xd9]),
  ]);
}

console.log('\n== Delivery locations ==');
const sheetLocation = dbHelpers.appendRecord(1, { name: 'Excel Sheet Plot 99', type: 'excel catchment', address: 'Excel Layout', lat: 12.9801, lng: 77.6101, latitude: 12.9801, longitude: 77.6101, pin_code: '560099', source: 'inhouse', is_active: true });
dbHelpers.write();
const sheetLocs = await call('GET', '/api/admin/delivery-locations?search=Excel%20Sheet', { role: 'manager' });
check('Excel/sheet locations are available for delivery pickers', sheetLocs.status === 200 && (sheetLocs.body.locations || []).some((l) => l.id === sheetLocation.id && l.origin === 'sheet' && !!l.file_name), JSON.stringify(sheetLocs.body).slice(0, 300));
const locs = await call('GET', '/api/admin/delivery-locations?search=white', { role: 'manager' });
check('location search returns usable coordinates', locs.status === 200 && locs.body.locations?.length === 1 && locs.body.locations[0].name === 'Whitefield', JSON.stringify(locs.body));
const manual = await call('POST', '/api/admin/delivery-locations', {
  role: 'manager',
  body: { name: 'Manual Hub', type: 'catchment', address: 'MG Road', latitude: 12.98, longitude: 77.61, contact_name: 'Ravi', contact_phone: '8888888888', pin_code: '560001' },
});
check('manual location created with inhouse source', manual.status === 200 && manual.body.location?.source === 'inhouse', JSON.stringify(manual.body));
const duplicate = await call('POST', '/api/admin/delivery-locations', {
  role: 'manager',
  body: { name: 'MANUAL-HUB!', type: 'CATCHMENT', latitude: 12.98, longitude: 77.61 },
});
check('duplicate normalized location returns 409 with existing', duplicate.status === 409 && duplicate.body.existing?.name === 'Manual Hub', JSON.stringify(duplicate.body));

console.log('\n== Delivery and route creation ==');
const deniedCreate = await call('POST', `/api/admin/projects/${project.id}/deliveries`, { role: 'member', body: {} });
check('member cannot create a delivery', deniedCreate.status === 403, String(deniedCreate.status));
const created = await call('POST', `/api/admin/projects/${project.id}/deliveries`, {
  role: 'manager',
  body: { delivery_date: '2026-11-30', start_location_id: warehouse.id, end_location_id: spots[9].id, notes: 'Morning run' },
});
check('delivery created with generated number and planned status', created.status === 200 && created.body.delivery?.delivery_number === 'DEL-001' && created.body.delivery?.status === 'planned', JSON.stringify(created.body));
const deliveryId = created.body.delivery?.id;
const createdRoute = await call('POST', `/api/admin/deliveries/${deliveryId}/routes`, {
  role: 'manager',
  body: {
    name: 'Route 1', driver_id: ids.driver, vehicle_id: 7,
    start_location_id: warehouse.id, end_location_id: spots[9].id,
    stops: spots.map((spot) => ({ location_id: spot.id })),
  },
});
check('route created with ten stops', createdRoute.status === 200 && createdRoute.body.route?.stops?.length === 10, JSON.stringify(createdRoute.body).slice(0, 300));
check('route stores driver name and planned status', createdRoute.body.route?.driver_name === 'Test driver' && createdRoute.body.route?.route_status === 'planned', JSON.stringify(createdRoute.body.route || {}));
check('stop snapshots include location details', createdRoute.body.route?.stops?.[0]?.location?.name === 'Whitefield', JSON.stringify(createdRoute.body.route?.stops?.[0] || {}));
const routeId = createdRoute.body.route?.id;
const routeDetail = await call('GET', `/api/admin/delivery-routes/${routeId}`, { role: 'manager' });
check('route detail includes stops and events', routeDetail.body.stops?.length === 10 && Array.isArray(routeDetail.body.events), JSON.stringify(routeDetail.body).slice(0, 200));

console.log('\n== Optimization ==');
const beforeOrder = dbHelpers.getStopsByRoute(routeId).map((s) => s.location_id);
const optimized = await call('POST', `/api/admin/delivery-routes/${routeId}/optimize`, { role: 'manager', body: {} });
const afterOrder = dbHelpers.getStopsByRoute(routeId).map((s) => s.location_id);
check('optimizer changes suboptimal stop order', optimized.status === 200 && JSON.stringify(beforeOrder) !== JSON.stringify(afterOrder), JSON.stringify({ beforeOrder, afterOrder }));
check('optimizer calculates positive distance and duration', optimized.body.optimization?.total_distance_m > 0 && optimized.body.optimization?.estimated_duration_s > 0, JSON.stringify(optimized.body.optimization || {}));
check('optimizer reports provider and algorithm', !!optimized.body.optimization?.provider && optimized.body.optimization?.algorithm === 'nearest_neighbor_2opt', JSON.stringify(optimized.body.optimization || {}));
check('optimized route stores method and status', optimized.body.route?.optimization_status === 'optimized' && String(optimized.body.route?.optimization_method).includes('+'), JSON.stringify(optimized.body.route || {}));
check('open route keeps its end location', Number(optimized.body.route?.end_location_id) === spots[9].id, JSON.stringify(optimized.body.route || {}));

const roundTrip = await call('POST', `/api/admin/deliveries/${deliveryId}/routes`, {
  role: 'manager',
  body: { name: 'Round trip', start_location_id: warehouse.id, end_location_id: warehouse.id, stop_location_ids: [spots[0].id, spots[7].id, spots[8].id] },
});
const roundTripId = roundTrip.body.route?.id;
const roundOptimized = await call('POST', `/api/admin/delivery-routes/${roundTripId}/optimize`, { role: 'manager', body: {} });
check('round-trip optimization is allowed', roundOptimized.status === 200 && roundOptimized.body.success === true, JSON.stringify(roundOptimized.body).slice(0, 200));
check('round-trip start and end remain warehouse', Number(roundOptimized.body.route?.start_location_id) === warehouse.id && Number(roundOptimized.body.route?.end_location_id) === warehouse.id, JSON.stringify(roundOptimized.body.route || {}));

const missingCoords = dbHelpers.appendRecord(1, { name: 'No Coordinates', type: 'catchment', is_active: true, lat: 0, lng: 0 });
const missingData = missingCoords.data;
missingData.lat = null;
missingData.lng = null;
delete missingData.latitude;
delete missingData.longitude;
dbHelpers.write();
const badRoute = await call('POST', `/api/admin/deliveries/${deliveryId}/routes`, {
  role: 'manager',
  body: { name: 'Bad coords', start_location_id: missingCoords.id, end_location_id: spots[9].id, stop_location_ids: [spots[0].id] },
});
const badOptimize = await call('POST', `/api/admin/delivery-routes/${badRoute.body.route?.id}/optimize`, { role: 'manager', body: {} });
check('missing coordinates produce exact validation message', badOptimize.status === 400 && String(badOptimize.body.error).startsWith('Location requires coordinates before route optimization.') && badOptimize.body.error.includes('No Coordinates'), JSON.stringify(badOptimize.body));

const duplicateRoute = await call('POST', `/api/admin/deliveries/${deliveryId}/routes`, {
  role: 'manager',
  body: { name: 'Duplicate stops', start_location_id: warehouse.id, end_location_id: spots[9].id, stop_location_ids: [spots[0].id, spots[0].id, spots[7].id] },
});
const duplicateOptimized = await call('POST', `/api/admin/delivery-routes/${duplicateRoute.body.route?.id}/optimize`, { role: 'manager', body: {} });
check('duplicate stop location creates a warning', duplicateOptimized.status === 200 && duplicateOptimized.body.optimization?.warnings?.some((w) => String(w).includes('Duplicate')), JSON.stringify(duplicateOptimized.body.optimization?.warnings || []));

const exifStopId = dbHelpers.getStopsByRoute(roundTripId)[0].id;
const exifUpload = await upload('manager', `/api/admin/delivery-stops/${exifStopId}/proof`, { filename: 'camera.jpg', bytes: exifJpegBytes() });
check('EXIF DateTimeOriginal becomes photo_taken_at', exifUpload.status === 200 && exifUpload.body.proof?.photo_taken_at === '2026-11-30T09:45:12', JSON.stringify(exifUpload.body.proof || {}));
check('EXIF GPS and device are extracted', exifUpload.status === 200 && Math.abs(exifUpload.body.proof?.exif_latitude - 12.9716) < 0.0001 && Math.abs(exifUpload.body.proof?.exif_longitude - 77.5946) < 0.0001 && exifUpload.body.proof?.exif_device === 'TestMake TestModel', JSON.stringify(exifUpload.body.proof || {}));

console.log('\n== Manual reorder and status transitions ==');
const badRouteStatus = await call('PUT', `/api/admin/delivery-routes/${routeId}`, { role: 'manager', body: { route_status: 'nonsense' } });
check('invalid route status is rejected', badRouteStatus.status === 400, String(badRouteStatus.status));
const dispatchedRoute = await call('PUT', `/api/admin/delivery-routes/${routeId}`, { role: 'manager', body: { route_status: 'dispatched' } });
check('valid route status is persisted', dispatchedRoute.status === 200 && dispatchedRoute.body.route?.route_status === 'dispatched', JSON.stringify(dispatchedRoute.body.route || {}));
const currentStops = dbHelpers.getStopsByRoute(routeId);
const reorderedIds = currentStops.map((s) => s.id).reverse();
const reordered = await call('POST', `/api/admin/delivery-routes/${routeId}/reorder`, { role: 'manager', body: { ordered_stop_ids: reorderedIds } });
check('manual reorder updates every sequence number', reordered.status === 200 && dbHelpers.getStopsByRoute(routeId).every((s, i) => s.sequence_no === i + 1), JSON.stringify(dbHelpers.getStopsByRoute(routeId).map((s) => s.sequence_no)));
check('manual reorder records metadata and recalculates', reordered.body.route?.optimization_status === 'manually_adjusted' && reordered.body.route?.optimization_method === 'manual_reorder' && reordered.body.recalculated?.total_distance_m > 0, JSON.stringify(reordered.body.recalculated || {}));
const badReorder = await call('POST', `/api/admin/delivery-routes/${routeId}/reorder`, { role: 'manager', body: { ordered_stop_ids: reorderedIds.slice(0, 2) } });
check('incomplete reorder is rejected', badReorder.status === 400, String(badReorder.status));

const firstStop = dbHelpers.getStopsByRoute(routeId)[0];
const driverArrived = await call('POST', `/api/admin/delivery-stops/${firstStop.id}/status`, { role: 'driver', body: { status: 'arrived' } });
check('assigned driver can mark arrived', driverArrived.status === 200 && driverArrived.body.stop?.actual_arrival_at, JSON.stringify(driverArrived.body));
const driverLoaded = await call('POST', `/api/admin/delivery-stops/${firstStop.id}/status`, { role: 'driver', body: { status: 'loaded' } });
check('assigned driver cannot mark loaded', driverLoaded.status === 403, String(driverLoaded.status));
const otherDriverDenied = await call('POST', `/api/admin/delivery-stops/${firstStop.id}/status`, { role: 'driver2', body: { status: 'arrived' } });
check('unassigned driver cannot update stop', otherDriverDenied.status === 403, String(otherDriverDenied.status));
const noProof = await call('POST', `/api/admin/delivery-stops/${firstStop.id}/status`, { role: 'manager', body: { status: 'delivered' } });
check('proof requirement blocks delivered without photo', noProof.status === 403, String(noProof.status));
const manualTimeDenied = await call('POST', `/api/admin/delivery-stops/${firstStop.id}/status`, { role: 'driver', body: { status: 'delivered', delivered_at: '2020-01-01' } });
check('driver cannot submit a manual delivery time', manualTimeDenied.status === 403, String(manualTimeDenied.status));

console.log('\n== Proof upload and verification ==');
const proofUpload = await upload('driver', `/api/admin/delivery-stops/${firstStop.id}/proof`);
check('driver uploads a proof photo', proofUpload.status === 200 && proofUpload.body.proof?.status === 'active', JSON.stringify(proofUpload.body).slice(0, 250));
check('missing EXIF returns metadata_available false', proofUpload.body.proof?.metadata_available === false && proofUpload.body.proof?.photo_taken_at == null, JSON.stringify(proofUpload.body.proof || {}));
check('proof stores sha256 and safe file path', /^[a-f0-9]{64}$/.test(proofUpload.body.proof?.file_hash || '') && String(proofUpload.body.proof?.file_url).startsWith('/uploads/'), JSON.stringify(proofUpload.body.proof || {}));
const proofId = proofUpload.body.proof?.id;
const proofList = await call('GET', `/api/admin/delivery-stops/${firstStop.id}/proof`, { role: 'manager' });
check('proof endpoint returns latest active proof', proofList.body.proof?.id === proofId && proofList.body.proofs?.length === 1, JSON.stringify(proofList.body).slice(0, 200));
const driverVerify = await call('POST', `/api/admin/delivery-proofs/${proofId}/verify`, { role: 'driver', body: {} });
check('driver cannot verify proof', driverVerify.status === 403, String(driverVerify.status));
const verified = await call('POST', `/api/admin/delivery-proofs/${proofId}/verify`, { role: 'manager', body: { notes: 'Clear photo' } });
check('manager verifies proof', verified.status === 200 && verified.body.proof?.verification_status === 'verified', JSON.stringify(verified.body));
const rejected = await call('POST', `/api/admin/delivery-proofs/${proofId}/reject`, { role: 'ops', body: { notes: 'Blurry' } });
check('ops manager rejects proof', rejected.status === 200 && rejected.body.proof?.verification_status === 'rejected' && rejected.body.proof?.status === 'rejected', JSON.stringify(rejected.body));
const freshProof = await upload('driver', `/api/admin/delivery-stops/${firstStop.id}/proof`);
check('rejected proof is replaced by active evidence', freshProof.status === 200 && freshProof.body.proof?.status === 'active', JSON.stringify(freshProof.body).slice(0, 200));
const delivered = await call('POST', `/api/admin/delivery-stops/${firstStop.id}/status`, { role: 'driver', body: { status: 'delivered' } });
check('driver marks delivered after proof', delivered.status === 200 && delivered.body.stop?.delivered_at, JSON.stringify(delivered.body).slice(0, 200));
const replacement = await upload('manager', `/api/admin/delivery-stops/${firstStop.id}/proof`);
check('replacement proof supersedes old evidence', replacement.status === 200 && dbHelpers.getProofById(freshProof.body.proof.id)?.status === 'replaced' && dbHelpers.getProofById(freshProof.body.proof.id)?.superseded_by === replacement.body.proof?.id, JSON.stringify(dbHelpers.getProofById(freshProof.body.proof.id) || {}));
const routeWithProof = await call('GET', `/api/admin/delivery-routes/${routeId}`, { role: 'manager' });
const proofStop = routeWithProof.body.stops?.find((s) => Number(s.id) === Number(firstStop.id));
check('route detail exposes proof count and arrival time', proofStop?.proof_count >= 2 && !!proofStop?.proof && !!proofStop?.arrival_time, JSON.stringify(proofStop || {}));

console.log('\n== Multiple routes, progress and activity ==');
const secondRoute = await call('POST', `/api/admin/deliveries/${deliveryId}/routes`, {
  role: 'manager',
  body: { name: 'Route 2', driver_id: ids.driver2, start_location_id: warehouse.id, end_location_id: spots[9].id, stop_location_ids: [spots[3].id, spots[4].id] },
});
check('second driver route created', secondRoute.status === 200 && secondRoute.body.route?.driver_name === 'Test driver2', JSON.stringify(secondRoute.body).slice(0, 200));
const progress = await call('GET', `/api/admin/projects/${project.id}/delivery-progress`, { role: 'manager' });
check('project progress reports scope and counts', progress.body.progress?.projects_scope === 'project' && progress.body.progress?.deliveries === 1 && progress.body.progress?.routes >= 3 && progress.body.progress?.stops >= 15, JSON.stringify(progress.body.progress || {}));
const deliveriesList = await call('GET', `/api/admin/projects/${project.id}/deliveries`, { role: 'manager' });
check('delivery list includes routes and progress', deliveriesList.body.deliveries?.[0]?.routes?.length >= 3 && !!deliveriesList.body.progress, JSON.stringify(deliveriesList.body).slice(0, 200));
const deliveryDetail = await call('GET', `/api/admin/deliveries/${deliveryId}`, { role: 'driver2' });
check('assigned driver can read delivery', deliveryDetail.status === 200 && deliveryDetail.body.routes?.length >= 3, String(deliveryDetail.status));
const activity = dbHelpers.getProjectActivity(project.id);
check('activity logs delivery actions with metadata', activity.some((a) => a.type === 'delivery_created') && activity.some((a) => a.type === 'delivery_route_optimized') && activity.some((a) => a.meta?.action === 'photo_uploaded' && a.meta?.entity === 'proof'), JSON.stringify(activity.map((a) => a.type)));

console.log('\n== Auto-delivered-on-proof setting ==');
const settings = dbHelpers.getSettings();
dbHelpers.updateSettingsExtended({ delivery: { ...settings.delivery, auto_delivered_on_proof: true } });
const autoStopId = dbHelpers.getStopsByRoute(secondRoute.body.route.id)[0].id;
const autoUpload = await upload('manager', `/api/admin/delivery-stops/${autoStopId}/proof`);
check('auto-delivered-on-proof marks stop delivered', autoUpload.status === 200 && autoUpload.body.stop?.status === 'delivered', JSON.stringify(autoUpload.body).slice(0, 200));
check('auto delivery is logged as stop_delivered', dbHelpers.getProjectActivity(project.id).some((a) => a.meta?.action === 'stop_delivered' && a.meta?.auto === true));
dbHelpers.updateSettingsExtended({ delivery: { ...dbHelpers.getSettings().delivery, auto_delivered_on_proof: false } });
const manualStopId = dbHelpers.getStopsByRoute(secondRoute.body.route.id)[1].id;
const noAutoUpload = await upload('manager', `/api/admin/delivery-stops/${manualStopId}/proof`);
check('proof upload does not deliver when setting is off', noAutoUpload.status === 200 && noAutoUpload.body.stop?.status === 'pending', JSON.stringify(noAutoUpload.body).slice(0, 200));
const manualAt = await call('POST', `/api/admin/delivery-stops/${manualStopId}/status`, { role: 'manager', body: { status: 'delivered', delivered_at: '2026-11-30T09:30:00' } });
check('manager manual delivery time is accepted and logged', manualAt.status === 200 && dbHelpers.getProjectActivity(project.id).some((a) => a.type === 'delivery_delivery_time_manually_set'), JSON.stringify(manualAt.body).slice(0, 200));

console.log('\n== Brand stores and project-scoped deliveries ==');
const brandStoreList = await call('GET', `/api/admin/projects/${project.id}/brand-stores`, { role: 'manager' });
check('project brand stores are scoped to the project brand', brandStoreList.status === 200 && brandStoreList.body.brand_id === brand.id && (brandStoreList.body.stores || []).some((s) => s.store_code === brandStore.store_code) && !(brandStoreList.body.stores || []).some((s) => s.store_code === otherBrandStore.store_code) && !(brandStoreList.body.stores || []).some((s) => s.store_code === inactiveStore.store_code), JSON.stringify(brandStoreList.body).slice(0, 300));
const deniedBrandCreate = await call('POST', '/api/admin/brands', { role: 'driver', body: { name: 'Nope', code: 'NOPE' } });
check('ops role cannot create brands', deniedBrandCreate.status === 403, String(deniedBrandCreate.status));
const normalizedStore = await call('POST', `/api/admin/brands/${brand.id}/stores`, { role: 'manager', body: { store_code: ' b1 st03 ', store_name: 'Brand One Store 3', address: 'B1 Store 3, Bengaluru', pincode: '560003', latitude: 12.974, longitude: 77.597, status: 'active' } });
check('store codes are normalized on create', normalizedStore.status === 200 && normalizedStore.body.store?.store_code === 'B1ST03', JSON.stringify(normalizedStore.body).slice(0, 200));
const crossBrandRoute = await call('POST', `/api/admin/deliveries/${deliveryId}/routes`, { role: 'manager', body: { name: 'Cross brand', stops: [{ brand_store_id: otherBrandStore.id }] } });
check('cross-brand stops are rejected', crossBrandRoute.status === 400, JSON.stringify(crossBrandRoute.body));
const inactiveRoute = await call('POST', `/api/admin/deliveries/${deliveryId}/routes`, { role: 'manager', body: { name: 'Inactive store', stops: [{ brand_store_id: inactiveStore.id }] } });
check('inactive stops are rejected', inactiveRoute.status === 400, JSON.stringify(inactiveRoute.body));
const brandDeliveryRes = await call('POST', `/api/admin/projects/${project.id}/deliveries`, { role: 'manager', body: { delivery_number: 'BR-DEL-1', delivery_date: '2026-12-02', notes: 'Brand store delivery' } });
const brandDeliveryId = brandDeliveryRes.body.delivery?.id;
check('brand-scoped delivery is created', brandDeliveryRes.status === 200 && !!brandDeliveryId && Number(brandDeliveryRes.body.delivery.brand_id) === brand.id, JSON.stringify(brandDeliveryRes.body).slice(0, 200));
const brandRouteRes = await call('POST', `/api/admin/deliveries/${brandDeliveryId}/routes`, { role: 'manager', body: { name: 'Brand route', driver_id: ids.driver, start_location_id: warehouse.id, end_location_id: spots[1].id, stops: [{ store_code: brandStore.store_code }, { brand_store_id: normalizedStore.body.store.id }] } });
check('brand-store route is created with store stop payloads', brandRouteRes.status === 200 && !!brandRouteRes.body.route?.id && Number(brandRouteRes.body.route?.delivery_id) === Number(brandDeliveryId), JSON.stringify(brandRouteRes.body).slice(0, 250));
const brandRouteStops = dbHelpers.getStopsByRoute(brandRouteRes.body.route?.id);
check('brand-store stops persist historical snapshots', brandRouteStops.length === 2 && brandRouteStops.every((s) => s.brand_store_id && s.store_code_snapshot && s.store_name_snapshot && s.address_snapshot && s.latitude_snapshot != null && s.longitude_snapshot != null), JSON.stringify(brandRouteStops.map((s) => ({ code: s.store_code_snapshot, lat: s.latitude_snapshot }))));
const originalStoreName = brandStore.store_name;
const originalStoreAddress = brandStore.address;
const originalStoreLatitude = brandStore.latitude;
const originalStoreLongitude = brandStore.longitude;
dbHelpers.updateBrandStore(brandStore.id, { store_name: 'Renamed Brand Store', address: 'Renamed address', latitude: 12.9999, longitude: 77.9999 });
const brandRouteDetail = await call('GET', `/api/admin/delivery-routes/${brandRouteRes.body.route.id}`, { role: 'manager' });
check('route detail keeps the original store snapshot after master edits', brandRouteDetail.body.stops?.[0]?.location?.name === originalStoreName && brandRouteDetail.body.stops?.[0]?.location?.address === originalStoreAddress && Number(brandRouteDetail.body.stops?.[0]?.location?.latitude) === Number(originalStoreLatitude) && Number(brandRouteDetail.body.stops?.[0]?.location?.longitude) === Number(originalStoreLongitude), JSON.stringify(brandRouteDetail.body.stops?.[0]?.location || {}));
const brandEndpointRoute = await call('POST', `/api/admin/deliveries/${brandDeliveryId}/routes`, { role: 'manager', body: { name: 'Brand store endpoint route', start_location_id: `brand_store:${brandStore.id}`, end_location_id: warehouse.id, stops: [{ brand_store_id: normalizedStore.body.store.id }] } });
check('brand store imported from Excel can be selected as route start', brandEndpointRoute.status === 200 && brandEndpointRoute.body.route?.start_location?.id === `brand_store:${brandStore.id}` && Number(brandEndpointRoute.body.route?.start_location?.latitude) === 12.9999, JSON.stringify(brandEndpointRoute.body.route || {}).slice(0, 300));
const brandEndpointOptimize = await call('POST', `/api/admin/delivery-routes/${brandEndpointRoute.body.route.id}/optimize`, { role: 'manager', body: {} });
check('route optimizes with a brand store endpoint', brandEndpointOptimize.status === 200 && brandEndpointOptimize.body.route?.optimization_status === 'optimized', JSON.stringify(brandEndpointOptimize.body).slice(0, 250));
const crossBrandEndpoint = await call('POST', `/api/admin/deliveries/${brandDeliveryId}/routes`, { role: 'manager', body: { name: 'Cross brand endpoint', start_location_id: `brand_store:${otherBrandStore.id}`, end_location_id: warehouse.id, stops: [{ brand_store_id: normalizedStore.body.store.id }] } });
check('cross-brand stores cannot be used as endpoints', crossBrandEndpoint.status === 409, JSON.stringify(crossBrandEndpoint.body));

console.log('\n== Store location resolution APIs and optimization guard ==');
const missingStoreRes = await call('POST', `/api/admin/brands/${brand.id}/stores`, { role: 'manager', body: { store_code: 'B1ST06', store_name: 'Brand One Store 6', address: 'B1 Store 6, Bengaluru', city: 'Bengaluru', state: 'Karnataka', pincode: '560006', status: 'active' } });
check('store can be saved without coordinates as needs review', missingStoreRes.status === 200 && missingStoreRes.body.store?.latitude == null && missingStoreRes.body.store?.location_status === 'needs_review', JSON.stringify(missingStoreRes.body.store || {}));
const urlStoreRes = await call('POST', `/api/admin/brands/${brand.id}/stores`, { role: 'manager', body: { store_code: 'B1ST07', store_name: 'Brand One Store 7', address: 'B1 Store 7, Bengaluru', city: 'Bengaluru', state: 'Karnataka', pincode: '560007', google_maps_url: 'https://www.google.com/maps/@12.9800,77.6100,17z', status: 'active' } });
check('coordinate-bearing Maps link is stored without geocoding on create', urlStoreRes.status === 200 && urlStoreRes.body.store?.latitude == null, JSON.stringify(urlStoreRes.body.store || {}));
const backfillRes = await call('POST', `/api/admin/brands/${brand.id}/stores/backfill-locations`, { role: 'manager', body: { skip_geocoding: 'true' } });
check('backfill resolves coordinate-bearing links and reports failures', backfillRes.status === 200 && backfillRes.body.backfill?.resolved_count === 1 && backfillRes.body.backfill?.failed_count === 1 && dbHelpers.getBrandStoreByCode(brand.id, 'B1ST07')?.latitude === 12.98, JSON.stringify(backfillRes.body.backfill || {}));
const failedResolve = await call('POST', `/api/admin/brands/${brand.id}/stores/${missingStoreRes.body.store.id}/resolve-location`, { role: 'manager', body: { skip_geocoding: 'true' } });
check('resolve endpoint returns exact message when coordinates cannot be resolved', failedResolve.status === 422 && failedResolve.body.error === 'Location requires coordinates before route optimization.', JSON.stringify(failedResolve.body));
const missingRouteRes = await call('POST', `/api/admin/deliveries/${brandDeliveryId}/routes`, { role: 'manager', body: { name: 'Missing location route', start_location_id: warehouse.id, end_location_id: spots[1].id, stops: [{ brand_store_id: missingStoreRes.body.store.id }] } });
check('route can be created with a needs-review store stop', missingRouteRes.status === 200 && !!missingRouteRes.body.route?.id, JSON.stringify(missingRouteRes.body).slice(0, 200));
const missingOptimize = await call('POST', `/api/admin/delivery-routes/${missingRouteRes.body.route.id}/optimize`, { role: 'manager', body: {} });
check('optimization is blocked when a stop has no stored coordinates', missingOptimize.status === 400 && missingOptimize.body.error?.includes('Location requires coordinates before route optimization.') && missingOptimize.body.missing_count === 1 && missingOptimize.body.missing_stops?.[0]?.name === 'Brand One Store 6', JSON.stringify(missingOptimize.body));
const missingRouteDetail = await call('GET', `/api/admin/delivery-routes/${missingRouteRes.body.route.id}`, { role: 'manager' });
check('route map payload marks missing brand-store stop as unavailable', missingRouteDetail.body.stops?.[0]?.location?.latitude == null && missingRouteDetail.body.stops?.[0]?.location?.location_status === 'needs_review', JSON.stringify(missingRouteDetail.body.stops?.[0]?.location || {}));

console.log('\n== Coordinate-first location resolution ==');
const explicitResolution = await locationResolver.resolveBrandStoreLocation({ store_name: 'Explicit Store', address: 'Test', city: 'Bengaluru', state: 'Karnataka', pincode: '560001', latitude: '12.9716', longitude: '77.5946' }, { skipGeocoding: true });
check('explicit coordinates are validated and stored as verified', explicitResolution.location_status === 'verified' && explicitResolution.latitude === 12.9716 && explicitResolution.longitude === 77.5946, JSON.stringify(explicitResolution));
const invalidLat = locationResolver.coordinatePair('560102', '77.5946');
const invalidLng = locationResolver.coordinatePair('12.9716', 'Bengaluru');
check('invalid latitude and longitude values are rejected', !invalidLat.valid && !invalidLng.valid, JSON.stringify({ invalidLat, invalidLng }));
const urlResolution = await locationResolver.resolveBrandStoreLocation({ store_name: 'URL Store', address: 'Test', city: 'Bengaluru', state: 'Karnataka', pincode: '560001', google_maps_url: 'https://www.google.com/maps/@12.9725,77.5968,17z' }, { skipGeocoding: true });
check('coordinate-bearing Google Maps URL is resolved', urlResolution.location_status === 'resolved' && urlResolution.latitude === 12.9725 && urlResolution.coordinate_source === 'google_maps_link', JSON.stringify(urlResolution));
const searchResolution = await locationResolver.resolveBrandStoreLocation({ store_name: 'Unique Search Store 812', address: 'Unique Road', city: 'Bengaluru', state: 'Karnataka', pincode: '560081', google_maps_url: 'https://www.google.com/maps/search/?api=1&query=Unique+Search+Store+812' }, { deps: { googleGeocodeFn: async () => ({ lat: 12.9, lng: 77.7, place_id: 'mock-place', location_type: 'ROOFTOP' }) } });
check('search-only Maps URL is resolved through geocoding infrastructure', searchResolution.location_status === 'resolved' && searchResolution.geocoding_provider === 'google_maps' && searchResolution.geocoding_place_id === 'mock-place', JSON.stringify(searchResolution));
const failedResolution = await locationResolver.resolveBrandStoreLocation({ store_name: 'Unique Failed Store 913', address: 'Unknown Road', city: 'Bengaluru', state: 'Karnataka', pincode: '560091' }, { deps: { googleGeocodeFn: async () => null, nominatimFn: async () => null } });
check('failed geocoding is marked needs review with exact message', failedResolution.location_status === 'needs_review' && failedResolution.issue?.message === 'Location requires coordinates before route optimization.', JSON.stringify(failedResolution));

const worksheet = XLSX.utils.aoa_to_sheet([
  ['store_code', 'store_name', 'address', 'city', 'state', 'pincode', 'google_maps_url', 'latitude', 'longitude', 'contact_name', 'contact_phone', 'email', 'status'],
  ['B1ST01', 'Imported Store One', 'Imported address', 'Bengaluru', 'Karnataka', '560001', 'https://maps.google.com/?q=12.9725,77.5968', '12.9725', '77.5968', '', '', '', 'active'],
  ['B1ST04', 'Imported Store Four', 'Fourth address', 'Bengaluru', 'Karnataka', '560004', 'https://example.com/store', '', '', '', '', '', 'active'],
]);
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, 'Brand Stores');
const workbookBytes = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
const importPreview = await upload('manager', `/api/admin/brands/${brand.id}/stores/import/preview`, { field: 'file', filename: 'stores.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', bytes: workbookBytes, fields: { skip_geocoding: 'true' } });
check('Excel import preview distinguishes ready and needs-review rows', importPreview.status === 200 && importPreview.body.preview?.summary?.valid_rows === 2 && importPreview.body.preview?.summary?.ready_rows === 1 && importPreview.body.preview?.summary?.needs_review_rows === 1 && importPreview.body.preview?.summary?.deactivated_count === 3 && importPreview.body.preview?.issues?.some((i) => i.message === 'Location requires coordinates before route optimization.'), JSON.stringify(importPreview.body.preview?.summary || {}));
const unconfirmedImport = await upload('manager', `/api/admin/brands/${brand.id}/stores/import`, { field: 'file', filename: 'stores.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', bytes: workbookBytes, fields: { skip_geocoding: 'true' } });
check('import requires explicit confirmation', unconfirmedImport.status === 400, JSON.stringify(unconfirmedImport.body));
const unacknowledgedImport = await upload('manager', `/api/admin/brands/${brand.id}/stores/import`, { field: 'file', filename: 'stores.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', bytes: workbookBytes, fields: { confirmed: 'true', skip_geocoding: 'true' } });
check('import requires acknowledgement for rows with missing coordinates', unacknowledgedImport.status === 400, JSON.stringify(unacknowledgedImport.body));
const appliedImport = await upload('manager', `/api/admin/brands/${brand.id}/stores/import`, { field: 'file', filename: 'stores.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', bytes: workbookBytes, fields: { confirmed: 'true', acknowledge_needs_review: 'true', skip_geocoding: 'true' } });
check('confirmed import applies updates, new stores and deactivations atomically', appliedImport.status === 200 && appliedImport.body.import?.created_count === 1 && appliedImport.body.import?.updated_count === 1 && appliedImport.body.import?.deactivated_count === 3 && dbHelpers.getBrandStoreByCode(brand.id, 'B1ST03')?.status === 'inactive' && dbHelpers.getBrandStoreByCode(brand.id, 'B1ST04')?.status === 'active', JSON.stringify(appliedImport.body));
const importHistory = await call('GET', `/api/admin/brands/${brand.id}/stores/imports`, { role: 'manager' });
check('import history records the upload', importHistory.status === 200 && (importHistory.body.imports || []).length === 1, JSON.stringify(importHistory.body).slice(0, 200));
const cleanWorksheet = XLSX.utils.aoa_to_sheet([
  ['store_code', 'store_name', 'address', 'city', 'state', 'pincode', 'latitude', 'longitude', 'status'],
  ['B1ST05', 'Clean Store Five', 'Clean address', 'Bengaluru', 'Karnataka', '560005', '12.9788', '77.6011', 'active'],
]);
const cleanWorkbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(cleanWorkbook, cleanWorksheet, 'Brand Stores');
const cleanImport = await upload('manager', `/api/admin/brands/${brand.id}/stores/import`, { field: 'file', filename: 'clean-stores.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', bytes: XLSX.write(cleanWorkbook, { type: 'buffer', bookType: 'xlsx' }), fields: { confirmed: 'true' } });
check('clean import does not require needs-review acknowledgement', cleanImport.status === 200 && cleanImport.body.import?.created_count === 1 && dbHelpers.getBrandStoreByCode(brand.id, 'B1ST05')?.latitude === 12.9788, JSON.stringify(cleanImport.body).slice(0, 250));

await new Promise((resolve) => server.close(resolve));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
