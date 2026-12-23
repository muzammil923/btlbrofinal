import React, { useState, useEffect } from 'react';
import {
  CreditCard, MapPin, Users, TrendingUp, Package, Clock,
  FolderKanban, RefreshCw, Loader2, Database, FileText, ArrowUpRight, Lock,
} from 'lucide-react';
import {
  getOrders, getTeam, getRecords, getDriveStatus, getUpiSummary, getUpiLedger,
  getProjects, getStaffUser, staffRole,
} from '../api.js';
import { c, inrShort, fmtDay, fmtDate } from '../theme.js';

const KPI_TONES = {
  orange: { color: '#FF7518', bg: '#FFF3EA' },
  green: { color: '#059669', bg: '#ECFDF5' },
  amber: { color: '#B45309', bg: '#FFF7E6' },
  blue: { color: '#2563EB', bg: '#EFF6FF' },
  purple: { color: '#7C3AED', bg: '#F5F3FF' },
  teal: { color: '#0D9488', bg: '#F0FDFA' },
  slate: { color: '#525252', bg: '#F5F5F5' },
};

const ORDER_TONE = {
  paid: { bg: c.okBg, fg: c.okFg },
  processed: { bg: c.infoBg, fg: c.infoFg },
  delivered: { bg: c.okBg, fg: c.okFg },
  pending: { bg: c.warnBg, fg: c.warnFg },
  placed: { bg: c.infoBg, fg: c.infoFg },
  in_progress: { bg: c.infoBg, fg: c.infoFg },
  on_hold: { bg: c.warnBg, fg: c.warnFg },
  cancelled: { bg: c.dangerBg, fg: c.dangerFg },
  failed: { bg: c.dangerBg, fg: c.dangerFg },
};

function titleCase(value) {
  return String(value || '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function projectStatus(status) {
  const s = String(status || 'draft').toLowerCase();
  if (['pending', 'pending_approval', 'approval'].includes(s)) {
    return { label: 'Pending Approval', bg: c.warnBg, fg: c.warnFg };
  }
  if (['active', 'in_progress', 'processing', 'live'].includes(s)) {
    return { label: 'Active', bg: c.okBg, fg: c.okFg };
  }
  if (s === 'draft') return { label: 'Draft', bg: '#F5F5F5', fg: '#737373' };
  if (['completed', 'delivered', 'done'].includes(s)) return { label: 'Completed', bg: c.infoBg, fg: c.infoFg };
  if (['cancelled', 'failed'].includes(s)) return { label: titleCase(s), bg: c.dangerBg, fg: c.dangerFg };
  return { label: titleCase(s), bg: c.infoBg, fg: c.infoFg };
}

function orderTone(status) {
  return ORDER_TONE[String(status || '').toLowerCase()] || { bg: c.infoBg, fg: c.infoFg };
}

function StatusBadge({ label, bg, fg }) {
  return <span className="btl-status-badge" style={{ background: bg, color: fg }}>{label}</span>;
}

function sevenDaySeries(payments) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
  const values = days.map(() => 0);
  for (const p of payments || []) {
    if (p.direction !== 'in' || p.status !== 'paid') continue;
    const raw = p.paid_at || p.created_at || p.updated_at;
    if (!raw) continue;
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) continue;
    date.setHours(0, 0, 0, 0);
    const index = days.findIndex((d) => d.getTime() === date.getTime());
    if (index >= 0) values[index] += Number(p.amount) || 0;
  }
  return days.map((date, i) => ({ date, value: values[i] }));
}

