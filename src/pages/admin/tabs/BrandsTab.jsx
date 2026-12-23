import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertCircle, Building2, CheckCircle2, ChevronRight, Crosshair, Download, FileSpreadsheet, MapPin,
  Plus, Search, Store, Upload, X, Copy, ExternalLink, ShieldOff, RotateCcw,
} from 'lucide-react';
import {
  getBrands, getBrand, createBrand, updateBrand, getCategories, getBrandStores, createBrandStore,
  updateBrandStore, setBrandStoreStatus, getBrandStore, getBrandStoreHistory,
  getBrandStoreImports, previewBrandStoreImport, importBrandStores, resolveBrandStoreImport,
  resolveBrandStoreLocation, backfillBrandStoreLocations, downloadBrandStoreTemplate, staffRole,
  getBrandClientTrackingLink, generateBrandClientTrackingLink, regenerateBrandClientTrackingLink, revokeBrandClientTrackingLink,
} from '../api.js';
import { c, ui, TONES, fmtDate } from '../theme.js';
import { useFeedback } from '../components/Feedback.jsx';

const BRAND_MANAGE_ROLES = new Set(['manager', 'bdm', 'ops_manager', 'super_admin']);
const TRACKING_MANAGER_ROLES = new Set(['manager', 'bdm', 'ops_manager', 'super_admin']);
const BRAND_STATUSES = ['active', 'inactive'];
const STORE_STATUSES = ['active', 'inactive', 'temporarily_closed'];
const blankBrand = { name: '', code: '', category: '', description: '', contact_name: '', contact_phone: '', contact_email: '', status: 'active' };
const blankStore = { store_code: '', store_name: '', address: '', city: '', state: '', pincode: '', google_maps_url: '', contact_name: '', contact_phone: '', email: '', latitude: '', longitude: '', status: 'active' };

