import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertCircle, ArrowDown, ArrowUp, Camera, CheckCircle2, ChevronDown, Clock,
  GripVertical, Image as ImageIcon, Loader2, Map as MapIcon, MapPin, Plus,
  Route as RouteIcon, Search, Send, Store, Truck, X,
  ShieldCheck, User, Phone, FileText, Trash2, ExternalLink, UploadCloud, Navigation, Hash, Smartphone, Globe, CalendarClock, PackageCheck,
} from 'lucide-react';
import {
  getStaff, getTeam, getDeliveryLocations, createDeliveryLocation,
  getProjectDeliveries, getProjectDeliveryProgress, getProjectBrandStores, getVehicles,
  createDelivery, createDeliveryRoute,
  getDeliveryRoute, updateDeliveryRoute, optimizeDeliveryRoute, reorderDeliveryRoute,
  updateDeliveryStopStatus, uploadDeliveryProof, getDeliveryStopProof,
  verifyDeliveryProof, rejectDeliveryProof, deleteDeliveryProof,
} from '../api.js';
import { c, ui, TONES, fmtDay, fmtDate as fmtDateTime } from '../theme.js';

const TEAM_MANAGER_ROLES = new Set(['manager', 'bdm', 'ops_manager', 'super_admin']);
const TEAM_OPS_ROLES = new Set([...TEAM_MANAGER_ROLES, 'ops_executive', 'recee_manager', 'bd_executive']);
const STOP_STATUS_OPTIONS = ['pending', 'loaded', 'dispatched', 'arrived', 'delivered', 'failed', 'skipped'];
const DRIVER_STOP_STATUS_OPTIONS = ['arrived', 'delivered', 'failed', 'skipped'];
const asArray = (v) => (Array.isArray(v) ? v : []);
const keyOf = (loc) => {
  if (loc?.source !== 'brand_store') return loc?.location_id ?? loc?.id;
  const id = String(loc.id ?? loc.brand_store_id ?? '');
  return id.startsWith('brand_store:') ? id : `brand_store:${id}`;
};
const today = () => new Date().toISOString().slice(0, 10);
const blankLocation = { name: '', type: '', address: '', latitude: '', longitude: '', contact_name: '', contact_phone: '', pin_code: '' };

const coordsOf = (obj) => {
  if (!obj) return null;
  const lat = obj.latitude ?? obj.lat;
  const lng = obj.longitude ?? obj.lng ?? obj.long;
  if (lat === '' || lat == null || lng === '' || lng == null) return null;
  const la = Number(lat);
  const lo = Number(lng);
  if (!Number.isFinite(la) || !Number.isFinite(lo)) return null;
  if (Math.abs(la) > 90 || Math.abs(lo) > 180 || (la === 0 && lo === 0)) return null;
  return [la, lo];
};
const findLocation = (locations, id) => locations.find((l) => String(keyOf(l)) === String(id));
const coordsForStop = (stop, locations) => coordsOf(stop) || coordsOf(stop?.location) || coordsOf(findLocation(locations, stop?.location_id));
const numOrNull = (v) => (v === '' || v == null || Number.isNaN(Number(v)) ? null : Number(v));

