import React, { useEffect, useState } from 'react';
import { c, ui, TONES, inr, fmtDate, StatusPill, PageHeader, KpiCard } from '../../theme.js';

export { c, ui, TONES, inr, fmtDate, StatusPill, PageHeader, KpiCard };

export const MANAGER_ROLES = ['manager', 'bdm', 'ops_manager', 'super_admin'];
export const APPROVAL_ROLES = [...MANAGER_ROLES, 'recee_manager'];
export const FINANCE_ROLES = MANAGER_ROLES;

export const isManager = (staff) => MANAGER_ROLES.includes(staff?.role);
export const canApprove = (staff) => APPROVAL_ROLES.includes(staff?.role);
export const isFinance = (staff) => FINANCE_ROLES.includes(staff?.role);

export function toneFor(status = '') {
  const s = String(status || '').toLowerCase();
  if (['approved', 'paid', 'completed', 'closed', 'client_approved', 'executed', 'verified', 'sent', 'ready'].includes(s)) return 'ok';
  if (['overdue', 'rejected', 'failed', 'blocked', 'correction_requested', 'changes_requested'].includes(s)) return 'danger';
  if (['submitted', 'under_review', 'pending', 'pending_assignment', 'scheduled', 'in_progress', 'assigned', 'due_soon', 'booking_pending'].includes(s)) return 'warn';
  if (['published', 'active', 'inhouse', 'vendor_managed', 'classified', 'recee_approved'].includes(s)) return 'info';
  return 'muted';
}

export function Badge({ status, label }) {
  return <StatusPill status={status} label={label} tone={toneFor(status)} />;
}

export function Field({ label, children, hint }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 5, minWidth: 0 }}>
      <span style={ui.fieldLabel}>{label}</span>
      {children}
      {hint ? <span style={{ fontSize: 11, color: c.muted }}>{hint}</span> : null}
    </label>
  );
}

export const inputStyle = { ...ui.input };
export const selectStyle = { ...ui.input, cursor: 'pointer' };
export const textareaStyle = { ...ui.input, minHeight: 80, resize: 'vertical' };

export function Button({ children, variant = 'ghost', ...props }) {
  const style = variant === 'primary' ? ui.primaryBtn : variant === 'danger' ? ui.dangerBtn : ui.ghostBtn;
  return <button type="button" style={style} {...props}>{children}</button>;
}

export function ResponseBanner({ notice, error }) {
  if (!notice && !error) return null;
  return <div style={error ? ui.error : ui.toast}>{error || notice}</div>;
}

export function Modal({ title, onClose, children, wide = false }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(22,22,22,0.45)', zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        background: c.card, borderRadius: 16, border: `1px solid ${c.border}`,
        boxShadow: ui.shadow.xl, width: wide ? 980 : 640, maxWidth: '100%',
        maxHeight: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}>
        <div style={{ ...ui.cardHead, flexShrink: 0 }}>
          <div style={ui.h3}>{title}</div>
          <button type="button" onClick={onClose} style={ui.iconBtn} aria-label="Close">✕</button>
        </div>
        <div style={{ padding: 20, overflowY: 'auto', flex: 1 }}>{children}</div>
      </div>
    </div>
  );
}

export function Countdown({ deadlineAt, remainingMs, overdue, compact = false }) {
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);
  if (!deadlineAt) return <span style={{ color: c.muted, fontSize: 12 }}>No deadline</span>;
  const ms = new Date(deadlineAt).getTime() - Date.now();
  const secs = Math.max(0, Math.floor((overdue || ms <= 0 ? 0 : ms) / 1000));
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  const expired = overdue || new Date(deadlineAt).getTime() <= Date.now();
  if (compact) {
    return <span style={{ color: expired ? c.dangerFg : c.warnFg, fontWeight: 650, fontSize: 12 }}>{expired ? 'OVERDUE' : `${h}h ${String(m).padStart(2, '0')}m`}</span>;
  }
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 10,
      background: expired ? c.dangerBg : c.warnBg,
      border: `1px solid ${expired ? c.dangerBorder : c.warnBorder}`,
      color: expired ? c.dangerFg : c.warnFg, fontWeight: 700, fontSize: 13,
    }}>
      {expired ? 'Overdue' : 'Payment due in'} {expired ? '' : `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`}
    </div>
  );
}

export function Checklist({ items }) {
  if (!Array.isArray(items) || !items.length) return null;
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      {items.map((item, i) => (
        <div key={item.key || item.label || i} style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
          padding: '9px 12px', borderRadius: 10, border: `1px solid ${item.done ? c.okBorder : c.border}`,
          background: item.done ? c.okBg : c.sunken,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
            <span style={{ color: item.done ? c.okFg : c.muted, fontWeight: 800 }}>{item.done ? '✓' : '○'}</span>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: c.text }}>{item.label}</div>
              {item.detail ? <div style={{ fontSize: 11.5, color: c.body }}>{item.detail}</div> : null}
            </div>
          </div>
          <Badge status={item.done ? 'approved' : 'pending'} label={item.done ? 'Done' : 'Pending'} />
        </div>
      ))}
    </div>
  );
}

export function Grid({ children, min = 220, gap = 14, style = {} }) {
  return <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))`, gap, ...style }}>{children}</div>;
}

export function TwoCol({ children, style = {} }) {
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 16, ...style }}>{children}</div>;
}

export function SectionCard({ title, subtitle, actions, children, style = {} }) {
  return (
    <div style={{ ...ui.card, ...style }}>
      {(title || actions) && (
        <div style={ui.cardHead}>
          <div style={{ minWidth: 0 }}>
            <div style={ui.cardTitle}>{title}</div>
            {subtitle ? <div style={{ fontSize: 11.5, color: c.muted, marginTop: 2 }}>{subtitle}</div> : null}
          </div>
          {actions ? <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{actions}</div> : null}
        </div>
      )}
      <div style={{ padding: 18 }}>{children}</div>
    </div>
  );
}

export function EvidenceGallery({ items }) {
  if (!items?.length) return <div style={{ fontSize: 12.5, color: c.muted }}>No approved photographs or videos yet.</div>;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
      {items.map((src, i) => {
        const isVideo = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(String(src)) || String(src).includes('video');
        return isVideo
          ? <video key={i} src={src} controls style={{ width: '100%', height: 120, borderRadius: 10, background: c.sunken, objectFit: 'cover' }} />
          : <a key={i} href={src} target="_blank" rel="noreferrer"><img src={src} alt={`Evidence ${i + 1}`} style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 10, border: `1px solid ${c.border}` }} /></a>;
      })}
    </div>
  );
}