const styles = `
.btl-brand-root { display:flex; flex-direction:column; gap:20px; color:${c.text}; font-family:Inter,system-ui,sans-serif; }
.btl-brand-head { display:flex; align-items:flex-end; justify-content:space-between; gap:16px; flex-wrap:wrap; }
.btl-brand-eyebrow { font-size:11px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:${c.accentDeep}; margin-bottom:4px; }
.btl-brand-title { margin:0; font-size:24px; font-weight:750; letter-spacing:-0.03em; color:${c.text}; line-height:1.15; }
.btl-brand-sub { margin:6px 0 0; font-size:13px; color:${c.muted}; line-height:1.5; }
.btl-brand-actions { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
.btl-brand-btn { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:36px; padding:8px 14px; border:1px solid ${c.border}; border-radius:9px; background:${c.card}; color:${c.body}; cursor:pointer; font-family:inherit; font-size:12.5px; font-weight:600; transition:all .15s ease; white-space:nowrap; box-shadow:0 1px 2px rgba(23,23,23,.02); }
.btl-brand-btn:hover:not(:disabled) { background:#FCFCFC; border-color:#D4D4D4; color:${c.text}; transform:translateY(-1px); }
.btl-brand-btn:active:not(:disabled) { transform:translateY(0); }
.btl-brand-btn:disabled { opacity:.45; cursor:not-allowed; box-shadow:none; }
.btl-brand-btn-primary { border-color:${c.accent}; background:linear-gradient(180deg,#FF8A3D 0%,${c.accent} 100%); color:#fff; box-shadow:0 4px 12px rgba(255,117,24,.25); }
.btl-brand-btn-primary:hover:not(:disabled) { background:linear-gradient(180deg,#FF7F29 0%,${c.accentDeep} 100%); border-color:${c.accentDeep}; color:#fff; }
.btl-brand-panel { border:1px solid ${c.border}; border-radius:16px; background:${c.card}; overflow:hidden; box-shadow:0 1px 3px rgba(23,23,23,0.04), 0 8px 24px rgba(23,23,23,0.02); }
.btl-brand-panel-head { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; padding:18px 20px; border-bottom:1px solid ${c.divider}; background:${c.card}; }
.btl-brand-panel-title { font-size:15px; font-weight:700; color:${c.text}; letter-spacing:-0.01em; }
.btl-brand-panel-sub { font-size:12px; color:${c.muted}; margin-top:2px; }
.btl-brand-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(280px,1fr)); gap:16px; padding:20px; }
.btl-brand-card { display:flex; gap:14px; padding:18px; border:1px solid ${c.border}; border-radius:14px; background:#fff; cursor:pointer; transition:all .18s ease; position:relative; overflow:hidden; }
.btl-brand-card::before { content:''; position:absolute; inset:0 0 auto 0; height:3px; background:linear-gradient(90deg,${c.accent},#FFB067); opacity:0; transition:opacity .18s; }
.btl-brand-card:hover { border-color:#FFD0B0; background:#FFFCFA; box-shadow:0 8px 24px rgba(255,117,24,.08); transform:translateY(-2px); }
.btl-brand-card:hover::before { opacity:1; }
.btl-brand-card-icon { width:44px; height:44px; border-radius:12px; display:flex; align-items:center; justify-content:center; background:linear-gradient(180deg,#FFF3EB 0%,#FFE8D6 100%); color:${c.accentDeep}; flex:none; border:1px solid #FFE0CC; }
.btl-brand-card-body { min-width:0; flex:1; }
.btl-brand-card-name { font-size:14.5px; font-weight:700; color:${c.text}; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; letter-spacing:-0.01em; }
.btl-brand-card-meta { margin-top:4px; font-size:12px; color:${c.muted}; display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
.btl-brand-card-stats { margin-top:12px; display:flex; gap:8px; flex-wrap:wrap; }
.btl-brand-stat-chip { font-size:11px; font-weight:600; color:${c.body}; background:${c.sunken}; border:1px solid ${c.divider}; padding:4px 8px; border-radius:999px; }
.btl-brand-card-arrow { color:#C4C4C4; margin-top:2px; transition:transform .18s,color .18s; }
.btl-brand-card:hover .btl-brand-card-arrow { color:${c.accent}; transform:translateX(2px); }
.btl-brand-table-wrap { overflow:auto; }
.btl-brand-table { width:100%; border-collapse:separate; border-spacing:0; font-size:12.5px; }
.btl-brand-table th { text-align:left; padding:12px 16px; font-size:11px; font-weight:700; letter-spacing:0.05em; text-transform:uppercase; color:${c.muted}; background:#FBFBFB; border-bottom:1px solid ${c.border}; white-space:nowrap; position:sticky; top:0; z-index:1; }
.btl-brand-table td { padding:13px 16px; border-bottom:1px solid ${c.divider}; vertical-align:middle; color:${c.body}; }
.btl-brand-table tbody tr:last-child td { border-bottom:none; }
.btl-brand-table tbody tr:hover td { background:#FFFCF9; }
.btl-brand-filters { display:flex; gap:10px; flex-wrap:wrap; padding:16px 20px; border-bottom:1px solid ${c.divider}; background:#FCFCFC; }
.btl-brand-input, .btl-brand-select, .btl-brand-textarea { min-height:38px; width:100%; box-sizing:border-box; padding:8px 12px; border:1px solid ${c.border}; border-radius:9px; background:#fff; color:${c.text}; font-family:inherit; font-size:13px; outline:none; transition:border-color .15s,box-shadow .15s,background .15s; }
.btl-brand-input:hover, .btl-brand-select:hover, .btl-brand-textarea:hover { border-color:#D4D4D4; }
.btl-brand-textarea { min-height:80px; resize:vertical; line-height:1.5; }
.btl-brand-input:focus, .btl-brand-select:focus, .btl-brand-textarea:focus { border-color:${c.accent}; box-shadow:0 0 0 4px rgba(255,117,24,.12); }
.btl-brand-field { display:flex; flex-direction:column; gap:6px; font-size:12px; color:${c.body}; font-weight:600; min-width:0; }
.btl-brand-formgrid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; }
.btl-brand-pill { display:inline-flex; align-items:center; gap:5px; padding:4px 10px; border-radius:999px; border:1px solid transparent; font-size:11px; font-weight:650; white-space:nowrap; text-transform:capitalize; }
.btl-brand-notice, .btl-brand-error { display:flex; align-items:center; gap:10px; padding:12px 14px; border-radius:10px; font-size:13px; font-weight:500; }
.btl-brand-notice { background:#F0FDF4; color:#166534; border:1px solid #BBF7D0; }
.btl-brand-error { background:#FEF2F2; color:#B91C1C; border:1px solid #FECACA; }
.btl-brand-overlay { position:fixed; inset:0; z-index:1200; display:flex; align-items:center; justify-content:center; padding:24px; background:rgba(23,23,23,.48); backdrop-filter:blur(4px); }
.btl-brand-modal { width:min(720px,100%); max-height:calc(100vh - 48px); overflow:auto; background:${c.card}; border:1px solid ${c.border}; border-radius:18px; box-shadow:0 24px 80px rgba(23,23,23,.22); }
.btl-brand-modal-wide { width:min(980px,100%); }
.btl-brand-modal-head { position:sticky; top:0; z-index:2; display:flex; align-items:center; justify-content:space-between; gap:12px; padding:18px 22px; background:rgba(255,255,255,.96); backdrop-filter:blur(8px); border-bottom:1px solid ${c.border}; }
.btl-brand-modal-title { font-size:16px; font-weight:750; color:${c.text}; letter-spacing:-0.01em; }
.btl-brand-modal-body { padding:22px; }
.btl-brand-modal-foot { display:flex; justify-content:flex-end; gap:10px; padding:16px 22px; border-top:1px solid ${c.divider}; background:#FCFCFC; border-radius:0 0 18px 18px; }
.btl-brand-empty { display:flex; flex-direction:column; align-items:center; gap:10px; padding:56px 20px; color:${c.muted}; text-align:center; }
.btl-brand-empty-icon { width:56px; height:56px; border-radius:16px; background:${c.sunken}; color:#A3A3A3; display:flex; align-items:center; justify-content:center; border:1px solid ${c.divider}; }
.btl-brand-empty-title { font-size:15px; font-weight:700; color:${c.text}; letter-spacing:-0.01em; }
.btl-brand-empty-hint { font-size:13px; max-width:360px; line-height:1.55; }
.btl-brand-kpis { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:16px; padding:20px; background:#FCFCFC; }
.btl-brand-kpi { padding:16px; border:1px solid ${c.border}; background:${c.card}; border-radius:12px; box-shadow:0 1px 2px rgba(23,23,23,.02); }
.btl-brand-kpi-label { font-size:11px; font-weight:700; letter-spacing:0.05em; text-transform:uppercase; color:${c.muted}; }
.btl-brand-kpi-value { margin-top:8px; font-size:24px; font-weight:750; letter-spacing:-0.03em; color:${c.text}; line-height:1; }
.btl-brand-warn { padding:10px 12px; border-radius:9px; font-size:12px; background:${TONES.warn.bg}; color:${TONES.warn.fg}; border:1px solid ${TONES.warn.border}; }
.btl-brand-location { display:flex; flex-direction:column; gap:4px; }
.btl-brand-location-pill { display:inline-flex; align-items:center; gap:5px; width:max-content; padding:3px 9px; border-radius:999px; border:1px solid transparent; font-size:11px; font-weight:650; }
.btl-brand-coords { font-size:11px; color:${c.muted}; font-variant-numeric:tabular-nums; }
.btl-brand-map { height:280px; border:1px solid ${c.border}; border-radius:12px; overflow:hidden; background:${c.page}; }
.btl-brand-map-pin { width:22px; height:22px; border-radius:50% 50% 50% 0; background:${c.accent}; transform:rotate(-45deg); border:2px solid #fff; box-shadow:0 2px 6px rgba(22,22,22,.24); }
.btl-brand-note { padding:12px 14px; border:1px solid ${c.divider}; border-radius:10px; background:#FBFBFB; font-size:12.5px; color:${c.body}; line-height:1.6; }
.btl-brand-check { display:flex; align-items:flex-start; gap:10px; padding:12px 14px; border:1px solid ${TONES.warn.border}; border-radius:10px; background:${TONES.warn.bg}; color:${TONES.warn.fg}; font-size:12px; line-height:1.55; }
.btl-brand-detail-head { display:flex; align-items:center; gap:14px; min-width:0; }
.btl-brand-back { min-height:36px; padding:8px 12px; }
.btl-brand-brandmark { width:44px; height:44px; border-radius:12px; background:linear-gradient(180deg,#FFF3EB,#FFE8D6); color:${c.accentDeep}; display:flex; align-items:center; justify-content:center; border:1px solid #FFE0CC; flex:none; }
@media (max-width:960px) { .btl-brand-kpis { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media (max-width:640px) {
  .btl-brand-grid { grid-template-columns:1fr; padding:16px; }
  .btl-brand-formgrid { grid-template-columns:1fr; }
  .btl-brand-kpis { grid-template-columns:1fr 1fr; padding:16px; gap:12px; }
  .btl-brand-btn, .btl-brand-input, .btl-brand-select { min-height:44px; }
  .btl-brand-overlay { padding:0; align-items:stretch; }
  .btl-brand-modal { width:100vw; max-height:none; height:100dvh; border-radius:0; }
  .btl-brand-modal-foot { border-radius:0; }
  .btl-brand-table thead { display:none; }
  .btl-brand-table tr { display:block; border-bottom:1px solid ${c.divider}; padding:12px 16px; }
  .btl-brand-table td { display:flex; justify-content:space-between; gap:12px; border:none; padding:5px 0; font-size:12.5px; }
  .btl-brand-table td::before { content:attr(data-label); color:${c.muted}; font-size:11px; font-weight:650; }
  .btl-brand-panel-head, .btl-brand-filters, .btl-brand-modal-head, .btl-brand-modal-body, .btl-brand-modal-foot { padding-left:16px; padding-right:16px; }
}
`

