// Central feature-permission catalog + defaults.
//
// A user's effective permissions are: role defaults, overridden by any explicit
// per-user `permissions` object (keys = feature key, value = boolean).
// Missing keys fall back to the role default. `super_admin` always gets full
// access (and cannot be locked out).

export const FEATURES = [
  { key: 'dashboard',    label: 'Dashboard' },
  { key: 'leads',        label: 'Leads' },
  { key: 'orders',       label: 'Orders' },
  { key: 'payments',     label: 'Payments' },
  { key: 'team_chat',    label: 'Team Chat' },
  { key: 'whatsapp',     label: 'WhatsApp Chat' },
  { key: 'accounts',     label: 'Accounts' },
  { key: 'vendors',      label: 'Vendors' },
  { key: 'brands',       label: 'Brands' },
  { key: 'categories',   label: 'Categories' },
  { key: 'projects',     label: 'Projects' },
  { key: 'team',         label: 'Team' },
  { key: 'locations',    label: 'Locations' },
  { key: 'website',      label: 'Website' },
  { key: 'uploads',      label: 'Uploads' },
  { key: 'google_drive', label: 'Google Drive' },
  { key: 'analytics',    label: 'Analytics' },
  { key: 'site_surveys', label: 'Site Surveys' },
  { key: 'settings',     label: 'Settings' },
];

export const FEATURE_KEYS = FEATURES.map((f) => f.key);

const ALL = Object.fromEntries(FEATURE_KEYS.map((k) => [k, true]));
const NONE = Object.fromEntries(FEATURE_KEYS.map((k) => [k, false]));

// Mirrors the existing role/level gating in AdminPanel + Sidebar.
const ROLE_DEFAULTS = {
  super_admin:   { ...ALL },
  ops_manager:   { ...ALL, settings: false },
  bdm:           { ...ALL, settings: false },
  manager: {
    ...NONE,
    dashboard: true, leads: true, orders: true, payments: true, team_chat: true,
    whatsapp: true, accounts: true, vendors: true, brands: true, categories: true,
    projects: true, locations: true, website: true, uploads: true, google_drive: true,
    analytics: true, site_surveys: true,
  },
  recee_manager: {
    ...NONE,
    dashboard: true, orders: true, team_chat: true, projects: true, locations: true,
    site_surveys: true,
  },
  bd_executive: {
    ...NONE,
    dashboard: true, leads: true, orders: true, team_chat: true, whatsapp: true,
    projects: true, locations: true, website: true, uploads: true, google_drive: true, analytics: true,
  },
  ops_executive: {
    ...NONE,
    dashboard: true, leads: true, orders: true, team_chat: true, whatsapp: true,
    projects: true, locations: true, website: true, uploads: true, google_drive: true, analytics: true,
  },
  recee: { ...NONE, projects: true },
  member: { ...NONE, dashboard: true, orders: true, projects: true, locations: true },
};

export function defaultPermissionsForRole(role) {
  return { ...(ROLE_DEFAULTS[role] || ROLE_DEFAULTS.member) };
}

export function normalizePermissions(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const clean = {};
  for (const k of FEATURE_KEYS) {
    if (typeof input[k] === 'boolean') clean[k] = input[k];
  }
  return Object.keys(clean).length ? clean : null;
}

export function effectivePermissions(user) {
  const role = user?.role || 'member';
  if (role === 'super_admin') return { ...ALL };
  const base = defaultPermissionsForRole(role);
  const overrides = (user?.permissions && typeof user.permissions === 'object') ? user.permissions : null;
  if (!overrides) return base;
  for (const k of FEATURE_KEYS) {
    if (typeof overrides[k] === 'boolean') base[k] = overrides[k];
  }
  // Safety: never allow a locked/disabled account to act via stale perms.
  if (user?.is_active === false) return { ...NONE };
  return base;
}

export function hasFeature(user, featureKey) {
  if (!user) return false;
  if (user.role === 'super_admin') return true;
  const perms = effectivePermissions(user);
  return !!perms[featureKey];
}
