import React, { useState, useCallback, useEffect } from 'react';
import { getStaffUser, adminLogin, adminLogout } from './api.js';
import { FeedbackProvider } from './components/Feedback.jsx';
import './admin.css';
import { getUser } from '../../services/shopClient.js';
import { clearGlobalSearch } from './useGlobalSearch.js';
import { effectivePermissions, hasFeature } from './permissions.js';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';

// Tab content pages — pure content, no layout
import DashboardTab from './tabs/DashboardTab.jsx';
import OrdersTab from './tabs/OrdersTab.jsx';
import PaymentsTab from './tabs/PaymentsTab.jsx';
import LeadsTab from './tabs/LeadsTab.jsx';
import LocationsTab from './tabs/LocationsTab.jsx';
import WebsiteTab from './tabs/WebsiteTab.jsx';
import UploadsTab from './tabs/UploadsTab.jsx';
import GoogleDriveTab from './GoogleDriveTab.jsx';
import AnalyticsTab from './tabs/AnalyticsTab.jsx';
import TeamTab from './tabs/TeamTab.jsx';
import SettingsTab from './tabs/SettingsTab.jsx';
import ChatTab from './tabs/ChatTab.jsx';
import TeamChatTab from './tabs/TeamChatTab.jsx';
import SiteSurveysTab from './tabs/SiteSurveysTab.jsx';
import AccountsTab from './tabs/AccountsTab.jsx';
import VendorsTab from './tabs/VendorsTab.jsx';
import BrandsTab from './tabs/BrandsTab.jsx';
import CategoriesTab from './tabs/CategoriesTab.jsx';
import ProjectsTab from './tabs/ProjectsTab.jsx';
import WorkflowConsole from './tabs/workflow/Console.jsx';


const NAV_LABELS = {
  dashboard: 'Dashboard', orders: 'Orders', payments: 'Payments', leads: 'Leads', chat: 'Team Chat', whatsapp: 'WhatsApp',
  accounts: 'Accounts', vendors: 'Vendors', brands: 'Brands', categories: 'Categories', projects: 'Projects',
  workflow: 'Project Console', team: 'Team', locations: 'Locations', website: 'Website',
  uploads: 'Uploads', drive: 'Google Drive', analytics: 'Analytics', surveys: 'Site Surveys',
  settings: 'Settings',
};

// One line of orientation under the page name. Only the tabs that need it
// have one — a generic filler line on every page is worse than none.
const NAV_SUBTITLES = {
  payments: 'Pay anyone from a scanned QR or UPI ID, and collect with an amount-locked QR or link.',
};

const TAB_FEATURE = {
  dashboard: 'dashboard', orders: 'orders', payments: 'payments', leads: 'leads', chat: 'team_chat',
  whatsapp: 'whatsapp', accounts: 'accounts', vendors: 'vendors', brands: 'brands', categories: 'categories',
  projects: 'projects', workflow: 'projects', team: 'team', locations: 'locations', website: 'website', uploads: 'uploads',
  drive: 'google_drive', analytics: 'analytics', surveys: 'site_surveys', settings: 'settings',
};