function tone(status) {
  if (status === 'active') return TONES.ok;
  if (status === 'temporarily_closed') return TONES.warn;
  return TONES.muted;
}

function Pill({ status }) {
  const t = tone(status);
  return <span className="btl-brand-pill" style={{ background: t.bg, color: t.fg, borderColor: t.border }}>{String(status || '').replace(/_/g, ' ')}</span>;
}

const toCoord = (value) => {
  if (value == null || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

function storeCoords(store) {
  const latitude = toCoord(store?.latitude);
  const longitude = toCoord(store?.longitude);
  if (latitude == null || longitude == null || Math.abs(latitude) > 90 || Math.abs(longitude) > 180 || (latitude === 0 && longitude === 0)) return null;
  return [latitude, longitude];
}

function locationMeta(store) {
  const coords = storeCoords(store);
  if (!coords || store?.location_status === 'needs_review') return { label: 'Needs verification', tone: TONES.warn, coords, icon: AlertCircle };
  if (store?.location_status === 'resolved') return { label: 'Resolved', tone: TONES.info, coords, icon: MapPin };
  return { label: 'Verified', tone: TONES.ok, coords, icon: CheckCircle2 };
}

function LocationCell({ store }) {
  const meta = locationMeta(store);
  const Icon = meta.icon;
  return (
    <div className="btl-brand-location">
      <span className="btl-brand-location-pill" style={{ background: meta.tone.bg, color: meta.tone.fg, borderColor: meta.tone.border }}><Icon size={11} /> {meta.label}</span>
      <span className="btl-brand-coords">{meta.coords ? `${meta.coords[0].toFixed(5)}, ${meta.coords[1].toFixed(5)}` : 'Location requires coordinates before route optimization.'}</span>
    </div>
  );
}

function StoreMapPicker({ latitude, longitude, onChange }) {
  const canvasRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onChange);
  callbackRef.current = onChange;
  const initial = useMemo(() => storeCoords({ latitude, longitude }) || [20.59, 78.96], [latitude, longitude]);

  useEffect(() => {
    if (!canvasRef.current || mapRef.current) return undefined;
    const zoomed = Boolean(storeCoords({ latitude, longitude }));
    const map = L.map(canvasRef.current, { center: initial, zoom: zoomed ? 14 : 5, scrollWheelZoom: true, attributionControl: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
    const icon = L.divIcon({ className: '', html: '<div class="btl-brand-map-pin"></div>', iconSize: [22, 22], iconAnchor: [11, 22] });
    markerRef.current = L.marker(zoomed ? initial : [20.59, 78.96], { icon }).addTo(map);
    map.on('click', (event) => {
      markerRef.current?.setLatLng(event.latlng);
      callbackRef.current?.(event.latlng.lat, event.latlng.lng);
    });
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const point = storeCoords({ latitude, longitude });
    if (!mapRef.current || !markerRef.current || !point) return;
    markerRef.current.setLatLng(point);
    mapRef.current.setView(point, Math.max(mapRef.current.getZoom(), 13));
  }, [latitude, longitude]);

  return <div className="btl-brand-map" ref={canvasRef} />;
}

function Modal({ title, onClose, children, foot, wide }) {
  return (
    <div className="btl-brand-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`btl-brand-modal${wide ? ' btl-brand-modal-wide' : ''}`}>
        <div className="btl-brand-modal-head"><div className="btl-brand-modal-title">{title}</div><button className="btl-brand-btn" onClick={onClose} aria-label="Close"><X size={14} /></button></div>
        <div className="btl-brand-modal-body">{children}</div>
        {foot && <div className="btl-brand-modal-foot">{foot}</div>}
      </div>
    </div>
  );
}

export default function BrandsTab() {
  const canManage = BRAND_MANAGE_ROLES.has(staffRole());
  const [brands, setBrands] = useState([]);
  const [selectedId, setSelectedId] = useState(() => {
    const stored = Number(sessionStorage.getItem('btl_admin_brand_id'));
    return Number.isFinite(stored) && stored > 0 ? stored : null;
  });
  const [brand, setBrand] = useState(null);
  const [categories, setCategories] = useState([]);
  const [stores, setStores] = useState([]);
  const [imports, setImports] = useState([]);
  const [filters, setFilters] = useState({ search: '', city: '', state: '', pincode: '', status: 'active', includeInactive: true });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [brandForm, setBrandForm] = useState(blankBrand);
  const [editOpen, setEditOpen] = useState(false);
  const [storeOpen, setStoreOpen] = useState(false);
  const [storeForm, setStoreForm] = useState(blankStore);
  const [storeDetail, setStoreDetail] = useState(null);
  const [storeHistory, setStoreHistory] = useState([]);
  const [preview, setPreview] = useState(null);
  const [importFile, setImportFile] = useState(null);
  const [importAcknowledged, setImportAcknowledged] = useState(false);
  const [mapPickerOpen, setMapPickerOpen] = useState(false);
  const [trackingLink, setTrackingLink] = useState(null);
  const [trackingExpiry, setTrackingExpiry] = useState('never');
  const [trackingCustomDate, setTrackingCustomDate] = useState('');
  const [trackingBusy, setTrackingBusy] = useState(false);
  const [trackingError, setTrackingError] = useState('');

  const { toast } = useFeedback();
  const report = (message) => { setError(''); setNotice(''); if (message) toast(String(message), { tone: 'ok' }); };
  const fail = (err) => { setNotice(''); setError(''); toast(String(err?.message || 'Something went wrong'), { tone: 'danger', duration: 6000 }); };

  const loadBrands = useCallback(async () => {
    try {
      const data = await getBrands();
      setBrands(data.brands || []);
    } catch (err) { fail(err); }
  }, []);

  const loadBrand = useCallback(async (id, nextFilters = filters) => {
    try {
      const [detail, storeData, importData, tracking] = await Promise.all([
        getBrand(id),
        getBrandStores(id, nextFilters),
        getBrandStoreImports(id),
        getBrandClientTrackingLink(id).catch(() => ({ link: null })),
      ]);
      setBrand(detail.brand);
      setStores(storeData.stores || []);
      setImports(importData.imports || []);
      setTrackingLink(tracking.link || null);
      setSelectedId(Number(id));
      sessionStorage.removeItem('btl_admin_brand_id');
    } catch (err) { fail(err); }
  }, [filters]);

  useEffect(() => { loadBrands(); }, [loadBrands]);
  useEffect(() => {
    (async () => {
      try {
        const data = await getCategories('brand');
        setCategories((data.categories || []).filter((row) => row.status !== 'inactive'));
      } catch {}
    })();
  }, []);
  useEffect(() => {
    if (!selectedId) return;
    loadBrand(selectedId, filters);
  }, [selectedId, filters, loadBrand]);

  const activeStores = useMemo(() => stores.filter((row) => row.status === 'active').length, [stores]);
  const lastUpdated = brand?.last_updated_at || importDataLatest(imports) || brand?.updated_at;

  function importDataLatest(rows) {
    return rows?.length ? rows[0].uploaded_at : null;
  }

  async function saveBrand(e) {
    e.preventDefault();
    if (!brandForm.name.trim()) return fail(new Error('Brand name is required'));
    setBusy(true);
    try {
      if (editOpen && brand) await updateBrand(brand.id, brandForm);
      else await createBrand(brandForm);
      setCreateOpen(false);
      setEditOpen(false);
      setBrandForm(blankBrand);
      report('Brand saved');
      await loadBrands();
    } catch (err) { fail(err); } finally { setBusy(false); }
  }

  async function openBrand(id) {
    setError('');
    setNotice('');
    setPreview(null);
    setImportFile(null);
    await loadBrand(id, filters);
  }

  function trackingPayload() {
    if (trackingExpiry === 'custom') {
      if (!trackingCustomDate) return null;
      return { expires_at: new Date(`${trackingCustomDate}T23:59:59.000Z`).toISOString() };
    }
    if (trackingExpiry === 'never') return {};
    return { expires_in_days: Number(trackingExpiry) };
  }

  async function handleTrackingGenerate() {
    if (!brand) return;
    const payload = trackingPayload();
    if (payload === null) { fail(new Error('Choose an expiry date')); return; }
    setTrackingBusy(true);
    try {
      const res = await generateBrandClientTrackingLink(brand.id, payload);
      setTrackingLink(res.link || null);
      report('Client tracking link generated');
    } catch (err) {
      if (err?.data?.code === 'link_exists') setTrackingLink(err.data.link || trackingLink);
      fail(err);
    } finally { setTrackingBusy(false); }
  }

  async function handleTrackingRegenerate() {
    if (!brand) return;
    const payload = trackingPayload();
    if (payload === null) { fail(new Error('Choose an expiry date')); return; }
    setTrackingBusy(true);
    try {
      const res = await regenerateBrandClientTrackingLink(brand.id, payload);
      setTrackingLink(res.link || null);
      report('Client tracking link regenerated; old link revoked');
    } catch (err) { fail(err); } finally { setTrackingBusy(false); }
  }

  async function handleTrackingRevoke() {
    if (!brand) return;
    setTrackingBusy(true);
    try {
      const res = await revokeBrandClientTrackingLink(brand.id);
      setTrackingLink(res.link || null);
      report('Client tracking link revoked');
    } catch (err) { fail(err); } finally { setTrackingBusy(false); }
  }

  async function copyTrackingUrl() {
    if (!trackingLink?.url) return;
    try { await navigator.clipboard.writeText(trackingLink.url); report('Client link copied'); }
    catch { fail(new Error('Unable to copy automatically. Select the link and copy it.')); }
  }

  async function saveStore(e) {
    e.preventDefault();
    if (!brand) return;
    const payload = { ...storeForm, latitude: toCoord(storeForm.latitude), longitude: toCoord(storeForm.longitude) };
    setBusy(true);
    try {
      if (storeDetail) await updateBrandStore(brand.id, storeDetail.id, payload);
      else await createBrandStore(brand.id, payload);
      setStoreOpen(false);
      setStoreDetail(null);
      setStoreForm(blankStore);
      setMapPickerOpen(false);
      report('Store saved');
      await loadBrand(brand.id, filters);
    } catch (err) { fail(err); } finally { setBusy(false); }
  }

  async function openStore(store) {
    if (!brand) return;
    try {
      const [detail, history] = await Promise.all([getBrandStore(brand.id, store.id), getBrandStoreHistory(brand.id, store.id)]);
      setStoreDetail(detail.store);
      setStoreForm(detail.store);
      setStoreHistory(history.history || []);
      setMapPickerOpen(false);
    } catch (err) { fail(err); }
  }

  async function changeStoreStatus(store, status) {
    if (!brand) return;
    setBusy(true);
    try {
      await setBrandStoreStatus(brand.id, store.id, status);
      report(`Store marked ${status.replace(/_/g, ' ')}`);
      await loadBrand(brand.id, filters);
      if (storeDetail?.id === store.id) {
        const detail = await getBrandStore(brand.id, store.id);
        setStoreDetail(detail.store);
      }
    } catch (err) { fail(err); } finally { setBusy(false); }
  }

  async function backfillLocations() {
    if (!brand) return;
    setBusy(true);
    try {
      const data = await backfillBrandStoreLocations(brand.id);
      report(`Locations resolved: ${data.backfill.resolved_count}; still needs review: ${data.backfill.failed_count}`);
      await loadBrand(brand.id, filters);
    } catch (err) { fail(err); } finally { setBusy(false); }
  }

  async function resolveStoreLocation() {
    if (!brand || !storeDetail) return;
    setBusy(true);
    try {
      const data = await resolveBrandStoreLocation(brand.id, storeDetail.id);
      setStoreDetail(data.store);
      setStoreForm(data.store);
      report('Store location resolved');
      await loadBrand(brand.id, filters);
    } catch (err) { fail(err); } finally { setBusy(false); }
  }

  async function resolvePreviewLocations() {
    if (!brand || !importFile) return;
    setBusy(true);
    try {
      const data = await resolveBrandStoreImport(brand.id, importFile);
      setPreview(data.preview);
      setImportAcknowledged(false);
      report(`Resolved locations: ${data.preview.summary.needs_review_rows} still need verification`);
    } catch (err) { fail(err); } finally { setBusy(false); }
  }

  async function handlePreview(file) {
    if (!brand || !file) return;
    setBusy(true);
    try {
      const data = await previewBrandStoreImport(brand.id, file);
      setImportFile(file);
      setPreview(data.preview);
      setImportAcknowledged(false);
      report('Import preview ready');
    } catch (err) {
      fail(err?.data?.preview ? new Error(err.data.error || 'Import validation failed') : err);
      if (err?.data?.preview) setPreview(err.data.preview);
    } finally { setBusy(false); }
  }

  async function handleImport() {
    if (!brand || !importFile || !preview) return;
    const hasErrors = (preview.issues || []).some((issue) => issue.severity === 'error');
    if (hasErrors) return fail(new Error('Fix validation issues before importing'));
    setBusy(true);
    try {
      const data = await importBrandStores(brand.id, importFile, summary.needs_review_rows > 0);
      setPreview(null);
      setImportFile(null);
      setImportAcknowledged(false);
      report(`Import complete: ${data.import.created_count} new, ${data.import.updated_count} updated, ${data.import.deactivated_count} deactivated${data.import.needs_review_rows ? `, ${data.import.needs_review_rows} need location verification` : ''}`);
      await loadBrand(brand.id, filters);
      await loadBrands();
    } catch (err) { fail(err); } finally { setBusy(false); }
  }

  const summary = preview?.summary || {};
  const trackingActive = trackingLink?.status === 'active';
  const trackingStatusLabel = trackingActive ? 'Active' : trackingLink?.status === 'expired' ? 'Expired' : trackingLink?.status === 'revoked' ? 'Revoked' : 'Not generated';
  const needsReviewRows = summary.needs_review_rows || 0;
  const hasImportErrors = (preview?.issues || []).some((issue) => issue.severity === 'error');
  const needsLocationCount = stores.filter((store) => locationMeta(store).coords === null || store.location_status === 'needs_review').length;

  return (
    <div className="btl-brand-root">
      <style>{styles}</style>

      {!brand ? (
        <div className="btl-brand-panel">
          <div className="btl-brand-panel-head">
            <div>
              <div className="btl-brand-panel-title">All Brands</div>
              <div className="btl-brand-panel-sub">{brands.length} brand{brands.length !== 1 ? 's' : ''} total</div>
            </div>
            <div className="btl-brand-actions">
              <button className="btl-brand-btn btl-brand-btn-primary" onClick={() => { setBrandForm(blankBrand); setCreateOpen(true); setEditOpen(false); }} disabled={!canManage}><Plus size={14} /> Create Brand</button>
            </div>
          </div>
          {brands.length === 0 ? (
            <div className="btl-brand-empty"><div className="btl-brand-empty-icon"><Building2 size={24} /></div><div className="btl-brand-empty-title">No brands yet</div><div className="btl-brand-empty-hint">Create your first brand to set up its store master, imports, and client tracking.</div></div>
          ) : (
            <div className="btl-brand-grid">
              {brands.map((row) => (
                <div className="btl-brand-card" key={row.id} onClick={() => openBrand(row.id)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') openBrand(row.id); }}>
                  <div className="btl-brand-card-icon"><Store size={20} /></div>
                  <div className="btl-brand-card-body">
                    <div className="btl-brand-card-name">{row.name}</div>
                    <div className="btl-brand-card-meta"><span>{row.code || 'No code'}</span><span style={{ color: '#D4D4D4' }}>•</span><span>{row.category || 'Uncategorized'}</span></div>
                    <div className="btl-brand-card-stats">
                      <span className="btl-brand-stat-chip">{row.active_store_count || 0} active stores</span>
                      <span className="btl-brand-stat-chip">{row.total_store_count || 0} total</span>
                    </div>
                  </div>
                  <ChevronRight size={16} className="btl-brand-card-arrow" />
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="btl-brand-panel">
            <div className="btl-brand-panel-head">
              <div className="btl-brand-detail-head">
                <button className="btl-brand-btn btl-brand-back" onClick={() => { setBrand(null); setSelectedId(null); setTrackingLink(null); setTrackingError(''); }}><ChevronRight size={14} style={{ transform: 'rotate(180deg)' }} /> All Brands</button>
                <div className="btl-brand-brandmark"><Store size={20} /></div>
                <div style={{ minWidth: 0 }}>
                  <div className="btl-brand-panel-title" style={{ fontSize: 20, letterSpacing: '-0.02em' }}>{brand.name}</div>
                  <div className="btl-brand-panel-sub" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span>{brand.code || 'No code'}</span><span style={{ color: '#D4D4D4' }}>•</span><span>{brand.category || 'Uncategorized'}</span><Pill status={brand.status} />
                  </div>
                </div>
              </div>
              <div className="btl-brand-actions">
                <button className="btl-brand-btn" disabled={!canManage} onClick={() => { setBrandForm(brand); setEditOpen(true); setCreateOpen(false); }}>Edit Brand</button>
              </div>
            </div>
            <div className="btl-brand-kpis">
              <div className="btl-brand-kpi"><div className="btl-brand-kpi-label">Active Stores</div><div className="btl-brand-kpi-value">{activeStores}</div></div>
              <div className="btl-brand-kpi"><div className="btl-brand-kpi-label">Total Stores</div><div className="btl-brand-kpi-value">{brand.total_store_count ?? stores.length}</div></div>
              <div className="btl-brand-kpi"><div className="btl-brand-kpi-label">Needs Verification</div><div className="btl-brand-kpi-value" style={{ color: needsLocationCount ? TONES.warn.fg : TONES.ok.fg }}>{needsLocationCount}</div></div>
              <div className="btl-brand-kpi"><div className="btl-brand-kpi-label">Last Import</div><div className="btl-brand-kpi-value" style={{ fontSize: 14, fontWeight: 700, letterSpacing: '-0.01em', marginTop: 12 }}>{imports.length ? fmtDate(imports[0].uploaded_at) : '—'}</div></div>
            </div>
          </div>

          <div className="btl-brand-panel">
            <div className="btl-brand-panel-head">
              <div className="btl-brand-panel-title">Client Tracking Link</div>
              <div className="btl-brand-sub">{trackingStatusLabel} · Read-only view of all projects for this brand</div>
            </div>
            <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {trackingError && <div className="btl-brand-error"><AlertCircle size={14} /> {trackingError}<button className="btl-brand-btn" style={{ marginLeft: 'auto', border: 'none' }} onClick={() => setTrackingError('')}><X size={12} /></button></div>}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="btl-brand-pill" style={{ background: trackingActive ? TONES.ok.bg : TONES.muted.bg, color: trackingActive ? TONES.ok.fg : TONES.muted.fg, borderColor: trackingActive ? TONES.ok.border : TONES.muted.border }}>● {trackingStatusLabel}</span>
                <span className="btl-brand-sub">Only people with this link can open the client page.</span>
              </div>
              {trackingLink?.url && (
                <>
                  <input className="btl-brand-input" value={trackingLink.url} readOnly onFocus={(e) => e.target.select()} />
                  <div className="btl-brand-actions">
                    <button className="btl-brand-btn" onClick={copyTrackingUrl} disabled={trackingBusy}><Copy size={13} /> Copy Link</button>
                    <button className="btl-brand-btn" onClick={() => window.open(trackingLink.url, '_blank', 'noopener,noreferrer')}><ExternalLink size={13} /> Open</button>
                    <button className="btl-brand-btn" onClick={handleTrackingRevoke} disabled={trackingBusy || !trackingActive}><ShieldOff size={13} /> Revoke Link</button>
                    <button className="btl-brand-btn btl-brand-btn-primary" onClick={handleTrackingRegenerate} disabled={trackingBusy}><RotateCcw size={13} /> Regenerate Link</button>
                  </div>
                  {trackingActive && (
                    <div className="btl-brand-sub">
                      {trackingLink.expires_at ? `Expires ${new Date(trackingLink.expires_at).toLocaleString()}` : 'No expiry set'} · Opened {Number(trackingLink.access_count) || 0} time(s)
                      {trackingLink.last_accessed_at ? ` · Last opened ${new Date(trackingLink.last_accessed_at).toLocaleString()}` : ''}
                    </div>
                  )}
                </>
              )}
              {(!trackingLink || !trackingActive) && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="btl-brand-sub">Anyone with the link can open the read-only page. Regenerating revokes the old link immediately.</div>
                  <div className="btl-brand-formgrid">
                    <label className="btl-brand-field">Expiry
                      <select className="btl-brand-select" value={trackingExpiry} onChange={(e) => setTrackingExpiry(e.target.value)}>
                        <option value="never">Never</option>
                        <option value="7">7 days</option>
                        <option value="30">30 days</option>
                        <option value="custom">Custom date</option>
                      </select>
                    </label>
                    {trackingExpiry === 'custom' && (
                      <label className="btl-brand-field">Expiry date
                        <input className="btl-brand-input" type="date" value={trackingCustomDate} onChange={(e) => setTrackingCustomDate(e.target.value)} />
                      </label>
                    )}
                  </div>
                  <button className="btl-brand-btn btl-brand-btn-primary" onClick={handleTrackingGenerate} disabled={trackingBusy} style={{ alignSelf: 'flex-start' }}>
                    {trackingBusy ? 'Working…' : trackingLink ? 'Generate a new link' : 'Generate client link'}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="btl-brand-panel">
            <div className="btl-brand-panel-head">
              <div className="btl-brand-panel-title">Store Locations</div>
              <div className="btl-brand-actions">
                <button className="btl-brand-btn" onClick={() => downloadBrandStoreTemplate(brand.id).catch(fail)}><Download size={14} /> Download Template</button>
                <label className="btl-brand-btn" style={{ position: 'relative', overflow: 'hidden' }} disabled={!canManage || busy}><Upload size={14} /> Upload Excel<input type="file" accept=".xlsx,.xls,.csv" style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) handlePreview(file); }} /></label>
                <button className="btl-brand-btn" disabled={!canManage || busy} onClick={backfillLocations}><Crosshair size={14} /> Resolve Missing Locations</button>
                <button className="btl-brand-btn btl-brand-btn-primary" disabled={!canManage} onClick={() => { setStoreDetail(null); setStoreForm(blankStore); setStoreOpen(true); }}><Plus size={14} /> Add Store</button>
              </div>
            </div>
            <div className="btl-brand-filters">
              <div style={{ flex: '1 1 180px', minWidth: 150 }}><input className="btl-brand-input" placeholder="Search stores..." value={filters.search} onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))} /></div>
              <div style={{ width: 140 }}><input className="btl-brand-input" placeholder="City" value={filters.city} onChange={(e) => setFilters((prev) => ({ ...prev, city: e.target.value }))} /></div>
              <div style={{ width: 120 }}><input className="btl-brand-input" placeholder="PIN code" value={filters.pincode} onChange={(e) => setFilters((prev) => ({ ...prev, pincode: e.target.value }))} /></div>
              <div style={{ width: 140 }}>
                <select className="btl-brand-select" value={filters.status || ''} onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value || undefined }))}>
                  <option value="">All statuses</option>{STORE_STATUSES.map((status) => <option key={status} value={status}>{status.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
            </div>
            <div className="btl-brand-table-wrap">
              <table className="btl-brand-table">
                <thead><tr><th>Store Code</th><th>Store Name</th><th>City</th><th>Pincode</th><th>Status</th><th>Location</th><th>Last Updated</th><th /></tr></thead>
              <tbody>
                {stores.length === 0 ? <tr><td colSpan={8}><div className="btl-brand-empty"><MapPin size={20} color={c.faint} /><div className="btl-brand-empty-title">No stores found</div><div className="btl-brand-empty-hint">Upload the brand's store master Excel or add a store manually.</div></div></td></tr> : stores.map((store) => (
                  <tr key={store.id}>
                    <td data-label="Code"><strong>{store.store_code}</strong></td>
                    <td data-label="Store">{store.store_name}</td>
                    <td data-label="City">{store.city || '—'}</td>
                    <td data-label="Pincode">{store.pincode || '—'}</td>
                    <td data-label="Status"><Pill status={store.status} /></td>
                    <td data-label="Location"><LocationCell store={store} /></td>
                    <td data-label="Updated">{fmtDate(store.updated_at)}</td>
                    <td data-label="Actions"><button className="btl-brand-btn" onClick={() => openStore(store)}>View Store</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {preview && (
            <div className="btl-brand-panel">
              <div className="btl-brand-panel-head"><div className="btl-brand-panel-title">Import Preview</div><div className="btl-brand-sub">{preview.filename || 'Excel import'}</div></div>
              <div className="btl-brand-kpis">
                <div className="btl-brand-kpi"><div className="btl-brand-kpi-label">Rows Found</div><div className="btl-brand-kpi-value">{summary.total_rows || 0}</div></div>
                <div className="btl-brand-kpi"><div className="btl-brand-kpi-label">Coordinates Ready</div><div className="btl-brand-kpi-value" style={{ color: TONES.ok.fg }}>{summary.ready_rows || 0}</div></div>
                <div className="btl-brand-kpi"><div className="btl-brand-kpi-label">Needs Verification</div><div className="btl-brand-kpi-value" style={{ color: needsReviewRows ? TONES.warn.fg : TONES.ok.fg }}>{needsReviewRows}</div></div>
                <div className="btl-brand-kpi"><div className="btl-brand-kpi-label">New / Updated / Deactivated</div><div className="btl-brand-kpi-value" style={{ fontSize: 12 }}>{summary.created_count || 0} / {summary.updated_count || 0} / {summary.deactivated_count || 0}</div></div>
              </div>
              <div className="btl-brand-note" style={{ margin: '0 12px 10px' }}>Latitude and longitude are stored as operational location data. Rows without usable coordinates are marked <strong>Needs verification</strong> and are blocked from route optimization.</div>
              {(preview.rows || []).length > 0 && (
                <table className="btl-brand-table">
                  <thead><tr><th>Row</th><th>Store Code</th><th>Coordinates</th><th>Location</th><th>Source</th></tr></thead>
                  <tbody>{preview.rows.map((row, index) => {
                    const coords = storeCoords(row);
                    return <tr key={`${row.store_code}-${index}`}><td>{row.row || index + 2}</td><td>{row.store_code || '—'}</td><td>{coords ? `${coords[0].toFixed(5)}, ${coords[1].toFixed(5)}` : '—'}</td><td><LocationCell store={row} /></td><td>{row.coordinate_source || '—'}</td></tr>;
                  })}</tbody>
                </table>
              )}
              {(preview.issues || []).length > 0 && (
                <table className="btl-brand-table">
                  <thead><tr><th>Row</th><th>Store Code</th><th>Field</th><th>Problem</th><th>Suggested Fix</th><th>Type</th></tr></thead>
                  <tbody>{preview.issues.map((issue, index) => <tr key={`${issue.row}-${issue.field}-${index}`}><td>{issue.row}</td><td>{issue.store_code || '—'}</td><td>{issue.field}</td><td>{issue.problem || issue.message}</td><td>{issue.suggested_fix || '—'}</td><td><Pill status={issue.severity === 'error' ? 'inactive' : 'active'} /></td></tr>)}</tbody>
                </table>
              )}
              {needsReviewRows > 0 && (
                <label className="btl-brand-check" style={{ margin: '10px 12px' }}>
                  <input type="checkbox" checked={importAcknowledged} onChange={(e) => setImportAcknowledged(e.target.checked)} />
                  <span>I understand {needsReviewRows} row{needsReviewRows > 1 ? 's' : ''} will be saved with <strong>Location needs verification</strong> and cannot be optimized until coordinates are resolved.</span>
                </label>
              )}
              <div className="btl-brand-modal-foot">
                <button className="btl-brand-btn" onClick={() => { setPreview(null); setImportFile(null); setImportAcknowledged(false); }}>Cancel</button>
                <button className="btl-brand-btn" disabled={busy || !importFile || hasImportErrors} onClick={resolvePreviewLocations}><Crosshair size={14} /> Resolve Locations</button>
                <button className="btl-brand-btn btl-brand-btn-primary" disabled={busy || !importFile || hasImportErrors || (needsReviewRows > 0 && !importAcknowledged)} onClick={handleImport}>Import{needsReviewRows ? ` (${needsReviewRows} need review)` : ''}</button>
              </div>
            </div>
          )}

          <div className="btl-brand-panel">
            <div className="btl-brand-panel-head"><div><div className="btl-brand-panel-title">Import History</div><div className="btl-brand-panel-sub">Recent store master uploads and results.</div></div><div className="btl-brand-stat-chip">{imports.length} imports</div></div>
            <div className="btl-brand-table-wrap">
              <table className="btl-brand-table">
                <thead><tr><th>Time</th><th>File</th><th>Status</th><th>Rows</th><th>New</th><th>Updated</th><th>Deactivated</th><th>Invalid</th></tr></thead>
                <tbody>
                  {imports.length === 0 ? <tr><td colSpan={8}><div className="btl-brand-empty"><div className="btl-brand-empty-icon"><FileSpreadsheet size={22} /></div><div className="btl-brand-empty-title">No imports yet</div><div className="btl-brand-empty-hint">Upload a store master Excel file to see import history here.</div></div></td></tr> : imports.map((row) => (
                    <tr key={row.id}>
                      <td data-label="Time">{fmtDate(row.uploaded_at)}</td><td data-label="File" style={{ fontWeight: 500, color: c.text }}>{row.filename}</td><td data-label="Status"><Pill status={row.status === 'completed' ? 'active' : 'inactive'} /></td>
                      <td data-label="Rows">{row.total_rows}</td><td data-label="New">{row.created_count}</td><td data-label="Updated">{row.updated_count}</td><td data-label="Deactivated">{row.deactivated_count}</td><td data-label="Invalid">{row.invalid_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          </div>
        </>
      )}

      {(createOpen || editOpen) && (
        <Modal title={editOpen ? 'Edit Brand' : 'Create Brand'} onClose={() => { setCreateOpen(false); setEditOpen(false); }} foot={<><button className="btl-brand-btn" onClick={() => { setCreateOpen(false); setEditOpen(false); }}>Cancel</button><button className="btl-brand-btn btl-brand-btn-primary" disabled={busy} onClick={saveBrand}>Save Brand</button></>}>
          <form onSubmit={saveBrand} className="btl-brand-formgrid">
            <label className="btl-brand-field">Brand Name<input className="btl-brand-input" value={brandForm.name || ''} onChange={(e) => setBrandForm((prev) => ({ ...prev, name: e.target.value }))} /></label>
            <label className="btl-brand-field">Category
              <select className="btl-brand-select" value={brandForm.category || ''} onChange={(e) => setBrandForm((prev) => ({ ...prev, category: e.target.value }))}>
                <option value="">— No category —</option>
                {categories.map((row) => <option key={row.id} value={row.name}>{row.name}</option>)}
              </select>
            </label>
            <label className="btl-brand-field">Status<select className="btl-brand-select" value={brandForm.status || 'active'} onChange={(e) => setBrandForm((prev) => ({ ...prev, status: e.target.value }))}>{BRAND_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}</select></label>
            <label className="btl-brand-field">Contact Name<input className="btl-brand-input" value={brandForm.contact_name || ''} onChange={(e) => setBrandForm((prev) => ({ ...prev, contact_name: e.target.value }))} /></label>
            <label className="btl-brand-field">Contact Phone<input className="btl-brand-input" value={brandForm.contact_phone || ''} onChange={(e) => setBrandForm((prev) => ({ ...prev, contact_phone: e.target.value }))} /></label>
            <label className="btl-brand-field">Contact Email<input className="btl-brand-input" value={brandForm.contact_email || ''} onChange={(e) => setBrandForm((prev) => ({ ...prev, contact_email: e.target.value }))} /></label>
            <label className="btl-brand-field" style={{ gridColumn: '1/-1' }}>Description<textarea className="btl-brand-textarea" value={brandForm.description || ''} onChange={(e) => setBrandForm((prev) => ({ ...prev, description: e.target.value }))} /></label>
          </form>
        </Modal>
      )}

      {storeOpen && (
        <Modal title={storeDetail ? `Store ${storeDetail.store_code}` : 'Add Store'} onClose={() => { setStoreOpen(false); setStoreDetail(null); setMapPickerOpen(false); }} wide foot={<><button className="btl-brand-btn" onClick={() => { setStoreOpen(false); setStoreDetail(null); setMapPickerOpen(false); }}>Close</button>{storeDetail && <button className="btl-brand-btn" disabled={busy || !canManage} onClick={resolveStoreLocation}><Crosshair size={14} /> Resolve Location</button>}<button className="btl-brand-btn btl-brand-btn-primary" disabled={busy || !canManage} onClick={saveStore}>Save Store</button></>}>
          <div className="btl-brand-formgrid">
            <label className="btl-brand-field">Store Code<input className="btl-brand-input" value={storeForm.store_code || ''} onChange={(e) => setStoreForm((prev) => ({ ...prev, store_code: e.target.value.toUpperCase() }))} /></label>
            <label className="btl-brand-field">Store Name<input className="btl-brand-input" value={storeForm.store_name || ''} onChange={(e) => setStoreForm((prev) => ({ ...prev, store_name: e.target.value }))} /></label>
            <label className="btl-brand-field" style={{ gridColumn: '1/-1' }}>Address<input className="btl-brand-input" value={storeForm.address || ''} onChange={(e) => setStoreForm((prev) => ({ ...prev, address: e.target.value }))} /></label>
            <label className="btl-brand-field">City<input className="btl-brand-input" value={storeForm.city || ''} onChange={(e) => setStoreForm((prev) => ({ ...prev, city: e.target.value }))} /></label>
            <label className="btl-brand-field">State<input className="btl-brand-input" value={storeForm.state || ''} onChange={(e) => setStoreForm((prev) => ({ ...prev, state: e.target.value }))} /></label>
            <label className="btl-brand-field">Pincode<input className="btl-brand-input" value={storeForm.pincode || ''} onChange={(e) => setStoreForm((prev) => ({ ...prev, pincode: e.target.value }))} /></label>
            <label className="btl-brand-field">Status<select className="btl-brand-select" value={storeForm.status || 'active'} onChange={(e) => setStoreForm((prev) => ({ ...prev, status: e.target.value }))}>{STORE_STATUSES.map((status) => <option key={status} value={status}>{status.replace(/_/g, ' ')}</option>)}</select></label>
            <label className="btl-brand-field" style={{ gridColumn: '1/-1' }}>Google Maps Link<input className="btl-brand-input" value={storeForm.google_maps_url || ''} onChange={(e) => setStoreForm((prev) => ({ ...prev, google_maps_url: e.target.value }))} /></label>
            <label className="btl-brand-field">Latitude<input className="btl-brand-input" value={storeForm.latitude || ''} onChange={(e) => setStoreForm((prev) => ({ ...prev, latitude: e.target.value }))} /></label>
            <label className="btl-brand-field">Longitude<input className="btl-brand-input" value={storeForm.longitude || ''} onChange={(e) => setStoreForm((prev) => ({ ...prev, longitude: e.target.value }))} /></label>
            <label className="btl-brand-field">Contact Name<input className="btl-brand-input" value={storeForm.contact_name || ''} onChange={(e) => setStoreForm((prev) => ({ ...prev, contact_name: e.target.value }))} /></label>
            <label className="btl-brand-field">Contact Phone<input className="btl-brand-input" value={storeForm.contact_phone || ''} onChange={(e) => setStoreForm((prev) => ({ ...prev, contact_phone: e.target.value }))} /></label>
            <label className="btl-brand-field">Email<input className="btl-brand-input" value={storeForm.email || ''} onChange={(e) => setStoreForm((prev) => ({ ...prev, email: e.target.value }))} /></label>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            <LocationCell store={storeForm} />
            <button className="btl-brand-btn" disabled={!canManage || busy} onClick={() => setMapPickerOpen((open) => !open)}><MapPin size={14} /> {mapPickerOpen ? 'Hide Map' : 'Pick on Map'}</button>
            {storeForm.geocoding_provider && <span className="btl-brand-coords">Source: {String(storeForm.geocoding_provider).replace(/_/g, ' ')}</span>}
          </div>
          {mapPickerOpen && (
            <div style={{ marginTop: 10 }}>
              <StoreMapPicker latitude={storeForm.latitude} longitude={storeForm.longitude} onChange={(latitude, longitude) => setStoreForm((prev) => ({ ...prev, latitude, longitude }))} />
              <div className="btl-brand-coords" style={{ marginTop: 5 }}>Click the map to place the store marker, then save to mark this location verified.</div>
            </div>
          )}
          {storeDetail && (
            <>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                <button className="btl-brand-btn" disabled={!canManage || busy} onClick={() => changeStoreStatus(storeDetail, 'active')}>Activate</button>
                <button className="btl-brand-btn" disabled={!canManage || busy} onClick={() => changeStoreStatus(storeDetail, 'temporarily_closed')}>Temporarily Close</button>
                <button className="btl-brand-btn" disabled={!canManage || busy} onClick={() => changeStoreStatus(storeDetail, 'inactive')}>Deactivate</button>
              </div>
              <div className="btl-brand-panel-title" style={{ marginTop: 14 }}>Store Change History</div>
              <table className="btl-brand-table">
                <thead><tr><th>When</th><th>Action</th><th>By</th></tr></thead>
                <tbody>{storeHistory.map((row) => <tr key={row.id}><td>{fmtDate(row.created_at)}</td><td>{row.action.replace(/_/g, ' ')}</td><td>{row.actor_name || '—'}</td></tr>)}</tbody>
              </table>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
