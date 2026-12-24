import React, { useCallback, useEffect, useState } from 'react';
import { c, ui, inr, Button, selectStyle, ResponseBanner, PageHeader, KpiCard, isManager } from './ui.jsx';
import BookingsView, { BookingDetail } from './BookingsView.jsx';
import { ReceeView, LocationsView, TeamRolesView } from './OperationsView.jsx';
import { ProofView, ReportsView, PaymentsView, ClosureView } from './DeliveryView.jsx';
import {
  getWorkflowDashboard, getWorkflowBookings, getWorkflowBooking, getWorkflowWorkloads, getWorkflowTeamRoles,
} from '../../api.js';

const SUBVIEWS = [
  ['bookings', 'Bookings & Projects'],
  ['my_projects', 'My Projects'],
  ['recee', 'RECCE & Operations'],
  ['locations', 'Location Management'],
  ['proof', 'Proof of Work'],
  ['reports', 'Client Reports'],
  ['payments', 'Payments'],
  ['team', 'Team & Roles'],
];

export default function WorkflowConsole({ staff }) {
  const [view, setView] = useState('bookings');
  const [dashboard, setDashboard] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [workloads, setWorkloads] = useState([]);
  const [team, setTeam] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [stats, list, work, roles] = await Promise.all([
        getWorkflowDashboard(), getWorkflowBookings(), getWorkflowWorkloads(), getWorkflowTeamRoles(),
      ]);
      setDashboard(stats);
      setBookings(list.bookings || []);
      setWorkloads(work.workloads || []);
      setTeam(roles.team || work.team || []);
      setSelectedId((prev) => {
        if (prev && (list.bookings || []).some((b) => b.booking_key === `PRJ-${prev}`)) return prev;
        const first = (list.bookings || []).find((b) => b.booking_key?.startsWith('PRJ-'));
        return first ? first.id : null;
      });
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, []);

  const loadBooking = useCallback(async (id) => {
    if (id == null) { setBooking(null); return; }
    try { const res = await getWorkflowBooking(`PRJ-${id}`); setBooking(res.booking); }
    catch (e) { setError(e.message); }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);
  useEffect(() => { loadBooking(selectedId); }, [selectedId, loadBooking]);

  const onUpdated = useCallback(async () => { await loadAll(); if (selectedId != null) await loadBooking(selectedId); }, [loadAll, loadBooking, selectedId]);

  const myProjects = bookings.filter((b) => {
    if (!b.booking_key?.startsWith('PRJ-')) return false;
    if (isManager(staff)) return true;
    return (workloads.find((w) => Number(w.id) === Number(staff?.id))?.assignments || [])
      .some((a) => Number(a.project_id) === Number(b.id));
  });

  const projectOptions = bookings.filter((b) => b.booking_key?.startsWith('PRJ-'));

  return (
    <div style={ui.page}>
      <PageHeader title="Project Management Console"
        subtitle="One booking-to-closure workflow: RECCE, staffing, execution, approved Proof of Work, secure client reports and verified payments.">
        <Button onClick={loadAll} disabled={loading}>Refresh</Button>
      </PageHeader>

      <ResponseBanner error={error} />

      <div style={ui.kpiRow}>
        <KpiCard label="Total bookings" value={dashboard?.total_bookings ?? '—'} icon={<span>◇</span>} />
        <KpiCard label="Active projects" value={dashboard?.active_projects ?? '—'} />
        <KpiCard label="Locations" value={dashboard?.total_locations ?? '—'} />
        <KpiCard label="RECCE pending" value={dashboard?.recee_pending ?? '—'} />
        <KpiCard label="Proof pending" value={dashboard?.proof_pending ?? '—'} />
        <KpiCard label="Reports published" value={dashboard?.reports_published ?? '—'} />
        <KpiCard label="Overdue" value={dashboard?.overdue_projects ?? '—'} accent={dashboard?.overdue_projects ? c.dangerFg : undefined} />
        <KpiCard label="Outstanding" value={inr(dashboard?.outstanding_balance || 0)} accent={dashboard?.outstanding_balance ? c.dangerFg : c.okFg} />
      </div>

      <div style={{ ...ui.card, marginBottom: 16 }}>
        <div style={ui.tabBar}>
          {SUBVIEWS.map(([key, label]) => (
            <button key={key} type="button" style={ui.tabBtn(view === key)} onClick={() => setView(key)}>{label}</button>
          ))}
        </div>
        <div style={{ ...ui.filterBar, borderBottom: 'none' }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: c.body }}>Active project</span>
          <div style={{ flex: '1 1 260px', maxWidth: 420 }}>
            <select aria-label="Active project" style={selectStyle} value={selectedId ?? ''} onChange={(e) => setSelectedId(e.target.value ? Number(e.target.value) : null)}>
              <option value="">Select project…</option>
              {projectOptions.map((b) => <option key={b.id} value={b.id}>{b.project?.name || b.booking_key} · {b.booking_key}{b.overdue ? ' (overdue)' : ''}</option>)}
            </select>
          </div>
          {booking?.report?.secure_url && <a href={booking.report.secure_url} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: c.accentDeep, marginLeft: 'auto' }}>Open client report ↗</a>}
        </div>
      </div>

      {loading && !dashboard ? <div style={{ ...ui.card, padding: 32, color: c.muted, fontSize: 13 }}>Loading console…</div> : (
        <div style={{ display: 'grid', gap: 16 }}>
          {view === 'bookings' && <BookingsView bookings={bookings} staff={staff} onSelect={setSelectedId} onUpdated={onUpdated} />}
          {view === 'my_projects' && <BookingsView bookings={myProjects} staff={staff} onSelect={setSelectedId} onUpdated={onUpdated} />}
          {view === 'recee' && <ReceeView booking={booking} team={team} staff={staff} onUpdated={onUpdated} />}
          {view === 'locations' && <LocationsView booking={booking} team={team} staff={staff} onUpdated={onUpdated} />}
          {view === 'proof' && <ProofView booking={booking} staff={staff} onUpdated={onUpdated} />}
          {view === 'reports' && <ReportsView booking={booking} staff={staff} onUpdated={onUpdated} />}
          {view === 'payments' && <PaymentsView bookings={bookings} staff={staff} onUpdated={onUpdated} />}
          {view === 'team' && <TeamRolesView booking={booking} team={team} workloads={workloads} staff={staff} onUpdated={onUpdated} />}
          {booking && ['recee', 'locations', 'proof', 'reports', 'payments'].includes(view) && <ClosureView booking={booking} staff={staff} onUpdated={onUpdated} />}
          {view === 'bookings' && selectedId != null && <BookingDetail projectId={selectedId} staff={staff} onClose={() => setSelectedId(null)} onUpdated={onUpdated} />}
        </div>
      )}
    </div>
  );
}