export default function AdminPanel() {
  const [staff, setStaff] = useState(() => getStaffUser());
  const [tab, setTab] = useState(() => {
    try {
      const stored = sessionStorage.getItem('btl_admin_tab');
      if (stored) return stored;
      const u = getUser();
      return u?.role === 'recee' ? 'projects' : 'dashboard';
    } catch { return 'dashboard'; }
  });

  // A logged-in customer (non-team) has no business here — send them home.
  useEffect(() => {
    const raw = getUser();
    if (raw && !raw.is_team) window.location.replace('/');
  }, []);

  // `opts.leadId` lets a tab send you somewhere with a record already open —
  // Leads/Orders/Companies use it to jump straight into the right thread.
  function changeTab(next, opts) {
    setTab(next);
    if (next === 'whatsapp') setChatTarget(opts?.leadId ? { leadId: opts.leadId } : null);
    if (next === 'projects') {
      try {
        if (opts?.projectId) sessionStorage.setItem('btl_admin_project', String(opts.projectId));
        else sessionStorage.removeItem('btl_admin_project');
      } catch {}
    }
    clearGlobalSearch();
    try { sessionStorage.setItem('btl_admin_tab', next); } catch {}
  }
  const [chatTarget, setChatTarget] = useState(null);
  // A tab can lend its primary actions to the topbar, where they sit beside the
  // bell. Cleared on unmount so another tab never inherits them.
  const [topbarActions, setTopbarActions] = useState(null);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [authError, setAuthError] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPass, setAuthPass] = useState('');
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem('btl_sidebar_collapsed') === 'true'; } catch { return false; }
  });
  // Mobile drawer. On a phone the 244px rail cannot sit beside the content — it
  // becomes an overlay that slides in from the left (see .admin-sidebar in
  // admin.css). Desktop ignores this entirely and keeps the sticky rail.
  const [navOpen, setNavOpen] = useState(false);

  // The drawer covers the page, so the page behind it must not scroll away.
  useEffect(() => {
    if (!navOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [navOpen]);

  // Escape closes it, matching the drawer pattern users already know.
  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') setNavOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navOpen]);

  function toggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev;
      try { localStorage.setItem('btl_sidebar_collapsed', String(next)); } catch {}
      return next;
    });
  }

  // Compute allowed tabs from per-member feature permissions (role defaults + overrides).
  const canAccess = (id) => hasFeature(staff, TAB_FEATURE[id] || id);
  const allowedTabs = ['dashboard', 'orders', 'payments', 'leads', 'chat', 'whatsapp', 'accounts', 'vendors', 'brands', 'categories', 'projects', 'workflow', 'team', 'locations', 'website', 'uploads', 'drive', 'analytics', 'surveys', 'settings']
    .filter(canAccess);
  const activeTabId = tab === 'data' ? 'locations' : (allowedTabs.includes(tab) ? tab : (allowedTabs[0] || 'dashboard'));

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError('');
    try {
      const data = await adminLogin(authEmail.trim(), authPass);
      setStaff(data.user);
    } catch (err) {
      setAuthError(err.message || 'Login failed');
    }
  }

  function handleLogout() {
    adminLogout().finally(() => setStaff(null));
  }

  // A token can outlive the session behind it (server restarted, session
  // removed, account deactivated). Any panel's 401 clears the token and pings
  // this event; drop straight back to the sign-in screen with an explanation
  // instead of leaving an empty dashboard that looks like lost data.
  useEffect(() => {
    const onExpired = () => {
      setStaff(null);
      setAuthError('Your session expired. Please sign in again.');
    };
    window.addEventListener('btl:session-expired', onExpired);
    return () => window.removeEventListener('btl:session-expired', onExpired);
  }, []);

  // ---- Login gate ----
  if (!staff) {
    return (
      <div style={loginStyles.wrap}>
        <div style={loginStyles.card}>
          <div style={loginStyles.logo}>
            <span style={loginStyles.logoMark}>B</span>
            <div>
              <div style={loginStyles.brand}><img src='/btlbro-logo.png' alt='BTLbro' style={{ height: 40, width: 'auto', objectFit: 'contain' }} /></div>
              <div style={loginStyles.sub}>Admin Panel</div>
            </div>
          </div>
          <h2 style={loginStyles.title}>Welcome back</h2>
          <p style={loginStyles.hint}>Sign in with your team account.</p>
          <form onSubmit={handleLogin} style={loginStyles.form}>
            <label style={loginStyles.fieldLabel}>Email</label>
            <input style={loginStyles.input} type="email" value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)} placeholder="you@btlbro.in" required />
            <label style={loginStyles.fieldLabel}>Password</label>
            <input style={loginStyles.input} type="password" value={authPass}
              onChange={(e) => setAuthPass(e.target.value)} placeholder="••••••••" required />
            {authError && <div style={loginStyles.error}>{authError}</div>}
            <button style={loginStyles.btn} type="submit">Sign in to panel</button>
          </form>
          <div style={loginStyles.foot}>
            Same login as the website — your role determines panel access.
          </div>
        </div>
      </div>
    );
  }

  // ---- Main panel: Sidebar | Topbar + Content ----
  const renderTab = () => {
    switch (activeTabId) {
      case 'dashboard':  return <DashboardTab onNavigate={changeTab} />;
      case 'orders':     return <OrdersTab onNavigate={changeTab} />;
      case 'payments':   return <PaymentsTab />;
      case 'leads':      return <LeadsTab onNavigate={changeTab} />;
      case 'chat':       return <TeamChatTab />;
      case 'whatsapp':   return <ChatTab target={chatTarget} />;
      case 'accounts':    return <AccountsTab onNavigate={changeTab} />;
      case 'vendors':     return <VendorsTab onNavigate={changeTab} />;
      case 'brands':      return <BrandsTab />;
      case 'categories':  return <CategoriesTab />;
      case 'projects':    return <ProjectsTab onHeaderActions={setTopbarActions} onNavigate={changeTab} />;
      case 'workflow':    return <WorkflowConsole staff={staff} />;

      case 'team':       return <TeamTab />;
      case 'locations':  return <LocationsTab initialView={tab === 'data' ? 'data' : 'catchments'} allowData={hasFeature(staff, 'website') || hasFeature(staff, 'uploads') || ['super_admin','manager','bdm','ops_manager','ops_executive','bd_executive'].includes(staff?.role || '')} />;
      case 'website':    return <WebsiteTab staff={staff} />;
      case 'uploads':    return <UploadsTab />;
      case 'drive':      return <GoogleDriveTab />;
      case 'analytics':  return <AnalyticsTab />;
      case 'surveys':    return <SiteSurveysTab />;
      case 'settings':   return <SettingsTab />;
      default:           return <DashboardTab onNavigate={changeTab} />;
    }
  };

  return (
    <FeedbackProvider>
    <div className="admin-root" style={panelStyles.app}>
      <Sidebar staff={staff} activeTabId={activeTabId} onNavigate={changeTab} onLogout={handleLogout} collapsed={collapsed} onToggleCollapse={toggleCollapse} open={navOpen} onClose={() => setNavOpen(false)} />
      {navOpen && <div className="admin-backdrop" onClick={() => setNavOpen(false)} aria-hidden="true" />}
      <div style={panelStyles.main}>
        <Topbar
          staff={staff}
          activeLabel={NAV_LABELS[activeTabId]}
          subtitle={NAV_SUBTITLES[activeTabId]}
          actions={topbarActions}
          onNavigate={changeTab}
          onOpenMenu={() => setNavOpen(true)}
          onRefresh={() => setRefreshNonce((n) => n + 1)}
        />
        <div className="admin-content" key={`${activeTabId}-${refreshNonce}`} style={panelStyles.content}>
          {renderTab()}
        </div>
      </div>
    </div>
    </FeedbackProvider>
  );
}

