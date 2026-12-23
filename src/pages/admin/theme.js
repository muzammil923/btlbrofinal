// Admin design tokens — the single source of truth for the panel's look.
//
// Enterprise neutral surfaces, a near-black navigation rail and one signal
// orange (#FF7518). All tabs read their colours from here so the CRM cannot
// drift into a second palette. If you are adding a tab, import from this file;
// do not add a new grey.

import React from 'react';

/** Colour tokens. Named by role, never by hue, so themes can change safely. */
export const c = {
  // Surfaces, lightest to darkest. `page` is the app background.
  page: '#FAF9F7',
  card: '#FFFFFF',
  sunken: '#F5F2EC',   // wells, table headers, inset areas
  overlay: '#FBF9F6',  // an expanded row sitting inside a striped row

  // Lines.
  border: '#E7E2D8',   // the default border. Use this.
  divider: '#F0ECE4',  // hairline between rows
  faint: '#D6CFC2',    // dashed borders, disabled strokes

  // Text. Four steps is enough; more than that and hierarchy stops being legible.
  text: '#161616',
  body: '#4A4A4A',
  muted: '#949494',
  disabled: '#B6AFA3',

  // Accent — actions, focus, brand.
  accent: '#FF7518',
  accentSoft: '#FFF4EC',
  accentDeep: '#D95C0B',
  accentBorder: '#FFD1B0',

  // Status. Each pairs a tinted background with text that passes 4.5:1 on it.
  okBg: '#ECFDF5', okFg: '#047857', okBorder: '#A7F3D0',
  warnBg: '#FFF7E6', warnFg: '#B45309', warnBorder: '#FDE68A',
  infoBg: '#EFF6FF', infoFg: '#2563EB', infoBorder: '#BFDBFE',
  dangerBg: '#FEF2F2', dangerFg: '#B91C1C', dangerBorder: '#FECACA',
  purpleBg: '#F5F3FF', purpleFg: '#6D28D9', purpleBorder: '#DDD6FE',
};

/** Consistent status palettes, so a pill never invents its own colours. */
export const TONES = {
  ok:     { bg: c.okBg,     fg: c.okFg,     border: c.okBorder },
  warn:   { bg: c.warnBg,   fg: c.warnFg,   border: c.warnBorder },
  info:   { bg: c.infoBg,   fg: c.infoFg,   border: c.infoBorder },
  danger: { bg: c.dangerBg, fg: c.dangerFg, border: c.dangerBorder },
  accent: { bg: c.accentSoft, fg: c.accentDeep, border: c.accentBorder },
  purple: { bg: c.purpleBg, fg: c.purpleFg, border: c.purpleBorder },
  muted:  { bg: c.sunken,   fg: c.muted,    border: c.border },
};

/** Spacing scale — 8px base. Use multiples/fractions only. */
export const sp = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  10: 40,
  12: 48,
};

/** Typography scale. Sizes in px, weights as numbers. */
export const type = {
  pageTitle:   { fontSize: 22, fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1.2 },
  sectionHead: { fontSize: 15, fontWeight: 650, letterSpacing: '-0.01em', lineHeight: 1.3 },
  cardTitle:   { fontSize: 13.5, fontWeight: 650, letterSpacing: '-0.005em', lineHeight: 1.3 },
  body:        { fontSize: 13, fontWeight: 400, lineHeight: 1.5 },
  bodyMd:      { fontSize: 13, fontWeight: 500, lineHeight: 1.5 },
  small:       { fontSize: 12, fontWeight: 400, lineHeight: 1.4 },
  label:       { fontSize: 11.5, fontWeight: 600, lineHeight: 1.3 },
  tableHead:   { fontSize: 11, fontWeight: 600, letterSpacing: '0.04em', lineHeight: 1.2 },
  mono:        { fontSize: 12.5, fontFamily: 'ui-monospace, SFMono-Regular, monospace' },
};

