import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { c, ui, inr, fmtDate, Badge, Button, inputStyle, selectStyle, SectionCard, Checklist, ResponseBanner, isManager } from './ui.jsx';
import { convertWorkflowBooking, getWorkflowBooking } from '../../api.js';

export default function BookingsView({ bookings, staff, onSelect, onUpdated, onNavigate }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const rows = useMemo(() => bookings.filter((b) => {
    const q = search.trim().toLowerCase();
    const matchQ = !q || [b.booking_key, b.client_name, b.contact_name, b.contact_phone, b.project?.name, b.project?.project_number]
      .some((v) => String(v || '').toLowerCase().includes(q));
    const matchS = !status || b.status === status || b.payment_status === status || (status === 'overdue' && b.overdue);
    return matchQ && matchS;
  }), [bookings, search, status]);

  async function convert(key) {
    setBusy(true); setError(''); setNotice('');
    try {
      const res = await convertWorkflowBooking(key);
      setNotice(`Converted to project #${res.project.id}`);
      await onUpdated();
      onSelect(res.project.id);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <ResponseBanner notice={notice} error={error} />
      <div style={{ ...ui.card }}>
        <div style={ui.filterBar}>
          <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 360 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: 11, color: c.muted }} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search booking, client, phone…" style={{ ...inputStyle, paddingLeft: 32 }} />
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ ...selectStyle, width: 180 }}>
            <option value="">All statuses</option>
            <option value="booking_pending">Unconverted booking</option>
            <option value="active">Active</option>
            <option value="in_progress">In progress</option>
            <option value="approved">Approved</option>
            <option value="completed">Completed</option>
            <option value="paid">Paid</option>
            <option value="partial">Part paid</option>
            <option value="unpaid">Unpaid</option>
            <option value="overdue">Overdue</option>
          </select>
          <span style={{ fontSize: 12, color: c.muted, marginLeft: 'auto' }}>{rows.length} records</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={ui.table}>
            <thead><tr>
              <th style={ui.th}>Booking</th>
              <th style={ui.th}>Client / Contact</th>
              <th style={ui.th}>Locations</th>
              <th style={ui.th}>Status</th>
              <th style={ui.thRight}>Quoted</th>
              <th style={ui.thRight}>Outstanding</th>
              <th style={ui.th}>Payment</th>
              <th style={ui.thRight}>Actions</th>
            </tr></thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.booking_key}>
                  <td style={ui.td}>
                    <div style={{ fontWeight: 650, color: c.text }}>{b.project?.name || b.client_name || b.booking_key}</div>
                    <div style={{ fontSize: 11.5, color: c.muted }}>{b.booking_key}{b.project?.project_number ? ` · ${b.project.project_number}` : ''}{b.project?.city ? ` · ${b.project.city}` : ''}</div>
                  </td>
                  <td style={ui.td}>
                    <div style={{ fontSize: 12.5 }}>{b.client_name || '—'}</div>
                    <div style={{ fontSize: 11.5, color: c.muted }}>{b.contact_name}{b.contact_phone ? ` · ${b.contact_phone}` : ''}</div>
                  </td>
                  <td style={ui.td}>{b.location_count}</td>
                  <td style={ui.td}><Badge status={b.status} /></td>
                  <td style={ui.tdRight}>{inr(b.quoted)}</td>
                  <td style={ui.tdRight}><span style={{ color: b.outstanding > 0 ? c.dangerFg : c.okFg, fontWeight: 650 }}>{inr(b.outstanding)}</span></td>
                  <td style={ui.td}>{b.overdue ? <Badge status="overdue" label="Overdue" /> : <Badge status={b.payment_status} />}</td>
                  <td style={ui.tdRight}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      {b.booking_key.startsWith('LEAD-') ? (
                        isManager(staff) && <Button variant="primary" disabled={busy} onClick={() => convert(b.booking_key)}>Convert to project</Button>
                      ) : (
                        <Button variant="primary" onClick={() => onSelect(b.id)}>Open</Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={8} style={{ ...ui.td, textAlign: 'center', color: c.muted, padding: 32 }}>No bookings match the current filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function BookingDetail({ projectId, staff, onClose, onUpdated }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [tab, setTab] = useState('overview');

  async function load() {
    setLoading(true);
    try { const res = await getWorkflowBooking(`PRJ-${projectId}`); setData(res.booking); setError(''); }
    catch (e) { setError(e.message); } finally { setLoading(false); }
  }
  React.useEffect(() => { load(); }, [projectId]);

  if (loading) return <div style={{ padding: 30, color: c.muted }}>Loading booking…</div>;
  if (error || !data) return <div style={{ padding: 30, color: c.dangerFg }}>{error || 'Booking not found'}</div>;

  const { project, lead, company, locations, assignments, recee, execution, proof, report, payments, closure, audit } = data;
  const tabs = [
    ['overview', 'Overview'], ['locations', `Locations (${locations.length})`],
    ['assignments', `Assignments (${assignments.length})`], ['workflow', 'RECCE / Execution / Proof'],
    ['payments', 'Payments & Closure'], ['audit', 'History'],
  ];

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <ResponseBanner notice={notice} error={error} />
      <SectionCard title={`${project.name || project.project_number} · ${project.project_number}`}
        subtitle={`${company?.name || project.brand || 'Client'} · ${project.status}`}
        actions={<><Badge status={closure?.completed ? 'completed' : project.status} /><Button onClick={onClose}>Back to list</Button></>}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: 12, color: c.body }}>
          <span>Client: <strong>{company?.name || project.brand || '—'}</strong></span>
          <span>·</span><span>Contact: <strong>{lead?.contactName || company?.contact_name || '—'}</strong></span>
          <span>·</span><span>Phone: <strong>{lead?.phone || company?.phone || '—'}</strong></span>
          <span>·</span><span>Quoted: <strong>{inr(payments?.quoted)}</strong></span>
          <span>·</span><span>Received: <strong>{inr(payments?.received)}</strong></span>
          <span>·</span><span>Outstanding: <strong>{inr(payments?.outstanding)}</strong></span>
        </div>
      </SectionCard>

      <div style={{ ...ui.card }}>
        <div style={ui.tabBar}>{tabs.map(([k, label]) => <button key={k} type="button" style={ui.tabBtn(tab === k)} onClick={() => setTab(k)}>{label}</button>)}</div>
        <div style={{ padding: 18 }}>
          {tab === 'overview' && (
            <div style={{ display: 'grid', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
                {[
                  ['Locations', locations.length], ['Assignments', assignments.length], ['RECCE items', recee.length],
                  ['Execution logs', execution.length], ['Proof items', proof.length], ['Approved proof', proof.filter((p) => p.status === 'approved').length],
                ].map(([k, v]) => <div key={k} style={ui.kpiCard}><span style={ui.kpiLabel}>{k}</span><span style={ui.kpiValue}>{v}</span></div>)}
              </div>
              <SectionCard title="Closure checklist" subtitle={closure?.ready ? 'All requirements satisfied' : 'Complete every item before closing'}>
                <Checklist items={closure?.items || []} />
              </SectionCard>
              {report && <SectionCard title="Client report" subtitle={`Status: ${report.status}`}>
                <div style={{ fontSize: 12.5, color: c.body, display: 'grid', gap: 6 }}>
                  <div>Published: {fmtDate(report.published_at)} · Deadline: {fmtDate(report.payment_deadline_at)}</div>
                  {report.secure_url && <div>Secure link: <a href={report.secure_url} target="_blank" rel="noreferrer">{report.secure_url}</a></div>}
                </div>
              </SectionCard>}
            </div>
          )}
          {tab === 'locations' && (
            <div style={{ overflowX: 'auto' }}><table style={ui.table}>
              <thead><tr><th style={ui.th}>Location</th><th style={ui.th}>Classification</th><th style={ui.th}>Managed by</th><th style={ui.th}>Coordinator</th><th style={ui.th}>Status</th></tr></thead>
              <tbody>{locations.map((l) => <tr key={l.id}>
                <td style={ui.td}><strong>{l.name}</strong><div style={{ fontSize: 11.5, color: c.muted }}>{l.address || l.pincode || ''}</div></td>
                <td style={ui.td}><Badge status={l.classification} /></td>
                <td style={ui.td}>{l.managed_by === 'vendor' ? `Vendor: ${l.vendor_name || `#${l.vendor_id}`}` : 'In-house'}</td>
                <td style={ui.td}>{l.coordinator_name || '—'}{l.coordinator_phone ? ` · ${l.coordinator_phone}` : ''}</td>
                <td style={ui.td}><Badge status={l.status} /></td>
              </tr>)}{!locations.length && <tr><td colSpan={5} style={{ ...ui.td, color: c.muted }}>No locations yet.</td></tr>}</tbody>
            </table></div>
          )}
          {tab === 'assignments' && (
            <div style={{ overflowX: 'auto' }}><table style={ui.table}>
              <thead><tr><th style={ui.th}>Type</th><th style={ui.th}>Assignee</th><th style={ui.th}>Location</th><th style={ui.th}>Assigned by</th><th style={ui.th}>Status</th><th style={ui.th}>Date</th></tr></thead>
              <tbody>{assignments.map((a) => <tr key={a.id}>
                <td style={ui.td}>{a.assignment_type.replace('_', ' ')}</td>
                <td style={ui.td}>{a.assignee_name || `#${a.assignee_id}`}</td>
                <td style={ui.td}>{a.location_name || 'Project-wide'}</td>
                <td style={ui.td}>{a.assigned_by_name || '—'}</td>
                <td style={ui.td}><Badge status={a.status} /></td>
                <td style={ui.td}>{fmtDate(a.created_at)}</td>
              </tr>)}{!assignments.length && <tr><td colSpan={6} style={{ ...ui.td, color: c.muted }}>No assignments yet.</td></tr>}</tbody>
            </table></div>
          )}
          {tab === 'workflow' && (
            <div style={{ display: 'grid', gap: 14 }}>
              <SectionCard title="RECCE inspections">
                {recee.length ? recee.map((r) => <div key={r.id} style={{ padding: '10px 0', borderBottom: `1px solid ${c.divider}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                    <strong>{r.location_name || `RECCE #${r.id}`}</strong><Badge status={r.status} />
                  </div>
                  <div style={{ fontSize: 12, color: c.body, marginTop: 4 }}>
                    Executive: {r.operations_executive_name || 'Unassigned'} · Photos: {r.site_photos?.length || 0} · Feasibility: {r.branding_feasibility || '—'}
                  </div>
                  {r.review_notes && <div style={{ fontSize: 12, color: c.dangerFg, marginTop: 4 }}>Review: {r.review_notes}</div>}
                </div>) : <div style={{ color: c.muted, fontSize: 12.5 }}>No RECCE inspections recorded.</div>}
              </SectionCard>
              <SectionCard title="Execution updates">
                {execution.length ? execution.map((u) => <div key={u.id} style={{ padding: '10px 0', borderBottom: `1px solid ${c.divider}`, fontSize: 12.5 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><strong>{u.location_name || 'Project'}</strong><Badge status={u.update_type} label={u.update_type} /></div>
                  <div style={{ color: c.body, marginTop: 3 }}>{u.activity_description}</div>
                  <div style={{ color: c.muted, fontSize: 11.5, marginTop: 3 }}>{u.created_by_name} · {fmtDate(u.created_at)} · {u.progress_percent}%</div>
                </div>) : <div style={{ color: c.muted, fontSize: 12.5 }}>No execution updates recorded.</div>}
              </SectionCard>
              <SectionCard title="Proof of Work">
                {proof.length ? proof.map((p) => <div key={p.id} style={{ padding: '10px 0', borderBottom: `1px solid ${c.divider}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><strong>{p.location_name || `Proof #${p.id}`}</strong><Badge status={p.status} /></div>
                  <div style={{ fontSize: 12, color: c.body, marginTop: 3 }}>{p.activity_description || '—'}</div>
                </div>) : <div style={{ color: c.muted, fontSize: 12.5 }}>No evidence submitted.</div>}
              </SectionCard>
            </div>
          )}
          {tab === 'payments' && (
            <div style={{ display: 'grid', gap: 14 }}>
              <SectionCard title="Payments">
                <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', fontSize: 13 }}>
                  <span>Quoted: <strong>{inr(payments?.quoted)}</strong></span>
                  <span>Received: <strong>{inr(payments?.received)}</strong></span>
                  <span>Outstanding: <strong>{inr(payments?.outstanding)}</strong></span>
                  <span>Deadline: <strong>{fmtDate(payments?.deadline_at)}</strong></span>
                </div>
                <div style={{ marginTop: 12 }}>
                  {(payments?.all_payments || []).map((p) => <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: `1px solid ${c.divider}`, fontSize: 12.5 }}>
                    <span>{p.reference} · {p.method || 'upi'}</span><span>{inr(p.amount)} <Badge status={p.status} /></span>
                  </div>)}
                </div>
              </SectionCard>
              <SectionCard title="Closure checklist"><Checklist items={closure?.items || []} /></SectionCard>
            </div>
          )}
          {tab === 'audit' && (
            <div style={{ display: 'grid', gap: 8 }}>
              {(audit || []).map((e) => <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '8px 12px', borderRadius: 8, background: c.sunken, fontSize: 12.5 }}>
                <div><strong>{e.action}</strong> · {e.actor_name}</div>
                <div style={{ color: c.muted }}>{fmtDate(e.at)}</div>
              </div>)}
              {!audit?.length && <div style={{ color: c.muted, fontSize: 12.5 }}>No audit history yet.</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
