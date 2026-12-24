import React, { useState } from 'react';
import { c, ui, inr, fmtDate, Badge, Button, Field, inputStyle, selectStyle, textareaStyle, SectionCard, Checklist, Countdown, ResponseBanner, TwoCol, Grid, EvidenceGallery, isManager, isFinance } from './ui.jsx';
import {
  uploadWorkflowEvidence, submitWorkflowProof, reviewWorkflowProof,
  generateWorkflowReport, publishWorkflowReport, confirmWorkflowPayment,
  processWorkflowReminders, closeWorkflowProject,
} from '../../api.js';

const emptyProof = { location_id: '', photos: '', videos: '', activity_description: '', attendance_records: '', sampling_records: '', report_text: '', notes: '' };

export function ProofView({ booking, staff, onUpdated }) {
  const projectId = booking?.project?.id;
  const [form, setForm] = useState(emptyProof);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [reviewNotes, setReviewNotes] = useState({});
  if (!projectId) return <SectionCard title="Proof of Work"><div style={{ color: c.muted, fontSize: 13 }}>Select a project to manage evidence.</div></SectionCard>;

  const proof = booking.proof || [];
  const locations = booking.locations || [];
  const lines = (v) => String(v || '').split('\n').map((s) => s.trim()).filter(Boolean);

  async function upload(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true); setError(''); setNotice('');
    try {
      const res = await uploadWorkflowEvidence(files);
      const urls = res.files.map((f) => f.url);
      setForm((f) => ({
        ...f,
        photos: [...lines(f.photos), ...urls].join('\n'),
      }));
      setNotice(`Uploaded ${urls.length} file(s). They will be attached when you submit this proof round.`);
    } catch (err) { setError(err.message); } finally { setUploading(false); e.target.value = ''; }
  }

  async function run(fn, message) {
    setBusy(true); setNotice(''); setError('');
    try { await fn(); setNotice(message); setForm(emptyProof); await onUpdated(); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <ResponseBanner notice={notice} error={error} />
      <TwoCol>
        <SectionCard title={`Submit Proof of Work · ${booking.project.name || projectId}`} subtitle="Progressive evidence rounds; only PM-approved items reach the client.">
          <form onSubmit={(e) => { e.preventDefault(); run(() => submitWorkflowProof(projectId, {
            location_id: form.location_id || undefined,
            photos: lines(form.photos),
            videos: lines(form.videos),
            activity_description: form.activity_description,
            attendance_records: lines(form.attendance_records),
            sampling_records: lines(form.sampling_records),
            report_text: form.report_text,
            notes: form.notes,
          }), 'Proof submitted for PM review'); }} style={{ display: 'grid', gap: 12 }}>
            <Field label="Location"><select style={selectStyle} value={form.location_id} onChange={(e) => setForm({ ...form, location_id: e.target.value })}>
              <option value="">Project-wide</option>{locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select></Field>
            <Field label="Upload photographs / videos / PDF" hint="Max 12 files, 25 MB each; URLs are added to the evidence list below.">
              <input type="file" multiple accept="image/*,video/*,application/pdf" disabled={uploading} onChange={upload} style={inputStyle} />
            </Field>
            <Field label="Photo / PDF URLs (one per line)"><textarea style={textareaStyle} value={form.photos} onChange={(e) => setForm({ ...form, photos: e.target.value })} /></Field>
            <Field label="Video URLs (one per line)"><textarea style={textareaStyle} value={form.videos} onChange={(e) => setForm({ ...form, videos: e.target.value })} /></Field>
            <Field label="Activity description"><textarea style={textareaStyle} value={form.activity_description} onChange={(e) => setForm({ ...form, activity_description: e.target.value })} /></Field>
            <Grid min={160}>
              <Field label="Attendance records (one per line)"><textarea style={textareaStyle} value={form.attendance_records} onChange={(e) => setForm({ ...form, attendance_records: e.target.value })} /></Field>
              <Field label="Sampling records (one per line)"><textarea style={textareaStyle} value={form.sampling_records} onChange={(e) => setForm({ ...form, sampling_records: e.target.value })} /></Field>
            </Grid>
            <Field label="Report text"><textarea style={textareaStyle} value={form.report_text} onChange={(e) => setForm({ ...form, report_text: e.target.value })} /></Field>
            <Field label="Internal notes"><input style={inputStyle} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
            <Button variant="primary" disabled={busy || uploading}>Submit proof round</Button>
          </form>
        </SectionCard>

        <SectionCard title="Evidence rounds & approval" subtitle={`${proof.filter((p) => p.status === 'approved').length} of ${proof.length} approved`}>
          <div style={{ display: 'grid', gap: 14 }}>
            {proof.map((p) => (
              <div key={p.id} style={{ border: `1px solid ${c.border}`, borderRadius: 12, padding: 14, display: 'grid', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <div><strong>Round {p.submission_round} · {p.location_name || 'Project-wide'}</strong>
                    <div style={{ fontSize: 11.5, color: c.muted }}>{p.created_by_name} · {fmtDate(p.created_at)}</div>
                  </div>
                  <Badge status={p.status} />
                </div>
                {p.activity_description && <div style={{ fontSize: 12.5, color: c.body }}>{p.activity_description}</div>}
                <EvidenceGallery items={[...(p.photos || []), ...(p.videos || [])]} />
                {isManager(staff) && ['submitted', 'under_review', 'correction_requested'].includes(p.status) && (
                  <div style={{ display: 'grid', gap: 8, paddingTop: 6, borderTop: `1px solid ${c.divider}` }}>
                    <input style={inputStyle} placeholder="Review notes / correction instructions" value={reviewNotes[p.id] || ''}
                      onChange={(e) => setReviewNotes({ ...reviewNotes, [p.id]: e.target.value })} />
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <Button variant="primary" disabled={busy} onClick={() => run(() => reviewWorkflowProof(projectId, p.id, { decision: 'approve', notes: reviewNotes[p.id] || '' }), 'Proof approved & visible to client')}>Approve</Button>
                      <Button disabled={busy || !(reviewNotes[p.id] || '').trim()} onClick={() => run(() => reviewWorkflowProof(projectId, p.id, { decision: 'request_correction', notes: reviewNotes[p.id] }), 'Correction requested')}>Request correction</Button>
                      <Button variant="danger" disabled={busy || !(reviewNotes[p.id] || '').trim()} onClick={() => run(() => reviewWorkflowProof(projectId, p.id, { decision: 'reject', notes: reviewNotes[p.id] }), 'Proof rejected')}>Reject</Button>
                    </div>
                  </div>
                )}
                {p.review_notes && <div style={{ fontSize: 12, color: p.status === 'approved' ? c.okFg : c.dangerFg }}>Review: {p.review_notes}</div>}
              </div>
            ))}
            {!proof.length && <div style={{ color: c.muted, fontSize: 13 }}>No proof submitted yet.</div>}
          </div>
        </SectionCard>
      </TwoCol>
    </div>
  );
}

export function ReportsView({ booking, staff, onUpdated }) {
  const projectId = booking?.project?.id;
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [regen, setRegen] = useState(false);
  if (!projectId) return <SectionCard title="Client Reports"><div style={{ color: c.muted, fontSize: 13 }}>Select a project to manage its client report.</div></SectionCard>;

  const report = booking.report;
  const payment = booking.payments || {};

  async function run(fn, message) {
    setBusy(true); setNotice(''); setError('');
    try { await fn(); setNotice(message); await onUpdated(); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  async function downloadPdf() {
    setError('');
    try {
      const token = JSON.parse(sessionStorage.getItem('btl_shop_token') || 'null');
      const res = await fetch(`/api/admin/workflow/projects/${projectId}/report/pdf`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Unable to download PDF');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `campaign-report-${projectId}.pdf`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) { setError(err.message); }
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <ResponseBanner notice={notice} error={error} />
      <SectionCard title={`Client Report · ${booking.project.name || projectId}`} subtitle="Only PM-approved Proof of Work is included. Publishing creates the final invoice and a 24-hour payment window."
        actions={<>
          <Button disabled={busy} onClick={() => run(() => generateWorkflowReport(projectId), 'Draft report generated')}>Generate draft</Button>
          {isManager(staff) && <Button variant="primary" disabled={busy} onClick={() => run(() => publishWorkflowReport(projectId, { regenerate_token: regen }), 'Report published & secure link created')}>Publish client report</Button>}
          {report && <Button disabled={busy} onClick={downloadPdf}>Download PDF</Button>}
        </>}>
        {report ? <div style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <Badge status={report.status} /><Badge status={report.client_approval_status || 'pending'} label={`Client: ${report.client_approval_status || 'pending'}`} />
            <Badge status={report.payment_status || 'pending'} label={`Payment: ${report.payment_status || 'pending'}`} />
            {payment.outstanding > 0 && payment.deadline_at && <Countdown deadlineAt={payment.deadline_at} remainingMs={payment.remaining_ms} overdue={payment.overdue} />}
          </div>
          <Grid min={180}>
            {[
              ['Generated', fmtDate(report.generated_at)],
              ['Published', fmtDate(report.published_at)],
              ['Payment deadline', fmtDate(report.payment_deadline_at)],
              ['Approved evidence', (report.approved_evidence_ids || []).length],
              ['Final invoice', report.final_invoice_id ? `#${report.final_invoice_id}` : '—'],
              ['Receipt', report.payment_receipt_id || '—'],
            ].map(([k, v]) => <div key={k} style={ui.kpiCard}><span style={ui.kpiLabel}>{k}</span><span style={{ fontSize: 14, fontWeight: 650 }}>{v}</span></div>)}
          </Grid>
          {report.secure_url && <div style={{ padding: 12, borderRadius: 10, background: c.sunken, fontSize: 12.5, wordBreak: 'break-all' }}>
            <strong>Secure client link:</strong> <a href={report.secure_url} target="_blank" rel="noreferrer">{report.secure_url}</a>
            <div style={{ marginTop: 8 }}><label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={regen} onChange={(e) => setRegen(e.target.checked)} /> Regenerate link on next publish (revokes previous link)
            </label></div>
          </div>}
          <div>
            <div style={{ ...ui.cardTitle, marginBottom: 8 }}>Location summaries ({report.location_summaries?.length || 0})</div>
            {(report.location_summaries || []).map((s) => <div key={s.location_id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '8px 0', borderBottom: `1px solid ${c.divider}`, fontSize: 12.5 }}>
              <span><strong>{s.location_name}</strong> · {s.activity || 'No approved activity'}</span>
              <span>{s.evidence_count} item(s) <Badge status={s.status} /></span>
            </div>)}
          </div>
        </div> : <div style={{ color: c.muted, fontSize: 13 }}>No report yet. Generate a draft once execution and PM-approved proof are ready.</div>}
      </SectionCard>
    </div>
  );
}

export function PaymentsView({ bookings, staff, onUpdated }) {
  const [selectedKey, setSelectedKey] = useState('');
  const [form, setForm] = useState({ amount: '', reference: '', method: 'upi', payer_name: '', note: '', verify_with_provider: false });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const rows = bookings.filter((b) => b.booking_key?.startsWith('PRJ-'));
  const selected = rows.find((b) => b.booking_key === selectedKey) || rows.find((b) => b.outstanding > 0) || null;

  async function run(fn, message) {
    setBusy(true); setNotice(''); setError('');
    try { const result = await fn(); setNotice(message); if (result?.receipt) setNotice(`${message} · ${result.receipt.id}`); await onUpdated(); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <ResponseBanner notice={notice} error={error} />
      <SectionCard title="Payments & 24-hour reminders" subtitle="Confirm verified receipts, issue closure-ready payment records, and run reminder sweeps."
        actions={isFinance(staff) && <Button variant="primary" disabled={busy} onClick={() => run(() => processWorkflowReminders(), 'Reminder sweep complete')}>Run reminder sweep</Button>}>
        <div style={{ overflowX: 'auto' }}><table style={ui.table}>
          <thead><tr><th style={ui.th}>Booking / Client</th><th style={ui.thRight}>Quoted</th><th style={ui.thRight}>Received</th><th style={ui.thRight}>Outstanding</th><th style={ui.th}>Deadline</th><th style={ui.th}>Status</th><th style={ui.thRight}>Action</th></tr></thead>
          <tbody>{rows.map((b) => <tr key={b.booking_key}>
            <td style={ui.td}><strong>{b.project?.name || b.booking_key}</strong><div style={{ fontSize: 11.5, color: c.muted }}>{b.booking_key} · {b.client_name || '—'}</div></td>
            <td style={ui.tdRight}>{inr(b.quoted)}</td>
            <td style={ui.tdRight}>{inr(b.received)}</td>
            <td style={ui.tdRight}><strong style={{ color: b.outstanding > 0 ? c.dangerFg : c.okFg }}>{inr(b.outstanding)}</strong></td>
            <td style={ui.td}>{fmtDate(b.deadline_at)}{b.deadline_at && b.outstanding > 0 ? ' · ' : ''}{b.deadline_at && b.outstanding > 0 ? <Countdown deadlineAt={b.deadline_at} remainingMs={b.remaining_ms} overdue={b.overdue} compact /> : null}</td>
            <td style={ui.td}>{b.overdue ? <Badge status="overdue" /> : <Badge status={b.payment_status} />}</td>
            <td style={ui.tdRight}>{isFinance(staff) && b.outstanding > 0 && <Button onClick={() => { setSelectedKey(b.booking_key); setForm({ amount: String(b.outstanding), reference: '', method: 'upi', payer_name: '', note: '', verify_with_provider: false }); }}>Confirm receipt</Button>}</td>
          </tr>)}</tbody>
        </table></div>
      </SectionCard>

      {selected && isFinance(staff) && (
        <SectionCard title={`Confirm payment · ${selected.project?.name || selected.booking_key}`} subtitle={`Outstanding: ${inr(selected.outstanding)} · Never record simulated provider responses as real payments.`}>
          <form onSubmit={(e) => { e.preventDefault(); run(() => confirmWorkflowPayment({
            project_id: selected.id, amount: Number(form.amount), reference: form.reference,
            method: form.method, payer_name: form.payer_name, note: form.note,
            verify_with_provider: form.verify_with_provider,
          }), 'Payment confirmed'); }} style={{ display: 'grid', gap: 12 }}>
            <Grid min={170}>
              <Field label="Amount (₹)"><input type="number" step="0.01" min="0.01" style={inputStyle} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></Field>
              <Field label="Payment reference / UTR / txnid" hint="Unique; duplicate references are rejected."><input style={inputStyle} value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} required /></Field>
              <Field label="Method"><select style={selectStyle} value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
                {['upi', 'neft', 'rtgs', 'imps', 'card', 'cash', 'cheque', 'payu'].map((v) => <option key={v} value={v}>{v.toUpperCase()}</option>)}
              </select></Field>
              <Field label="Payer name"><input style={inputStyle} value={form.payer_name} onChange={(e) => setForm({ ...form, payer_name: e.target.value })} /></Field>
            </Grid>
            <Field label="Note"><input style={inputStyle} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></Field>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
              <input type="checkbox" checked={form.verify_with_provider} onChange={(e) => setForm({ ...form, verify_with_provider: e.target.checked })} />
              Verify with payment provider (requires live provider credentials)
            </label>
            <Button variant="primary" disabled={busy}>Record confirmed payment & receipt</Button>
          </form>
        </SectionCard>
      )}
    </div>
  );
}

export function ClosureView({ booking, staff, onUpdated }) {
  const projectId = booking?.project?.id;
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  if (!projectId) return null;
  const closure = booking.closure;
  return (
    <SectionCard title="Project Closure" subtitle="Every prerequisite must be satisfied before the project can be closed."
      actions={isManager(staff) && !closure?.completed && <Button variant="primary" disabled={busy || !closure?.ready}
        onClick={async () => { setBusy(true); setError(''); setNotice('');
          try { await closeWorkflowProject(projectId); setNotice('Project closed'); await onUpdated(); }
          catch (e) { setError(e.message); } finally { setBusy(false); }
        }}>Close project</Button>}>
      <ResponseBanner notice={notice} error={error} />
      <Checklist items={closure?.items || []} />
      {closure?.completed && <div style={{ marginTop: 12, color: c.okFg, fontSize: 12.5, fontWeight: 650 }}>Closed at {fmtDate(closure.completed_at)}</div>}
    </SectionCard>
  );
}