const escapeHtml = (v) => String(v ?? '').replace(/[&<>'"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[ch]));

const statusMeta = (status) => {
  const s = String(status || '').toLowerCase().replace(/\s+/g, '_');
  if (['delivered', 'completed', 'verified', 'done'].includes(s)) return { ...TONES.ok, label: 'Delivered' };
  if (['failed', 'rejected', 'cancelled'].includes(s)) return { ...TONES.danger, label: 'Failed' };
  if (['in_transit', 'dispatched', 'arrived', 'out_for_delivery'].includes(s)) return { ...TONES.info, label: s.replace(/_/g, ' ') };
  if (['pending', 'created', 'unverified'].includes(s)) return { ...TONES.warn, label: 'Pending' };
  if (['optimized'].includes(s)) return { ...TONES.purple, label: 'Optimized' };
  return { ...TONES.muted, label: status ? String(status).replace(/_/g, ' ') : '—' };
};

const statusColor = (status) => statusMeta(status).fg;

const fmtMetric = (v, suffix = '') => {
  if (v === '' || v == null) return '—';
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  return `${n.toLocaleString('en-IN', { maximumFractionDigits: 1 })}${suffix}`;
};
const routeStatusOf = (route) => route?.route_status || route?.status || 'pending';
const fmtDistance = (meters) => {
  if (meters == null) return '—';
  const n = Number(meters);
  return Number.isFinite(n) ? fmtMetric(n / 1000, ' km') : String(meters);
};
const fmtSeconds = (seconds) => {
  if (seconds == null) return '—';
  const n = Number(seconds);
  return Number.isFinite(n) ? fmtMetric(n / 60, ' min') : String(seconds);
};
const routeStopCounts = (route) => {
  const stops = asArray(route?.stops);
  return {
    delivered: route?.delivered ?? stops.filter((s) => ['delivered', 'completed'].includes(String(s.status || '').toLowerCase())).length,
    pending: route?.pending ?? stops.filter((s) => ['pending', 'created'].includes(String(s.status || '').toLowerCase())).length,
  };
};
const fmtBytes = (v) => {
  if (v === '' || v == null) return '—';
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  return n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
};
const capturedAt = (v) => (v ? fmtDateTime(v) : 'Unavailable');

function normalizeStop(raw = {}, routeId = null) {
  const loc = raw.location || {};
  return {
    ...raw,
    id: raw.id ?? raw.stop_id ?? raw.delivery_stop_id,
    route_id: raw.route_id ?? raw.delivery_route_id ?? routeId,
    location_id: raw.location_id ?? loc.location_id ?? loc.id,
    name: raw.location_name || raw.name || loc.name || 'Unnamed location',
    address: raw.address || loc.address || '',
    contact_name: raw.contact_name || loc.contact_name || '',
    contact_phone: raw.contact_phone || loc.contact_phone || '',
    latitude: raw.latitude ?? raw.lat ?? loc.latitude ?? loc.lat,
    longitude: raw.longitude ?? raw.lng ?? loc.longitude ?? loc.lng,
    status: raw.status || 'pending',
    proof_count: raw.proof_count ?? (Array.isArray(raw.proofs) ? raw.proofs.length : raw.proof ? 1 : 0),
  };
}

const normalizeStops = (stops, routeId) => asArray(stops).map((s) => normalizeStop(s, routeId));

function optimizationLabel(route = {}) {
  const explicit = route.optimization_status || route.optimization?.status;
  if (explicit) {
    const s = String(explicit).toLowerCase();
    if (s.includes('manual')) return 'Manually Adjusted';
    if (s.includes('not')) return 'Not optimized';
    if (s.includes('optimized') || s === 'optimized') return 'Optimized';
    return String(explicit);
  }
  if (route.manually_adjusted || route.reordered_at || asArray(route.events).some((e) => /reorder/i.test(`${e?.type || ''} ${e?.event || ''} ${e?.description || ''}`))) return 'Manually Adjusted';
  if (route.optimization?.provider || route.optimized_at || route.is_optimized) return 'Optimized';
  return 'Not optimized';
}

function optimizationWarnings(optimization) {
  if (!optimization) return [];
  if (Array.isArray(optimization.warnings)) return optimization.warnings.map(String).filter(Boolean);
  if (typeof optimization.warnings === 'string') return [optimization.warnings];
  if (optimization.warning) return [String(optimization.warning)];
  return [];
}

const DEL_CSS = `
.btl-del-root { font-family:${ui.page.fontFamily}; color:${c.text}; display:flex; flex-direction:column; gap:12px; padding-bottom:8px; }
.btl-del-header { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; flex-wrap:wrap; padding:12px 14px; background:${c.card}; border:1px solid ${c.border}; border-radius:12px; }
.btl-del-title { display:flex; align-items:center; gap:8px; font-size:16px; font-weight:700; letter-spacing:-0.01em; }
.btl-del-sub { margin-top:3px; font-size:12px; color:${c.muted}; }
.btl-del-actions { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.btl-del-kpis { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:8px; }
.btl-del-kpi { padding:8px 10px; background:${c.card}; border:1px solid ${c.border}; border-radius:10px; min-width:0; }
.btl-del-kpi-label { font-size:10.5px; color:${c.muted}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.btl-del-kpi-value { margin-top:2px; font-size:18px; font-weight:700; line-height:1.15; }
.btl-del-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; min-height:34px; padding:7px 11px; border:1px solid ${c.border}; border-radius:8px; background:${c.card}; color:${c.body}; font-family:${ui.page.fontFamily}; font-size:12px; font-weight:600; cursor:pointer; white-space:nowrap; }
.btl-del-btn:hover:not(:disabled) { background:${c.sunken}; }
.btl-del-btn:disabled { opacity:.5; cursor:not-allowed; }
.btl-del-btn-primary { background:${c.accent}; border-color:${c.accent}; color:#fff; }
.btl-del-btn-primary:hover:not(:disabled) { background:${c.accentDeep}; border-color:${c.accentDeep}; }
.btl-del-btn-danger { color:${c.dangerFg}; border-color:${c.dangerBorder}; background:${c.dangerBg}; }
.btl-del-icon-btn { display:inline-flex; align-items:center; justify-content:center; gap:5px; min-height:32px; min-width:32px; padding:5px 8px; border:1px solid ${c.border}; border-radius:8px; background:${c.card}; color:${c.body}; cursor:pointer; font-family:${ui.page.fontFamily}; font-size:11px; }
.btl-del-icon-btn:hover:not(:disabled) { background:${c.sunken}; }
.btl-del-icon-btn:disabled { opacity:.45; cursor:not-allowed; }
.btl-del-panel { background:${c.card}; border:1px solid ${c.border}; border-radius:12px; padding:12px; }
.btl-del-panel-head { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; padding-bottom:10px; border-bottom:1px solid ${c.divider}; }
.btl-del-panel-title { font-size:13px; font-weight:700; }
.btl-del-muted { font-size:11.5px; color:${c.muted}; }
.btl-del-notice, .btl-del-error, .btl-del-warn { display:flex; align-items:flex-start; gap:7px; padding:8px 10px; border-radius:8px; font-size:12px; line-height:1.45; }
.btl-del-notice { background:${c.infoBg}; color:${c.infoFg}; border:1px solid ${c.infoBorder}; }
.btl-del-error { background:${c.dangerBg}; color:${c.dangerFg}; border:1px solid ${c.dangerBorder}; }
.btl-del-warn { background:${c.warnBg}; color:${c.warnFg}; border:1px solid ${c.warnBorder}; }
.btl-del-empty { padding:26px 16px; text-align:center; color:${c.body}; background:${c.page}; border:1px dashed ${c.border}; border-radius:12px; font-size:12.5px; }
.btl-del-empty-title { font-weight:700; color:${c.text}; margin-top:6px; }
.btl-del-empty-hint { margin-top:4px; color:${c.muted}; }
.btl-del-pill { display:inline-flex; align-items:center; gap:4px; padding:2px 7px; border-radius:999px; font-size:10.5px; font-weight:650; border:1px solid transparent; white-space:nowrap; text-transform:capitalize; }
.btl-del-delivery { border:1px solid ${c.border}; border-radius:12px; overflow:hidden; background:${c.card}; }
.btl-del-delivery-head { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; padding:10px 12px; background:${c.page}; border-bottom:1px solid ${c.border}; }
.btl-del-delivery-name { font-size:13px; font-weight:700; }
.btl-del-table { width:100%; border-collapse:collapse; font-size:12px; }
.btl-del-table th { text-align:left; padding:8px 10px; font-size:10.5px; font-weight:650; color:${c.muted}; background:${c.sunken}; border-bottom:1px solid ${c.border}; white-space:nowrap; }
.btl-del-table td { padding:9px 10px; border-bottom:1px solid ${c.divider}; vertical-align:middle; }
.btl-del-table tbody tr:last-child td { border-bottom:none; }
.btl-del-nowrap { white-space:nowrap; }
.btl-del-summary { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin-bottom:10px; }
.btl-del-summary-item { padding:7px 9px; background:${c.page}; border:1px solid ${c.divider}; border-radius:8px; min-width:0; }
.btl-del-summary-label { font-size:10px; color:${c.muted}; }
.btl-del-summary-value { margin-top:2px; font-size:12px; font-weight:650; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.btl-del-stophead, .btl-del-stoprow { display:grid; grid-template-columns:34px minmax(180px,1.7fr) 110px 120px 120px 90px 130px; gap:8px; align-items:center; }
.btl-del-stophead { padding:7px 10px; background:${c.sunken}; border-bottom:1px solid ${c.border}; font-size:10.5px; font-weight:650; color:${c.muted}; }
.btl-del-stopitem { border-bottom:1px solid ${c.divider}; }
.btl-del-stopitem:last-child { border-bottom:none; }
.btl-del-stoprow { padding:9px 10px; background:${c.card}; }
.btl-del-stoprow:hover { background:${c.overlay}; }
.btl-del-stopitem.btl-del-dragging { opacity:.45; }
.btl-del-stopnum { width:26px; height:26px; border-radius:8px; display:flex; align-items:center; justify-content:center; background:${c.accentSoft}; color:${c.accentDeep}; font-size:11px; font-weight:700; }
.btl-del-stopname { font-size:12px; font-weight:650; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.btl-del-stopaddr { font-size:10.5px; color:${c.muted}; margin-top:2px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.btl-del-stopexpand { padding:10px 12px 12px 52px; background:${c.page}; border-top:1px solid ${c.divider}; }
.btl-del-detailgrid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px 16px; }
.btl-del-detailcell.full { grid-column:1/-1; }
.btl-del-pastezone:focus { border-color:${c.accent}; box-shadow:0 0 0 3px rgba(255,117,24,.12); background:#fff; }
.btl-stop-modal { width:min(1360px,96vw); max-height:92vh; overflow:hidden; display:flex; flex-direction:column; border-radius:18px; }
.btl-stop-head { display:flex; align-items:flex-start; justify-content:space-between; gap:16px; padding:22px 24px; border-bottom:1px solid ${c.border}; background:linear-gradient(180deg,#FFFFFF 0%,#FCFCFA 100%); }
.btl-stop-head-left { display:flex; align-items:flex-start; gap:14px; min-width:0; }
.btl-stop-icon { width:44px; height:44px; border-radius:12px; background:${c.accent}; display:flex; align-items:center; justify-content:center; flex-shrink:0; box-shadow:0 8px 18px rgba(242,112,29,.22); }
.btl-stop-title { font-size:28px; line-height:1.15; font-weight:750; color:${c.text}; letter-spacing:-0.02em; }
.btl-stop-title-dot { color:${c.muted}; margin:0 4px; }
.btl-stop-title-name { color:${c.text}; }
.btl-stop-sub { margin-top:5px; font-size:13px; color:${c.muted}; }
.btl-stop-close { width:36px; height:36px; border:none; background:transparent; color:${c.muted}; border-radius:10px; cursor:pointer; display:flex; align-items:center; justify-content:center; }
.btl-stop-close:hover { background:${c.sunken}; color:${c.text}; }
.btl-stop-body { padding:22px 28px 10px; overflow-y:auto; overflow-x:hidden; background:#F7F6F3; flex:1 1 auto; min-height:0; scrollbar-width:none; -ms-overflow-style:none; }
.btl-stop-body::-webkit-scrollbar { display:none; }
.btl-stop-progress { display:flex; align-items:center; gap:10px; padding:14px 16px; background:${c.card}; border:1px solid ${c.border}; border-radius:14px; margin-bottom:16px; }
.btl-stop-step { display:flex; align-items:center; gap:10px; min-width:0; }
.btl-stop-step-icon { width:30px; height:30px; border-radius:999px; display:flex; align-items:center; justify-content:center; background:#F1EFEB; color:${c.muted}; border:1px solid ${c.border}; flex-shrink:0; }
.btl-stop-step.is-active .btl-stop-step-icon { background:${c.accentSoft}; color:${c.accentDeep}; border-color:#F7D7C0; }
.btl-stop-step.is-done .btl-stop-step-icon { background:#ECF7F0; color:${c.okFg}; border-color:#CFE8D8; }
.btl-stop-step-label { font-size:13px; font-weight:600; color:${c.muted}; white-space:nowrap; }
.btl-stop-step.is-active .btl-stop-step-label, .btl-stop-step.is-done .btl-stop-step-label { color:${c.text}; }
.btl-stop-step-line { flex:1; height:3px; border-radius:999px; background:#E8E4DD; min-width:24px; }
.btl-stop-step-line.is-done { background:#B9DCC8; }
.btl-stop-cards { display:grid; grid-template-columns:minmax(0,1.1fr) minmax(0,1fr); gap:18px; margin-bottom:16px; }
.btl-stop-card, .btl-stop-section { background:${c.card}; border:1px solid ${c.border}; border-radius:16px; box-shadow:0 1px 2px rgba(22,22,22,.03); }
.btl-stop-card-head { padding:16px 18px 0; display:flex; align-items:flex-start; justify-content:space-between; gap:12px; }
.btl-stop-card-head-title, .btl-stop-section-title { display:flex; align-items:center; gap:9px; font-size:18px; font-weight:700; color:${c.text}; letter-spacing:-0.01em; }
.btl-stop-accent { color:${c.accent}; flex-shrink:0; }
.btl-stop-card-body { padding:16px 18px 18px; }
.btl-stop-loc-name { font-size:24px; line-height:1.25; font-weight:700; color:${c.text}; margin-bottom:14px; }
.btl-stop-address { font-size:15px; line-height:1.75; color:${c.body}; max-width:520px; }
.btl-stop-meta { display:flex; flex-direction:column; gap:10px; }
.btl-stop-meta-row { display:flex; align-items:flex-start; gap:10px; font-size:13px; line-height:1.6; }
.btl-stop-meta-icon { width:18px; color:${c.muted}; display:flex; justify-content:center; margin-top:2px; flex-shrink:0; }
.btl-stop-meta-label { color:${c.muted}; }
.btl-stop-meta-value { color:${c.text}; font-weight:500; }
.btl-stop-card-actions { display:flex; gap:10px; flex-wrap:wrap; margin-top:20px; }
.btl-stop-btn-arrived { background:#F3F2EE; border-color:#DDD8D0; color:${c.text}; }
.btl-stop-btn-arrived:hover:not(:disabled) { background:#ECEAE5; }
.btl-stop-btn-delivered { background:${c.accent}; border-color:${c.accent}; color:#fff; min-width:150px; }
.btl-stop-btn-delivered:hover:not(:disabled) { background:${c.accentDeep}; border-color:${c.accentDeep}; }
.btl-stop-section { padding:20px 20px 18px; margin-bottom:16px; }
.btl-stop-section-head { margin-bottom:16px; }
.btl-stop-section-sub { margin-top:5px; font-size:13px; color:${c.muted}; }
.btl-stop-formgrid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px 16px; }
.btl-stop-notearea { min-height:120px; line-height:1.6; }
.btl-stop-notefoot { display:flex; justify-content:space-between; gap:12px; margin-top:6px; font-size:11px; color:${c.muted}; font-weight:500; }
.btl-stop-inline-actions { margin-top:14px; display:flex; gap:10px; }
.btl-stop-proof-top { display:flex; align-items:flex-start; justify-content:space-between; gap:16px; margin-bottom:18px; flex-wrap:wrap; }
.btl-stop-proof-top-actions { display:flex; gap:10px; flex-wrap:wrap; }
.btl-stop-proof-body { display:grid; grid-template-columns:minmax(0,1.05fr) minmax(420px,0.95fr); gap:24px; align-items:start; }
.btl-stop-proof-photo-col, .btl-stop-proof-meta-col { min-width:0; }
.btl-stop-photo-frame { position:relative; width:100%; aspect-ratio: 4 / 3.3; border-radius:14px; overflow:hidden; background:#EEF1F4; border:1px solid ${c.border}; }
.btl-stop-photo-img { width:100%; height:100%; object-fit:cover; display:block; cursor:zoom-in; }
.btl-stop-photo-remove { position:absolute; top:12px; right:12px; width:32px; height:32px; border-radius:9px; border:1px solid rgba(255,255,255,.7); background:rgba(255,255,255,.96); color:${c.dangerFg}; display:flex; align-items:center; justify-content:center; cursor:pointer; box-shadow:0 4px 10px rgba(22,22,22,.12); }
.btl-stop-photo-remove:hover:not(:disabled) { background:#fff; transform:translateY(-1px); }
.btl-stop-photo-remove:disabled { opacity:.6; cursor:not-allowed; }
.btl-stop-photo-badge { position:absolute; left:14px; bottom:14px; padding:6px 10px; border-radius:999px; background:rgba(255,255,255,.94); color:${c.text}; font-size:11px; font-weight:700; border:1px solid rgba(22,22,22,.06); }
.btl-stop-photo-empty { height:100%; min-height:280px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px; color:${c.muted}; text-align:center; padding:24px; background:linear-gradient(180deg,#FBFAF8 0%,#F2F1EE 100%); }
.btl-stop-photo-empty-icon { width:56px; height:56px; border-radius:16px; background:#fff; border:1px solid ${c.border}; display:flex; align-items:center; justify-content:center; color:${c.muted}; margin-bottom:4px; }
.btl-stop-photo-empty-title { font-size:14px; font-weight:700; color:${c.text}; }
.btl-stop-photo-empty-sub { font-size:12px; line-height:1.6; max-width:260px; }
.btl-stop-pastezone { margin-top:12px; padding:14px 16px; border:1px dashed #D8D2C9; border-radius:12px; background:#FCFCFA; color:${c.muted}; font-size:12px; outline:none; display:flex; gap:12px; align-items:flex-start; cursor:text; transition:all .15s ease; }
.btl-stop-pastezone:hover { border-color:#D1A77F; background:#FFF9F5; }
.btl-stop-pastezone:focus { border-color:${c.accent}; box-shadow:0 0 0 3px rgba(255,117,24,.12); background:#fff; }
.btl-stop-paste-icon { width:34px; height:34px; border-radius:10px; background:${c.accentSoft}; color:${c.accentDeep}; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
.btl-stop-paste-title { font-size:13px; font-weight:700; color:${c.text}; margin-bottom:3px; }
.btl-stop-paste-sub { line-height:1.6; }
.btl-stop-paste-sub kbd { font-family:inherit; font-size:10px; padding:1px 5px; border-radius:5px; border:1px solid ${c.border}; background:#fff; color:${c.body}; }
.btl-stop-verify-banner { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:14px 16px; border-radius:12px; border:1px solid ${c.border}; background:#FCFCFA; margin-bottom:16px; }
.btl-stop-verify-banner[data-status="verified"] { background:#F4FAF6; border-color:#D7EADF; }
.btl-stop-verify-banner[data-status="rejected"] { background:#FDF7F7; border-color:#F0DADA; }
.btl-stop-verify-banner[data-status="pending"] { background:#FFFBF5; border-color:#F4E2C8; }
.btl-stop-verify-banner-left { display:flex; align-items:center; gap:12px; }
.btl-stop-verify-dot { width:10px; height:10px; border-radius:999px; background:#C9C2B8; flex-shrink:0; }
.btl-stop-verify-banner[data-status="verified"] .btl-stop-verify-dot { background:${c.okFg}; box-shadow:0 0 0 4px rgba(31,122,69,.10); }
.btl-stop-verify-banner[data-status="rejected"] .btl-stop-verify-dot { background:${c.dangerFg}; box-shadow:0 0 0 4px rgba(180,35,24,.08); }
.btl-stop-verify-banner[data-status="pending"] .btl-stop-verify-dot { background:#D89A2B; box-shadow:0 0 0 4px rgba(216,154,43,.10); }
.btl-stop-verify-label { font-size:11px; font-weight:700; color:${c.muted}; text-transform:uppercase; letter-spacing:.04em; margin-bottom:3px; }
.btl-stop-verify-value { font-size:16px; font-weight:700; color:${c.text}; }
.btl-stop-meta-grid { display:grid; grid-template-columns:1fr; gap:12px 16px; }
@media (min-width: 1280px) { .btl-stop-meta-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
.btl-stop-meta-item { display:flex; gap:10px; min-width:0; }
.btl-stop-meta-item-icon { width:28px; height:28px; border-radius:8px; background:#F6F4F0; color:${c.muted}; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
.btl-stop-meta-item-label { font-size:11px; font-weight:600; color:${c.muted}; margin-bottom:3px; white-space:nowrap; }
.btl-stop-meta-item-value { font-size:13px; color:${c.text}; line-height:1.55; overflow-wrap:break-word; word-break:normal; font-weight:500; min-width:0; }
.btl-stop-meta-item-value.is-break { overflow-wrap:anywhere; word-break:break-word; }
.btl-stop-verify-notes { margin-top:18px; padding-top:16px; border-top:1px solid ${c.divider}; }
.btl-stop-proof-note { margin-top:12px; font-size:12px; color:${c.body}; line-height:1.6; }
.btl-stop-proof-hint { margin-top:14px; font-size:11.5px; color:${c.muted}; line-height:1.6; }
.btl-stop-footer { display:flex; align-items:center; justify-content:space-between; gap:16px; padding:16px 24px; border-top:1px solid ${c.border}; background:#FCFCFA; flex-shrink:0; }
.btl-stop-footer-right { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
.btl-stop-footer-btn { min-width:96px; }
.btl-stop-btn-reject { color:${c.dangerFg}; border-color:#EBCBCB; background:#fff; min-width:132px; }
.btl-stop-btn-reject:hover:not(:disabled) { background:${c.dangerBg}; }
.btl-stop-btn-verify { background:${c.accent}; border-color:${c.accent}; color:#fff; min-width:140px; box-shadow:0 6px 14px rgba(242,112,29,.18); }
.btl-stop-btn-verify:hover:not(:disabled) { background:${c.accentDeep}; border-color:${c.accentDeep}; }
@media (max-width: 1180px) {
  .btl-stop-proof-body { grid-template-columns:1fr; }
  .btl-stop-proof-meta-col { max-width:none; }
}
@media (max-width: 980px) {
  .btl-stop-cards { grid-template-columns:1fr; }
  .btl-stop-title { font-size:24px; }
}
@media (max-width: 700px) {
  .btl-stop-head, .btl-stop-body, .btl-stop-footer { padding-left:16px; padding-right:16px; }
  .btl-stop-formgrid { grid-template-columns:1fr; }
  .btl-stop-progress { overflow-x:auto; }
  .btl-stop-footer { flex-direction:column; align-items:stretch; }
  .btl-stop-footer-right { width:100%; }
  .btl-stop-footer-right .btl-del-btn, .btl-stop-footer-btn { width:100%; }
}

.btl-del-detailcell { font-size:11.5px; color:${c.body}; min-width:0; }
.btl-del-detailcell strong { display:block; font-size:10px; color:${c.muted}; font-weight:600; margin-bottom:2px; }
.btl-del-stopactions { display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-top:10px; }
.btl-del-field { display:flex; flex-direction:column; gap:5px; font-size:11px; font-weight:600; color:${c.body}; min-width:0; }
.btl-del-input, .btl-del-select, .btl-del-textarea { width:100%; box-sizing:border-box; min-height:34px; padding:7px 9px; border:1px solid ${c.border}; border-radius:8px; background:${c.card}; color:${c.text}; font-family:${ui.page.fontFamily}; font-size:12px; outline:none; }
.btl-del-textarea { min-height:64px; resize:vertical; }
.btl-del-input:focus, .btl-del-select:focus, .btl-del-textarea:focus { box-shadow:0 0 0 3px rgba(255,117,24,.18); border-color:${c.accent}; }
.btl-del-formgrid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
.btl-del-formgrid .btl-del-full { grid-column:1/-1; }
.btl-del-locpicker { position:relative; }
.btl-del-locmenu { position:absolute; z-index:20; left:0; right:0; top:calc(100% + 3px); max-height:220px; overflow:auto; padding:5px; background:${c.card}; border:1px solid ${c.border}; border-radius:8px; box-shadow:0 10px 24px rgba(22,22,22,.1); }
.btl-del-locmenu { display:block; }
.btl-del-locoption { display:flex; align-items:center; justify-content:space-between; gap:8px; width:100%; padding:7px 8px; border:none; border-radius:6px; background:transparent; color:${c.text}; text-align:left; cursor:pointer; font-family:${ui.page.fontFamily}; font-size:11.5px; }
.btl-del-locoption:hover, .btl-del-locoption.btl-del-selected { background:${c.accentSoft}; }
.btl-del-locoption small { color:${c.muted}; }
.btl-del-chips { display:flex; flex-wrap:wrap; gap:6px; }
.btl-del-chip { display:inline-flex; align-items:center; gap:5px; padding:4px 7px; background:${c.page}; border:1px solid ${c.border}; border-radius:999px; font-size:11px; }
.btl-del-chip button { border:none; background:transparent; color:${c.muted}; cursor:pointer; display:inline-flex; padding:0; }
.btl-del-overlay { position:fixed; inset:0; z-index:1200; display:flex; align-items:center; justify-content:center; padding:20px; background:rgba(22,22,22,.42); }
.btl-del-modal { width:min(720px,100%); max-height:90vh; overflow:auto; background:${c.card}; border:1px solid ${c.border}; border-radius:14px; box-shadow:0 24px 60px rgba(22,22,22,.18); }
.btl-del-modal-wide { width:min(1240px,96vw); }
.btl-del-modal-head { position:sticky; top:0; z-index:5; display:flex; align-items:flex-start; justify-content:space-between; gap:12px; padding:14px 16px; background:${c.card}; border-bottom:1px solid ${c.border}; }
.btl-del-modal-title { font-size:15px; font-weight:700; }
.btl-del-modal-sub { margin-top:3px; font-size:11.5px; color:${c.muted}; }
.btl-del-modal-body { padding:16px; }
.btl-del-modal-foot { display:flex; align-items:center; justify-content:flex-end; gap:8px; padding:12px 16px; border-top:1px solid ${c.divider}; }
.btl-del-mapcanvas { width:100%; height:520px; border-radius:10px; border:1px solid ${c.border}; background:${c.sunken}; }
.btl-del-pin-wrap { background:transparent; border:none; }
.btl-del-pin-dot { width:26px; height:26px; border-radius:50% 50% 50% 0; transform:rotate(-45deg); display:flex; align-items:center; justify-content:center; color:#fff; font-size:10.5px; font-weight:700; border:2px solid ${c.card}; box-shadow:0 2px 6px rgba(22,22,22,.24); }
.btl-del-pin-dot span { transform:rotate(45deg); }
.btl-del-endpoint-wrap { background:transparent; border:none; }
.btl-del-endpoint-dot { width:24px; height:24px; border-radius:8px; display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:800; color:#fff; border:2px solid ${c.card}; box-shadow:0 2px 6px rgba(22,22,22,.2); }
.btl-del-proof { margin-top:4px; padding:10px; background:${c.card}; border:1px solid ${c.border}; border-radius:10px; }
.btl-del-proofgrid { display:grid; grid-template-columns:110px minmax(0,1fr); gap:12px; }
.btl-del-proofthumb { width:110px; height:88px; border-radius:8px; border:1px solid ${c.border}; background:${c.sunken}; display:flex; align-items:center; justify-content:center; overflow:hidden; color:${c.muted}; }
.btl-del-proofthumb img { width:100%; height:100%; object-fit:cover; }
.btl-del-upload-wide { min-height:44px; position:relative; overflow:hidden; }
.btl-del-upload-wide input { position:absolute; inset:0; opacity:0; cursor:pointer; width:100%; }
.btl-del-upload-mini { position:relative; overflow:hidden; }
.btl-del-upload-mini input { position:absolute; inset:0; opacity:0; cursor:pointer; width:100%; }
.btl-del-sticky { display:none; }
.btl-del-dragbtn { display:inline-flex; }
@media (max-width:1100px) {
  .btl-del-kpis { grid-template-columns:repeat(3,minmax(0,1fr)); }
  .btl-del-stophead, .btl-del-stoprow { grid-template-columns:32px minmax(150px,1.5fr) 90px 100px 90px 80px 110px; }
}
@media (max-width:768px) {
  .btl-del-root { padding-bottom:92px; }
  .btl-del-header { padding:10px; }
  .btl-del-kpis { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .btl-del-kpi-value { font-size:16px; }
  .btl-del-actions { width:100%; }
  .btl-del-actions .btl-del-btn { flex:1 1 auto; }
  .btl-del-table, .btl-del-table tbody, .btl-del-table tr, .btl-del-table td { display:block; width:100%; }
  .btl-del-table thead { display:none; }
  .btl-del-table tr { border:1px solid ${c.border}; border-radius:10px; padding:8px; margin-bottom:8px; background:${c.card}; }
  .btl-del-table td { border:none; padding:4px 6px; display:flex; align-items:center; justify-content:space-between; gap:10px; }
  .btl-del-table td::before { content:attr(data-label); font-size:10px; color:${c.muted}; font-weight:650; }
  .btl-del-summary { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .btl-del-stophead { display:none; }
  .btl-del-stopitem { border:1px solid ${c.border}; border-radius:10px; margin-bottom:8px; overflow:hidden; }
  .btl-del-stoprow { display:grid; grid-template-columns:30px minmax(0,1fr) 110px; gap:8px; padding:10px; }
  .btl-del-stoprow > :nth-child(4), .btl-del-stoprow > :nth-child(5), .btl-del-stoprow > :nth-child(6) { display:none; }
  .btl-del-stoprow > :nth-child(7) { grid-column:2/-1; justify-content:flex-end; }
  .btl-del-stopexpand { padding:10px; }
  .btl-del-formgrid, .btl-del-detailgrid { grid-template-columns:1fr; }
  .btl-del-overlay { padding:0; align-items:stretch; }
  .btl-del-modal { width:100vw; height:100dvh; max-height:none; border-radius:0; border:none; }
  .btl-del-mapcanvas { height:340px; }
  .btl-del-proofgrid { grid-template-columns:1fr; }
  .btl-del-sticky { position:fixed; z-index:900; left:0; right:0; bottom:0; display:flex; align-items:center; gap:8px; padding:9px 12px calc(9px + env(safe-area-inset-bottom)); background:${c.card}; border-top:1px solid ${c.border}; box-shadow:0 -6px 18px rgba(22,22,22,.08); }
  .btl-del-sticky .btl-del-btn { flex:1 1 0; min-height:46px; }
  .btl-del-dragbtn { display:none; }
}
@media (max-width:640px) {
  .btl-del-btn, .btl-del-icon-btn, .btl-del-input, .btl-del-select, .btl-del-textarea { min-height:44px; }
  .btl-del-kpis { gap:6px; }
  .btl-del-mapcanvas { height:300px; }
  .btl-del-stoprow { grid-template-columns:30px minmax(0,1fr) 100px; }
}
`;

function StatusPill({ status }) {
  const meta = statusMeta(status);
  return <span className="btl-del-pill" style={{ background: meta.bg, color: meta.fg, borderColor: meta.border }}>{meta.label}</span>;
}

function Kpi({ label, value }) {
  return (
    <div className="btl-del-kpi">
      <div className="btl-del-kpi-label">{label}</div>
      <div className="btl-del-kpi-value">{value}</div>
    </div>
  );
}

function Modal({ title, subtitle, onClose, children, wide }) {
  return (
    <div className="btl-del-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`btl-del-modal${wide ? ' btl-del-modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="btl-del-modal-head">
          <div>
            <div className="btl-del-modal-title">{title}</div>
            {subtitle && <div className="btl-del-modal-sub">{subtitle}</div>}
          </div>
          <button className="btl-del-icon-btn" onClick={onClose} aria-label="Close"><X size={15} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function LocationPicker({ label, locations, extraLocations = [], value, onChange, placeholder = 'Search locations...' }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const mergedLocations = useMemo(() => [...asArray(extraLocations), ...asArray(locations)], [extraLocations, locations]);
  const [options, setOptions] = useState(mergedLocations);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const onDoc = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let timer = null;
    const q = query.trim();
    if (!q) { setOptions(mergedLocations); setSearching(false); return () => {}; }
    setSearching(true);
    timer = setTimeout(async () => {
      const lower = q.toLowerCase();
      const localMatches = mergedLocations.filter((loc) => [loc.name, loc.store_name, loc.store_code, loc.address, loc.type, loc.pin_code, loc.city, loc.area].some((v) => String(v || '').toLowerCase().includes(lower)));
      try {
        const res = await getDeliveryLocations(q);
        if (!cancelled) setOptions([...localMatches, ...asArray(res.locations).filter((loc) => !localMatches.some((match) => String(keyOf(match)) === String(keyOf(loc))))]);
      } catch {
        if (!cancelled) setOptions(localMatches);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 250);
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
  }, [query, mergedLocations]);

  const selected = mergedLocations.find((l) => String(keyOf(l)) === String(value)) || options.find((l) => String(keyOf(l)) === String(value));
  const sourceLabel = (loc) => loc.source === 'brand_store' ? `Brand Store • ${loc.store_code || ''}`.trim() : loc.origin === 'sheet' ? 'Excel / Sheet' : loc.origin === 'manual' ? 'Manual' : loc.source === 'google' ? 'Google place' : loc.type || 'BTLbro';
  return (
    <label className="btl-del-field">
      {label}
      <div className="btl-del-locpicker" ref={wrapRef}>
        <input
          className="btl-del-input"
          value={open ? query : (selected?.name || query)}
          placeholder={placeholder}
          onFocus={() => { setOpen(true); setQuery(''); }}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        />
        {open && (
          <div className="btl-del-locmenu" style={{ display: 'block' }}>
            {searching && <div className="btl-del-muted" style={{ padding: 8 }}>Searching locations...</div>}
            {!searching && options.slice(0, 40).map((loc) => (
              <button type="button" key={keyOf(loc)} className={`btl-del-locoption${String(keyOf(loc)) === String(value) ? ' btl-del-selected' : ''}`} onMouseDown={(e) => e.preventDefault()} onClick={() => { onChange(keyOf(loc)); setQuery(''); setOpen(false); }}>
                <span>{loc.name || loc.store_name || 'Unnamed'}<br /><small>{[sourceLabel(loc), loc.address, loc.pin_code].filter(Boolean).join(' • ') || 'No address'}</small></span>
                {!coordsOf(loc) && <small title="Missing coordinates">no coords</small>}
              </button>
            ))}
            {!searching && options.length === 0 && <div className="btl-del-muted" style={{ padding: 8 }}>No matching locations</div>}
          </div>
        )}
      </div>
      {selected && !coordsOf(selected) && <span className="btl-del-warn"><AlertCircle size={13} /> This location has no coordinates and will not appear on the map.</span>}
    </label>
  );
}

function mapStopEntries(routes) {
  return asArray(routes).flatMap((source) => {
    const route = source.route || source;
    const routeId = route.id || route.route_id || source.id;
    return normalizeStops(source.stops || route.stops || [], routeId).map((stop) => ({ ...stop, route_id: routeId }));
  });
}

function DeliveryMapModal({ routes, locations, onClose, onSelectStop, onViewStores }) {
  const canvasRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const missingStops = mapStopEntries(routes).filter((stop) => !coordsForStop(stop, locations));

  useEffect(() => {
    if (!canvasRef.current || mapRef.current) return undefined;
    mapRef.current = L.map(canvasRef.current, { center: [20.59, 78.96], zoom: 5, scrollWheelZoom: true, attributionControl: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(mapRef.current);
    layerRef.current = L.layerGroup().addTo(mapRef.current);
    return () => {
      if (layerRef.current) layerRef.current.clearLayers();
      if (mapRef.current) mapRef.current.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerRef.current;
    if (!map || !group) return;
    group.clearLayers();
    const points = [];
    const colors = ['#F2701D', '#2563EB', '#059669', '#7C3AED', '#DC2626', '#0891B2'];
    const pointOf = (obj, id) => coordsOf(obj) || coordsOf(findLocation(locations, id));

    routes.forEach((source, routeIndex) => {
      const route = source.route || source;
      const routeId = route.id || route.route_id || source.id;
      const stops = normalizeStops(source.stops || route.stops || [], routeId);
      const start = pointOf({ latitude: route.start_latitude, longitude: route.start_longitude, lat: route.start_lat, lng: route.start_lng }, route.start_location_id);
      const end = pointOf({ latitude: route.end_latitude, longitude: route.end_longitude, lat: route.end_lat, lng: route.end_lng }, route.end_location_id);
      const line = [start, ...stops.map((s) => coordsForStop(s, locations)), end].filter(Boolean);
      if (line.length > 1) {
        L.polyline(line, { color: colors[routeIndex % colors.length], weight: 4, opacity: 0.9 }).addTo(group);
        line.forEach((p) => points.push(p));
      }
      [[start, route.start_location_id, 'S', c.accentDeep], [end, route.end_location_id, 'E', c.infoFg]].forEach(([point, id, letter, color]) => {
        if (!point) return;
        const loc = findLocation(locations, id);
        const icon = L.divIcon({ className: 'btl-del-endpoint-wrap', html: `<div class="btl-del-endpoint-dot" style="background:${color}">${letter}</div>`, iconSize: [24, 24], iconAnchor: [12, 12] });
        L.marker(point, { icon }).bindPopup(`<strong>${escapeHtml(loc?.name || (letter === 'S' ? 'Route start' : 'Route end'))}</strong>`).addTo(group);
      });
      stops.forEach((stop, stopIndex) => {
        const point = coordsForStop(stop, locations);
        if (!point) return;
        const icon = L.divIcon({ className: 'btl-del-pin-wrap', html: `<div class="btl-del-pin-dot" style="background:${statusColor(stop.status)}"><span>${stopIndex + 1}</span></div>`, iconSize: [26, 26], iconAnchor: [13, 24] });
        const marker = L.marker(point, { icon }).addTo(group);
        marker.bindPopup(`<strong>${stopIndex + 1}. ${escapeHtml(stop.name)}</strong><br/>${escapeHtml(stop.status || '')}<br/>${escapeHtml(stop.address || '')}`);
        marker.on('click', () => onSelectStop({ ...stop, route_id: routeId }));
      });
    });

    if (points.length) map.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: 14 });
    else map.setView([20.59, 78.96], 5);
    const timer = window.setTimeout(() => map.invalidateSize(), 60);
    return () => window.clearTimeout(timer);
  }, [routes, locations, onSelectStop]);

  return (
    <Modal wide title="Delivery map" subtitle="Start and end points, numbered stops, and straight-line route segments." onClose={onClose}>
      <div className="btl-del-modal-body">
        {missingStops.length > 0 && <div className="btl-del-warn" style={{ marginBottom: 8 }}><MapPin size={14} /><span><strong>Location unavailable</strong> · {missingStops.length} stop{missingStops.length > 1 ? 's' : ''} have no stored coordinates and are not shown as markers. {missingStops.slice(0, 3).map((stop) => stop.name).join(', ')}</span>{onViewStores && <button className="btl-del-btn" style={{ marginLeft: 'auto' }} onClick={onViewStores}><Store size={12} /> View Stores</button>}</div>}
        <div className="btl-del-mapcanvas" ref={canvasRef} />
      </div>
    </Modal>
  );
}

export default function DeliveriesTab({ project, team, reload, setNotice, setError, onNavigate }) {
  const [deliveries, setDeliveries] = useState([]);
  const [progress, setProgress] = useState({});
  const [locations, setLocations] = useState([]);
  const [teamList, setTeamList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNoticeLocal] = useState('');
  const [error, setErrorLocal] = useState('');
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [wizardForm, setWizardForm] = useState({ number: '', date: today(), start_location_id: '', end_location_id: '', notes: '', name: '', driver_id: '', vehicle_id: '' });
  const [brandStores, setBrandStores] = useState([]);
  const [storeFilters, setStoreFilters] = useState({ search: '', city: '', state: '', pincode: '', status: 'active' });
  const [selectedStores, setSelectedStores] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [createRouteOpen, setCreateRouteOpen] = useState(false);
  const [routeForm, setRouteForm] = useState({ delivery_id: '', name: '', driver_id: '', vehicle_id: '', start_location_id: '', end_location_id: '' });
  const [selectedStops, setSelectedStops] = useState([]);
  const [locationSearch, setLocationSearch] = useState('');
  const [newLocation, setNewLocation] = useState(blankLocation);
  const [duplicateLocation, setDuplicateLocation] = useState(null);
  const [duplicateStop, setDuplicateStop] = useState('');
  const [detail, setDetail] = useState(null);
  const [expandedStop, setExpandedStop] = useState(null);
  const [proofStates, setProofStates] = useState({});
  const [noteDrafts, setNoteDrafts] = useState({});
  const [receiverDrafts, setReceiverDrafts] = useState({});
  const [mapOpen, setMapOpen] = useState(false);
  const [mapRoutes, setMapRoutes] = useState([]);
  const dragIndexRef = useRef(null);

  const staff = getStaff();
  const staffRole = staff?.role;
  const isProjectTeamMember = (() => {
    const id = Number(staff?.id);
    if (!id || !project) return false;
    if (Number(project.primary_project_manager_id) === id) return true;
    if (Array.isArray(project.project_manager_ids) && project.project_manager_ids.map(Number).includes(id)) return true;
    if (Array.isArray(project.team_member_ids) && project.team_member_ids.map(Number).includes(id)) return true;
    return false;
  })();
  const canVerify = TEAM_MANAGER_ROLES.has(staffRole);
  const canManage = TEAM_MANAGER_ROLES.has(staffRole) || isProjectTeamMember;
  const canOps = TEAM_OPS_ROLES.has(staffRole) || isProjectTeamMember;
  const detailRoute = detail?.route || {};
  const isAssignedDriver = Boolean(detailRoute?.driver_id) && String(detailRoute.driver_id) === String(staff?.id || '');
  const canUpdateStops = canOps || isAssignedDriver;
  const stopStatusOptions = canOps ? STOP_STATUS_OPTIONS : DRIVER_STOP_STATUS_OPTIONS;
  const brandStoreLocations = useMemo(() => asArray(brandStores)
    .filter((store) => (store.status || 'active') === 'active')
    .map((store) => ({
      ...store,
      id: `brand_store:${store.id}`,
      location_id: `brand_store:${store.id}`,
      brand_store_id: store.id,
      source: 'brand_store',
      name: store.store_name || store.store_code,
      type: 'brand_store',
      pin_code: store.pincode || store.pin_code || '',
      latitude: store.latitude ?? null,
      longitude: store.longitude ?? null,
    })), [brandStores]);
  const pickerLocations = useMemo(() => [...brandStoreLocations, ...asArray(locations)], [brandStoreLocations, locations]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [d, p, l, t] = await Promise.all([
        getProjectDeliveries(project.id),
        getProjectDeliveryProgress(project.id),
        getDeliveryLocations(''),
        getTeam().catch(() => ({ members: [] })),
      ]);
      setDeliveries(asArray(d.deliveries || d));
      setProgress(p.progress || {});
      setLocations(asArray(l.locations || l));
      setTeamList(asArray(t.members || t.team || t));
      setErrorLocal('');
    } catch (e) {
      const msg = e?.message || 'Unable to load delivery data';
      setErrorLocal(msg);
      setError?.(msg);
    } finally {
      setLoading(false);
    }
  }, [project.id, setError]);

  const loadBrandStores = useCallback(async (filters = storeFilters) => {
    try {
      const res = await getProjectBrandStores(project.id, filters);
      setBrandStores(asArray(res.stores));
    } catch (e) { reportErrorLocal(e); }
  }, [project.id, storeFilters]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadBrandStores(storeFilters); }, [loadBrandStores]);
  useEffect(() => {
    if (!wizardOpen) return;
    getVehicles().then((res) => setVehicles(asArray(res.vehicles))).catch(() => setVehicles([]));
  }, [wizardOpen]);

  function reportErrorLocal(e) {
    const msg = typeof e === 'string' ? e : e?.message || 'Unable to load brand stores';
    setErrorLocal(msg);
    setError?.(msg);
  }

  function viewStores() {
    if (project.brand_id != null) sessionStorage.setItem('btl_admin_brand_id', String(project.brand_id));
    if (!onNavigate) {
      reportErrorLocal('Open the Brands tab to resolve store locations.');
      return;
    }
    onNavigate('brands');
  }

  const reportError = useCallback((e) => {
    const msg = typeof e === 'string' ? e : e?.message || 'Something went wrong';
    setErrorLocal(msg);
    setNoticeLocal('');
    setError?.(msg);
  }, [setError]);

  const afterChange = useCallback(async (message) => {
    try { await Promise.resolve(reload?.()).catch(() => {}); } catch {}
    await load();
    if (message) {
      setNoticeLocal(message);
      setNotice?.(message);
    }
  }, [reload, load, setNotice]);

  const runMutation = useCallback(async (fn, message) => {
    setBusy(true);
    setErrorLocal('');
    try {
      await fn();
      await afterChange(message);
      return true;
    } catch (e) {
      reportError(e);
      return false;
    } finally {
      setBusy(false);
    }
  }, [afterChange, reportError]);

  const refreshRoute = useCallback(async (routeId, preferStopId) => {
    const res = await getDeliveryRoute(routeId);
    setDetail((prev) => ({
      ...prev,
      routeId,
      deliveryId: res.route?.delivery_id || prev?.deliveryId,
      route: res.route || {},
      stops: normalizeStops(res.stops || res.route?.stops || [], routeId),
      events: asArray(res.events),
      optimization: res.optimization || null,
    }));
    if (preferStopId) setExpandedStop(preferStopId);
    return res;
  }, []);

  const openRoute = useCallback(async (routeId, preferStopId) => {
    setBusy(true);
    setErrorLocal('');
    try {
      await refreshRoute(routeId, preferStopId);
      setNoticeLocal('');
    } catch (e) { reportError(e); }
    finally { setBusy(false); }
  }, [refreshRoute, reportError]);

  const loadProof = useCallback(async (stopId) => {
    setProofStates((prev) => ({ ...prev, [stopId]: { ...prev[stopId], loading: true, error: '' } }));
    try {
      const data = await getDeliveryStopProof(stopId);
      setProofStates((prev) => ({ ...prev, [stopId]: { ...data, loading: false } }));
    } catch (e) {
      setProofStates((prev) => ({ ...prev, [stopId]: { ...prev[stopId], loading: false, error: e?.message || 'Unable to load proof' } }));
    }
  }, []);

  useEffect(() => {
    if (expandedStop) loadProof(expandedStop);
  }, [expandedStop, loadProof]);

  const routeSources = useMemo(() => deliveries.flatMap((d) => {
    const routes = asArray(d.routes || d.delivery_routes);
    return routes.map((r) => ({ ...r, delivery_id: r.delivery_id || d.id, delivery_number: r.delivery_number || d.delivery_number, delivery_date: r.delivery_date || d.delivery_date }));
  }), [deliveries]);

  const driverName = useCallback((id) => {
    const member = teamList.find((m) => String(m.id) === String(id)) || asArray(team).find((m) => String(m.id) === String(id));
    return member?.name || (id ? `#${id}` : '—');
  }, [teamList, team]);

  const openMap = useCallback(async (onlyRouteId) => {
    const sources = onlyRouteId ? routeSources.filter((r) => String(r.id) === String(onlyRouteId)) : routeSources;
    if (!sources.length) { setNoticeLocal('No routes to show on the map yet.'); return; }
    setBusy(true);
    try {
      const loaded = await Promise.all(sources.map(async (source) => {
        const id = source.id || source.route_id;
        if (!id) return { ...source, route: source, stops: normalizeStops(source.stops || [], null) };
        try {
          const res = await getDeliveryRoute(id);
          return { ...source, ...res, route: { ...source, ...res.route }, stops: normalizeStops(res.stops || res.route?.stops || source.stops || [], id) };
        } catch {
          return { ...source, route: source, stops: normalizeStops(source.stops || [], id) };
        }
      }));
      setMapRoutes(loaded);
      setMapOpen(true);
      setNoticeLocal('');
    } catch (e) { reportError(e); }
    finally { setBusy(false); }
  }, [routeSources, reportError]);

  const openStopFromMap = useCallback(async (stop) => {
    setMapOpen(false);
    const id = stop.route_id || detail?.routeId;
    if (!id) { setNoticeLocal('Route details are not available for this stop.'); return; }
    await openRoute(id, stop.id);
    if (stop.id) setExpandedStop(stop.id);
  }, [detail?.routeId, openRoute]);

  function openDeliveryWizard() {
    setWizardForm({ number: '', date: today(), start_location_id: '', end_location_id: '', notes: '', name: 'Route 1', driver_id: '', vehicle_id: '' });
    setWizardStep(1);
    setStoreFilters({ search: '', city: '', state: '', pincode: '', status: 'active' });
    setSelectedStores([]);
    setErrorLocal('');
    setNoticeLocal('');
    setWizardOpen(true);
  }

  function storeKey(store) { return `store:${store.id}`; }

  function toggleStore(store) {
    const key = storeKey(store);
    setSelectedStores((prev) => prev.some((s) => storeKey(s) === key)
      ? prev.filter((s) => storeKey(s) !== key)
      : [...prev, store]);
  }

  function selectAllStores() {
    const keys = new Set(filteredStores.map(storeKey));
    setSelectedStores((prev) => {
      const kept = prev.filter((s) => !keys.has(storeKey(s)));
      const allSelected = filteredStores.every((store) => prev.some((s) => storeKey(s) === storeKey(store)));
      return allSelected ? kept : [...kept, ...filteredStores];
    });
  }

  async function createWizardDelivery() {
    if (!wizardForm.date) { reportError('Choose a delivery date.'); return; }
    if (!wizardForm.start_location_id || !wizardForm.end_location_id) { reportError('Select both start and end locations.'); return; }
    setErrorLocal('');
    setWizardStep(2);
  }

  async function createWizardRoute() {
    if (selectedStores.length === 0) { reportError('Select at least one brand store.'); return; }
    const conflicts = selectedStores.filter((s) => Number(s.active_delivery_count || 0) > 0);
    if (conflicts.length) setNoticeLocal(`${conflicts.length} selected store(s) are already in an active delivery. Review before dispatching.`);
    setErrorLocal('');
    setWizardStep(3);
  }

  async function finishWizard() {
    const routeName = wizardForm.name.trim() || 'Route 1';
    if (!wizardForm.name.trim()) setWizardForm((f) => ({ ...f, name: routeName }));
    if (selectedStores.length === 0) { reportError('Select at least one brand store.'); return; }
    let finalMessage = 'Delivery and route created';
    const ok = await runMutation(async () => {
      const created = await createDelivery(project.id, {
        delivery_number: wizardForm.number.trim() || undefined,
        delivery_date: wizardForm.date,
        start_location_id: wizardForm.start_location_id || null,
        end_location_id: wizardForm.end_location_id || null,
        notes: wizardForm.notes.trim(),
      });
      const delivery = created.delivery || created;
      if (!delivery?.id) throw new Error('Delivery was created but its ID was not returned');
      const routeResult = await createDeliveryRoute(delivery.id, {
        name: routeName,
        driver_id: wizardForm.driver_id || null,
        vehicle_id: wizardForm.vehicle_id || null,
        start_location_id: wizardForm.start_location_id || null,
        end_location_id: wizardForm.end_location_id || null,
        stops: selectedStores.map((store) => ({ brand_store_id: store.id, store_code: store.store_code })),
      });
      const route = routeResult.route || routeResult;
      const missingStoreCount = selectedStores.filter((store) => !coordsOf(store)).length;
      const endpointMissing = !coordsOf(findLocation(pickerLocations, wizardForm.start_location_id)) || !coordsOf(findLocation(pickerLocations, wizardForm.end_location_id));
      if (route?.id && missingStoreCount === 0 && !endpointMissing) {
        try {
          await optimizeDeliveryRoute(route.id);
          finalMessage = 'Delivery and route created and optimized';
        } catch (e) {
          finalMessage = `Route created. Optimization: ${e?.message || 'unable to optimize'}`;
        }
      } else if (missingStoreCount > 0) {
        finalMessage = `${missingStoreCount} selected store${missingStoreCount > 1 ? 's are' : ' is'} missing coordinates. Location requires coordinates before route optimization.`;
      } else if (endpointMissing) {
        finalMessage = 'Route created. Start or end location requires coordinates before route optimization.';
      }
      setWizardOpen(false);
    }, '');
    if (ok) {
      setNoticeLocal(finalMessage);
      setNotice?.(finalMessage);
    }
  }

  function openCreateRoute() {
    const first = deliveries[0];
    const nextN = (deliveries.flatMap((d) => asArray(d.routes || d.delivery_routes)).length || 0) + 1;
    setRouteForm({
      delivery_id: first?.id ? String(first.id) : '',
      name: `Route ${nextN}`,
      driver_id: '',
      vehicle_id: '',
      start_location_id: first?.start_location?.id ?? first?.start_location_id ?? '',
      end_location_id: first?.end_location?.id ?? first?.end_location_id ?? '',
    });
    setSelectedStops([]);
    setLocationSearch('');
    setNewLocation(blankLocation);
    setDuplicateLocation(null);
    setDuplicateStop('');
    setCreateRouteOpen(true);
  }

  function addStopLocation(loc) {
    const id = keyOf(loc);
    if (id == null) return;
    if (selectedStops.some((s) => String(keyOf(s)) === String(id))) {
      setDuplicateStop(`${loc.name || 'This location'} is already on the route.`);
      return;
    }
    setDuplicateStop('');
    setSelectedStops((prev) => [...prev, loc]);
    setLocationSearch('');
  }

  async function createNewLocation(e) {
    e.preventDefault();
    setDuplicateLocation(null);
    try {
      const res = await createDeliveryLocation({
        name: newLocation.name.trim(),
        type: newLocation.type.trim(),
        address: newLocation.address.trim(),
        latitude: numOrNull(newLocation.latitude),
        longitude: numOrNull(newLocation.longitude),
        contact_name: newLocation.contact_name.trim(),
        contact_phone: newLocation.contact_phone.trim(),
        pin_code: newLocation.pin_code.trim(),
      });
      const loc = res.location || res;
      setLocations((prev) => [loc, ...prev]);
      addStopLocation(loc);
      setNewLocation(blankLocation);
      setNoticeLocal('Location added to BTLbro');
      setNotice?.('Location added to BTLbro');
    } catch (e) {
      if (e?.status === 409 && e?.data?.existing) {
        setDuplicateLocation(e.data.existing);
        setNoticeLocal('That location already exists in BTLbro.');
      } else reportError(e);
    }
  }

  async function createNewRoute(e) {
    e.preventDefault();
    if (!routeForm.delivery_id) { reportError('Select a delivery first.'); return; }
    const routeName = routeForm.name.trim() || `Route ${ (deliveries.flatMap((d)=>asArray(d.routes||d.delivery_routes)).length||0) + 1 }`;
    if (!routeForm.name.trim()) setRouteForm((f) => ({ ...f, name: routeName }));
    const ids = selectedStops.map(keyOf).filter((id) => id != null);
    if (new Set(ids.map(String)).size !== ids.length) { reportError('Remove duplicate stops before creating the route.'); return; }
    const ok = await runMutation(async () => {
      await createDeliveryRoute(routeForm.delivery_id, {
        name: routeName,
        driver_id: routeForm.driver_id || null,
        vehicle_id: routeForm.vehicle_id.trim() || null,
        start_location_id: routeForm.start_location_id || null,
        end_location_id: routeForm.end_location_id || null,
        stops: ids.map((location_id) => ({ location_id })),
        stop_location_ids: ids,
      });
      setCreateRouteOpen(false);
    }, 'Route created');
    if (ok) setNoticeLocal('Route created');
  }

  async function optimizeRoute() {
    if (!detail) return;
    if (/completed/i.test(String(routeStatusOf(detail.route)))) {
      setNoticeLocal('Completed routes cannot be re-optimized.');
      return;
    }
    const missing = asArray(detail.stops).filter((stop) => !coordsForStop(stop, locations)).length;
    if (missing > 0) {
      reportError(`${missing} selected store${missing > 1 ? 's are' : ' is'} missing coordinates. Location requires coordinates before route optimization.`);
      return;
    }
    if (detail.stops.length < 3) {
      setNoticeLocal('Optimization needs at least 3 stops. Reorder stops manually instead.');
      return;
    }
    await runMutation(async () => {
      const res = await optimizeDeliveryRoute(detail.routeId);
      setDetail((prev) => ({
        ...prev,
        route: { ...prev.route, ...(res.route || {}) },
        stops: res.route?.stops ? normalizeStops(res.route.stops, prev.routeId) : prev.stops,
        optimization: res.optimization || null,
      }));
      const warnings = optimizationWarnings(res.optimization);
      if (warnings.length) {
        setNoticeLocal(`Optimized with warnings: ${warnings.join('; ')}`);
        setNotice?.(`Optimized with warnings: ${warnings.join('; ')}`);
      }
    }, 'Route optimized');
  }

  async function setRouteStatus(status, message) {
    if (!detail) return;
    await runMutation(async () => {
      const res = await updateDeliveryRoute(detail.routeId, { route_status: status });
      setDetail((prev) => ({ ...prev, route: { ...prev.route, ...(res.route || {}) } }));
    }, message);
  }

  async function reorderStops(nextStops) {
    if (!detail) return;
    const original = detail.stops;
    const ids = nextStops.map((s) => s.id).filter((id) => id != null);
    if (ids.length !== nextStops.length) { reportError('Some stops cannot be reordered.'); return; }
    setDetail((prev) => ({ ...prev, stops: nextStops }));
    setBusy(true);
    try {
      const res = await reorderDeliveryRoute(detail.routeId, ids);
      setDetail((prev) => ({
        ...prev,
        route: { ...prev.route, ...(res.route || {}) },
        stops: res.recalculated?.stops || res.route?.stops ? normalizeStops(res.recalculated?.stops || res.route.stops, prev.routeId) : nextStops,
      }));
      await afterChange('Stop order saved');
    } catch (e) {
      setDetail((prev) => ({ ...prev, stops: original }));
      reportError(e);
    } finally { setBusy(false); }
  }

  function moveStop(index, dir) {
    if (!detail) return;
    const target = index + dir;
    if (target < 0 || target >= detail.stops.length) return;
    const next = [...detail.stops];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    reorderStops(next);
  }

  function dropStop(index) {
    const from = dragIndexRef.current;
    dragIndexRef.current = null;
    if (from == null || from === index || !detail) return;
    const next = [...detail.stops];
    const [moved] = next.splice(from, 1);
    next.splice(index, 0, moved);
    reorderStops(next);
  }

  async function markStop(stop, status) {
    if (!detail) return;
    const payload = { status };
    if (status === 'delivered') {
      const draft = receiverDrafts[stop.id] || {};
      if (draft.name) payload.receiver_name = draft.name;
      if (draft.phone) payload.receiver_phone = draft.phone;
    }
    await runMutation(async () => {
      await updateDeliveryStopStatus(stop.id, payload);
      await refreshRoute(detail.routeId, stop.id);
    }, `Stop marked ${String(status).replace(/_/g, ' ')}`);
  }

  async function addStopNote(stop) {
    if (!detail) return;
    const text = (noteDrafts[stop.id] || '').trim();
    if (!text) return;
    const notes = [stop.notes, text].filter(Boolean).join('\n');
    await runMutation(async () => {
      await updateDeliveryStopStatus(stop.id, { status: stop.status, notes });
      await refreshRoute(detail.routeId, stop.id);
      setNoteDrafts((prev) => ({ ...prev, [stop.id]: '' }));
    }, 'Note added');
  }

  async function uploadProof(stop, file) {
    if (!detail) return;
    await runMutation(async () => {
      await uploadDeliveryProof(file, stop.id);
      await loadProof(stop.id);
      await refreshRoute(detail.routeId, stop.id);
    }, 'Delivery photo uploaded');
  }

  async function moderateProof(proofId, decision, notes) {
    if (!proofId || !expandedStop || !detail) return;
    await runMutation(async () => {
      if (decision === 'verify') await verifyDeliveryProof(proofId, notes || '');
      else await rejectDeliveryProof(proofId, notes || '');
      await loadProof(expandedStop);
      await refreshRoute(detail.routeId, expandedStop);
    }, `Proof ${decision === 'verify' ? 'verified' : 'rejected'}`);
  }

  async function removeProof(stop, proofId) {
    if (!detail || !stop?.id) return;
    if (!window.confirm('Remove this proof photo?')) return;
    await runMutation(async () => {
      // Use stop-based endpoint: allows assigned driver/manager (same as upload).
      await deleteDeliveryProof(stop.id, true);
      await loadProof(stop.id);
      await refreshRoute(detail.routeId, stop.id);
    }, 'Proof removed');
  }

  const expanded = detail?.stops?.find((s) => String(s.id) === String(expandedStop));
  const missingCoords = asArray(detail?.stops).filter((s) => !coordsForStop(s, locations)).length;
  const stopCount = detail?.stops?.length || 0;
  const deliveredCount = detail?.stops?.filter((s) => ['delivered', 'completed'].includes(String(s.status || '').toLowerCase())).length || 0;
  const pendingCount = detail?.stops?.filter((s) => ['pending', 'created'].includes(String(s.status || '').toLowerCase())).length || 0;
  const failedCount = detail?.stops?.filter((s) => ['failed', 'rejected'].includes(String(s.status || '').toLowerCase())).length || 0;
  const warnings = optimizationWarnings(detail?.optimization || detailRoute.optimization);
  const filteredStores = useMemo(() => brandStores.filter((store) => {
    const q = storeFilters.search.trim().toLowerCase();
    if (q && ![store.store_code, store.store_name, store.address, store.city, store.pincode].some((v) => String(v || '').toLowerCase().includes(q))) return false;
    if (storeFilters.city && !String(store.city || '').toLowerCase().includes(storeFilters.city.trim().toLowerCase())) return false;
    if (storeFilters.state && !String(store.state || '').toLowerCase().includes(storeFilters.state.trim().toLowerCase())) return false;
    if (storeFilters.pincode && !String(store.pincode || '').includes(storeFilters.pincode.trim())) return false;
    if (storeFilters.status && store.status !== storeFilters.status) return false;
    return true;
  }), [brandStores, storeFilters]);
  const selectedConflictCount = selectedStores.filter((s) => Number(s.active_delivery_count || 0) > 0).length;

  return (
    <div className="btl-del-root">
      <style>{DEL_CSS}</style>
      <div className="btl-del-header">
        <div>
          <div className="btl-del-title"><RouteIcon size={17} color={c.accent} /> Deliveries</div>
          <div className="btl-del-sub">{project.name} {project.project_number ? `· ${project.project_number}` : ''}</div>
        </div>
        <div className="btl-del-actions">
          {canManage && <button className="btl-del-btn btl-del-btn-primary" onClick={openDeliveryWizard}><Plus size={14} /> New Delivery</button>}
          {canManage && deliveries.length > 0 && <button className="btl-del-btn" onClick={openCreateRoute}><Plus size={14} /> Add Route</button>}
          <button className="btl-del-btn" disabled={!routeSources.length || busy} onClick={() => openMap()}><MapIcon size={14} /> Map View</button>
        </div>
      </div>

      <div className="btl-del-kpis">
        <Kpi label="Stops" value={progress.stops ?? 0} />
        <Kpi label="Routes" value={progress.routes ?? routeSources.length} />
        <Kpi label="Pending" value={progress.pending ?? 0} />
        <Kpi label="In Transit" value={progress.in_transit ?? 0} />
        <Kpi label="Delivered" value={progress.delivered ?? 0} />
        <Kpi label="Failed" value={progress.failed ?? 0} />
      </div>

      {warnings.length > 0 && detail && <div className="btl-del-warn"><AlertCircle size={14} /> <span>Optimization warnings: {warnings.join('; ')}</span></div>}
      {missingCoords > 0 && detail && <div className="btl-del-warn"><MapPin size={14} /><span><strong>{missingCoords} selected store{missingCoords > 1 ? 's are' : ' is'} missing coordinates.</strong> Location requires coordinates before route optimization.</span><button className="btl-del-btn" style={{ marginLeft: 'auto' }} onClick={viewStores}><Store size={12} /> View Stores</button></div>}

      {detail ? (
        <div className="btl-del-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) { setDetail(null); setExpandedStop(null); } }}>
          <div className="btl-del-modal btl-stop-modal" role="dialog" aria-modal="true" aria-label="Route details" style={{ width: 'min(1360px,96vw)' }}>
            <div className="btl-stop-head">
              <div className="btl-stop-head-left">
                <div className="btl-stop-icon"><RouteIcon size={20} color="#fff" /></div>
                <div style={{ minWidth: 0 }}>
                  <div className="btl-stop-title">Route {detailRoute.route_number || detailRoute.name || `#${detail.routeId}`}</div>
                  <div className="btl-stop-sub">Delivery {detail.deliveryId ? `#${detail.deliveryId}` : '-'} · {optimizationLabel(detailRoute)}</div>
                </div>
              </div>
              <button className="btl-stop-close" onClick={() => { setDetail(null); setExpandedStop(null); }} aria-label="Close"><X size={18} /></button>
            </div>

            <div className="btl-stop-body">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                <button className="btl-del-btn" onClick={() => openMap(detail.routeId)}><MapIcon size={13} /> Map View</button>
                <button className="btl-del-btn" disabled={busy || missingCoords > 0 || stopCount < 3} onClick={optimizeRoute} title={missingCoords > 0 ? 'Resolve missing store coordinates first' : undefined}><RouteIcon size={13} /> Optimize Route</button>
                {!['dispatched', 'in_transit', 'completed'].includes(String(routeStatusOf(detailRoute)).toLowerCase()) && (
                  <button className="btl-del-btn" disabled={busy} onClick={() => setRouteStatus('dispatched', 'Route dispatched')}><Send size={13} /> Dispatch</button>
                )}
                {!['completed'].includes(String(routeStatusOf(detailRoute)).toLowerCase()) && (
                  <button className="btl-del-btn btl-del-btn-primary" disabled={busy} onClick={() => setRouteStatus('completed', 'Route marked completed')}><CheckCircle2 size={13} /> Mark route completed</button>
                )}
              </div>

              <div className="btl-del-summary" style={{ marginTop: 0, marginBottom: 12 }}>
                <div className="btl-del-summary-item"><div className="btl-del-summary-label">Driver</div><div className="btl-del-summary-value">{driverName(detailRoute.driver_id)}</div></div>
                <div className="btl-del-summary-item"><div className="btl-del-summary-label">Vehicle</div><div className="btl-del-summary-value">{detailRoute.vehicle_id || detailRoute.vehicle || '-'}</div></div>
                <div className="btl-del-summary-item"><div className="btl-del-summary-label">Stops / Distance / Duration</div><div className="btl-del-summary-value">{stopCount} · {fmtDistance(detailRoute.optimized_distance ?? detailRoute.distance_km ?? detailRoute.distance)} · {fmtSeconds(detailRoute.optimized_duration ?? detailRoute.duration_minutes ?? detailRoute.duration)}</div></div>
                <div className="btl-del-summary-item"><div className="btl-del-summary-label">Delivered / Pending / Failed</div><div className="btl-del-summary-value">{deliveredCount} / {pendingCount} / {failedCount}</div></div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                <StatusPill status={routeStatusOf(detailRoute)} />
                <span className="btl-del-muted">Optimization: <strong style={{ color: c.text }}>{optimizationLabel(detailRoute)}</strong></span>
                {detailRoute.optimization?.provider && <span className="btl-del-muted">Provider: {detailRoute.optimization.provider}</span>}
                {stopCount < 3 && <span className="btl-del-muted">Add at least 3 stops to optimize this route.</span>}
              </div>

              <div className="btl-stop-section" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '14px 16px', borderBottom: `1px solid ${c.border}`, background: '#FCFCFA' }}>
                  <div className="btl-del-panel-title">Stops</div>
                </div>
                {stopCount === 0 ? (
                  <div className="btl-del-empty" style={{ margin: 16 }}>
                    <MapPin size={24} color={c.faint} />
                    <div className="btl-del-empty-title">No stops on this route yet</div>
                    <div className="btl-del-empty-hint">Add stops when creating a route, then reorder them here.</div>
                  </div>
                ) : (
                  <div>
                    <div className="btl-del-stophead">
                      <span /> <span>Location</span> <span>Status</span> <span>Arrival</span> <span>Delivered</span> <span>Proof</span> <span>Actions</span>
                    </div>
                    {detail.stops.map((stop, i) => {
                      const proofCount = Number(stop.proof_count) || 0;
                      const stopStatus = String(stop.status || 'pending').toLowerCase();
                      const statusOptions = stopStatusOptions.includes(stopStatus) ? stopStatusOptions : [stopStatus, ...stopStatusOptions];
                      return (
                        <div className={`btl-del-stopitem${dragIndexRef.current === i ? ' btl-del-dragging' : ''}`} key={stop.id || `${stop.location_id}-${i}`} draggable onDragStart={() => { dragIndexRef.current = i; }} onDragOver={(e) => e.preventDefault()} onDrop={() => dropStop(i)}>
                          <div className="btl-del-stoprow">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <span className="btl-del-dragbtn" title="Drag to reorder"><GripVertical size={13} color={c.muted} /></span>
                              <span className="btl-del-stopnum">{i + 1}</span>
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <div className="btl-del-stopname">{stop.name}</div>
                              <div className="btl-del-stopaddr">{[stop.address, stop.contact_name && `Contact: ${stop.contact_name}`, stop.contact_phone].filter(Boolean).join(' · ') || 'No address or contact'}</div>
                            </div>
                            <select className="btl-del-select" value={stopStatus} disabled={busy || !canUpdateStops} title={canUpdateStops ? 'Update stop status' : 'Only managers, ops or the assigned driver can update stops'} onDragStart={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} onChange={(e) => markStop(stop, e.target.value)}>
                              {statusOptions.map((status) => <option key={status} value={status}>{statusMeta(status).label}</option>)}
                            </select>
                            <span className="btl-del-muted">{stop.arrival_time || stop.arrived_at ? fmtDateTime(stop.arrival_time || stop.arrived_at) : '-'}</span>
                            <span className="btl-del-muted">{stop.delivered_at ? fmtDateTime(stop.delivered_at) : '-'}</span>
                            <span className="btl-del-pill" style={{ background: proofCount ? TONES.ok.bg : TONES.muted.bg, color: proofCount ? TONES.ok.fg : TONES.muted.fg, borderColor: proofCount ? TONES.ok.border : TONES.muted.border }}>{proofCount ? `Proof${proofCount > 1 ? ` (${proofCount})` : ''}` : 'No proof'}</span>
                            <div style={{ display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
                              <label className="btl-del-icon-btn btl-del-upload-mini" title="Upload delivery proof" style={busy ? { opacity: .45, pointerEvents: 'none' } : undefined} onClick={(e) => e.stopPropagation()}>
                                <Camera size={13} color={proofCount ? TONES.ok.fg : c.muted} />
                                <input type="file" accept="image/*" capture="environment" onDragStart={(e) => e.stopPropagation()} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) uploadProof(stop, file); }} />
                              </label>
                              <button className="btl-del-icon-btn btl-del-dragbtn" onClick={() => moveStop(i, -1)} disabled={i === 0 || busy} title="Move up"><ArrowUp size={12} /></button>
                              <button className="btl-del-icon-btn btl-del-dragbtn" onClick={() => moveStop(i, 1)} disabled={i === detail.stops.length - 1 || busy} title="Move down"><ArrowDown size={12} /></button>
                              <button className="btl-del-btn" onClick={() => setExpandedStop(stop.id)} title="Open stop details" style={{ minHeight: 32, padding: '5px 10px' }}>Details</button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="btl-stop-footer">
              <button className="btl-del-btn btl-stop-footer-btn" onClick={() => { setDetail(null); setExpandedStop(null); }}>Close</button>
            </div>
          </div>
        </div>
      ) : loading ? (
        <div className="btl-del-panel"><div className="btl-del-muted"><Loader2 size={14} /> Loading deliveries…</div></div>
      ) : deliveries.length === 0 ? (
        <div className="btl-del-empty">
          <Truck size={26} color={c.faint} />
          <div className="btl-del-empty-title">No deliveries for this project</div>
          <div className="btl-del-empty-hint">Create a delivery, then add routes and stops to track dispatch and proof of delivery.</div>
          {canManage && <div style={{ marginTop: 12 }}><button className="btl-del-btn btl-del-btn-primary" onClick={openDeliveryWizard}><Plus size={13} /> Create Delivery</button></div>}
        </div>
      ) : (
        deliveries.map((d) => {
          const routes = asArray(d.routes || d.delivery_routes);
          return (
            <div className="btl-del-delivery" key={d.id}>
              <div className="btl-del-delivery-head">
                <div>
                  <div className="btl-del-delivery-name">Delivery {d.delivery_number || `#${d.id}`}</div>
                  <div className="btl-del-muted">{fmtDay(d.delivery_date || d.created_at)} {d.notes ? `· ${d.notes}` : ''}</div>
                </div>
                <StatusPill status={d.status || (routes.length ? 'in_transit' : 'pending')} />
              </div>
              {routes.length === 0 ? (
                <div className="btl-del-empty" style={{ margin: 10 }}>No routes yet. Add a route to plan stops for this delivery.</div>
              ) : (
                <table className="btl-del-table">
                  <thead>
                    <tr><th>Route</th><th>Driver</th><th>Stops</th><th>Distance</th><th>Duration</th><th>Delivered / Pending</th><th>Status</th><th /></tr>
                  </thead>
                  <tbody>
                    {routes.map((r) => {
                      const counts = routeStopCounts(r);
                      return (
                        <tr key={r.id || r.route_id}>
                          <td data-label="Route"><strong>{r.route_number || r.name || `#${r.id}`}</strong>{r.name && r.route_number ? <div className="btl-del-muted">{r.name}</div> : null}</td>
                          <td data-label="Driver">{r.driver_name || driverName(r.driver_id)}</td>
                          <td data-label="Stops">{r.stops_count ?? r.stop_count ?? asArray(r.stops).length}</td>
                          <td data-label="Distance">{fmtDistance(r.optimized_distance ?? r.distance_km ?? r.distance)}</td>
                          <td data-label="Duration">{fmtSeconds(r.optimized_duration ?? r.duration_minutes ?? r.duration)}</td>
                          <td data-label="Delivered / Pending">{counts.delivered} / {counts.pending}</td>
                          <td data-label="Status"><StatusPill status={routeStatusOf(r)} /></td>
                          <td data-label=""><button className="btl-del-icon-btn" disabled={!r.id && !r.route_id} onClick={() => openRoute(r.id || r.route_id)}>View Route</button></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          );
        })
      )}


      {expanded && (() => {
        const stop = expanded;
        const idx = (detail?.stops || []).findIndex((x) => String(x.id) === String(stop.id));
        const status = String(stop.status || 'pending').toLowerCase();
        const isDelivered = ['delivered', 'completed'].includes(status);
        const isArrived = ['arrived', 'dispatched', 'in_transit'].includes(status) || isDelivered;
        const step = isDelivered ? 3 : isArrived ? 2 : 1;
        const noteVal = noteDrafts[stop.id] || '';
        const proofState = proofStates[stop.id] || {};
        const proof = proofState?.proof || asArray(proofState?.proofs)[0] || null;
        const proofId = proof?.id || proof?.proof_id;
        const photoUrl = proof?.file_url || proof?.photo_url || proof?.url || '';
        const verification = String(proof?.verification_status || (proof ? 'pending' : '')).toLowerCase();
        const canActOnProof = !!proof && canVerify && verification !== 'verified' && verification !== 'rejected';
        const metaAvailable = !!(proof?.metadata_available || proof?.exif_latitude || proof?.exif_longitude || proof?.exif_device || proof?.photo_taken_at);
        const gpsAvailable = !!(proof?.exif_latitude || proof?.exif_longitude);
        const receiverName = receiverDrafts[stop.id]?.name ?? (stop.receiver_name || '');
        const receiverPhone = receiverDrafts[stop.id]?.phone ?? (stop.receiver_phone || '');
        const statusLabel = statusMeta(status).label;
        const markArrived = () => markStop(stop, 'arrived');
        const markDelivered = () => markStop(stop, 'delivered');
        const onPasteProof = (e) => {
          const items = Array.from(e.clipboardData?.items || []);
          const img = items.find((it) => it.type && it.type.startsWith('image/'));
          const file = img?.getAsFile?.();
          if (file) { e.preventDefault(); uploadProof(stop, file); }
        };
        return (
          <div className="btl-del-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setExpandedStop(null); }}>
            <div className="btl-del-modal btl-stop-modal" role="dialog" aria-modal="true" aria-label={`Stop ${idx + 1} details`}>
              <div className="btl-stop-head">
                <div className="btl-stop-head-left">
                  <div className="btl-stop-icon"><Truck size={20} color="#fff" /></div>
                  <div style={{ minWidth: 0 }}>
                    <div className="btl-stop-title">Stop {idx + 1} <span className="btl-stop-title-dot">·</span> <span className="btl-stop-title-name">{stop.name || 'Stop details'}</span></div>
                    <div className="btl-stop-sub">Update status, receiver, notes, and delivery proof.</div>
                  </div>
                </div>
                <button className="btl-stop-close" onClick={() => setExpandedStop(null)} aria-label="Close"><X size={18} /></button>
              </div>

              <div className="btl-stop-body">
                <div className="btl-stop-progress">
                  {[
                    { n: 1, label: 'Stop Details', icon: MapPin },
                    { n: 2, label: 'In Transit', icon: Truck },
                    { n: 3, label: 'Delivered', icon: CheckCircle2 },
                  ].map((st, i) => {
                    const done = step > st.n || (st.n === 3 && isDelivered);
                    const active = step === st.n && !isDelivered;
                    const Icon = st.icon;
                    return (
                      <React.Fragment key={st.n}>
                        <div className={`btl-stop-step ${done ? 'is-done' : active ? 'is-active' : ''}`}>
                          <div className="btl-stop-step-icon">{done ? <CheckCircle2 size={15} /> : <Icon size={15} />}</div>
                          <span className="btl-stop-step-label">{st.label}</span>
                        </div>
                        {i < 2 && <div className={`btl-stop-step-line ${step > st.n ? 'is-done' : ''}`} />}
                      </React.Fragment>
                    );
                  })}
                </div>

                <div className="btl-stop-cards">
                  <div className="btl-stop-card">
                    <div className="btl-stop-card-head">
                      <div className="btl-stop-card-head-title"><MapPin size={15} className="btl-stop-accent" /> Location Details</div>
                    </div>
                    <div className="btl-stop-card-body">
                      <div className="btl-stop-loc-name">{stop.name || '-'}</div>
                      <div className="btl-stop-meta">
                        <div className="btl-stop-meta-row"><span className="btl-stop-meta-icon"><Phone size={14} /></span><span><span className="btl-stop-meta-label">Contact: </span><span className="btl-stop-meta-value">{[stop.contact_name, stop.contact_phone].filter(Boolean).join(' · ') || '—'}</span></span></div>
                        <div className="btl-stop-meta-row"><span className="btl-stop-meta-icon"><Clock size={14} /></span><span><span className="btl-stop-meta-label">Arrival: </span><span className="btl-stop-meta-value">{stop.arrival_time || stop.arrived_at ? fmtDateTime(stop.arrival_time || stop.arrived_at) : '—'}</span></span></div>
                        <div className="btl-stop-meta-row"><span className="btl-stop-meta-icon"><FileText size={14} /></span><span><span className="btl-stop-meta-label">Existing notes: </span><span className="btl-stop-meta-value">{stop.notes || '—'}</span></span></div>
                      </div>
                      <div className="btl-stop-card-actions">
                        <button className="btl-del-btn btl-stop-btn-arrived" disabled={busy || !canUpdateStops || isArrived} onClick={markArrived}><Navigation size={14} /> Mark Arrived</button>
                        <button className="btl-del-btn btl-stop-btn-delivered" disabled={busy || !canUpdateStops || isDelivered} onClick={markDelivered}><CheckCircle2 size={14} /> Mark Delivered</button>
                      </div>
                    </div>
                  </div>

                  <div className="btl-stop-card">
                    <div className="btl-stop-card-head">
                      <div className="btl-stop-card-head-title"><Navigation size={15} className="btl-stop-accent" /> Address</div>
                      <StatusPill status={status} />
                    </div>
                    <div className="btl-stop-card-body">
                      <div className="btl-stop-address">{stop.address || 'No address available'}</div>
                      <div className="btl-stop-meta" style={{ marginTop: 16 }}>
                        <div className="btl-stop-meta-row"><span className="btl-stop-meta-icon"><PackageCheck size={14} /></span><span><span className="btl-stop-meta-label">Delivered: </span><span className="btl-stop-meta-value">{stop.delivered_at ? fmtDateTime(stop.delivered_at) : '—'}</span></span></div>
                        <div className="btl-stop-meta-row"><span className="btl-stop-meta-icon"><User size={14} /></span><span><span className="btl-stop-meta-label">Receiver: </span><span className="btl-stop-meta-value">{[stop.receiver_name, stop.receiver_phone].filter(Boolean).join(' · ') || '—'}</span></span></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="btl-stop-section">
                  <div className="btl-stop-section-head">
                    <div>
                      <div className="btl-stop-section-title"><User size={16} className="btl-stop-accent" /> Receiver Information</div>
                      <div className="btl-stop-section-sub">Capture who received the delivery and any handover note.</div>
                    </div>
                  </div>
                  <div className="btl-stop-formgrid">
                    <label className="btl-del-field">Receiver name
                      <input className="btl-del-input" value={receiverName} onChange={(e) => setReceiverDrafts((prev) => ({ ...prev, [stop.id]: { ...prev[stop.id], name: e.target.value } }))} placeholder="Enter receiver name" />
                    </label>
                    <label className="btl-del-field">Receiver phone
                      <input className="btl-del-input" value={receiverPhone} onChange={(e) => setReceiverDrafts((prev) => ({ ...prev, [stop.id]: { ...prev[stop.id], phone: e.target.value } }))} placeholder="Enter phone number" />
                    </label>
                    <label className="btl-del-field btl-del-full">Delivery note
                      <textarea className="btl-del-textarea btl-stop-notearea" value={noteVal} onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [stop.id]: e.target.value }))} placeholder="Add delivery note, handover detail, or issue..." />
                      <div className="btl-stop-notefoot"><span>Saved to stop notes when you add the note.</span><span>{noteVal.length} chars</span></div>
                    </label>
                  </div>
                  <div className="btl-stop-inline-actions">
                    <button className="btl-del-btn btl-del-btn-primary" disabled={busy || !noteVal.trim()} onClick={() => addStopNote(stop)}><Plus size={14} /> Add Note</button>
                  </div>
                </div>

                <div className="btl-stop-section btl-stop-proof-section">
                  <div className="btl-stop-proof-top">
                    <div>
                      <div className="btl-stop-section-title"><ShieldCheck size={16} className="btl-stop-accent" /> Proof of Delivery</div>
                      <div className="btl-stop-section-sub">Photo evidence, metadata, and verification for this stop.</div>
                    </div>
                    <div className="btl-stop-proof-top-actions">
                      <label className={`btl-del-btn ${proof ? '' : 'btl-del-btn-primary'}`} style={{ position: 'relative', overflow: 'hidden', margin: 0 }}>
                        <Camera size={14} /> {proof ? 'Replace Photo' : 'Upload Photo'}
                        <input type="file" accept="image/*" capture="environment" style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%' }} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) uploadProof(stop, file); }} />
                      </label>
                      {photoUrl && <a className="btl-del-btn" href={photoUrl} target="_blank" rel="noreferrer"><ExternalLink size={14} /> View Full Photo</a>}
                    </div>
                  </div>

                  <div className="btl-stop-proof-body">
                    <div className="btl-stop-proof-photo-col">
                      <div className="btl-stop-photo-frame">
                        {photoUrl ? (
                          <>
                            <img src={photoUrl} alt="Delivery proof" className="btl-stop-photo-img" onClick={() => window.open(photoUrl, '_blank', 'noopener')} />
                            {canUpdateStops && (
                              <button type="button" className="btl-stop-photo-remove" title="Remove photo" aria-label="Remove photo" disabled={busy} onClick={() => removeProof(stop, proofId)}>
                                <X size={14} />
                              </button>
                            )}
                            <div className="btl-stop-photo-badge">{verification === 'verified' ? 'Verified' : verification === 'rejected' ? 'Rejected' : 'Proof attached'}</div>
                          </>
                        ) : (
                          <div className="btl-stop-photo-empty">
                            <div className="btl-stop-photo-empty-icon"><ImageIcon size={28} /></div>
                            <div className="btl-stop-photo-empty-title">No delivery photo yet</div>
                            <div className="btl-stop-photo-empty-sub">Upload a photo or paste one from WhatsApp.</div>
                          </div>
                        )}
                      </div>

                      <div className="btl-del-pastezone btl-stop-pastezone" tabIndex={0} onPaste={onPasteProof}>
                        <div className="btl-stop-paste-icon"><UploadCloud size={18} /></div>
                        <div>
                          <div className="btl-stop-paste-title">Paste image from WhatsApp</div>
                          <div className="btl-stop-paste-sub">Click this area and press <kbd>Ctrl</kbd> + <kbd>V</kbd> to attach a screenshot or photo from clipboard.</div>
                        </div>
                      </div>
                    </div>

                    <div className="btl-stop-proof-meta-col">
                      <div className="btl-stop-verify-banner" data-status={verification || 'empty'}>
                        <div className="btl-stop-verify-banner-left">
                          <div className="btl-stop-verify-dot" />
                          <div>
                            <div className="btl-stop-verify-label">Verification status</div>
                            <div className="btl-stop-verify-value">{!proof ? 'No proof uploaded' : verification === 'verified' ? 'Verified' : verification === 'rejected' ? 'Rejected' : 'Pending verification'}</div>
                          </div>
                        </div>
                        {proof ? <StatusPill status={verification || 'pending'} /> : <span className="btl-del-pill" style={{ background: TONES.muted.bg, color: TONES.muted.fg, borderColor: TONES.muted.border }}>No proof</span>}
                      </div>

                      <div className="btl-stop-meta-grid">
                        {[
                          { icon: CalendarClock, label: 'Photo Captured', value: capturedAt(proof?.photo_taken_at) },
                          { icon: FileText, label: 'Metadata', value: metaAvailable ? 'Metadata available' : 'Unavailable' },
                          { icon: Smartphone, label: 'Device', value: proof?.exif_device || '—' },
                          { icon: User, label: 'Uploaded By', value: proof?.uploaded_by_name || '—' },
                          { icon: Clock, label: 'Uploaded to BTLbro', value: proof?.uploaded_at ? fmtDateTime(proof.uploaded_at) : '—' },
                          { icon: Globe, label: 'GPS', value: gpsAvailable ? `${proof.exif_latitude}, ${proof.exif_longitude}` : 'Unavailable', break: gpsAvailable },
                          { icon: ImageIcon, label: 'File', value: proof?.original_filename ? `${proof.original_filename}${proof.file_size ? ` (${fmtBytes(proof.file_size)})` : ''}` : '—', break: true },
                          { icon: Hash, label: 'Hash', value: proof?.file_hash || '—', break: true },
                        ].map((m) => {
                          const Icon = m.icon;
                          return (
                            <div className="btl-stop-meta-item" key={m.label}>
                              <div className="btl-stop-meta-item-icon"><Icon size={14} /></div>
                              <div style={{ minWidth: 0 }}>
                                <div className="btl-stop-meta-item-label">{m.label}</div>
                                <div className={`btl-stop-meta-item-value${m.break ? ' is-break' : ''}`} title={String(m.value || '')}>{m.value}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {canVerify && proof && (
                        <div className="btl-stop-verify-notes">
                          <label className="btl-del-field">Verification note (optional)
                            <input className="btl-del-input" placeholder="Add a note before verifying or rejecting..." value={noteDrafts[`proof_note_${stop.id}`] || ''} onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [`proof_note_${stop.id}`]: e.target.value }))} />
                          </label>
                        </div>
                      )}

                      {proof?.notes && <div className="btl-stop-proof-note"><span className="btl-stop-meta-label">Proof note: </span>{proof.notes}</div>}
                      {proofState?.error && <div className="btl-del-error" style={{ marginTop: 10 }}><AlertCircle size={13} /> {proofState.error}</div>}
                      {proof && <div className="btl-stop-proof-hint">Replacing a photo keeps earlier uploads on record as evidence history.</div>}
                    </div>
                  </div>
                </div>
              </div>

              <div className="btl-stop-footer">
                <button className="btl-del-btn btl-stop-footer-btn" onClick={() => setExpandedStop(null)}>Close</button>
                <div className="btl-stop-footer-right">
                  <button
                    className="btl-del-btn btl-stop-btn-reject"
                    disabled={!canActOnProof || busy}
                    onClick={() => {
                      const reason = window.prompt('Reason for rejection (optional):', noteDrafts[`proof_note_${stop.id}`] || '');
                      if (reason !== null) moderateProof(proofId, 'reject', reason);
                    }}
                  >
                    <X size={14} /> Reject Proof
                  </button>
                  <button
                    className="btl-del-btn btl-stop-btn-verify"
                    disabled={!canActOnProof || busy}
                    onClick={() => {
                      if (window.confirm('Verify this delivery proof?')) moderateProof(proofId, 'verify', noteDrafts[`proof_note_${stop.id}`] || '');
                    }}
                  >
                    <CheckCircle2 size={14} /> {busy ? 'Working…' : 'Verify Proof'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {wizardOpen && (
        <Modal title="New Delivery" subtitle="Basic details → brand stores → assignment and optimization" onClose={() => setWizardOpen(false)} wide>
          <div className="btl-del-modal-body">
            <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
              {['Basic details', 'Select stores', 'Assign & optimize'].map((label, index) => {
                const step = index + 1;
                const active = wizardStep === step;
                const done = wizardStep > step;
                return <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 9px', borderRadius: 8, border: `1px solid ${active ? c.accent : c.border}`, background: active ? c.accentSoft : done ? TONES.ok.bg : c.page, color: active ? c.accentDeep : done ? TONES.ok.fg : c.muted, fontSize: 11, fontWeight: 650 }}>
                  <span style={{ width: 18, height: 18, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: active ? c.accent : done ? TONES.ok.fg : c.sunken, color: active || done ? '#fff' : c.muted }}>{done ? '✓' : step}</span>{label}
                </div>;
              })}
            </div>

            {wizardStep === 1 && (
              <form onSubmit={(e) => { e.preventDefault(); createWizardDelivery(); }}>
                <div className="btl-del-formgrid">
                  <label className="btl-del-field">Delivery number<input className="btl-del-input" value={wizardForm.number} onChange={(e) => setWizardForm((f) => ({ ...f, number: e.target.value }))} placeholder="Generated if blank" /></label>
                  <label className="btl-del-field">Delivery date<input type="date" className="btl-del-input" value={wizardForm.date} onChange={(e) => setWizardForm((f) => ({ ...f, date: e.target.value }))} required /></label>
                  <LocationPicker label="Start location" locations={locations} extraLocations={brandStoreLocations} value={wizardForm.start_location_id} onChange={(id) => setWizardForm((f) => ({ ...f, start_location_id: id }))} placeholder="Search Excel, manual or brand store locations…" />
                  <LocationPicker label="End location" locations={locations} extraLocations={brandStoreLocations} value={wizardForm.end_location_id} onChange={(id) => setWizardForm((f) => ({ ...f, end_location_id: id }))} placeholder="Search Excel, manual or brand store locations…" />
                  <label className="btl-del-field btl-del-full">Notes<textarea className="btl-del-textarea" value={wizardForm.notes} onChange={(e) => setWizardForm((f) => ({ ...f, notes: e.target.value }))} placeholder="Delivery notes…" /></label>
                </div>
                <div className="btl-del-muted" style={{ marginTop: 8, fontSize: 11 }}>Start and end can be Excel / Sheet locations, manual locations, or active brand stores imported for this project&apos;s brand.</div>
                <div className="btl-del-modal-foot">
                  <button type="button" className="btl-del-btn" onClick={() => setWizardOpen(false)}>Cancel</button>
                  <button type="submit" className="btl-del-btn btl-del-btn-primary">Next: select stores</button>
                </div>
              </form>
            )}

            {wizardStep === 2 && (
              <>
                <div className="btl-del-formgrid" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
                  <label className="btl-del-field"><span>Search stores</span><div style={{ position: 'relative' }}><Search size={13} style={{ position: 'absolute', left: 9, top: 10, color: c.muted }} /><input className="btl-del-input" style={{ paddingLeft: 28 }} placeholder="Code, name, address, city…" value={storeFilters.search} onChange={(e) => setStoreFilters((f) => ({ ...f, search: e.target.value }))} /></div></label>
                  <label className="btl-del-field">City<input className="btl-del-input" value={storeFilters.city} onChange={(e) => setStoreFilters((f) => ({ ...f, city: e.target.value }))} /></label>
                  <label className="btl-del-field">PIN code<input className="btl-del-input" value={storeFilters.pincode} onChange={(e) => setStoreFilters((f) => ({ ...f, pincode: e.target.value }))} /></label>
                  <label className="btl-del-field">Status<select className="btl-del-select" value={storeFilters.status} onChange={(e) => setStoreFilters((f) => ({ ...f, status: e.target.value }))}><option value="active">Active</option><option value="inactive">Inactive</option><option value="temporarily_closed">Temporarily closed</option><option value="">All</option></select></label>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '10px 0 8px' }}>
                  <div className="btl-del-panel-title">Brand Stores ({filteredStores.length})</div>
                  <button type="button" className="btl-del-btn" style={{ marginLeft: 'auto' }} onClick={selectAllStores}>{filteredStores.length > 0 && filteredStores.every((s) => selectedStores.some((p) => storeKey(p) === storeKey(s))) ? 'Deselect filtered' : 'Select all filtered'}</button>
                </div>
                <div style={{ maxHeight: 260, overflow: 'auto', border: `1px solid ${c.border}`, borderRadius: 8 }}>
                  {filteredStores.length === 0 && <div className="btl-del-empty">No brand stores match these filters.</div>}
                  {filteredStores.map((store) => {
                    const selected = selectedStores.some((s) => storeKey(s) === storeKey(store));
                    return <label key={store.id} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 10px', borderBottom: `1px solid ${c.divider}`, cursor: 'pointer', background: selected ? c.accentSoft : c.card }}>
                      <input type="checkbox" checked={selected} onChange={() => toggleStore(store)} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="btl-del-stopname"><Store size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />{store.store_code} · {store.store_name}</div>
                        <div className="btl-del-stopaddr">{[store.address, store.city, store.state, store.pincode].filter(Boolean).join(' · ') || 'No address'}</div>
                      </div>
                      {Number(store.active_delivery_count || 0) > 0 && <span className="btl-del-pill" style={{ background: TONES.warn.bg, color: TONES.warn.fg, borderColor: TONES.warn.border }}>{store.active_delivery_count} active delivery</span>}
                      {!coordsOf(store) && <span className="btl-del-muted">no coords</span>}
                    </label>;
                  })}
                </div>
                <div className="btl-del-chips" style={{ marginTop: 9 }}>
                  {selectedStores.length === 0 && <span className="btl-del-muted">No stores selected</span>}
                  {selectedStores.map((store) => <span className="btl-del-chip" key={store.id}>{store.store_code}<button type="button" onClick={() => toggleStore(store)} aria-label={`Remove ${store.store_name}`}><X size={11} /></button></span>)}
                </div>
                {selectedConflictCount > 0 && <div className="btl-del-warn" style={{ marginTop: 9 }}><AlertCircle size={13} /> {selectedConflictCount} selected store(s) already appear in an active delivery.</div>}
                <div className="btl-del-modal-foot">
                  <button type="button" className="btl-del-btn" onClick={() => setWizardStep(1)}>Back</button>
                  <button type="button" className="btl-del-btn btl-del-btn-primary" disabled={selectedStores.length === 0} onClick={createWizardRoute}>Next: assign driver</button>
                </div>
              </>
            )}

            {wizardStep === 3 && (
              <>
                <div className="btl-del-formgrid">
                  <label className="btl-del-field">Route name<input className="btl-del-input" value={wizardForm.name} onChange={(e) => setWizardForm((f) => ({ ...f, name: e.target.value }))} placeholder="Route 1" /></label>
                  <label className="btl-del-field">Driver<select className="btl-del-select" value={wizardForm.driver_id} onChange={(e) => setWizardForm((f) => ({ ...f, driver_id: e.target.value }))}><option value="">Unassigned</option>{asArray(team.length ? team : teamList).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
                  <label className="btl-del-field btl-del-full">Vehicle<select className="btl-del-select" value={wizardForm.vehicle_id} onChange={(e) => setWizardForm((f) => ({ ...f, vehicle_id: e.target.value }))}><option value="">No vehicle</option>{vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_number || v.registration || v.name || `Vehicle ${v.id}`}</option>)}</select></label>
                </div>
                <div className="btl-del-panel-title" style={{ margin: '14px 0 8px' }}>Review ({selectedStores.length} stops)</div>
                <div style={{ maxHeight: 200, overflow: 'auto', border: `1px solid ${c.border}`, borderRadius: 8 }}>
                  {selectedStores.map((store, index) => <div key={store.id} style={{ display: 'flex', gap: 9, padding: '7px 9px', borderBottom: `1px solid ${c.divider}` }}><span className="btl-del-muted" style={{ width: 20 }}>{index + 1}</span><div style={{ flex: 1 }}><div className="btl-del-stopname">{store.store_code} · {store.store_name}</div><div className="btl-del-stopaddr">{store.address || 'No address'}</div></div></div>)}
                </div>
                {selectedStores.some((s) => !coordsOf(s)) && <div className="btl-del-warn" style={{ marginTop: 9 }}><MapPin size={13} /><span><strong>{selectedStores.filter((s) => !coordsOf(s)).length} selected store{selectedStores.filter((s) => !coordsOf(s)).length > 1 ? 's are' : ' is'} missing coordinates.</strong> Location requires coordinates before route optimization.</span><button className="btl-del-btn" style={{ marginLeft: 'auto' }} onClick={viewStores}><Store size={12} /> View Stores</button></div>}
                <div className="btl-del-modal-foot">
                  <button type="button" className="btl-del-btn" onClick={() => setWizardStep(2)}>Back</button>
                  <button type="button" className="btl-del-btn btl-del-btn-primary" disabled={busy} onClick={finishWizard}><RouteIcon size={14} /> Create & optimize</button>
                </div>
              </>
            )}
          </div>
        </Modal>
      )}

      {createRouteOpen && (
        <Modal title="Add Route" subtitle="Assign a driver, pick start and end points, then add ordered stops." onClose={() => setCreateRouteOpen(false)}>
          <form onSubmit={createNewRoute}>
            <div className="btl-del-modal-body">
              {duplicateStop && <div className="btl-del-warn"><AlertCircle size={13} /> {duplicateStop}</div>}
              <div className="btl-del-formgrid">
                <label className="btl-del-field">Delivery<select className="btl-del-select" value={routeForm.delivery_id} onChange={(e) => setRouteForm((f) => ({ ...f, delivery_id: e.target.value }))}>{deliveries.map((d) => <option key={d.id} value={d.id}>{d.delivery_number || `#${d.id}`} · {fmtDay(d.delivery_date)}</option>)}</select></label>
                <label className="btl-del-field">Route name<input className="btl-del-input" value={routeForm.name} onChange={(e) => setRouteForm((f) => ({ ...f, name: e.target.value }))} placeholder="Route 1" required /></label>
                <label className="btl-del-field">Driver<select className="btl-del-select" value={routeForm.driver_id} onChange={(e) => setRouteForm((f) => ({ ...f, driver_id: e.target.value }))}><option value="">Unassigned</option>{asArray(team.length ? team : teamList).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
                <label className="btl-del-field">Vehicle<input className="btl-del-input" value={routeForm.vehicle_id} onChange={(e) => setRouteForm((f) => ({ ...f, vehicle_id: e.target.value }))} placeholder="Vehicle ID or registration" /></label>
                <LocationPicker label="Start location" locations={locations} extraLocations={brandStoreLocations} value={routeForm.start_location_id} onChange={(id) => setRouteForm((f) => ({ ...f, start_location_id: id }))} placeholder="Search Excel, manual or brand store locations…" />
                <LocationPicker label="End location" locations={locations} extraLocations={brandStoreLocations} value={routeForm.end_location_id} onChange={(id) => setRouteForm((f) => ({ ...f, end_location_id: id }))} placeholder="Search Excel, manual or brand store locations…" />
              </div>

              <div className="btl-del-panel-title" style={{ margin: '14px 0 8px' }}>Stops ({selectedStops.length})</div>
              <input className="btl-del-input" placeholder="Search BTLbro locations by name, type, address or PIN…" value={locationSearch} onChange={(e) => setLocationSearch(e.target.value)} />
              <div className="btl-del-chips" style={{ marginTop: 8 }}>
                {selectedStops.length === 0 && <span className="btl-del-muted">No stops selected</span>}
                {selectedStops.map((s) => (
                  <span className="btl-del-chip" key={keyOf(s)}>
                    {!coordsOf(s) && <AlertCircle size={12} color={c.warnFg} />} {s.name}
                    <button type="button" onClick={() => setSelectedStops((prev) => prev.filter((x) => String(keyOf(x)) !== String(keyOf(s))))} aria-label={`Remove ${s.name}`}><X size={12} /></button>
                  </span>
                ))}
              </div>
              {selectedStops.some((s) => !coordsOf(s)) && <div className="btl-del-warn" style={{ marginTop: 8 }}><MapPin size={13} /> Some stops have no coordinates and will not appear on the map.</div>}
              <div style={{ marginTop: 8, maxHeight: 180, overflow: 'auto', border: `1px solid ${c.border}`, borderRadius: 8 }}>
                {locations.filter((loc) => {
                  const q = locationSearch.trim().toLowerCase();
                  return !q || [loc.name, loc.type, loc.address, loc.pin_code].some((v) => String(v || '').toLowerCase().includes(q));
                }).map((loc) => (
                  <div key={keyOf(loc)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 9px', borderBottom: `1px solid ${c.divider}` }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="btl-del-stopname">{loc.name || 'Unnamed location'}</div>
                      <div className="btl-del-stopaddr">{[loc.type, loc.address, loc.pin_code].filter(Boolean).join(' · ') || 'No address'}</div>
                    </div>
                    {!coordsOf(loc) && <span className="btl-del-muted">no coords</span>}
                    <button type="button" className="btl-del-icon-btn" onClick={() => addStopLocation(loc)}><Plus size={12} /> Add</button>
                  </div>
                ))}
              </div>

              <div className="btl-del-panel-title" style={{ margin: '14px 0 8px' }}>Create new location</div>
              <div className="btl-del-formgrid">
                <label className="btl-del-field">Name<input className="btl-del-input" value={newLocation.name} onChange={(e) => setNewLocation((f) => ({ ...f, name: e.target.value }))} /></label>
                <label className="btl-del-field">Type<input className="btl-del-input" value={newLocation.type} onChange={(e) => setNewLocation((f) => ({ ...f, type: e.target.value }))} placeholder="Office, venue…" /></label>
                <label className="btl-del-field btl-del-full">Address<input className="btl-del-input" value={newLocation.address} onChange={(e) => setNewLocation((f) => ({ ...f, address: e.target.value }))} /></label>
                <label className="btl-del-field">Latitude<input className="btl-del-input" value={newLocation.latitude} onChange={(e) => setNewLocation((f) => ({ ...f, latitude: e.target.value }))} placeholder="Optional" /></label>
                <label className="btl-del-field">Longitude<input className="btl-del-input" value={newLocation.longitude} onChange={(e) => setNewLocation((f) => ({ ...f, longitude: e.target.value }))} placeholder="Optional" /></label>
                <label className="btl-del-field">Contact name<input className="btl-del-input" value={newLocation.contact_name} onChange={(e) => setNewLocation((f) => ({ ...f, contact_name: e.target.value }))} /></label>
                <label className="btl-del-field">Contact phone<input className="btl-del-input" value={newLocation.contact_phone} onChange={(e) => setNewLocation((f) => ({ ...f, contact_phone: e.target.value }))} /></label>
                <label className="btl-del-field">PIN code<input className="btl-del-input" value={newLocation.pin_code} onChange={(e) => setNewLocation((f) => ({ ...f, pin_code: e.target.value }))} /></label>
              </div>
              {duplicateLocation && (
                <div className="btl-del-warn" style={{ marginTop: 10 }}>
                  <AlertCircle size={13} />
                  <span>Already in BTLbro: <strong>{duplicateLocation.name || 'Existing location'}</strong>{duplicateLocation.address ? ` · ${duplicateLocation.address}` : ''}</span>
                  <button type="button" className="btl-del-btn" style={{ marginLeft: 'auto' }} onClick={() => { addStopLocation(duplicateLocation); setDuplicateLocation(null); }}>Add existing location</button>
                </div>
              )}
              <div className="btl-del-stopactions">
                <button type="button" className="btl-del-btn" disabled={!canManage || !newLocation.name.trim()} onClick={(e) => createNewLocation(e)}><Plus size={13} /> Create location</button>
              </div>
            </div>
            <div className="btl-del-modal-foot">
              <button type="button" className="btl-del-btn" onClick={() => setCreateRouteOpen(false)}>Cancel</button>
              <button type="submit" className="btl-del-btn btl-del-btn-primary" disabled={busy}><Plus size={14} /> Create Route</button>
            </div>
          </form>
        </Modal>
      )}

      {mapOpen && <DeliveryMapModal routes={mapRoutes} locations={pickerLocations} onClose={() => setMapOpen(false)} onSelectStop={openStopFromMap} onViewStores={viewStores} />}
    </div>
  );
}
