import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, RefreshCw, X, Check, ArrowDownLeft, ArrowUpRight, FileText, Package, Loader2, Menu } from 'lucide-react';
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '../api.js';
import { useGlobalSearch, setGlobalSearch } from '../useGlobalSearch.js';

/* Map notification types to icons and colours. */
const KIND = {
  payment_success: { Icon: ArrowDownLeft, color: '#059669', bg: '#ECFDF5' },
  payment_failed:  { Icon: ArrowUpRight,  color: '#B91C1C', bg: '#FEF2F2' },
  lead_created:    { Icon: FileText,       color: '#2563EB', bg: '#EFF6FF' },
  order_created:   { Icon: Package,        color: '#6D28D9', bg: '#F5F3FF' },
  bill_submitted:  { Icon: FileText,       color: '#B45309', bg: '#FEF3C7' },
};

function fmtWhen(iso) {
  if (!iso) return '';
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1)  return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

function NotificationRow({ n, onOpen, onRead }) {
  const kind  = KIND[n.type] || { Icon: Bell, color: '#4A4A4A', bg: '#F5F2EC' };
  const { Icon } = kind;
  return (
    <button
      style={{ ...s.notifRow, ...(n.read ? null : s.notifRowUnread) }}
      onClick={async () => {
        if (!n.read) {
          onRead(n.id);
          try { await markNotificationRead(n.id); } catch { /* poll corrects */ }
        }
        if (n.target) onOpen(n.target.tab);
      }}
    >
      <span style={{ ...s.notifIcon, background: kind.bg, color: kind.color }}>
        <Icon size={13} />
      </span>
      <span style={s.notifText}>
        <span style={s.notifTitle}>{n.title}</span>
        <span style={s.notifBodyText}>{n.body}</span>
        <span style={s.notifMeta}>
          {fmtWhen(n.created_at)}
          {n.target  ? ` · ${n.target.label}` : ''}
          {n.read    ? '' : ' · new'}
        </span>
      </span>
      {!n.read && <span style={s.notifDot} />}
    </button>
  );
}

const ROLE_LABELS = {
  member:       'Member',      recee:          'Recee',
  recee_manager:'Recee Mgr',   bd_executive:   'BD Exec',
  ops_executive:'Ops Exec',    manager:        'Manager',
  bdm:          'BDM',         ops_manager:    'Ops Mgr',
  super_admin:  'Super Admin',
};

