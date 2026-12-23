import React, { useState, useEffect, useRef } from 'react';
import { Filter, ChevronDown, Trash2, MessageSquare, Inbox, Loader2, X } from 'lucide-react';
import { getOrders, updateOrder, deleteOrder, getTeam, getStaffUser, getDepartments } from '../api.js';
import { useGlobalSearch } from '../useGlobalSearch.js';
import { useFeedback, Banner } from '../components/Feedback.jsx';
import { c, ui, inr, fmtDate, radius, EmptyState } from '../theme.js';
import RecordMoney from './RecordMoney.jsx';

const ALL_STATUSES = ['placed', 'pending', 'processed', 'paid', 'in_progress', 'on_hold', 'cancelled', 'delivered'];
const STATUS_COLORS = {
  placed: { bg: '#EFF6FF', color: '#2563EB' },
  pending: { bg: '#FEF2F2', color: '#DC2626' },
  processed: { bg: '#EFF6FF', color: '#2563EB' },
  paid: { bg: '#ECFDF5', color: '#059669' },
  in_progress: { bg: '#F3E8FF', color: '#7C3AED' },
  on_hold: { bg: '#FEF3C7', color: '#D97706' },
  cancelled: { bg: '#F7F7F8', color: '#858585' },
  delivered: { bg: '#ECFDF5', color: '#059669' },
};

const label = (value) => String(value || '')
  .split('_')
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join(' ');

const selectArrow = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23858585' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";

