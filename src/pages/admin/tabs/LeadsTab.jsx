import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, MessageSquare, Flag, X, Users, Filter, Loader2 } from 'lucide-react';
import { getTeam, getStaffUser, api as adminApi, getDepartments } from '../api.js';
import { useGlobalSearch } from '../useGlobalSearch.js';
import { useFeedback, Banner } from '../components/Feedback.jsx';
import { c, ui, radius, EmptyState } from '../theme.js';
import RecordMoney from './RecordMoney.jsx';

const loadStyle = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 44, color: c.muted, fontSize: 13 };
const statusLabel = (value) => String(value || '').replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
const statusTone = (value) => STATUS_COLORS[value] || STATUS_COLORS.new;

const ALL_STATUSES = ['new', 'assigned', 'in_followup', 'qualified', 'in_operations', 'completed', 'cold'];
const SALES_STATUSES = ['new', 'assigned', 'in_followup', 'qualified', 'cold'];
const OPS_STATUSES = ['qualified', 'in_operations', 'completed', 'cold'];
const STATUS_COLORS = {
  new: { bg: '#EFF6FF', color: '#2563EB' },
  assigned: { bg: '#FEF3C7', color: '#D97706' },
  in_followup: { bg: '#F3E8FF', color: '#7C3AED' },
  qualified: { bg: '#ECFDF5', color: '#059669' },
  in_operations: { bg: '#DBEAFE', color: '#1D4ED8' },
  completed: { bg: '#D1FAE5', color: '#065F46' },
  cold: { bg: '#FEE2E2', color: '#DC2626' },
};

