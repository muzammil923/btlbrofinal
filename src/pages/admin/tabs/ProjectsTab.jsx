import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  FolderKanban, Plus, Trash2, X, Upload, FileText, Image as ImageIcon,
  IndianRupee, Truck, ChevronRight, CheckCircle2,
  Clock, Printer, Package, Check, AlertCircle, ListChecks, FileSignature,
  Receipt, Activity, Users, ArrowUp, ArrowDown, DollarSign, Pencil,
  Building2, Calendar, User, FileText as FileIcon, History, PlusCircle, Edit3, Zap,
  Home, CreditCard, Route as RouteIcon, Link2, Copy, ExternalLink,
  RotateCcw, ShieldOff, CalendarClock, ArrowRight,
} from 'lucide-react';
import { useGlobalSearch } from '../useGlobalSearch.js';
import { useFeedback } from '../components/Feedback.jsx';
import {
  getProjects, getProject, createProject, createProjectFromLead, updateProject, deleteProject,
  updateProjectStatus, updateProjectManagers,
  getProjectSteps, createProjectStep, updateProjectStep, deleteProjectStep, reorderProjectSteps,
  createProjectPrintable, updateProjectPrintable, deleteProjectPrintable,
  getProjectProposals, createProjectProposal, updateProposal, approveProposal, deleteProposal,
  getProjectInvoices, createProjectInvoice, updateInvoice, issueInvoice, deleteInvoice,
  getProjectActivity, addProjectActivity, getProjectFinancials,
  getProjectDeliveryProgress,
  getBrands, getBrandStores, getCategories, getVendors,
  getPurchaseOrders, getTeam, getProjectTeam, saveProjectTeam, getStaff,
  getClientTrackingLink, generateClientTrackingLink, regenerateClientTrackingLink, revokeClientTrackingLink,
  uploadImage,
} from '../api.js';
import ProjectPaymentBreakdown from './payments/ProjectPaymentBreakdown.jsx';
import PaymentModal from './payments/PaymentModal.jsx';
import DeliveriesTab from './DeliveriesTab.jsx';