export const radius = { xs: 6, sm: 8, md: 10, lg: 12, xl: 16, full: 999 };
export const font = { sans: 'Inter, system-ui, sans-serif', mono: 'ui-monospace, SFMono-Regular, monospace' };
export const shadow = {
  xs: '0 1px 2px rgba(64, 54, 38, 0.04)',
  sm: '0 1px 3px rgba(64, 54, 38, 0.06), 0 1px 2px rgba(64, 54, 38, 0.04)',
  md: '0 6px 20px rgba(64, 54, 38, 0.08), 0 2px 6px rgba(64, 54, 38, 0.04)',
  lg: '0 12px 32px rgba(64, 54, 38, 0.10), 0 4px 10px rgba(64, 54, 38, 0.04)',
  xl: '0 22px 52px rgba(64, 54, 38, 0.14)',
};

export const focusRing = '0 0 0 3px rgba(255,117,24,0.22)';

/**
 * Recurring shapes. Each takes overrides via spread: `{ ...ui.card, padding: 20 }`.
 */
export const ui = {
  page: {
    padding: '24px 28px 44px',
    fontFamily: font.sans,
    color: c.text,
  },

  // Typography helpers
  h1: { margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: '-0.025em', color: c.text, lineHeight: 1.2 },
  h2: { margin: 0, fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em', color: c.text, lineHeight: 1.25 },
  h3: { margin: 0, fontSize: 15, fontWeight: 650, letterSpacing: '-0.01em', color: c.text },
  sub: { margin: '4px 0 0', fontSize: 13, color: c.body, lineHeight: 1.5 },

  // ── Page header ── The consistent page-level header every tab starts with.
  pageHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 16,
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  pageHeaderLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
    minWidth: 0,
  },
  pageHeaderRight: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
    flexWrap: 'wrap',
  },

  // ── Summary / KPI tile row ──
  kpiRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: 12,
    marginBottom: 20,
  },
  kpiCard: {
    background: c.card,
    border: `1px solid ${c.border}`,
    borderRadius: radius.lg,
    padding: '16px 18px',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    boxShadow: shadow.sm,
  },
  kpiLabel: { fontSize: 11.5, fontWeight: 600, color: c.muted, textTransform: 'uppercase', letterSpacing: '0.04em' },
  kpiValue: { fontSize: 22, fontWeight: 700, letterSpacing: '-0.03em', color: c.text, lineHeight: 1 },
  kpiHint: { fontSize: 11.5, color: c.body, marginTop: 2 },

  // ── Card ──
  card: {
    background: c.card,
    border: `1px solid ${c.border}`,
    borderRadius: radius.lg,
    boxShadow: shadow.sm,
    overflow: 'hidden',
  },
  cardPad: {
    background: c.card,
    border: `1px solid ${c.border}`,
    borderRadius: radius.lg,
    boxShadow: shadow.sm,
    padding: '20px',
  },
  cardHead: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: '14px 18px',
    borderBottom: `1px solid ${c.border}`,
    background: c.card,
  },
  cardTitle: { fontSize: 13.5, fontWeight: 650, color: c.text, letterSpacing: '-0.005em' },

  // ── Filter bar ── The horizontal strip of search/filter controls above a table.
  filterBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '12px 16px',
    borderBottom: `1px solid ${c.border}`,
    flexWrap: 'wrap',
    background: c.card,
  },

  // ── Table ──
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
  th: {
    textAlign: 'left',
    padding: '10px 14px',
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    color: c.muted,
    background: c.sunken,
    borderBottom: `1px solid ${c.border}`,
    whiteSpace: 'nowrap',
  },
  thRight: {
    textAlign: 'right',
    padding: '10px 14px',
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    color: c.muted,
    background: c.sunken,
    borderBottom: `1px solid ${c.border}`,
    whiteSpace: 'nowrap',
  },
  td: { padding: '11px 14px', verticalAlign: 'middle', borderBottom: `1px solid ${c.divider}` },
  tdRight: { padding: '11px 14px', verticalAlign: 'middle', textAlign: 'right', borderBottom: `1px solid ${c.divider}`, whiteSpace: 'nowrap' },

  // ── Form ──
  input: {
    minHeight: 36,
    padding: '7px 11px',
    background: c.card,
    border: `1px solid ${c.border}`,
    borderRadius: radius.md,
    fontSize: 13,
    color: c.text,
    fontFamily: font.sans,
    fontWeight: 400,
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  fieldLabel: {
    fontSize: 11.5,
    fontWeight: 600,
    color: c.body,
    marginBottom: 5,
    display: 'block',
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 5,
  },

  // ── Buttons ──
  primaryBtn: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    background: c.accent, color: '#fff', border: '1px solid transparent',
    borderRadius: radius.md, padding: '8px 16px',
    fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: font.sans,
    boxShadow: '0 1px 3px rgba(255,117,24,0.20)',
    whiteSpace: 'nowrap', flexShrink: 0,
  },
  ghostBtn: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    background: c.card, color: c.text, border: `1px solid ${c.border}`,
    borderRadius: radius.md, padding: '8px 14px',
    fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: font.sans,
    whiteSpace: 'nowrap', flexShrink: 0,
  },
  iconBtn: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: 34, height: 34,
    background: c.card, color: c.body, border: `1px solid ${c.border}`,
    borderRadius: radius.md, cursor: 'pointer', flexShrink: 0,
  },
  miniBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 4,
    background: c.card, color: c.body, border: `1px solid ${c.border}`,
    borderRadius: radius.sm, padding: '4px 9px',
    fontSize: 11.5, cursor: 'pointer', fontFamily: font.sans, whiteSpace: 'nowrap',
  },
  dangerBtn: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    background: c.dangerBg, color: c.dangerFg, border: `1px solid ${c.dangerBorder}`,
    borderRadius: radius.md, padding: '8px 14px',
    fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: font.sans,
    whiteSpace: 'nowrap', flexShrink: 0,
  },

  // ── Tab bar ── Underline-style tabs used inside a card.
  tabBar: {
    display: 'flex',
    gap: 0,
    borderBottom: `1px solid ${c.border}`,
    overflowX: 'auto',
    scrollbarWidth: 'none',
  },
  tabBtn: (active) => ({
    display: 'inline-flex', alignItems: 'center', gap: 6,
    padding: '11px 16px',
    fontSize: 13, fontWeight: active ? 650 : 500,
    color: active ? c.accent : c.body,
    background: 'none', border: 'none', borderBottom: active ? `2px solid ${c.accent}` : '2px solid transparent',
    cursor: 'pointer', whiteSpace: 'nowrap', marginBottom: -1,
    transition: 'color 0.15s, border-color 0.15s',
    fontFamily: font.sans,
  }),

  // ── Status pill ──
  pill: {
    display: 'inline-flex', alignItems: 'center', padding: '3px 9px', borderRadius: radius.full,
    fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap', border: '1px solid transparent',
  },

  // ── Empty state ──
  empty: {
    padding: '48px 24px', textAlign: 'center', color: c.body, fontSize: 13,
    background: c.overlay, border: `1px dashed ${c.border}`, borderRadius: radius.lg,
  },
  emptyTitle: { marginTop: 10, fontSize: 14, fontWeight: 650, color: c.text },
  emptyHint: { marginTop: 5, fontSize: 12.5, color: c.muted, maxWidth: 460, margin: '5px auto 0', lineHeight: 1.55 },

  // Shadow alias — allows `ui.shadow.sm` shorthand used in some tabs.
  shadow: { xs: '0 1px 2px rgba(23,23,23,0.03)', sm: '0 1px 3px rgba(23,23,23,0.06), 0 1px 2px rgba(23,23,23,0.04)', md: '0 4px 16px rgba(23,23,23,0.07)', lg: '0 10px 28px rgba(23,23,23,0.09)', xl: '0 20px 48px rgba(23,23,23,0.12)' },

  // ── Inline feedback ──
  toast: {
    display: 'flex', alignItems: 'center', gap: 7, marginBottom: 14,
    padding: '10px 13px', borderRadius: radius.md, fontSize: 13,
    background: c.okBg, border: `1px solid ${c.okBorder}`, color: '#065F46',
  },
  error: {
    display: 'flex', alignItems: 'center', gap: 7, marginBottom: 14,
    padding: '10px 13px', borderRadius: radius.md, fontSize: 13,
    background: c.dangerBg, border: `1px solid ${c.dangerBorder}`, color: c.dangerFg,
  },

  // ── Section divider ──
  sectionDivider: {
    display: 'flex', alignItems: 'center', gap: 10,
    margin: '20px 0 14px',
  },
  sectionLabel: {
    fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: c.muted,
    whiteSpace: 'nowrap',
  },
  sectionLine: {
    flex: 1, height: 1, background: c.border,
  },
};

