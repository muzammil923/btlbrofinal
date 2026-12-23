import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const tmpDir = path.join(__dirname, '.test-run-client-tracking');
fs.rmSync(tmpDir, { recursive: true, force: true });
fs.mkdirSync(tmpDir, { recursive: true });
fs.mkdirSync(path.join(tmpDir, 'routes'), { recursive: true });
const dbSource = fs.readFileSync(path.join(__dirname, 'db.js'), 'utf8')
  .replace(`path.join(__dirname, 'data')`, `path.join(__dirname, 'test-data')`);
fs.writeFileSync(path.join(tmpDir, 'db.js'), dbSource);
fs.cpSync(path.join(__dirname, 'middleware'), path.join(tmpDir, 'middleware'), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'routes', 'clientTracking.js'), path.join(tmpDir, 'routes', 'clientTracking.js'));

const { dbHelpers, default: db } = await import(pathToFileURL(path.join(tmpDir, 'db.js')));
const { adminRouter, publicRouter } = await import(pathToFileURL(path.join(tmpDir, 'routes/clientTracking.js')));

const people = [
  ['manager', 9201, 'manager'],
  ['pm', 9202, 'member'],
  ['member', 9203, 'member'],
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

const projectA = dbHelpers.addProject({
  name: 'Public Campaign Alpha',
  brand: 'Alpha',
  status: 'active',
  created_by: ids.manager,
  primary_project_manager_id: ids.pm,
  project_value: 1234567,
  project_number: 'PRJ-CLIENT-A',
});
const projectB = dbHelpers.addProject({
  name: 'Secret Internal Beta',
  brand: 'Beta',
  status: 'active',
  created_by: ids.manager,
  project_number: 'PRJ-CLIENT-B',
});
dbHelpers.addStep({ project_id: projectA.id, name: 'Approved creative', status: 'completed' });
dbHelpers.addStep({ project_id: projectA.id, name: 'Field installation', status: 'blocked' });
dbHelpers.addStep({ project_id: projectB.id, name: 'Secret Client Project Step', status: 'completed' });

db.data.files = [{ id: 1, file_id: 'client-sheet', file_name: 'Client Sheet', file_type: 'Google Sheet', mime_type: 'text/csv', records_count: 1 }];
const manualLocation = {
  id: 347,
  file_id: 1,
  row_index: 0,
  data: { name: 'Manual Client Location', type: 'catchment', latitude: 13.0050, longitude: 77.5870, is_active: true },
  created_at: new Date().toISOString(),
};
db.data.records = [manualLocation];

const deliveryA = dbHelpers.addDelivery({
  project_id: projectA.id,
  delivery_number: 'DEL-CLIENT-001',
  notes: 'secret-internal-delivery-note',
});
const routeA1 = dbHelpers.addRoute({
  delivery_id: deliveryA.id,
  route_number: 'RT-CLIENT-001',
  route_status: 'in_transit',
  driver_name: 'Secret Driver One',
});
dbHelpers.addStop({ route_id: routeA1.id, sequence_no: 1, latitude_snapshot: 12.9716, longitude_snapshot: 77.5946, receiver_phone: '9999999999' });
dbHelpers.addStop({ route_id: routeA1.id, sequence_no: 2, latitude_snapshot: 12.9698, longitude_snapshot: 77.75 });
dbHelpers.addStop({ route_id: routeA1.id, sequence_no: 3, latitude_snapshot: null, longitude_snapshot: null });
const deliveredStop = dbHelpers.addStop({
  route_id: routeA1.id,
  sequence_no: 4,
  latitude_snapshot: 12.9250,
  longitude_snapshot: 77.5938,
  status: 'delivered',
});
dbHelpers.addProof({
  delivery_stop_id: deliveredStop.id,
  file_url: '/uploads/client-proof-test.jpg',
  status: 'active',
  verification_status: 'verified',
  uploaded_by_name: 'Secret Uploader',
  file_hash: 'secret-proof-hash',
});

const deliveryB = dbHelpers.addDelivery({
  project_id: projectA.id,
  delivery_number: 'DEL-CLIENT-002',
});
const routeB1 = dbHelpers.addRoute({
  delivery_id: deliveryB.id,
  route_number: 'RT-CLIENT-002',
  route_status: 'delivered',
  driver_name: 'Secret Driver Two',
});
dbHelpers.addStop({ route_id: routeB1.id, sequence_no: 1, latitude_snapshot: 12.8456, longitude_snapshot: 77.6602 });
dbHelpers.addStop({ route_id: routeB1.id, sequence_no: 2, latitude_snapshot: 13.0358, longitude_snapshot: 77.597 });
dbHelpers.addStop({ route_id: routeB1.id, sequence_no: 3, location_id: manualLocation.id, latitude_snapshot: null, longitude_snapshot: null });

const app = express();
app.use(express.json());
app.use('/api/admin/projects', adminRouter);
app.use('/api/client-tracking', publicRouter);
const server = app.listen(0);
await new Promise((resolve) => server.once('listening', resolve));
const base = `http://127.0.0.1:${server.address().port}`;

let pass = 0;
let fail = 0;
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log('  OK  ' + name); }
  else { fail++; console.log('  FAIL ' + name + (detail ? ' -> ' + detail : '')); }
};
async function call(method, route, { role, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (role) headers.Authorization = 'Bearer ' + tokens[role];
  const res = await fetch(base + route, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const raw = await res.text();
  let parsed = null;
  try { parsed = raw ? JSON.parse(raw) : {}; } catch (error) { parsed = { error: error.message }; }
  return { status: res.status, body: parsed, raw, headers: res.headers };
}
const tokenFromUrl = (url) => decodeURIComponent(String(url || '').split('/track/')[1] || '');

const deniedRead = await call('GET', `/api/admin/projects/${projectA.id}/client-tracking`, { role: 'member' });
check('non-manager non-PM cannot read tracking link', deniedRead.status === 403, JSON.stringify(deniedRead.body));
const deniedWrite = await call('POST', `/api/admin/projects/${projectA.id}/client-tracking`, { role: 'member', body: {} });
check('non-manager non-PM cannot generate tracking link', deniedWrite.status === 403, JSON.stringify(deniedWrite.body));

const initial = await call('GET', `/api/admin/projects/${projectA.id}/client-tracking`, { role: 'manager' });
check('manager can read empty tracking state', initial.status === 200 && initial.body.link === null, JSON.stringify(initial.body));

const generated = await call('POST', `/api/admin/projects/${projectA.id}/client-tracking`, { role: 'pm', body: { expires_in_days: 7 } });
const link = generated.body.link || {};
const token = tokenFromUrl(link.url);
check('assigned PM can generate a client tracking link', generated.status === 200 && /\/track\/ctl_/.test(link.url || ''), JSON.stringify(generated.body));
check('admin summary never returns token hash', !JSON.stringify(generated.body).includes('token_hash'));
check('generated link has an expiry', !!link.expires_at, JSON.stringify(link));

const duplicate = await call('POST', `/api/admin/projects/${projectA.id}/client-tracking`, { role: 'pm', body: {} });
check('only one active link is allowed', duplicate.status === 409 && duplicate.body.code === 'link_exists', JSON.stringify(duplicate.body));

const publicView = await call('GET', `/api/client-tracking/${encodeURIComponent(token)}`);
check('public link works without authentication', publicView.status === 200 && publicView.body.success === true, JSON.stringify(publicView.body).slice(0, 250));
check('public response contains only process name and status', Array.isArray(publicView.body.process) && publicView.body.process.length === 2 && publicView.body.process.every((row) => Object.keys(row).sort().join(',') === 'name,status'), JSON.stringify(publicView.body.process));
check('internal step statuses are mapped to client statuses', publicView.body.process?.[0]?.status === 'completed' && publicView.body.process?.[1]?.status === 'pending', JSON.stringify(publicView.body.process));
check('all routes from all deliveries appear on the shared map', publicView.body.routes?.length === 2 && publicView.body.routes.every((route) => Array.isArray(route.stops)), JSON.stringify(publicView.body.routes));
check('mapped stops use coordinates with sequence numbers', publicView.body.routes?.flatMap((r) => r.stops).length === 6 && publicView.body.routes?.[0]?.stops?.[0]?.latitude === 12.9716 && publicView.body.routes?.[0]?.stops?.[0]?.sequence === 1, JSON.stringify(publicView.body.routes));
check('delivered stop with attached proof exposes a safe photo URL', publicView.body.routes?.[0]?.stops?.[2]?.delivered === true && publicView.body.routes?.[0]?.stops?.[2]?.proof_url === '/uploads/client-proof-test.jpg', JSON.stringify(publicView.body.routes?.[0]?.stops?.[2]));
check('stops inherit stored location coordinates when snapshots are missing', publicView.body.routes?.[1]?.stops?.length === 3 && publicView.body.routes?.[1]?.stops?.[2]?.latitude === 13.0050 && publicView.body.routes?.[1]?.stops?.[2]?.longitude === 77.5870, JSON.stringify(publicView.body.routes?.[1]));
check('route statuses are mapped to client statuses', publicView.body.routes?.[0]?.status === 'in_progress' && publicView.body.routes?.[1]?.status === 'completed', JSON.stringify(publicView.body.routes));
check('stops with no usable coordinates anywhere are skipped', !publicView.raw.includes('null'));
const forbidden = ['secret-internal-delivery-note', 'Secret Driver', '9999999999', 'Secret Client Project Step', 'PRJ-CLIENT-A', '1234567', 'token_hash', 'Secret Uploader', 'secret-proof-hash', token];
check('public response leaks no internal, financial, staff, or token data', forbidden.every((value) => !publicView.raw.includes(value)), publicView.raw.slice(0, 400));
check('public endpoint is noindex and no-store', String(publicView.headers.get('x-robots-tag')).includes('noindex') && String(publicView.headers.get('cache-control')).includes('no-store'));
check('public access is counted internally', dbHelpers.getClientTrackingLinkById(link.id)?.access_count === 1 && !!dbHelpers.getClientTrackingLinkById(link.id)?.last_accessed_at);
check('public access log does not include IP addresses', dbHelpers.getClientTrackingLinks(projectA.id).length === 1 && Object.keys(dbHelpers.getClientTrackingLinks(projectA.id)[0]).every((key) => !key.toLowerCase().includes('ip')));

const invalid = await call('GET', '/api/client-tracking/ctl_not-a-real-token');
check('invalid token has a distinct unavailable message', invalid.status === 404 && invalid.body.message === 'Project Tracking Link Unavailable', JSON.stringify(invalid.body));

const regenerated = await call('POST', `/api/admin/projects/${projectA.id}/client-tracking/regenerate`, { role: 'pm', body: {} });
const regeneratedToken = tokenFromUrl(regenerated.body.link?.url);
check('regenerate issues a new active link', regenerated.status === 200 && regeneratedToken !== token, JSON.stringify(regenerated.body));
const oldAfterRegenerate = await call('GET', `/api/client-tracking/${encodeURIComponent(token)}`);
check('regeneration revokes the previous link', oldAfterRegenerate.status === 410 && oldAfterRegenerate.body.message === 'Project Tracking Link Revoked', JSON.stringify(oldAfterRegenerate.body));
const newAfterRegenerate = await call('GET', `/api/client-tracking/${encodeURIComponent(regeneratedToken)}`);
check('regenerated link works immediately', newAfterRegenerate.status === 200, JSON.stringify(newAfterRegenerate.body).slice(0, 200));

const revoked = await call('POST', `/api/admin/projects/${projectA.id}/client-tracking/revoke`, { role: 'pm', body: {} });
check('PM can revoke the active link', revoked.status === 200 && revoked.body.link?.status === 'revoked', JSON.stringify(revoked.body));
const revokedView = await call('GET', `/api/client-tracking/${encodeURIComponent(regeneratedToken)}`);
check('revoked link has a distinct revoked message', revokedView.status === 410 && revokedView.body.message === 'Project Tracking Link Revoked', JSON.stringify(revokedView.body));

const third = await call('POST', `/api/admin/projects/${projectA.id}/client-tracking`, { role: 'manager', body: {} });
const thirdToken = tokenFromUrl(third.body.link?.url);
const latest = dbHelpers.getLatestClientTrackingLink(projectA.id);
dbHelpers.updateClientTrackingLink(latest.id, { expires_at: new Date(Date.now() - 1000).toISOString() });
const expired = await call('GET', `/api/client-tracking/${encodeURIComponent(thirdToken)}`);
check('expired link has a distinct expired message', expired.status === 410 && expired.body.message === 'Project Tracking Link Expired', JSON.stringify(expired.body));

await new Promise((resolve) => server.close(resolve));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
