import React, { useState } from 'react';
import { c, ui, fmtDate, Badge, Button, Field, inputStyle, selectStyle, textareaStyle, SectionCard, ResponseBanner, TwoCol, Grid, isManager, canApprove } from './ui.jsx';
import {
  createWorkflowRecee, assignWorkflowRecee, submitWorkflowRecee, reviewWorkflowRecee,
  saveWorkflowLocations, saveWorkflowLocation,
  assignWorkflowPM, assignWorkflowStaff, updateWorkflowAssignmentStatus, getWorkflowAssignmentHistory,
} from '../../api.js';

const DEFAULT_CHECKLIST = [
  { key: 'permission', label: 'Permission / society approval obtained', checked: false, note: '' },
  { key: 'branding_area', label: 'Branding area measured and photographed', checked: false, note: '' },
  { key: 'power', label: 'Power source available', checked: false, note: '' },
  { key: 'logistics', label: 'Material storage and logistics verified', checked: false, note: '' },
  { key: 'access', label: 'Entry / access timings confirmed', checked: false, note: '' },
];

export function ReceeView({ booking, team, staff, onUpdated }) {
  const projectId = booking?.project?.id;
  const [receeId, setReceeId] = useState(null);
  const [form, setForm] = useState({ location_id: '', contact_name: '', contact_phone: '', scheduled_at: '', permission_requirements: '', site_photos: '', measurements: '', branding_feasibility: '', power_requirements: '', logistics_requirements: '', access_requirements: '', final_report: '', checklist: DEFAULT_CHECKLIST });
  const [assignForm, setAssignForm] = useState({ operations_executive_id: '', scheduled_at: '', permission_requirements: '' });
  const [reviewNotes, setReviewNotes] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState(null);

  if (!projectId) return <SectionCard title="RECCE & Operations" subtitle="Select a project to manage site inspections."><div style={{ color: c.muted, fontSize: 13 }}>No project selected.</div></SectionCard>;
  const recee = booking.recee || [];
  const locations = booking.locations || [];
  const opsTeam = team.filter((m) => ['ops_executive', 'recee', 'ops_manager', 'manager', 'super_admin', 'bdm'].includes(m.role));
  const editing = recee.find((r) => Number(r.id) === Number(receeId)) || recee[0] || null;

  function startEdit(item) {
    setReceeId(item.id);
    setForm({
      location_id: item.location_id || '',
      contact_name: item.contact_name || '',
      contact_phone: item.contact_phone || '',
      scheduled_at: item.scheduled_at ? String(item.scheduled_at).slice(0, 16) : '',
      permission_requirements: item.permission_requirements || '',
      site_photos: (item.site_photos || []).join('\n'),
      measurements: item.measurements ? JSON.stringify(item.measurements, null, 2) : '',
      branding_feasibility: item.branding_feasibility || '',
      power_requirements: item.power_requirements || '',
      logistics_requirements: item.logistics_requirements || '',
      access_requirements: item.access_requirements || '',
      final_report: item.final_report || '',
      checklist: item.checklist?.length ? item.checklist : DEFAULT_CHECKLIST,
    });
  }

  async function run(fn, message) {
    setBusy(true); setNotice(''); setError('');
    try { await fn(); setNotice(message); await onUpdated(); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  }

  async function submitNewRecee(e) {
    e.preventDefault();
    const payload = {
      ...form,
      site_photos: form.site_photos.split('\n').map((s) => s.trim()).filter(Boolean),
      measurements: form.measurements ? (() => { try { return JSON.parse(form.measurements); } catch { return {}; } })() : {},
      checklist: form.checklist,
    };
    await run(async () => {
      const res = await createWorkflowRecee(projectId, payload);
      startEdit(res.recee);
    }, 'RECCE request created');
  }

  async function submitInspection(item) {
    const payload = {
      ...form,
      site_photos: form.site_photos.split('\n').map((s) => s.trim()).filter(Boolean),
      measurements: form.measurements ? (() => { try { return JSON.parse(form.measurements); } catch { return {}; } })() : {},
      checklist: form.checklist.map((c) => ({ ...c, checked: !!c.checked })),
    };
    await run(() => submitWorkflowRecee(projectId, item.id, payload), 'RECCE submitted for review');
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <ResponseBanner notice={notice} error={error} />
      <SectionCard title={`RECCE inspections · ${booking.project.name || projectId}`} subtitle="Create, assign, inspect, review, approve or request corrections."
        actions={<Button variant="primary" onClick={() => { setReceeId('new'); setForm({ location_id: '', contact_name: '', contact_phone: '', scheduled_at: '', permission_requirements: '', site_photos: '', measurements: '', branding_feasibility: '', power_requirements: '', logistics_requirements: '', access_requirements: '', final_report: '', checklist: DEFAULT_CHECKLIST }); }}>New RECCE request</Button>}>
        {recee.length ? <div style={{ overflowX: 'auto' }}><table style={ui.table}>
          <thead><tr><th style={ui.th}>Location</th><th style={ui.th}>Operations executive</th><th style={ui.th}>Scheduled</th><th style={ui.th}>Photos</th><th style={ui.th}>Status</th><th style={ui.thRight}>Actions</th></tr></thead>
          <tbody>{recee.map((r) => <tr key={r.id}>
            <td style={ui.td}><strong>{r.location_name || `RECCE #${r.id}`}</strong></td>
            <td style={ui.td}>{r.operations_executive_name || 'Unassigned'}</td>
            <td style={ui.td}>{fmtDate(r.scheduled_at)}</td>
            <td style={ui.td}>{r.site_photos?.length || 0}</td>
            <td style={ui.td}><Badge status={r.status} /></td>
            <td style={ui.tdRight}><Button onClick={() => startEdit(r)}>Open</Button></td>
          </tr>)}</tbody>
        </table></div> : <div style={{ color: c.muted, fontSize: 13 }}>No RECCE inspections yet. Create one to begin site verification.</div>}
      </SectionCard>

      {receeId === 'new' && (
        <SectionCard title="New RECCE request">
          <form onSubmit={submitNewRecee} style={{ display: 'grid', gap: 14 }}>
            <Grid min={200}>
              <Field label="Location"><select style={selectStyle} value={form.location_id} onChange={(e) => setForm({ ...form, location_id: e.target.value })}>
                <option value="">Select location…</option>{locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select></Field>
              <Field label="Site contact name"><input style={inputStyle} value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} /></Field>
              <Field label="Contact phone"><input style={inputStyle} value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} /></Field>
              <Field label="Scheduled at"><input type="datetime-local" style={inputStyle} value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} /></Field>
            </Grid>
            <Field label="Assigned Operations executive"><select style={selectStyle} value={assignForm.operations_executive_id} onChange={(e) => setAssignForm({ ...assignForm, operations_executive_id: e.target.value })}>
              <option value="">Assign on creation…</option>{opsTeam.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.role})</option>)}
            </select></Field>
            <Field label="Permission requirements"><textarea style={textareaStyle} value={form.permission_requirements} onChange={(e) => setForm({ ...form, permission_requirements: e.target.value })} /></Field>
            <div style={{ display: 'flex', gap: 8 }}><Button variant="primary" disabled={busy}>Create request</Button><Button onClick={() => setReceeId(null)}>Cancel</Button></div>
          </form>
        </SectionCard>
      )}

      {editing && receeId !== 'new' && (
        <TwoCol>
          <SectionCard title={`RECCE #${editing.id} · ${editing.location_name || ''}`} subtitle={`Status: ${editing.status} · Executive: ${editing.operations_executive_name || 'Unassigned'}`}>
            <div style={{ display: 'grid', gap: 12 }}>
              {canApprove(staff) && ['pending_assignment', 'correction_requested'].includes(editing.status) && (
                <div style={{ padding: 12, borderRadius: 10, background: c.sunken }}>
                  <div style={{ fontWeight: 650, fontSize: 12.5, marginBottom: 8 }}>Assign Operations executive</div>
                  <Grid min={160}>
                    <Field label="Executive"><select style={selectStyle} value={assignForm.operations_executive_id} onChange={(e) => setAssignForm({ ...assignForm, operations_executive_id: e.target.value })}>
                      <option value="">Choose…</option>{opsTeam.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select></Field>
                    <Field label="Schedule"><input type="datetime-local" style={inputStyle} value={assignForm.scheduled_at} onChange={(e) => setAssignForm({ ...assignForm, scheduled_at: e.target.value })} /></Field>
                  </Grid>
                  <Field label="Permission requirements"><input style={inputStyle} value={assignForm.permission_requirements} onChange={(e) => setAssignForm({ ...assignForm, permission_requirements: e.target.value })} /></Field>
                  <div style={{ marginTop: 8 }}><Button variant="primary" disabled={busy || !assignForm.operations_executive_id} onClick={() => run(() => assignWorkflowRecee(projectId, editing.id, assignForm), 'RECCE assigned')}>Assign & notify</Button></div>
                </div>
              )}

              {['assigned', 'scheduled', 'correction_requested'].includes(editing.status) && (
                <form onSubmit={(e) => { e.preventDefault(); submitInspection(editing); }} style={{ display: 'grid', gap: 12 }}>
                  <Grid min={180}>
                    <Field label="Site contact name"><input style={inputStyle} value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} /></Field>
                    <Field label="Contact phone"><input style={inputStyle} value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} /></Field>
                    <Field label="Scheduled at"><input type="datetime-local" style={inputStyle} value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} /></Field>
                  </Grid>
                  <Field label="Site photographs (one URL per line)"><textarea style={textareaStyle} value={form.site_photos} onChange={(e) => setForm({ ...form, site_photos: e.target.value })} /></Field>
                  <Field label="Measurements (JSON)"><textarea style={textareaStyle} value={form.measurements} onChange={(e) => setForm({ ...form, measurements: e.target.value })} placeholder='{"width_ft": 12, "height_ft": 8}' /></Field>
                  <Field label="Branding feasibility"><textarea style={textareaStyle} value={form.branding_feasibility} onChange={(e) => setForm({ ...form, branding_feasibility: e.target.value })} /></Field>
                  <Grid min={180}>
                    <Field label="Power requirements"><input style={inputStyle} value={form.power_requirements} onChange={(e) => setForm({ ...form, power_requirements: e.target.value })} /></Field>
                    <Field label="Logistics requirements"><input style={inputStyle} value={form.logistics_requirements} onChange={(e) => setForm({ ...form, logistics_requirements: e.target.value })} /></Field>
                    <Field label="Access requirements"><input style={inputStyle} value={form.access_requirements} onChange={(e) => setForm({ ...form, access_requirements: e.target.value })} /></Field>
                  </Grid>
                  <Field label="Inspection checklist">
                    <div style={{ display: 'grid', gap: 8 }}>
                      {(form.checklist || DEFAULT_CHECKLIST).map((item, i) => (
                        <div key={item.key} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
                          <input type="checkbox" checked={!!item.checked} onChange={(e) => setForm({ ...form, checklist: form.checklist.map((x, j) => j === i ? { ...x, checked: e.target.checked } : x) })} />
                          <span style={{ flex: 1 }}>{item.label}</span>
                          <input style={{ ...inputStyle, maxWidth: 180 }} placeholder="Note" value={item.note || ''} onChange={(e) => setForm({ ...form, checklist: form.checklist.map((x, j) => j === i ? { ...x, note: e.target.value } : x) })} />
                        </div>
                      ))}
                    </div>
                  </Field>
                  <Field label="Final RECCE report"><textarea style={textareaStyle} value={form.final_report} onChange={(e) => setForm({ ...form, final_report: e.target.value })} /></Field>
                  <Button variant="primary" disabled={busy}>Submit RECCE report</Button>
                </form>
              )}
              {editing.status === 'submitted' && <div style={{ color: c.body, fontSize: 12.5 }}>
                Submitted {fmtDate(editing.submitted_at)} with {editing.site_photos?.length || 0} photos, measurements: {JSON.stringify(editing.measurements || {})}.
              </div>}
            </div>
          </SectionCard>

          <SectionCard title="Review & approval" subtitle={editing.review_notes ? `Last review: ${editing.review_notes}` : 'Project Manager / RECCE Manager decision'}>
            {canApprove(staff) && ['submitted', 'under_review'].includes(editing.status) ? (
              <div style={{ display: 'grid', gap: 12 }}>
                <Field label="Review notes / correction instructions"><textarea style={textareaStyle} value={reviewNotes} onChange={(e) => setReviewNotes(e.target.value)} /></Field>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Button variant="primary" disabled={busy} onClick={() => run(() => reviewWorkflowRecee(projectId, editing.id, { decision: 'approve', notes: reviewNotes }), 'RECCE approved')}>Approve</Button>
                  <Button disabled={busy || !reviewNotes.trim()} onClick={() => run(() => reviewWorkflowRecee(projectId, editing.id, { decision: 'request_correction', notes: reviewNotes }), 'Correction requested')}>Request correction</Button>
                  <Button variant="danger" disabled={busy || !reviewNotes.trim()} onClick={() => run(() => reviewWorkflowRecee(projectId, editing.id, { decision: 'reject', notes: reviewNotes }), 'RECCE rejected')}>Reject</Button>
                </div>
              </div>
            ) : <div style={{ fontSize: 12.5, color: c.muted }}>Awaiting submission or no review permission.</div>}
            {editing.correction_notes && <div style={{ marginTop: 12, padding: 10, borderRadius: 10, background: c.dangerBg, color: c.dangerFg, fontSize: 12.5 }}>{editing.correction_notes}</div>}
            <div style={{ marginTop: 14, fontSize: 12, color: c.body }}>
              <strong>Location & contact</strong>
              <div>Contact: {editing.contact_name || '—'} · {editing.contact_phone || '—'}</div>
              <div>Address: {editing.address || '—'}</div>
              <div>Permissions: {editing.permission_requirements || '—'}</div>
            </div>
          </SectionCard>
        </TwoCol>
      )}
    </div>
  );
}