/** Money and dates, formatted the same way in every tab. */
export const inr = (n) =>
  `₹${(Number(n) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Compact form for tiles and table cells where two decimals is noise. */
export const inrShort = (n) => `₹${(Number(n) || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export const fmtDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—'
    : d.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

export const fmtDay = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—'
    : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

/** Reusable StatusPill component — takes a tone key or raw bg/fg/label. */
export function StatusPill({ status, label, tone, bg, fg }) {
  const resolved = tone ? TONES[tone] : null;
  const background = bg || resolved?.bg || c.sunken;
  const color = fg || resolved?.fg || c.muted;
  const border = resolved?.border || 'transparent';
  return React.createElement('span', {
    style: { ...ui.pill, background, color, borderColor: border },
  }, label || status || '—');
}

/**
 * PageHeader — consistent page-level header with title, subtitle and actions.
 */
export function PageHeader({ title, subtitle, children }) {
  return React.createElement('div', { style: ui.pageHeader },
    React.createElement('div', { style: ui.pageHeaderLeft },
      React.createElement('h1', { style: ui.h1 }, title),
      subtitle ? React.createElement('p', { style: ui.sub }, subtitle) : null,
    ),
    children ? React.createElement('div', { style: ui.pageHeaderRight }, children) : null,
  );
}

/**
 * KpiCard — a single KPI tile. `accent` colours the value.
 */
export function KpiCard({ label, value, hint, accent, icon }) {
  return React.createElement('div', { style: ui.kpiCard },
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' } },
      React.createElement('span', { style: ui.kpiLabel }, label),
      icon ? React.createElement('span', {
        style: { width: 28, height: 28, borderRadius: radius.sm, background: accent ? `${accent}18` : c.accentSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', color: accent || c.accent, flexShrink: 0 },
      }, icon) : null,
    ),
    React.createElement('div', { style: { ...ui.kpiValue, color: accent || c.text } }, value),
    hint ? React.createElement('div', { style: ui.kpiHint }, hint) : null,
  );
}

/**
 * SectionDivider — a labelled horizontal rule between logical sections.
 */
export function SectionDivider({ label }) {
  return React.createElement('div', { style: ui.sectionDivider },
    React.createElement('span', { style: ui.sectionLabel }, label),
    React.createElement('div', { style: ui.sectionLine }),
  );
}

/**
 * The panel's one empty state: icon, title, and a hint that says what to do
 * next. A bare centred grey sentence reads as a broken page; this reads as
 * "nothing here yet, and here is why".
 */
export function EmptyState({ icon, title, hint, action }) {
  const h = React.createElement;
  return h('div', { style: ui.empty },
    icon || null,
    h('div', { style: ui.emptyTitle }, title),
    hint ? h('div', { style: ui.emptyHint }, hint) : null,
    action ? h('div', { style: { marginTop: 14 } }, action) : null,
  );
}