export default function OrdersTab({ onNavigate: onChat }) {
  const { toast, notify, clearBanner, confirm, banner } = useFeedback();
  const [orders, setOrders] = useState([]);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const firstLoad = useRef(true);
  const search = useGlobalSearch();
  const [statusFilter, setStatusFilter] = useState('');
  const [assigning, setAssigning] = useState(null); // order id
  const [expanded, setExpanded] = useState(null); // order id
  const [departments, setDepartments] = useState([]);
  const currentUser = getStaffUser();
  const isMember = currentUser?.role === 'member';
  const isOpsManager = currentUser?.role === 'ops_manager' || currentUser?.role === 'manager' || currentUser?.role === 'super_admin';
  const canAssign = isOpsManager || isMember;

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!assigning) return;
    const close = (e) => {
      if (!e.target.closest?.('[data-order-assign]')) setAssigning(null);
    };
    const onKey = (e) => { if (e.key === 'Escape') setAssigning(null); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [assigning]);

  useEffect(() => {
    if (!expanded) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setExpanded(null); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [expanded]);

  async function load() {
    // Only the very first load blanks the table. Refreshing in place matters:
    // remounting every row would throw away whatever an open panel was showing
    // (a freshly created UPI intent, for instance).
    if (firstLoad.current) setLoading(true);
    try {
      const [ordersRes, teamRes, deptRes] = await Promise.allSettled([getOrders(), getTeam(), getDepartments()]);
      setOrders(ordersRes.status === 'fulfilled' ? ordersRes.value.orders || [] : []);
      setTeam(teamRes.status === 'fulfilled' ? teamRes.value.members || [] : []);
      setDepartments(deptRes.status === 'fulfilled' ? deptRes.value.departments || [] : []);
    } catch {}
    firstLoad.current = false;
    setLoading(false);
  }

  async function handleStatusChange(orderId, newStatus) {
    try {
      const res = await updateOrder(orderId, { status: newStatus });
      setOrders(prev => prev.map(o => o.id === orderId ? res.order : o));
    } catch (err) { notify(err.message); }
  }

  async function handleAssign(orderId, memberId) {
    try {
      const res = await updateOrder(orderId, { assigned_to: memberId || null, assigned_by: currentUser?.id });
      setOrders(prev => prev.map(o => o.id === orderId ? res.order : o));
      setAssigning(null);
    } catch (err) { notify(err.message); }
  }

  async function handleDelete(orderId) {
    const ok = await confirm({
      title: 'Delete this order?',
      body: 'The order and its history are removed. This cannot be undone.',
      confirmLabel: 'Delete order',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteOrder(orderId);
      setOrders(prev => prev.filter(o => o.id !== orderId));
      toast('Order deleted');
    } catch (err) { notify(err.message); }
  }

  function getMemberName(id) {
    if (!id) return 'Unassigned';
    const m = team.find(t => t.id === Number(id));
    if (!m) return `#${id}`;
    const dept = m.department_id ? departments.find(d => d.id === m.department_id) : null;
    return dept ? `${m.name} (${dept.name})` : m.name;
  }

  const filtered = orders.filter(o => {
    if (statusFilter && o.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const itemNames = (o.items || []).map(i => i.name).filter(Boolean).join(' ');
      const searchable = [o.businessName, o.contactName, o.email, o.phone, o.pincode, o.category, o.user?.name, o.user?.email, itemNames].filter(Boolean).join(' ').toLowerCase();
      if (!searchable.includes(q)) return false;
    }
    return true;
  });

  const detailOrder = expanded == null ? null : orders.find(o => o.id === expanded) || null;
  const detailSc = detailOrder ? (STATUS_COLORS[detailOrder.status] || STATUS_COLORS.pending) : null;

  return (
    <div>
      <Banner message={banner} onClose={clearBanner} />

      <div style={{ ...ui.card, padding: 0, overflow: 'hidden' }}>
        <div style={s.cardToolbar}>
          <span style={s.count}>
            <strong style={s.countValue}>{filtered.length !== orders.length ? filtered.length : orders.length}</strong>
            {filtered.length !== orders.length ? ` of ${orders.length} orders` : ` total order${orders.length !== 1 ? 's' : ''}`}
          </span>
          <div style={{ ...s.filterBox, ...(statusFilter ? s.filterBoxActive : null) }}>
            <span style={{ ...s.filterIcon, ...(statusFilter ? s.filterIconActive : null) }}>
              <Filter size={12} color={statusFilter ? c.card : c.accent} />
            </span>
            <select
              className="lead-select"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              style={s.filterSelect}
              aria-label="Filter orders by status"
            >
              <option value="">All statuses</option>
              {ALL_STATUSES.map(status => <option key={status} value={status}>{label(status)}</option>)}
            </select>
            <ChevronDown size={14} color={statusFilter ? c.accentDeep : c.muted} style={{ flexShrink: 0, pointerEvents: 'none' }} />
          </div>
        </div>
        {loading ? (
          <div style={s.loadState}>
            <Loader2 size={18} className="spin" /> Loading orders...
          </div>
        ) : filtered.length === 0 ? (
          <div style={s.emptyWrap}>
            <EmptyState
              icon={<Inbox size={24} color={c.muted} />}
              title={orders.length === 0 ? 'No orders yet' : 'No orders match these filters'}
              hint={orders.length === 0
                ? 'Orders will appear here as soon as customers check out.'
                : 'Try a different status or clear the search to see more orders.'}
            />
          </div>
        ) : (
          <div className="scroll-x">
            <table style={{ ...ui.table, minWidth: 980 }}>
              <thead>
                <tr>
                  {['ID', 'Customer', 'Contact', 'Items', 'Qty', 'Amount', 'Status', 'Assigned', 'Actions'].map(h => (
                    <th key={h} style={h === 'Qty' || h === 'Amount' ? s.thRight : s.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((o) => {
                  const sc = STATUS_COLORS[o.status] || STATUS_COLORS.pending;
                  const isExp = expanded === o.id;
                  const itemNames = (o.items || []).map(i => i.name).filter(Boolean);
                  const qty = (o.items || []).reduce((sum, it) => sum + (Number(it.qty) || 0), 0);
                  return (
                    <React.Fragment key={o.id}>
                      <tr
                        className="btl-order-row"
                        style={{ background: isExp ? c.accentSoft : c.card, cursor: 'pointer' }}
                        onClick={() => setExpanded(o.id)}
                      >
                        <td style={{ ...s.td, ...s.mono }}>#{o.id}</td>
                        <td style={s.td}>
                          <div style={s.customerName}>{o.businessName || o.contactName || o.user?.name || '-'}</div>
                          {o.businessName && o.user?.name && o.businessName !== o.user.name && (
                            <div style={s.mutedSmall}>{o.user.name}</div>
                          )}
                        </td>
                        <td style={s.td}>
                          <div style={s.contactName}>{o.contactName || o.user?.name || '-'}</div>
                          <div style={s.mutedSmall}>{o.user?.email || o.email || o.phone || ''}</div>
                        </td>
                        <td style={{ ...s.td, maxWidth: 200 }}>
                          <div style={s.itemText} title={itemNames.join(', ')}>
                            {itemNames.length ? itemNames.slice(0, 2).join(', ') : '-'}
                            {itemNames.length > 2 ? ` +${itemNames.length - 2}` : ''}
                          </div>
                        </td>
                        <td style={{ ...s.tdRight, ...s.tnum }}>{o.items ? qty : '-'}</td>
                        <td style={{ ...s.tdRight, ...s.tnum, fontWeight: 700 }}>{inr(o.total)}</td>
                        <td style={s.td}>
                          <select
                            value={o.status}
                            onChange={e => { e.stopPropagation(); handleStatusChange(o.id, e.target.value); }}
                            style={{ ...s.statusSelect, backgroundColor: sc.bg, color: sc.color }}
                            onClick={e => e.stopPropagation()}
                            aria-label={`Status for order ${o.id}`}
                          >
                            {ALL_STATUSES.map(status => <option key={status} value={status}>{label(status)}</option>)}
                          </select>
                        </td>
                        <td style={s.td} onClick={e => e.stopPropagation()}>
                          <div style={{ position: 'relative' }}>
                            <button
                              type="button"
                              onClick={() => setAssigning(assigning === o.id ? null : o.id)}
                              disabled={!canAssign}
                              className="lead-assign-btn"
                              style={{ ...s.assignBtn, background: canAssign ? c.card : c.sunken }}
                            >
                              <span style={s.assignText}>{getMemberName(o.assigned_to)}</span>
                              {canAssign && <ChevronDown size={12} />}
                            </button>
                            {assigning === o.id && (
                              <div style={s.assignMenu}>
                                <button onClick={() => handleAssign(o.id, null)} className="lead-assign-item" style={s.dropdownItem}>Unassign</button>
                                {departments.filter(d => d.is_active !== false).map(dept => {
                                  const deptMembers = team.filter(m => m.department_id === dept.id && ['ops_executive', 'ops_manager'].includes(m.role));
                                  if (deptMembers.length === 0) return null;
                                  return (
                                    <div key={dept.id}>
                                      <div style={s.dropdownGroup}>{dept.name}</div>
                                      {deptMembers.map(m => (
                                        <button key={m.id} onClick={() => handleAssign(o.id, m.id)} className="lead-assign-item" style={s.dropdownItem}>{m.name}</button>
                                      ))}
                                    </div>
                                  );
                                })}
                                {(() => {
                                  const ungrouped = team.filter(m => !m.department_id && ['ops_executive', 'ops_manager'].includes(m.role));
                                  return ungrouped.length > 0 ? (
                                    <div>
                                      <div style={s.dropdownGroup}>No Department</div>
                                      {ungrouped.map(m => (
                                        <button key={m.id} onClick={() => handleAssign(o.id, m.id)} className="lead-assign-item" style={s.dropdownItem}>{m.name}</button>
                                      ))}
                                    </div>
                                  ) : null;
                                })()}
                              </div>
                            )}
                          </div>
                        </td>
                        <td style={s.td} onClick={e => e.stopPropagation()}>
                          <div style={s.actions}>
                            {o.user?.phone && (
                              <button
                                type="button"
                                title="Message on WhatsApp"
                                aria-label="Message on WhatsApp"
                                onClick={() => onChat?.('whatsapp', { leadId: o.lead_id })}
                                style={{ ...s.iconBtn, color: '#059669', cursor: o.lead_id ? 'pointer' : 'default' }}
                              >
                                <MessageSquare size={14} />
                              </button>
                            )}
                            <button
                              type="button"
                              title="Delete order"
                              aria-label="Delete order"
                              onClick={() => handleDelete(o.id)}
                              style={{ ...s.iconBtn, color: c.dangerFg }}
                            >
                              <Trash2 size={14} />
                            </button>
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
      {detailOrder && (
        <div style={s.scrim} onClick={() => setExpanded(null)}>
          <div style={s.sheet} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={`Order ${detailOrder.id}`}>
            <button className="lead-sheet-close" style={s.sheetClose} onClick={() => setExpanded(null)} aria-label="Close order">
              <X size={16} />
            </button>
            <div style={s.sheetHeader}>
              <div>
                <div style={s.sheetEyebrow}>Order #{detailOrder.id}</div>
                <h2 style={s.sheetTitle}>{detailOrder.businessName || detailOrder.contactName || detailOrder.user?.name || 'Order'}</h2>
                <div style={s.sheetSub}>{fmtDate(detailOrder.created_at)} · {detailOrder.items?.length || 0} item{detailOrder.items?.length !== 1 ? 's' : ''}</div>
              </div>
              <span style={{ ...s.sheetStatus, backgroundColor: detailSc.bg, color: detailSc.color }}>{label(detailOrder.status)}</span>
            </div>
            <div style={s.sheetBody}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px 32px', width: '100%' }}>
                <DetailRow label="Customer" value={detailOrder.businessName || detailOrder.contactName || detailOrder.user?.name || '-'} />
                <DetailRow label="Phone" value={detailOrder.user?.phone || detailOrder.phone || '-'} />
                <DetailRow label="Pincode" value={detailOrder.address?.pincode || detailOrder.pincode || '-'} />
                <DetailRow label="Payment" value={`${detailOrder.gateway || '-'} / ${detailOrder.payment_status || '-'}`} />
                <DetailRow label="Placed" value={fmtDate(detailOrder.created_at)} />
                <DetailRow label="Assigned" value={getMemberName(detailOrder.assigned_to)} />
              </div>
              {detailOrder.items?.length > 0 && (
                <div style={s.itemsBlock}>
                  <div style={s.itemsLabel}>Products</div>
                  <div style={s.itemList}>
                    {detailOrder.items.map((it, ii) => (
                      <div key={ii} style={s.itemRow}>
                        <span style={{ flexShrink: 0, fontSize: 12, color: c.body, whiteSpace: 'nowrap' }}>
                          {it.name}
                          {it.size_label ? ` \u00b7 ${it.size_label}` : ''}
                          {` \u00d7 ${it.qty}`}
                        </span>
                        <span style={{ ...s.tnum, fontWeight: 600, fontSize: 12, textAlign: 'right', whiteSpace: 'nowrap' }}>
                          {inr((Number(it.unit_price) || 0) * (Number(it.qty) || 1))}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <RecordMoney kind="order" id={detailOrder.id} defaultAmount={detailOrder.total} onChanged={load} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Detail component for information grid rows
function DetailRow({ label, value }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 4,
      width: '100%',
    }}>
      <span style={{ fontSize: 10, fontWeight: 650, color: c.muted, textTransform: 'uppercase', letterSpacing: '0.04em', flexShrink: 0, minWidth: 80 }}>{label}</span>
      <span style={{ fontSize: 12, color: c.text, flexShrink: 0 }}>{value}</span>
    </div>
  );
}

const s = {
  cardToolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
    padding: '10px 14px',
    borderBottom: `1px solid ${c.border}`,
  },
  count: {
    display: 'inline-flex',
    alignItems: 'baseline',
    gap: 4,
    fontSize: 12,
    color: c.muted,
  },
  countValue: { fontSize: 13, fontWeight: 700, color: c.text },
  filterBox: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    height: 36,
    padding: '0 11px 0 7px',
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
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 22,
    height: 22,
    borderRadius: '50%',
    background: c.accentSoft,
    flexShrink: 0,
  },
  filterIconActive: { background: c.accent },
  filterSelect: {
    appearance: 'none',
    WebkitAppearance: 'none',
    MozAppearance: 'none',
    border: 'none',
    background: 'transparent',
    outline: 'none',
    fontSize: 12.5,
    fontWeight: 600,
    color: c.text,
    fontFamily: 'inherit',
    cursor: 'pointer',
    padding: 0,
    minWidth: 92,
  },
  loadState: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 44,
    color: c.muted,
    fontSize: 13,
  },
  emptyWrap: { padding: 18 },
  th: {
    textAlign: 'left',
    padding: '11px 14px',
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    color: c.muted,
    background: c.overlay,
    borderBottom: `1px solid ${c.border}`,
    whiteSpace: 'nowrap',
  },
  thRight: {
    textAlign: 'right',
    padding: '11px 14px',
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    color: c.muted,
    background: c.overlay,
    borderBottom: `1px solid ${c.border}`,
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '12px 14px',
    borderBottom: `1px solid ${c.divider}`,
    fontSize: 12.5,
    color: c.text,
    verticalAlign: 'middle',
  },
  tdRight: {
    padding: '12px 14px',
    borderBottom: `1px solid ${c.divider}`,
    fontSize: 12.5,
    color: c.text,
    verticalAlign: 'middle',
    textAlign: 'right',
    whiteSpace: 'nowrap',
  },
  mono: { color: c.body, fontWeight: 600 },
  tnum: { fontVariantNumeric: 'tabular-nums' },
  customerName: { fontSize: 12.5, fontWeight: 650, color: c.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 170 },
  contactName: { fontSize: 12.5, color: c.text, fontWeight: 550, whiteSpace: 'nowrap' },
  mutedSmall: { fontSize: 11, color: c.muted, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 220 },
  itemText: { fontSize: 12.5, color: c.body, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  statusSelect: {
    appearance: 'none',
    WebkitAppearance: 'none',
    MozAppearance: 'none',
    width: '100%',
    minHeight: 30,
    padding: '5px 28px 5px 10px',
    borderRadius: 999,
    border: '1px solid transparent',
    backgroundColor: '#fff',
    backgroundImage: selectArrow,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 8px center',
    fontSize: 11.5,
    fontWeight: 650,
    color: '#171717',
    cursor: 'pointer',
    outline: 'none',
    fontFamily: 'inherit',
  },
  assignBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    minWidth: 96,
    maxWidth: 160,
    height: 30,
    padding: '0 9px',
    borderRadius: 8,
    border: `1px solid ${c.border}`,
    fontSize: 11.5,
    fontWeight: 550,
    color: c.body,
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  assignText: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  assignMenu: {
    position: 'absolute',
    top: '100%',
    left: 0,
    zIndex: 10,
    marginTop: 4,
    minWidth: 190,
    maxHeight: 300,
    overflowY: 'auto',
    padding: 6,
    background: c.card,
    border: `1px solid ${c.border}`,
    borderRadius: 10,
    boxShadow: '0 12px 32px rgba(23,23,23,0.13)',
  },
  dropdownGroup: {
    fontSize: 10,
    fontWeight: 700,
    color: c.muted,
    padding: '6px 12px 3px',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dropdownItem: {
    display: 'block',
    width: '100%',
    padding: '8px 11px',
    borderRadius: 7,
    border: 'none',
    background: 'none',
    textAlign: 'left',
    fontSize: 12.5,
    fontWeight: 500,
    color: c.text,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    fontFamily: 'inherit',
  },
  actions: { display: 'flex', alignItems: 'center', gap: 2 },
  iconBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 28,
    height: 28,
    padding: 0,
    border: 'none',
    borderRadius: 7,
    background: 'transparent',
    cursor: 'pointer',
  },
  expandedCell: {
    padding: '16px 18px 18px',
    background: c.page,
    borderBottom: `1px solid ${c.border}`,
  },
  detailGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: 20,
  },
  detail: { display: 'flex', flexDirection: 'column', gap: 2 },
  detailLabel: { fontSize: 10, fontWeight: 650, color: c.muted, textTransform: 'uppercase', letterSpacing: '0.04em' },
  detailValue: { fontSize: 12, color: c.text },
  itemsBlock: {
    width: '100%',
    padding: 16,
    background: c.card,
    border: `1px solid ${c.border}`,
    borderRadius: radius.md,
  },
  itemsLabel: { fontSize: 10, fontWeight: 650, color: c.muted, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 8 },
  itemList: { display: 'flex', flexDirection: 'column', width: '100%' },
  itemRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: '6px 0',
    borderBottom: `1px solid ${c.divider}`,
    fontSize: 12,
    color: c.body,
  },
  deliverTo: { marginTop: 6, fontSize: 11, color: c.body, lineHeight: 1.4 },

  // Order detail modal — mirrors the lead sheet design.
  scrim: { position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(0,0,0,0.38)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 },
  sheet: { background: '#fff', borderRadius: 12, width: 'min(720px, calc(100vw - 32px))', maxWidth: 720, maxHeight: '88vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative', boxShadow: '0 20px 60px rgba(0,0,0,0.24)' },
  sheetClose: { position: 'absolute', top: 14, right: 14, zIndex: 3, background: '#fff', border: '1px solid #EAEAEA', borderRadius: 8, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#8A8A8A' },
  sheetHeader: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, padding: '16px 56px 14px 20px', borderBottom: '1px solid #EAEAEA', background: '#fff' },
  sheetEyebrow: { fontSize: 10, fontWeight: 700, color: '#D95C0B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 },
  sheetTitle: { margin: 0, fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em', color: '#171717', lineHeight: 1.3 },
  sheetSub: { marginTop: 4, fontSize: 12, color: '#8A8A8A', lineHeight: 1.4 },
  sheetStatus: { display: 'inline-flex', alignItems: 'center', minHeight: 28, padding: '0 10px', borderRadius: 6, border: '1px solid transparent', fontSize: 11, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer', whiteSpace: 'nowrap' },
  sheetBody: { padding: 16, overflowY: 'auto', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'stretch' },
};
