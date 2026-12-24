import React, { useState, useRef, useEffect } from 'react';
import {
  LayoutDashboard, CreditCard, MapPin, Upload, FileSpreadsheet,
  BarChart3, Settings as SettingsIcon, Users, Palette, LogOut,
  Shield, Globe, Target, MessageSquare, MessageCircle, Camera, Wallet, Tags,
  PanelLeftClose, PanelLeftOpen, Building2, Truck, X, FolderKanban, ChevronDown, ClipboardList,
} from 'lucide-react';
import { hasFeature } from '../permissions.js';

const ROLES = {
  member:         { label: 'Member',        color: '#FF7518' },
  recee:          { label: 'Recee Team',    color: '#0D9488' },
  recee_manager:  { label: 'Recee Manager', color: '#0F766E' },
  bd_executive:   { label: 'BD Executive',  color: '#2563EB' },
  ops_executive:  { label: 'Ops Executive', color: '#7C3AED' },
  manager:        { label: 'Manager',       color: '#8A2BE2' },
  bdm:            { label: 'BDM',           color: '#059669' },
  ops_manager:    { label: 'Ops Manager',   color: '#D97706' },
  super_admin:    { label: 'Super Admin',   color: '#171717' },
};

const SIDEBAR_W           = 244;
const SIDEBAR_COLLAPSED_W = 64;

