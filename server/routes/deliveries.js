import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'node:crypto';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { dbHelpers } from '../db.js';
import { requireStaff } from '../middleware/staffAuth.js';
import { buildTravelMatrix } from '../services/deliveryTravelMatrix.js';
import { optimizeRoute, routeDistance } from '../services/routeOptimizer.js';
import { extractImageMetadata, validateImageBuffer } from '../services/deliveryExif.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const router = express.Router();
const DELIVERY_MANAGE_ROLES = new Set(['manager', 'bdm', 'ops_manager', 'super_admin']);
const DELIVERY_OPS_ROLES = new Set([...DELIVERY_MANAGE_ROLES, 'ops_executive', 'recee_manager', 'bd_executive']);
const STOP_STATUSES = new Set(['pending', 'loaded', 'dispatched', 'arrived', 'delivered', 'failed', 'skipped']);
const DRIVER_STATUSES = new Set(['arrived', 'delivered', 'failed', 'skipped']);
const DELIVERY_STATUSES = new Set(['planned', 'ready', 'loaded', 'dispatched', 'in_transit', 'partially_delivered', 'delivered', 'failed', 'cancelled']);
const TERMINAL_ROUTE_STATUSES = new Set(['completed', 'delivered', 'cancelled', 'failed']);
const ROUTE_STATUSES = new Set(['planned', 'optimized', 'ready', 'loaded', 'dispatched', 'in_transit', 'arrived', 'completed', 'delivered', 'cancelled', 'failed']);
const MIME_EXTENSIONS = new Map([['image/jpeg', '.jpg'], ['image/jpg', '.jpg'], ['image/png', '.png'], ['image/webp', '.webp']]);

const proofUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (MIME_EXTENSIONS.has(String(file.mimetype || '').toLowerCase())) cb(null, true);
    else cb(new Error('Unsupported proof image type'));
  },
});

function isManage(staff) {
  return !!staff && DELIVERY_MANAGE_ROLES.has(staff.role);
}

function isOps(staff) {
  return !!staff && DELIVERY_OPS_ROLES.has(staff.role);
}

