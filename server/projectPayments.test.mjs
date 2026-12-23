import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const tmpDir = path.join(__dirname, '.test-run-project-payments');
fs.rmSync(tmpDir, { recursive: true, force: true });
fs.mkdirSync(tmpDir, { recursive: true });
fs.mkdirSync(path.join(tmpDir, 'routes'), { recursive: true });

const dbSource = fs.readFileSync(path.join(__dirname, 'db.js'), 'utf8')
  .replace(`path.join(__dirname, 'data')`, `path.join(__dirname, 'test-data')`);
fs.writeFileSync(path.join(tmpDir, 'db.js'), dbSource);
fs.cpSync(path.join(__dirname, 'middleware'), path.join(tmpDir, 'middleware'), { recursive: true });
fs.cpSync(path.join(__dirname, 'services'), path.join(tmpDir, 'services'), { recursive: true });
for (const f of ['projectPayments.js', 'projects.js', 'upiPayments.js']) {
  fs.copyFileSync(path.join(__dirname, 'routes', f), path.join(tmpDir, 'routes', f));
}

const { dbHelpers, default: db } = await import(pathToFileURL(path.join(tmpDir, 'db.js')));
const projectPaymentsRouter = (await import(pathToFileURL(path.join(tmpDir, 'routes/projectPayments.js')))).default;
const projectsRouter = (await import(pathToFileURL(path.join(tmpDir, 'routes/projects.js')))).default;
const upiPaymentsRouter = (await import(pathToFileURL(path.join(tmpDir, 'routes/upiPayments.js')))).default;

const people = [
  ['manager', 9001, 'manager'],
  ['muzammil', 9002, 'member'],
  ['ayesha', 9003, 'member'],
  ['rohan', 9004, 'member'],
  ['unassigned', 9005, 'member'],
];
const tokens = {};
for (const [key, id, role] of people) {
  db.data.users = db.data.users || [];
  db.data.sessions = db.data.sessions || [];
  db.data.users.push({ id, name: key[0].toUpperCase() + key.slice(1), email: `${key}@test.local`, role, is_team: true, is_active: true });
  tokens[key] = `tok_${key}`;
  db.data.sessions.push({
    token: tokens[key], user_id: id,
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 864e5).toISOString(),
  });
}
db.data.vendors = [{ id: 1, name: 'Print House', is_active: true }];
db.data.payments = [];
db.data.payment_audit = [];
db.data.project_team = [];
db.data.project_activity = [];
await db.write();

const app = express();
app.use(express.json());
app.use('/api/admin/payments', upiPaymentsRouter);
app.use('/api/admin/project-payments', projectPaymentsRouter);
app.use('/api/admin/projects', projectsRouter);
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
  return { status: res.status, body: await res.json() };
}
const pay = (role, body) => call('POST', '/api/admin/payments/send', {
  role,
  body: {
    vpa: 'payee@okaxis', payee_name: 'Payee', mode: 'approval',
    note: 'Traced project payment', payment_date: '2026-02-01',
    ...body,
  },
});
const settle = (role, id) => call('POST', `/api/admin/project-payments/${id}/reconcile`, { role, body: { status: 'paid' } });

const decathlon = dbHelpers.addProject({ name: 'Decathlon Activation', brand: 'Decathlon', status: 'active', created_by: 9001 });
dbHelpers.setProjectTeam(decathlon.id, [9003, 9004], { id: 9001, name: 'Manager' });
const vendorPayment = { payment_type: 'vendor_payment', vendor_id: 1 };
const directPayment = (paid_to) => ({ payment_type: 'direct_expense', paid_to });