export default function Sidebar({ staff, activeTabId, onNavigate, onLogout, collapsed, onToggleCollapse, open, onClose }) {
  const role     = staff?.role || 'member';
  const roleMeta = ROLES[role] || ROLES.member;
  const isCollapsed = !!collapsed;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDoc = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [menuOpen]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, feature: 'dashboard' },
    { id: 'leads',     label: 'Leads',     icon: Target,          feature: 'leads' },
    { id: 'orders',    label: 'Orders',    icon: CreditCard,      feature: 'orders' },
    { id: 'payments',  label: 'Payments',  icon: Wallet,          feature: 'payments' },
    { id: 'chat',      label: 'Team Chat', icon: MessageSquare,   feature: 'team_chat' },
    { id: 'accounts',  label: 'Accounts',  icon: Wallet,          feature: 'accounts' },
    { id: 'vendors',   label: 'Vendors',   icon: Truck,           feature: 'vendors' },
    { id: 'brands',    label: 'Brands',    icon: Building2,       feature: 'brands' },
    { id: 'categories',label: 'Categories',icon: Tags,            feature: 'categories' },
    { id: 'projects',  label: 'Projects',  icon: FolderKanban,    feature: 'projects' },
    { id: 'workflow',  label: 'Project Console', icon: ClipboardList, feature: 'projects' },
    { id: 'team',      label: 'Team',      icon: Users,           feature: 'team' },
    { id: 'locations', label: 'Locations', icon: MapPin,          feature: 'locations' },
    { id: 'website',   label: 'Website',   icon: Globe,           feature: 'website' },
    { id: 'uploads',   label: 'Uploads',   icon: Upload,          feature: 'uploads' },
    { id: 'drive',     label: 'Google Drive', icon: FileSpreadsheet, feature: 'google_drive' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3,       feature: 'analytics' },
    { id: 'surveys',   label: 'Site Surveys', icon: Camera,       feature: 'site_surveys' },
    { id: 'settings',  label: 'Settings',  icon: SettingsIcon,    feature: 'settings' },
  ].filter((n) => hasFeature(staff, n.feature));

  // On mobile the drawer always shows labels regardless of collapse state.
  const mini = isCollapsed && !open;
  const W    = mini ? SIDEBAR_COLLAPSED_W : SIDEBAR_W;

  return (
    <aside
      className="admin-sidebar"
      data-open={open ? 'true' : 'false'}
      style={{ width: W, flexShrink: 0 }}
    >
      {/* ── Top: brand + collapse toggle ── */}
      <div style={s.topRow}>
        <div style={{ ...s.brand, justifyContent: mini ? 'center' : 'flex-start' }}>
          <span style={s.brandMark}>B</span>
          {!mini && (
            <div>
              <div style={s.brandName}><img src='/btlbro-logo.png' alt='BTLbro' style={{ height: 28, width: 'auto', objectFit: 'contain' }} /></div>
              <div style={s.brandTag}>CRM Admin</div>
            </div>
          )}
        </div>
        {!mini && (
          <button
            className="admin-collapse-btn"
            onClick={onToggleCollapse}
            style={s.collapseBtn}
            title="Collapse sidebar"
          >
            <PanelLeftClose size={16} />
          </button>
        )}
      </div>

      {/* Mobile close button — only rendered while drawer is open. */}
      {open && (
        <button
          className="admin-sidebar-close"
          onClick={onClose}
          aria-label="Close menu"
        >
          <X size={16} />
        </button>
      )}

      {/* Collapsed-state: expand button centred below brand mark. */}
      {isCollapsed && !open && (
        <div style={s.collapsedToggleWrap}>
          <button
            className="admin-collapse-btn"
            onClick={onToggleCollapse}
            style={s.collapseBtnCentered}
            title="Expand sidebar"
          >
            <PanelLeftOpen size={16} />
          </button>
        </div>
      )}

      {/* ── Staff card ── */}
      {!mini && (
        <div style={s.staffCard}>
          <div style={s.staffAvatar}>
            {staff.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={s.staffName}>{staff.name}</div>
            <div style={s.staffRole}>{roleMeta.label}</div>
          </div>
        </div>
      )}

      {/* Collapsed-state: avatar only. */}
      {isCollapsed && !open && (
        <div
          style={s.collapsedAvatar}
          title={`${staff.name} — ${roleMeta.label}`}
        >
          {staff.name?.charAt(0).toUpperCase() || 'U'}
        </div>
      )}

      {/* ── Navigation ── */}
      <nav style={s.nav}>
        {/* Group label — only when expanded. */}
        {!mini && <div style={s.navGroupLabel}>Navigation</div>}

        {navItems.map((item) => {
          const Icon     = item.icon;
          const isActive = item.id === activeTabId;
          return (
            <button
              key={item.id}
              className="admin-nav-item"
              onClick={() => { onNavigate(item.id); onClose?.(); }}
              title={mini ? item.label : undefined}
              aria-current={isActive ? 'page' : undefined}
              style={{
                ...s.navItem,
                justifyContent: mini ? 'center' : 'flex-start',
                padding: mini ? '10px 0' : '10px 14px',
                ...(isActive ? s.navItemActive : {}),
              }}
            >
              <Icon size={16} style={{ flexShrink: 0 }} />
              {!mini && <span style={s.navLabel}>{item.label}</span>}
              {/* Active indicator dot on the right edge — collapsed mode. */}
              {mini && isActive && <span style={s.activeDot} />}
            </button>
          );
        })}
      </nav>

      {/* ── Bottom: role info + sign out ── */}
      <div style={s.bottomSection}>
        {!mini && (
          <div style={s.sidebarFoot}>
            <Shield size={12} style={{ marginRight: 6, opacity: 0.6 }} />
            <span>{roleMeta.label} access</span>
          </div>
        )}

        {/* Recee role gets a contextual menu instead of a plain sign-out. */}
        {role === 'recee' && (
          <div ref={menuRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="admin-logout-btn"
              style={{ ...s.logoutBtn, justifyContent: mini ? 'center' : 'flex-start', color: '#0D9488' }}
              title="Menu"
            >
              <Camera size={16} style={{ flexShrink: 0 }} />
              {!mini && (
                <>
                  <span style={s.logoutLabel}>{staff?.name || 'Recee'}</span>
                  <ChevronDown size={13} style={{ marginLeft: 'auto' }} />
                </>
              )}
            </button>
            {menuOpen && (
              <div style={s.receeMenu}>
                {[
                  { icon: ClipboardList, label: 'Recee list',  onClick: () => { setMenuOpen(false); window.location.href = '/recee'; } },
                  { icon: MessageSquare, label: 'Team chat',   onClick: () => { setMenuOpen(false); window.location.href = '/recee'; } },
                  { icon: FolderKanban,  label: 'Projects',    onClick: () => setMenuOpen(false) },
                  { icon: LogOut,        label: 'Sign out',    onClick: async () => { setMenuOpen(false); await onLogout(); }, danger: true },
                ].map(({ icon: Icon, label, onClick, danger }) => (
                  <button
                    key={label}
                    onClick={onClick}
                    style={{ ...s.receeMenuItem, color: danger ? '#B91C1C' : '#161616' }}
                  >
                    <Icon size={14} style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: 12.5 }}>{label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <button
          onClick={onLogout}
          className="admin-logout-btn"
          style={{ ...s.logoutBtn, justifyContent: mini ? 'center' : 'flex-start' }}
          title="Sign out"
        >
          <LogOut size={16} style={{ flexShrink: 0 }} />
          {!mini && <span style={s.logoutLabel}>Sign out</span>}
        </button>
      </div>
    </aside>
  );
}

/* ── Styles ── */
const s = {
  topRow: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '20px 16px 14px',
    flexShrink: 0,
  },
  brand: {
    display: 'flex', alignItems: 'center', gap: 10, minWidth: 0,
  },
  brandMark: {
    width: 34, height: 34, borderRadius: 9,
    background: '#FF7518', color: '#fff',
    fontWeight: 800, fontSize: 17,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
    boxShadow: '0 3px 10px rgba(255,117,24,0.30)',
  },
  brandName: {
    fontSize: 17, fontWeight: 800, letterSpacing: '-0.4px',
    whiteSpace: 'nowrap', color: '#F5F1EA',
  },
  brandTag: {
    fontSize: 9, textTransform: 'uppercase', letterSpacing: 2,
    color: '#8A8175', marginTop: 1,
  },
  collapseBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 30, height: 30, borderRadius: 8,
    border: '1px solid #332D26', background: '#241F1A',
    color: '#948A7C', cursor: 'pointer', flexShrink: 0,
  },
  collapsedToggleWrap: {
    display: 'flex', justifyContent: 'center',
    padding: '0 0 10px',
  },
  collapseBtnCentered: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 32, height: 32, borderRadius: 8,
    border: '1px solid #332D26', background: '#241F1A',
    color: '#948A7C', cursor: 'pointer',
  },
  staffCard: {
    display: 'flex', alignItems: 'center', gap: 10,
    margin: '4px 12px 12px',
    padding: '10px 12px',
    borderRadius: 12,
    background: '#241F1A',
    border: '1px solid #332D26',
    flexShrink: 0,
  },
  staffAvatar: {
    width: 34, height: 34, borderRadius: '50%',
    background: '#FF7518', color: '#fff',
    fontWeight: 700, fontSize: 14,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
    boxShadow: '0 2px 8px rgba(255,117,24,0.25)',
  },
  collapsedAvatar: {
    width: 34, height: 34, borderRadius: '50%',
    background: '#FF7518', color: '#fff',
    fontWeight: 700, fontSize: 14,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    margin: '4px auto 10px', flexShrink: 0,
    boxShadow: '0 2px 8px rgba(255,117,24,0.25)',
  },
  staffName: {
    fontSize: 12.5, fontWeight: 650,
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
    color: '#EDE7DD',
  },
  staffRole: { fontSize: 10.5, color: '#8A8175', marginTop: 2 },

  nav: {
    display: 'flex', flexDirection: 'column', gap: 2,
    padding: '4px 10px 10px',
    flex: 1, overflowY: 'auto', scrollbarWidth: 'thin',
    scrollbarColor: '#332D26 transparent',
  },
  navGroupLabel: {
    fontSize: 9.5, fontWeight: 700, letterSpacing: '0.1em',
    textTransform: 'uppercase', color: '#6A6154',
    padding: '10px 6px 6px',
  },
  navItem: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: 'none', border: 'none',
    color: '#9C9488', fontSize: 13, fontWeight: 500,
    borderRadius: 8, cursor: 'pointer',
    textAlign: 'left', transition: 'all .14s',
    whiteSpace: 'nowrap', position: 'relative',
    width: '100%',
  },
  navLabel: { flex: 1, minWidth: 0 },
  navItemActive: {
    background: 'rgba(255,117,24,0.15)', color: '#FFB27A',
    fontWeight: 650,
  },
  activeDot: {
    position: 'absolute', right: 8,
    width: 6, height: 6, borderRadius: '50%',
    background: '#FFB27A', opacity: 0.95,
  },

  bottomSection: {
    borderTop: '1px solid #2A2520',
    paddingTop: 4, paddingBottom: 4,
    flexShrink: 0,
  },
  sidebarFoot: {
    display: 'flex', alignItems: 'center',
    padding: '10px 18px 4px',
    fontSize: 10.5, color: '#6A6154',
    whiteSpace: 'nowrap',
  },
  logoutBtn: {
    display: 'flex', alignItems: 'center',
    background: 'none', border: 'none',
    color: '#9C9488', cursor: 'pointer',
    padding: '11px 18px', width: '100%',
    fontFamily: 'inherit', fontSize: 13,
    borderRadius: 0,
  },
  logoutLabel: { marginLeft: 10, fontSize: 13, fontWeight: 500 },

  // Recee contextual menu.
  receeMenu: {
    position: 'absolute', bottom: '100%', left: 10, right: 10,
    marginBottom: 6,
    background: '#fff',
    border: '1px solid #E7E2D8',
    borderRadius: 10,
    boxShadow: '0 10px 28px rgba(64,54,38,.16)',
    padding: 6, zIndex: 100,
    overflow: 'hidden',
  },
  receeMenuItem: {
    display: 'flex', alignItems: 'center', gap: 8,
    background: 'none', border: 'none',
    width: '100%', padding: '8px 10px',
    cursor: 'pointer', borderRadius: 7,
    fontFamily: 'inherit',
    transition: 'background .12s',
  },
};
