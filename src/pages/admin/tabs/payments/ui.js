export const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const fmtDate = (value) => {
  if (!value) return '—';
  const d = new Date(String(value).length <= 10 ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
};

export const pill = (tone = 'neutral') => {
  const tones = {
    neutral: { background: '#F1F1F2', color: '#5A5A5A' },
    teal: { background: '#ECFDF5', color: '#047857' },
    amber: { background: '#FEF3C7', color: '#B45309' },
    red: { background: '#FEF2F2', color: '#B91C1C' },
    orange: { background: '#FFF3EA', color: '#D95C0B' },
  };
  return { ...styles.pill, ...(tones[tone] || tones.neutral) };
};

export const reimbTone = (status) => ({
  not_applicable: 'neutral', pending: 'amber', approved: 'orange', paid: 'teal', rejected: 'red',
}[status] || 'neutral');

export const styles = {
  page: { padding: '18px 22px 36px', fontFamily: 'Inter, system-ui, sans-serif', color: '#171717' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 12, flexWrap: 'wrap' },
  sub: { margin: 0, fontSize: 12.5, color: '#5A5A5A', lineHeight: 1.5 },
  tiles: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10, marginBottom: 14 },
  tile: { background: '#F7F7F8', border: '1px solid #EAEAEA', borderRadius: 10, padding: '10px 12px' },
  tileLabel: { fontSize: 11, color: '#858585' },
  tileValue: { display: 'block', marginTop: 3, fontSize: 15, fontWeight: 650 },
  card: { background: '#F7F7F8', border: '1px solid #EAEAEA', borderRadius: 12, padding: 14, marginTop: 12 },
  cardHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 10 },
  cardTitle: { fontSize: 13, fontWeight: 650 },
  cardSub: { fontSize: 11, color: '#858585', marginTop: 2 },
  tabs: { display: 'flex', gap: 4, borderBottom: '1px solid #EAEAEA', overflowX: 'auto', marginBottom: 12 },
  tab: { background: 'none', border: 'none', borderBottom: '2px solid transparent', padding: '8px 11px', fontSize: 12, fontWeight: 600, color: '#858585', cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit' },
  tabOn: { background: 'none', border: 'none', borderBottom: '2px solid #FF7518', padding: '8px 11px', fontSize: 12, fontWeight: 700, color: '#171717', cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit' },
  filterGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: 10 },
  field: { display: 'flex', flexDirection: 'column', gap: 5, fontSize: 11, color: '#5A5A5A', fontWeight: 600 },
  input: { padding: '8px 10px', background: '#fff', border: '1px solid #EAEAEA', borderRadius: 8, fontSize: 12, color: '#171717', fontFamily: 'inherit', width: '100%', boxSizing: 'border-box' },
  select: { padding: '7px 9px', background: '#fff', border: '1px solid #EAEAEA', borderRadius: 8, fontSize: 12, color: '#171717', fontFamily: 'inherit', width: '100%', boxSizing: 'border-box' },
  primaryBtn: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: '#FF7518', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 13px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' },
  ghostBtn: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: '#fff', color: '#5A5A5A', border: '1px solid #EAEAEA', borderRadius: 8, padding: '8px 13px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' },
  iconBtn: { padding: 7, background: '#F7F7F8', border: '1px solid #EAEAEA', borderRadius: 8, color: '#5A5A5A', cursor: 'pointer', display: 'flex' },
  miniBtn: { padding: '4px 8px', background: '#fff', border: '1px solid #EAEAEA', borderRadius: 6, color: '#5A5A5A', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' },
  miniOk: { padding: '4px 8px', background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: 6, color: '#047857', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' },
  tableWrap: { background: '#F7F7F8', border: '1px solid #EAEAEA', borderRadius: 12, overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 12.5, minWidth: 820 },
  th: { textAlign: 'left', padding: '9px 12px', fontSize: 11, fontWeight: 600, color: '#858585', borderBottom: '1px solid #EAEAEA', whiteSpace: 'nowrap' },
  thRight: { textAlign: 'right', padding: '9px 12px', fontSize: 11, fontWeight: 600, color: '#858585', borderBottom: '1px solid #EAEAEA', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid #F1F1F2' },
  td: { padding: '10px 12px', verticalAlign: 'top' },
  tdRight: { padding: '10px 12px', verticalAlign: 'top', textAlign: 'right', whiteSpace: 'nowrap', fontWeight: 600 },
  strong: { fontWeight: 600 },
  dim: { fontSize: 10.5, color: '#858585', marginTop: 3 },
  pill: { display: 'inline-block', padding: '2px 7px', borderRadius: 6, fontSize: 10.5, fontWeight: 600, whiteSpace: 'nowrap' },
  rowActions: { display: 'flex', gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' },
  empty: { padding: 34, textAlign: 'center', color: '#5A5A5A', fontSize: 13, background: '#F7F7F8', border: '1px dashed #EAEAEA', borderRadius: 12 },
  toast: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12, padding: '9px 12px', borderRadius: 8, fontSize: 12.5, background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46' },
  error: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12, padding: '9px 12px', borderRadius: 8, fontSize: 12.5, background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C' },
  modalBack: { position: 'fixed', inset: 0, background: 'rgba(22,22,22,0.38)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12, zIndex: 2000 },
  modal: { width: 'min(680px, calc(100vw - 24px))', maxHeight: 'calc(100vh - 24px)', overflowY: 'auto', background: '#fff', border: '1px solid #EAEAEA', borderRadius: 14, boxShadow: '0 18px 48px rgba(22,22,22,0.14)', padding: 18, fontFamily: 'Inter, system-ui, sans-serif', color: '#171717' },
  modalHead: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14 },
  modalTitle: { margin: 0, fontSize: 17, fontWeight: 650, letterSpacing: '-0.01em' },
  modalSub: { margin: '4px 0 0', fontSize: 12, color: '#858585', lineHeight: 1.5 },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 12 },
  sectionTitle: { gridColumn: '1 / -1', fontSize: 11.5, fontWeight: 700, color: '#5A5A5A', marginTop: 4 },
  hint: { gridColumn: '1 / -1', margin: 0, fontSize: 11.5, color: '#858585', lineHeight: 1.5 },
  radioRow: { display: 'flex', gap: 8, flexWrap: 'wrap', gridColumn: '1 / -1' },
  radioCard: { display: 'flex', alignItems: 'center', gap: 8, padding: '9px 11px', border: '1px solid #EAEAEA', borderRadius: 8, background: '#F7F7F8', fontSize: 12, fontWeight: 600, cursor: 'pointer' },
  radioCardOn: { display: 'flex', alignItems: 'center', gap: 8, padding: '9px 11px', border: '1px solid #FF7518', borderRadius: 8, background: '#FFF7F1', fontSize: 12, fontWeight: 600, cursor: 'pointer', color: '#D95C0B' },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18, paddingTop: 14, borderTop: '1px solid #EAEAEA', flexWrap: 'wrap' },
  memberCard: { background: '#fff', border: '1px solid #EAEAEA', borderRadius: 10, padding: 12, marginTop: 10 },
  memberHead: { display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' },
  memberName: { fontSize: 13, fontWeight: 650 },
  memberTotal: { fontSize: 13, fontWeight: 700 },
  barTrack: { height: 6, background: '#F1F1F2', borderRadius: 999, marginTop: 9, overflow: 'hidden' },
  barFill: { height: '100%', background: '#FF7518', borderRadius: 999 },
  breakdown: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 130px), 1fr))', gap: 8, marginTop: 10 },
};