console.log('\n== Decathlon Activation: one engine, several payers ==');
const btl = await pay('manager', {
  project_id: decathlon.id, payment_source: 'btlbro_account', amount: 30000,
  purpose: 'Stage fabrication', ...vendorPayment,
});
const ayesha = await pay('manager', {
  project_id: decathlon.id, payment_source: 'team_member', paid_by_member_id: 9003, amount: 20000,
  purpose: 'Print and mounting', ...vendorPayment,
});
const rohan = await pay('manager', {
  project_id: decathlon.id, payment_source: 'team_member', paid_by_member_id: 9004, amount: 7000,
  purpose: 'Local transport', ...directPayment('City Carrier'),
});
for (const [label, r] of [['BTLbro', btl], ['Ayesha', ayesha], ['Rohan', rohan]]) {
  check(`${label} payment created in master ledger`, r.status === 200 && r.body.payment?.id, String(r.status) + JSON.stringify(r.body).slice(0, 100));
  check(`${label} payment starts awaiting confirmation`, r.body.payment?.status === 'awaiting', JSON.stringify(r.body.payment || {}));
}
check('created_by is not used as the payer',
  ayesha.body.payment?.created_by === 9001 && ayesha.body.payment?.paid_by_member_id === 9003,
  JSON.stringify(ayesha.body.payment || {}));
check('actual payer is not fabricated from the logged-in actor',
  ayesha.body.payment?.payer_account_owner_verified === false && ayesha.body.payment?.actual_payer === null,
  JSON.stringify(ayesha.body.payment || {}));
check('team-member payment starts pending reimbursement', ayesha.body.payment?.reimbursement_status === 'pending');
check('BTLbro payment has no reimbursement and no payer member',
  btl.body.payment?.reimbursement_status === 'not_applicable' && btl.body.payment?.paid_by_member_id === null);

const ledger = await call('GET', `/api/admin/payments/ledger?project_id=${decathlon.id}`, { role: 'manager' });
check('master ledger exposes the same three rows', ledger.body.total === 3, JSON.stringify(ledger.body));

for (const id of [btl.body.payment.id, ayesha.body.payment.id, rohan.body.payment.id]) await settle('manager', id);
const decList = await call('GET', `/api/admin/project-payments?project_id=${decathlon.id}`, { role: 'manager' });
const dec = decList.body.summary || {};
check('Decathlon confirmed total is 57000', dec.total === 57000, JSON.stringify(dec));
check('team members paid 27000', dec.by_source?.team_member === 27000, JSON.stringify(dec.by_source));
check('BTLbro account paid 30000', dec.by_source?.btlbro_account === 30000, JSON.stringify(dec.by_source));
check('vendor payments total 50000', dec.by_type?.vendor_payment === 50000, JSON.stringify(dec.by_type));
check('direct expenses total 7000', dec.by_type?.direct_expense === 7000, JSON.stringify(dec.by_type));
check('pending reimbursement is 27000', dec.pending_team_reimbursement === 27000, JSON.stringify(dec));

const decFin = await call('GET', `/api/admin/project-payments/projects/${decathlon.id}`, { role: 'manager' });
const fin = decFin.body.financials || {};
check('financials expose both source and type views',
  fin.total_cost === 57000 && fin.btlbro_account_payments === 30000 && fin.team_member_payments === 27000
  && fin.vendor_payments === 50000 && fin.direct_expenses === 7000, JSON.stringify(fin));
check('financials group team expenses by member',
  fin.payment_breakdown?.team_members_detail?.length === 2
  && fin.payment_breakdown.team_members_detail.some((m) => m.member_id === 9003 && m.amount === 20000),
  JSON.stringify(fin.payment_breakdown?.team_members_detail));
check('reports do not double count the 57000', fin.total_cost === fin.vendor_payments + fin.direct_expenses, JSON.stringify(fin));

const teamExpenses = await call('GET', '/api/admin/project-payments/team-expenses', { role: 'manager' });
check('team expenses roll up by member',
  teamExpenses.body.total_paid === 27000 && teamExpenses.body.members.length === 2,
  JSON.stringify(teamExpenses.body.members));