export default function LeadsTab({ onNavigate }) {
  const { toast, notify, clearBanner, banner } = useFeedback();
  const [leads, setLeads] = useState([]);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const firstLoad = useRef(true);
  const search = useGlobalSearch();
  const [statusFilter, setStatusFilter] = useState('');
  const [assigning, setAssigning] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [detailTab, setDetailTab] = useState('money');
  const [coldModal, setColdModal] = useState(null);
  const [coldReason, setColdReason] = useState('');
  const [departments, setDepartments] = useState([]);
  const currentUser = getStaffUser();
  const role = currentUser?.role;
  const isAdmin = role === 'super_admin' || role === 'manager';
  const isBdm = role === 'bdm';
  const isBdExec = role === 'bd_executive';
  const isOpsManager = role === 'ops_manager';
  const isOpsExec = role === 'ops_executive';
  const canAssignBd = isAdmin || isBdm;
  const canAssignOps = isAdmin || isOpsManager;
  const statusOptions = isAdmin ? ALL_STATUSES : isOpsManager || isOpsExec ? OPS_STATUSES : SALES_STATUSES;

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!assigning) return;
    const close = (e) => {
      if (!e.target.closest?.('[data-lead-assign]')) setAssigning(null);
    };
    const onKey = (e) => { if (e.key === 'Escape') setAssigning(null); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [assigning]);

  async function load() {
    // Only the very first load blanks the table. Refreshing in place matters:
    // remounting every row would throw away whatever an open panel was showing
    // (a freshly created UPI intent, for instance).
    if (firstLoad.current) setLoading(true);
    try {
      const [leadsRes, teamRes, deptRes] = await Promise.allSettled([
        adminApi('/api/leads'),
        getTeam(),
        getDepartments(),
      ]);
      setLeads(leadsRes.status === 'fulfilled' ? leadsRes.value.leads || [] : []);
      setTeam(teamRes.status === 'fulfilled' ? teamRes.value.members || [] : []);
      setDepartments(deptRes.status === 'fulfilled' ? deptRes.value.departments || [] : []);
    } catch {}
    firstLoad.current = false;
    setLoading(false);
  }

  async function handleAssignBd(leadId, bdExecId) {
    try {
      const res = await adminApi(`/api/leads/${leadId}`, {
        method: 'PUT',
        body: JSON.stringify({ bd_exec_id: bdExecId || null }),
      });
      setLeads(prev => prev.map(l => l.id === leadId ? res.lead : l));
      setAssigning(null);
    } catch (err) { notify(err.message); }
  }

  async function handleAssignOps(leadId, opsExecId) {
    try {
      const res = await adminApi(`/api/leads/${leadId}`, {
        method: 'PUT',
        body: JSON.stringify({ ops_exec_id: opsExecId || null }),
      });
      setLeads(prev => prev.map(l => l.id === leadId ? res.lead : l));
      setAssigning(null);
    } catch (err) { notify(err.message); }
  }

  async function handleStatusChange(leadId, newStatus) {
    try {
      const res = await adminApi(`/api/leads/${leadId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
      setLeads(prev => prev.map(l => l.id === leadId ? res.lead : l));
    } catch (err) { notify(err.message); }
  }

  async function handleCold(leadId) {
    try {
      const res = await adminApi(`/api/leads/${leadId}`, {
        method: 'PUT',
        body: JSON.stringify({ cold_flag: true, cold_reason: coldReason, status: 'cold' }),
      });
      setLeads(prev => prev.map(l => l.id === leadId ? res.lead : l));
      setColdModal(null);
      setColdReason('');
    } catch (err) { notify(err.message); }
  }

  async function handleAddNote(leadId) {
    if (!noteText.trim()) return;
    try {
      await adminApi(`/api/leads/${leadId}/note`, {
        method: 'POST',
        body: JSON.stringify({ text: noteText }),
      });
      setNoteText('');
      // Reload lead detail
      const res = await adminApi(`/api/leads/${leadId}`);
      setLeads(prev => prev.map(l => l.id === leadId ? res.lead : l));
    } catch (err) { notify(err.message); }
  }

  function getMemberName(id) {
    if (!id) return 'Unassigned';
    const m = team.find(t => t.id === Number(id));
    return m ? m.name : `#${id}`;
  }

  function assignDropdown(prefix, onPick) {
    const shown = team.filter(m => m.is_active !== false);
    const byDept = departments.filter(d => d.is_active !== false);
    const grouped = byDept.map(dept => ({
      dept,
      members: shown.filter(m => Number(m.department_id) === Number(dept.id)),
    })).filter(g => g.members.length > 0);
    const groupedIds = new Set(grouped.flatMap(g => g.members.map(m => Number(m.id))));
    const ungrouped = shown.filter(m => !groupedIds.has(Number(m.id)));
    return (
      <>
        {grouped.map(g => (
          <div key={`${prefix}-${g.dept.id}`}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#858585', padding: '6px 12px 2px', textTransform: 'uppercase', letterSpacing: 0.5 }}>{g.dept.name}</div>
            {g.members.map(m => (
              <button key={m.id} onClick={() => onPick(m.id)} className="lead-assign-item" style={dropdownItemStyle}>{m.name}</button>
            ))}
          </div>
        ))}
        {ungrouped.length > 0 && (
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#858585', padding: '6px 12px 2px', textTransform: 'uppercase', letterSpacing: 0.5 }}>No Department</div>
            {ungrouped.map(m => (
              <button key={m.id} onClick={() => onPick(m.id)} className="lead-assign-item" style={dropdownItemStyle}>{m.name}</button>
            ))}
          </div>
        )}
      </>
    );
  }

  // <select> equivalent of assignDropdown, grouped by department the same way.
  // The rail uses selects rather than popups because selects read correctly on
  // a touch screen, where a hover popover is awkward.
  function assignDropdownOptions(_prefix) {
    const shown = team.filter(m => m.is_active !== false);
    const byDept = departments.filter(d => d.is_active !== false);
    const grouped = byDept
      .map(dept => ({ dept, members: shown.filter(m => Number(m.department_id) === Number(dept.id)) }))
      .filter(g => g.members.length > 0);
    const groupedIds = new Set(grouped.flatMap(g => g.members.map(m => Number(m.id))));
    const ungrouped = shown.filter(m => !groupedIds.has(Number(m.id)));
    return (
      <>
        {grouped.map(g => (
          <optgroup key={g.dept.id} label={g.dept.name}>
            {g.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </optgroup>
        ))}
        {ungrouped.length > 0 && (
          <optgroup label="No Department">
            {ungrouped.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </optgroup>
        )}
      </>
    );
  }

  const filtered = leads.filter(l => {
    if (statusFilter && l.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const searchable = [l.businessName, l.contactName, l.email, l.phone, l.pincode, l.category].filter(Boolean).join(' ').toLowerCase();
      if (!searchable.includes(q)) return false;
    }
    return true;
  });

  // The lead whose modal is open, re-read from state each render so the money
  // panel and notes update the moment load() replaces the row.
  const detailLead = expanded ? leads.find((l) => l.id === expanded) || null : null;

  // Prefill Collect with what is still outstanding. defaultAmount used to be the
  // booking fee, so clicking Collect after the booking landed asked for the
  // amount already paid — the single most common way to send a duplicate
  // request. Falls back to the quoted total minus what has been received.
  const defaultCollectAmount = (() => {
    if (!detailLead) return null;
    const quoted = Number(detailLead.amount_quoted) || 0;
    const received = Number(detailLead.amount_received) || 0;
    const pending = Number(detailLead.amount_pending) || 0;
    const outstanding = Math.max(0, quoted - received - pending);
    // Outstanding always wins. The old order checked the quote first and only
    // then fell back to the booking amount, so a lead with quoted = 0 (which is
    // every lead that came through checkout with an empty cart) always showed
    // the stale ₹999 — even with ₹9,999 already outstanding. Clicking Collect
    // then asked for the wrong number.
    if (outstanding > 0) return outstanding;
    // Only offer the booking amount when it is genuinely still unpaid: nothing
    // received, and nothing already in flight against it.
    if (received === 0 && pending === 0) {
      return detailLead.amountPaid || detailLead.payment_amount || null;
    }
    return null;
  })();

  // Escape closes the sheet, and the page behind it must not scroll while the
  // sheet is up — otherwise the content visibly shifts as the lock is applied.
  useEffect(() => {
    if (!detailLead) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setExpanded(null); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [detailLead]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Banner message={banner} onClose={clearBanner} />

      {/* Leads table. overflowX so the wide table scrolls inside its own card
          on a phone rather than dragging the page sideways. */}
      <div style={{ ...ui.card, padding: 0, overflow: 'hidden' }}>
        <div style={s.cardToolbar}>
          <span style={s.count}>
            <strong style={s.countValue}>{filtered.length !== leads.length ? filtered.length : leads.length}</strong>
            {filtered.length !== leads.length ? ` of ${leads.length} leads` : ` total lead${leads.length !== 1 ? 's' : ''}`}
          </span>
          <div style={{ ...s.filterBox, ...(statusFilter ? s.filterBoxActive : null) }}>
            <span style={{ ...s.filterIcon, ...(statusFilter ? s.filterIconActive : null) }}>
              <Filter size={12} color={statusFilter ? c.card : c.accent} />
            </span>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              style={s.filterSelect}
              aria-label="Filter leads by status"
            >
              <option value="">All statuses</option>
              {statusOptions.map(status => <option key={status} value={status}>{statusLabel(status)}</option>)}
            </select>
            <ChevronDown size={14} color={statusFilter ? c.accentDeep : c.muted} style={{ flexShrink: 0, pointerEvents: 'none' }} />
          </div>
        </div>
        {loading ? (
          <div style={loadStyle}><Loader2 size={18} className="spin" /> Loading leads...</div>
        ) : filtered.length === 0 ? (
          <div style={s.emptyWrap}>
            <EmptyState
              icon={<Users size={26} color={c.muted} />}
              title={leads.length === 0 ? 'No leads yet' : 'No leads match these filters'}
              hint={leads.length === 0
                ? 'Leads arrive from the marketing checkout, the enquiry form, or Google search results a recee has verified.'
                : 'Try a different status filter, or clear the search box.'}
            />
          </div>
        ) : (
          <div className="scroll-x">
          <table style={{ ...ui.table, minWidth: 980 }}>
            <thead>
              <tr>
                {BASE_COLUMNS.map(h => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
                {(canAssignBd || isBdExec) && <th style={thStyle}>BD Exec</th>}
                {(canAssignOps || isOpsExec) && <th style={thStyle}>Project Manager</th>}
                <th style={thStyle}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => {
                const sc = STATUS_COLORS[l.status] || STATUS_COLORS.new;
                return (
                  <React.Fragment key={l.id}>
                    <tr
                      className="btl-order-row"
                      style={{ background: detailLead?.id === l.id ? c.accentSoft : c.card, cursor: 'pointer' }}
                      onClick={() => { setNoteText(''); setAssigning(null); setDetailTab('money'); setExpanded(l.id); }}
                    >
                      <td style={tdStyle}>#{l.id}</td>
                      <td style={{ ...tdStyle, fontWeight: 600 }}>
                        <div>{l.contactName || '-'}</div>
                        <div style={{ fontSize: 11, color: '#858585' }}>{l.phone || ''}</div>
                      </td>
                      <td style={tdStyle}>{l.category || '-'}</td>
                      <td style={tdStyle}>
                        <MoneyCell lead={l} />
                      </td>
                      <td style={tdStyle}>
                        <select value={l.status} onChange={e => { e.stopPropagation(); handleStatusChange(l.id, e.target.value); }}
                          className="lead-select"
                          style={{ ...tableStatusSelect, backgroundColor: sc.bg, color: sc.color }}
                          onClick={e => e.stopPropagation()}
                          aria-label={`Status for lead ${l.id}`}>
                          {statusOptions.map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}
                        </select>
                      </td>
                      {(canAssignBd || isBdExec) && (
                        <td style={tdStyle} onClick={e => e.stopPropagation()}>
                          {canAssignBd ? (
                            <div data-lead-assign style={{ position: 'relative' }}>
                              <button onClick={() => setAssigning(assigning === `bd:${l.id}` ? null : `bd:${l.id}`)}
                                className="lead-assign-btn" style={s.assignBtn}>
                                {getMemberName(l.bd_exec_id)} <ChevronDown size={12} />
                              </button>
                              {assigning === `bd:${l.id}` && (
                                <div style={s.assignMenu}>
                                  <button onClick={() => handleAssignBd(l.id, null)} className="lead-assign-item" style={dropdownItemStyle}>Unassign</button>
                                  {assignDropdown('bd', (mId) => handleAssignBd(l.id, mId))}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span style={{ fontSize: 12, color: '#5A5A5A' }}>{getMemberName(l.bd_exec_id)}</span>
                          )}
                        </td>
                      )}
                      {(canAssignOps || isOpsExec) && (
                        <td style={tdStyle} onClick={e => e.stopPropagation()}>
                          {canAssignOps ? (
                            <div data-lead-assign style={{ position: 'relative' }}>
                              <button onClick={() => setAssigning(assigning === `ops:${l.id}` ? null : `ops:${l.id}`)}
                                className="lead-assign-btn" style={s.assignBtn}>
                                {getMemberName(l.ops_exec_id)} <ChevronDown size={12} />
                              </button>
                              {assigning === `ops:${l.id}` && (
                                <div style={s.assignMenu}>
                                  <button onClick={() => handleAssignOps(l.id, null)} className="lead-assign-item" style={dropdownItemStyle}>Unassign</button>
                                  {assignDropdown('ops', (mId) => handleAssignOps(l.id, mId))}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span style={{ fontSize: 12, color: '#5A5A5A' }}>{getMemberName(l.ops_exec_id)}</span>
                          )}
                        </td>
                      )}
                      <td style={tdStyle} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: 4 }}>
                          {onNavigate && (
                            <button onClick={() => onNavigate('chat')} title="Chat" style={{ padding: 4, borderRadius: 4, border: 'none', background: 'none', color: '#7C3AED', cursor: 'pointer' }}>
                              <MessageSquare size={14} />
                            </button>
                          )}
                          {l.status !== 'cold' && (
                            <button onClick={() => setColdModal(l.id)} title="Mark Cold" style={{ padding: 4, borderRadius: 4, border: 'none', background: 'none', color: '#DC2626', cursor: 'pointer' }}>
                              <Flag size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
          </div>
        )}
      </div>

      {/* ── Lead table ── */}
      {/* Lead detail.
          Layout follows the sketch: a narrow identity rail on the left that
          stays put, and a large working area on the right split into tabs.

          Two deliberate changes from the sketch, both to keep it readable over a
          long session:
            - the identity rail is a soft tint with a solid accent rule, not
              full-saturation orange. A third of the screen in #FF7518 vibrates
              against the white beside it and becomes tiring.
            - selected locations read as one row per location with its services
              as chips. As repeated flat lines the rail became a wall of
              identical text after about ten locations. */}
      {detailLead && (
        <div style={scrim} onClick={() => setExpanded(null)}>
          <div
            className="lead-sheet"
            style={sheet}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`Lead ${detailLead.id}`}
          >
            {/* Close belongs to the whole modal, not the rail. It used to sit in
                the rail's top-right corner, which read as "closes this panel"
                and left the tab area looking like it had no dismiss control. */}
            <button className="lead-sheet-close" onClick={() => setExpanded(null)} style={sheetClose} aria-label="Close lead">
              <X size={16} />
            </button>
            <div className="lead-sheet-layout" style={sheetLayout}>
              {/* ---- identity rail ---- */}
              <aside className="lead-sheet-rail" style={rail}>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: '#D95C0B', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Lead #{detailLead.id}
                </div>

                <h2 style={{ margin: '10px 0 0', fontSize: 19, fontWeight: 700, lineHeight: 1.25 }}>
                  {detailLead.contactName || 'Unnamed lead'}
                </h2>
                {detailLead.businessName && (
                  <div style={{ fontSize: 13, color: '#B45309', marginTop: 3, fontWeight: 600 }}>{detailLead.businessName}</div>
                )}

                {/* Contact details as bare values, no EMAIL / PHONE label above
                    them. The label was what cost the space — two extra lines of
                    small caps saying what an @-sign already says. */}
                {(detailLead.email || detailLead.phone) && (
                  <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {detailLead.email && (
                      <a href={`mailto:${detailLead.email}`} style={railContact}>{detailLead.email}</a>
                    )}
                    {detailLead.phone && (
                      <a href={`tel:${detailLead.phone}`} style={railContact}>{detailLead.phone}</a>
                    )}
                  </div>
                )}

                <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 9 }}>
                  {detailLead.pincode && <RailField label="Location">{detailLead.pincode}</RailField>}
                  {detailLead.duration && <RailField label="Duration">{detailLead.duration}</RailField>}
                  {detailLead.source && <RailField label="Source">{detailLead.source}</RailField>}
                </div>

                {/* Stage lives in the rail because it is the one thing that
                    always needs changing, and it should not be buried in a tab. */}
                <div style={{ marginTop: 16 }}>
                  <div style={railLabel}>Stage</div>
                  <select
                    className="lead-select"
                    value={detailLead.status || 'new'}
                    onChange={(e) => handleStatusChange(detailLead.id, e.target.value)}
                    style={{
                      ...statusSelect,
                      backgroundColor: statusTone(detailLead.status).bg,
                      color: statusTone(detailLead.status).color,
                    }}
                  >
                    {statusOptions.map((st) => <option key={st} value={st}>{st.replace(/_/g, ' ')}</option>)}
                  </select>
                </div>

                {(canAssignBd || isBdExec) && (
                  <div style={{ marginTop: 14 }}>
                    <div style={railLabel}>BD Exec</div>
                    {canAssignBd ? (
                      <select
                        className="lead-select"
                        value={detailLead.bd_exec_id || ''}
                        onChange={(e) => handleAssignBd(detailLead.id, e.target.value || null)}
                        style={railSelect}
                      >
                        <option value="">Unassigned</option>
                        {assignDropdownOptions('bd')}
                      </select>
                    ) : <div style={{ fontSize: 12.5, color: '#5A5A5A' }}>{getMemberName(detailLead.bd_exec_id)}</div>}
                  </div>
                )}
                {(canAssignOps || isOpsExec) && (
                  <div style={{ marginTop: 12 }}>
                    <div style={railLabel}>Project Manager</div>
                    {canAssignOps ? (
                      <select
                        className="lead-select"
                        value={detailLead.ops_exec_id || ''}
                        onChange={(e) => handleAssignOps(detailLead.id, e.target.value || null)}
                        style={railSelect}
                      >
                        <option value="">Unassigned</option>
                        {assignDropdownOptions('ops')}
                      </select>
                    ) : <div style={{ fontSize: 12.5, color: '#5A5A5A' }}>{getMemberName(detailLead.ops_exec_id)}</div>}
                  </div>
                )}

                {/* One line per location, its services as chips. */}
                {detailLead.selectedLocations?.length > 0 && (
                  <div style={{ marginTop: 18, minHeight: 0, overflowY: 'auto' }}>
                    <div style={railLabel}>
                      Locations <span style={{ color: '#B45309' }}>{detailLead.selectedLocations.length}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {detailLead.selectedLocations.map((loc, li) => (
                        <div key={li} style={locBlock}>
                          <div style={{ fontSize: 12.5, fontWeight: 650, color: '#7A2E0E' }}>{loc.name}</div>
                          {loc.type && <div style={{ fontSize: 10.5, color: '#B45309' }}>{loc.type}</div>}
                          {(() => {
                            // Services have been stored three ways across
                            // captures: an array of names, an array of objects,
                            // and a { name: price } map (which is what the
                            // marketing tool actually writes). Normalise all
                            // three to a list of names, and drop the empty ones
                            // so an unselected location shows no noise.
                            const raw = loc.services ?? loc.promotions ?? loc.selected;
                            let names = [];
                            if (Array.isArray(raw)) {
                              names = raw.map((x) => (typeof x === 'string' ? x : x?.name || x?.service)).filter(Boolean);
                            } else if (raw && typeof raw === 'object') {
                              names = Object.keys(raw);
                            }
                            // A { name: 0 } entry means "checked, not offered" —
                            // still worth showing, because it is a real finding.
                            if (!names.length) return null;
                            return (
                              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 5 }}>
                                {names.map((nm, ni) => <span key={ni} style={chip}>{nm}</span>)}
                              </div>
                            );
                          })()}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {detailLead.cold_flag && (
                  <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 6, padding: '7px 10px', background: '#FEE2E2', border: '1px solid #FECACA', borderRadius: 8, fontSize: 11.5, color: '#B91C1C' }}>
                    <Flag size={12} /> Cold lead{detailLead.cold_reason ? `: ${detailLead.cold_reason}` : ''}
                  </div>
                )}
              </aside>

              {/* ---- working area ---- */}
              <main className="lead-sheet-work" style={workArea}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '10px 52px 8px' }}>
                  <button
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 30, padding: '0 10px', borderRadius: 8, border: '1px solid #EAEAEA', background: '#fff', color: '#5A5A5A', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}
                    onClick={async (e) => {
                      e.stopPropagation();
                      try {
                        const res = await adminApi(`/api/admin/projects/from-lead/${detailLead.id}`, { method: 'POST', body: JSON.stringify({}) });
                        const proj = res.project || res;
                        notify(`Project ${proj.project_number || '#' + proj.id} created`);
                        onNavigate?.('projects');
                      } catch (err) { notify(err.message); }
                    }}
                  >
                    Create Project
                  </button>
                </div>
                <div className="lead-sheet-tabs" style={tabBar}>
                  {[
                    ['money', 'Payment Logs'],
                    ['notes', `Notes${detailLead.notes?.length ? ` (${detailLead.notes.length})` : ''}`],
                    ['activity', `Activity${detailLead.activities?.length ? ` (${detailLead.activities.length})` : ''}`],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      style={detailTab === id ? tabOn : tab}
                      onClick={() => setDetailTab(id)}
                      aria-selected={detailTab === id}
                      role="tab"
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div style={workBody}>
                  {detailTab === 'money' && (
                    <RecordMoney kind="lead" id={detailLead.id} defaultAmount={defaultCollectAmount} onChanged={load} />
                  )}

                  {detailTab === 'notes' && (
                    <>
                      <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
                        <input
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddNote(detailLead.id)}
                          placeholder="Add a note…"
                          style={{ ...inputStyle, flex: 1 }}
                        />
                        <button onClick={() => handleAddNote(detailLead.id)} style={addNoteBtn}>Add note</button>
                      </div>
                      {detailLead.notes?.length ? (
                        // Three columns: a single column makes a lead with ten
                        // notes a scroll hunt, three turns it into a scannable wall.
                        <div style={noteCols}>
                          {detailLead.notes.slice().reverse().map((n, ni) => (
                            <div key={ni} style={noteCard}>
                              <div style={{ fontSize: 10.5, color: '#858585' }}>
                                <strong style={{ color: '#5A5A5A' }}>{n.author || '—'}</strong>
                                {' · '}{new Date(n.timestamp).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                              </div>
                              <div style={{ fontSize: 12.5, color: '#171717', marginTop: 3, lineHeight: 1.5 }}>{n.text}</div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={emptyHint}>No notes on this lead yet. Notes are the shared record of what was said and done.</div>
                      )}
                    </>
                  )}

                  {detailTab === 'activity' && (
                    detailLead.activities?.length ? (
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        {detailLead.activities.slice().reverse().map((a, ai) => (
                          <div key={ai} style={activityRow}>
                            <span style={activityDot} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: 12.5, color: '#171717' }}>
                                <strong style={{ fontWeight: 650 }}>{(a.type || 'activity').replace(/_/g, ' ')}</strong>
                                {' — '}{a.description}
                              </div>
                              <div style={{ fontSize: 11, color: '#858585', marginTop: 1 }}>
                                {a.actor ? `${a.actor} · ` : ''}{new Date(a.timestamp).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={emptyHint}>Nothing has happened on this lead yet.</div>
                    )
                  )}
                </div>
              </main>
            </div>
          </div>
        </div>
      )}

      {/* Cold modal */}
      {coldModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setColdModal(null)}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: 16, padding: 28, width: 400, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Mark as Cold Lead</h3>
              <button onClick={() => setColdModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#858585' }}><X size={18} /></button>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#5A5A5A', marginBottom: 4 }}>Reason (optional)</label>
              <textarea value={coldReason} onChange={e => setColdReason(e.target.value)}
                placeholder="Why is this lead cold?"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #EAEAEA', fontSize: 13, minHeight: 80, boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setColdModal(null)} style={{ flex: 1, padding: 10, borderRadius: 8, border: '1px solid #EAEAEA', background: '#fff', fontSize: 13, cursor: 'pointer' }}>Cancel</button>
              <button onClick={() => handleCold(coldModal)} style={{ flex: 1, padding: 10, borderRadius: 8, border: 'none', background: '#DC2626', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Mark Cold</button>
            </div>
          </div>
        </div>
      )}

      
    </div>
  );
}

const thStyle = { ...ui.th };
const tdStyle = { ...ui.td, fontSize: 12.5 };

const s = {
  // Toolbar inside the leads card
  cardToolbar: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    gap: 8, flexWrap: 'wrap',
    padding: '10px 14px',
    borderBottom: `1px solid ${c.border}`,
  },
  count: {
    display: 'inline-flex', alignItems: 'baseline', gap: 4,
    fontSize: 12, color: c.muted,
  },
  countValue: { fontSize: 13, fontWeight: 700, color: c.text },
  filterBox: {
    display: 'flex', alignItems: 'center', gap: 8,
    height: 36, padding: '0 11px 0 7px',
    background: c.card,
    border: `1px solid ${c.border}`,
    borderRadius: 999,
    boxShadow: '0 1px 2px rgba(23,23,23,0.04)',
    transition: 'background .14s, border-color .14s, box-shadow .14s',
  },
  filterBoxActive: {
    background: c.accentSoft,
    borderColor: c.accentBorder,
    boxShadow: '0 1px 3px rgba(255,117,24,0.12)',
  },
  filterIcon: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 22, height: 22, borderRadius: '50%',
    background: c.accentSoft, flexShrink: 0,
  },
  filterIconActive: { background: c.accent },
  filterSelect: {
    appearance: 'none', WebkitAppearance: 'none', MozAppearance: 'none',
    border: 'none', background: 'transparent', outline: 'none',
    fontSize: 12.5, fontWeight: 600, color: c.text, fontFamily: 'inherit',
    cursor: 'pointer', padding: 0, minWidth: 92,
  },
  emptyWrap: { padding: 20 },

  // Assignment dropdown button
  assignBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6,
    minWidth: 96, maxWidth: 160, height: 30, padding: '0 9px',
    borderRadius: 8,
    border: `1px solid ${c.border}`,
    background: c.card,
    fontSize: 11.5, fontWeight: 550, color: c.body,
    cursor: 'pointer', fontFamily: 'inherit',
  },
  assignMenu: {
    position: 'absolute', top: '100%', left: 0,
    zIndex: 10, marginTop: 4,
    minWidth: 190, maxHeight: 300, overflowY: 'auto',
    padding: 6,
    background: c.card, border: `1px solid ${c.border}`,
    borderRadius: radius.lg,
    boxShadow: '0 12px 32px rgba(23,23,23,0.13)',
  },
};

// Fixed (non-conditional) lead table columns. The expanded detail row spans
// exactly this many plus the conditional exec columns, so adding a column here
// keeps the span correct automatically.
const BASE_COLUMNS = ['ID', 'Contact', 'Category', 'Payment', 'Status'];

const PAY_TONES = {
  paid: { bg: '#D1FAE5', color: '#047857', label: 'Paid' },
  awaiting: { bg: '#FEF3C7', color: '#B45309', label: 'Awaiting' },
  // Checkout parks a lead on the raw rail status ('awaiting'); the rollup and
  // collection routes call the same state 'pending'. Both mean "asked for, not
  // received", so they read identically here.
  pending: { bg: '#FEF3C7', color: '#B45309', label: 'Awaiting' },
  processing: { bg: '#DBEAFE', color: '#1D4ED8', label: 'Processing' },
  failed: { bg: '#FEE2E2', color: '#B91C1C', label: 'Failed' },
  cancelled: { bg: '#F5F5F5', color: '#5A5A5A', label: 'Cancelled' },
  unknown: { bg: '#F5F5F5', color: '#5A5A5A', label: 'Unknown' },
};

/**
 * Payment state for one lead. Leads arrive from three places — a paid checkout,
 * a checkout where the customer never completed the QR, and the /customize
 * enquiry form which has no payment step at all — so "nothing to show" is a
 * real and common case, not an error.
 */
/**
 * One cell for the money story of a lead: amount received in green, quoted
 * total in orange. The lead Status column already carries the workflow state.
 */
/**
 * Template variables for a lead. Outgoing is the number a reminder should ask
 * for, not the quoted total — the customer has only ever been told about
 * whatever was actually requested, so a larger figure in the message reads as
 * a bill they never saw.
 */
function leadWaCtx(l = {}) {
  const quoted = Number(l.amount_quoted) || 0;
  const received = Number(l.amount_received) || 0;
  const pending = Number(l.amount_pending) || 0;
  return {
    name: l.contactName || l.contact_name || '',
    business: l.businessName || l.business_name || '',
    amount: pending || Math.max(0, quoted - received),
    reference: l.payment_reference || '',
    locations: Array.isArray(l.locations) ? l.locations.length : l.locations,
  };
}

function MoneyCell({ lead }) {
  const received = Number(lead.amount_received) || 0;
  const pending = Number(lead.amount_pending) || 0;
  const quoted = Number(lead.amount_quoted) || 0;
  const asked = Number(lead.payment_amount ?? lead.amountPaid ?? 0) || 0;

  // An enquiry has no money at all — that is a different kind of record, so
  // say so rather than showing a dash that looks like missing data.
  if (!lead.payment_reference && !received && !pending && !quoted) {
    return lead.source === 'customize'
      ? <span style={moneyMuted}>Enquiry</span>
      : <span style={moneyMuted}>—</span>;
  }

  // A reference pointing at a payment that no longer exists. Worth saying
  // plainly: the old badge fell back to a stale status here and claimed money
  // that is not in the ledger.
  if (lead.payment_status === 'missing') {
    return (
      <div style={moneyStack}>
        <span style={moneyNone}>Payment missing</span>
        <span style={moneySub}>request not in ledger</span>
      </div>
    );
  }

  const total = quoted || pending || asked;

  return (
    <div style={moneyStack}>
      <span style={moneyPaid}>₹{received.toLocaleString()}</span>
      {total > 0 && <span style={moneyTotal}>of ₹{total.toLocaleString()}</span>}
    </div>
  );
}

// --- lead detail sheet ---
// A soft tint on the identity rail with a solid accent rule, rather than a
// full-saturation orange block: a third of the screen in #FF7518 vibrates
// against the white beside it and tires the eye over a long session.
const scrim = {
  position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(22,22,22,0.45)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
};
const sheet = {
  background: '#fff', borderRadius: 16, width: 1080, maxWidth: '100%',
  maxHeight: '88vh', overflow: 'hidden', display: 'flex', position: 'relative',
  boxShadow: '0 24px 70px rgba(0,0,0,0.26)',
};
// Rail + working area. The rail holds its own scroll so the working area is
// never squeezed when a lead has many locations.
const sheetLayout = { display: 'grid', gridTemplateColumns: '288px 1fr', minHeight: 0, flex: 1 };
const rail = {
  background: '#FFF4EC', borderRight: '3px solid #FF7518',
  padding: '18px 18px 20px', overflowY: 'auto', minHeight: 0, alignSelf: 'stretch',
};
const railLabel = {
  fontSize: 10, fontWeight: 700, color: '#B45309', textTransform: 'uppercase',
  letterSpacing: '0.06em', marginBottom: 5,
};
const railContact = { color: '#7A2E0E', fontSize: 12.5, textDecoration: 'none', fontWeight: 550, wordBreak: 'break-all', lineHeight: 1.45 };

const selectArrow = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23858585' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";
const dropdownBase = {
  appearance: 'none', WebkitAppearance: 'none', MozAppearance: 'none',
  width: '100%', minHeight: 38,
  padding: '8px 34px 8px 11px',
  border: '1px solid #EAEAEA', borderRadius: 10,
  backgroundColor: '#fff',
  backgroundImage: selectArrow,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 10px center',
  fontSize: 12.5, fontWeight: 550, color: '#171717',
  fontFamily: 'inherit', cursor: 'pointer', outline: 'none',
  boxSizing: 'border-box',
};
const railSelect = { ...dropdownBase };
const statusSelect = { ...dropdownBase, fontWeight: 650, border: '1px solid transparent' };
const tableStatusSelect = {
  ...dropdownBase, width: 'auto', minHeight: 30,
  padding: '5px 28px 5px 10px', borderRadius: 999,
  fontSize: 11.5, fontWeight: 650, backgroundPosition: 'right 8px center',
};
const locBlock = {
  background: 'rgba(255,255,255,0.72)', border: '1px solid #FFD1B0',
  borderRadius: 8, padding: '7px 9px',
};
const chip = {
  display: 'inline-block', padding: '2px 7px', borderRadius: 999,
  background: '#fff', border: '1px solid #FFD1B0', color: '#7A2E0E',
  fontSize: 10.5, fontWeight: 600,
};
// Pinned to the modal's own top-right corner, over the tab bar.
const sheetClose = {
  position: 'absolute', top: 10, right: 12, zIndex: 3,
  background: '#fff', border: '1px solid #EAEAEA', borderRadius: 8,
  width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', color: '#5A5A5A',
};

const workArea = { display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 };
const tabBar = {
  display: 'flex', justifyContent: 'center', gap: 2,
  padding: '0 52px', borderBottom: '1px solid #EAEAEA', flexShrink: 0,
  position: 'relative',
};
const tab = {
  background: 'none', border: 'none', borderBottom: '2px solid transparent',
  padding: '14px 14px', fontSize: 12.5, fontWeight: 600, color: '#858585',
  cursor: 'pointer', fontFamily: 'inherit',
};
const tabOn = {
  background: 'none', border: 'none', borderBottom: '2px solid #FF7518',
  padding: '14px 14px', fontSize: 12.5, fontWeight: 700, color: '#171717',
  cursor: 'pointer', fontFamily: 'inherit',
};
const workBody = { padding: '20px', overflowY: 'auto', flex: 1, minHeight: 0 };

// Notes in three columns — a single column turns ten notes into a scroll hunt.
const noteCols = { columns: '3 180px', columnGap: 10 };
const noteCard = {
  breakInside: 'avoid', background: '#F7F7F8', border: '1px solid #EAEAEA',
  borderRadius: 10, padding: '8px 10px', marginBottom: 8,
};
const activityRow = { display: 'flex', gap: 10, padding: '10px 0', borderBottom: '1px solid #F1F1F2' };
const activityDot = { width: 7, height: 7, borderRadius: 999, background: '#FF7518', marginTop: 5, flexShrink: 0 };
const emptyHint = {
  padding: '28px 20px', textAlign: 'center', color: '#858585', fontSize: 12.5,
  background: '#F7F7F8', border: '1px dashed #EAEAEA', borderRadius: 12, lineHeight: 1.5,
};
const inputStyle = {
  padding: '8px 10px', borderRadius: 8, border: '1px solid #EAEAEA',
  fontSize: 12.5, fontFamily: 'inherit', outline: 'none',
};
const addNoteBtn = {
  padding: '8px 14px', borderRadius: 8, border: 'none',
  background: '#FF7518', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer',
};

const moneyStack = { display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'flex-start' };
const moneyHead = { fontSize: 13, fontWeight: 700, color: '#171717', fontVariantNumeric: 'tabular-nums' };
const moneyPaid = { ...moneyHead, color: '#047857' };
const moneyTotal = { fontSize: 10.5, fontWeight: 700, color: '#C2410C', fontVariantNumeric: 'tabular-nums' };
const moneySub = { fontSize: 10.5, color: '#858585' };
const moneyMuted = { fontSize: 11, color: '#858585' };
const moneyNone = { fontSize: 12, fontWeight: 700, color: '#B91C1C' };

/** A labelled value in the identity rail. */
function RailField({ label, children }) {
  return (
    <div>
      <div style={railLabel}>{label}</div>
      <div style={{ fontSize: 12.5, color: '#171717' }}>{children}</div>
    </div>
  );
}

const dropdownItemStyle = { display: 'block', width: '100%', padding: '8px 11px', borderRadius: 7, border: 'none', background: 'none', textAlign: 'left', fontSize: 12.5, fontWeight: 500, color: '#171717', cursor: 'pointer', whiteSpace: 'nowrap' };
