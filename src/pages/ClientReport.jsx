import React, { useEffect, useState } from 'react';
import { c, fmtDate, inr } from './admin/tabs/workflow/ui.jsx';

const API = '/api/public/reports';

function EvidenceCard({ item }) {
  const media = [...(item.photos || []), ...(item.videos || [])];
  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 14 }}>{item.location_name || 'Campaign location'}</strong>
        <span style={pill('#ECFDF5', '#047857')}>Approved</span>
      </div>
      {item.activity_description && <p style={{ fontSize: 13, color: c.body, margin: '8px 0' }}>{item.activity_description}</p>}
      {item.report_text && <p style={{ fontSize: 13, color: c.body, whiteSpace: 'pre-wrap', margin: '8px 0' }}>{item.report_text}</p>}
      {media.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10, marginTop: 10 }}>
          {media.map((url, i) => {
            const isVideo = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(String(url)) || String(url).includes('video');
            return isVideo
              ? <video key={i} src={url} controls style={{ width: '100%', height: 130, borderRadius: 10, objectFit: 'cover', background: '#F5F2EC' }} />
              : <a key={i} href={url} target="_blank" rel="noreferrer"><img src={url} alt={`Campaign evidence ${i + 1}`} style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 10, border: `1px solid ${c.border}` }} /></a>;
          })}
        </div>
      )}
      {(item.attendance_records?.length || item.sampling_records?.length) > 0 && (
        <div style={{ marginTop: 10, fontSize: 12, color: c.body }}>
          {item.attendance_records?.length > 0 && <div>Attendance: {item.attendance_records.join(' · ')}</div>}
          {item.sampling_records?.length > 0 && <div>Sampling: {item.sampling_records.join(' · ')}</div>}
        </div>
      )}
      {item.checklist?.length > 0 && (
        <div style={{ marginTop: 10, fontSize: 12, color: c.body, display: 'grid', gap: 3 }}>
          {item.checklist.map((row, i) => <div key={i}>{row.checked ? '✓' : '○'} {row.label}{row.note ? ` — ${row.note}` : ''}</div>)}
        </div>
      )}
      <div style={{ marginTop: 10, fontSize: 11.5, color: c.muted }}>Approved {fmtDate(item.approved_at)}</div>
    </div>
  );
}

function Countdown({ deadlineAt, remainingMs, overdue }) {
  const [, tick] = useState(0);
  useEffect(() => { const id = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(id); }, []);
  if (!deadlineAt) return null;
  const ms = new Date(deadlineAt).getTime() - Date.now();
  const secs = Math.max(0, Math.floor((overdue || ms <= 0 ? 0 : ms) / 1000));
  const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), s = secs % 60;
  const expired = overdue || ms <= 0;
  return (
    <div style={{ padding: '10px 14px', borderRadius: 10, background: expired ? '#FEF2F2' : '#FFF7E6', border: `1px solid ${expired ? '#FECACA' : '#FDE68A'}`, color: expired ? '#B91C1C' : '#B45309', fontWeight: 700, fontSize: 14 }}>
      {expired ? 'Payment deadline passed' : 'Balance payable within'} {expired ? '' : `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`}
    </div>
  );
}