const inr = (n) => `₹${(Number(n) || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const fmtDT = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};
const fmtDateTime = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};
const initials = (name) => String(name || '?').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

const STATUSES = ['draft', 'proposal', 'pending_approval', 'approved', 'active', 'in_progress', 'closure', 'completed', 'invoiced', 'paid', 'cancelled'];
const STATUS_LABEL = { draft: 'Draft', proposal: 'Proposal', pending_approval: 'Pending approval', approved: 'Approved', active: 'Active', in_progress: 'In progress', closure: 'Closure', completed: 'Completed', invoiced: 'Invoiced', paid: 'Paid', cancelled: 'Cancelled' };
const PAY_STATUSES = ['unpaid', 'partial', 'paid'];
const DELIV_STATUSES = ['unpaid', 'paid'];
const STEP_STATUSES = ['pending', 'in_progress', 'completed', 'blocked', 'skipped'];
const PRINTABLE_CATEGORIES = [
  { value: 'regular', label: 'Regular' },
  { value: 'regular_plus', label: 'Regular+' },
  { value: 'premium', label: 'Premium' },
  { value: 'premium_plus', label: 'Premium+' },
];
const PRINTABLE_CATEGORY_LABEL = Object.fromEntries(PRINTABLE_CATEGORIES.map((row) => [row.value, row.label]));
const PRINTABLE_STATUSES = [
  { value: 'uploaded', label: 'Uploaded' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'in_production', label: 'In Production' },
  { value: 'ready', label: 'Ready' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];
const PRINTABLE_STATUS_LABEL = Object.fromEntries(PRINTABLE_STATUSES.map((row) => [row.value, row.label]));
const PRINTABLE_MAX_BYTES = 15 * 1024 * 1024;
const printableStatusMeta = (status) => {
  if (status === 'delivered') return { bg: '#ECFDF5', fg: '#059669' };
  if (status === 'ready') return { bg: '#EFF6FF', fg: '#2563EB' };
  if (status === 'in_production') return { bg: '#FEF3C7', fg: '#B45309' };
  if (status === 'cancelled') return { bg: '#FEF2F2', fg: '#DC2626' };
  if (status === 'assigned') return { bg: '#FFF7ED', fg: '#D95C0B' };
  return { bg: '#F7F7F8', fg: '#858585' };
};
const printableVendorLabel = (vendor) => vendor?.business_name || vendor?.name || '—';
const isPdfFile = (file) => !!file && (file.type === 'application/pdf' || /\.pdf$/i.test(file.name || ''));
const pdfValidationError = (file) => {
  if (!file) return 'Choose a PDF file to upload.';
  if (!isPdfFile(file)) return 'Only PDF files are allowed.';
  if (file.size > PRINTABLE_MAX_BYTES) return 'PDF must be 15 MB or smaller.';
  return '';
};

const blank = { brand_id: '', brand: '', category_id: '', category: '', name: '', description: '', status: 'draft', notes: '', city: '', other_cities: '', start_date: '', expected_end_date: '', actual_end_date: '' };
const TEAM_MANAGER_ROLES = new Set(['manager', 'bdm', 'ops_manager', 'super_admin']);

const statusMeta = (status) => {
  if (['completed', 'paid'].includes(status)) return { bg: '#ECFDF5', fg: '#059669' };
  if (['invoiced', 'approved', 'active', 'ready'].includes(status)) return { bg: '#EFF6FF', fg: '#2563EB' };
  if (['printing', 'in_progress'].includes(status)) return { bg: '#FEF3C7', fg: '#B45309' };
  if (['proposal', 'pending_approval', 'closure'].includes(status)) return { bg: '#FFF7ED', fg: '#D95C0B' };
  if (status === 'cancelled') return { bg: '#FEF2F2', fg: '#DC2626' };
  return { bg: '#F3F4F6', fg: '#5A5A5A' };
};

const stepMeta = (status) => {
  if (status === 'completed') return { bg: '#ECFDF5', fg: '#059669', icon: '✓' };
  if (status === 'in_progress') return { bg: '#FEF3C7', fg: '#B45309', icon: '●' };
  if (status === 'blocked') return { bg: '#FEF2F2', fg: '#DC2626', icon: '!' };
  if (status === 'skipped') return { bg: '#F3F4F6', fg: '#858585', icon: '—' };
  return { bg: '#F3F4F6', fg: '#858585', icon: '○' };
};

const payMeta = (status) => {
  if (status === 'paid') return { bg: '#ECFDF5', fg: '#059669' };
  if (status === 'partial') return { bg: '#FEF3C7', fg: '#B45309' };
  return { bg: '#FEF2F2', fg: '#DC2626' };
};

const PROJ_CSS = `
.btl-proj-layout { display:grid; grid-template-columns: minmax(340px, 31%) minmax(0, 1fr); gap:16px; align-items:start; }
.btl-proj-list { display:flex; flex-direction:column; gap:8px; max-height:calc(100vh - 330px); overflow:auto; padding-right:2px; }
.btl-proj-list::-webkit-scrollbar { width:6px; }
.btl-proj-list::-webkit-scrollbar-thumb { background:#EAEAEA; border-radius:999px; }
.btl-proj-navbar { display:flex; align-items:center; justify-content:center; gap:8px; background:#F6F4EF; border:1px solid #E7E2D8; border-radius:999px; padding:5px 6px; margin:0 auto; width:fit-content; max-width:100%; }
.btl-proj-nav-proj { display:inline-flex; align-items:center; gap:8px; height:36px; padding:0 14px; border-radius:999px; border:1px solid #E7E2D8; background:#fff; color:#171717; font-weight:600; font-size:13px; cursor:pointer; white-space:nowrap; box-shadow:0 1px 2px rgba(23,23,23,.04); font-family:inherit; transition:border-color .14s, box-shadow .14s; }
.btl-proj-nav-proj:hover { border-color:#D9D2C6; box-shadow:0 2px 6px rgba(23,23,23,.06); }
.btl-proj-nav-count { font-size:10.5px; font-weight:600; color:#6B6B6B; background:#F1EEE8; padding:1px 7px; border-radius:999px; }
.btl-proj-nav-divider { width:1px; height:22px; background:#E1DCD2; flex-shrink:0; }
.btl-proj-tabbar { display:flex; gap:4px; border-bottom:none; overflow-x:auto; margin-top:0; flex:1; min-width:0; }
.btl-proj-tabbar::-webkit-scrollbar { display:none; }
.btl-proj-tab { display:inline-flex; align-items:center; gap:7px; padding:9px 14px; border:none; background:transparent; color:#6B6B6B; font-size:13px; font-weight:500; cursor:pointer; border-radius:999px; white-space:nowrap; font-family:inherit; transition:background .14s, color .14s; }
.btl-proj-tab:hover:not(:disabled) { background:#EAE6DE; color:#171717; }
.btl-proj-tab:disabled { opacity:.45; cursor:not-allowed; }
.btl-proj-tab.active { background:#FF7518; color:#fff; font-weight:600; box-shadow:0 2px 8px rgba(255,117,24,.28); }
.btl-proj-overview-top { display:grid; grid-template-columns:minmax(0, 1.65fr) minmax(280px, .95fr); gap:14px; align-items:start; }
.btl-proj-overview-two { display:grid; grid-template-columns:minmax(0, 1.65fr) minmax(280px, .95fr); gap:14px; align-items:start; }
.btl-proj-left-col, .btl-proj-right-col { display:flex; flex-direction:column; gap:14px; min-width:0; }
.btl-proj-kpi { display:grid; grid-template-columns:repeat(3, 1fr); border:1px solid #EAEAEA; border-radius:10px; overflow:hidden; background:#FFFFFF; }
.btl-proj-kpi > div + div { border-left:1px solid #EAEAEA; }
.btl-ov-kpis { display:grid; grid-template-columns:repeat(3, minmax(0,1fr)); gap:16px; }
.btl-ov-kpi { display:flex; align-items:center; gap:14px; background:#fff; border:1px solid #E7E2D8; border-radius:12px; padding:18px 20px; box-shadow:0 1px 2px rgba(22,22,22,.02); min-width:0; }
.btl-ov-kpi-ic { width:44px; height:44px; border-radius:12px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
.btl-ov-kpi-body { min-width:0; }
.btl-ov-kpi-label { font-size:10.5px; text-transform:uppercase; letter-spacing:.9px; color:#7A7A7A; font-weight:700; }
.btl-ov-kpi-value { font-size:24px; font-weight:750; letter-spacing:-.5px; margin-top:4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; line-height:1.1; }
.btl-ov-grid { display:grid; grid-template-columns:minmax(0, 1.45fr) minmax(0, .9fr) minmax(0, 1fr); gap:16px; align-items:stretch; }
.btl-ov-grid > .btl-ov-card { height:100%; }
.btl-ov-grid-bottom { display:grid; grid-template-columns:minmax(0, 1.45fr) minmax(0, .9fr) minmax(0, 1fr); gap:16px; align-items:stretch; margin-top:16px; }
.btl-ov-grid-bottom > .btl-ov-card { height:100%; }
.btl-ov-left, .btl-ov-right { display:flex; flex-direction:column; gap:14px; min-width:0; }
.btl-ov-top { display:grid; grid-template-columns:minmax(0, 1.9fr) minmax(0, 1fr); gap:14px; align-items:stretch; }
.btl-ov-card { background:#fff; border:1px solid #E7E2D8; border-radius:12px; padding:16px 18px; display:flex; flex-direction:column; gap:12px; min-width:0; box-shadow:0 1px 2px rgba(22,22,22,.02); }
.btl-ov-cardhead { display:flex; align-items:center; justify-content:space-between; gap:8px; min-height:24px; }
.btl-ov-cardtitle { display:inline-flex; align-items:center; gap:8px; font-size:13.5px; font-weight:700; color:#161616; letter-spacing:-.1px; }
.btl-ov-cardtitle svg { color:#F2701D; }
.btl-ov-action { display:inline-flex; align-items:center; gap:5px; background:none; border:none; color:#F2701D; cursor:pointer; font-size:12.5px; font-weight:600; padding:0; font-family:inherit; }
.btl-ov-action:hover { color:#D95C0B; }
.btl-ov-details-grid { display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:0 24px; }
.btl-ov-info-row { display:flex; align-items:center; justify-content:space-between; gap:14px; padding:8px 0; border-bottom:1px solid #F1EEE8; min-width:0; }
.btl-ov-info-row:last-child { border-bottom:none; }
.btl-ov-info-label { font-size:11.5px; color:#949494; flex-shrink:0; }
.btl-ov-info-value { font-size:12.5px; color:#161616; font-weight:600; text-align:right; min-width:0; max-width:64%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.btl-ov-notes-body { font-size:13.5px; color:#4A4A4A; line-height:1.7; white-space:pre-wrap; overflow-wrap:anywhere; flex:1; min-height:120px; }
.btl-ov-timeline { display:flex; flex-direction:column; }
.btl-ov-tl-item { display:flex; gap:12px; padding-bottom:16px; position:relative; }
.btl-ov-tl-item:last-child { padding-bottom:0; }
.btl-ov-tl-item:not(:last-child)::before { content:''; position:absolute; left:5px; top:15px; bottom:0; width:2px; background:#F1EEE8; }
.btl-ov-tl-dot { width:12px; height:12px; border-radius:50%; background:#F2701D; box-shadow:0 0 0 3px #FDEBDD; flex-shrink:0; margin-top:2px; position:relative; z-index:1; }
.btl-ov-tl-body { min-width:0; }
.btl-ov-tl-date { font-size:11px; color:#949494; margin-bottom:2px; }
.btl-ov-tl-msg { font-size:13px; color:#161616; line-height:1.45; overflow-wrap:anywhere; }
.btl-ov-tl-user { font-size:11px; color:#949494; margin-top:2px; }
.btl-ov-sub { font-size:10.5px; text-transform:uppercase; letter-spacing:.9px; color:#949494; font-weight:700; }
.btl-ov-primary { display:flex; align-items:center; gap:10px; }
.btl-ov-avatar { width:38px; height:38px; border-radius:50%; background:#F2701D; color:#fff; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:13px; flex-shrink:0; }
.btl-ov-avatar-empty { width:38px; height:38px; border-radius:50%; border:1.5px dashed #D6D3D1; color:#B8B3A8; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:13px; flex-shrink:0; }
.btl-ov-name { font-size:13.5px; font-weight:600; color:#161616; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.btl-ov-role { font-size:11.5px; color:#949494; margin-top:1px; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.btl-ov-chips { display:flex; flex-wrap:wrap; gap:8px; }
.btl-ov-chip { display:inline-flex; align-items:center; gap:7px; padding:4px 10px 4px 4px; background:#FAF9F7; border:1px solid #E7E2D8; border-radius:999px; max-width:100%; min-width:0; }
.btl-ov-chip-av { width:24px; height:24px; border-radius:50%; background:#EFE9E0; color:#6B6256; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:10px; flex-shrink:0; }
.btl-ov-chip-name { font-size:12px; color:#4A4A4A; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.btl-ov-empty-text { font-size:12.5px; color:#949494; }
.btl-ov-doc-empty { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px; padding:28px 14px; color:#949494; text-align:center; border:1px dashed #DCD6CC; border-radius:10px; background:#FAFAF8; font-size:12.5px; min-height:120px; }
.btl-ov-doc-empty svg { color:#C9C2B6; }
.btl-ov-doc-row { display:flex; align-items:center; gap:10px; padding:9px 0; border-bottom:1px solid #F1EEE8; min-width:0; }
.btl-ov-doc-row:last-child { border-bottom:none; }
.btl-ov-doc-ic { width:32px; height:32px; border-radius:8px; background:#FAF9F7; border:1px solid #E7E2D8; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
.btl-ov-doc-info { flex:1; min-width:0; }
.btl-ov-doc-name { display:block; font-size:12.5px; color:#161616; font-weight:500; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; text-decoration:none; }
.btl-ov-doc-type { font-size:10.5px; color:#949494; margin-top:1px; }
.btl-ov-print-stats { display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:8px; }
.btl-ov-print-stat { border:1px solid #E7E2D8; border-radius:10px; padding:12px 8px; background:#FAF9F7; text-align:center; min-width:0; }
.btl-ov-print-count { font-size:18px; font-weight:750; color:#161616; line-height:1.1; }
.btl-ov-print-label { font-size:10px; color:#949494; margin-top:3px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.btl-ov-print-row { display:flex; align-items:center; gap:8px; padding:9px 10px; border:1px solid #E7E2D8; border-radius:9px; background:#fff; min-width:0; cursor:pointer; text-align:left; font-family:inherit; }
.btl-ov-print-row:hover { border-color:#F2701D; background:#FFF7ED; }
.btl-ov-print-name { font-size:12px; color:#161616; flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.btl-ov-qa-grid { display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:10px; }
.btl-ov-qa-btn { display:inline-flex; align-items:center; justify-content:flex-start; gap:8px; min-height:40px; padding:0 12px; border-radius:9px; border:1px solid #E7E2D8; background:#fff; color:#4A4A4A; font-weight:600; font-size:12.5px; cursor:pointer; min-width:0; overflow:hidden; white-space:nowrap; font-family:inherit; transition:border-color .14s, color .14s, background .14s, box-shadow .14s; }
.btl-ov-qa-btn:hover { border-color:#F4B27E; color:#D95C0B; background:#FFF9F4; box-shadow:0 1px 2px rgba(217,92,11,.06); }
.btl-ov-qa-btn:hover { border-color:#F2701D; color:#D95C0B; background:#FFF7ED; }
.btl-ov-qa-btn svg { flex-shrink:0; }
.btl-ov-qa-btn span { overflow:hidden; text-overflow:ellipsis; }
@media (max-width: 1280px){ .btl-ov-grid, .btl-ov-grid-bottom { grid-template-columns:minmax(0,1fr) minmax(0,1fr); } .btl-ov-grid > .btl-ov-card:last-child, .btl-ov-grid-bottom > .btl-ov-card:last-child { grid-column:1 / -1; } }
@media (max-width: 900px){ .btl-ov-grid, .btl-ov-grid-bottom { grid-template-columns:minmax(0,1fr); } .btl-ov-grid > .btl-ov-card:last-child, .btl-ov-grid-bottom > .btl-ov-card:last-child { grid-column:auto; } .btl-ov-kpis { grid-template-columns:minmax(0,1fr); } .btl-ov-details-grid { grid-template-columns:minmax(0,1fr); } }
@media (max-width: 560px){
  .btl-ov-print-stats { grid-template-columns:repeat(2, minmax(0,1fr)); }
  .btl-ov-qa-grid { grid-template-columns:repeat(2, minmax(0,1fr)); }
  .btl-ov-kpi-value { font-size:20px; }
}
.btl-proj-detail { box-shadow:0 1px 2px rgba(22,22,22,.02); }
.btl-proj-panel { box-shadow:0 1px 2px rgba(22,22,22,.02); }
@media (max-width: 1180px){ .btl-proj-layout { grid-template-columns:minmax(300px, 36%) minmax(0, 1fr); } }
@media (max-width: 1000px){ .btl-proj-layout, .btl-proj-overview-two, .btl-proj-overview-top { grid-template-columns:minmax(0,1fr); } .btl-proj-list { max-height:none; } }
@media (max-width: 700px){ .btl-proj-kpi { grid-template-columns:1fr; } .btl-proj-kpi > div + div { border-left:none; border-top:1px solid #EAEAEA; } }
.btl-proj-table-wrap { overflow-x:auto; }
@media (max-width: 900px){ .btl-proj-layout { grid-template-columns:minmax(0,1fr); } .btl-proj-list { max-height:none; } }
.btl-proj-edit-btn:hover { background:#EA6A12 !important; box-shadow:0 2px 6px rgba(255,117,24,0.32) !important; }
@media (max-width: 640px){
  .btl-proj-table, .btl-proj-table tbody, .btl-proj-table tr, .btl-proj-table td { display:block; width:100%; }
  .btl-proj-table thead { display:none; }
  .btl-proj-table tr { border:1px solid #EAEAEA; border-radius:10px; padding:10px 12px; margin-bottom:8px; background:#fff; }
  .btl-proj-table td { display:flex; justify-content:space-between; gap:12px; border:none; padding:4px 0; }
  .btl-proj-table td::before { content: attr(data-label); color:#858585; font-size:11px; text-transform:uppercase; letter-spacing:.5px; }
}
@media (max-width: 768px){ .btl-proj-stepper { display:none !important; } }
@media (max-width: 768px) {
  .btl-proj-layout, .btl-proj-overview-top, .btl-proj-overview-two, .btl-proj-overview-two > * { grid-template-columns: 1fr !important; }
  .btl-proj-left-col, .btl-proj-right-col { min-width: 0 !important; }
  .btl-proj-detail { padding: 12px !important; gap: 12px !important; border-radius: 10px !important; }
  .btl-proj-detail-header { flex-direction: column !important; align-items: stretch !important; gap: 12px !important; }
  .btl-proj-detail-header-actions { width: 100% !important; display: flex !important; flex-direction: column !important; align-items: flex-start !important; gap: 8px !important; text-align: left !important; }
  .btl-proj-edit-btn { width: 40px !important; height: 40px !important; }
  .btl-proj-header-created { justify-content: flex-start !important; }
  .btl-proj-kpi { grid-template-columns: 1fr !important; border-radius: 10px !important; }
  .btl-proj-kpi > div + div { border-left: none !important; border-top: 1px solid #EAEAEA !important; }
  .btl-proj-navbar { gap: 6px !important; padding: 4px !important; }
  .btl-proj-tabbar { gap: 4px !important; padding-bottom: 0 !important; }
  .btl-proj-tab { min-height: 40px !important; padding: 8px 12px !important; font-size: 12.5px !important; }
  .btl-proj-detail-grid { grid-template-columns: 1fr !important; gap: 0 !important; }
  .btl-proj-detail-row { flex-direction: column !important; align-items: flex-start !important; gap: 2px !important; padding: 8px 0 !important; }
  .btl-proj-detail-value { text-align: left !important; }
  .btl-proj-quick-actions { flex-direction: column !important; }
  .btl-proj-quick-actions button { width: 100% !important; justify-content: flex-start !important; min-height: 44px !important; }
  .btl-proj-project-select { width: auto !important; }
  .btl-proj-breadcrumb { font-size: 11px !important; }
  .btl-proj-modal-overlay { padding: 0 !important; align-items: stretch !important; }
  .btl-proj-modal { width: 100% !important; max-width: 100% !important; height: 100dvh !important; max-height: 100dvh !important; border-radius: 0 !important; }
  .btl-proj-panel { padding: 12px !important; }
  .btl-proj-card2-actions { flex-wrap: wrap !important; }
  .btl-proj-line-grid { grid-template-columns: 1fr !important; }
  .btl-proj-grid2, .btl-proj-grid3 { grid-template-columns: 1fr !important; }
  .btl-proj-line-header { display: none !important; }
  .btl-proj-line-row { grid-template-columns: 1fr !important; }
  .btl-proj-step-row { flex-direction: column !important; align-items: stretch !important; }
}
@media (max-width: 430px) {
  .btl-proj-detail-title { font-size: 20px !important; }
}
.btl-printables-stats { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:8px; margin-bottom:12px; }
.btl-printables-stat { display:flex; flex-direction:column; gap:3px; border:1px solid #EAEAEA; border-radius:10px; background:#FFFFFF; padding:10px 12px; }
.btl-printables-stat strong { font-size:20px; line-height:1.1; color:#171717; font-weight:750; }
.btl-printables-stat span { font-size:11px; color:#858585; }
.btl-printables-toolbar { display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:12px; }
.btl-printables-toolbar .btl-printables-search { flex:1 1 240px; min-width:180px; }
.btl-printables-pdf { display:flex; align-items:center; gap:7px; min-width:0; }
.btl-printables-pdf-name { overflow-wrap:anywhere; }
.btl-printables-actions { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.btl-printables-empty { display:flex; flex-direction:column; align-items:center; padding:32px 20px; border:1px dashed #EAEAEA; border-radius:12px; background:#FFFFFF; text-align:center; }
@media (max-width: 640px){
  .btl-printables-stats { grid-template-columns:repeat(2, minmax(0, 1fr)); }
  .btl-printables-toolbar { flex-direction:column; align-items:stretch; }
  .btl-printables-toolbar > * { width:100% !important; flex:1 1 auto !important; }
  .btl-printables-pdf { justify-content:flex-start; text-align:left; }
}

/* ── New Project popup ─────────────────────────────────────────── */
.btl-np-overlay { position:fixed; inset:0; z-index:1000; display:flex; align-items:center; justify-content:center; padding:20px; background:rgba(30,24,18,.5); backdrop-filter:blur(3px); }
.btl-np-modal { width:620px; max-width:100%; max-height:92vh; display:flex; flex-direction:column; background:#FFFDFB; border:1px solid #E7E2D8; border-radius:18px; box-shadow:0 30px 80px rgba(46,32,18,.28), 0 2px 8px rgba(46,32,18,.08); overflow:hidden; }
.btl-np-head { display:flex; align-items:flex-start; gap:13px; padding:20px 22px; background:linear-gradient(180deg,#FFF8F1 0%,#FFFDFB 100%); border-bottom:1px solid #F1EBE1; }
.btl-np-icon { flex:none; width:42px; height:42px; border-radius:12px; display:flex; align-items:center; justify-content:center; color:#fff; background:linear-gradient(135deg,#F98A3C,#F2701D); box-shadow:0 6px 16px rgba(242,112,29,.3); }
.btl-np-headings { flex:1; min-width:0; }
.btl-np-title { margin:0; font-size:18px; line-height:1.25; font-weight:750; letter-spacing:-.2px; color:#1F1A15; }
.btl-np-sub { margin:3px 0 0; font-size:12px; line-height:1.45; color:#8A8177; }
.btl-np-close { flex:none; width:32px; height:32px; display:flex; align-items:center; justify-content:center; border:1px solid transparent; border-radius:9px; background:transparent; color:#8A8177; cursor:pointer; transition:all .15s; }
.btl-np-close:hover { background:#FFF1E6; border-color:#F6DDBF; color:#D95C0B; }
.btl-np-body { display:flex; flex-direction:column; gap:14px; flex:1 1 auto; min-height:0; padding:20px 22px 4px; overflow-y:auto; }
.btl-np-card { display:flex; flex-direction:column; gap:12px; padding:14px 15px; border:1px solid #F1EBE1; border-radius:13px; background:#FFFCF8; }
.btl-np-card-title { display:flex; align-items:center; gap:7px; font-size:11px; font-weight:700; letter-spacing:.9px; text-transform:uppercase; color:#A08D77; }
.btl-np-grid2 { display:grid; grid-template-columns:1fr 1fr; gap:13px; }
.btl-np-grid3 { display:grid; grid-template-columns:repeat(3, 1fr); gap:13px; }
.btl-np-opt-note { margin-left:6px; font-size:10.5px; font-weight:500; color:#A08D77; text-transform:none; letter-spacing:0; }
.btl-np-field { display:flex; flex-direction:column; gap:6px; min-width:0; }
.btl-np-label { font-size:12px; font-weight:600; color:#6B6257; }
.btl-np-req { color:#F2701D; margin-left:2px; }
.btl-np-input, .btl-np-select, .btl-np-textarea { width:100%; box-sizing:border-box; font-family:inherit; font-size:13.5px; color:#1F1A15; background:#fff; border:1.5px solid #E7E2D8; border-radius:10px; transition:border-color .15s, box-shadow .15s; }
.btl-np-input, .btl-np-select { height:42px; padding:0 13px; }
.btl-np-select { appearance:none; -webkit-appearance:none; background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23A08D77' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'/></svg>"); background-repeat:no-repeat; background-position:right 13px center; padding-right:34px; }
.btl-np-textarea { min-height:84px; padding:11px 13px; line-height:1.5; resize:vertical; }
.btl-np-input:focus, .btl-np-select:focus, .btl-np-textarea:focus { outline:none; border-color:#F2701D; box-shadow:0 0 0 3px rgba(242,112,29,.13); }
.btl-np-input::placeholder, .btl-np-textarea::placeholder { color:#B4AA9D; }
.btl-np-hint { margin:0; font-size:11.5px; line-height:1.4; color:#8A8177; }
.btl-np-warn { margin:0; font-size:11.5px; font-weight:600; color:#B45309; }
.btl-np-placeholder { display:flex; align-items:center; height:42px; padding:0 13px; border:1.5px dashed #E7E2D8; border-radius:10px; background:#FAF7F2; font-size:13px; color:#A08D77; }
.btl-np-cities { position:relative; display:flex; flex-direction:column; gap:8px; }
.btl-np-city-btn { display:flex; align-items:center; justify-content:space-between; gap:10px; width:100%; height:42px; padding:0 13px; font-family:inherit; font-size:13.5px; text-align:left; color:#1F1A15; background:#fff; border:1.5px solid #E7E2D8; border-radius:10px; cursor:pointer; transition:border-color .15s, box-shadow .15s; }
.btl-np-city-btn:hover { border-color:#D9CDBB; }
.btl-np-city-btn.is-open { border-color:#F2701D; box-shadow:0 0 0 3px rgba(242,112,29,.13); }
.btl-np-city-btn .is-ph { color:#B4AA9D; }
.btl-np-city-chev { flex:none; color:#A08D77; transition:transform .16s; }
.btl-np-city-btn.is-open .btl-np-city-chev { transform:rotate(90deg); }
.btl-np-menu { position:absolute; top:calc(100% + 5px); left:0; right:0; z-index:40; max-height:224px; overflow-y:auto; padding:6px; background:#fff; border:1px solid #E7E2D8; border-radius:11px; box-shadow:0 16px 40px rgba(46,32,18,.16); }
.btl-np-opt { display:flex; align-items:center; gap:9px; padding:8px 10px; border-radius:8px; font-size:13px; color:#1F1A15; cursor:pointer; transition:background .12s; }
.btl-np-opt:hover { background:#FFF7ED; }
.btl-np-opt.is-on { background:#FFF1E4; color:#C9520A; font-weight:600; }
.btl-np-opt input { accent-color:#F2701D; width:15px; height:15px; cursor:pointer; }
.btl-np-chips { display:flex; flex-wrap:wrap; gap:6px; }
.btl-np-chip { display:inline-flex; align-items:center; gap:5px; padding:4px 6px 4px 10px; font-size:11.5px; font-weight:600; color:#C9520A; background:#FFF1E4; border:1px solid #F8D9BE; border-radius:999px; }
.btl-np-chip button { display:inline-flex; align-items:center; justify-content:center; width:16px; height:16px; padding:0; border:none; border-radius:50%; background:rgba(242,112,29,.15); color:#C9520A; cursor:pointer; }
.btl-np-chip button:hover { background:#F2701D; color:#fff; }
.btl-np-foot { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:16px 22px; margin-top:16px; background:#FAF7F2; border-top:1px solid #F1EBE1; }
.btl-np-foot-hint { font-size:11.5px; color:#A08D77; }
.btl-np-btns { display:flex; gap:9px; }
.btl-np-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; height:40px; padding:0 18px; font-family:inherit; font-size:13px; font-weight:600; border-radius:10px; cursor:pointer; transition:all .15s; }
.btl-np-btn-ghost { color:#5A5046; background:#fff; border:1.5px solid #E7E2D8; }
.btl-np-btn-ghost:hover { background:#FFF7ED; border-color:#F6DDBF; color:#C9520A; }
.btl-np-btn-primary { color:#fff; background:linear-gradient(135deg,#F98A3C,#F2701D); border:1.5px solid #F2701D; box-shadow:0 6px 16px rgba(242,112,29,.26); }
.btl-np-btn-primary:hover { filter:brightness(1.04); box-shadow:0 8px 20px rgba(242,112,29,.32); }
.btl-np-btn-primary:disabled { opacity:.5; cursor:not-allowed; box-shadow:none; filter:none; }
@media (max-width:560px){
  .btl-np-overlay { padding:0; align-items:stretch; }
  .btl-np-modal { width:100%; max-width:100%; height:100dvh; max-height:100dvh; border-radius:0; }
  .btl-np-grid2, .btl-np-grid3 { grid-template-columns:1fr; }
  .btl-np-head { padding:16px 18px; }
  .btl-np-body { padding:16px 18px 4px; }
  .btl-np-foot { padding:14px 18px; flex-direction:column-reverse; align-items:stretch; }
  .btl-np-btns { display:grid; grid-template-columns:1fr 1fr; }
  .btl-np-foot-hint { text-align:center; }
}
`;

export default function ProjectsTab({ onHeaderActions, onNavigate }) {
  const [projects, setProjects] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useFeedback();
  const setNotice = useCallback((message) => {
    if (message) toast(String(message), { tone: 'ok' });
  }, [toast]);
  const setError = useCallback((message) => {
    if (message) toast(String(message), { tone: 'danger', duration: 6000 });
  }, [toast]);
  const search = useGlobalSearch();
  const [statusFilter, setStatusFilter] = useState('all');
  const [statusOpen, setStatusOpen] = useState(false);
  const [statusQuery, setStatusQuery] = useState('');
  const [projOpen, setProjOpen] = useState(false);
  const [projQuery, setProjQuery] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedId, setSelectedId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [draft, setDraft] = useState({ ...blank });
  const [saving, setSaving] = useState(false);
  const [brandCities, setBrandCities] = useState([]);
  const [brandCitiesLoading, setBrandCitiesLoading] = useState(false);
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [selectedCities, setSelectedCities] = useState([]);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await getProjects();
      setProjects(Array.isArray(res) ? res : (res.projects || []));
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { (async () => { try { const res = await getBrands(); setBrands(res.brands || []); } catch {} })(); }, []);
  useEffect(() => { (async () => { try { const res = await getCategories(); setCategories((res.categories || []).filter((row) => row.status !== 'inactive')); } catch {} })(); }, []);
  useEffect(() => {
    let focused = null;
    try { focused = sessionStorage.getItem('btl_admin_project'); sessionStorage.removeItem('btl_admin_project'); } catch {}
    if (focused) { setSelectedId(Number(focused)); setActiveTab('overview'); }
  }, []);
  useEffect(() => { setActiveTab('overview'); }, [selectedId]);
  useEffect(() => { if (!statusOpen) return; const onKey = (e) => { if (e.key === 'Escape') setStatusOpen(false); }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, [statusOpen]);
  useEffect(() => { if (!projOpen) return; const onKey = (e) => { if (e.key === 'Escape') setProjOpen(false); }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, [projOpen]);
  useEffect(() => { if (!cityPickerOpen) return; const onKey = (e) => { if (e.key === 'Escape') setCityPickerOpen(false); }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, [cityPickerOpen]);

  // Lend the primary actions to the topbar (beside the bell) instead of
  // repeating a page heading the topbar already renders.
  useEffect(() => {
    if (!onHeaderActions) return;
    const canCreate = TEAM_MANAGER_ROLES.has(getStaff()?.role);
    onHeaderActions(
      <>
        {canCreate && <button style={s.primaryBtn} onClick={() => setShowCreate(true)}><Plus size={14} /> New Project</button>}
      </>
    );
    return () => onHeaderActions(null);
  }, [onHeaderActions, load, loading]);

  const selected = useMemo(() => projects.find((p) => p.id === selectedId) || null, [projects, selectedId]);
  const counts = useMemo(() => {
    const c = { all: projects.length };
    STATUSES.forEach((st) => { c[st] = projects.filter((p) => p.status === st).length; });
    return c;
  }, [projects]);
  const filtered = useMemo(() => projects.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [p.project_number, p.brand, p.category, p.name, p.status, p.city].some((v) => String(v || '').toLowerCase().includes(q));
  }).slice().sort((a, b) => String(a.city || '').localeCompare(String(b.city || '')) || String(a.name || '').localeCompare(String(b.name || ''))), [projects, statusFilter, search]);

  const projectGroups = useMemo(() => {
    const groups = [];
    const byParent = new Map();
    filtered.forEach((p) => {
      if (p.parent_project_id) {
        if (!byParent.has(p.parent_project_id)) {
          const group = { key: `parent-${p.parent_project_id}`, parentId: p.parent_project_id, projects: [] };
          byParent.set(p.parent_project_id, group);
          groups.push(group);
        }
        byParent.get(p.parent_project_id).projects.push(p);
      } else {
        groups.push({ key: `project-${p.id}`, parentId: null, projects: [p] });
      }
    });
    groups.forEach((group) => group.projects.sort((a, b) => String(a.city || '').localeCompare(String(b.city || '')) || String(a.name || '').localeCompare(String(b.name || ''))));
    return groups.sort((a, b) => String(a.projects[0]?.city || '').localeCompare(String(b.projects[0]?.city || '')) || String(a.projects[0]?.name || '').localeCompare(String(b.projects[0]?.name || '')));
  }, [filtered]);

  async function onBrandChange(e) {
    const id = e.target.value;
    const selectedBrand = brands.find((b) => String(b.id) === String(id));
    setDraft((prev) => ({ ...prev, brand_id: id, brand: selectedBrand?.name || '', city: '', other_cities: '' }));
    setSelectedCities([]);
    setBrandCities([]);
    setCityPickerOpen(false);
    if (!id) { setBrandCitiesLoading(false); return; }
    setBrandCitiesLoading(true);
    try {
      const res = await getBrandStores(id, { status: 'active' });
      const cities = [...new Set((res.stores || []).map((store) => String(store.city || '').trim()).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b));
      setBrandCities(cities);
      if (cities.length === 1) setSelectedCities(cities);
    } catch {
      setBrandCities([]);
    } finally {
      setBrandCitiesLoading(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!draft.brand_id || !draft.name.trim()) return;
    const manual = [draft.city.trim(), ...String(draft.other_cities || '').split(/[\n,]/).map((value) => value.trim()).filter(Boolean)];
    const cities = (selectedCities.length ? selectedCities : manual)
      .map((value) => String(value).trim())
      .filter(Boolean)
      .filter((value, index, values) => values.findIndex((item) => item.toLowerCase() === value.toLowerCase()) === index)
      .sort((a, b) => a.localeCompare(b));
    setSaving(true); setError('');
    try {
      const base = {
        brand_id: draft.brand_id, brand: draft.brand, category_id: draft.category_id, category: draft.category,
        name: draft.name.trim(), description: draft.description, status: draft.status, notes: draft.notes,
        start_date: draft.start_date || null, expected_end_date: draft.expected_end_date || null, actual_end_date: draft.actual_end_date || null,
      };
      const resetDraft = () => {
        setDraft({ ...blank }); setSelectedCities([]); setBrandCities([]); setCityPickerOpen(false); setShowCreate(false);
      };
      if (cities.length === 0) {
        const created = await createProject({ ...base, city: '' });
        const proj = created.project || created;
        setProjects((prev) => [proj, ...prev]);
        resetDraft(); setSelectedId(proj.id);
        setNotice('Project created');
      } else {
        const parentCreated = await createProject({ ...base, is_parent: true, city: '' });
        const parent = parentCreated.project || parentCreated;
        const children = [];
        for (const city of cities) {
          const childCreated = await createProject({ ...base, parent_project_id: parent.id, city });
          children.push(childCreated.project || childCreated);
        }
        setProjects((prev) => [...children, ...prev]);
        resetDraft(); setSelectedId(children[0]?.id || null);
        setNotice(`Project created with ${children.length} city project${children.length === 1 ? '' : 's'}`);
      }
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }

  async function handleUpdate(id, patch) {
    setError('');
    try {
      const res = await updateProject(id, patch);
      const updated = res.project || res;
      setProjects((prev) => prev.map((p) => p.id === id ? { ...p, ...updated } : p));
      if (patch?.primary_project_manager_id !== undefined) {
        const current = projects.find((p) => p.id === id);
        const parentId = current?.parent_project_id;
        if (parentId) {
          const siblings = projects.filter((p) => p.parent_project_id === parentId && p.id !== id);
          for (const sibling of siblings) {
            const siblingRes = await updateProject(sibling.id, { primary_project_manager_id: patch.primary_project_manager_id });
            const siblingUpdated = siblingRes.project || siblingRes;
            setProjects((prev) => prev.map((p) => p.id === sibling.id ? { ...p, ...siblingUpdated } : p));
          }
        }
      }
      setNotice('Saved');
    } catch (e) { setError(e.message); }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this project and all its data?')) return;
    try {
      await deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      if (selectedId === id) setSelectedId(null);
      setNotice('Project deleted');
    } catch (e) { setError(e.message); }
  }

  return (
    <div style={s.wrap}>
      <style>{PROJ_CSS}</style>

      <div className="btl-proj-navbar" style={s.navbar}>
        <div className="btl-proj-project-select" style={{ position: 'relative', flexShrink: 0 }}>
            <button
              className="btl-proj-nav-proj"
              onClick={() => setProjOpen((v) => !v)}
            >
              {selected ? (selected.project_number || selected.name) : 'Projects'} <span className="btl-proj-nav-count">{projects.length}</span>
            </button>
            {projOpen && (
              <div style={{ position: 'absolute', top: 'calc(100% + 8px)', left: 0, right: 'auto', width: 320, maxWidth: '90vw', zIndex: 50, background: '#fff', border: '1px solid #EAEAEA', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,.08)', padding: 8, boxSizing: 'border-box' }}>
                <input
                  autoFocus
                  style={{ ...s.searchInput, width: '100%', border: '1px solid #EAEAEA', borderRadius: 6, padding: '6px 8px', marginBottom: 6, boxSizing: 'border-box' }}
                  placeholder="Search projects…"
                  value={projQuery}
                  onChange={(e) => setProjQuery(e.target.value)}
                />
                <div style={{ maxHeight: 240, overflowY: 'auto' }}>
                  {projects
                    .filter((p) => [p.project_number, p.brand, p.name].some((v) => String(v || '').toLowerCase().includes(projQuery.trim().toLowerCase())))
                    .map((p) => (
                      <button
                        key={p.id}
                        style={{ ...s.ghostBtn, width: '100%', justifyContent: 'flex-start', border: 'none', background: selectedId === p.id ? '#FFF7ED' : 'transparent' }}
                        onClick={() => { setSelectedId(p.id); setProjOpen(false); setProjQuery(''); }}
                      >
                        {p.project_number || `#${p.id}`} · {p.brand} — {p.name}{p.city ? ` · ${p.city}` : ''}
                      </button>
                    ))}
                  {projects.length === 0 && <div style={s.emptyInline}>No projects yet.</div>}
                </div>
              </div>
            )}
          </div>
        <span style={s.navDivider} />
        <div className="btl-proj-tabbar" style={s.navTabs}>
          {[
            { id: 'overview', label: 'Overview', icon: FolderKanban },
            { id: 'process', label: 'Process', icon: ListChecks },
            { id: 'deliveries', label: 'Deliveries', icon: RouteIcon },
            { id: 'proposal', label: 'Proposal', icon: FileSignature },
            { id: 'vendors', label: 'Invoice & PO', icon: Receipt },
            { id: 'payments', label: 'Payments', icon: CreditCard },
            { id: 'activity', label: 'Activity', icon: Activity },
          ].map((t) => {
            const Icon = t.icon;
            const disabled = !selected;
            return (
              <button
                key={t.id}
                className={`btl-proj-tab${activeTab === t.id ? ' active' : ''}`}
                onClick={() => { if (!disabled) setActiveTab(t.id); }}
                disabled={disabled}
                aria-disabled={disabled}
                title={disabled ? 'Open a project first' : t.label}
                style={disabled ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
              >
                <Icon size={15} /> {t.label}
              </button>
            );
          })}
        </div>
      </div>
        {projOpen && <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setProjOpen(false)} />}

      <div className="btl-proj-layout" style={{ gridTemplateColumns: '1fr' }}>
        <div style={s.detailCol}>
          {selected && selected.parent_project_id && (() => {
            const siblings = projects
              .filter((p) => p.parent_project_id === selected.parent_project_id)
              .slice()
              .sort((a, b) => String(a.city || '').localeCompare(String(b.city || '')));
            if (siblings.length <= 1) return null;
            return (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                {siblings.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    style={{
                      border: selectedId === p.id ? '1px solid #FF7518' : '1px solid #EAEAEA',
                      background: selectedId === p.id ? '#FFF7ED' : '#fff',
                      color: selectedId === p.id ? '#D95C0B' : '#5A5A5A',
                      borderRadius: 999,
                      padding: '5px 11px',
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    {p.city || 'City'}
                  </button>
                ))}
              </div>
            );
          })()}
          {selected ? (
            <ProjectWorkspace
              project={selected}
              onUpdate={(patch) => handleUpdate(selected.id, patch)}
              onDelete={() => handleDelete(selected.id)}
              setNotice={setNotice}
              setError={setError}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              onNavigate={onNavigate}
              brands={brands}
              categories={categories}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ fontSize: 13, color: '#858585' }}>
                {filtered.length === 0
                  ? 'No projects match the current filters.'
                  : `${filtered.length} project${filtered.length === 1 ? '' : 's'} — select one to view and edit details.`}
              </div>
              {projectGroups.length > 0 && (
                <div style={s.layout}>
                  {projectGroups.map((group) => {
                    const first = group.projects[0];
                    const meta = statusMeta(first.status);
                    return (
                      <div
                        key={group.key}
                        style={{ ...s.card, cursor: 'pointer' }}
                        onClick={() => { setSelectedId(first.id); setActiveTab('overview'); }}
                      >
                        <div style={s.cardTop}>
                          <span style={s.cardBrand}>{first.brand || '—'}</span>
                          <span style={{ ...s.statusPill, background: meta.bg, color: meta.fg }}>{STATUS_LABEL[first.status] || first.status}</span>
                        </div>
                        <div style={s.cardName}>{first.project_number || `#${first.id}`} · {first.name}</div>
                        {group.projects.length > 1 && (
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                            {group.projects.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={(e) => { e.stopPropagation(); setSelectedId(p.id); setActiveTab('overview'); }}
                                style={{
                                  border: selectedId === p.id ? '1px solid #FF7518' : '1px solid #EAEAEA',
                                  background: selectedId === p.id ? '#FFF7ED' : '#fff',
                                  color: selectedId === p.id ? '#D95C0B' : '#5A5A5A',
                                  borderRadius: 999,
                                  padding: '3px 9px',
                                  fontSize: 11,
                                  cursor: 'pointer',
                                }}
                              >
                                {p.city || 'City'}
                              </button>
                            ))}
                          </div>
                        )}
                        {group.projects.length === 1 && first.city && <div style={s.cardMeta}>City: {first.city}</div>}
                        {first.category && <div style={s.cardMeta}>{first.category}</div>}
                        {first.description && <div style={{ ...s.cardMeta, color: '#5A5A5A' }}>{first.description}</div>}
                        <div style={s.cardFoot}>
                          <span style={s.cardDate}>{first.created_at ? new Date(first.created_at).toLocaleDateString() : ''}</span>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); handleDelete(first.id); }}
                            title="Delete project"
                            style={{ background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA', borderRadius: 6, padding: '4px 8px', fontSize: 11, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showCreate && (
        <div className="btl-np-overlay" onClick={() => setShowCreate(false)}>
          <div className="btl-np-modal" role="dialog" aria-modal="true" aria-label="New project" onClick={(e) => e.stopPropagation()}>
            <div className="btl-np-head">
              <span className="btl-np-icon"><FolderKanban size={20} /></span>
              <div className="btl-np-headings">
                <h3 className="btl-np-title">New Project</h3>
                <p className="btl-np-sub">Create a campaign for a brand. Add printables, process and payments afterwards.</p>
              </div>
              <button type="button" className="btl-np-close" onClick={() => setShowCreate(false)} aria-label="Close"><X size={17} /></button>
            </div>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              <div className="btl-np-body">
                <div className="btl-np-card">
                  <div className="btl-np-card-title"><Building2 size={13} /> Project basics</div>
                  <div className="btl-np-grid2">
                    <div className="btl-np-field">
                      <label className="btl-np-label">Brand<span className="btl-np-req">*</span></label>
                      <select className="btl-np-select" value={draft.brand_id} onChange={onBrandChange} required autoFocus>
                        <option value="">Select a brand…</option>
                        {brands.map((b) => <option key={b.id} value={b.id}>{b.name}{b.code ? ` · ${b.code}` : ''}</option>)}
                      </select>
                      {brands.length === 0 && <p className="btl-np-warn">Create the brand in the Brands tab first.</p>}
                    </div>
                    <div className="btl-np-field">
                      <label className="btl-np-label">Project name<span className="btl-np-req">*</span></label>
                      <input className="btl-np-input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Summer campaign" required />
                    </div>
                  </div>
                </div>

                <div className="btl-np-card">
                  <div className="btl-np-card-title"><FolderKanban size={13} /> Locations</div>
                  <div className="btl-np-field">
                    <label className="btl-np-label">Cities</label>
                    {!draft.brand_id ? (
                      <div className="btl-np-placeholder">Select a brand to load its store cities</div>
                    ) : brandCitiesLoading ? (
                      <div className="btl-np-placeholder">Loading cities…</div>
                    ) : brandCities.length > 0 ? (
                      <div className="btl-np-cities">
                        <button
                          type="button"
                          className={`btl-np-city-btn${cityPickerOpen ? ' is-open' : ''}`}
                          onClick={() => setCityPickerOpen((v) => !v)}
                        >
                          <span className={selectedCities.length ? '' : 'is-ph'}>
                            {selectedCities.length ? `${selectedCities.length} ${selectedCities.length === 1 ? 'city' : 'cities'} selected` : 'Select store cities…'}
                          </span>
                          <ChevronRight size={15} className="btl-np-city-chev" />
                        </button>
                        {selectedCities.length > 0 && (
                          <div className="btl-np-chips">
                            {selectedCities.map((city) => (
                              <span key={city} className="btl-np-chip">
                                {city}
                                <button type="button" title="Remove city" onClick={() => setSelectedCities((prev) => prev.filter((c) => c !== city))}><X size={11} /></button>
                              </span>
                            ))}
                          </div>
                        )}
                        {cityPickerOpen && (
                          <div className="btl-np-menu">
                            {brandCities.map((city) => {
                              const checked = selectedCities.includes(city);
                              return (
                                <label key={city} className={`btl-np-opt${checked ? ' is-on' : ''}`}>
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => setSelectedCities((prev) => prev.includes(city) ? prev.filter((c) => c !== city) : [...prev, city])}
                                  />
                                  {city}
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ) : (
                      <>
                        <input className="btl-np-input" value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} placeholder="e.g. Bengaluru" />
                        <p className="btl-np-hint">No store cities on file for this brand. Add stores in the Brands tab or type a city manually.</p>
                      </>
                    )}
                    {brandCities.length > 1 && <p className="btl-np-hint">Select one or more cities. A project is created for each selected city.</p>}
                  </div>
                </div>

                <div className="btl-np-card">
                  <div className="btl-np-card-title"><Activity size={13} /> Details</div>
                  <div className="btl-np-field">
                    <label className="btl-np-label">Starting status</label>
                    <select className="btl-np-select" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
                      {STATUSES.map((st) => <option key={st} value={st}>{STATUS_LABEL[st]}</option>)}
                    </select>
                  </div>
                  <div>
                    <div className="btl-np-card-title" style={{ marginBottom: 8 }}><Calendar size={13} /> Timeline <span className="btl-np-opt-note">Optional</span></div>
                    <div className="btl-np-grid3">
                      <div className="btl-np-field">
                        <label className="btl-np-label">Start date</label>
                        <input className="btl-np-input" type="date" value={draft.start_date} onChange={(e) => setDraft({ ...draft, start_date: e.target.value })} />
                      </div>
                      <div className="btl-np-field">
                        <label className="btl-np-label">End date</label>
                        <input className="btl-np-input" type="date" value={draft.expected_end_date} onChange={(e) => setDraft({ ...draft, expected_end_date: e.target.value })} />
                      </div>
                      <div className="btl-np-field">
                        <label className="btl-np-label">Actual end date</label>
                        <input className="btl-np-input" type="date" value={draft.actual_end_date} onChange={(e) => setDraft({ ...draft, actual_end_date: e.target.value })} />
                      </div>
                    </div>
                  </div>
                  <div className="btl-np-field">
                    <label className="btl-np-label">Description</label>
                    <textarea className="btl-np-textarea" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Brief scope, locations, dates…" />
                  </div>
                </div>
              </div>
              <div className="btl-np-foot">
                <span className="btl-np-foot-hint"><span className="btl-np-req">*</span> Required fields</span>
                <div className="btl-np-btns">
                  <button type="button" className="btl-np-btn btl-np-btn-ghost" onClick={() => setShowCreate(false)}>Cancel</button>
                  <button type="submit" className="btl-np-btn btl-np-btn-primary" disabled={saving || !draft.brand_id || !draft.name.trim()}>
                    <Plus size={15} /> {saving ? 'Creating…' : 'Create project'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectWorkspace({ project: projectProp, onUpdate, onDelete, setNotice, setError, activeTab, onTabChange, onNavigate, brands = [], categories = [] }) {
  const tab = activeTab || 'overview';
  const setTab = onTabChange || (() => {});
  const [project, setLocalProject] = useState(projectProp);
  const [focusPrintableId, setFocusPrintableId] = useState(null);
  const [printablesOpen, setPrintablesOpen] = useState(false);
  const [form, setForm] = useState({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editMode, setEditMode] = useState('all'); // 'all' | 'manager' | 'team'
  const [invoiceCreateOpen, setInvoiceCreateOpen] = useState(false);

  const [steps, setSteps] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [activity, setActivity] = useState([]);
  const [financials, setFinancials] = useState(null);
  const [deliveryProgress, setDeliveryProgress] = useState({});
  const [pos, setPos] = useState([]);
  const [team, setTeam] = useState([]);
  const [projectTeam, setProjectTeam] = useState([]);
  const [paymentRefresh, setPaymentRefresh] = useState(0);
  const [teamIds, setTeamIds] = useState([]);
  const [teamDirty, setTeamDirty] = useState(false);
  const staff = getStaff();
  const canManageTeam = TEAM_MANAGER_ROLES.has(staff?.role);
  const [loadingRel, setLoadingRel] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => { setLocalProject(projectProp); }, [projectProp]);

  const patchProject = useCallback((patch) => {
    setLocalProject((prev) => ({ ...prev, ...patch }));
  }, []);

  const openPrintable = (printableId) => {
    setFocusPrintableId(printableId || null);
    setPrintablesOpen(true);
  };
  const openPrintables = () => { setFocusPrintableId(null); setPrintablesOpen(true); };

  const pcts = useMemo(() => {
    const v = financials?.project_value ?? project.project_value ?? 0;
    if (v <= 0) return 0;
    const r = Math.max(0, financials?.received ?? project.payment_amount ?? 0);
    return Math.min(100, Math.round((r / v) * 100));
  }, [project.project_value, financials?.project_value, project.payment_amount, financials?.received]);

  const reloadRelated = useCallback(async () => {
    setLoadingRel(true);
    try {
      const [st, pr, inv, act, fin, poList, tm, pTeam, dProg, tracking] = await Promise.all([
        getProjectSteps(project.id).catch(() => ({ steps: [] })),
        getProjectProposals(project.id).catch(() => ({ proposals: [] })),
        getProjectInvoices(project.id).catch(() => ({ invoices: [] })),
        getProjectActivity(project.id).catch(() => ({ activity: [] })),
        getProjectFinancials(project.id).catch(() => ({ financials: null })),
        getPurchaseOrders({ project_id: project.id }).catch(() => ({ pos: [], purchase_orders: [] })),
        getTeam().catch(() => ({ members: [], team: [] })),
        getProjectTeam(project.id).catch(() => ({ team: [] })),
        getProjectDeliveryProgress(project.id).catch(() => ({ progress: {} })),
      ]);
      setSteps(st.steps || []);
      setProposals(pr.proposals || []);
      setInvoices(inv.invoices || []);
      setActivity(act.activity || []);
      setFinancials(fin.financials || null);
      setDeliveryProgress(dProg.progress || {});
      setPos(poList.pos || poList.purchase_orders || []);
      setTeam(tm.members || tm.team || []);
      setProjectTeam(pTeam.team || []);
      const teamMemberIds = (pTeam.team || []).map((m) => m.member_id || m.id);
      const additionalIds = project.project_manager_ids || [];
      const mergedTeamIds = [...new Set([...teamMemberIds, ...additionalIds])];
      setTeamIds(mergedTeamIds);
      setTeamDirty(mergedTeamIds.length !== teamMemberIds.length);
    } finally { setLoadingRel(false); }
  }, [project.id]);

  useEffect(() => {
    setForm({
      brand_id: project.brand_id || '', brand: project.brand, category_id: project.category_id || '', category: project.category || '', name: project.name, description: project.description || '',
      city: project.city || '', parent_project_id: project.parent_project_id || null,
      status: project.status, notes: project.notes || '',
      project_value: project.project_value, currency: project.currency || 'INR',
      start_date: project.start_date ? project.start_date.slice(0, 10) : '',
      expected_end_date: project.expected_end_date ? project.expected_end_date.slice(0, 10) : '',
      actual_end_date: project.actual_end_date ? project.actual_end_date.slice(0, 10) : '',
      primary_project_manager_id: project.primary_project_manager_id,
      project_manager_ids: project.project_manager_ids || [],
      payment_amount: project.payment_amount, payment_status: project.payment_status,
      payment_reference: project.payment_reference || '', payment_date: project.payment_date ? project.payment_date.slice(0, 10) : '',
      delivery_charge: project.delivery_charge, delivery_payment_status: project.delivery_payment_status,
      delivery_payment_reference: project.delivery_payment_reference || '',
      delivery_payment_date: project.delivery_payment_date ? project.delivery_payment_date.slice(0, 10) : '',
    });
    setDirty(false);
    reloadRelated();
  }, [project.id, project.updated_at, reloadRelated]);

  function setField(key, value) { setForm((f) => ({ ...f, [key]: value })); setDirty(true); }

  async function save() {
    setSaving(true);
    try {
      await onUpdate({
        brand_id: form.brand_id, brand: form.brand, category_id: form.category_id, category: form.category, name: form.name, description: form.description,
        city: form.city, parent_project_id: form.parent_project_id,
        status: form.status, notes: form.notes,
        project_value: Number(form.project_value) || 0, currency: form.currency,
        start_date: form.start_date || null, expected_end_date: form.expected_end_date || null,
        actual_end_date: form.actual_end_date || null,
        primary_project_manager_id: form.primary_project_manager_id ? Number(form.primary_project_manager_id) : null,
         project_manager_ids: [],
        payment_amount: Number(form.payment_amount) || 0, payment_status: form.payment_status,
        payment_reference: form.payment_reference, payment_date: form.payment_date || null,
        delivery_charge: Number(form.delivery_charge) || 0, delivery_payment_status: form.delivery_payment_status,
        delivery_payment_reference: form.delivery_payment_reference, delivery_payment_date: form.delivery_payment_date || null,
      });
      if (canManageTeam) {
        await saveProjectTeam(project.id, teamIds);
        setTeamDirty(false);
      }
      setDirty(false);
      setEditOpen(false);
    } finally { setSaving(false); }
  }

  async function changeStatus(status) {
    try {
      await updateProjectStatus(project.id, status);
      await onUpdate({ status });
    } catch (e) { setError(e.message); }
  }

  async function handleUpload(files) {
    if (!files || !files.length) return;
    setUploading(true); setError('');
    try {
      const existing = project.documents || [];
      const uploaded = [];
      for (const f of Array.from(files)) {
        const res = await uploadImage(f);
        uploaded.push({ url: res.url, name: res.name || f.name, type: res.type || f.type });
      }
      await onUpdate({ documents: [...existing, ...uploaded] });
    } catch (e) { setError(e.message); }
    finally { setUploading(false); }
  }

  async function removeDocument(idx) {
    const existing = project.documents || [];
    await onUpdate({ documents: existing.filter((_, i) => i !== idx) });
  }

  const meta = statusMeta(project.status);
  const tabs = [
    { id: 'overview', label: 'Overview', icon: FolderKanban },
            { id: 'process', label: 'Process', icon: ListChecks },
            { id: 'deliveries', label: 'Deliveries', icon: RouteIcon },
    { id: 'proposal', label: 'Proposal', icon: FileSignature },
    { id: 'vendors', label: 'Invoice & PO', icon: Receipt },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'activity', label: 'Activity', icon: Activity },
  ];

  const primaryManager = team.find((m) => m.id === project.primary_project_manager_id);

  const value = financials?.project_value ?? project.project_value ?? 0;
  const received = financials?.received ?? project.payment_amount ?? 0;
  const outstanding = financials?.outstanding_customer ?? (value - received);

  const TeamCard = (props) => {
    const assigned = props.assignedTeam || [];
    return (
      <div className="btl-ov-card">
        <div className="btl-ov-cardhead">
          <span className="btl-ov-cardtitle"><Users size={15} /> Project Team</span>
          <button className="btl-ov-action" onClick={() => props.onAssignPrimary && props.onAssignPrimary()}><Pencil size={12} /> Edit</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="btl-ov-sub">Primary Manager</div>
          {primaryManager ? (
            <div className="btl-ov-primary">
              <div className="btl-ov-avatar">{initials(primaryManager.name)}</div>
              <div style={{ minWidth: 0 }}>
                <div className="btl-ov-name">{primaryManager.name}</div>
                <div className="btl-ov-role">Primary Project Manager</div>
              </div>
            </div>
          ) : (
            <div className="btl-ov-primary">
              <div className="btl-ov-avatar-empty">?</div>
              <div className="btl-ov-empty-text">No manager assigned</div>
            </div>
          )}
          <button style={s.assignBtn} onClick={() => props.onAssignPrimary && props.onAssignPrimary()}><Users size={12} /> Assign</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 12, borderTop: '1px solid #F1EEE8' }}>
          <div className="btl-ov-sub">Assigned Team</div>
          {assigned.length > 0 ? (
            <div className="btl-ov-chips">
              {assigned.map((m) => (
                <div key={m.member_id || m.id} className="btl-ov-chip" title={m.name || m.member_name}>
                  <div className="btl-ov-chip-av">{initials(m.name || m.member_name)}</div>
                  <span className="btl-ov-chip-name">{m.name || m.member_name}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="btl-ov-empty-text">No team members assigned</div>
          )}
          <button style={s.addManagerBtn} onClick={() => props.onManageTeam && props.onManageTeam()}><Users size={12} /> Manage</button>
        </div>
      </div>
    );
  };

  const DocumentsCard = (props) => {
    const documents = project.documents || [];
    return (
      <div className="btl-ov-card">
        <div className="btl-ov-cardhead">
          <span className="btl-ov-cardtitle"><FileText size={15} /> Documents</span>
          <label style={s.uploadBtn}>
            <Upload size={12} /> Upload
            <input type="file" multiple style={{ display: 'none' }} disabled={props.uploading} onChange={(e) => { handleUpload(e.target.files); e.target.value = ''; }} />
          </label>
        </div>
        {documents.length === 0 ? (
          <div className="btl-ov-doc-empty">
            <FileText size={22} />
            <span>No documents uploaded yet.</span>
          </div>
        ) : (
          <div>
            {documents.slice(0, 8).map((f, idx) => {
              const isImg = (f.type || '').startsWith('image/');
              return (
                <div key={idx} className="btl-ov-doc-row">
                  <div className="btl-ov-doc-ic">{isImg ? <ImageIcon size={16} color="#F2701D" /> : <FileText size={16} color="#D95C0B" />}</div>
                  <div className="btl-ov-doc-info">
                    <a href={f.url} target="_blank" rel="noreferrer" className="btl-ov-doc-name">{f.name || 'file'}</a>
                    <div className="btl-ov-doc-type">{f.type || 'file'}</div>
                  </div>
                  <a href={f.url} target="_blank" rel="noreferrer" style={s.linkBtn}>View</a>
                  <button style={s.iconBtn} onClick={() => removeDocument(idx)} title="Remove"><X size={12} /></button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const PrintablesOverviewCard = () => {
    const rows = Array.isArray(project.printables) ? project.printables : [];
    const counts = rows.reduce((acc, row) => {
      acc.total += 1;
      if (row.vendor_id != null) acc.assigned += 1;
      if (row.status === 'in_production') acc.inProduction += 1;
      if (row.status === 'ready') acc.ready += 1;
      return acc;
    }, { total: 0, assigned: 0, inProduction: 0, ready: 0 });
    const latest = rows.slice().sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0) || Number(b.id) - Number(a.id))[0];
    const latestMeta = latest ? printableStatusMeta(latest.status) : null;
    return (
      <div className="btl-ov-card">
        <div className="btl-ov-cardhead">
          <span className="btl-ov-cardtitle"><Printer size={15} /> Printables</span>
          <button className="btl-ov-action" onClick={openPrintables}>View all →</button>
        </div>
        <div className="btl-ov-print-stats">
          {[
            ['Total', counts.total],
            ['Assigned', counts.assigned],
            ['In Production', counts.inProduction],
            ['Ready', counts.ready],
          ].map(([label, value]) => (
            <div key={label} className="btl-ov-print-stat">
              <div className="btl-ov-print-count">{value}</div>
              <div className="btl-ov-print-label">{label}</div>
            </div>
          ))}
        </div>
        {latest ? (
          <button type="button" className="btl-ov-print-row" onClick={() => openPrintable(latest.id)}>
            <FileIcon size={15} color="#D95C0B" />
            <span className="btl-ov-print-name">{latest.file_name}</span>
            <span style={{ fontSize: 10.5, fontWeight: 600, color: latestMeta.fg, background: latestMeta.bg, borderRadius: 999, padding: '2px 7px', whiteSpace: 'nowrap' }}>{PRINTABLE_STATUS_LABEL[latest.status] || latest.status}</span>
          </button>
        ) : (
          <div style={s.emptyInline}>No printables uploaded yet.</div>
        )}
      </div>
    );
  };

  const QuickActionsCard = () => (
    <div className="btl-ov-card">
      <div className="btl-ov-cardhead">
        <span className="btl-ov-cardtitle"><Zap size={15} /> Quick Actions</span>
      </div>
      <div className="btl-ov-qa-grid">
        <button className="btl-ov-qa-btn" onClick={() => setTab('proposal')}><FileSignature size={13} /> <span>Create Proposal</span></button>
        <button className="btl-ov-qa-btn" onClick={() => setTab('vendors')}><Truck size={13} /> <span>Add Vendor / PO</span></button>
        <button className="btl-ov-qa-btn" onClick={() => { setTab('vendors'); setInvoiceCreateOpen(true); }}><CreditCard size={13} /> <span>Create Invoice</span></button>
        <button className="btl-ov-qa-btn" onClick={() => setTab('process')}><ListChecks size={13} /> <span>Add Process Step</span></button>
        <button className="btl-ov-qa-btn" onClick={() => { setEditMode('all'); setEditOpen(true); }}><Edit3 size={13} /> <span>Add Note</span></button>
      </div>
    </div>
  );


  return (
    <div className="btl-proj-detail" style={s.detail}>
      {/* Header */}
      {tab === 'overview' && (
      <div className="btl-proj-detail-header" style={s.detailHeader}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={s.detailBrandRow}>
            <div style={s.detailBrandChip}>
              <div style={s.detailBrandFill}>{project.brand ? project.brand.charAt(0).toUpperCase() : 'B'}</div>
            </div>
            <div style={s.detailBrandText}>
              <div style={s.detailBrandLine}>{project.brand ? `${project.brand} · ` : ''}{project.project_number || `#${project.id}`}</div>
              <h3 className="btl-proj-detail-title" style={s.detailTitle}>{project.name}</h3>
              {project.description ? <div style={{ marginTop: 5, fontSize: 12.5, color: '#6B6B6B', lineHeight: 1.5, maxWidth: 760 }}>{project.description}</div> : null}
            </div>
          </div>
        </div>
        <div className="btl-proj-detail-header-actions" style={s.headerActions}>
          <div style={s.headerTopRow}>
            <span style={{ ...s.statusPill, background: meta.bg, color: meta.fg }}>● {STATUS_LABEL[project.status] || project.status}</span>
            {TEAM_MANAGER_ROLES.has(getStaff()?.role) && (
              <button className="btl-proj-edit-btn" style={s.editIconBtn} onClick={() => { setEditMode('all'); setEditOpen(true); }} title="Edit Project" aria-label="Edit Project"><Pencil size={15} /></button>
            )}
          </div>
          <span className="btl-proj-header-created" style={s.headerCreated}>
            <Clock size={12} /> Created {fmtDateTime(project.created_at)}
          </span>
        </div>
      </div>
      )}

       {/* Tab content */}
      <div style={s.tabContent}>
        {tab === 'overview' && (
          <div style={s.overview}>
          {TEAM_MANAGER_ROLES.has(getStaff()?.role) && (
            <div className="btl-ov-kpis">
              <KpiCard label="Project Value" value={inr(value)} tone="accent" icon={IndianRupee} />
              <KpiCard label="Received" value={inr(received)} tone="success" icon={CheckCircle2} />
              <KpiCard label="Outstanding" value={inr(outstanding)} tone="neutral" icon={Clock} />
            </div>
          )}
          <div className="btl-ov-grid">
            <OverviewTab
              project={project}
              primaryManager={primaryManager}
              onEditDetails={() => { setEditMode('details'); setEditOpen(true); }}
            />
            <NotesCard project={project} onEditNotes={() => { setEditMode('notes'); setEditOpen(true); }} />
            <TeamCard
              project={project}
              primaryManager={primaryManager}
              assignedTeam={projectTeam}
              team={team}
              onAssignPrimary={() => { setEditMode('manager'); setEditOpen(true); }}
              onManageTeam={() => { setEditMode('team'); setEditOpen(true); }}
            />
          </div>
          <div className="btl-ov-grid-bottom">
            <DocumentsCard
              documents={project.documents || []}
              uploading={uploading}
              handleUpload={handleUpload}
              removeDocument={removeDocument}
            />
            {PrintablesOverviewCard()}
            {QuickActionsCard()}
          </div>
          </div>
        )}
        {tab === 'process' && (
          <ProcessTab
            project={project}
            steps={steps}
            team={team}
            financials={financials}
            reload={reloadRelated}
            setNotice={setNotice}
            setError={setError}
            deliveryProgress={deliveryProgress}
            onOpenDeliveries={() => setTab('deliveries')}
            onOpenPrintable={openPrintable}
            onOpenPrintables={openPrintables}
          />
        )}
        {tab === 'deliveries' && (
          <DeliveriesTab project={project} team={team} reload={reloadRelated} setNotice={setNotice} setError={setError} onNavigate={onNavigate} />
        )}
        {tab === 'proposal' && (
          <ProposalTab project={project} proposals={proposals} reload={reloadRelated} setNotice={setNotice} setError={setError} />
        )}
        {tab === 'vendors' && (
          <>
            <InvoicesTab project={project} invoices={invoices} reload={reloadRelated} setNotice={setNotice} setError={setError} createOpen={invoiceCreateOpen} setCreateOpen={setInvoiceCreateOpen} />
            <VendorsTab project={project} pos={pos} financials={financials} setNotice={setNotice} />
          </>
        )}
        {tab === 'payments' && (
          <PaymentsTab project={project} invoices={invoices} reload={reloadRelated} setNotice={setNotice} setError={setError} paymentRefresh={paymentRefresh} onPaymentRecorded={() => setPaymentRefresh((v) => v + 1)} />
        )}
        {tab === 'activity' && (
          <ActivityTab project={project} activity={activity} reload={reloadRelated} setNotice={setNotice} setError={setError} />
        )}
      </div>

      {/* Edit modal */}
      {editOpen && (
        <div className="btl-proj-modal-overlay" style={s.modalOverlay} onClick={() => setEditOpen(false)}>
          <div className="btl-proj-modal" style={s.modal} onClick={(e) => e.stopPropagation()}>
            <div style={s.modalHeader}>
              <div>
                <h3 style={s.modalTitle}>{editMode === 'manager' ? 'Assign Primary Manager' : editMode === 'team' ? 'Manage Assigned Team' : editMode === 'details' ? 'Edit Project Details' : editMode === 'notes' ? 'Edit Notes' : 'Edit Project'}</h3>
                <p style={s.modalSub}>{editMode === 'manager' ? 'Select the primary project manager.' : editMode === 'team' ? 'Choose team members for this project.' : editMode === 'details' ? 'Update project information.' : editMode === 'notes' ? 'Add or update project notes.' : 'Update project details, managers and financials.'}</p>
              </div>
              <button style={s.iconBtn} onClick={() => setEditOpen(false)} aria-label="Close"><X size={16} /></button>
            </div>
            <div style={s.form}>
              {(editMode === 'all' || editMode === 'details') && (
                <>
              <div className="btl-proj-grid2" style={s.grid2}>
                <Field label="Brand"><select style={s.input} value={form.brand_id || ''} onChange={(e) => {
                  const selectedBrand = brands.find((b) => String(b.id) === String(e.target.value));
                  setForm((f) => ({ ...f, brand_id: e.target.value, brand: selectedBrand?.name || '' }));
                  setDirty(true);
                }}>
                  <option value="">Select a brand…</option>
                  {form.brand && !brands.some((b) => String(b.id) === String(form.brand_id)) && <option value={form.brand_id}>{form.brand} (current)</option>}
                  {brands.map((b) => <option key={b.id} value={b.id}>{b.name}{b.code ? ` · ${b.code}` : ''}</option>)}
                </select></Field>
                 <Field label="Project name"><input style={s.input} value={form.name || ''} onChange={(e) => setField('name', e.target.value)} /></Field>
                 <Field label="City"><input style={s.input} value={form.city || ''} onChange={(e) => setField('city', e.target.value)} /></Field>
               </div>
              <div className="btl-proj-grid2" style={s.grid2}>
                <Field label="Category"><select style={s.input} value={form.category_id || ''} onChange={(e) => {
                  const selectedCategory = categories.find((c) => String(c.id) === String(e.target.value));
                  setForm((f) => ({ ...f, category_id: e.target.value, category: selectedCategory?.name || '' }));
                  setDirty(true);
                }}>
                  <option value="">— No category —</option>
                  {form.category && !categories.some((c) => String(c.id) === String(form.category_id)) && <option value={form.category_id}>{form.category} (current)</option>}
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select></Field>
                <Field label="Project value (₹)"><input style={s.input} type="number" value={form.project_value ?? 0} onChange={(e) => setField('project_value', e.target.value)} /></Field>
                <Field label="Currency"><input style={s.input} value={form.currency || 'INR'} onChange={(e) => setField('currency', e.target.value)} /></Field>
              </div>
              <div className="btl-proj-grid3" style={s.grid3}>
                <Field label="Start date"><input style={s.input} type="date" value={form.start_date || ''} onChange={(e) => setField('start_date', e.target.value)} /></Field>
                <Field label="Expected end"><input style={s.input} type="date" value={form.expected_end_date || ''} onChange={(e) => setField('expected_end_date', e.target.value)} /></Field>
                <Field label="Actual end"><input style={s.input} type="date" value={form.actual_end_date || ''} onChange={(e) => setField('actual_end_date', e.target.value)} /></Field>
              </div>
              <Field label="Description"><textarea style={s.textarea} value={form.description || ''} onChange={(e) => setField('description', e.target.value)} /></Field>
              <Field label="Status">
                <select style={s.input} value={form.status || 'draft'} onChange={(e) => setField('status', e.target.value)}>
                  {STATUSES.map((st) => <option key={st} value={st}>{STATUS_LABEL[st]}</option>)}
                </select>
              </Field>
                </>
              )}
              {(editMode === 'all' || editMode === 'notes') && (
              <Field label="Notes"><textarea style={s.textarea} value={form.notes || ''} onChange={(e) => setField('notes', e.target.value)} /></Field>
              )}
              {(editMode === 'all' || editMode === 'manager') && (
              <Field label="Primary manager">
                <select style={s.input} value={form.primary_project_manager_id || ''} onChange={(e) => setField('primary_project_manager_id', e.target.value ? Number(e.target.value) : null)}>
                  <option value="">— None —</option>
                  {team.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.role})</option>)}
                </select>
              </Field>
              )}
               {(editMode === 'all' || editMode === 'team') && canManageTeam && (
                <Field label="Assigned team">
                  <div style={{ border: '1px solid #EAEAEA', borderRadius: 8, maxHeight: 180, overflowY: 'auto', padding: 6, display: 'flex', flexDirection: 'column', gap: 2, background: '#fff' }}>
                    {team.map((m) => {
                      const checked = teamIds.includes(m.id);
                      return (
                        <label key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 8px', borderRadius: 6, cursor: 'pointer', background: checked ? '#FFF7ED' : 'transparent' }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              setTeamIds((prev) => prev.includes(m.id) ? prev.filter((id) => id !== m.id) : [...prev, m.id]);
                              setTeamDirty(true);
                            }}
                            style={{ accentColor: '#FF7518' }}
                          />
                          <span style={{ fontSize: 13, color: '#171717', fontWeight: checked ? 600 : 500 }}>{m.name}</span>
                          <span style={{ fontSize: 11, color: '#858585' }}>({m.role})</span>
                        </label>
                      );
                    })}
                    {team.length === 0 && <div style={{ fontSize: 12, color: '#858585', padding: '8px' }}>No team members available.</div>}
                  </div>
                  <span style={{ fontSize: 11, color: '#858585', marginTop: 4 }}>
                    Select one or more members. These members can record payments on this project.
                  </span>
                  {projectTeam.length > 0 && <span style={{ fontSize: 11, color: '#5A5A5A', marginTop: 4 }}>Currently assigned: {projectTeam.map((m) => m.name || m.member_name).join(', ')}</span>}
                </Field>
              )}
              <div style={s.saveRow}>
                <div style={s.saveHint}>
                  {dirty || teamDirty ? <span style={{ color: '#B45309', fontWeight: 600 }}>Unsaved changes</span> : <span style={{ color: '#858585' }}>All changes saved</span>}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button style={s.ghostBtn} onClick={() => setEditOpen(false)}>Cancel</button>
                  <button style={{ ...s.primaryBtn, opacity: dirty || teamDirty ? 1 : 0.6 }} onClick={save} disabled={(!dirty && !teamDirty) || saving}>
                    {saving ? 'Saving…' : 'Save changes'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {printablesOpen && (
        <div className="btl-proj-modal-overlay" style={s.modalOverlay} onClick={() => { setPrintablesOpen(false); setFocusPrintableId(null); }}>
          <div className="btl-proj-modal" style={{ ...s.modal, width: 920, maxWidth: '96vw' }} onClick={(e) => e.stopPropagation()}>
            <div style={s.modalHeader}>
              <div>
                <h3 style={s.modalTitle}>Printables</h3>
                <p style={s.modalSub}>Manage project printables and assignments.</p>
              </div>
              <button style={s.iconBtn} onClick={() => { setPrintablesOpen(false); setFocusPrintableId(null); }} aria-label="Close"><X size={16} /></button>
            </div>
            <PrintablesTab
              project={project}
              reload={reloadRelated}
              setNotice={setNotice}
              setError={setError}
              onProjectPatch={patchProject}
              focusPrintableId={focusPrintableId}
              onFocusHandled={() => setFocusPrintableId(null)}
            />
          </div>
        </div>
      )}

    </div>
  );
}

function OverviewTab({ project, primaryManager, onEditDetails }) {
  const meta = statusMeta(project.status);
  return (
    <div className="btl-ov-card">
      <div className="btl-ov-cardhead">
        <span className="btl-ov-cardtitle"><FileText size={15} /> Project Details</span>
        <button className="btl-ov-action" onClick={onEditDetails}><Pencil size={12} /> Edit</button>
      </div>
      <div className="btl-ov-details-grid">
        <div style={s.infoCol}>
          <InfoRow label="Brand" value={project.brand || '\u2014'} />
          <InfoRow label="Category" value={project.category || '\u2014'} />
          <InfoRow label="Project Name" value={project.name || '\u2014'} />
          <InfoRow label="Start Date" value={fmtDT(project.start_date)} />
          <InfoRow label="Expected End" value={fmtDT(project.expected_end_date)} />
        </div>
        <div style={s.infoCol}>
          <InfoRow label="Actual End" value={fmtDT(project.actual_end_date)} />
          <InfoRow label="Currency" value={project.currency || 'INR'} />
          <InfoRow label="Status" value={<span style={{ ...s.statusPill, background: meta.bg, color: meta.fg, textTransform: 'capitalize' }}>{STATUS_LABEL[project.status] || project.status}</span>} />
          <InfoRow label="Project Number" value={project.project_number || `#${project.id}`} />
          <InfoRow label="Project Manager" value={primaryManager ? primaryManager.name : '\u2014'} />
        </div>
      </div>
    </div>
  );
}

function NotesCard({ project, onEditNotes }) {
  const noteText = (project.notes || '').trim();
  return (
    <div className="btl-ov-card">
      <div className="btl-ov-cardhead">
        <span className="btl-ov-cardtitle"><Edit3 size={15} /> Notes</span>
        <button className="btl-ov-action" onClick={onEditNotes}><Plus size={12} /> Add Note</button>
      </div>
      <div className="btl-ov-notes-body">
        {noteText ? noteText : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8, color: '#949494', padding: '8px 0' }}>
            <span style={{ fontSize: 13, color: '#6B6B6B' }}>No notes added yet.</span>
            <span style={{ fontSize: 12, color: '#949494' }}>Add context, decisions, or next steps for this project.</span>
          </div>
        )}
      </div>
    </div>
  );
}

function PrintablesTab({ project, reload, setNotice, setError, onProjectPatch, focusPrintableId, onFocusHandled }) {
  const [printables, setPrintables] = useState(() => (Array.isArray(project?.printables) ? project.printables : []));
  const [vendors, setVendors] = useState([]);
  const [vendorsLoading, setVendorsLoading] = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [filters, setFilters] = useState({ category: 'all', vendor: 'all', status: 'all', search: '' });
  const [uploadForm, setUploadForm] = useState({ file: null, category: '', vendor_id: '', notes: '' });
  const [editForm, setEditForm] = useState({ category: '', vendor_id: '', status: '', notes: '', file: null });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setPrintables(Array.isArray(project?.printables) ? project.printables : []);
  }, [project?.printables]);

  useEffect(() => {
    let alive = true;
    setVendorsLoading(true);
    getVendors()
      .then((res) => { if (alive) setVendors(Array.isArray(res.vendors) ? res.vendors : []); })
      .catch((e) => { if (alive) setError(e.message); })
      .finally(() => { if (alive) setVendorsLoading(false); });
    return () => { alive = false; };
  }, [setError]);

  const activeVendors = useMemo(() => vendors.filter((vendor) => vendor.is_active !== false), [vendors]);
  const vendorById = useMemo(() => Object.fromEntries(vendors.map((vendor) => [vendor.id, vendor])), [vendors]);
  const filteredPrintables = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return printables
      .filter((row) => {
        if (filters.category !== 'all' && row.category !== filters.category) return false;
        if (filters.vendor !== 'all' && String(row.vendor_id) !== String(filters.vendor)) return false;
        if (filters.status !== 'all' && row.status !== filters.status) return false;
        if (!query) return true;
        return [row.file_name, row.vendor_name, row.notes, PRINTABLE_CATEGORY_LABEL[row.category]]
          .some((value) => String(value || '').toLowerCase().includes(query));
      })
      .slice()
      .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0) || Number(b.id) - Number(a.id));
  }, [printables, filters]);
  const counts = useMemo(() => printables.reduce((acc, row) => {
    acc.total += 1;
    if (row.vendor_id != null) acc.assigned += 1;
    if (row.status === 'in_production') acc.inProduction += 1;
    if (row.status === 'ready') acc.ready += 1;
    return acc;
  }, { total: 0, assigned: 0, inProduction: 0, ready: 0 }), [printables]);

  useEffect(() => {
    if (!focusPrintableId) return;
    const row = printables.find((item) => Number(item.id) === Number(focusPrintableId));
    if (row) openDetail(row);
    onFocusHandled?.();
  }, [focusPrintableId, printables]);

  function patchRows(next) {
    setPrintables(next);
    onProjectPatch?.({ printables: next });
  }

  function replaceRow(updated) {
    patchRows(printables.map((row) => (Number(row.id) === Number(updated.id) ? { ...row, ...updated } : row)));
  }

  function resetUpload() {
    setUploadForm({ file: null, category: '', vendor_id: '', notes: '' });
  }

  function openUpload() {
    setError('');
    resetUpload();
    setUploadOpen(true);
  }

  function openDetail(row) {
    setError('');
    setDetail(row);
    setEditForm({
      category: row.category || '',
      vendor_id: row.vendor_id ? String(row.vendor_id) : '',
      status: row.status || 'assigned',
      notes: row.notes || '',
      file: null,
    });
  }

  async function uploadPrintable(e) {
    e.preventDefault();
    const fileError = pdfValidationError(uploadForm.file);
    if (fileError) { setError(fileError); return; }
    if (!PRINTABLE_CATEGORY_LABEL[uploadForm.category]) { setError('Please select a valid PDF category.'); return; }
    const vendor = activeVendors.find((item) => String(item.id) === String(uploadForm.vendor_id));
    if (!vendor) { setError('Please select a vendor.'); return; }
    setSaving(true);
    setError('');
    try {
      const payload = new FormData();
      payload.append('image', uploadForm.file);
      payload.append('category', uploadForm.category);
      payload.append('vendor_id', vendor.id);
      payload.append('notes', uploadForm.notes.trim());
      const res = await createProjectPrintable(project.id, payload);
      const next = [res.printable, ...printables];
      patchRows(next);
      setUploadOpen(false);
      resetUpload();
      await reload?.();
      setNotice(`Printable uploaded and assigned to ${res.printable.vendor_name || printableVendorLabel(vendor)}`);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function savePrintable(e) {
    e.preventDefault();
    if (!detail) return;
    if (!PRINTABLE_CATEGORY_LABEL[editForm.category]) { setError('Please select a valid PDF category.'); return; }
    const vendor = activeVendors.find((item) => String(item.id) === String(editForm.vendor_id));
    if (!vendor) { setError('Please select a vendor.'); return; }
    if (!PRINTABLE_STATUS_LABEL[editForm.status]) { setError('Please select a valid printable status.'); return; }
    if (editForm.file) {
      const fileError = pdfValidationError(editForm.file);
      if (fileError) { setError(fileError); return; }
    }
    setSaving(true);
    setError('');
    try {
      let payload;
      if (editForm.file) {
        payload = new FormData();
        payload.append('image', editForm.file);
        payload.append('category', editForm.category);
        payload.append('vendor_id', vendor.id);
        payload.append('status', editForm.status);
        payload.append('notes', editForm.notes.trim());
      } else {
        payload = {
          category: editForm.category,
          vendor_id: vendor.id,
          status: editForm.status,
          notes: editForm.notes.trim(),
        };
      }
      const res = await updateProjectPrintable(project.id, detail.id, payload);
      replaceRow(res.printable);
      setDetail(res.printable);
      setEditForm({
        category: res.printable.category || '',
        vendor_id: res.printable.vendor_id ? String(res.printable.vendor_id) : '',
        status: res.printable.status || 'assigned',
        notes: res.printable.notes || '',
        file: null,
      });
      await reload?.();
      setNotice('Printable updated');
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function removePrintable(row) {
    if (!window.confirm(`Delete printable "${row.file_name}"? Its process step will also be removed.`)) return;
    setDeleting(true);
    setError('');
    try {
      await deleteProjectPrintable(project.id, row.id);
      patchRows(printables.filter((item) => Number(item.id) !== Number(row.id)));
      if (Number(detail?.id) === Number(row.id)) setDetail(null);
      await reload?.();
      setNotice('Printable deleted');
    } catch (error) {
      setError(error.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div style={s.section}>
      <div style={s.sectionHeader}>
        <div>
          <div style={s.sectionTitle}>Printables</div>
          <div style={{ fontSize: 12.5, color: '#858585', marginTop: 2 }}>Upload one PDF per printable, assign a category and vendor, and a process step is created automatically.</div>
        </div>
        <button style={s.primaryBtn} onClick={openUpload} disabled={vendorsLoading}><Upload size={14} /> Upload PDF</button>
      </div>

      <div className="btl-printables-stats">
        {[
          ['Total printables', counts.total],
          ['Assigned', counts.assigned],
          ['In production', counts.inProduction],
          ['Ready', counts.ready],
        ].map(([label, value]) => (
          <div key={label} className="btl-printables-stat">
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <div className="btl-printables-toolbar">
        <input
          className="btl-printables-search"
          style={s.input}
          placeholder="Search PDF name, vendor or notes…"
          value={filters.search}
          onChange={(e) => setFilters((current) => ({ ...current, search: e.target.value }))}
        />
        <select style={{ ...s.input, flex: '0 1 150px' }} value={filters.category} onChange={(e) => setFilters((current) => ({ ...current, category: e.target.value }))}>
          <option value="all">All categories</option>
          {PRINTABLE_CATEGORIES.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
        </select>
        <select style={{ ...s.input, flex: '0 1 170px' }} value={filters.vendor} onChange={(e) => setFilters((current) => ({ ...current, vendor: e.target.value }))}>
          <option value="all">All vendors</option>
          {activeVendors.map((vendor) => <option key={vendor.id} value={vendor.id}>{printableVendorLabel(vendor)}</option>)}
        </select>
        <select style={{ ...s.input, flex: '0 1 150px' }} value={filters.status} onChange={(e) => setFilters((current) => ({ ...current, status: e.target.value }))}>
          <option value="all">All statuses</option>
          {PRINTABLE_STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
        </select>
      </div>

      {printables.length === 0 ? (
        <div className="btl-printables-empty">
          <FileIcon size={28} color="#D95C0B" />
          <div style={{ fontSize: 14, fontWeight: 650, color: '#171717', marginTop: 10 }}>No printables yet</div>
          <div style={{ fontSize: 12.5, color: '#858585', marginTop: 4 }}>Upload a PDF to create the first printable and its process step.</div>
          <button style={{ ...s.primaryBtn, marginTop: 14 }} onClick={openUpload} disabled={vendorsLoading}><Upload size={14} /> Upload PDF</button>
        </div>
      ) : filteredPrintables.length === 0 ? (
        <div style={s.emptyInline}>No printables match the current filters.</div>
      ) : (
        <div className="btl-proj-table-wrap">
          <table className="btl-proj-table" style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>PDF</th>
                <th style={s.th}>Category</th>
                <th style={s.th}>Vendor</th>
                <th style={s.th}>Status</th>
                <th style={s.th}>Uploaded</th>
                <th style={s.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPrintables.map((row) => {
                const meta = printableStatusMeta(row.status);
                const vendorName = row.vendor_name || printableVendorLabel(vendorById[row.vendor_id]);
                return (
                  <tr key={row.id}>
                    <td style={s.td} data-label="PDF">
                      <div className="btl-printables-pdf">
                        <FileIcon size={15} color="#D95C0B" />
                        <a href={row.file_url} target="_blank" rel="noreferrer" className="btl-printables-pdf-name" style={{ color: '#171717', textDecoration: 'none' }}>{row.file_name}</a>
                      </div>
                    </td>
                    <td style={s.td} data-label="Category">{PRINTABLE_CATEGORY_LABEL[row.category] || row.category || '—'}</td>
                    <td style={s.td} data-label="Vendor">{vendorName}</td>
                    <td style={s.td} data-label="Status">
                      <span style={{ display: 'inline-flex', padding: '3px 8px', borderRadius: 999, background: meta.bg, color: meta.fg, fontSize: 10.5, fontWeight: 700 }}>{PRINTABLE_STATUS_LABEL[row.status] || row.status}</span>
                    </td>
                    <td style={s.td} data-label="Uploaded">{fmtDT(row.created_at)}</td>
                    <td style={s.td} data-label="Actions">
                      <div className="btl-printables-actions">
                        <a href={row.file_url} target="_blank" rel="noreferrer" style={s.textBtn}>Open</a>
                        <button type="button" style={s.textBtn} onClick={() => openDetail(row)}><Pencil size={11} /> Edit</button>
                        <button type="button" style={s.iconBtn} onClick={() => removePrintable(row)} disabled={deleting} title="Delete printable"><Trash2 size={12} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {uploadOpen && (
        <div className="btl-proj-modal-overlay" style={s.modalOverlay} onClick={() => { if (!saving) setUploadOpen(false); }}>
          <form className="btl-proj-modal" style={{ ...s.modal, maxWidth: 620 }} onClick={(e) => e.stopPropagation()} onSubmit={uploadPrintable}>
            <div style={s.modalHeader}>
              <div>
                <h3 style={s.modalTitle}>Upload Printable</h3>
                <p style={s.modalSub}>One PDF becomes one printable and one linked process step.</p>
              </div>
              <button type="button" style={s.iconBtn} onClick={() => setUploadOpen(false)} disabled={saving} aria-label="Close"><X size={16} /></button>
            </div>
            <div style={s.form}>
              <Field label="PDF file">
                <input style={s.input} type="file" accept="application/pdf,.pdf" onChange={(e) => setUploadForm((current) => ({ ...current, file: e.target.files?.[0] || null }))} />
                <span style={{ fontSize: 11, color: '#858585', marginTop: 4 }}>{uploadForm.file ? `${uploadForm.file.name} · ${Math.max(1, Math.round(uploadForm.file.size / 1024))} KB` : 'PDF only, up to 15 MB.'}</span>
              </Field>
              <div className="btl-proj-grid2" style={s.grid2}>
                <Field label="Category">
                  <select style={s.input} value={uploadForm.category} onChange={(e) => setUploadForm((current) => ({ ...current, category: e.target.value }))}>
                    <option value="">Select category…</option>
                    {PRINTABLE_CATEGORIES.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
                  </select>
                </Field>
                <Field label="Vendor">
                  <select style={s.input} value={uploadForm.vendor_id} onChange={(e) => setUploadForm((current) => ({ ...current, vendor_id: e.target.value }))}>
                    <option value="">Select vendor…</option>
                    {activeVendors.map((vendor) => <option key={vendor.id} value={vendor.id}>{printableVendorLabel(vendor)}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Notes">
                <textarea style={s.textarea} value={uploadForm.notes} onChange={(e) => setUploadForm((current) => ({ ...current, notes: e.target.value }))} placeholder="Optional instructions for the process step…" />
              </Field>
              <div style={s.modalActions}>
                <button type="button" style={s.ghostBtn} onClick={() => setUploadOpen(false)} disabled={saving}>Cancel</button>
                <button type="submit" style={s.primaryBtn} disabled={saving || vendorsLoading}>{saving ? 'Uploading…' : 'Upload & create step'}</button>
              </div>
            </div>
          </form>
        </div>
      )}

      {detail && (
        <div className="btl-proj-modal-overlay" style={s.modalOverlay} onClick={() => { if (!saving && !deleting) setDetail(null); }}>
          <form className="btl-proj-modal" style={{ ...s.modal, maxWidth: 680 }} onClick={(e) => e.stopPropagation()} onSubmit={savePrintable}>
            <div style={s.modalHeader}>
              <div>
                <h3 style={s.modalTitle}>Printable Details</h3>
                <p style={s.modalSub}>Update the category, vendor, status or replace the PDF without creating a second process step.</p>
              </div>
              <button type="button" style={s.iconBtn} onClick={() => setDetail(null)} disabled={saving || deleting} aria-label="Close"><X size={16} /></button>
            </div>
            <div style={s.form}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 12, border: '1px solid #EAEAEA', borderRadius: 10, background: '#FAFAF9' }}>
                <FileIcon size={22} color="#D95C0B" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <a href={detail.file_url} target="_blank" rel="noreferrer" style={{ fontSize: 13, fontWeight: 650, color: '#171717', textDecoration: 'none', overflowWrap: 'anywhere' }}>{detail.file_name}</a>
                  <div style={{ fontSize: 11.5, color: '#858585', marginTop: 3 }}>
                    Uploaded {fmtDateTime(detail.created_at)}{detail.created_by_name ? ` by ${detail.created_by_name}` : ''}{detail.file_size ? ` · ${Math.max(1, Math.round(detail.file_size / 1024))} KB` : ''}
                  </div>
                </div>
                <a href={detail.file_url} target="_blank" rel="noreferrer" style={{ ...s.ghostBtn, textDecoration: 'none' }}><ExternalLink size={12} /> Open PDF</a>
              </div>
              <div className="btl-proj-grid2" style={s.grid2}>
                <Field label="Category">
                  <select style={s.input} value={editForm.category} onChange={(e) => setEditForm((current) => ({ ...current, category: e.target.value }))}>
                    <option value="">Select category…</option>
                    {PRINTABLE_CATEGORIES.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
                  </select>
                </Field>
                <Field label="Vendor">
                  <select style={s.input} value={editForm.vendor_id} onChange={(e) => setEditForm((current) => ({ ...current, vendor_id: e.target.value }))}>
                    <option value="">Select vendor…</option>
                    {activeVendors.map((vendor) => <option key={vendor.id} value={vendor.id}>{printableVendorLabel(vendor)}</option>)}
                    {editForm.vendor_id && !activeVendors.some((vendor) => String(vendor.id) === String(editForm.vendor_id)) && (
                      <option value={editForm.vendor_id}>{printableVendorLabel(vendorById[editForm.vendor_id])} (current)</option>
                    )}
                  </select>
                </Field>
              </div>
              <div className="btl-proj-grid2" style={s.grid2}>
                <Field label="Status">
                  <select style={s.input} value={editForm.status} onChange={(e) => setEditForm((current) => ({ ...current, status: e.target.value }))}>
                    {PRINTABLE_STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
                  </select>
                </Field>
                <Field label="Replace PDF (optional)">
                  <input style={s.input} type="file" accept="application/pdf,.pdf" onChange={(e) => setEditForm((current) => ({ ...current, file: e.target.files?.[0] || null }))} />
                  <span style={{ fontSize: 11, color: '#858585', marginTop: 4 }}>{editForm.file ? editForm.file.name : 'Leave empty to keep the current PDF.'}</span>
                </Field>
              </div>
              <Field label="Notes">
                <textarea style={s.textarea} value={editForm.notes} onChange={(e) => setEditForm((current) => ({ ...current, notes: e.target.value }))} />
              </Field>
              <div style={s.modalActions}>
                <button type="button" style={s.dangerBtn} onClick={() => removePrintable(detail)} disabled={saving || deleting}>{deleting ? 'Deleting…' : 'Delete printable'}</button>
                <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
                  <button type="button" style={s.ghostBtn} onClick={() => setDetail(null)} disabled={saving || deleting}>Cancel</button>
                  <button type="submit" style={s.primaryBtn} disabled={saving || deleting || vendorsLoading}>{saving ? 'Saving…' : 'Save changes'}</button>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ---------- Process ----------
const printingNamePart = (value) => String(value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const printingVendorName = (vendor) => vendor?.business_name || vendor?.name || `vendor-${vendor?.id || ''}`;
const printingServiceNames = (vendor) => {
  const values = [
    ...(Array.isArray(vendor?.services) ? vendor.services.filter((svc) => svc?.is_active !== false).map((svc) => svc.name) : []),
    ...(Array.isArray(vendor?.services_listing) ? vendor.services_listing : []),
  ];
  const seen = new Set();
  return values.map((value) => String(value || '').trim()).filter((value) => {
    const key = value.toLowerCase();
    if (!value || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};
const makePrintingStepName = (base, vendor, services) => [base, printingVendorName(vendor), ...(Array.isArray(services) ? services : [services])]
  .map(printingNamePart)
  .filter(Boolean)
  .join('-');

function PrintingVendorPicker({ vendors, city, loading, selectedId, selectedServices = [], addMode = false, onSave, busy }) {
  const [hoveredId, setHoveredId] = useState(null);
  const [vendorId, setVendorId] = useState(selectedId || null);
  const seedPicked = () => (addMode ? [] : (selectedServices || []).slice(0, 1))
    .map((service) => ({ vendorId: selectedId, service }))
    .filter((row) => row.vendorId);
  const [picked, setPicked] = useState(seedPicked);
  const selectedKey = (selectedServices || []).join('|');

  useEffect(() => {
    setVendorId(selectedId || null);
    setPicked(seedPicked());
  }, [selectedId, selectedKey]);

  if (loading) return <div style={{ fontSize: 11.5, color: '#858585' }}>Loading printers…</div>;
  if (!vendors.length) {
    return (
      <div style={{ fontSize: 11.5, color: '#B45309', background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 8, padding: '7px 9px' }}>
        No printing vendors{city ? ` in ${city}` : ''} yet. Add one in Vendors.
      </div>
    );
  }

  const chosenVendor = vendorId ? vendors.find((vendor) => Number(vendor.id) === Number(vendorId)) : null;
  const visibleVendors = chosenVendor ? [chosenVendor] : vendors;
  const pickedServices = picked
    .filter((row) => Number(row.vendorId) === Number(vendorId))
    .map((row) => row.service);

  function togglePicked(id, service) {
    setVendorId(id);
    if (!addMode) {
      setPicked([{ vendorId: id, service }]);
      return;
    }
    const switchingVendor = vendorId != null && Number(vendorId) !== Number(id);
    if (switchingVendor) {
      setPicked([{ vendorId: id, service }]);
      return;
    }
    setPicked((rows) => (rows.some((row) => Number(row.vendorId) === Number(id) && row.service === service)
      ? rows.filter((row) => !(Number(row.vendorId) === Number(id) && row.service === service))
      : [...rows, { vendorId: id, service }]));
  }
  function save() {
    if (!chosenVendor || !pickedServices.length || busy) return;
    onSave(chosenVendor, pickedServices);
    if (addMode) {
      setVendorId(null);
      setPicked([]);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ fontSize: 10.5, fontWeight: 700, color: '#858585', textTransform: 'uppercase', letterSpacing: '.03em' }}>
          Printers{city ? ` in ${city}` : ''} — hover a vendor to see services
        </div>
        {chosenVendor && (
          <button type="button" onClick={() => { setVendorId(null); setPicked([]); }} style={{ ...s.smallGhost, marginLeft: 'auto', padding: '3px 7px', fontSize: 10.5 }}>
            Change vendor
          </button>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {visibleVendors.map((vendor) => {
          const services = printingServiceNames(vendor);
          const active = Number(vendorId) === Number(vendor.id);
          const open = hoveredId === vendor.id || active;
          return (
            <div
              key={vendor.id}
              onMouseEnter={() => setHoveredId(vendor.id)}
              onMouseLeave={() => setHoveredId((id) => (id === vendor.id ? null : id))}
              style={{
                border: `1px solid ${active ? '#FF7518' : '#EAEAEA'}`,
                background: active ? '#FFF7ED' : '#fff',
                borderRadius: 10, padding: '7px 9px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                <Printer size={12} color={active ? '#D95C0B' : '#5A5A5A'} />
                <span style={{ fontSize: 12, fontWeight: 650, color: '#171717' }}>{printingVendorName(vendor)}</span>
                {vendor.city && <span style={{ fontSize: 10.5, color: '#858585' }}>· {vendor.city}</span>}
                <span style={{ marginLeft: 'auto', fontSize: 10.5, color: '#858585' }}>{services.length} service{services.length === 1 ? '' : 's'}</span>
                {active && <Check size={12} color="#D95C0B" />}
              </div>
              {open && (
                <div style={{ marginTop: 8 }}>
                  {services.length === 0 ? (
                    <div style={{ fontSize: 11, color: '#B45309' }}>No services listed for this vendor.</div>
                  ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      {services.map((service) => {
                        const pickedFor = picked.some((row) => Number(row.vendorId) === Number(vendor.id) && row.service === service);
                        return (
                          <button
                            key={service}
                            type="button"
                            onClick={() => togglePicked(vendor.id, service)}
                            style={{
                              display: 'inline-flex', alignItems: 'center', gap: 4,
                              padding: '4px 8px', borderRadius: 999, cursor: 'pointer', fontFamily: 'inherit',
                              fontSize: 11, fontWeight: 600,
                              border: `1px solid ${pickedFor ? '#FF7518' : '#EAEAEA'}`,
                              background: pickedFor ? '#FF7518' : '#fff',
                              color: pickedFor ? '#fff' : '#5A5A5A',
                            }}
                          >
                            {service}
                            {pickedFor && <Check size={10} />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {chosenVendor && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
          <span style={{ fontSize: 11, color: '#858585' }}>{pickedServices.length} service{pickedServices.length === 1 ? '' : 's'} selected</span>
          <button type="button" style={{ ...s.primaryBtn, marginLeft: 'auto' }} onClick={save} disabled={!pickedServices.length || busy}>
            <Plus size={12} /> {busy ? 'Saving…' : addMode
              ? `Add ${pickedServices.length} step${pickedServices.length === 1 ? '' : 's'}`
              : 'Update service'}
          </button>
        </div>
      )}
    </div>
  );
}

function ProcessTab({ project, steps, team, financials, reload, setNotice, setError, deliveryProgress, onOpenDeliveries, onOpenPrintable, onOpenPrintables }) {
  const [newStep, setNewStep] = useState('');
  const [requirePayment, setRequirePayment] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [vendors, setVendors] = useState([]);
  const [vendorsLoading, setVendorsLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setVendorsLoading(true);
    getVendors()
      .then((res) => { if (alive) setVendors(Array.isArray(res.vendors) ? res.vendors : []); })
      .catch((e) => { if (alive) setError(e.message); })
      .finally(() => { if (alive) setVendorsLoading(false); });
    return () => { alive = false; };
  }, [setError]);

  const projectCity = String(project.city || '').trim();
  const cityKey = projectCity.toLowerCase();
  const printingVendors = useMemo(() => vendors.filter((vendor) => {
    if (vendor.is_active === false) return false;
    if (cityKey && String(vendor.city || '').trim().toLowerCase() !== cityKey) return false;
    const haystack = [
      vendor.business_name, vendor.name, vendor.category,
      ...(Array.isArray(vendor.services_listing) ? vendor.services_listing : []),
      ...(Array.isArray(vendor.services) ? vendor.services.map((svc) => svc.name) : []),
    ].filter(Boolean).join(' ');
    return /print/i.test(haystack);
  }), [vendors, cityKey]);
  const vendorById = useMemo(() => Object.fromEntries(vendors.map((vendor) => [vendor.id, vendor])), [vendors]);
  const printableById = useMemo(() => Object.fromEntries((Array.isArray(project.printables) ? project.printables : []).map((row) => [row.id, row])), [project.printables]);
  const isPrintingStep = (step) => step?.printable_id == null && /print/i.test(String(step?.name || ''));
  const isPrintingDraft = isPrintingStep({ name: newStep });

  async function addStep(e) {
    e.preventDefault();
    const name = newStep.trim();
    if (!name) return;
    const printing = /print/i.test(name);
    setSaving(true);
    try {
      await createProjectStep(project.id, { name, status: 'pending', payment_required: printing ? requirePayment : false });
      setNewStep('');
      setRequirePayment(false);
      await reload();
      setNotice('Step added');
      if (printing) onOpenPrintables?.();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }
  async function addPrintingSteps(vendor, services) {
    if (!vendor || !services.length) return;
    setSaving(true);
    try {
      for (const service of services) {
        await createProjectStep(project.id, {
          name: makePrintingStepName(newStep, vendor, [service]),
          status: 'pending',
          vendor_id: vendor.id,
          vendor_services: [service],
        });
      }
      setNewStep('');
      await reload();
      setNotice(`${services.length} printing step${services.length === 1 ? '' : 's'} added`);
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }
  const isPrintStep = (step) => /print/i.test(String(step?.name || '')) || step?.printable_id != null;
  // Older steps (or a server that predates the flag) have no payment_required value.
  // Treat those printing steps as requiring payment; only an explicit false opts out.
  const stepNeedsPayment = (step) => step?.payment_required === true || (step?.payment_required == null && isPrintStep(step));
  const vendorPaymentSettled = () => {
    if (!financials) return false;
    const cost = Number(financials.vendor_cost) || 0;
    const paid = Number(financials.vendor_paid) || 0;
    const outstanding = financials.outstanding_vendor != null
      ? Number(financials.outstanding_vendor)
      : cost - paid;
    return outstanding <= 0.005 && (cost > 0 || paid > 0);
  };
  async function updateStatus(step, status) {
    if (status === 'completed' && stepNeedsPayment(step) && !vendorPaymentSettled()) {
      setPaymentOpen(true);
      return;
    }
    try { await updateProjectStep(project.id, step.id, { status }); await reload(); }
    catch (e) { setError(e.message); }
  }
  async function assign(step, memberId) {
    try { await updateProjectStep(project.id, step.id, { assigned_to: memberId ? Number(memberId) : null }); await reload(); }
    catch (e) { setError(e.message); }
  }
  async function saveVendorService(step, vendor, services) {
    const service = services[0];
    if (!vendor || !service) return;
    try {
      const base = String(step.name || '').split('-')[0].trim() || 'printing';
      await updateProjectStep(project.id, step.id, {
        vendor_id: vendor.id,
        vendor_services: [service],
        name: makePrintingStepName(base, vendor, [service]),
      });
      await reload();
      setNotice('Preferred printer service updated');
    } catch (e) { setError(e.message); }
  }
  async function remove(step) {
    if (!window.confirm(`Remove step "${step.name}"?`)) return;
    try { await deleteProjectStep(project.id, step.id); await reload(); setNotice('Step removed'); }
    catch (e) { setError(e.message); }
  }
  async function move(step, dir) {
    const idx = steps.findIndex((s) => s.id === step.id);
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= steps.length) return;
    const ordered = [...steps];
    [ordered[idx], ordered[targetIdx]] = [ordered[targetIdx], ordered[idx]];
    try { await reorderProjectSteps(project.id, ordered.map((s) => s.id)); await reload(); }
    catch (e) { setError(e.message); }
  }

  const completed = steps.filter((s) => s.status === 'completed').length;
  const pct = steps.length ? Math.round((completed / steps.length) * 100) : 0;
  const dp = deliveryProgress || {};
  const hasDelivery = Number(dp.stops) > 0;
  const isDeliveryStep = (step) => /deliver/i.test(String(step?.name || '')) || step?.delivery_id != null;
  const openDeliveries = () => onOpenDeliveries?.();

  return (
      <div style={{ ...s.section, borderTop: 'none', paddingTop: 0 }}>
        {hasDelivery && (
          <div className="btl-del-process-summary" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12, padding: '9px 12px', background: '#F7F7F8', border: '1px solid #EAEAEA', borderRadius: 10 }}>
            <span style={{ fontSize: 12.5, fontWeight: 650, color: '#171717' }}>Delivery — {dp.delivered || 0}/{dp.stops} locations delivered</span>
            <span style={{ fontSize: 11.5, color: '#5A5A5A' }}>{dp.routes || 0} routes</span>
            <span style={{ fontSize: 11.5, color: '#5A5A5A' }}>{dp.in_transit || 0} in transit</span>
            <button style={{ ...s.ghostBtn, marginLeft: 'auto' }} onClick={openDeliveries}>View Deliveries</button>
          </div>
        )}
        {/* Header + progress */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#171717' }}>Project process</div>
            <div style={{ fontSize: 12, color: '#858585', marginTop: 2 }}>{completed} of {steps.length} steps completed</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 160, height: 8, background: '#F1F1F2', borderRadius: 999, overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg,#FF7518,#F59E0B)', borderRadius: 999, transition: 'width .3s' }} />
            </div>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#FF7518', minWidth: 34, textAlign: 'right' }}>{pct}%</span>
          </div>
        </div>

        {/* Horizontal stepper */}
        {steps.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0, overflowX: 'auto', padding: '16px 4px 8px', background: '#F7F7F8', borderRadius: 12, border: '1px solid #F1F1F2' }}>
            {steps.map((step, i) => {
              const m = stepMeta(step.status);
              const assignee = team.find((t) => t.id === step.assigned_to);
              const printer = step.vendor_id ? vendorById[step.vendor_id] : null;
              const delivery = isDeliveryStep(step);
              const printable = step.printable_id != null ? printableById[step.printable_id] : null;
              const isPrint = /print/i.test(String(step.name || ''));
              const canOpen = delivery || isPrint || !!printable;
              const openLinked = delivery ? openDeliveries : ((isPrint || printable) ? () => onOpenPrintables?.() : undefined);
              const printableCategory = printable ? (PRINTABLE_CATEGORY_LABEL[printable.category] || printable.category) : '';
              return (
                <React.Fragment key={step.id}>
                  <div
                    role={canOpen ? 'button' : undefined}
                    tabIndex={canOpen ? 0 : undefined}
                    onClick={openLinked}
                    onKeyDown={canOpen ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLinked?.(); } } : undefined}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, minWidth: 110, flex: '0 0 auto', padding: '0 8px', ...(canOpen ? { cursor: 'pointer', borderRadius: 10 } : {}) }}
                  >
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: m.bg, color: m.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 16, border: `2px solid ${m.fg}22`, boxShadow: '0 2px 6px rgba(0,0,0,.06)' }}>{m.icon}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#171717', textAlign: 'center', lineHeight: 1.3 }}>{step.name}</div>
                    <div style={{ fontSize: 10.5, color: m.fg, textTransform: 'capitalize', fontWeight: 600 }}>{step.status.replace('_', ' ')}</div>
                    {printableCategory && <div style={{ fontSize: 10.5, color: '#5A5A5A' }}>{printableCategory}</div>}
                    {assignee && <div style={{ fontSize: 10.5, color: '#FF7518' }}>{assignee.name}</div>}
                    {printer && <div style={{ fontSize: 10.5, color: '#5A5A5A' }}>{printer.business_name || printer.name}</div>}
                    {step.due_date && <div style={{ fontSize: 10.5, color: '#B45309' }}>Due {fmtDT(step.due_date)}</div>}
                    {canOpen && <div style={{ fontSize: 10, fontWeight: 700, color: '#FF7518' }}>Open</div>}
                  </div>
                  {i < steps.length - 1 && (
                    <div style={{ flex: 1, height: 2, background: step.status === 'completed' ? '#10B981' : '#EAEAEA', marginTop: 19, minWidth: 24, borderRadius: 999 }} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {/* Add step */}
        {!project.primary_project_manager_id ? (
          <div style={{ padding: '12px 14px', background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 12, color: '#B45309', fontSize: 13, fontWeight: 500 }}>
            Assign a project manager first — only the assigned manager can create process steps.
          </div>
        ) : (
          <form onSubmit={addStep} style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '12px 14px', background: '#fff', border: '1px solid #EAEAEA', borderRadius: 12 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <input style={{ ...s.input, flex: 1, minWidth: 200, border: 'none', outline: 'none', background: 'transparent' }} placeholder="New step name…" value={newStep} onChange={(e) => setNewStep(e.target.value)} />
              <button type="submit" style={s.primaryBtn} disabled={saving || !newStep.trim()}><Plus size={14} /> Add step</button>
            </div>
            {/print/i.test(newStep) && (
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#5A5A5A', cursor: 'pointer' }}>
                <input type="checkbox" checked={requirePayment} onChange={(e) => setRequirePayment(e.target.checked)} />
                Must the vendor payment be completed before this printing step can be marked done?
              </label>
            )}
          </form>
        )}

        {steps.length === 0 ? (
          <div style={{ ...s.emptyInline, padding: 24, textAlign: 'center', background: '#fff', border: '1px dashed #EAEAEA', borderRadius: 12 }}>No process steps yet. Add steps above to track execution.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {steps.map((step, i) => {
              const m = stepMeta(step.status);
              const delivery = isDeliveryStep(step);
              const printer = step.vendor_id ? vendorById[step.vendor_id] : null;
              const printable = step.printable_id != null ? printableById[step.printable_id] : null;
              const isPrint = /print/i.test(String(step.name || ''));
              const canOpen = delivery || isPrint || !!printable;
              const openLinked = delivery ? openDeliveries : ((isPrint || printable) ? () => onOpenPrintables?.() : undefined);
              const printableCategory = printable ? (PRINTABLE_CATEGORY_LABEL[printable.category] || printable.category) : '';
              const printableMeta = printable ? printableStatusMeta(printable.status) : null;
              const printerServices = printer ? printingServiceNames(printer) : [];
              const stepServices = Array.isArray(step.vendor_services) && step.vendor_services.length
                ? step.vendor_services
                : printerServices.filter((service) => printingNamePart(step.name).includes(`-${printingNamePart(service)}`));
              return (
                <div className="btl-proj-step-row" key={step.id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 14, border: '1px solid #EAEAEA', borderRadius: 12, background: '#fff', boxShadow: '0 1px 2px rgba(22,22,22,.02)' }}>
                  <div style={{ width: 34, height: 34, borderRadius: '50%', background: m.bg, color: m.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{m.icon}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span
                        role={canOpen ? 'button' : undefined}
                        tabIndex={canOpen ? 0 : undefined}
                        onClick={openLinked}
                        onKeyDown={canOpen ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLinked?.(); } } : undefined}
                        style={{ fontSize: 14, fontWeight: 600, color: '#171717', ...(canOpen ? { cursor: 'pointer', color: '#D95C0B' } : {}) }}
                      >{step.name}</span>
                      {delivery && <button style={{ ...s.ghostBtn, padding: '3px 8px', fontSize: 10.5 }} onClick={openDeliveries} title="Open deliveries">Open deliveries</button>}
                      {(isPrint || printable) && <button style={{ ...s.ghostBtn, padding: '3px 8px', fontSize: 10.5 }} onClick={() => onOpenPrintables?.()} title="Open printables">Open printables</button>}
                      {printableCategory && (
                        <span style={{ padding: '3px 7px', borderRadius: 999, background: '#F7F7F8', color: '#5A5A5A', fontSize: 10.5, fontWeight: 600 }}>
                          {printableCategory}
                        </span>
                      )}
                      {printableMeta && (
                        <span style={{ padding: '3px 7px', borderRadius: 999, background: printableMeta.bg, color: printableMeta.fg, fontSize: 10.5, fontWeight: 700 }}>
                          {PRINTABLE_STATUS_LABEL[printable.status] || printable.status}
                        </span>
                      )}
                      {printer && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 7px', borderRadius: 999, background: '#FFF7ED', border: '1px solid #FED7AA', color: '#D95C0B', fontSize: 10.5, fontWeight: 600 }}>
                          <Printer size={10} /> {printer.business_name || printer.name}
                        </span>
                      )}
                      {stepServices.map((service) => (
                        <span key={service} style={{ padding: '3px 7px', borderRadius: 999, background: '#F5F5F5', color: '#5A5A5A', fontSize: 10.5, fontWeight: 600 }}>
                          {service}
                        </span>
                      ))}
                    </div>
                    {step.description && <div style={{ fontSize: 12.5, color: '#858585', marginTop: 2 }}>{step.description}</div>}
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 8 }}>
                      <select style={s.smallSelect} value={step.status} onChange={(e) => updateStatus(step, e.target.value)}>
                        {STEP_STATUSES.map((st) => <option key={st} value={st}>{st.replace('_', ' ')}</option>)}
                      </select>
                      <select style={s.smallSelect} value={step.assigned_to || ''} onChange={(e) => assign(step, e.target.value)}>
                        <option value="">Unassigned</option>
                        {team.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                      </select>
                      {step.due_date && <span style={{ fontSize: 11.5, color: '#B45309' }}>Due {fmtDT(step.due_date)}</span>}
                      {stepNeedsPayment(step) && step.status !== 'completed' && !vendorPaymentSettled() && (
                        <span style={{ fontSize: 11.5, color: '#B45309' }}>Vendor payment pending</span>
                      )}
                    </div>                    {isPrintingStep(step) && (
                      <div style={{ marginTop: 10 }}>
                        <PrintingVendorPicker
                          vendors={printingVendors}
                          city={projectCity}
                          loading={vendorsLoading}
                          selectedId={step.vendor_id}
                          selectedServices={stepServices.slice(0, 1)}
                          onSave={(vendor, services) => saveVendorService(step, vendor, services)}
                          busy={saving}
                        />
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                    <button style={s.iconBtn} onClick={() => move(step, -1)} disabled={i === 0} title="Move up"><ArrowUp size={12} /></button>
                    <button style={s.iconBtn} onClick={() => move(step, 1)} disabled={i === steps.length - 1} title="Move down"><ArrowDown size={12} /></button>
                    {step.printable_id == null && <button style={s.iconBtn} onClick={() => remove(step)} title="Remove"><Trash2 size={12} /></button>}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {paymentOpen && (
          <PaymentModal
            project={project}
            onClose={() => setPaymentOpen(false)}
            onSaved={() => { setPaymentOpen(false); reload(); setNotice('Payment recorded — approve it in your UPI app to settle it'); }}
          />
        )}
      </div>
  );
}

// ---------- Proposal ----------
function ProposalTab({ project, proposals, reload, setNotice, setError }) {
  const [creating, setCreating] = useState(false);
  const [lines, setLines] = useState([{ service: '', description: '', quantity: 1, unit: 'unit', unit_price: 0 }]);
  const [terms, setTerms] = useState('');
  const [taxRate, setTaxRate] = useState(18);
  const [saving, setSaving] = useState(false);

  async function create(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const subtotal = lines.reduce((sum, l) => sum + (Number(l.quantity) || 0) * (Number(l.unit_price) || 0), 0);
      const tax = subtotal * (Number(taxRate) || 0) / 100;
      await createProjectProposal(project.id, { line_items: lines.map((l) => ({ ...l, quantity: Number(l.quantity) || 0, unit_price: Number(l.unit_price) || 0 })), terms, status: 'draft', tax_rate: Number(taxRate) || 0, tax, total: subtotal + tax });
      setCreating(false);
      setLines([{ service: '', description: '', quantity: 1, unit: 'unit', unit_price: 0 }]);
      setTerms('');
      setTaxRate(18);
      await reload();
      setNotice('Proposal created');
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }
  async function approve(id) {
    if (!window.confirm('Approve this proposal?')) return;
    try { await approveProposal(id); await reload(); setNotice('Proposal approved'); }
    catch (e) { setError(e.message); }
  }
  async function removeProposal(id) {
    if (!window.confirm('Delete this proposal?')) return;
    try { await deleteProposal(id); await reload(); setNotice('Proposal deleted'); }
    catch (e) { setError(e.message); }
  }
  function shareProposalPdf(proposal) {
    const win = window.open('', '_blank');
    if (!win) return;
    const rows = (proposal.line_items || []).map((li) => "<tr><td>" + (li.service || li.name || '') + "</td><td>" + (li.quantity || 0) + " " + (li.unit || '') + "</td><td>" + inr(li.unit_price || 0) + "</td><td>" + inr((Number(li.quantity) || 0) * (Number(li.unit_price) || 0)) + "</td></tr>").join('');
    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${proposal.proposal_number || 'Proposal'}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: Inter, "Segoe UI", Arial, sans-serif; color: #171717; background: #FFFFFF; margin: 0; padding: 40px; }
    .page { max-width: 820px; margin: 0 auto; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .mark { width: 42px; height: 42px; border-radius: 10px; background: #FF7518; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 22px; }
    .brand-name { font-size: 22px; font-weight: 800; letter-spacing: -0.4px; }
    .brand-name span { color: #FF7518; }
    .brand-tag { font-size: 11px; color: #858585; text-transform: uppercase; letter-spacing: 1.2px; margin-top: 2px; }
    .doc-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; padding-bottom: 24px; border-bottom: 2px solid #FF7518; margin-bottom: 28px; }
    .doc-type { font-size: 28px; font-weight: 800; letter-spacing: -0.6px; margin: 0; }
    .doc-no { font-size: 12px; color: #858585; margin-top: 6px; }
    .meta-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 24px; margin-bottom: 28px; }
    .meta-item label { display: block; font-size: 10px; text-transform: uppercase; letter-spacing: 1.1px; color: #858585; font-weight: 700; margin-bottom: 4px; }
    .meta-item div { font-size: 13px; font-weight: 600; color: #171717; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0 24px; }
    th { background: #FFF4EA; color: #D95C0B; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; padding: 10px 12px; text-align: left; border-bottom: 1px solid #F9D7BC; }
    td { padding: 10px 12px; font-size: 12px; border-bottom: 1px solid #F1F1F2; color: #171717; }
    td.right, th.right { text-align: right; }
    .total-row { display: flex; justify-content: flex-end; margin-top: 8px; }
    .total-box { min-width: 260px; border-top: 2px solid #FF7518; padding-top: 12px; text-align: right; }
    .total-label { font-size: 11px; text-transform: uppercase; letter-spacing: 1.1px; color: #858585; font-weight: 700; }
    .total-value { font-size: 22px; font-weight: 800; color: #FF7518; margin-top: 4px; }
    .terms { margin-top: 28px; padding: 16px; background: #F7F7F8; border: 1px solid #EAEAEA; border-radius: 8px; font-size: 12px; color: #5A5A5A; line-height: 1.6; white-space: pre-wrap; }
    .footer { margin-top: 36px; padding-top: 16px; border-top: 1px solid #EAEAEA; font-size: 11px; color: #858585; display: flex; justify-content: space-between; gap: 12px; }
    @media print { body { padding: 24px; } }
  </style>
</head>
<body>
  <div class="page">
    <div class="doc-head">
      <div class="brand">
        <div class="mark">B</div>
        <div>
          <div class="brand-name"><img src="/btlbro-logo.png" alt="BTLbro" style={{ height: 28, width: "auto", objectFit: "contain" }} /></div>
          <div class="brand-tag">Hyperlocal Marketing Agency</div>
        </div>
      </div>
      <div style="text-align:right;">
        <div class="doc-type">Proposal</div>
        <div class="doc-no">${proposal.proposal_number || ''} - Version ${proposal.version || 1}</div>
        <div class="doc-no">${STATUS_LABEL[proposal.status] || proposal.status || ''}</div>
      </div>
    </div>
    <div class="meta-grid">
      <div class="meta-item"><label>Project</label><div>${project.name || ''}</div></div>
      <div class="meta-item"><label>Brand</label><div>${project.brand || ''}</div></div>
      <div class="meta-item"><label>Project number</label><div>${project.project_number || '#' + project.id}</div></div>
      <div class="meta-item"><label>Status</label><div>${STATUS_LABEL[project.status] || project.status || ''}</div></div>
    </div>
    <table>
      <thead><tr><th>Service</th><th>Qty</th><th class="right">Unit price</th><th class="right">Total</th></tr></thead>
      <tbody>${rows || "<tr><td colspan='4'>No line items</td></tr>"}</tbody>
    </table>
    <div class="total-row"><div class="total-box"><div class="total-label">Subtotal</div><div style="font-size:14px;font-weight:600;margin-top:4px;">${inr(proposal.subtotal || 0)}</div><div class="total-label" style="margin-top:10px;">GST (${proposal.tax_rate || 0}%)</div><div style="font-size:14px;font-weight:600;margin-top:4px;">${inr(proposal.tax || 0)}</div><div class="total-label" style="margin-top:10px;">Total proposal value</div><div class="total-value">${inr(proposal.total || 0)}</div></div></div>
    ${proposal.terms ? '<div class="terms"><strong>Terms and conditions</strong><br/>' + proposal.terms + '</div>' : ''}
    <div class="footer"><span>Generated by BTLbro</span><span>${new Date().toLocaleString('en-IN')}</span></div>
  </div>
  <script>window.onload = function () { window.print(); };</script>
</body>
</html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
  }
  function addLine() { setLines((l) => [...l, { service: '', description: '', quantity: 1, unit: 'unit', unit_price: 0 }]); }
  function removeLine(i) { setLines((l) => l.filter((_, idx) => idx !== i)); }
  function updateLine(i, key, value) { setLines((l) => l.map((row, idx) => idx === i ? { ...row, [key]: value } : row)); }

  const subtotal = lines.reduce((s, l) => s + (Number(l.quantity) || 0) * (Number(l.unit_price) || 0), 0);

  return (
    <div style={s.section}>
      <div style={s.sectionHeader}>
        <div style={s.sectionTitle}>Proposals</div>
        <button style={s.primaryBtn} onClick={() => setCreating((v) => !v)}><Plus size={14} /> {creating ? 'Cancel' : 'New proposal'}</button>
      </div>

      {creating && (
        <form onSubmit={create} style={s.proposalForm}>
          <div className="btl-proj-line-header" style={s.lineHeader}>
            <span>Service</span><span>Description</span><span>Qty</span><span>Unit</span><span>Unit price</span><span></span>
          </div>
          {lines.map((l, i) => (
            <div key={i} className="btl-proj-line-row" style={s.lineRow}>
              <input style={s.input} placeholder="Service" value={l.service} onChange={(e) => updateLine(i, 'service', e.target.value)} />
              <input style={s.input} placeholder="Description" value={l.description} onChange={(e) => updateLine(i, 'description', e.target.value)} />
              <input style={s.input} type="number" value={l.quantity} onChange={(e) => updateLine(i, 'quantity', e.target.value)} />
              <input style={s.input} value={l.unit} onChange={(e) => updateLine(i, 'unit', e.target.value)} />
              <input style={s.input} type="number" value={l.unit_price} onChange={(e) => updateLine(i, 'unit_price', e.target.value)} />
              <button type="button" style={s.iconBtn} onClick={() => removeLine(i)} disabled={lines.length === 1}><Trash2 size={12} /></button>
            </div>
          ))}
          <button type="button" style={s.ghostBtn} onClick={addLine}><Plus size={12} /> Add line</button>
          <div style={s.proposalTotal}>Subtotal: {inr(subtotal)}</div>
          <Field label="GST (%)">
            <input style={s.input} type="number" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} />
          </Field>
          <div style={s.proposalTotal}>GST: {inr(subtotal * (Number(taxRate) || 0) / 100)}</div>
          <div style={s.proposalTotal}>Total: {inr(subtotal + subtotal * (Number(taxRate) || 0) / 100)}</div>
          <Field label="Terms & conditions">
            <textarea style={s.textarea} value={terms} onChange={(e) => setTerms(e.target.value)} />
          </Field>
          <div style={s.modalActions}>
            <button type="button" style={s.ghostBtn} onClick={() => setCreating(false)}>Cancel</button>
            <button type="submit" style={s.primaryBtn} disabled={saving}>{saving ? 'Creating…' : 'Create proposal'}</button>
          </div>
        </form>
      )}

      {proposals.length === 0 ? (
        <div style={s.emptyInline}>No proposals yet.</div>
      ) : (
        <div style={s.listStack}>
          {proposals.map((p) => (
            <div key={p.id} style={s.card2}>
              <div style={s.card2Header}>
                <div>
                  <div style={s.card2Title}>Proposal v{p.version} {p.is_current ? '(current)' : ''}</div>
                  <div style={s.card2Sub}>{p.proposal_number} · {STATUS_LABEL[p.status] || p.status} · Total {inr(p.total)}</div>
                </div>
                <div style={s.card2Actions}>
                  <button style={s.ghostBtn} onClick={() => shareProposalPdf(p)}>Share as PDF</button>
                  {p.status !== 'approved' && <button style={s.primaryBtn} onClick={() => approve(p.id)}>Approve</button>}
                  <button style={s.dangerBtn} onClick={() => removeProposal(p.id)}>Delete</button>
                </div>
              </div>
              {(p.line_items || []).length > 0 && (
                <table style={s.table}>
                  <thead>
                    <tr>
                      <th style={s.th}>Service</th><th style={s.th}>Qty</th><th style={s.th}>Unit price</th><th style={s.th}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.line_items.map((li, i) => (
                      <tr key={i}>
                        <td style={s.td}>{li.service || li.name}</td>
                        <td style={s.td}>{li.quantity} {li.unit}</td>
                        <td style={s.td}>{inr(li.unit_price)}</td>
                        <td style={s.td}>{inr((Number(li.quantity) || 0) * (Number(li.unit_price) || 0))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {p.terms && <div style={s.terms}><strong>Terms:</strong> {p.terms}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Vendors / PO ----------
function VendorsTab({ project, pos, financials }) {
  return (
    <div style={s.section}>
      <div style={s.sectionTitle}>Linked purchase orders</div>
      {pos.length === 0 ? (
        <div style={s.emptyInline}>No purchase orders linked to this project yet. Create a PO and set project_id = {project.id}.</div>
      ) : (
        <div className="btl-proj-table-wrap">
          <table className="btl-proj-table" style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>PO #</th><th style={s.th}>Vendor</th><th style={s.th}>Amount</th><th style={s.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {pos.map((po) => (
                <tr key={po.id}>
                  <td style={s.td} data-label="PO #">{po.po_number}</td>
                  <td style={s.td} data-label="Vendor">{po.vendor_name || `Vendor #${po.vendor_id}`}</td>
                  <td style={s.td} data-label="Amount">{inr(po.total)}</td>
                  <td style={s.td} data-label="Status">{po.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {financials && (
        <div style={s.finGrid}>
          <FinStat label="Project value" value={inr(financials.project_value)} />
          <FinStat label="Invoiced" value={inr(financials.invoiced)} />
          <FinStat label="Received" value={inr(financials.received)} />
          <FinStat label="Outstanding (customer)" value={inr(financials.outstanding_customer)} accent="#DC2626" />
          <FinStat label="Vendor cost" value={inr(financials.vendor_cost)} />
          <FinStat label="Vendor paid" value={inr(financials.vendor_paid)} />
          <FinStat label="Outstanding (vendor)" value={inr(financials.outstanding_vendor)} accent="#D95C0B" />
          <FinStat label="Gross margin" value={inr(financials.gross_margin)} accent="#059669" />
        </div>
      )}
    </div>
  );
}

// ---------- Invoices ----------
function InvoicesTab({ project, invoices, reload, setNotice, setError, createOpen, setCreateOpen }) {
  const [internalCreating, setInternalCreating] = useState(false);
  const creating = createOpen !== undefined ? createOpen : internalCreating;
  const setCreating = setCreateOpen || setInternalCreating;
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState([{ description: '', qty: 1, rate: 0 }]);
  const [form, setForm] = useState({
    client_name: '', client_email: '', client_address: '',
    invoice_date: new Date().toISOString().slice(0, 10), due_date: '',
    currency: 'INR', tax_rate: 18, discount: 0, status: 'draft', notes: '', terms: 'Payment due within 15 days.',
  });

  const subtotal = items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0);
  const taxAmount = subtotal * (Number(form.tax_rate) || 0) / 100;
  const total = subtotal + taxAmount - (Number(form.discount) || 0);

  function updateItem(i, key, val) { setItems((arr) => arr.map((it, idx) => idx === i ? { ...it, [key]: val } : it)); }
  function addItem() { setItems((arr) => [...arr, { description: '', qty: 1, rate: 0 }]); }
  function removeItem(i) { setItems((arr) => arr.length > 1 ? arr.filter((_, idx) => idx !== i) : arr); }

  async function create(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await createProjectInvoice(project.id, {
        amount: subtotal, tax: taxAmount, discount: Number(form.discount) || 0, total,
        status: form.status, due_date: form.due_date || null, notes: form.notes,
        currency: form.currency, invoice_date: form.invoice_date,
        client_name: form.client_name, client_email: form.client_email, client_address: form.client_address,
        line_items: items.map((it) => ({ description: it.description, qty: Number(it.qty) || 0, rate: Number(it.rate) || 0, amount: (Number(it.qty) || 0) * (Number(it.rate) || 0) })),
        tax_rate: Number(form.tax_rate) || 0, terms: form.terms,
      });
      setCreating(false);
      setItems([{ description: '', qty: 1, rate: 0 }]);
      setForm({ client_name: '', client_email: '', client_address: '', invoice_date: new Date().toISOString().slice(0, 10), due_date: '', currency: 'INR', tax_rate: 18, discount: 0, status: 'draft', notes: '', terms: 'Payment due within 15 days.' });
      await reload();
      setNotice('Invoice created');
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }

  async function issue(id) {
    try { await issueInvoice(id); await reload(); setNotice('Invoice issued'); }
    catch (e) { setError(e.message); }
  }
  async function removeInvoice(id) {
    if (!window.confirm('Delete this invoice?')) return;
    try { await deleteInvoice(id); await reload(); setNotice('Invoice deleted'); }
    catch (e) { setError(e.message); }
  }

  function printInvoice(inv) {
    const lineItems = Array.isArray(inv.line_items) && inv.line_items.length ? inv.line_items : [{ description: 'Services', qty: 1, rate: inv.amount, amount: inv.amount }];
    const rows = lineItems.map((li) => `
      <tr>
        <td style="padding:8px;border-bottom:1px solid #eee;">${li.description || ''}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${li.qty || 0}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">${inr(li.rate)}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">${inr(li.amount)}</td>
      </tr>`).join('');
    const html = `<!DOCTYPE html>
<html>
<head>
  <title>${inv.invoice_number}</title>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; }
    body { font-family: Inter, "Segoe UI", Arial, sans-serif; color: #171717; background: #FFFFFF; margin: 0; padding: 40px; }
    .page { max-width: 820px; margin: 0 auto; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .mark { width: 42px; height: 42px; border-radius: 10px; background: #FF7518; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 22px; }
    .brand-name { font-size: 22px; font-weight: 800; letter-spacing: -0.4px; }
    .brand-name span { color: #FF7518; }
    .brand-tag { font-size: 11px; color: #858585; text-transform: uppercase; letter-spacing: 1.2px; margin-top: 2px; }
    .doc-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; padding-bottom: 24px; border-bottom: 2px solid #FF7518; margin-bottom: 28px; }
    .doc-type { font-size: 28px; font-weight: 800; letter-spacing: -0.6px; margin: 0; }
    .doc-no { font-size: 12px; color: #858585; margin-top: 6px; }
    .status { display: inline-block; margin-top: 8px; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; background: #FFF4EA; color: #D95C0B; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
    .block label { display: block; font-size: 10px; text-transform: uppercase; letter-spacing: 1.1px; color: #858585; font-weight: 700; margin-bottom: 6px; }
    .block div { font-size: 13px; color: #171717; line-height: 1.5; }
    .block .name { font-weight: 700; font-size: 14px; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0 20px; }
    th { background: #FFF4EA; color: #D95C0B; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; padding: 10px 12px; text-align: left; border-bottom: 1px solid #F9D7BC; }
    td { padding: 10px 12px; font-size: 12px; border-bottom: 1px solid #F1F1F2; color: #171717; }
    th.right, td.right { text-align: right; }
    .totals { display: flex; justify-content: flex-end; margin-top: 8px; }
    .totals-box { min-width: 300px; }
    .totals-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 12px; color: #5A5A5A; }
    .totals-row.grand { border-top: 2px solid #FF7518; margin-top: 8px; padding-top: 10px; font-size: 15px; font-weight: 800; color: #FF7518; }
    .notes { margin-top: 20px; font-size: 12px; color: #5A5A5A; line-height: 1.6; }
    .notes strong { color: #171717; }
    .footer { margin-top: 36px; padding-top: 16px; border-top: 1px solid #EAEAEA; font-size: 11px; color: #858585; display: flex; justify-content: space-between; gap: 12px; }
    @media print { body { padding: 24px; } }
  </style>
</head>
<body>
  <div class="page">
    <div class="doc-head">
      <div class="brand">
        <div class="mark">B</div>
        <div>
          <div class="brand-name"><img src="/btlbro-logo.png" alt="BTLbro" style={{ height: 28, width: "auto", objectFit: "contain" }} /></div>
          <div class="brand-tag">Hyperlocal Marketing Agency</div>
        </div>
      </div>
      <div style="text-align:right;">
        <div class="doc-type">Invoice</div>
        <div class="doc-no">${inv.invoice_number}</div>
        <div class="status">${inv.status || 'draft'}</div>
      </div>
    </div>
    <div class="grid">
      <div class="block">
        <label>Bill to</label>
        <div class="name">${inv.client_name || project.brand || ''}</div>
        <div>${inv.client_email || ''}</div>
        <div style="white-space:pre-wrap;">${inv.client_address || ''}</div>
      </div>
      <div class="block">
        <label>From</label>
        <div class="name"><img src="/btlbro-logo.png" alt="BTLbro" style="height:24px;width:auto;object-fit:contain;" /></div>
        <div>Hyperlocal Marketing Agency</div>
        <div>Invoice date: ${fmtDT(inv.invoice_date || inv.created_at)}</div>
        <div>Due date: ${fmtDT(inv.due_date)}</div>
      </div>
    </div>
    <table>
      <thead><tr><th>Description</th><th class="right">Qty</th><th class="right">Rate</th><th class="right">Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="totals">
      <div class="totals-box">
        <div class="totals-row"><span>Subtotal</span><span>${inr(inv.amount)}</span></div>
        <div class="totals-row"><span>Tax (${inv.tax_rate || 0}%)</span><span>${inr(inv.tax)}</span></div>
        <div class="totals-row"><span>Discount</span><span>-${inr(inv.discount)}</span></div>
        <div class="totals-row grand"><span>Total (${inv.currency || 'INR'})</span><span>${inr(inv.total)}</span></div>
      </div>
    </div>
    ${inv.notes ? '<div class="notes"><strong>Notes</strong><br/>' + inv.notes + '</div>' : ''}
    ${inv.terms ? '<div class="notes"><strong>Terms</strong><br/>' + inv.terms + '</div>' : ''}
    <div class="footer"><span>Generated by BTLbro</span><span>${new Date().toLocaleString('en-IN')}</span></div>
  </div>
  <script>window.onload = function () { window.print(); };</script>
</body>
</html>`;
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); }, 300);
  }

  const totalInvoiced = invoices.reduce((s, i) => s + (Number(i.total) || 0), 0);

  return (
    <div style={s.section}>
      <div style={s.sectionHeader}>
        <div style={s.sectionTitle}>Invoices</div>
        <button style={s.primaryBtn} onClick={() => setCreating((v) => !v)}><Plus size={14} /> {creating ? 'Cancel' : 'New invoice'}</button>
      </div>

      {creating && (
        <div className="btl-proj-modal-overlay" style={s.modalOverlay} onClick={() => { if (!saving) setCreating(false); }}>
          <form className="btl-proj-modal" style={{ ...s.modal, width: 720, maxWidth: '96vw' }} onClick={(e) => e.stopPropagation()} onSubmit={create}>
            <div style={s.modalHeader}>
              <div>
                <h3 style={s.modalTitle}>Create Invoice</h3>
                <p style={s.modalSub}>Raise an invoice for this project.</p>
              </div>
              <button type="button" style={s.iconBtn} onClick={() => setCreating(false)} aria-label="Close"><X size={16} /></button>
            </div>
            <div style={s.form}>
          <div className="btl-proj-grid2" style={s.grid2}>
            <Field label="Client name"><input style={s.input} value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} required /></Field>
            <Field label="Client email"><input style={s.input} type="email" value={form.client_email} onChange={(e) => setForm({ ...form, client_email: e.target.value })} /></Field>
          </div>
          <Field label="Client address"><textarea style={s.textarea} value={form.client_address} onChange={(e) => setForm({ ...form, client_address: e.target.value })} /></Field>
          <div className="btl-proj-grid3" style={s.grid3}>
            <Field label="Invoice date"><input style={s.input} type="date" value={form.invoice_date} onChange={(e) => setForm({ ...form, invoice_date: e.target.value })} /></Field>
            <Field label="Due date"><input style={s.input} type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} /></Field>
            <Field label="Currency"><input style={s.input} value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} /></Field>
          </div>
          <div style={s.sectionTitle}>Line items</div>
          {items.map((it, i) => (
            <div key={i} className="btl-proj-line-row" style={s.lineRow}>
              <input style={s.input} placeholder="Description" value={it.description} onChange={(e) => updateItem(i, 'description', e.target.value)} />
              <input style={s.input} type="number" placeholder="Qty" value={it.qty} onChange={(e) => updateItem(i, 'qty', e.target.value)} />
              <input style={s.input} type="number" placeholder="Rate" value={it.rate} onChange={(e) => updateItem(i, 'rate', e.target.value)} />
              <span style={{ fontSize: 12, fontWeight: 600 }}>{inr((Number(it.qty) || 0) * (Number(it.rate) || 0))}</span>
              <button type="button" style={s.iconBtn} onClick={() => removeItem(i)} disabled={items.length === 1}><Trash2 size={12} /></button>
            </div>
          ))}
          <button type="button" style={s.ghostBtn} onClick={addItem}><Plus size={12} /> Add line</button>
          <div className="btl-proj-grid3" style={s.grid3}>
            <Field label="Tax rate (%)"><input style={s.input} type="number" value={form.tax_rate} onChange={(e) => setForm({ ...form, tax_rate: e.target.value })} /></Field>
            <Field label="Discount (₹)"><input style={s.input} type="number" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} /></Field>
            <Field label="Status">
              <select style={s.input} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {['draft', 'issued', 'partially_paid', 'paid', 'overdue', 'cancelled'].map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
            </Field>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 16, fontSize: 13, fontWeight: 600 }}>
            <span>Subtotal {inr(subtotal)}</span>
            <span>Tax {inr(taxAmount)}</span>
            <span>Total {inr(total)}</span>
          </div>
          <Field label="Notes"><textarea style={s.textarea} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
          <Field label="Terms"><textarea style={s.textarea} value={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.value })} /></Field>
              <div style={s.modalActions}>
                <button type="button" style={s.ghostBtn} onClick={() => setCreating(false)}>Cancel</button>
                <button type="submit" style={s.primaryBtn} disabled={saving || !form.client_name.trim() || items.every((it) => !it.description.trim())}>{saving ? 'Creating…' : 'Create invoice'}</button>
              </div>
            </div>
          </form>
        </div>
      )}

      {invoices.length === 0 ? (
        <div style={s.emptyInline}>No invoices yet.</div>
      ) : (
        <>
          <div className="btl-proj-table-wrap">
            <table className="btl-proj-table" style={s.table}>
              <thead>
                <tr>
                  <th style={s.th}>Invoice</th><th style={s.th}>Date</th><th style={s.th}>Client</th><th style={s.th}>Amount</th><th style={s.th}>Status</th><th style={s.th}></th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td style={s.td} data-label="Invoice">{inv.invoice_number}</td>
                    <td style={s.td} data-label="Date">{fmtDT(inv.invoice_date || inv.created_at)}</td>
                    <td style={s.td} data-label="Client">{inv.client_name || '—'}</td>
                    <td style={s.td} data-label="Amount">{inr(inv.total)}</td>
                    <td style={s.td} data-label="Status">{inv.status}</td>
                    <td style={s.td} data-label="Actions">
                      <div style={{ display: 'flex', gap: 6 }}>
                        {inv.status === 'draft' && <button style={s.ghostBtn} onClick={() => issue(inv.id)}>Issue</button>}
                        <button style={s.ghostBtn} onClick={() => printInvoice(inv)}>Print / PDF</button>
                        <button style={s.dangerBtn} onClick={() => removeInvoice(inv.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={s.invSummary}>
            <span>Total invoiced {inr(totalInvoiced)}</span>
          </div>
        </>
      )}
    </div>
  );
}

// ---------- Payments ----------
function PaymentsTab({ project, invoices, reload, setNotice, setError, paymentRefresh = 0, onPaymentRecorded }) {
  const [saving, setSaving] = useState(false);
  const [recordOpen, setRecordOpen] = useState(false);
  const [refs, setRefs] = useState({});
  const totalInvoiced = invoices.reduce((s, i) => s + (Number(i.total) || 0), 0);
  const totalPaid = invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + (Number(i.total) || 0), 0);
  const outstanding = totalInvoiced - totalPaid;

  async function markPaid(inv) {
    setSaving(true);
    try {
      await updateInvoice(inv.id, { status: 'paid', paid_at: new Date().toISOString(), notes: refs[inv.id] ? `${inv.notes || ''}\nPayment ref: ${refs[inv.id]}`.trim() : inv.notes });
      await reload();
      setNotice('Payment recorded');
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }

  return (
    <div style={s.section}>
      <div style={s.sectionHeader}>
        <div style={s.sectionTitle}>Payments</div>
      </div>
      <div style={s.finGrid}>
        <FinStat label="Total invoiced" value={inr(totalInvoiced)} />
        <FinStat label="Total paid" value={inr(totalPaid)} accent="#059669" />
        <FinStat label="Outstanding" value={inr(outstanding)} accent="#DC2626" />
      </div>
      <ProjectPaymentBreakdown projectId={project.id} refreshKey={paymentRefresh} onRecord={() => setRecordOpen(true)} />
      {invoices.length === 0 ? (
        <div style={s.emptyInline}>No invoices yet. Create invoices to track payments.</div>
      ) : (
        <div className="btl-proj-table-wrap">
          <table className="btl-proj-table" style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>Invoice</th><th style={s.th}>Client</th><th style={s.th}>Amount</th><th style={s.th}>Status</th><th style={s.th}>Payment ref</th><th style={s.th}></th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td style={s.td} data-label="Invoice">{inv.invoice_number}</td>
                  <td style={s.td} data-label="Client">{inv.client_name || '—'}</td>
                  <td style={s.td} data-label="Amount">{inr(inv.total)}</td>
                  <td style={s.td} data-label="Status">{inv.status}</td>
                  <td style={s.td} data-label="Ref">
                    {inv.status !== 'paid' && (
                      <input style={{ ...s.input, height: 28, fontSize: 12 }} placeholder="Ref / UTR" value={refs[inv.id] || ''} onChange={(e) => setRefs({ ...refs, [inv.id]: e.target.value })} />
                    )}
                  </td>
                  <td style={s.td} data-label="Actions">
                    {inv.status !== 'paid' && (
                      <button style={s.primaryBtn} disabled={saving} onClick={() => markPaid(inv)}>Mark paid</button>
                    )}
                    {inv.status === 'paid' && <span style={{ color: '#059669', fontWeight: 600, fontSize: 12 }}>Paid</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {recordOpen && (
        <PaymentModal
          project={project}
          onClose={() => setRecordOpen(false)}
          onSaved={() => { onPaymentRecorded?.(); reload(); setNotice('Payment recorded — approve it in your UPI app to settle it'); }}
        />
      )}
    </div>
  );
}

// ---------- Activity ----------
function ActivityTab({ project, activity, reload, setNotice, setError }) {
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  async function add(e) {
    e.preventDefault();
    if (!msg.trim()) return;
    setSaving(true);
    try {
      await addProjectActivity(project.id, { message: msg.trim(), type: 'note' });
      setMsg('');
      await reload();
      setNotice('Note added');
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }

  return (
    <div style={s.section}>
      <div style={s.sectionTitle}>Activity timeline</div>
      <form onSubmit={add} style={s.inlineForm}>
        <input style={s.input} placeholder="Add a note…" value={msg} onChange={(e) => setMsg(e.target.value)} />
        <button type="submit" style={s.primaryBtn} disabled={saving || !msg.trim()}><Plus size={14} /> Add</button>
      </form>
      {activity.length === 0 ? (
        <div style={s.emptyInline}>No activity yet.</div>
      ) : (
        <div style={s.timeline}>
          {activity.map((a) => (
            <div key={a.id} style={s.timelineItem}>
              <div style={s.timelineDot} />
              <div style={s.timelineBody}>
                <div style={s.timelineMsg}>{a.message}</div>
                <div style={s.timelineMeta}>{a.type} · {fmtDateTime(a.created_at)}{a.actor_id ? ` · user #${a.actor_id}` : ''}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (<div style={s.field}><label style={s.label}>{label}</label>{children}</div>);
}
function InfoRow({ label, value }) {
  return (
    <div className="btl-ov-info-row">
      <span className="btl-ov-info-label">{label}</span>
      <span className="btl-ov-info-value">{value}</span>
    </div>
  );
}
function InfoCol({ children }) {
  return <div style={s.infoCol}>{children}</div>;
}
function KpiCard({ label, value, tone, icon: Icon }) {
  const tones = {
    accent: { fg: '#D95C0B', bg: '#FFF2E6' },
    success: { fg: '#059669', bg: '#ECFDF5' },
    neutral: { fg: '#161616', bg: '#F3F1EC' },
  };
  const t = tones[tone] || tones.neutral;
  return (
    <div className="btl-ov-kpi">
      <div className="btl-ov-kpi-ic" style={{ background: t.bg, color: t.fg }}>{Icon ? <Icon size={20} /> : null}</div>
      <div className="btl-ov-kpi-body">
        <div className="btl-ov-kpi-label">{label}</div>
        <div className="btl-ov-kpi-value" style={{ color: tone === 'success' ? t.fg : '#161616' }}>{value}</div>
      </div>
    </div>
  );
}
function FinStat({ label, value, accent }) {
  return (<div style={s.finStat}><div style={s.finLabel}>{label}</div><div style={{ ...s.finValue, color: accent || '#171717' }}>{value}</div></div>);
}
const s = {
  wrap: { display: 'flex', flexDirection: 'column', gap: 14 },
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' },
  pageTitle: { margin: 0, fontSize: 20, fontWeight: 700, letterSpacing: '-0.025em', color: '#171717' },
  pageSub: { margin: '3px 0 0', fontSize: 12.5, color: '#858585' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' },
  headerLeft: { minWidth: 0 },
  titleRow: { display: 'flex', alignItems: 'center', gap: 8, color: '#171717' },
  title: { margin: 0, fontSize: 21, fontWeight: 700, color: '#171717', letterSpacing: '-0.2px' },
  sub: { margin: '4px 0 0', color: '#858585', fontSize: 12.5 },
  headerActions: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0, textAlign: 'right' },
  primaryBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, height: 36, padding: '0 14px', borderRadius: 8, border: '1px solid transparent', background: '#FF7518', color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer', boxShadow: '0 1px 3px rgba(255,117,24,0.2)' },
  ghostBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, height: 36, padding: '0 12px', borderRadius: 8, border: '1px solid #EAEAEA', background: '#fff', color: '#5A5A5A', fontWeight: 500, fontSize: 13, cursor: 'pointer' },
  dangerBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, height: 32, padding: '0 10px', borderRadius: 8, border: '1px solid #FECACA', background: '#FEF2F2', color: '#DC2626', fontWeight: 500, fontSize: 12, cursor: 'pointer' },
  iconBtn: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 6, border: '1px solid #EAEAEA', background: '#fff', color: '#5A5A5A', cursor: 'pointer', flexShrink: 0 },
  error:  { display: 'flex', alignItems: 'center', gap: 6, background: '#FEF2F2', color: '#DC2626', fontSize: 13, padding: '9px 12px', borderRadius: 8 },
  notice: { display: 'flex', alignItems: 'center', gap: 6, background: '#ECFDF5', color: '#059669', fontSize: 13, padding: '9px 12px', borderRadius: 8 },
  filterRow: { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' },
  navbar: {},
  navDivider: { width: 1, height: 22, background: '#E1DCD2', flexShrink: 0 },
  navTabs: { minWidth: 0 },
  searchBox: { display: 'flex', alignItems: 'center', gap: 6, background: '#fff', border: '1px solid #EAEAEA', borderRadius: 8, padding: '0 10px', flex: '1 1 240px', maxWidth: 360 },
  searchInput: { border: 'none', outline: 'none', height: 36, fontSize: 13, flex: 1, background: 'transparent' },
  statusTabs: { display: 'flex', gap: 4, flexWrap: 'wrap' },
  tabBtn: { display: 'inline-flex', alignItems: 'center', gap: 5, height: 32, padding: '0 10px', borderRadius: 8, border: '1px solid #EAEAEA', background: '#fff', color: '#5A5A5A', fontWeight: 500, fontSize: 12, cursor: 'pointer' },
  tabBtnActive: { background: '#FF7518', color: '#fff', borderColor: '#FF7518' },
  tabCount: { fontSize: 10, opacity: 0.8, background: 'rgba(0,0,0,0.08)', padding: '1px 5px', borderRadius: 999 },
  layout: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16, alignItems: 'start' },
  listCol: { display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '72vh', overflowY: 'auto', paddingRight: 2 },
  detailCol: { minWidth: 0 },
  card: { textAlign: 'left', background: '#fff', border: '1px solid #EAEAEA', borderRadius: 10, padding: '14px 16px', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 7, boxShadow: '0 1px 2px rgba(23,23,23,0.04)', transition: 'border-color .14s, box-shadow .14s' },
  cardActive: { borderColor: '#FF7518', background: '#FFF7ED', boxShadow: '0 2px 10px rgba(255,117,24,0.10)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  cardBrand: { fontSize: 10.5, textTransform: 'uppercase', letterSpacing: 1.1, color: '#858585', fontWeight: 700 },
  statusPill: { display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10.5, fontWeight: 600, padding: '3px 9px', borderRadius: 999, textTransform: 'capitalize' },
  cardName: { fontSize: 14, fontWeight: 650, color: '#171717', lineHeight: 1.35 },
  cardMetaRow: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  cardMeta: { fontSize: 12, color: '#858585' },
  cardFoot: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 },
  cardDate: { fontSize: 11, color: '#B8B3A8' },
  empty: { padding: 32, textAlign: 'center', color: '#858585', fontSize: 13, background: '#fff', border: '1px dashed #EAEAEA', borderRadius: 10 },
  emptyDetail: { padding: 48, textAlign: 'center', color: '#858585', fontSize: 13, background: '#fff', border: '1px dashed #EAEAEA', borderRadius: 12, display: 'flex', flexDirection: 'column', alignItems: 'center' },
  emptyInline: { fontSize: 12, color: '#858585', padding: '8px 0' },
  detail: { background: '#fff', border: '1px solid #EAEAEA', borderRadius: 12, padding: 22, display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 },
  breadcrumb: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#858585' },
  breadcrumbItem: { color: '#858585' },
  breadcrumbCurrent: { color: '#171717', fontWeight: 600 },
  detailHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap' },
  detailBrandRow: { display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 },
  detailBrandChip: { width: 42, height: 42, borderRadius: 11, background: '#FFF4EA', border: '1px solid #F9D7BC', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  detailBrandFill: { width: 30, height: 30, borderRadius: 8, background: '#FF7518', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 12 },
  detailBrandText: { minWidth: 0 },
  detailBrandLine: { fontSize: 10.5, color: '#858585', fontWeight: 700, letterSpacing: 1.1, textTransform: 'uppercase' },
  moreBtn: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: 8, border: '1px solid #EAEAEA', background: '#fff', color: '#5A5A5A', cursor: 'pointer' },
  detailBrand: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.2, color: '#858585', fontWeight: 700 },
  detailTitle: { margin: '3px 0 0', fontSize: 25, fontWeight: 700, color: '#171717', letterSpacing: '-0.4px' },
  detailSubRow: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 8 },
  headerTopRow: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 },
  editIconBtn: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 34, height: 34, borderRadius: 9, border: '1px solid transparent', background: '#FF7518', color: '#fff', cursor: 'pointer', boxShadow: '0 1px 3px rgba(255,117,24,0.25)', flexShrink: 0, transition: 'background .14s, box-shadow .14s' },
  detailMeta: { fontSize: 12, color: '#858585' },
  headerCreated: { display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: 5, fontSize: 12, color: '#858585', lineHeight: 1.3 },
  kpiRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 },
  kpiCell: { background: '#fff', padding: '14px 16px' },
  kpiLabel: { fontSize: 10.5, textTransform: 'uppercase', letterSpacing: 1.1, color: '#858585', fontWeight: 600 },
  kpiValue: { fontSize: 22, fontWeight: 700, marginTop: 6, letterSpacing: '-0.2px' },
  tabBar: { display: 'flex', gap: 4, flexWrap: 'wrap', padding: 4, background: '#F7F7F8', borderRadius: 10, border: '1px solid #F1F1F2', overflowX: 'auto' },
  tabBtn2: { display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 10px', borderRadius: 8, border: '1px solid transparent', background: 'transparent', color: '#858585', fontSize: 12, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap' },
  tabBtn2Active: { background: '#fff', color: '#171717', borderColor: '#EAEAEA', fontWeight: 600 },
  tabContent: { paddingTop: 4 },
  overview: { display: 'flex', flexDirection: 'column', gap: 14 },
  overviewTop: { },
  overviewTwoCol: { display: 'grid', gridTemplateColumns: 'minmax(0, 1.65fr) minmax(280px, .95fr)', gap: 14, alignItems: 'start' },
  leftCol: { display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 },
  rightCol: { display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 },
  accentDot: { width: 6, height: 6, borderRadius: 999, background: '#FF7518', display: 'inline-block', flexShrink: 0 },
  teamSection: { display: 'flex', flexDirection: 'column', gap: 8 },
  teamSubLabel: { fontSize: 10.5, textTransform: 'uppercase', letterSpacing: .9, color: '#858585', fontWeight: 700 },
  assignBtn: { alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 6, height: 30, padding: '0 10px', borderRadius: 8, border: '1px solid #EAEAEA', background: '#fff', color: '#FF7518', fontWeight: 600, fontSize: 12, cursor: 'pointer', marginTop: 2 },
  quickActionBtn: { display: 'inline-flex', alignItems: 'center', gap: 7, minHeight: 34, padding: '0 11px', borderRadius: 8, border: '1px solid #EAEAEA', background: '#fff', color: '#5A5A5A', fontWeight: 500, fontSize: 12, cursor: 'pointer' },
  printableList: { display: 'flex', flexDirection: 'column', gap: 2 },
  progressWrap: { display: 'flex', alignItems: 'center', gap: 10, padding: '0 2px' },
  progressLabel: { minWidth: 32, textAlign: 'right', fontSize: 11, fontWeight: 700, color: '#5A5A5A' },
  detailGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0 32px' },
  infoCol: { display: 'flex', flexDirection: 'column', minWidth: 0 },
  panel: { background: '#fff', border: '1px solid #EAEAEA', borderRadius: 10, padding: 16, display: 'flex', flexDirection: 'column', gap: 11 },
  panelTitle: { fontSize: 14, fontWeight: 700, color: '#171717' },
  panelTitleRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  detailList: { display: 'flex', flexDirection: 'column' },
  detailRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 18, padding: '9px 0', borderBottom: '1px solid #F1F1F2' },
  detailLabel: { fontSize: 11.5, color: '#858585' },
  detailValue: { fontSize: 12.5, color: '#171717', fontWeight: 600, textAlign: 'right' },
  teamEmpty: { display: 'flex', alignItems: 'center', gap: 10 },
  avatarEmpty: { width: 36, height: 36, borderRadius: 50, border: '1.5px dashed #D6D3D1', color: '#B8B3A8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, flexShrink: 0 },
  teamEmptyText: { fontSize: 13, color: '#858585' },
  managerRow: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: { width: 36, height: 36, borderRadius: 50, background: '#FF7518', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, flexShrink: 0 },
  avatarSm: { width: 26, height: 26, borderRadius: 50, background: '#EAEAEA', color: '#5A5A5A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 10, flexShrink: 0 },
  managerName: { fontSize: 14, fontWeight: 600, color: '#171717' },
  managerRole: { fontSize: 12, color: '#858585' },
  subLabel: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, color: '#858585', fontWeight: 600, marginBottom: 4 },
  avatarStack: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  avatarChip: { display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: '#F7F7F8', border: '1px solid #EAEAEA', borderRadius: 999 },
  avatarName: { fontSize: 12.5, color: '#5A5A5A' },
  ghostBtnSm: { alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 6, height: 32, padding: '0 12px', borderRadius: 8, border: '1px solid #EAEAEA', background: '#fff', color: '#5A5A5A', fontWeight: 500, fontSize: 12.5, cursor: 'pointer' },
  addManagerBtn: { alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', color: '#FF7518', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, padding: 0, marginTop: 8 },
  textBtn: { display: 'inline-flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', color: '#FF7518', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, padding: 0 },
  mutedItalic: { color: '#858585', fontStyle: 'italic' },
  printableRow: { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid #F1F1F2' },
  listCount: { fontSize: 11, color: '#858585', textAlign: 'center', padding: '6px 0 0' },
  linkBtn: { background: 'none', border: 'none', color: '#FF7518', cursor: 'pointer', fontSize: 12, fontWeight: 600, padding: 0 },
  textBlock: { fontSize: 14, color: '#5A5A5A', lineHeight: 1.6, whiteSpace: 'pre-wrap', maxWidth: 780 },
  quickActions: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  section: { display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 10, borderTop: '1px solid #F1F1F2' },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 14, fontWeight: 700, color: '#171717', letterSpacing: 0.2 },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  grid3: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 },
  field: { display: 'flex', flexDirection: 'column' },
  label: { fontSize: 12, fontWeight: 600, color: '#5A5A5A', marginBottom: 4 },
  input: { height: 38, borderRadius: 8, border: '1.5px solid #EAEAEA', padding: '0 12px', fontSize: 13, outline: 'none', width: '100%', boxSizing: 'border-box', fontFamily: 'inherit', background: '#fff' },
  textarea: { minHeight: 72, borderRadius: 8, border: '1.5px solid #EAEAEA', padding: '8px 12px', fontSize: 13, outline: 'none', width: '100%', boxSizing: 'border-box', fontFamily: 'inherit', resize: 'vertical' },
  smallSelect: { height: 30, borderRadius: 6, border: '1px solid #EAEAEA', padding: '0 8px', fontSize: 12, background: '#fff' },
  printableGrid: { display: 'flex', flexDirection: 'column', gap: 6 },
  printableCard: { display: 'flex', alignItems: 'center', gap: 10, padding: 10, border: '1px solid #F1F1F2', borderRadius: 8, background: '#fff' },
  printableIcon: { width: 34, height: 34, borderRadius: 8, background: '#F7F7F8', border: '1px solid #EAEAEA', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  printableInfo: { flex: 1, minWidth: 0 },
  printableName: { fontSize: 13, color: '#2563EB', textDecoration: 'none', fontWeight: 500, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  printableType: { fontSize: 10, color: '#858585', marginTop: 1 },
  uploadBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, height: 30, padding: '0 10px', borderRadius: 8, border: '1px dashed #EAEAEA', background: '#F7F7F8', color: '#5A5A5A', fontWeight: 500, fontSize: 12, cursor: 'pointer' },
  saveRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid #F1F1F2', flexWrap: 'wrap', gap: 8 },
  saveHint: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(20,18,16,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20, backdropFilter: 'blur(2px)' },
  modal: { background: '#fff', borderRadius: 14, padding: 22, width: 560, maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.18)' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 },
  modalTitle: { margin: 0, fontSize: 18, fontWeight: 700, color: '#171717' },
  modalSub: { margin: '2px 0 0', fontSize: 12, color: '#858585' },
  modalActions: { display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 },
  form: { display: 'flex', flexDirection: 'column', gap: 10 },
  inlineForm: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
  progressTrack: { height: 6, background: '#F1F1F2', borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: '100%', background: '#FF7518', borderRadius: 999, transition: 'width .3s' },
  stepList: { display: 'flex', flexDirection: 'column', gap: 8 },
  stepRow: { display: 'flex', gap: 12, alignItems: 'flex-start', padding: 14, border: '1px solid #F1F1F2', borderRadius: 10, background: '#F7F7F8' },
  stepOrder: { width: 28, height: 28, borderRadius: 50, background: '#EAEAEA', color: '#5A5A5A', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  stepBody: { flex: 1, minWidth: 0 },
  stepName: { fontSize: 14, fontWeight: 600, color: '#171717' },
  stepDesc: { fontSize: 12.5, color: '#858585', marginTop: 2 },
  stepMeta: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 8 },
  stepDue: { fontSize: 11.5, color: '#B45309' },
  stepActions: { display: 'flex', gap: 4 },
  stepper: { display: 'flex', alignItems: 'flex-start', gap: 4, overflowX: 'auto', padding: '12px 0' },
  stepNode: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, minWidth: 100, flex: '0 0 auto' },
  stepCircle: { width: 36, height: 36, borderRadius: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 15 },
  stepNodeName: { fontSize: 12, fontWeight: 600, color: '#171717', textAlign: 'center' },
  stepNodeStatus: { fontSize: 11, color: '#858585', textTransform: 'capitalize' },
  stepNodeAssignee: { fontSize: 11, color: '#FF7518' },
  stepNodeDue: { fontSize: 11, color: '#B45309' },
  stepConnector: { flex: 1, height: 2, background: '#EAEAEA', marginTop: 17, minWidth: 24 },
  proposalForm: { display: 'flex', flexDirection: 'column', gap: 8, padding: 12, border: '1px solid #F1F1F2', borderRadius: 10, background: '#F7F7F8' },
  lineHeader: { display: 'grid', gridTemplateColumns: '1.2fr 1.6fr 0.6fr 0.8fr 0.9fr 32px', gap: 6, fontSize: 10, textTransform: 'uppercase', color: '#858585', fontWeight: 600 },
  lineRow: { display: 'grid', gridTemplateColumns: '1.2fr 1.6fr 0.6fr 0.8fr 0.9fr 32px', gap: 6, alignItems: 'center' },
  proposalTotal: { fontSize: 13, fontWeight: 600, color: '#171717', textAlign: 'right' },
  listStack: { display: 'flex', flexDirection: 'column', gap: 8 },
  card2: { border: '1px solid #F1F1F2', borderRadius: 10, padding: 12, background: '#F7F7F8' },
  card2Header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  card2Title: { fontSize: 13, fontWeight: 600, color: '#171717' },
  card2Sub: { fontSize: 11, color: '#858585', marginTop: 2 },
  card2Actions: { display: 'flex', gap: 6 },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 12, marginTop: 8 },
  th: { textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid #EAEAEA', color: '#858585', fontWeight: 600, fontSize: 10, textTransform: 'uppercase' },
  td: { padding: '6px 8px', borderBottom: '1px solid #F1F1F2' },
  tableWrap: { overflowX: 'auto' },
  terms: { fontSize: 11, color: '#5A5A5A', marginTop: 6, padding: 8, background: '#fff', borderRadius: 6, border: '1px solid #F1F1F2' },
  finGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginTop: 10 },
  finStat: { background: '#F7F7F8', border: '1px solid #F1F1F2', borderRadius: 8, padding: 10 },
  finLabel: { fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, color: '#858585', fontWeight: 600 },
  finValue: { fontSize: 15, fontWeight: 700, marginTop: 2 },
  timeline: { display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 },
  timelineItem: { display: 'flex', gap: 10, alignItems: 'flex-start' },
  timelineDot: { width: 8, height: 8, borderRadius: 50, background: '#FF7518', marginTop: 6, flexShrink: 0 },
  timelineBody: { flex: 1 },
  timelineMsg: { fontSize: 13, color: '#171717' },
  timelineDate: { fontSize: 11, color: '#858585', marginBottom: 2 },
  timelineActor: { fontSize: 11, color: '#858585', marginTop: 2 },
  timelineMeta: { fontSize: 10, color: '#858585', marginTop: 2 },
  invSummary: { fontSize: 12, color: '#858585', marginTop: 8, textAlign: 'right' },
};