function MoneyChart({ series }) {
  const values = series.map((point) => point.value);
  const max = Math.max(...values, 1);
  const width = 320;
  const height = 92;
  const pad = 5;
  const step = values.length > 1 ? (width - pad * 2) / (values.length - 1) : 0;
  const points = values.map((value, i) => {
    const x = pad + i * step;
    const y = height - pad - (value / max) * (height - pad * 2);
    return [x, y];
  });
  const line = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const baseline = height - pad;
  const area = points.length
    ? `${line} L ${points[points.length - 1][0].toFixed(1)} ${baseline} L ${points[0][0].toFixed(1)} ${baseline} Z`
    : '';
  const last = points[points.length - 1];
  const hasMoney = values.some((v) => v > 0);

  return (
    <div className="btl-money-chart">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label="Money collected over the last seven days">
        <line x1={pad} y1={baseline} x2={width - pad} y2={baseline} stroke="#2E2E2E" strokeWidth="1" />
        {hasMoney && <path d={area} fill="rgba(255,117,24,0.12)" />}
        {hasMoney && <path d={line} fill="none" stroke="#FF7518" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
        {hasMoney && last && (
          <>
            <circle cx={last[0]} cy={last[1]} r="5" fill="rgba(255,117,24,0.22)" />
            <circle cx={last[0]} cy={last[1]} r="2.6" fill="#FF7518" />
          </>
        )}
      </svg>
      <div className="btl-money-chart-labels">
        <span>{series[0]?.date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
        <span>{series[series.length - 1]?.date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
      </div>
      {!hasMoney && <div className="btl-money-empty">No collected payments in this seven-day window.</div>}
    </div>
  );
}

export default function DashboardTab({ onNavigate }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recentOrders, setRecentOrders] = useState([]);
  const [myProjects, setMyProjects] = useState([]);
  const [moneySeries, setMoneySeries] = useState(() => sevenDaySeries([]));
  const me = getStaffUser();
  const firstName = String(me?.name || '').trim().split(/\s+/)[0] || 'there';
  const canSeeMoney = ['manager', 'bdm', 'ops_manager', 'super_admin'].includes(staffRole());

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [ordersRes, teamRes, recordsRes, driveRes, moneyRes, projectsRes, ledgerRes] = await Promise.allSettled([
        getOrders(),
        getTeam(),
        getRecords({ limit: 500 }),
        getDriveStatus(),
        canSeeMoney ? getUpiSummary() : Promise.resolve(null),
        getProjects(),
        canSeeMoney ? getUpiLedger({ limit: 300 }) : Promise.resolve(null),
      ]);

      const orders = ordersRes.status === 'fulfilled' ? ordersRes.value.orders || [] : [];
      const team = teamRes.status === 'fulfilled' ? teamRes.value.members || [] : [];
      const records = recordsRes.status === 'fulfilled' ? recordsRes.value.records || [] : [];
      const drive = driveRes.status === 'fulfilled' ? driveRes.value : {};
      const money = moneyRes.status === 'fulfilled' && moneyRes.value ? moneyRes.value : null;
      const projects = projectsRes.status === 'fulfilled'
        ? (Array.isArray(projectsRes.value) ? projectsRes.value : (projectsRes.value.projects || []))
        : [];
      const payments = ledgerRes.status === 'fulfilled' && ledgerRes.value ? (ledgerRes.value.payments || []) : [];

      const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.invoice?.total) || 0), 0);
      const pendingOrders = orders.filter((o) => o.status === 'pending').length;
      const processedOrders = orders.filter((o) => o.status === 'processed' || o.status === 'paid' || o.status === 'delivered').length;
      const paidOrders = orders.filter((o) => o.status === 'paid' || o.status === 'delivered').length;
      const activeProjects = projects.filter((p) => ['active', 'in_progress', 'processing', 'live'].includes(String(p.status || '').toLowerCase())).length;

      setStats({
        totalOrders: orders.length,
        totalRevenue,
        pendingOrders,
        processedOrders,
        paidOrders,
        teamCount: team.length,
        locationCount: records.length,
        projectCount: projects.length,
        activeProjects,
        syncStatus: drive.lastSyncStatus || 'unknown',
        lastSync: drive.lastSyncAt || null,
        collected: money ? Number(money.in_paid) || 0 : null,
        awaiting: money ? (Number(money.in_pending) || 0) + (Number(money.in_failed) || 0) : null,
        movements: money ? Number(money.count) || 0 : null,
      });
      setRecentOrders([...orders].reverse().slice(0, 5));
      setMyProjects(projects.slice(0, 8));
      setMoneySeries(sevenDaySeries(payments));
    } catch (e) {
      setError(e.message || 'Dashboard data could not be loaded.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <div className="btl-dashboard">
        <div className="btl-panel" style={{ padding: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, color: c.muted, fontSize: 13 }}>
          <Loader2 size={18} className="spin" /> Loading dashboard…
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="btl-dashboard">
        <div className="btl-panel" style={{ padding: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 14, fontWeight: 650, color: c.text }}>Dashboard unavailable</div>
          <div style={{ marginTop: 6, fontSize: 13, color: c.muted }}>{error || 'No dashboard data was returned.'}</div>
          <button type="button" onClick={load} style={{ marginTop: 16, display: 'inline-flex', alignItems: 'center', gap: 6, border: '1px solid #EAEAEA', background: '#fff', borderRadius: 10, padding: '9px 14px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', color: c.text }}>
            <RefreshCw size={14} /> Try again
          </button>
        </div>
      </div>
    );
  }

  const cards = [
    { label: 'Total Orders', value: stats.totalOrders, hint: `${stats.processedOrders} processed`, icon: CreditCard, tone: KPI_TONES.orange },
    { label: 'Revenue', value: inrShort(stats.totalRevenue), hint: `${stats.paidOrders} paid orders`, icon: TrendingUp, tone: KPI_TONES.green },
    { label: 'Pending', value: stats.pendingOrders, hint: stats.pendingOrders ? 'Needs attention' : 'All clear', icon: Clock, tone: KPI_TONES.amber },
    { label: 'Team Members', value: stats.teamCount, hint: 'Active team', icon: Users, tone: KPI_TONES.blue },
    { label: 'Locations', value: stats.locationCount, hint: 'Synced records', icon: MapPin, tone: KPI_TONES.purple },
    { label: 'Processed', value: stats.processedOrders, hint: 'Completed or paid', icon: Package, tone: KPI_TONES.teal },
    { label: 'My Projects', value: stats.projectCount, hint: `${stats.activeProjects} active`, icon: FolderKanban, tone: KPI_TONES.orange, tab: 'projects' },
  ];

  const syncTone = stats.syncStatus === 'success'
    ? { label: 'Synced', bg: c.okBg, fg: c.okFg }
    : stats.syncStatus === 'failed' || stats.syncStatus === 'error'
      ? { label: 'Sync failed', bg: c.dangerBg, fg: c.dangerFg }
      : { label: 'Not synced yet', bg: '#F5F5F5', fg: '#737373' };

  return (
    <div className="btl-dashboard">
      <div className="btl-dashboard-welcome">
        <div>
          <div className="btl-dashboard-eyebrow">Welcome back, {firstName}</div>
          <p className="btl-dashboard-subtitle">Orders, collections, projects and sheet-sync status at a glance.</p>
        </div>
      </div>

      <div className="btl-kpi-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`btl-kpi-card${card.tab ? ' is-clickable' : ''}`}
              onClick={() => card.tab && onNavigate?.(card.tab)}
              role={card.tab ? 'button' : undefined}
              tabIndex={card.tab ? 0 : undefined}
              onKeyDown={(e) => { if (card.tab && (e.key === 'Enter' || e.key === ' ')) onNavigate?.(card.tab); }}
            >
              <div className="btl-kpi-top">
                <span className="btl-kpi-label">{card.label}</span>
                <span className="btl-kpi-icon" style={{ background: card.tone.bg, color: card.tone.color }}>
                  <Icon size={18} />
                </span>
              </div>
              <div>
                <div className="btl-kpi-value">{card.value}</div>
                <div className="btl-kpi-hint">{card.hint}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="btl-dashboard-main">
        <section className="btl-panel">
          <div className="btl-panel-head">
            <div className="btl-panel-title-row">
              <span className="btl-panel-title-icon"><FolderKanban size={16} /></span>
              <h2 className="btl-panel-title">My Projects</h2>
            </div>
            <button type="button" className="btl-panel-link" onClick={() => onNavigate?.('projects')}>
              View All Projects →
            </button>
          </div>
          <div className="btl-project-grid">
            {myProjects.length === 0 ? (
              <div className="btl-project-empty">No projects are assigned yet.</div>
            ) : myProjects.map((project) => {
              const tone = projectStatus(project.status);
              const subtitle = [project.brand, project.city].filter(Boolean).join(' · ') || 'BTLbro project';
              return (
                <button
                  key={project.id}
                  type="button"
                  className="btl-project-card"
                  onClick={() => onNavigate?.('projects', { projectId: project.id })}
                >
                  <div>
                    <div className="btl-project-id">{project.project_number || `Project #${project.id}`}</div>
                    <div className="btl-project-name">{project.name || 'Untitled project'}</div>
                    <div className="btl-project-sub">{subtitle}</div>
                  </div>
                  <StatusBadge label={tone.label} bg={tone.bg} fg={tone.fg} />
                </button>
              );
            })}
          </div>
        </section>

        <section className="btl-money-card">
          <div className="btl-money-head">
            <div>
              <h2 className="btl-money-title">Money In</h2>
              <p className="btl-money-sub">Collected and awaiting across the payment ledger</p>
            </div>
            {stats.collected !== null && (
              <button type="button" className="btl-money-link" onClick={() => onNavigate?.('payments')}>
                View Details →
              </button>
            )}
          </div>

          {stats.collected === null ? (
            <div className="btl-money-locked">
              <Lock size={16} style={{ marginBottom: 8 }} />
              Payments are restricted to manager-level roles. Ask an admin if you need access.
            </div>
          ) : (
            <>
              <div className="btl-money-metrics">
                <div>
                  <div className="btl-money-metric-label">Collected</div>
                  <div className="btl-money-metric-value accent">{inrShort(stats.collected)}</div>
                </div>
                <div>
                  <div className="btl-money-metric-label">Awaiting</div>
                  <div className="btl-money-metric-value">{inrShort(stats.awaiting)}</div>
                </div>
                <div>
                  <div className="btl-money-metric-label">Movements</div>
                  <div className="btl-money-metric-value">{stats.movements}</div>
                </div>
              </div>
              <MoneyChart series={moneySeries} />
            </>
          )}
        </section>
      </div>

      <div className="btl-bottom-grid">
        <section className="btl-panel btl-bottom-panel">
          <div className="btl-panel-head">
            <div className="btl-panel-title-row">
              <span className="btl-panel-title-icon"><Database size={16} /></span>
              <h2 className="btl-panel-title">Sheet Sync</h2>
            </div>
            <StatusBadge label={syncTone.label} bg={syncTone.bg} fg={syncTone.fg} />
          </div>
          <div className="btl-sync-body">
            <div>
              <div className="btl-sync-row">
                <span className="btl-sync-label">Connection status</span>
                <span className="btl-sync-value">{syncTone.label}</span>
              </div>
              <div className="btl-sync-row">
                <span className="btl-sync-label">Last sync</span>
                <span className="btl-sync-value">{stats.lastSync ? fmtDate(stats.lastSync) : 'Never synced'}</span>
              </div>
              <div className="btl-sync-row">
                <span className="btl-sync-label">Source</span>
                <span className="btl-sync-value">Master Google Sheet</span>
              </div>
            </div>
            <button type="button" className="btl-sync-action" onClick={() => onNavigate?.('drive')}>
              <RefreshCw size={15} /> Manage Sync
            </button>
          </div>
        </section>

        <section className="btl-panel btl-bottom-panel">
          <div className="btl-panel-head">
            <div className="btl-panel-title-row">
              <span className="btl-panel-title-icon"><FileText size={16} /></span>
              <h2 className="btl-panel-title">Recent Orders</h2>
            </div>
            <button type="button" className="btl-panel-link" onClick={() => onNavigate?.('orders')}>
              View All Orders →
            </button>
          </div>
          <div className="btl-orders-wrap">
            {recentOrders.length === 0 ? (
              <div className="btl-orders-empty">No orders have been placed yet.</div>
            ) : (
              <table className="btl-orders-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th className="right">Amount</th>
                    <th className="right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => {
                    const tone = orderTone(order.status);
                    return (
                      <tr key={order.id}>
                        <td><span className="btl-order-id">{order.order_number || `#${order.id}`}</span></td>
                        <td><span className="btl-order-date">{order.created_at ? fmtDay(order.created_at) : '—'}</span></td>
                        <td><StatusBadge label={titleCase(order.status || 'order')} bg={tone.bg} fg={tone.fg} /></td>
                        <td className="right"><span className="btl-order-amount">{inrShort(order.invoice?.total)}</span></td>
                        <td className="right">
                          <button type="button" className="btl-order-action" onClick={() => onNavigate?.('orders')}>
                            View <ArrowUpRight size={11} style={{ verticalAlign: -1 }} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