console.log('\n== Muzammil: three projects, one member total ==');
const projects = [];
for (const name of ['Project A', 'Project B', 'Project C']) {
  const p = dbHelpers.addProject({ name, created_by: 9001 });
  dbHelpers.setProjectTeam(p.id, [9002], { id: 9001, name: 'Manager' });
  projects.push(p);
}
const muzRows = [
  { project: projects[0], amount: 5000, ...directPayment('Flex printer'), date: '2026-03-01' },
  { project: projects[1], amount: 8000, ...vendorPayment, date: '2026-03-02' },
  { project: projects[2], amount: 2500, ...directPayment('Courier'), date: '2026-03-03' },
];
for (const row of muzRows) {
  const r = await pay('muzammil', {
    project_id: row.project.id, amount: row.amount, payment_date: row.date,
    purpose: `Expense for ${row.project.name}`, ...row,
  });
  check(`Muzammil records ${row.amount} on ${row.project.name}`,
    r.status === 200 && r.body.payment?.paid_by_member_id === 9002,
    String(r.status) + JSON.stringify(r.body).slice(0, 100));
  await settle('manager', r.body.payment.id);
}
const muz = await call('GET', '/api/admin/project-payments/members/9002', { role: 'manager' });
check('Muzammil total across A/B/C is 15500', muz.body.totals?.total === 15500, JSON.stringify(muz.body.totals));
const muzOwn = await call('GET', '/api/admin/project-payments/members/9002', { role: 'muzammil' });
check('Muzammil can see his own member view', muzOwn.status === 200);
const assignedList = await call('GET', '/api/admin/projects', { role: 'muzammil' });
check('assigned member sees only assigned projects',
  assignedList.status === 200 && assignedList.body.projects?.length === 3
  && assignedList.body.projects.every((p) => projects.some((ap) => ap.id === p.id)),
  JSON.stringify(assignedList.body.projects?.map((p) => p.id)));
const unassignedList = await call('GET', '/api/admin/projects', { role: 'unassigned' });
check('unassigned member sees no projects',
  unassignedList.status === 200 && unassignedList.body.projects?.length === 0,
  JSON.stringify(unassignedList.body));

console.log('\n== Authorization, reimbursement and proof ==');
const denied = await pay('unassigned', {
  project_id: decathlon.id, amount: 100, payment_date: '2026-04-01',
  purpose: 'Not my project', ...directPayment('Someone'),
});
check('unassigned member cannot send a project payment', denied.status === 403, String(denied.status));
const selfDenied = await pay('muzammil', {
  project_id: projects[0].id, paid_by_member_id: 9003, amount: 100,
  payment_date: '2026-04-01', purpose: 'Someone else payment', ...directPayment('Someone'),
});
check('member cannot record a payment for another member', selfDenied.status === 403, String(selfDenied.status));
const reimburse = await call('POST', `/api/admin/project-payments/${ayesha.body.payment.id}/reimbursement`, {
  role: 'manager', body: { reimbursement_status: 'paid' },
});
check('manager can settle a reimbursement', reimburse.status === 200 && reimburse.body.payment?.reimbursement_status === 'paid');
const reimburseDenied = await call('POST', `/api/admin/project-payments/${rohan.body.payment.id}/reimbursement`, {
  role: 'rohan', body: { reimbursement_status: 'paid' },
});
check('member cannot reimburse themselves', reimburseDenied.status === 403, String(reimburseDenied.status));
const proof = await pay('manager', {
  project_id: decathlon.id, payment_source: 'btlbro_account', amount: 1000,
  payment_date: '2026-04-02', purpose: 'Receipt upload',
  payment_proof: { url: '/uploads/receipt.pdf', name: 'receipt.pdf', type: 'application/pdf' },
  ...directPayment('Vendor desk'),
});
check('proof upload is stored on the master payment', proof.body.payment?.proof_uploaded === true);
await settle('manager', proof.body.payment.id);
const verified = await call('POST', `/api/admin/project-payments/${proof.body.payment.id}/verify-proof`, { role: 'manager', body: {} });
check('manager can verify proof', verified.body.payment?.proof_verified === true && verified.body.payment?.verified_by === 9001);
const audit = await call('GET', `/api/admin/project-payments/${ayesha.body.payment.id}/audit`, { role: 'manager' });
check('audit trail records create and reimbursement',
  audit.body.audit?.some((a) => a.action === 'payment_created')
  && audit.body.audit?.some((a) => a.action === 'reimbursement_updated'),
  JSON.stringify(audit.body.audit));

await new Promise((resolve) => server.close(resolve));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