const card = { background: '#fff', border: `1px solid ${c.border}`, borderRadius: 14, padding: 20, boxShadow: '0 2px 8px rgba(64,54,38,0.05)' };
const pill = (bg, fg) => ({ display: 'inline-flex', padding: '3px 9px', borderRadius: 999, fontSize: 11, fontWeight: 600, background: bg, color: fg });
const input = { minHeight: 40, padding: '9px 12px', border: `1px solid ${c.border}`, borderRadius: 10, fontSize: 13, width: '100%', boxSizing: 'border-box', outline: 'none' };
const primary = { background: '#FF7518', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 18px', fontSize: 13, fontWeight: 650, cursor: 'pointer' };
const ghost = { background: '#fff', color: c.text, border: `1px solid ${c.border}`, borderRadius: 10, padding: '10px 18px', fontSize: 13, fontWeight: 650, cursor: 'pointer' };

export default function ClientReport({ token }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [approval, setApproval] = useState({ name: '', notes: '' });
  const [payError, setPayError] = useState('');

  async function load() {
    setLoading(true); setError('');
    try {
      const res = await fetch(`${API}/${encodeURIComponent(token)}`, { headers: { Accept: 'application/json' } });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Report link unavailable');
      setData(json);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [token]);

  async function decide(decision) {
    setBusy(true); setNotice(''); setError('');
    try {
      const res = await fetch(`${API}/${encodeURIComponent(token)}/approval`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, name: approval.name, notes: approval.notes }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Unable to record your response');
      setNotice(decision === 'approve' ? 'Thank you — your approval has been recorded.' : 'Your change request has been sent to our team.');
      await load();
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }

  async function pay() {
    setBusy(true); setPayError('');
    try {
      const res = await fetch(`${API}/${encodeURIComponent(token)}/pay`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Payment collection is currently unavailable');
      const target = json.payu?.payment_url || json.payu?.url || json.intent_uri;
      if (target) window.location.assign(target);
      else setNotice(`Collect request ${json.reference || ''} created. Awaiting provider confirmation.`);
    } catch (e) { setPayError(e.message); } finally { setBusy(false); }
  }

  if (loading) return <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#FAF9F7', color: c.body }}>Loading your campaign report…</div>;
  if (error && !data) return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#FAF9F7', padding: 24 }}>
      <div style={{ ...card, maxWidth: 440, textAlign: 'center' }}>
        <div style={{ fontSize: 20, fontWeight: 700 }}>Report link unavailable</div>
        <p style={{ color: c.body, fontSize: 13 }}>{error}</p>
      </div>
    </div>
  );

  const { report, client, evidence, payment } = data;
  const awaitingApproval = ['published', 'changes_requested'].includes(report.status) && report.requires_client_approval !== false && report.client_approval_status !== 'approved';

  return (
    <div style={{ minHeight: '100vh', background: '#FAF9F7', color: c.text, fontFamily: 'Inter, system-ui, sans-serif', padding: '28px 20px 64px' }}>
      <div style={{ maxWidth: 920, margin: '0 auto', display: 'grid', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <img src='/btlbro-logo.png' alt='BTLbro' style={{ height: 32, width: 'auto', objectFit: 'contain' }} />
          <a href={report.pdf_url} target="_blank" rel="noreferrer" style={{ ...ghost, textDecoration: 'none', display: 'inline-block' }}>Download PDF</a>
        </div>

        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div><div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: c.muted, textTransform: 'uppercase' }}>Campaign completion report</div>
              <h1 style={{ margin: '6px 0 0', fontSize: 24, letterSpacing: '-0.02em' }}>{report.title}</h1></div>
            <span style={pill(report.status === 'client_approved' || report.status === 'closed' ? '#ECFDF5' : '#FFF7E6', report.status === 'client_approved' || report.status === 'closed' ? '#047857' : '#B45309')}>{report.status.replace('_', ' ')}</span>
          </div>
          <div style={{ fontSize: 13, color: c.body, marginTop: 10 }}>
            Prepared for <strong>{client?.name || 'Client'}</strong> · Published {fmtDate(report.published_at)}
          </div>
          {report.summary && <p style={{ fontSize: 13.5, color: c.body, lineHeight: 1.6 }}>{report.summary}</p>}
          {report.progress_snapshot && (
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginTop: 12, fontSize: 12.5, color: c.body }}>
              <span><strong>{report.progress_snapshot.executed_locations}/{report.progress_snapshot.total_locations}</strong> locations executed</span>
              <span><strong>{report.progress_snapshot.execution_percent}%</strong> complete</span>
              <span><strong>{report.progress_snapshot.approved_proof}</strong> approved proof items</span>
            </div>
          )}
        </div>

        {notice && <div style={{ ...card, background: '#ECFDF5', borderColor: '#A7F3D0', color: '#065F46', fontSize: 13 }}>{notice}</div>}
        {error && <div style={{ ...card, background: '#FEF2F2', borderColor: '#FECACA', color: '#B91C1C', fontSize: 13 }}>{error}</div>}

        <div style={card}>
          <h2 style={{ fontSize: 16, margin: '0 0 10px' }}>Approved Proof of Work</h2>
          <div style={{ display: 'grid', gap: 12 }}>
            {evidence.map((item) => <EvidenceCard key={item.id} item={item} />)}
            {!evidence.length && <div style={{ fontSize: 13, color: c.muted }}>No approved evidence yet.</div>}
          </div>
        </div>

        {awaitingApproval && (
          <div style={card}>
            <h2 style={{ fontSize: 16, margin: '0 0 6px' }}>Client approval</h2>
            <p style={{ fontSize: 13, color: c.body, margin: '0 0 14px' }}>Please confirm the campaign report or request changes before we close the project.</p>
            <div style={{ display: 'grid', gap: 10 }}>
              <input style={input} placeholder="Your name" value={approval.name} onChange={(e) => setApproval({ ...approval, name: e.target.value })} />
              <textarea style={{ ...input, minHeight: 76, resize: 'vertical' }} placeholder="Notes (required for change requests)" value={approval.notes} onChange={(e) => setApproval({ ...approval, notes: e.target.value })} />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" style={primary} disabled={busy} onClick={() => decide('approve')}>Approve report</button>
                <button type="button" style={ghost} disabled={busy || !approval.notes.trim()} onClick={() => decide('request_changes')}>Request changes</button>
              </div>
            </div>
          </div>
        )}

        <div style={card}>
          <h2 style={{ fontSize: 16, margin: '0 0 10px' }}>Payment summary</h2>
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', fontSize: 13 }}>
            <span>Quoted: <strong>{inr(payment.quoted)}</strong></span>
            <span>Received: <strong>{inr(payment.received)}</strong></span>
            <span>Outstanding: <strong style={{ color: payment.outstanding > 0 ? c.dangerFg : c.okFg }}>{inr(payment.outstanding)}</strong></span>
          </div>
          {payment.outstanding > 0 && <div style={{ marginTop: 14, display: 'grid', gap: 10 }}>
            {payment.deadline_at && <Countdown deadlineAt={payment.deadline_at} remainingMs={payment.remaining_ms} overdue={payment.overdue} />}
            <div><button type="button" style={primary} disabled={busy} onClick={pay}>Pay {inr(payment.outstanding)} now</button></div>
            {payError && <div style={{ fontSize: 12.5, color: '#B91C1C' }}>{payError}</div>}
            <div style={{ fontSize: 11.5, color: c.muted }}>Payments are confirmed only after the payment provider verifies the transaction. Simulated responses are never recorded as real payments.</div>
          </div>}
        </div>
      </div>
    </div>
  );
}
