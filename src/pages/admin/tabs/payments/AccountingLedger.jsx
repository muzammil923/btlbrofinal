import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, ArrowLeft, Check, ChevronRight, Copy, FileText, Loader2, Plus,
  Search, X,
} from 'lucide-react';
import {
  getProjectPaymentAudit, getProjectPayments, getProjectPaymentTeamExpenses, getProjects,
  getStaff, reconcileProjectPayment, setProjectPaymentReimbursement, verifyProjectPaymentProof,
} from '../../api.js';
import PaymentModal from './PaymentModal.jsx';
import '../../admin.css';
import { fmtDate, money } from './ui.js';

const PAYOUT_ROLES = new Set(['manager', 'bdm', 'ops_manager', 'super_admin']);
const clean = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v != null && v !== ''));
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function dateBounds(key, from, to) {
  const now = new Date();
  if (key === 'today') return { from: ymd(now), to: ymd(now) };
  if (key === 'week') {
    const start = new Date(now);
    start.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    return { from: ymd(start), to: ymd(now) };
  }
  if (key === 'month') return { from: ymd(new Date(now.getFullYear(), now.getMonth(), 1)), to: ymd(now) };
  if (key === 'last_month') {
    return {
      from: ymd(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
      to: ymd(new Date(now.getFullYear(), now.getMonth(), 0)),
    };
  }
  if (key === 'custom') return { from, to };
  return { from: '', to: '' };
}

function payerKey(p) {
  if (!p || p.payment_source !== 'team_member') return 'btlbro';
  return String(p.paid_by_member_id || p.paid_by_user_id || p.paid_by || p.paid_by_member_name || p.paid_by_user_name || 'unknown');
}

function payerLabel(p) {
  if (!p || p.payment_source !== 'team_member') return 'BTLbro account';
  return p.paid_by || p.paid_by_member_name || p.paid_by_user_name || 'Team member';
}

function sourceLabel(p) {
  return p && p.payment_source === 'team_member' ? 'Personal account' : 'BTLbro account';
}

function typeLabel(p) {
  if (!p) return '—';
  if (p.payment_type === 'direct_expense') return 'Direct expense';
  if (p.payment_type === 'vendor_payment' || p.vendor_id) return 'Vendor payment';
  return 'Payment';
}

function paidToLabel(p) {
  return p?.paid_to || p?.vendor_name || p?.counterparty_name || '—';
}

function vendorLabel(p) {
  return p?.vendor_name || p?.paid_to || p?.counterparty_name || '';
}

function reimbLabel(p) {
  if (!p || p.payment_source !== 'team_member') return 'Not applicable';
  return String(p.reimbursement_status || 'pending').replace(/_/g, ' ');
}

function memberPaymentMatch(p, member) {
  if (!p || p.payment_source !== 'team_member') return false;
  const pid = String(p.paid_by_member_id || p.paid_by_user_id || '');
  const mid = String(member?.member_id || member?.id || '');
  if (pid && mid && pid === mid) return true;
  const pn = String(p.paid_by || p.paid_by_member_name || p.paid_by_user_name || '').toLowerCase();
  const mn = String(member?.member_name || member?.name || '').toLowerCase();
  return Boolean(pn && mn && pn === mn);
}

function StatusBadge({ value }) {
  const v = String(value || 'awaiting').toLowerCase();
  const tone = v === 'paid' ? 'good' : ['awaiting', 'processing', 'pending'].includes(v) ? 'warn' : ['failed', 'cancelled', 'rejected'].includes(v) ? 'bad' : 'neutral';
  return <span className={`acc-badge acc-badge-${tone}`}>{v.replace(/_/g, ' ')}</span>;
}

function DetailRow({ label, value }) {
  return (
    <div className="acc-detail-row">
      <span>{label}</span>
      <strong>{value || '—'}</strong>
    </div>
  );
}

export default function AccountingLedger({
  projectId = null,
  projects: projectsProp = null,
  onNavigate = null,
  embedded = false,
  standalone = false,
  showRecord = true,
  onRecord = null,
  refreshKey = 0,
}) {
  const elevated = PAYOUT_ROLES.has(getStaff()?.role);
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const returnTo = params.get('return_to');
  const ledgerRef = useRef(null);

  const [projects, setProjects] = useState(projectsProp || []);
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState(null);
  const [teamExpenses, setTeamExpenses] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [detail, setDetail] = useState(null);
  const [audit, setAudit] = useState([]);

  const [quick, setQuick] = useState('all');
  const [search, setSearch] = useState('');
  const [payer, setPayer] = useState('');
  const [source, setSource] = useState('');
  const [type, setType] = useState('');
  const [vendor, setVendor] = useState('');
  const [projectFilter, setProjectFilter] = useState(projectId ? String(projectId) : '');
  const [status, setStatus] = useState('');
  const [dateRange, setDateRange] = useState('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [groupBy, setGroupBy] = useState('none');
  const [sortBy, setSortBy] = useState('newest');

  const activeProjectId = projectId || projectFilter || '';
  const flash = useCallback((msg) => { setToast(msg); setTimeout(() => setToast(''), 2600); }, []);

  useEffect(() => {
    if (projectsProp?.length) { setProjects(projectsProp); return; }
    let alive = true;
    getProjects().then((r) => { if (alive) setProjects(r.projects || r || []); }).catch(() => {});
    return () => { alive = false; };
  }, [projectsProp]);

  const load = useCallback(async () => {
    setLoading(true);
    const paramsForApi = clean({ project_id: activeProjectId || undefined });
    const [list, expenses] = await Promise.allSettled([
      getProjectPayments(paramsForApi),
      getProjectPaymentTeamExpenses(paramsForApi),
    ]);
    if (list.status === 'fulfilled') {
      setRows(list.value.payments || []);
      setSummary(list.value.summary || null);
    } else {
      setError(list.reason?.message || 'Could not load payment ledger');
    }
    if (expenses.status === 'fulfilled') setTeamExpenses(expenses.value);
    setLoading(false);
  }, [activeProjectId]);

  useEffect(() => { load(); }, [load, refreshKey]);

  useEffect(() => {
    if (!detail?.id) { setAudit([]); return; }
    let alive = true;
    getProjectPaymentAudit(detail.id)
      .then((r) => { if (alive) setAudit(r.audit || []); })
      .catch(() => { if (alive) setAudit([]); });
    return () => { alive = false; };
  }, [detail?.id]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setDetail(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function goBack() {
    if (projectId) sessionStorage.setItem('btl_admin_project', String(projectId));
    if (returnTo && returnTo.startsWith('/') && !returnTo.startsWith('//')) {
      window.location.replace(returnTo);
      return;
    }
    window.location.replace('/dashboard');
  }

  function openRecord() {
    if (onRecord) { onRecord(); return; }
    setShowRecordModal(true);
  }

  const run = async (fn, message) => {
    setBusy(true);
    setError('');
    try {
      await fn();
      await load();
      if (message) flash(message);
    } catch (e) {
      setError(e.message || 'Could not update payment');
    } finally {
      setBusy(false);
    }
  };

  const verify = (p) => run(() => verifyProjectPaymentProof(p.id, true), 'Proof verified');
  const reimburse = (p, reimbursement_status) => run(() => setProjectPaymentReimbursement(p.id, reimbursement_status), 'Reimbursement updated');
  const reconcile = (p, nextStatus) => run(() => reconcileProjectPayment(p.id, nextStatus), 'Payment status updated');

  async function copyRef(value) {
    try {
      await navigator.clipboard.writeText(String(value));
      flash('Copied to clipboard');
    } catch {
      flash('Copy is unavailable in this browser');
    }
  }

  const projectOptions = useMemo(() => {
    const map = new Map();
    projects.forEach((p) => map.set(String(p.id), p.name));
    rows.forEach((p) => { if (p.project_id) map.set(String(p.project_id), p.project_name || `Project #${p.project_id}`); });
    return [...map.entries()].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
  }, [projects, rows]);

  const payerOptions = useMemo(() => {
    const map = new Map();
    rows.forEach((p) => { if (p.payment_source === 'team_member') map.set(payerKey(p), payerLabel(p)); });
    return [...map.entries()].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
  }, [rows]);

  const vendorOptions = useMemo(() => {
    const values = [...new Set(rows.map(vendorLabel).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    return values;
  }, [rows]);

  const bounds = useMemo(() => dateBounds(dateRange, customFrom, customTo), [dateRange, customFrom, customTo]);
  const term = search.trim().toLowerCase();

  const visible = useMemo(() => {
    return rows.filter((p) => {
      const rStatus = String(p.reimbursement_status || 'pending');
      if (quick === 'team' && p.payment_source !== 'team_member') return false;
      if (quick === 'btlbro' && p.payment_source === 'team_member') return false;
      if (quick === 'vendor' && !(p.payment_type === 'vendor_payment' || p.vendor_id)) return false;
      if (quick === 'direct' && p.payment_type !== 'direct_expense') return false;
      if (quick === 'pending_reimb' && !(p.payment_source === 'team_member' && rStatus === 'pending')) return false;
      if (quick === 'reimbursed' && rStatus !== 'paid') return false;
      if (quick === 'pending_verification' && !(p.status === 'awaiting' || (p.proof_uploaded && !p.proof_verified))) return false;
      if (quick === 'verified' && !(p.proof_verified || p.payer_account_owner_verified)) return false;

      if (payer && payerKey(p) !== payer) return false;
      if (source && (p.payment_source || 'btlbro_account') !== source) return false;
      if (type && p.payment_type !== type) return false;
      if (vendor && vendorLabel(p) !== vendor) return false;
      if (status && p.status !== status) return false;

      const pDate = String(p.payment_date || p.created_at || '').slice(0, 10);
      if (bounds.from && (!pDate || pDate < bounds.from)) return false;
      if (bounds.to && (!pDate || pDate > bounds.to)) return false;

      if (!term) return true;
      const haystack = [
        p.transaction_ref, p.reference, p.payu_txnid, payerLabel(p), vendorLabel(p), p.paid_to,
        p.purpose, p.note, p.project_name, p.amount,
      ].filter(Boolean).map((v) => String(v).toLowerCase()).join(' ');
      return haystack.includes(term);
    }).sort((a, b) => {
      const aTime = new Date(a.payment_date || a.created_at).getTime() || 0;
      const bTime = new Date(b.payment_date || b.created_at).getTime() || 0;
      const aAmount = Number(a.amount) || 0;
      const bAmount = Number(b.amount) || 0;
      if (sortBy === 'oldest') return aTime - bTime;
      if (sortBy === 'highest') return bAmount - aAmount;
      if (sortBy === 'lowest') return aAmount - bAmount;
      if (sortBy === 'pending') {
        const rank = (p) => (p.payment_source === 'team_member' && ['pending', 'approved'].includes(p.reimbursement_status || 'pending') ? 0 : 1);
        if (rank(a) !== rank(b)) return rank(a) - rank(b);
        return bTime - aTime;
      }
      return bTime - aTime;
    });
  }, [rows, quick, payer, source, type, vendor, status, bounds, term, sortBy]);

  const groups = useMemo(() => {
    if (groupBy === 'none') return [{ key: 'all', label: '', rows: visible }];
    const valueFor = (p) => {
      if (groupBy === 'paid_by') return payerLabel(p);
      if (groupBy === 'source') return sourceLabel(p);
      if (groupBy === 'type') return typeLabel(p);
      if (groupBy === 'vendor') return vendorLabel(p) || 'No vendor';
      if (groupBy === 'project') return p.project_name || (p.project_id ? `Project #${p.project_id}` : 'No project');
      const d = String(p.payment_date || p.created_at || '').slice(0, 7);
      if (!d) return 'Undated';
      const [year, month] = d.split('-');
      const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${names[Number(month) - 1] || month} ${year}`;
    };
    const map = new Map();
    visible.forEach((p) => {
      const label = valueFor(p);
      if (!map.has(label)) map.set(label, []);
      map.get(label).push(p);
    });
    return [...map.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([label, list]) => ({ key: label, label, rows: list }));
  }, [visible, groupBy]);

  const groupTotal = (list) => Math.round(list.reduce((sum, p) => sum + (Number(p.amount) || 0), 0) * 100) / 100;

  function projectLabel(p) {
    return p.project_name || projectOptions.find((x) => String(x.id) === String(p.project_id))?.name || (p.project_id ? `Project #${p.project_id}` : '—');
  }

  function openPayment(p) { setDetail(p); }

  function filterToMember(member) {
    const id = String(member.member_id || member.id || '');
    const found = payerOptions.find((o) => o.id === id || o.name.toLowerCase() === String(member.member_name || member.name || '').toLowerCase());
    setPayer(found ? found.id : '');
    setQuick('team');
    ledgerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function reimburseMember(member) {
    const pending = rows.filter((p) => memberPaymentMatch(p, member) && ['pending', 'approved'].includes(String(p.reimbursement_status || 'pending')));
    if (!pending.length) return;
    await run(async () => {
      for (const p of pending) await setProjectPaymentReimbursement(p.id, 'paid');
    }, `${pending.length} reimbursement${pending.length === 1 ? '' : 's'} marked done`);
  }

  function resetFilters() {
    setQuick('all'); setSearch(''); setPayer(''); setSource(''); setType(''); setVendor('');
    setStatus(''); setDateRange('all'); setCustomFrom(''); setCustomTo(''); setGroupBy('none'); setSortBy('newest');
    if (!projectId) setProjectFilter('');
  }

  const selectedProject = projectOptions.find((p) => String(p.id) === String(activeProjectId)) || projects[0] || null;
  const totalPaid = summary?.total ?? groupTotal(rows.filter((p) => p.status === 'paid'));
  const btlbroTotal = summary?.by_source?.btlbro_account ?? groupTotal(rows.filter((p) => p.payment_source !== 'team_member'));
  const teamTotal = summary?.by_source?.team_member ?? groupTotal(rows.filter((p) => p.payment_source === 'team_member'));
  const pendingReimbursement = summary?.pending_team_reimbursement ?? groupTotal(rows.filter((p) => p.payment_source === 'team_member' && p.reimbursement_status === 'pending'));
  const vendorTotal = summary?.by_type?.vendor_payment ?? groupTotal(rows.filter((p) => p.payment_type === 'vendor_payment' || p.vendor_id));
  const directTotal = summary?.by_type?.direct_expense ?? groupTotal(rows.filter((p) => p.payment_type === 'direct_expense'));
  const verifiedTotal = groupTotal(rows.filter((p) => p.proof_verified || p.payer_account_owner_verified));
  const pendingVerification = groupTotal(rows.filter((p) => p.status === 'awaiting' || (p.proof_uploaded && !p.proof_verified)));
  const teamMembers = teamExpenses?.members || [];

  return (
    <div className={`acc-root${embedded ? ' acc-embedded' : ''}`}>
      {standalone && (
        <div className="acc-standalone-head">
          <button className="acc-back" onClick={goBack}><ArrowLeft size={15} /> Back</button>
          <div>
            <div className="acc-eyebrow">Payments</div>
            <div className="acc-title">{projectOptions.find((p) => String(p.id) === String(projectId))?.name || 'Project payments'}</div>
          </div>
        </div>
      )}

      {!standalone && !embedded && (
        <div className="acc-page-head">
          <div>
            <div className="acc-eyebrow">Payments</div>
            <div className="acc-title">{projectId ? 'Project Payments' : 'Account Payments'}</div>
            <div className="acc-subtitle">
              {projectId
                ? 'Track all payments made for this project.'
                : 'Track BTLbro payments, team-member payments, vendor expenses and reimbursements.'}
            </div>
          </div>
          <div className="acc-head-actions">
            {showRecord && <button className="acc-primary" onClick={openRecord}><Plus size={14} /> Record payment</button>}
            {onNavigate && <button className="acc-ghost" onClick={() => onNavigate('projects')}>Projects</button>}
          </div>
        </div>
      )}

      {embedded && showRecord && (
        <div className="acc-embedded-head">
          <div>
            <div className="acc-panel-title">Payment ledger</div>
            <div className="acc-subtitle">One ledger for this project — source, type and reimbursement stay separate.</div>
          </div>
          <button className="acc-primary" onClick={openRecord}><Plus size={13} /> Record payment</button>
        </div>
      )}

      {toast && <div className="acc-toast"><Check size={13} /> {toast}</div>}
      {error && <div className="acc-error"><AlertTriangle size={14} /> {error}</div>}

      <section className="acc-summary">
        <div className="acc-summary-head">
          <span className="acc-panel-title">Financial summary</span>
          <span className="acc-muted">{rows.length} payment record{rows.length === 1 ? '' : 's'}</span>
        </div>
        <div className="acc-summary-body">
          <div className="acc-kpis">
            <div className="acc-kpi"><span>Total paid</span><strong>{money(totalPaid)}</strong></div>
            <div className="acc-kpi"><span>Paid from BTLbro</span><strong>{money(btlbroTotal)}</strong></div>
            <div className="acc-kpi"><span>Paid by team</span><strong>{money(teamTotal)}</strong></div>
            <div className="acc-kpi"><span>Pending reimbursement</span><strong>{money(pendingReimbursement)}</strong></div>
          </div>
          <div className="acc-breakdown">
            <div className="acc-breakdown-head">Payment breakdown</div>
            <div className="acc-breakdown-row"><span>BTLbro account</span><strong>{money(btlbroTotal)}</strong><em>{rows.filter((p) => p.payment_source !== 'team_member').length} payments</em></div>
            <div className="acc-breakdown-row"><span>Team members</span><strong>{money(teamTotal)}</strong><em>{rows.filter((p) => p.payment_source === 'team_member').length} payments</em></div>
            <div className="acc-breakdown-row"><span>Vendor payments</span><strong>{money(vendorTotal)}</strong><em>{rows.filter((p) => p.payment_type === 'vendor_payment' || p.vendor_id).length} payments</em></div>
            <div className="acc-breakdown-row"><span>Direct expenses</span><strong>{money(directTotal)}</strong><em>{rows.filter((p) => p.payment_type === 'direct_expense').length} expenses</em></div>
          </div>
        </div>
        <div className="acc-recon">
          <span><em>Reconciliation</em> Total {money(totalPaid)}</span>
          <span>Verified {money(verifiedTotal)}</span>
          <span>Pending verification {money(pendingVerification)}</span>
          <span>Reimbursed {money(teamExpenses?.totals?.reimbursed ?? 0)}</span>
        </div>
      </section>

      <section className="acc-filters">
        <div className="acc-search-row">
          <div className="acc-search"><Search size={14} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search UTR, member, vendor, description, project or amount" /></div>
          <button className="acc-ghost" onClick={resetFilters}>Reset</button>
        </div>
        <div className="acc-quick" role="group" aria-label="Quick filters">
          {[
            ['all', 'All'], ['team', 'Team'], ['btlbro', 'BTLbro'], ['vendor', 'Vendor'],
            ['direct', 'Direct'], ['pending_reimb', 'Pending reimbursement'],
            ['reimbursed', 'Reimbursed'], ['pending_verification', 'Pending verification'], ['verified', 'Verified'],
          ].map(([id, label]) => (
            <button key={id} className={`acc-chip${quick === id ? ' acc-chip-on' : ''}`} onClick={() => setQuick(id)}>{label}</button>
          ))}
        </div>
        <div className="acc-filter-grid">
          <label>Paid by<select value={payer} onChange={(e) => setPayer(e.target.value)}><option value="">Anyone</option>{payerOptions.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
          <label>Source<select value={source} onChange={(e) => setSource(e.target.value)}><option value="">All sources</option><option value="btlbro_account">BTLbro account</option><option value="team_member">Personal account</option></select></label>
          <label>Type<select value={type} onChange={(e) => setType(e.target.value)}><option value="">All types</option><option value="vendor_payment">Vendor payment</option><option value="direct_expense">Direct expense</option></select></label>
          <label>Vendor<select value={vendor} onChange={(e) => setVendor(e.target.value)}><option value="">All vendors</option>{vendorOptions.map((v) => <option key={v} value={v}>{v}</option>)}</select></label>
          {!projectId && <label>Project<select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}><option value="">All projects</option>{projectOptions.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}
          <label>Status<select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option><option value="paid">Paid</option><option value="awaiting">Awaiting</option><option value="processing">Processing</option><option value="failed">Failed</option><option value="cancelled">Cancelled</option></select></label>
          <label>Date<select value={dateRange} onChange={(e) => setDateRange(e.target.value)}><option value="all">Any date</option><option value="today">Today</option><option value="week">This week</option><option value="month">This month</option><option value="last_month">Last month</option><option value="custom">Custom</option></select></label>
          {dateRange === 'custom' && <label>From<input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} /></label>}
          {dateRange === 'custom' && <label>To<input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} /></label>}
          <label>Group by<select value={groupBy} onChange={(e) => setGroupBy(e.target.value)}><option value="none">None</option><option value="paid_by">Paid by</option><option value="source">Payment source</option><option value="type">Payment type</option><option value="vendor">Vendor</option><option value="project">Project</option><option value="date">Month</option></select></label>
          <label>Sort<select value={sortBy} onChange={(e) => setSortBy(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="highest">Highest amount</option><option value="lowest">Lowest amount</option><option value="pending">Pending reimbursement</option></select></label>
        </div>
      </section>

      <section className="acc-ledger-panel" ref={ledgerRef}>
        <div className="acc-panel-head">
          <div>
            <span className="acc-panel-title">Payment ledger</span>
            <span className="acc-muted">{visible.length} of {rows.length} rows · {money(groupTotal(visible))}</span>
          </div>
          {loading && <span className="acc-muted"><Loader2 size={13} /> Loading…</span>}
        </div>

        {!loading && !visible.length ? (
          <div className="acc-empty">No payments match these filters.</div>
        ) : (
          <>
            <div className="acc-table-wrap">
              <table className="acc-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Paid by</th>
                    <th className="acc-col-source">Source</th>
                    <th className="acc-col-type">Type</th>
                    <th>Paid to</th>
                    <th className="acc-col-desc">Description</th>
                    {!projectId && <th className="acc-col-project">Project</th>}
                    <th className="acc-num">Amount</th>
                    <th>Status</th>
                    <th className="acc-col-reimb">Reimbursement</th>
                    <th aria-label="Open details" />
                  </tr>
                </thead>
                <tbody>
                  {groups.map((group) => (
                    <React.Fragment key={group.key}>
                      {groupBy !== 'none' && (
                        <tr className="acc-group-row">
                          <td colSpan={projectId ? 11 : 12}>
                            <span>{group.label}</span>
                            <span>{group.rows.length} rows · {money(groupTotal(group.rows))}</span>
                          </td>
                        </tr>
                      )}
                      {group.rows.map((p) => (
                        <tr key={p.id} className="acc-row" onClick={() => openPayment(p)}>
                          <td><span className="acc-date">{fmtDate(p.payment_date || p.created_at)}</span></td>
                          <td>
                            <strong className="acc-strong">{payerLabel(p)}</strong>
                            <span className="acc-sub">{p.created_by_name ? `Recorded by ${p.created_by_name}` : '—'}</span>
                          </td>
                          <td className="acc-col-source"><span className="acc-source">{p.payment_source === 'team_member' ? 'Personal' : 'BTLbro'}</span></td>
                          <td className="acc-col-type">{typeLabel(p)}</td>
                          <td><span className="acc-strong">{paidToLabel(p)}</span></td>
                          <td className="acc-col-desc"><span>{p.purpose || p.note || '—'}</span>{p.transaction_ref && <span className="acc-sub">{p.transaction_ref}</span>}</td>
                          {!projectId && <td className="acc-col-project">{projectLabel(p)}</td>}
                          <td className="acc-num acc-amount">{money(p.amount)}</td>
                          <td><StatusBadge value={p.status} /></td>
                          <td className="acc-col-reimb"><span className={`acc-reimb${String(p.reimbursement_status || '') === 'paid' ? ' acc-reimb-done' : ''}`}>{reimbLabel(p)}</span></td>
                          <td className="acc-chev"><ChevronRight size={15} /></td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="acc-mobile-list">
              {groups.map((group) => (
                <div key={group.key}>
                  {groupBy !== 'none' && <div className="acc-mobile-group">{group.label} · {money(groupTotal(group.rows))}</div>}
                  {group.rows.map((p) => (
                    <button key={p.id} className="acc-mobile-row" onClick={() => openPayment(p)}>
                      <div className="acc-mobile-top"><strong>{money(p.amount)}</strong><StatusBadge value={p.status} /></div>
                      <div className="acc-mobile-main">{payerLabel(p)} · {p.payment_source === 'team_member' ? 'Personal' : 'BTLbro'}</div>
                      <div className="acc-mobile-sub">{paidToLabel(p)} · {typeLabel(p)}</div>
                      <div className="acc-mobile-meta">{fmtDate(p.payment_date || p.created_at)}{!projectId && ` · ${projectLabel(p)}`}</div>
                      {p.payment_source === 'team_member' && <div className="acc-mobile-reimb">Reimbursement: {reimbLabel(p)}</div>}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="acc-reimb-panel">
        <div className="acc-panel-head">
          <div>
            <span className="acc-panel-title">Team reimbursements</span>
            <span className="acc-muted">Personal payments are project expenses. Reimbursement is settlement, not a new expense.</span>
          </div>
        </div>
        {!teamMembers.length ? (
          <div className="acc-empty">No team-member payments in this view.</div>
        ) : (
          <div className="acc-reimb-list">
            {teamMembers.map((m) => {
              const pending = Number(m.pending) || 0;
              const paid = Number(m.reimbursed) || 0;
              const total = Number(m.total_paid) || 0;
              return (
                <div key={m.member_id || m.id || m.member_name || m.name} className="acc-reimb-row">
                  <div className="acc-reimb-name"><strong>{m.member_name || m.name || 'Team member'}</strong><span>Personal payments</span></div>
                  <div><span>Pending</span><strong className={pending > 0 ? 'acc-pending-amount' : ''}>{money(pending)}</strong></div>
                  <div><span>Paid</span><strong>{money(paid)}</strong></div>
                  <div><span>Total personal</span><strong>{money(total)}</strong></div>
                  <div className="acc-reimb-actions">
                    <button className="acc-ghost" onClick={() => filterToMember(m)}>View payments</button>
                    {elevated && pending > 0 && <button className="acc-primary" disabled={busy} onClick={() => reimburseMember(m)}>Mark reimbursement done</button>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {showRecordModal && (
        <PaymentModal
          project={selectedProject}
          onClose={() => setShowRecordModal(false)}
          onSaved={() => { setShowRecordModal(false); load(); flash('Payment recorded — approve it in your UPI app to settle it'); }}
        />
      )}

      {detail && (
        <div className="acc-drawer-back" onClick={() => setDetail(null)}>
          <aside className="acc-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="acc-drawer-head">
              <div>
                <div className="acc-eyebrow">Payment details</div>
                <div className="acc-drawer-amount">{money(detail.amount)}</div>
                <div className="acc-muted">{detail.reference || `Payment #${detail.id}`}</div>
              </div>
              <button className="acc-icon-btn" onClick={() => setDetail(null)} aria-label="Close"><X size={16} /></button>
            </div>

            <div className="acc-drawer-body">
              <div className="acc-detail-section">
                <div className="acc-section-label">Payment</div>
                <DetailRow label="Payment status" value={<StatusBadge value={detail.status} />} />
                <DetailRow label="Reimbursement" value={reimbLabel(detail)} />
                <DetailRow label="Payment date" value={fmtDate(detail.payment_date || detail.created_at)} />
                <DetailRow label="Payment source" value={sourceLabel(detail)} />
                <DetailRow label="Payment type" value={typeLabel(detail)} />
                <DetailRow label="Paid by" value={payerLabel(detail)} />
                <DetailRow label="Recorded by" value={detail.created_by_name || '—'} />
                <DetailRow label="Paid to" value={paidToLabel(detail)} />
                <DetailRow label="Vendor" value={detail.vendor_name || '—'} />
                <DetailRow label="Description" value={detail.purpose || detail.note || '—'} />
                <DetailRow label="Project" value={projectLabel(detail)} />
              </div>

              <div className="acc-detail-section">
                <div className="acc-section-label">UPI / UTR</div>
                <div className="acc-utr">
                  <span>{detail.transaction_ref || detail.reference || 'No transaction reference recorded'}</span>
                  {(detail.transaction_ref || detail.reference) && <button className="acc-ghost" onClick={() => copyRef(detail.transaction_ref || detail.reference)}><Copy size={13} /> Copy</button>}
                </div>
              </div>

              <div className="acc-detail-section">
                <div className="acc-section-label">Payment proof</div>
                {detail.proof_url ? (
                  <a className="acc-proof" href={detail.proof_url} target="_blank" rel="noreferrer"><FileText size={14} /> View proof</a>
                ) : <div className="acc-muted">No payment proof uploaded.</div>}
                <DetailRow label="Proof verification" value={detail.proof_verified ? 'Verified' : detail.proof_uploaded ? 'Pending verification' : 'Not uploaded'} />
                <DetailRow label="Verified by" value={detail.verified_by || '—'} />
                <DetailRow label="Verified at" value={detail.verified_at ? fmtDate(detail.verified_at) : '—'} />
              </div>

              <div className="acc-detail-section">
                <div className="acc-section-label">Reimbursement & audit</div>
                <DetailRow label="Reimbursement status" value={reimbLabel(detail)} />
                <DetailRow label="Processed by" value={detail.reimbursement_processed_by || '—'} />
                <DetailRow label="Processed at" value={detail.reimbursement_processed_at ? fmtDate(detail.reimbursement_processed_at) : '—'} />
                <DetailRow label="Created at" value={fmtDate(detail.created_at)} />
                <DetailRow label="Updated at" value={detail.updated_at ? fmtDate(detail.updated_at) : '—'} />
                <DetailRow label="Verified payer" value={detail.payer_account_owner_verified ? (detail.actual_payer || 'Yes') : 'Not available'} />
                {audit.length > 0 && (
                  <div className="acc-audit">
                    <div className="acc-section-label">Audit trail</div>
                    {audit.map((a) => (
                      <div key={a.id} className="acc-audit-row">
                        <span>{String(a.action || '').replace(/_/g, ' ')}</span>
                        <span>{a.actor_name || 'System'} · {fmtDate(a.created_at)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="acc-drawer-actions">
              {elevated && detail.proof_uploaded && !detail.proof_verified && <button className="acc-primary" disabled={busy} onClick={() => verify(detail)}>Verify payment</button>}
              {elevated && detail.payment_source === 'team_member' && ['pending', 'approved'].includes(String(detail.reimbursement_status || 'pending')) && (
                <button className="acc-primary" disabled={busy} onClick={() => reimburse(detail, 'paid')}>Mark reimbursed</button>
              )}
              {elevated && <button className="acc-ghost" disabled={busy} onClick={() => reconcile(detail, detail.status === 'paid' ? 'awaiting' : 'paid')}>{detail.status === 'paid' ? 'Reopen' : 'Mark paid'}</button>}
              <button className="acc-ghost" onClick={() => setDetail(null)}>Close</button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