// ---- Panel layout styles ----
const panelStyles = {
  app: { display: 'flex', minHeight: '100vh' },
  main: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' },
  content: { padding: '26px 30px 48px', flex: 1, background: '#FAF9F7', minWidth: 0 },
};

// ---- Login styles ----
const loginStyles = {
  wrap: {
    minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#FAF9F7',
    padding: 24, fontFamily: "'Inter', system-ui, sans-serif",
  },
  card: {
    width: 400, maxWidth: '100%', background: '#fff', borderRadius: 18,
    padding: 'clamp(24px, 6vw, 38px) clamp(20px, 6vw, 42px)', boxShadow: '0 20px 60px rgba(64,54,38,0.12)',
    border: '1px solid #E7E2D8',
  },
  logo: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 },
  logoMark: {
    width: 38, height: 38, borderRadius: 10, background: '#FF7518', color: '#fff',
    fontWeight: 800, fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(255,117,24,0.25)',
  },
  brand: { fontSize: 20, fontWeight: 800, letterSpacing: '-0.3px' },
  sub: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.5, color: '#949494' },
  title: { fontSize: 22, fontWeight: 700, margin: 0 },
  hint: { color: '#949494', fontSize: 13, margin: '6px 0 22px' },
  form: { display: 'flex', flexDirection: 'column', gap: 10 },
  fieldLabel: { fontSize: 12, fontWeight: 600, color: '#4A4A4A', marginTop: 4 },
  input: {
    height: 46, borderRadius: 10, border: '1.5px solid #E7E2D8',
    padding: '0 14px', fontSize: 16, outline: 'none', transition: 'border .15s',
  },
  error: { background: '#FEF2F2', color: '#DC2626', fontSize: 13, padding: '9px 12px', borderRadius: 8 },
  btn: {
    height: 48, borderRadius: 10, border: 'none',
    background: '#FF7518',
    color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer', marginTop: 8,
    boxShadow: '0 4px 14px rgba(255,117,24,0.22)',
  },
  foot: { fontSize: 12, color: '#949494', marginTop: 18, textAlign: 'center', lineHeight: 1.5 },
};