export function LocationsView({ booking, team, staff, onUpdated }) {
  const projectId = booking?.project?.id;
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (!projectId) return <SectionCard title="Location Management"><div style={{ color: c.muted, fontSize: 13 }}>Select a project to manage locations.</div></SectionCard>;
  const locations = booking.locations || [];
  const vendors = team.filter((m) => m.role === 'vendor' || m.designation?.toLowerCase().includes('vendor'));

  async function save(loc, patch) {
    setBusy(true); setError(''); setNotice('');
    try { await saveWorkflowLocation(projectId, loc.id, patch); setNotice(`${loc.name} updated`); await onUpdated(); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <ResponseBanner notice={notice} error={error} />
      <SectionCard title={`Location Management · ${booking.project.name || projectId}`} subtitle="Onboarding classification, permissions and vendor-managed coordination.">
        {locations.length ? <div style={{ display: 'grid', gap: 12 }}>
          {locations.map((loc) => (
            <div key={loc.id} style={{ border: `1px solid ${c.border}`, borderRadius: 12, padding: 14, display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <div><strong>{loc.name}</strong><div style={{ fontSize: 11.5, color: c.muted }}>{loc.address || loc.pincode || ''} · {loc.source || 'inhouse'}</div></div>
                <div style={{ display: 'flex', gap: 6 }}><Badge status={loc.classification} /><Badge status={loc.status} /></div>
              </div>
              <Grid min={170}>
                <Field label="Onboarding classification"><select disabled={busy} style={selectStyle} value={loc.classification || 'planned'}
                  onChange={(e) => save(loc, { classification: e.target.value, managed_by: e.target.value === 'vendor_managed' ? 'vendor' : loc.managed_by })}>
                  {['planned', 'classified', 'recee_pending', 'recee_approved', 'vendor_managed', 'ready', 'executed'].map((v) => <option key={v} value={v}>{v.replace('_', ' ')}</option>)}
                </select></Field>
                <Field label="Managed by"><select disabled={busy} style={selectStyle} value={loc.managed_by || 'inhouse'}
                  onChange={(e) => save(loc, { managed_by: e.target.value })}>
                  <option value="inhouse">In-house</option><option value="vendor">Vendor</option>
                </select></Field>
                <Field label="Vendor"><input disabled={busy} style={inputStyle} defaultValue={loc.vendor_name || ''} placeholder="Vendor name"
                  onBlur={(e) => { if (e.target.value !== (loc.vendor_name || '')) save(loc, { vendor_name: e.target.value }); }} /></Field>
                <Field label="Coordinator"><input disabled={busy} style={inputStyle} defaultValue={loc.coordinator_name || ''}
                  onBlur={(e) => { if (e.target.value !== (loc.coordinator_name || '')) save(loc, { coordinator_name: e.target.value }); }} /></Field>
                <Field label="Coordinator phone"><input disabled={busy} style={inputStyle} defaultValue={loc.coordinator_phone || ''}
                  onBlur={(e) => { if (e.target.value !== (loc.coordinator_phone || '')) save(loc, { coordinator_phone: e.target.value }); }} /></Field>
              </Grid>
            </div>
          ))}
        </div> : <div style={{ color: c.muted, fontSize: 13 }}>No locations attached to this project.</div>}
      </SectionCard>
    </div>
  );
}

export function TeamRolesView({ booking, team, workloads, staff, onUpdated }) {
  const projectId = booking?.project?.id;
  const [pmForm, setPmForm] = useState({ pm_id: '', primary: false, notes: '' });
  const [opsForm, setOpsForm] = useState({ assignee_id: '', assignment_type: 'operations_executive', location_id: '', notes: '' });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState(null);

  async function run(fn, message) {
    setBusy(true); setNotice(''); setError('');
    try { await fn(); setNotice(message); await onUpdated(); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  async function loadHistory() {
    if (!projectId) return;
    try { const res = await getWorkflowAssignmentHistory(projectId); setHistory(res.history); } catch (e) { setError(e.message); }
  }

  const pms = team.filter((m) => m.is_project_manager);
  const ops = team.filter((m) => m.is_operations_executive || m.role === 'recee');

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <ResponseBanner notice={notice} error={error} />
      <SectionCard title="Team & Roles" subtitle={`${pms.length} Project Managers · ${team.length} team members`}>
        <div style={{ overflowX: 'auto' }}><table style={ui.table}>
          <thead><tr><th style={ui.th}>Member</th><th style={ui.th}>Role</th><th style={ui.th}>Project Manager</th><th style={ui.thRight}>Active</th><th style={ui.thRight}>Completed</th><th style={ui.thRight}>Total</th></tr></thead>
          <tbody>{workloads.map((m) => <tr key={m.id}>
            <td style={ui.td}><strong>{m.name}</strong><div style={{ fontSize: 11.5, color: c.muted }}>{m.email}</div></td>
            <td style={ui.td}>{m.role.replace('_', ' ')}</td>
            <td style={ui.td}>{m.is_project_manager ? <Badge status="approved" label="PM" /> : '—'}</td>
            <td style={ui.tdRight}>{m.active || 0}</td>
            <td style={ui.tdRight}>{m.completed || 0}</td>
            <td style={ui.tdRight}>{m.total || 0}</td>
          </tr>)}</tbody>
        </table></div>
      </SectionCard>

      {projectId && isManager(staff) && (
        <TwoCol>
          <SectionCard title="Assign Project Manager" subtitle="Project Manager assignments, notifications and primary ownership.">
            <div style={{ display: 'grid', gap: 12 }}>
              <Field label="Project Manager"><select style={selectStyle} value={pmForm.pm_id} onChange={(e) => setPmForm({ ...pmForm, pm_id: e.target.value })}>
                <option value="">Select PM…</option>{pms.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.role})</option>)}
              </select></Field>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5 }}><input type="checkbox" checked={pmForm.primary} onChange={(e) => setPmForm({ ...pmForm, primary: e.target.checked })} /> Set as primary Project Manager</label>
              <Field label="Notes"><input style={inputStyle} value={pmForm.notes} onChange={(e) => setPmForm({ ...pmForm, notes: e.target.value })} /></Field>
              <Button variant="primary" disabled={busy || !pmForm.pm_id} onClick={() => run(() => assignWorkflowPM(projectId, pmForm), 'Project Manager assigned & notified')}>Assign PM</Button>
              <div style={{ marginTop: 8, fontSize: 12 }}>
                {booking.assignments?.filter((a) => a.assignment_type === 'project_manager').map((a) => <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: `1px solid ${c.divider}` }}>
                  <span>{a.assignee_name}{Number(booking.project?.primary_project_manager_id) === Number(a.assignee_id) ? ' (Primary)' : ''}</span>
                  <Badge status={a.status} />
                </div>)}
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Assign Operations / RECCE staff" subtitle="Location-level assignment controls and history.">
            <div style={{ display: 'grid', gap: 12 }}>
              <Grid min={160}>
                <Field label="Staff member"><select style={selectStyle} value={opsForm.assignee_id} onChange={(e) => setOpsForm({ ...opsForm, assignee_id: e.target.value })}>
                  <option value="">Select staff…</option>{ops.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.role})</option>)}
                </select></Field>
                <Field label="Assignment type"><select style={selectStyle} value={opsForm.assignment_type} onChange={(e) => setOpsForm({ ...opsForm, assignment_type: e.target.value })}>
                  <option value="operations_executive">Operations executive</option><option value="recee">RECCE</option><option value="vendor">Vendor coordination</option>
                </select></Field>
                <Field label="Location"><select style={selectStyle} value={opsForm.location_id} onChange={(e) => setOpsForm({ ...opsForm, location_id: e.target.value })}>
                  <option value="">Project-wide</option>{(booking.locations || []).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select></Field>
              </Grid>
              <Field label="Notes"><input style={inputStyle} value={opsForm.notes} onChange={(e) => setOpsForm({ ...opsForm, notes: e.target.value })} /></Field>
              <Button variant="primary" disabled={busy || !opsForm.assignee_id} onClick={() => run(() => assignWorkflowStaff(projectId, opsForm), 'Assignment created & notified')}>Assign & notify</Button>
              <div style={{ marginTop: 6 }}>
                {(booking.assignments || []).filter((a) => a.assignment_type !== 'project_manager').map((a) => <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '7px 0', borderBottom: `1px solid ${c.divider}`, fontSize: 12.5 }}>
                  <div><strong>{a.assignee_name}</strong> · {a.assignment_type.replace('_', ' ')} · {a.location_name || 'Project-wide'}</div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Badge status={a.status} />
                    {a.status !== 'completed' && <Button onClick={() => run(() => updateWorkflowAssignmentStatus(projectId, a.id, 'completed'), 'Assignment completed')}>Complete</Button>}
                  </div>
                </div>)}
              </div>
              <Button onClick={loadHistory}>Load assignment history</Button>
              {history && <div style={{ display: 'grid', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
                {history.map((h) => <div key={h.id} style={{ fontSize: 12, color: c.body, padding: '5px 8px', background: c.sunken, borderRadius: 8 }}>
                  <strong>{h.action}</strong> · {h.actor_name} · {fmtDate(h.at)}
                </div>)}
              </div>}
            </div>
          </SectionCard>
        </TwoCol>
      )}
    </div>
  );
}
