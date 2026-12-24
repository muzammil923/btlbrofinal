// Centralised catchment category configuration — single source of truth used by
// Marketing Tool (map pins, statistics, category selector) and CustomerForm
// (campaign booking category selector).
//
// Icons are Lucide component names imported dynamically by consumers.

export const CATCHMENT_CATEGORIES = [
  {
    id: 'residential_communities',
    label: 'Residential Communities',
    icon: 'Building2',
    color: '#F2701D',
  },
  {
    id: 'corporate_workspaces',
    label: 'Corporate & Workspaces',
    icon: 'BriefcaseBusiness',
    color: '#2563EB',
  },
  {
    id: 'food_hospitality',
    label: 'Food & Hospitality',
    icon: 'Utensils',
    color: '#C2410C',
  },
  {
    id: 'retail_shopping',
    label: 'Retail & Shopping',
    icon: 'ShoppingCart',
    color: '#9333EA',
  },
  {
    id: 'healthcare_wellness',
    label: 'Healthcare & Wellness',
    icon: 'Cross',
    color: '#E11D48',
  },
  {
    id: 'education_institutions',
    label: 'Education & Institutions',
    icon: 'GraduationCap',
    color: '#4F46E5',
  },
  {
    id: 'parks_public_spaces',
    label: 'Parks & Public Spaces',
    icon: 'Trees',
    color: '#16A34A',
  },
  {
    id: 'transport_mobility',
    label: 'Transport & Mobility',
    icon: 'Bus',
    color: '#0891B2',
  },
  {
    id: 'lifestyle_fitness',
    label: 'Lifestyle & Fitness',
    icon: 'Dumbbell',
    color: '#7C3AED',
  },
  {
    id: 'entertainment_recreation',
    label: 'Entertainment & Recreation',
    icon: 'Clapperboard',
    color: '#D97706',
  },
  {
    id: 'religious_cultural_spaces',
    label: 'Religious & Cultural Spaces',
    icon: 'Landmark',
    color: '#B45309',
  },
  {
    id: 'events_exhibition_venues',
    label: 'Events & Exhibition Venues',
    icon: 'CalendarDays',
    color: '#EC4899',
  },
];

export function findCatchmentCategoryById(id) {
  return CATCHMENT_CATEGORIES.find((c) => c.id === id) || null;
}

export function findCatchmentCategoryByLabel(label) {
  return CATCHMENT_CATEGORIES.find(
    (c) => c.label.toLowerCase() === String(label || '').toLowerCase()
  ) || null;
}

export function catchmentIdForType(type) {
  const norm = String(type || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  const byId = findCatchmentCategoryById(norm);
  if (byId) return byId.id;
  const byLabel = CATCHMENT_CATEGORIES.find((c) => c.label.toLowerCase().replace(/[^a-z0-9]+/g, '_') === norm);
  if (byLabel) return byLabel.id;
  return LEGACY_TYPES.find(([, pattern]) => pattern.test(norm))?.[0] || null;
}

const LEGACY_TYPES = [
  ['residential_communities', /apartment|residential|society|housing/],
  ['corporate_workspaces', /corporate|office|company|workspace|cowork/],
  ['food_hospitality', /cafe|coffee|restaurant|food|hospitality|hotel/],
  ['retail_shopping', /mall|retail|shopping|supermarket|grocery|store/],
  ['healthcare_wellness', /hospital|clinic|health|wellness|pharma/],
  ['education_institutions', /school|college|university|education|institute|library/],
  ['parks_public_spaces', /(?:^|_)parks?(?:_|$)|garden|public_space|playground/],
  ['transport_mobility', /metro|station|bus|transport|parking|transit/],
  ['lifestyle_fitness', /gym|fitness|lifestyle|sports|spa|salon/],
  ['entertainment_recreation', /cinema|theatre|movie|entertainment|recreation/],
  ['religious_cultural_spaces', /temple|church|mosque|religious|cultural|worship/],
  ['events_exhibition_venues', /convention|banquet|event|exhibition|function|venue/],
];

export function catchmentLabelForId(id) {
  const c = findCatchmentCategoryById(id);
  return c ? c.label : null;
}

export const CATCHMENT_IDS = CATCHMENT_CATEGORIES.map((c) => c.id);
export const CATCHMENT_LABELS = CATCHMENT_CATEGORIES.map((c) => c.label);
export const CATCHMENT_COLORS = Object.fromEntries(CATCHMENT_CATEGORIES.map((c) => [c.id, c.color]));
export const CATCHMENT_ICONS = Object.fromEntries(CATCHMENT_CATEGORIES.map((c) => [c.id, c.icon]));
