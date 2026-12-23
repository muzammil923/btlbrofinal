import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const tmpDir = path.join(__dirname, '.test-run-categories');
fs.rmSync(tmpDir, { recursive: true, force: true });
fs.mkdirSync(tmpDir, { recursive: true });
fs.mkdirSync(path.join(tmpDir, 'routes'), { recursive: true });
const dbSource = fs.readFileSync(path.join(__dirname, 'db.js'), 'utf8')
  .replace(`path.join(__dirname, 'data')`, `path.join(__dirname, 'test-data')`);
fs.writeFileSync(path.join(tmpDir, 'db.js'), dbSource);
fs.cpSync(path.join(__dirname, 'middleware'), path.join(tmpDir, 'middleware'), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'routes', 'categories.js'), path.join(tmpDir, 'routes', 'categories.js'));
fs.copyFileSync(path.join(__dirname, 'routes', 'projects.js'), path.join(tmpDir, 'routes', 'projects.js'));

const { dbHelpers, default: db } = await import(pathToFileURL(path.join(tmpDir, 'db.js')));
const { default: categoriesRouter } = await import(pathToFileURL(path.join(tmpDir, 'routes/categories.js')));
const { default: projectsRouter } = await import(pathToFileURL(path.join(tmpDir, 'routes/projects.js')));

const tokens = {};
db.data.users = [];
db.data.sessions = [];
for (const [key, id, role] of [['manager', 9301, 'manager'], ['member', 9302, 'member']]) {
  db.data.users.push({ id, name: `Test ${key}`, email: `${key}@test.local`, role, is_team: true, is_active: true });
  tokens[key] = `tok_${key}`;
  db.data.sessions.push({
    token: tokens[key], user_id: id,
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 864e5).toISOString(),
  });
}

const app = express();
app.use(express.json());
app.use('/api/admin/categories', categoriesRouter);
app.use('/api/admin/projects', projectsRouter);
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
  return { status: res.status, body: parsed };
}

const deniedRead = await call('GET', '/api/admin/categories', { role: 'member' });
check('non-manager cannot read categories', deniedRead.status === 403, JSON.stringify(deniedRead.body));
const deniedWrite = await call('POST', '/api/admin/categories', { role: 'member', body: { name: 'Printing' } });
check('non-manager cannot add categories', deniedWrite.status === 403, JSON.stringify(deniedWrite.body));

const initial = await call('GET', '/api/admin/categories', { role: 'manager' });
check('manager can read an empty category list', initial.status === 200 && Array.isArray(initial.body.categories) && initial.body.categories.length === 0, JSON.stringify(initial.body));

const created = await call('POST', '/api/admin/categories', { role: 'manager', body: { name: 'Printing', description: 'Print and fabrication work' } });
check('manager can add a category', created.status === 200 && created.body.category?.name === 'Printing', JSON.stringify(created.body));
const duplicate = await call('POST', '/api/admin/categories', { role: 'manager', body: { name: 'printing' } });
check('duplicate category names are rejected', duplicate.status === 409, JSON.stringify(duplicate.body));
const missingName = await call('POST', '/api/admin/categories', { role: 'manager', body: { name: '   ' } });
check('blank category names are rejected', missingName.status === 400, JSON.stringify(missingName.body));

const second = await call('POST', '/api/admin/categories', { role: 'manager', body: { name: 'Digital Notification', description: 'WhatsApp, SMS and email sends' } });
check('a second category can be added', second.status === 200 && second.body.category?.status === 'active', JSON.stringify(second.body));

const projectCreated = await call('POST', '/api/admin/projects', { role: 'manager', body: { name: 'Category Campaign', category_id: created.body.category.id } });
check('new project stores the selected category', projectCreated.status === 200 && projectCreated.body.project?.category_id === created.body.category.id && projectCreated.body.project?.category === 'Printing', JSON.stringify(projectCreated.body.project));
const invalidCategory = await call('POST', '/api/admin/projects', { role: 'manager', body: { name: 'Bad Category Campaign', category_id: 9999 } });
check('unknown project category is rejected', invalidCategory.status === 400 && invalidCategory.body.error === 'Selected category not found', JSON.stringify(invalidCategory.body));

const listed = await call('GET', '/api/admin/categories', { role: 'manager' });
check('categories are listed alphabetically', listed.status === 200 && listed.body.categories.map((row) => row.name).join('|') === 'Digital Notification|Printing', JSON.stringify(listed.body.categories));

const updated = await call('PUT', `/api/admin/categories/${created.body.category.id}`, { role: 'manager', body: { status: 'inactive' } });
check('category status can be changed', updated.status === 200 && updated.body.category?.status === 'inactive', JSON.stringify(updated.body));
const renamed = await call('PUT', `/api/admin/categories/${created.body.category.id}`, { role: 'manager', body: { name: 'Print & Fabrication' } });
check('category name can be changed without losing status', renamed.status === 200 && renamed.body.category?.name === 'Print & Fabrication' && renamed.body.category?.status === 'inactive', JSON.stringify(renamed.body));

const deleted = await call('DELETE', `/api/admin/categories/${second.body.category.id}`, { role: 'manager' });
check('category can be deleted', deleted.status === 200, JSON.stringify(deleted.body));
const missing = await call('DELETE', `/api/admin/categories/${second.body.category.id}`, { role: 'manager' });
check('deleting a missing category returns 404', missing.status === 404, JSON.stringify(missing.body));

server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