function number(value) {
  if (value == null || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function coordinate(data, ...keys) {
  for (const key of keys) {
    const n = number(data?.[key]);
    if (n != null) return n;
  }
  return null;
}

function locationSnapshot(record) {
  if (!record) return null;
  const d = record.data || {};
  const rawLatitude = coordinate(d, 'latitude', 'lat');
  const rawLongitude = coordinate(d, 'longitude', 'lng');
  const usable = rawLatitude != null && rawLongitude != null
    && Math.abs(rawLatitude) <= 90 && Math.abs(rawLongitude) <= 180;
  const latitude = usable ? rawLatitude : null;
  const longitude = usable ? rawLongitude : null;
  return {
    id: record.id,
    location_id: record.id,
    name: d.name || '',
    type: d.type || '',
    address: d.address || d.locality || d.area || d.city || '',
    city: d.city || '',
    area: d.area || d.locality || '',
    gmap_query: d.gmap_query || '',
    latitude,
    longitude,
    contact_name: d.contact_name || d.manager_contact?.name || '',
    contact_phone: d.contact_phone || d.manager_contact?.phone || '',
    pin_code: d.pin_code || '',
    file_id: record.file_id || null,
    file_name: dbHelpers.getFileById(record.file_id)?.file_name || '',
    origin: String(d.sheet_id || '').startsWith('manual|') ? 'manual' : (record.file_id ? 'sheet' : 'unknown'),
    source: dbHelpers.recordSource(record),
  };
}

function brandStoreSnapshot(store) {
  if (!store) return null;
  return {
    id: store.id,
    location_id: store.id,
    brand_store_id: store.id,
    brand_id: store.brand_id,
    store_code: store.store_code,
    name: store.store_name,
    type: 'brand_store',
    address: store.address,
    city: store.city,
    state: store.state,
    pin_code: store.pincode,
    latitude: store.latitude ?? null,
    longitude: store.longitude ?? null,
    location_status: store.location_status || (store.latitude != null && store.longitude != null ? 'verified' : 'needs_review'),
    contact_name: store.contact_name || '',
    contact_phone: store.contact_phone || '',
    google_maps_url: store.google_maps_url || '',
    source: 'brand_store',
  };
}

const BRAND_STORE_ENDPOINT_PREFIX = 'brand_store:';

function encodeEndpointRef(type, id) {
  return type === 'brand_store' ? `${BRAND_STORE_ENDPOINT_PREFIX}${id}` : Number(id);
}

function decodeEndpointRef(ref) {
  const raw = String(ref ?? '').trim();
  if (raw.startsWith(BRAND_STORE_ENDPOINT_PREFIX)) {
    const id = Number(raw.slice(BRAND_STORE_ENDPOINT_PREFIX.length));
    return Number.isFinite(id) ? { type: 'brand_store', id } : null;
  }
  if (!raw) return null;
  const id = Number(raw);
  return Number.isFinite(id) ? { type: 'record', id } : null;
}

function endpointSnapshot(ref) {
  const parsed = decodeEndpointRef(ref);
  if (!parsed) return null;
  if (parsed.type === 'brand_store') {
    const store = dbHelpers.getBrandStoreById(parsed.id);
    if (!store) return null;
    return {
      ...brandStoreSnapshot(store),
      id: encodeEndpointRef('brand_store', store.id),
      location_id: encodeEndpointRef('brand_store', store.id),
    };
  }
  return locationSnapshot(dbHelpers.getRecordById(parsed.id));
}

function routeEndpointSnapshot(route, kind) {
  return route?.[`${kind}_location_snapshot`] || endpointSnapshot(route?.[`${kind}_location_id`]);
}

function locationPoint(record) {
  const snapshot = locationSnapshot(record);
  return { id: record?.id, latitude: snapshot?.latitude ?? null, longitude: snapshot?.longitude ?? null, name: snapshot?.name || '' };
}

function snapshotPoint(snapshot) {
  return { id: snapshot?.id ?? null, latitude: snapshot?.latitude ?? null, longitude: snapshot?.longitude ?? null, name: snapshot?.name || '' };
}

function stopPoint(stop) {
  const brandSnapshot = stop.brand_store_id ? brandStoreSnapshot(dbHelpers.getBrandStoreById(stop.brand_store_id)) : null;
  const storedLatitude = number(stop.latitude_snapshot);
  const storedLongitude = number(stop.longitude_snapshot);
  if (storedLatitude != null && storedLongitude != null && Math.abs(storedLatitude) <= 90 && Math.abs(storedLongitude) <= 180 && !(storedLatitude === 0 && storedLongitude === 0)) {
    return {
      id: stop.location_id ?? stop.id,
      latitude: storedLatitude,
      longitude: storedLongitude,
      name: stop.store_name_snapshot || stop.location_name || brandSnapshot?.name || '',
    };
  }
  if (brandSnapshot) return null;
  return locationPoint(dbHelpers.getRecordById(stop.location_id));
}

function requirePoint(point) {
  if (!point || point.latitude == null || point.longitude == null) {
    return `Location requires coordinates before route optimization. ${point?.name || point?.id || ''}`.trim();
  }
  return null;
}

function requireCoordinates(record) {
  return requirePoint(locationPoint(record));
}

function projectBrandId(project) {
  if (!project) return null;
  if (project.brand_id != null) return Number(project.brand_id);
  const brand = dbHelpers.getBrands().find((row) => String(row.name || '').toLowerCase() === String(project.brand || '').toLowerCase());
  return brand?.id ?? null;
}

function assertProjectBrandStore(store, project, res, label) {
  const brandId = projectBrandId(project);
  if (!store) {
    res.status(400).json({ error: `${label} brand store not found` });
    return false;
  }
  if (brandId && Number(store.brand_id) !== Number(brandId)) {
    res.status(409).json({ error: `${label} belongs to a different brand` });
    return false;
  }
  if ((store.status || 'active') !== 'active') {
    res.status(400).json({ error: `${label} store is not active: ${store.store_name || store.store_code}` });
    return false;
  }
  return true;
}

function activeDeliveryConflicts(projectId, storeIds) {
  if (!storeIds.length) return [];
  const target = new Set(storeIds.map(Number));
  const activeStatuses = new Set(['planned', 'ready', 'loaded', 'dispatched', 'in_transit', 'partially_delivered']);
  const warnings = [];
  for (const delivery of dbHelpers.getDeliveriesByProject(projectId)) {
    if (!activeStatuses.has(delivery.status || 'planned')) continue;
    const routes = dbHelpers.getRoutesByDelivery(delivery.id);
    const stops = routes.flatMap((route) => dbHelpers.getStopsByRoute(route.id));
    for (const stop of stops) {
      if (!target.has(Number(stop.brand_store_id))) continue;
      const store = dbHelpers.getBrandStoreById(stop.brand_store_id);
      warnings.push({
        code: 'duplicate_active_delivery',
        brand_store_id: stop.brand_store_id,
        store_code: store?.store_code || stop.store_code_snapshot || '',
        store_name: store?.store_name || stop.store_name_snapshot || '',
        delivery_id: delivery.id,
        delivery_number: delivery.delivery_number,
        delivery_date: delivery.delivery_date,
      });
    }
  }
  return warnings;
}

function normalizeLocationKey(name, type) {
  return `${String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '')}|${String(type || '').toLowerCase().replace(/[^a-z0-9]+/g, '')}`;
}

function canAccessProject(staff, project) {
  if (!staff || !project) return false;
  if (isManage(staff)) return true;
  if (project.created_by === staff.id) return true;
  if (project.primary_project_manager_id === staff.id) return true;
  if (Array.isArray(project.project_manager_ids) && project.project_manager_ids.map(Number).includes(Number(staff.id))) return true;
  if (Array.isArray(project.team_member_ids) && project.team_member_ids.map(Number).includes(Number(staff.id))) return true;
  return dbHelpers.isProjectTeamMember(project.id, staff.id);
}

function isAssignedDriver(staff, route) {
  return !!staff && !!route && route.driver_id != null && Number(route.driver_id) === Number(staff.id);
}

function logAction({ projectId, type, message, staff, action, entity, entity_id, delivery_id, route_id, stop_id, proof_id, ...extra }) {
  const timestamp = new Date().toISOString();
  try {
    dbHelpers.addProjectActivity({
      project_id: projectId,
      type: `delivery_${type}`,
      message,
      actor_id: staff?.id || null,
      created_at: timestamp,
      meta: {
        actor: staff?.id || null,
        actor_name: staff?.name || '',
        action,
        entity,
        entity_id: entity_id ?? null,
        project_id: projectId ?? null,
        delivery_id: delivery_id ?? null,
        route_id: route_id ?? null,
        stop_id: stop_id ?? null,
        proof_id: proof_id ?? null,
        timestamp,
        ...extra,
      },
    });
  } catch (error) {
    console.error('[deliveries] activity log failed:', error.message);
  }
}

export function eventsForProjectEntity(projectId, entity, entityId) {
  return dbHelpers.getProjectActivity(projectId).filter((event) => {
    const meta = event.meta || {};
    return meta.entity === entity && String(meta.entity_id) === String(entityId);
  });
}

function stopSnapshot(stop) {
  if (!stop) return null;
  const proofs = dbHelpers.getProofsByStop(stop.id);
  const snapshotLocation = stop.brand_store_id ? brandStoreSnapshot(dbHelpers.getBrandStoreById(stop.brand_store_id)) : null;
  const location = snapshotLocation && (stop.store_name_snapshot || stop.store_code_snapshot)
    ? {
        ...snapshotLocation,
        name: stop.store_name_snapshot || snapshotLocation.name,
        address: stop.address_snapshot || snapshotLocation.address,
        latitude: stop.latitude_snapshot ?? null,
        longitude: stop.longitude_snapshot ?? null,
        location_status: stop.location_status_snapshot || (stop.latitude_snapshot != null && stop.longitude_snapshot != null ? 'verified' : 'needs_review'),
      }
    : locationSnapshot(dbHelpers.getRecordById(stop.location_id));
  return {
    ...stop,
    location,
    proofs,
    proof: proofs.find((p) => p.status === 'active') || null,
    proof_count: proofs.length,
    arrival_time: stop.actual_arrival_at || stop.arrival_time || stop.arrived_at || null,
  };
}

function routeSnapshot(route, includeEvents = false) {
  if (!route) return null;
  const result = {
    ...route,
    start_location: routeEndpointSnapshot(route, 'start'),
    end_location: routeEndpointSnapshot(route, 'end'),
    stops: dbHelpers.getStopsByRoute(route.id).map(stopSnapshot),
  };
  if (includeEvents) {
    const delivery = dbHelpers.getDeliveryById(route.delivery_id);
    result.events = eventsForProjectEntity(delivery?.project_id, 'route', route.id);
  }
  return result;
}

function deliverySnapshot(delivery) {
  if (!delivery) return null;
  return {
    ...delivery,
    start_location: endpointSnapshot(delivery.start_location_id),
    end_location: endpointSnapshot(delivery.end_location_id),
    routes: dbHelpers.getRoutesByDelivery(delivery.id).map((route) => routeSnapshot(route)),
  };
}

function progressFor(deliveries) {
  const rows = Array.isArray(deliveries) ? deliveries : [];
  const routes = rows.flatMap((d) => dbHelpers.getRoutesByDelivery(d.id));
  const stops = routes.flatMap((r) => dbHelpers.getStopsByRoute(r.id));
  const delivered = stops.filter((s) => s.status === 'delivered').length;
  const pending = stops.filter((s) => s.status === 'pending').length;
  const in_transit = stops.filter((s) => ['loaded', 'dispatched', 'arrived'].includes(s.status)).length;
  const failed = stops.filter((s) => ['failed', 'skipped'].includes(s.status)).length;
  return {
    projects_scope: 'project',
    deliveries: rows.length,
    routes: routes.length,
    stops: stops.length,
    delivered,
    pending,
    in_transit,
    failed,
    delivery_percent: stops.length ? Math.round((delivered / stops.length) * 100) : 0,
  };
}

function isProjectTeamMember(staff, project) {
  if (!staff || !project) return false;
  const id = Number(staff.id);
  if (project.primary_project_manager_id != null && Number(project.primary_project_manager_id) === id) return true;
  if (Array.isArray(project.project_manager_ids) && project.project_manager_ids.map(Number).includes(id)) return true;
  if (Array.isArray(project.team_member_ids) && project.team_member_ids.map(Number).includes(id)) return true;
  return !!dbHelpers.isProjectTeamMember?.(project.id, id);
}

function canManageProjectDelivery(staff, project) {
  return isManage(staff) || isProjectTeamMember(staff, project);
}

function requireManage(req, res, next) {
  if (!isManage(req.staff)) return res.status(403).json({ error: 'Delivery management access required' });
  next();
}

function requireProjectDeliveryManage(req, res, next) {
  const project = req.deliveryProject
    || (req.params.projectId ? dbHelpers.getProjectById(req.params.projectId) : null)
    || ((() => { if (!req.params.id) return null; const d = dbHelpers.getDeliveryById(req.params.id); return d ? dbHelpers.getProjectById(d.project_id) : null; })());
  if (!project) return res.status(404).json({ error: 'Project not found' });
  if (!canManageProjectDelivery(req.staff, project)) return res.status(403).json({ error: 'Delivery access required for this project' });
  req.deliveryProject = project;
  next();
}

function loadProject(req, res) {
  const project = dbHelpers.getProjectById(req.params.projectId);
  if (!project) {
    res.status(404).json({ error: 'Project not found' });
    return null;
  }
  if (!canAccessProject(req.staff, project)) {
    res.status(403).json({ error: 'Not authorized for this project' });
    return null;
  }
  return project;
}

function loadDelivery(req, res) {
  const delivery = dbHelpers.getDeliveryById(req.params.id);
  if (!delivery) {
    res.status(404).json({ error: 'Delivery not found' });
    return null;
  }
  const project = dbHelpers.getProjectById(delivery.project_id);
  const driver = dbHelpers.getRoutesByDelivery(delivery.id).some((route) => isAssignedDriver(req.staff, route));
  if (!canAccessProject(req.staff, project) && !driver) {
    res.status(403).json({ error: 'Not authorized for this delivery' });
    return null;
  }
  return { delivery, project };
}

function loadRoute(req, res) {
  const route = dbHelpers.getRouteById(req.params.id);
  if (!route) {
    res.status(404).json({ error: 'Route not found' });
    return null;
  }
  const delivery = dbHelpers.getDeliveryById(route.delivery_id);
  if (!delivery) {
    res.status(404).json({ error: 'Delivery not found' });
    return null;
  }
  const project = dbHelpers.getProjectById(delivery.project_id);
  if (!canAccessProject(req.staff, project) && !isAssignedDriver(req.staff, route)) {
    res.status(403).json({ error: 'Not authorized for this route' });
    return null;
  }
  return { route, delivery, project };
}

function loadStop(req, res) {
  const stop = dbHelpers.getStopById(req.params.id);
  if (!stop) {
    res.status(404).json({ error: 'Stop not found' });
    return null;
  }
  const route = dbHelpers.getRouteById(stop.route_id);
  if (!route) {
    res.status(404).json({ error: 'Route not found' });
    return null;
  }
  const loaded = loadRoute({ ...req, params: { ...req.params, id: route.id } }, res);
  if (!loaded) return null;
  return { stop, route, delivery: loaded.delivery, project: loaded.project };
}

function loadProof(req, res) {
  const proof = dbHelpers.getProofById(req.params.id);
  if (!proof) {
    res.status(404).json({ error: 'Proof not found' });
    return null;
  }
  const stop = dbHelpers.getStopById(proof.delivery_stop_id);
  if (!stop) {
    res.status(404).json({ error: 'Stop not found' });
    return null;
  }
  const loaded = loadStop({ ...req, params: { ...req.params, id: stop.id } }, res);
  if (!loaded) return null;
  return { proof, ...loaded };
}

function resolveDriver(id) {
  if (id == null || id === '') return { driver_id: null, driver_name: '' };
  const user = dbHelpers.getUserById(Number(id));
  if (!user || !user.is_team || user.is_active === false) return { error: 'Driver must be an active staff member' };
  return { driver_id: Number(id), driver_name: user.name || user.email || '' };
}

function validateLocationRefs(ids, label, res, options = {}) {
  const refs = [];
  for (const id of ids) {
    const parsed = decodeEndpointRef(id);
    if (!parsed) {
      res.status(400).json({ error: `${label} location not found: ${id}` });
      return null;
    }
    if (parsed.type === 'brand_store') {
      if (!options.allowBrandStores) {
        res.status(400).json({ error: `${label} brand store is not allowed here` });
        return null;
      }
      const store = dbHelpers.getBrandStoreById(parsed.id);
      if (!assertProjectBrandStore(store, options.project, res, label)) return null;
      refs.push({ id: encodeEndpointRef('brand_store', store.id), source: 'brand_store', store });
      continue;
    }
    const record = dbHelpers.getRecordById(parsed.id);
    if (!record) {
      res.status(400).json({ error: `${label} location not found: ${id}` });
      return null;
    }
    refs.push({ id: record.id, source: 'record', record });
  }
  return refs;
}

function activeProof(stopId) {
  return dbHelpers.getProofsByStop(stopId).find((p) => p.status === 'active') || null;
}

function completeDeliveredStop(req, stop, route, delivery, project, body, { manualAt = null, force = false, auto = false } = {}) {
  const now = new Date().toISOString();
  const patch = { status: 'delivered', delivered_at: manualAt || now };
  if (body.receiver_name !== undefined) patch.receiver_name = String(body.receiver_name || '');
  if (body.receiver_phone !== undefined) patch.receiver_phone = String(body.receiver_phone || '');
  if (body.notes !== undefined) patch.notes = String(body.notes || '');
  const updated = dbHelpers.updateStop(stop.id, patch);
  logAction({
    projectId: project?.id,
    type: 'stop_status_changed',
    message: `Stop ${stop.id} delivered`,
    staff: req.staff,
    action: 'stop_delivered',
    entity: 'stop',
    entity_id: stop.id,
    delivery_id: delivery.id,
    route_id: route.id,
    stop_id: stop.id,
    status: 'delivered',
    auto,
    force,
  });
  const stops = dbHelpers.getStopsByRoute(route.id);
  if (stops.length && stops.every((s) => s.status === 'delivered')) {
    dbHelpers.updateRoute(route.id, { route_status: 'completed', completed_at: now });
    logAction({
      projectId: project?.id,
      type: 'route_completed',
      message: `Route ${route.route_number || route.id} completed`,
      staff: req.staff,
      action: 'route_completed',
      entity: 'route',
      entity_id: route.id,
      delivery_id: delivery.id,
      route_id: route.id,
    });
    const routes = dbHelpers.getRoutesByDelivery(delivery.id);
    if (routes.length && routes.every((r) => r.route_status === 'completed')) {
      dbHelpers.updateDelivery(delivery.id, { status: 'delivered' });
      logAction({
        projectId: project?.id,
        type: 'delivery_completed',
        message: `Delivery ${delivery.delivery_number} delivered`,
        staff: req.staff,
        action: 'delivery_completed',
        entity: 'delivery',
        entity_id: delivery.id,
        delivery_id: delivery.id,
      });
    }
  }
  return updated;
}

router.get('/delivery-locations', requireStaff, (req, res) => {
  try {
    const q = String(req.query.search || '').toLowerCase().trim();
    const locations = dbHelpers.getAllRecords()
      .map(locationSnapshot)
      .filter((item) => item && item.latitude != null && item.longitude != null)
      .filter((item) => !q || [item.name, item.type, item.address, item.city, item.area, item.gmap_query, item.pin_code, item.file_name].some((v) => String(v || '').toLowerCase().includes(q)));
    res.json({ locations });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load delivery locations', details: error.message });
  }
});

router.post('/delivery-locations', requireStaff, (req, res) => {
  try {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const latitude = number(body.latitude);
    const longitude = number(body.longitude);
    if (!name || latitude == null || longitude == null) return res.status(400).json({ error: 'Name and coordinates are required' });
    const normalized = normalizeLocationKey(name, body.type);
    const existing = dbHelpers.getAllRecordsRaw().find((record) => {
      const d = record.data || {};
      return normalizeLocationKey(d.name, d.type) === normalized;
    });
    if (existing) return res.status(409).json({ error: 'Location already exists', existing: locationSnapshot(existing) });
    const file = dbHelpers.getSheetFile();
    const data = {
      name,
      type: String(body.type || '').trim(),
      address: String(body.address || '').trim(),
      lat: latitude,
      lng: longitude,
      latitude,
      longitude,
      contact_name: String(body.contact_name || '').trim(),
      contact_phone: String(body.contact_phone || '').trim(),
      manager_contact: { name: String(body.contact_name || '').trim(), phone: String(body.contact_phone || '').trim() },
      pin_code: String(body.pin_code || '').trim(),
      sheet_id: `manual|${normalized}`,
      source: 'inhouse',
      is_active: true,
    };
    const record = dbHelpers.appendRecord(file ? file.id : null, data);
    dbHelpers.write();
    res.json({ success: true, location: locationSnapshot(record) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create delivery location', details: error.message });
  }
});

router.get('/projects/:projectId/brand-stores', requireStaff, (req, res) => {
  try {
    const project = loadProject(req, res);
    if (!project) return;
    const brandId = projectBrandId(project);
    const stores = dbHelpers.getBrandStores({
      brandId,
      status: req.query.status || 'active',
      search: req.query.search,
      city: req.query.city,
      state: req.query.state,
      pincode: req.query.pincode,
      includeInactive: String(req.query.includeInactive || '') === 'true',
    });
    const conflicts = activeDeliveryConflicts(project.id, stores.map((store) => store.id));
    const byStore = new Map();
    for (const warning of conflicts) {
      if (!byStore.has(warning.brand_store_id)) byStore.set(warning.brand_store_id, []);
      byStore.get(warning.brand_store_id).push(warning);
    }
    res.json({
      brand_id: brandId,
      brand: dbHelpers.getBrandById(brandId)?.name || project.brand || '',
      stores: stores.map((store) => ({
        ...brandStoreSnapshot(store),
        store_code: store.store_code,
        store_name: store.store_name,
        status: store.status,
        location_status: store.location_status || (store.latitude != null && store.longitude != null ? 'verified' : 'needs_review'),
        location_verified: store.location_verified,
        geocoding_provider: store.geocoding_provider || null,
        google_maps_url: store.google_maps_url,
        email: store.email,
        conflicts: byStore.get(store.id) || [],
        active_delivery_count: (byStore.get(store.id) || []).length,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load project brand stores', details: error.message });
  }
});

router.get('/projects/:projectId/deliveries', requireStaff, (req, res) => {
  try {
    if (!loadProject(req, res)) return;
    const deliveries = dbHelpers.getDeliveriesByProject(req.params.projectId).map(deliverySnapshot);
    res.json({ deliveries, progress: progressFor(deliveries) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load deliveries', details: error.message });
  }
});

router.get('/projects/:projectId/delivery-progress', requireStaff, (req, res) => {
  try {
    if (!loadProject(req, res)) return;
    res.json({ progress: progressFor(dbHelpers.getDeliveriesByProject(req.params.projectId)) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load delivery progress', details: error.message });
  }
});

router.post('/projects/:projectId/deliveries', requireStaff, (req, res, next) => { const p = loadProject(req,res); if(!p) return; req.deliveryProject=p; next(); }, requireProjectDeliveryManage, (req, res) => {
  try {
    const project = loadProject(req, res);
    if (!project) return;
    const body = req.body || {};
    if (body.status != null && !DELIVERY_STATUSES.has(body.status)) return res.status(400).json({ error: 'Invalid delivery status' });
    const delivery = dbHelpers.addDelivery({
      ...body,
      project_id: project.id,
      brand_id: projectBrandId(project),
      delivery_number: String(body.delivery_number || '').trim() || null,
      created_by: req.staff.id,
    });
    logAction({
      projectId: project.id,
      type: 'created',
      message: `Delivery ${delivery.delivery_number} created`,
      staff: req.staff,
      action: 'delivery_created',
      entity: 'delivery',
      entity_id: delivery.id,
      delivery_id: delivery.id,
    });
    res.json({ success: true, delivery: deliverySnapshot(delivery) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create delivery', details: error.message });
  }
});

router.get('/deliveries/:id', requireStaff, (req, res) => {
  try {
    const loaded = loadDelivery(req, res);
    if (!loaded) return;
    const delivery = deliverySnapshot(loaded.delivery);
    res.json({ delivery, routes: delivery.routes, progress: progressFor([loaded.delivery]) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load delivery', details: error.message });
  }
});

router.put('/deliveries/:id', requireStaff, requireProjectDeliveryManage, (req, res) => {
  try {
    const loaded = loadDelivery(req, res);
    if (!loaded) return;
    if (req.body?.status != null && !DELIVERY_STATUSES.has(req.body.status)) return res.status(400).json({ error: 'Invalid delivery status' });
    const delivery = dbHelpers.updateDelivery(loaded.delivery.id, req.body || {});
    logAction({
      projectId: loaded.project?.id,
      type: 'updated',
      message: `Delivery ${delivery.delivery_number} updated`,
      staff: req.staff,
      action: 'delivery_updated',
      entity: 'delivery',
      entity_id: delivery.id,
      delivery_id: delivery.id,
    });
    res.json({ success: true, delivery: deliverySnapshot(delivery) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update delivery', details: error.message });
  }
});

router.delete('/deliveries/:id', requireStaff, requireProjectDeliveryManage, (req, res) => {
  try {
    const loaded = loadDelivery(req, res);
    if (!loaded) return;
    logAction({
      projectId: loaded.project?.id,
      type: 'deleted',
      message: `Delivery ${loaded.delivery.delivery_number} deleted`,
      staff: req.staff,
      action: 'delivery_deleted',
      entity: 'delivery',
      entity_id: loaded.delivery.id,
      delivery_id: loaded.delivery.id,
    });
    dbHelpers.deleteDelivery(loaded.delivery.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete delivery', details: error.message });
  }
});

router.post('/deliveries/:id/routes', requireStaff, requireProjectDeliveryManage, (req, res) => {
  try {
    const loaded = loadDelivery(req, res);
    if (!loaded) return;
    const body = req.body || {};
    const endpointOptions = { project: loaded.project, allowBrandStores: true };
    const startIds = validateLocationRefs([body.start_location_id], 'Start', res, endpointOptions);
    if (!startIds) return;
    const endIds = validateLocationRefs([body.end_location_id], 'End', res, endpointOptions);
    if (!endIds) return;
    const rawStopIds = [];
    const storeStops = [];
    if (Array.isArray(body.stop_location_ids)) rawStopIds.push(...body.stop_location_ids);
    if (Array.isArray(body.stops)) {
      for (const row of body.stops) {
        if (row && typeof row === 'object' && (row.brand_store_id != null || row.store_code)) {
          storeStops.push(row);
          continue;
        }
        const id = row && typeof row === 'object' ? (row.location_id ?? row.id) : row;
        if (id != null) rawStopIds.push(id);
      }
    }
    for (const row of storeStops) {
      const store = row.brand_store_id != null
        ? dbHelpers.getBrandStoreById(row.brand_store_id)
        : dbHelpers.getBrandStoreByCode(projectBrandId(loaded.project), row.store_code);
      if (!assertProjectBrandStore(store, loaded.project, res, 'Stop')) return;
      if (storeStops.filter((item) => Number(item.brand_store_id) === Number(store.id) || String(item.store_code || '').toUpperCase() === String(store.store_code || '').toUpperCase()).length > 1) {
        return res.status(400).json({ error: `Duplicate store in route: ${store.store_code}` });
      }
    }
    const stopIds = rawStopIds.map(Number);
    if (stopIds.some((id) => !Number.isFinite(id))) return res.status(400).json({ error: 'Invalid stop location id' });
    if (stopIds.length) {
      const records = validateLocationRefs(stopIds, 'Stop', res);
      if (!records) return;
    }
    const driver = resolveDriver(body.driver_id);
    if (driver.error) return res.status(400).json({ error: driver.error });
    const existing = dbHelpers.getRoutesByDelivery(loaded.delivery.id);
    const rawVehicle = body.vehicle_id != null && body.vehicle_id !== '' ? String(body.vehicle_id).trim() : '';
    const numericVehicle = Number(rawVehicle);
    const route = dbHelpers.addRoute({
      delivery_id: loaded.delivery.id,
      route_number: `RT-${String(existing.length + 1).padStart(3, '0')}`,
      name: String(body.name || '').trim(),
      driver_id: driver.driver_id,
      driver_name: driver.driver_name,
      vehicle_id: rawVehicle ? (Number.isFinite(numericVehicle) ? numericVehicle : rawVehicle) : null,
      start_location_id: startIds[0].id,
      start_location_snapshot: endpointSnapshot(startIds[0].id),
      end_location_id: endIds[0].id,
      end_location_snapshot: endpointSnapshot(endIds[0].id),
    });
    const stopPayload = [
      ...storeStops.map((row, index) => {
        const store = row.brand_store_id != null
          ? dbHelpers.getBrandStoreById(row.brand_store_id)
          : dbHelpers.getBrandStoreByCode(projectBrandId(loaded.project), row.store_code);
        return {
          route_id: route.id,
          location_id: store.id,
          brand_store_id: store.id,
          store_code_snapshot: store.store_code,
          store_name_snapshot: store.store_name,
          address_snapshot: store.address,
          latitude_snapshot: store.latitude ?? null,
          longitude_snapshot: store.longitude ?? null,
          location_status_snapshot: store.location_status || (store.latitude != null && store.longitude != null ? 'verified' : 'needs_review'),
          proof_required: row.proof_required !== false,
          sequence_no: stopIds.length + index + 1,
        };
      }),
      ...stopIds.map((locationId, index) => ({ route_id: route.id, location_id: locationId, sequence_no: storeStops.length + index + 1 })),
    ];
    if (stopPayload.length) dbHelpers.addStops(stopPayload);
    logAction({
      projectId: loaded.project?.id,
      type: 'route_created',
      message: `Route ${route.route_number} created`,
      staff: req.staff,
      action: 'route_created',
      entity: 'route',
      entity_id: route.id,
      delivery_id: loaded.delivery.id,
      route_id: route.id,
      stop_count: stopPayload.length,
    });
    res.json({ success: true, route: routeSnapshot(route) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create route', details: error.message });
  }
});

router.get('/delivery-routes/:id', requireStaff, (req, res) => {
  try {
    const loaded = loadRoute(req, res);
    if (!loaded) return;
    res.json({ route: routeSnapshot(loaded.route, true), stops: dbHelpers.getStopsByRoute(loaded.route.id).map(stopSnapshot), events: eventsForProjectEntity(loaded.project?.id, 'route', loaded.route.id) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load route', details: error.message });
  }
});

router.put('/delivery-routes/:id', requireStaff, (req, res, next) => { const loaded = loadRoute(req,res); if(!loaded) return; req.deliveryProject = loaded.project; req.loadedRoute = loaded; next(); }, requireProjectDeliveryManage, (req, res) => {
  try {
    const loaded = req.loadedRoute || loadRoute(req, res);
    if (!loaded) return;
    const body = req.body || {};
    const patch = {};
    if (body.name !== undefined) patch.name = String(body.name || '').trim();
    if (body.vehicle_id !== undefined) {
      const rawVehicle = body.vehicle_id == null || body.vehicle_id === '' ? '' : String(body.vehicle_id).trim();
      const numericVehicle = Number(rawVehicle);
      patch.vehicle_id = rawVehicle ? (Number.isFinite(numericVehicle) ? numericVehicle : rawVehicle) : null;
    }
    if (body.route_status !== undefined) {
      if (!ROUTE_STATUSES.has(body.route_status)) return res.status(400).json({ error: 'Invalid route status' });
      patch.route_status = body.route_status;
    }
    const endpointOptions = { project: loaded.project, allowBrandStores: true };
    if (body.start_location_id !== undefined) {
      const records = validateLocationRefs([body.start_location_id], 'Start', res, endpointOptions);
      if (!records) return;
      patch.start_location_id = records[0].id;
      patch.start_location_snapshot = endpointSnapshot(records[0].id);
    }
    if (body.end_location_id !== undefined) {
      const records = validateLocationRefs([body.end_location_id], 'End', res, endpointOptions);
      if (!records) return;
      patch.end_location_id = records[0].id;
      patch.end_location_snapshot = endpointSnapshot(records[0].id);
    }
    let driverChanged = false;
    if (body.driver_id !== undefined) {
      const driver = resolveDriver(body.driver_id);
      if (driver.error) return res.status(400).json({ error: driver.error });
      driverChanged = Number(loaded.route.driver_id || 0) !== Number(driver.driver_id || 0);
      patch.driver_id = driver.driver_id;
      patch.driver_name = driver.driver_name;
    }
    const route = dbHelpers.updateRoute(loaded.route.id, patch);
    if (driverChanged) {
      logAction({
        projectId: loaded.project?.id,
        type: 'driver_assigned',
        message: `Driver ${route.driver_name || route.driver_id || 'unassigned'} assigned to route ${route.route_number}`,
        staff: req.staff,
        action: 'driver_assigned',
        entity: 'route',
        entity_id: route.id,
        delivery_id: route.delivery_id,
        route_id: route.id,
        driver_id: route.driver_id,
        driver_name: route.driver_name,
      });
    }
    logAction({
      projectId: loaded.project?.id,
      type: 'route_updated',
      message: `Route ${route.route_number} updated`,
      staff: req.staff,
      action: 'route_updated',
      entity: 'route',
      entity_id: route.id,
      delivery_id: route.delivery_id,
      route_id: route.id,
    });
    res.json({ success: true, route: routeSnapshot(route) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update route', details: error.message });
  }
});

function routeMatrixContext(route) {
  const stops = dbHelpers.getStopsByRoute(route.id);
  const start = routeEndpointSnapshot(route, 'start');
  const end = routeEndpointSnapshot(route, 'end');
  const missingStart = requirePoint(snapshotPoint(start));
  if (missingStart) return { error: missingStart };
  const missingEnd = requirePoint(snapshotPoint(end));
  if (missingEnd) return { error: missingEnd };
  const stopPoints = stops.map(stopPoint);
  const missingStops = [];
  stopPoints.forEach((point, index) => {
    const missing = requirePoint(point);
    if (missing) missingStops.push({ stop: stops[index], point, missing });
  });
  if (missingStops.length) {
    const names = missingStops.slice(0, 3)
      .map(({ stop, point }) => point?.name || stop.store_name_snapshot || stop.store_code_snapshot || stop.location_name)
      .filter(Boolean);
    return {
      error: `${missingStops.length} selected store${missingStops.length > 1 ? 's are' : ' is'} missing coordinates. Location requires coordinates before route optimization.${names.length ? ` ${names.join(', ')}` : ''}`,
      missing_count: missingStops.length,
      missing_stops: missingStops.map(({ stop, point }) => ({ id: stop.id, name: point?.name || stop.store_name_snapshot || stop.store_code_snapshot || null })),
    };
  }
  const points = [snapshotPoint(start), ...stopPoints, snapshotPoint(end)];
  return { stops, start, end, stopPoints, points };
}

router.post('/delivery-routes/:id/optimize', requireStaff, (req, res, next) => { const loaded = loadRoute(req,res); if(!loaded) return; req.deliveryProject = loaded.project; req.loadedRoute = loaded; next(); }, requireProjectDeliveryManage, async (req, res) => {
  try {
    const loaded = req.loadedRoute || loadRoute(req, res);
    if (!loaded) return;
    if (TERMINAL_ROUTE_STATUSES.has(loaded.route.route_status)) return res.status(409).json({ error: 'Completed routes cannot be optimized' });
    const context = routeMatrixContext(loaded.route);
    if (context.error) return res.status(400).json({ error: context.error, missing_count: context.missing_count || 0, missing_stops: context.missing_stops || [] });
    const settings = dbHelpers.getSettings()?.delivery || {};
    const preferences = {
      provider: settings.optimization_provider || 'auto',
      optimize_by: req.body?.preferences?.optimize_by || req.body?.optimize_by || 'duration',
    };
    const travel = await buildTravelMatrix(context.points, { preferences });
    const result = optimizeRoute({
      start: 0,
      end: context.points.length - 1,
      stops: context.stops.map((stop, index) => {
        const point = context.points[index + 1];
        return { id: stop.id, location_id: stop.location_id, latitude: point.latitude, longitude: point.longitude };
      }),
      matrix: travel,
      preferences,
    });
    const order = result.orderedStops.map((stop) => stop.id);
    for (const stop of context.stops) {
      const index = order.indexOf(stop.id);
      if (index >= 0) dbHelpers.updateStop(stop.id, { sequence_no: index + 1 });
    }
    const method = `${travel.provider}+${result.metadata.algorithm}`;
    const route = dbHelpers.updateRoute(loaded.route.id, {
      optimization_status: 'optimized',
      optimization_method: method,
      optimized_distance: result.total_distance_m,
      optimized_duration: result.estimated_duration_s,
    });
    const warnings = [...travel.warnings, ...result.metadata.warnings];
    logAction({
      projectId: loaded.project?.id,
      type: 'route_optimized',
      message: `Route ${route.route_number} optimized`,
      staff: req.staff,
      action: 'route_optimized',
      entity: 'route',
      entity_id: route.id,
      delivery_id: route.delivery_id,
      route_id: route.id,
      provider: travel.provider,
      algorithm: result.metadata.algorithm,
      optimize_by: result.metadata.optimize_by,
      total_distance_m: result.total_distance_m,
      estimated_duration_s: result.estimated_duration_s,
      warnings,
    });
    res.json({
      success: true,
      route: routeSnapshot(route),
      optimization: {
        provider: travel.provider,
        algorithm: result.metadata.algorithm,
        optimize_by: result.metadata.optimize_by,
        warnings,
        total_distance_m: result.total_distance_m,
        estimated_duration_s: result.estimated_duration_s,
        metadata: result.metadata,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to optimize route', details: error.message });
  }
});

router.post('/delivery-routes/:id/reorder', requireStaff, (req, res, next) => { const loaded = loadRoute(req,res); if(!loaded) return; req.deliveryProject = loaded.project; req.loadedRoute = loaded; next(); }, requireProjectDeliveryManage, async (req, res) => {
  try {
    const loaded = req.loadedRoute || loadRoute(req, res);
    if (!loaded) return;
    const stops = dbHelpers.getStopsByRoute(loaded.route.id);
    const ids = Array.isArray(req.body?.ordered_stop_ids) ? req.body.ordered_stop_ids.map(Number) : [];
    if (ids.length !== stops.length || new Set(ids).size !== stops.length || ids.some((id) => !stops.some((s) => s.id === id))) {
      return res.status(400).json({ error: 'ordered_stop_ids must include every stop exactly once' });
    }
    const context = routeMatrixContext(loaded.route);
    if (context.error) return res.status(400).json({ error: context.error });
    const settings = dbHelpers.getSettings()?.delivery || {};
    const travel = await buildTravelMatrix(context.points, { preferences: { provider: settings.optimization_provider || 'auto' } });
    const indexes = [0, ...ids.map((id) => context.stops.findIndex((s) => s.id === id) + 1), context.points.length - 1];
    const totals = routeDistance(indexes, travel);
    for (const id of ids) dbHelpers.updateStop(id, { sequence_no: ids.indexOf(id) + 1 });
    const route = dbHelpers.updateRoute(loaded.route.id, {
      optimization_status: 'manually_adjusted',
      optimization_method: 'manual_reorder',
      optimized_distance: totals.total_distance_m,
      optimized_duration: totals.estimated_duration_s,
    });
    logAction({
      projectId: loaded.project?.id,
      type: 'stop_reordered',
      message: `Stops manually reordered on route ${route.route_number}`,
      staff: req.staff,
      action: 'stop_reordered',
      entity: 'route',
      entity_id: route.id,
      delivery_id: route.delivery_id,
      route_id: route.id,
      ordered_stop_ids: ids,
    });
    res.json({
      success: true,
      route: routeSnapshot(route),
      recalculated: {
        total_distance_m: totals.total_distance_m,
        estimated_duration_s: totals.estimated_duration_s,
        provider: travel.provider,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reorder stops', details: error.message });
  }
});

router.post('/delivery-stops/:id/status', requireStaff, (req, res) => {
  try {
    const loaded = loadStop(req, res);
    if (!loaded) return;
    const body = req.body || {};
    const status = body.status;
    if (!STOP_STATUSES.has(status)) return res.status(400).json({ error: 'Invalid stop status' });
    const driver = isAssignedDriver(req.staff, loaded.route);
    if (driver && !isManage(req.staff) && !DRIVER_STATUSES.has(status)) return res.status(403).json({ error: 'Drivers may only set arrived, delivered, failed or skipped' });
    if (!isOps(req.staff) && !driver) return res.status(403).json({ error: 'Not authorized to update this stop' });
    const manualAt = body.delivered_at;
    if (manualAt && !isOps(req.staff)) return res.status(403).json({ error: 'Only managers and ops may set a delivery time' });
    const force = body.force === true;
    if (status === 'delivered') {
      const settings = dbHelpers.getSettings()?.delivery || {};
      const required = stopSnapshot(loaded.stop).proof_required !== false && settings.proof_required_for_delivered !== false;
      if (required && !activeProof(loaded.stop.id) && !(isOps(req.staff) && force)) {
        return res.status(403).json({ error: 'An active proof photo is required before marking delivered' });
      }
      if (required && !activeProof(loaded.stop.id) && isOps(req.staff) && force) {
        logAction({
          projectId: loaded.project?.id,
          type: 'delivered_override',
          message: `Proof requirement overridden for stop ${loaded.stop.id}`,
          staff: req.staff,
          action: 'proof_override',
          entity: 'stop',
          entity_id: loaded.stop.id,
          delivery_id: loaded.delivery.id,
          route_id: loaded.route.id,
          stop_id: loaded.stop.id,
        });
      }
    }
    if (manualAt) {
      logAction({
        projectId: loaded.project?.id,
        type: 'delivery_time_manually_set',
        message: `Delivery time manually set for stop ${loaded.stop.id}`,
        staff: req.staff,
        action: 'delivery_time_manually_set',
        entity: 'stop',
        entity_id: loaded.stop.id,
        delivery_id: loaded.delivery.id,
        route_id: loaded.route.id,
        stop_id: loaded.stop.id,
        delivered_at: manualAt,
      });
    }
    let stop;
    if (status === 'delivered') {
      stop = completeDeliveredStop(req, loaded.stop, loaded.route, loaded.delivery, loaded.project, body, { manualAt: manualAt || null, force });
    } else {
      const patch = { status };
      if (status === 'arrived') patch.actual_arrival_at = new Date().toISOString();
      if (body.receiver_name !== undefined) patch.receiver_name = String(body.receiver_name || '');
      if (body.receiver_phone !== undefined) patch.receiver_phone = String(body.receiver_phone || '');
      if (body.notes !== undefined) patch.notes = String(body.notes || '');
      stop = dbHelpers.updateStop(loaded.stop.id, patch);
      logAction({
        projectId: loaded.project?.id,
        type: 'stop_status_changed',
        message: `Stop ${stop.id} status changed to ${status}`,
        staff: req.staff,
        action: 'stop_status_changed',
        entity: 'stop',
        entity_id: stop.id,
        delivery_id: loaded.delivery.id,
        route_id: loaded.route.id,
        stop_id: stop.id,
        status,
      });
    }
    res.json({ success: true, stop: stopSnapshot(stop) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update stop status', details: error.message });
  }
});

function proofUploadMiddleware(req, res, next) {
  proofUpload.fields([{ name: 'photo', maxCount: 1 }, { name: 'image', maxCount: 1 }])(req, res, (error) => {
    if (error) return res.status(400).json({ error: error.message || 'Proof upload failed' });
    next();
  });
}

router.post('/delivery-stops/:id/proof', requireStaff, proofUploadMiddleware, (req, res) => {
  try {
    const loaded = loadStop(req, res);
    if (!loaded) return;
    if (!isOps(req.staff) && !isAssignedDriver(req.staff, loaded.route)) return res.status(403).json({ error: 'Not authorized to upload proof for this stop' });
    const file = req.files?.photo?.[0] || req.files?.image?.[0];
    if (!file) return res.status(400).json({ error: 'No proof image provided (field "photo")' });
    const mime = String(file.mimetype || '').toLowerCase();
    const expectedExt = MIME_EXTENSIONS.get(mime);
    const actualExt = path.extname(file.originalname || '').toLowerCase();
    if (!expectedExt) return res.status(400).json({ error: 'Unsupported proof image type' });
    const extensionMatches = actualExt === expectedExt || (['image/jpeg', 'image/jpg'].includes(mime) && actualExt === '.jpeg');
    if (!extensionMatches) {
      return res.status(400).json({ error: 'File extension does not match image type' });
    }
    const validation = validateImageBuffer(file.buffer, mime);
    if (!validation.ok) return res.status(400).json({ error: validation.error });
    const metadata = extractImageMetadata(file.buffer, mime);
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${expectedExt}`;
    fs.writeFileSync(path.join(uploadDir, filename), file.buffer);
    const previous = activeProof(loaded.stop.id);
    const proof = dbHelpers.addProof({
      delivery_stop_id: loaded.stop.id,
      file_url: `/uploads/${filename}`,
      original_filename: file.originalname,
      mime_type: mime,
      file_size: file.size,
      file_hash: crypto.createHash('sha256').update(file.buffer).digest('hex'),
      photo_taken_at: metadata.photo_taken_at,
      uploaded_by: req.staff.id,
      uploaded_by_name: req.staff.name || '',
      metadata_available: metadata.metadata_available,
      exif_latitude: metadata.exif_latitude,
      exif_longitude: metadata.exif_longitude,
      exif_device: metadata.exif_device,
      exif_orientation: metadata.exif_orientation,
      notes: String(req.body?.notes || ''),
      replaces_proof_id: previous?.id ?? null,
    });
    if (previous) dbHelpers.updateProof(previous.id, { status: 'replaced', superseded_by: proof.id });
    logAction({
      projectId: loaded.project?.id,
      type: 'photo_uploaded',
      message: `Proof photo uploaded for stop ${loaded.stop.id}`,
      staff: req.staff,
      action: 'photo_uploaded',
      entity: 'proof',
      entity_id: proof.id,
      delivery_id: loaded.delivery.id,
      route_id: loaded.route.id,
      stop_id: loaded.stop.id,
      proof_id: proof.id,
      file_url: proof.file_url,
      replaced_proof_id: previous?.id ?? null,
    });
    let stop = dbHelpers.getStopById(loaded.stop.id);
    const settings = dbHelpers.getSettings()?.delivery || {};
    if (settings.auto_delivered_on_proof && stop.status !== 'delivered') {
      stop = completeDeliveredStop(req, stop, loaded.route, loaded.delivery, loaded.project, {}, { auto: true });
    }
    res.json({ success: true, proof, stop: stopSnapshot(stop) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload proof', details: error.message });
  }
});

router.get('/delivery-stops/:id/proof', requireStaff, (req, res) => {
  try {
    const loaded = loadStop(req, res);
    if (!loaded) return;
    const proofs = dbHelpers.getProofsByStop(loaded.stop.id);
    res.json({ proofs, proof: proofs.find((p) => p.status === 'active') || null });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load proof', details: error.message });
  }
});

function verifyProof(req, res, status, preloaded) {
  try {
    const proof = preloaded?.proof || dbHelpers.getProofById(req.params.id);
    if (!proof) return res.status(404).json({ error: 'Proof not found' });
    const stop = preloaded?.stop || dbHelpers.getStopById(proof.delivery_stop_id);
    const loaded = preloaded || (stop ? loadStop({ ...req, params: { ...req.params, id: stop.id } }, res) : null);
    if (!loaded) return;
    const updated = dbHelpers.updateProof(proof.id, {
      verification_status: status,
      notes: String(req.body?.notes || ''),
      [status === 'verified' ? 'verified_by' : 'rejected_by']: req.staff.id,
      [status === 'verified' ? 'verified_by_name' : 'rejected_by_name']: req.staff.name || '',
      [status === 'verified' ? 'verified_at' : 'rejected_at']: new Date().toISOString(),
      status: status === 'rejected' ? 'rejected' : 'active',
    });
    logAction({
      projectId: loaded.project?.id,
      type: status === 'verified' ? 'photo_verified' : 'photo_rejected',
      message: `Proof ${proof.id} ${status}`,
      staff: req.staff,
      action: status === 'verified' ? 'photo_verified' : 'photo_rejected',
      entity: 'proof',
      entity_id: proof.id,
      delivery_id: loaded.delivery.id,
      route_id: loaded.route.id,
      stop_id: stop.id,
      proof_id: proof.id,
      notes: req.body?.notes || '',
    });
    res.json({ success: true, proof: updated });
  } catch (error) {
    res.status(500).json({ error: `Failed to ${status === 'verified' ? 'verify' : 'reject'} proof`, details: error.message });
  }
}

router.post('/delivery-proofs/:id/verify', requireStaff, (req, res, next) => { const loaded = loadProof(req,res); if(!loaded) return; req.deliveryProject = loaded.project; req.loadedProof = loaded; next(); }, requireProjectDeliveryManage, (req, res) => verifyProof(req, res, 'verified', req.loadedProof));
router.post('/delivery-proofs/:id/reject', requireStaff, (req, res, next) => { const loaded = loadProof(req,res); if(!loaded) return; req.deliveryProject = loaded.project; req.loadedProof = loaded; next(); }, requireProjectDeliveryManage, (req, res) => verifyProof(req, res, 'rejected', req.loadedProof));

router.delete('/delivery-proofs/:id', requireStaff, (req, res, next) => { const loaded = loadProof(req,res); if(!loaded) return; req.deliveryProject = loaded.project; req.loadedProof = loaded; next(); }, requireProjectDeliveryManage, (req, res) => {
  try {
    const proof = dbHelpers.getProofById(req.params.id);
    if (!proof) return res.status(404).json({ error: 'Proof not found' });
    const stop = dbHelpers.getStopById(proof.delivery_stop_id);
    const route = stop ? dbHelpers.getRouteById(stop.route_id) : null;
    dbHelpers.deleteProof(proof.id);
    // if active proof removed, promote latest remaining
    if (stop) {
      const remaining = dbHelpers.getProofsByStop(stop.id);
      const active = remaining.find((p) => p.status === 'active');
      if (!active && remaining[0]) dbHelpers.updateProof(remaining[0].id, { status: 'active' });
    }
    logAction({
      projectId: route?.project_id || stop?.project_id || null,
      type: 'proof_deleted',
      message: `Proof ${proof.id} removed for stop ${proof.delivery_stop_id}`,
      staff: req.staff,
      action: 'proof_deleted',
      entity: 'proof',
      entity_id: proof.id,
      delivery_id: route?.delivery_id,
      route_id: route?.id,
      stop_id: proof.delivery_stop_id,
      proof_id: proof.id,
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete proof', details: error.message });
  }
});

router.delete('/delivery-stops/:id/proof', requireStaff, (req, res, next) => { const loaded = loadStop(req,res); if(!loaded) return; req.deliveryProject = loaded.project; req.loadedStop = loaded; next(); }, requireProjectDeliveryManage, (req, res) => {
  try {
    const loaded = req.loadedStop;
    if (!loaded) return;
    if (!isManage(req.staff) && !isAssignedDriver(req.staff, loaded.route)) return res.status(403).json({ error: 'Not authorized to remove proof for this stop' });
    const proof = activeProof(loaded.stop.id) || dbHelpers.getProofsByStop(loaded.stop.id)[0];
    if (!proof) return res.status(404).json({ error: 'No proof found' });
    dbHelpers.deleteProof(proof.id);
    const remaining = dbHelpers.getProofsByStop(loaded.stop.id);
    const active = remaining.find((p) => p.status === 'active');
    if (!active && remaining[0]) dbHelpers.updateProof(remaining[0].id, { status: 'active' });
    logAction({
      projectId: loaded.route.project_id,
      type: 'proof_deleted',
      message: `Proof removed for stop ${loaded.stop.id}`,
      staff: req.staff,
      action: 'proof_deleted',
      entity: 'proof',
      entity_id: proof.id,
      delivery_id: loaded.route.delivery_id,
      route_id: loaded.route.id,
      stop_id: loaded.stop.id,
      proof_id: proof.id,
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete proof', details: error.message });
  }
});

export default router;