export default function Topbar({ staff, activeLabel, subtitle, actions, onNavigate, onOpenMenu, onRefresh }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const inputRef    = useRef(null);
  const search      = useGlobalSearch();
  const [items,  setItems]   = useState([]);
  const [unread, setUnread]  = useState(0);
  const [panel,  setPanel]   = useState(false);
  const [loading,setLoading] = useState(false);
  const [busy,   setBusy]    = useState(false);

  /* Auto-focus the search input when it expands. */
  useEffect(() => {
    if (searchOpen && inputRef.current) inputRef.current.focus();
  }, [searchOpen]);

  /* Poll notifications every 30s; also refresh on window focus. */
  useEffect(() => {
    let alive = true;
    const load = async (spinner) => {
      if (spinner) setLoading(true);
      try {
        const data = await getNotifications();
        if (!alive) return;
        setItems(data.notifications || []);
        setUnread(data.unread || 0);
      } catch { /* silent — a failed poll must not break the topbar */ }
      finally { if (alive && spinner) setLoading(false); }
    };
    load(true);
    const t       = setInterval(() => load(false), 30_000);
    const onFocus = () => load(false);
    window.addEventListener('focus', onFocus);
    return () => { alive = false; clearInterval(t); window.removeEventListener('focus', onFocus); };
  }, []);

  /* Re-read on panel open to prevent a stale list. */
  useEffect(() => {
    if (panel) {
      getNotifications()
        .then((d) => { setItems(d.notifications || []); setUnread(d.unread || 0); })
        .catch(() => {});
    }
  }, [panel]);

  async function markAllRead() {
    setBusy(true);
    setItems((list) => list.map((n) => ({ ...n, read: true })));
    setUnread(0);
    try { await markAllNotificationsRead(); } catch { /* poll corrects */ }
    finally { setBusy(false); }
  }

  function markOneRead(id) {
    setItems((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
    setUnread((u) => Math.max(0, u - 1));
  }

  return (
    <header className="admin-topbar" style={{ position: 'relative' }}>

      {/* Mobile hamburger — hidden on desktop via CSS. */}
      <button className="admin-menu-btn" onClick={onOpenMenu} aria-label="Open menu">
        <Menu size={18} />
      </button>

      {/* ── Col 1: Page heading ── */}
      <div className="admin-page-heading">
        <h1 className="admin-page-title">{activeLabel || 'Dashboard'}</h1>
        {subtitle && <p className="admin-page-subtitle">{subtitle}</p>}
      </div>

      {/* ── Col 2: Search pill (centred) ── */}
      <div className="admin-actions-center">
        <div
          style={{
            ...s.searchWrap,
            width: searchOpen ? 300 : 120,
            borderColor: searchOpen ? '#FF7518' : '#E7E2D8',
            boxShadow: searchOpen ? '0 0 0 3px rgba(255,117,24,0.12)' : 'none',
          }}
          onClick={() => { if (!searchOpen) setSearchOpen(true); }}
        >
          <Search
            size={14}
            style={{ flexShrink: 0, color: searchOpen ? '#FF7518' : '#949494', transition: 'color .2s' }}
          />
          {searchOpen ? (
            <input
              ref={inputRef}
              className="bare-input"
              style={s.searchInput}
              placeholder={`Search ${String(activeLabel || '').toLowerCase()}…`}
              value={search}
              onChange={(e) => setGlobalSearch(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') setSearchOpen(false); }}
              onBlur={() => { if (!search) setSearchOpen(false); }}
            />
          ) : (
            <span style={s.searchLabel}>{search || 'Search…'}</span>
          )}
          {searchOpen && search && (
            <button
              style={s.clearBtn}
              onMouseDown={(e) => { e.preventDefault(); setGlobalSearch(''); inputRef.current?.focus(); }}
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* ── Col 3: Right cluster (absolutely positioned) ── */}
      <div className="admin-actions-right">
        {/* Tab-injected actions (e.g. ProjectsTab toolbar buttons). */}
        {actions}

        <button
          type="button"
          className="admin-icon-btn"
          style={s.iconBtn}
          onClick={() => onRefresh?.()}
          aria-label="Refresh this page"
          title="Refresh this page"
        >
          <RefreshCw size={16} />
        </button>

        {/* Notification bell with unread badge. */}
        <div style={{ position: 'relative' }}>
          <button
            className="admin-icon-btn"
            style={s.iconBtn}
            onClick={() => setPanel((p) => !p)}
            aria-label={unread > 0 ? `Notifications — ${unread} unread` : 'Notifications'}
          >
            <Bell size={17} />
            {unread > 0 && (
              <span style={s.badge}>{unread > 9 ? '9+' : unread}</span>
            )}
          </button>

          {/* Notification panel — anchored to the bell. */}
          {panel && (
            <div style={s.notifPanel}>
              <div style={s.notifHead}>
                <span style={s.notifHeadTitle}>Notifications</span>
                {unread > 0 && (
                  <button style={s.markAllBtn} onClick={markAllRead} disabled={busy}>
                    <Check size={11} /> Mark all read
                  </button>
                )}
              </div>
              <div style={s.notifBody}>
                {loading && (
                  <div style={s.notifState}>
                    <Loader2 size={14} className="spin" /> Loading…
                  </div>
                )}
                {!loading && items.length === 0 && (
                  <div style={s.notifState}>
                    <Bell size={22} color="#D6CFC2" />
                    <div style={{ marginTop: 8, fontWeight: 600, color: '#4A4A4A', fontSize: 13 }}>
                      Nothing here yet
                    </div>
                    <div style={{ marginTop: 4, fontSize: 12, color: '#949494', maxWidth: 240, lineHeight: 1.5 }}>
                      New leads, orders and payments will appear here.
                    </div>
                  </div>
                )}
                {items.map((n) => (
                  <NotificationRow
                    key={n.id}
                    n={n}
                    onOpen={(tab) => { onNavigate?.(tab); setPanel(false); }}
                    onRead={markOneRead}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile chip. */}
        <div
          className="admin-profile-chip"
          title={`${staff?.name || 'Admin'} · ${ROLE_LABELS[staff?.role] || 'Member'}`}
        >
          <span style={s.profileAvatar}>
            {(staff?.name || 'A').charAt(0).toUpperCase()}
          </span>
          <span style={s.profileMeta}>
            <strong style={s.profileName}>{staff?.name || 'Admin'}</strong>
            <em style={s.profileRole}>{ROLE_LABELS[staff?.role] || 'Member'}</em>
          </span>
        </div>
      </div>

      {/* Click-outside backdrop for the notification panel. */}
      {panel && (
        <div style={s.panelBackdrop} onClick={() => setPanel(false)} />
      )}
    </header>
  );
}

/* ==========================================================================
   Z-index ladder for the admin layer:
     9998–9999   tab modals (Team, Leads, etc.)
     10000       toast stack
     10001       feedback scrim
     10002       Accounts collect dialog
     10100+      notification feed — highest on purpose; nothing covers the bell.
   ========================================================================== */
const Z_BACKDROP = 10100;
const Z_PANEL    = 10101;

const s = {
  /* Search pill */
  searchWrap: {
    display: 'flex', alignItems: 'center', gap: 7,
    height: 40, padding: '0 14px',
    borderRadius: 999,
    border: '1.5px solid #E7E2D8',
    background: '#fff',
    cursor: 'text',
    transition: 'width 0.25s ease, border-color 0.18s, box-shadow 0.18s',
    overflow: 'hidden',
  },
  searchLabel: {
    fontSize: 13, fontWeight: 500, color: '#949494',
    whiteSpace: 'nowrap', userSelect: 'none',
  },
  searchInput: {
    border: 'none', outline: 'none',
    background: 'transparent',
    fontSize: 13, color: '#161616',
    flex: 1, minWidth: 0, padding: 0,
  },
  clearBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 18, height: 18, borderRadius: '50%',
    border: 'none', background: '#F0ECE4',
    color: '#4A4A4A', cursor: 'pointer', flexShrink: 0, padding: 0,
  },

  /* Icon button (bell) */
  iconBtn: {
    width: 40, height: 40, borderRadius: 11,
    border: '1px solid #E7E2D8',
    background: '#fff', color: '#4A4A4A',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', flexShrink: 0, position: 'relative',
    transition: 'background .14s, border-color .14s, color .14s',
  },
  badge: {
    position: 'absolute', top: -4, right: -5,
    minWidth: 16, height: 16, padding: '0 3px',
    borderRadius: 999, background: '#FF7518', color: '#fff',
    fontSize: 9.5, fontWeight: 700, lineHeight: '16px', textAlign: 'center',
    border: '1.5px solid #FAF9F7', boxSizing: 'content-box',
  },

  /* Profile chip */
  profileAvatar: {
    width: 32, height: 32, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#FF7518', color: '#fff',
    fontSize: 13, fontWeight: 700, flexShrink: 0,
    boxShadow: '0 2px 8px rgba(255,117,24,0.24)',
  },
  profileMeta: {
    display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0,
  },
  profileName: {
    fontSize: 12.5, fontWeight: 650, color: '#161616',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 110,
  },
  profileRole: {
    fontStyle: 'normal', fontSize: 10.5, color: '#949494', whiteSpace: 'nowrap',
  },

  /* Notification panel */
  panelBackdrop: {
    position: 'fixed', inset: 0, zIndex: Z_BACKDROP,
  },
  notifPanel: {
    position: 'absolute', right: 0, top: 'calc(100% + 10px)',
    zIndex: Z_PANEL,
    width: 400, maxWidth: '90vw',
    background: '#fff',
    border: '1px solid #E7E2D8',
    borderRadius: 14,
    boxShadow: '0 18px 50px rgba(64,54,38,0.16)',
    overflow: 'hidden',
  },
  notifHead: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
    padding: '12px 14px',
    borderBottom: '1px solid #E7E2D8',
    background: '#FAF9F7',
  },
  notifHeadTitle: { fontSize: 13, fontWeight: 700, color: '#161616' },
  markAllBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 4,
    background: 'none', border: 'none', padding: 0,
    cursor: 'pointer', color: '#FF7518',
    fontSize: 11.5, fontWeight: 600, fontFamily: 'inherit',
  },
  notifBody: { maxHeight: 400, overflowY: 'auto' },
  notifState: {
    padding: '32px 20px', textAlign: 'center',
    color: '#949494', fontSize: 12.5, lineHeight: 1.5,
    display: 'flex', flexDirection: 'column', alignItems: 'center',
  },
  notifRow: {
    display: 'flex', alignItems: 'flex-start', gap: 10,
    width: '100%', padding: '11px 14px',
    background: 'none', border: 'none',
    borderBottom: '1px solid #F0ECE4',
    textAlign: 'left', cursor: 'pointer',
    fontFamily: 'inherit',
    transition: 'background .12s',
  },
  notifRowUnread: { background: '#FFFBF5' },
  notifIcon: {
    width: 28, height: 28, borderRadius: 8, flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  notifText: {
    flex: 1, minWidth: 0,
    display: 'flex', flexDirection: 'column', gap: 2,
  },
  notifTitle: { fontSize: 12.5, fontWeight: 650, color: '#161616' },
  notifBodyText: { fontSize: 11.5, color: '#4A4A4A', lineHeight: 1.45 },
  notifMeta:  { fontSize: 10.5, color: '#949494' },
  notifDot: {
    width: 6, height: 6, borderRadius: '50%',
    background: '#FF7518', marginTop: 7, flexShrink: 0,
  },
};
