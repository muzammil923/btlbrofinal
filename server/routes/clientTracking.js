import express from 'express';
import crypto from 'crypto';
import { dbHelpers } from '../db.js';
import { requireStaff } from '../middleware/staffAuth.js';

const adminRouter = express.Router();
const publicRouter = express.Router();

const TRACKING_MANAGER_ROLES = new Set(['manager', 'bdm', 'ops_manager', 'super_admin']);

function canManageBrandTrackingLink(staff, brandKey) {
  if (!staff || !brandKey) return false;
  if (TRACKING_MANAGER_ROLES.has(staff.role)) return true;
  const projects = dbHelpers.getProjectsForBrandKey(brandKey);
  return projects.some((project) => (
    Number(project.primary_project_manager_id) === Number(staff.id)
    || (Array.isArray(project.project_manager_ids) && project.project_manager_ids.map(Number).includes(Number(staff.id)))
  ));
}

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function createToken() {
  return `ctl_${crypto.randomBytes(32).toString('base64url')}`;
}

function resolveExpiry(body = {}) {
  const now = Date.now();
  if (body.expires_at != null && body.expires_at !== '') {
    const date = new Date(body.expires_at);
    if (Number.isNaN(date.getTime()) || date.getTime() <= now) {
      return { error: 'Expiry must be a future date' };
    }
    return { expires_at: date.toISOString() };
  }
  if (body.expires_in_days != null && body.expires_in_days !== '') {
    const days = Number(body.expires_in_days);
    if (!Number.isFinite(days) || days <= 0 || days > 3650) {
      return { error: 'Expiry must be between 1 and 3650 days' };
    }
    return { expires_at: new Date(now + days * 86400000).toISOString() };
  }
  return { expires_at: null };
}

function linkStatus(link) {
  if (!link) return null;
  if (link.status === 'revoked') return 'revoked';
  if (link.expires_at && new Date(link.expires_at).getTime() <= Date.now()) return 'expired';
  return 'active';
}

function baseUrl(req) {
  const configured = process.env.CLIENT_TRACKING_BASE_URL || process.env.FRONTEND_URL || 'http://localhost:5174';
  return String(configured).replace(/\/+$/, '');
}

function trackingUrl(req, token) {
  return `${baseUrl(req)}/track/${encodeURIComponent(token)}`;
}

function adminSummary(req, link) {
  if (!link) return null;
  return {
    id: link.id,
    status: linkStatus(link),
    url: trackingUrl(req, link.token),
    expires_at: link.expires_at || null,
    created_at: link.created_at || null,
    revoked_at: link.revoked_at || null,
    access_count: Number(link.access_count) || 0,
    last_accessed_at: link.last_accessed_at || null,
  };
}

function applyPublicHeaders(res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Referrer-Policy', 'no-referrer');
}

function logAudit(projectId, type, message, staff) {
  try {
    dbHelpers.addProjectActivity({ project_id: Number(projectId), type, message, actor_id: staff?.id || null });
  } catch {
    return;
  }
}

function mapStepStatus(status) {
  if (status === 'completed') return 'completed';
  if (status === 'in_progress') return 'in_progress';
  if (status === 'cancelled' || status === 'skipped') return 'cancelled';
  return 'pending';
}

function mapRouteStatus(status) {
  if (['completed', 'delivered', 'done'].includes(status)) return 'completed';
  if (['in_progress', 'in_transit', 'dispatched', 'loaded', 'started', 'on_route'].includes(status)) return 'in_progress';
  if (['cancelled', 'failed'].includes(status)) return 'cancelled';
  return 'pending';
}

function safePoint(stop) {
  const latitude = Number(stop.latitude_snapshot);
  const longitude = Number(stop.longitude_snapshot);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  if (latitude === 0 && longitude === 0) return null;
  return { latitude, longitude };
}

function safeProofUrl(stop, req) {
  const proof = dbHelpers.getProofsByStop(stop.id).find((row) => (
    row.status === 'active'
    && row.verification_status !== 'rejected'
    && /^\/uploads\/[A-Za-z0-9._-]+$/.test(String(row.file_url || ''))
  ));
  if (!proof) return null;
  const fileUrl = String(proof.file_url || '');
  if (/^https?:\/\//i.test(fileUrl)) return fileUrl;
  const origin = String(process.env.PUBLIC_API_BASE_URL || process.env.CLIENT_TRACKING_API_BASE_URL || '').replace(/\/+$/, '');
  if (origin) return `${origin}${fileUrl}`;
  const host = req && req.get ? req.get('host') : null;
  const proto = (req && req.protocol) || 'http';
  if (host) return `${proto}://${host}${fileUrl}`;
  return fileUrl;
}

function buildProjectPayload(projectId, req) {
  const process = dbHelpers.getStepsByProject(projectId).map((step) => ({
    name: String(step.name || ''),
    status: mapStepStatus(step.status),
  }));
  const routes = [];
  for (const delivery of dbHelpers.getDeliveriesByProject(projectId)) {
    for (const route of dbHelpers.getRoutesByDelivery(delivery.id)) {
      const stops = [];
      for (const stop of dbHelpers.getStopsByRoute(route.id)) {
        const point = safePoint(stop);
        if (!point) continue;
        const proofUrl = safeProofUrl(stop, req);
        stops.push({
          sequence: Number(stop.sequence_no) || stops.length + 1,
          latitude: point.latitude,
          longitude: point.longitude,
          delivered: stop.status === 'delivered',
          ...(proofUrl ? { proof_url: proofUrl } : {}),
        });
      }
      routes.push({
        routeNumber: String(route.route_number || `RT-${String(route.id).padStart(3, '0')}`),
        status: mapRouteStatus(route.route_status),
        stops,
      });
    }
  }
  return { process, routes };
}

function buildPublicPayload(brandKey, req) {
  const projects = dbHelpers.getProjectsForBrandKey(brandKey);
  const payloads = projects.map((project) => ({ name: project.name || 'Project', ...buildProjectPayload(project.id, req) }));
  return {
    process: payloads.flatMap((payload) => payload.process),
    routes: payloads.flatMap((payload) => payload.routes),
    projects: payloads,
  };
}

function recordAccess(link, req) {
  const now = new Date().toISOString();
  const userAgent = String(req.headers['user-agent'] || '').slice(0, 200);
  dbHelpers.addClientTrackingAccess({
    tracking_link_id: link.id,
    project_id: link.project_id,
    accessed_at: now,
    user_agent: userAgent,
  });
  dbHelpers.updateClientTrackingLink(link.id, {
    access_count: (Number(link.access_count) || 0) + 1,
    last_accessed_at: now,
    last_user_agent: userAgent,
  });
}

function requireTrackingTarget(req, res, next) {
  const id = req.params.id;
  const brand = dbHelpers.getBrandById(id);
  let brandKey = null;
  if (brand) {
    brandKey = `brand:id:${brand.id}`;
    req.brand = brand;
  } else {
    const project = dbHelpers.getProjectById(id);
    if (!project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    brandKey = dbHelpers.brandKeyForProject(project);
    req.project = project;
  }
  if (!canManageBrandTrackingLink(req.staff, brandKey)) {
    res.status(403).json({ error: 'Project Manager or Manager access required' });
    return;
  }
  req.brandKey = brandKey;
  next();
}

adminRouter.use(requireStaff);

adminRouter.get('/:id/client-tracking', requireTrackingTarget, (req, res) => {
  applyPublicHeaders(res);
  const link = dbHelpers.getLatestClientTrackingLinkByKey(req.brandKey);
  res.json({ link: adminSummary(req, link) });
});

adminRouter.post('/:id/client-tracking', requireTrackingTarget, (req, res) => {
  applyPublicHeaders(res);
  const active = dbHelpers.getActiveClientTrackingLinkByKey(req.brandKey);
  if (active) {
    res.status(409).json({
      error: 'An active client tracking link already exists',
      code: 'link_exists',
      link: adminSummary(req, active),
    });
    return;
  }
  const expiry = resolveExpiry(req.body || {});
  if (expiry.error) {
    res.status(400).json({ error: expiry.error });
    return;
  }
  const token = createToken();
  const brandId = req.brandKey.startsWith('brand:id:') ? Number(req.brandKey.slice('brand:id:'.length)) : null;
  const brandName = req.brand?.name || req.project?.brand || null;
  const link = dbHelpers.addClientTrackingLink({
    brand_id: brandId,
    brand_name: brandName,
    project_id: req.project?.id || null,
    token,
    token_hash: hashToken(token),
    status: 'active',
    expires_at: expiry.expires_at,
    created_by: req.staff.id,
  });
  const auditProject = dbHelpers.getProjectsForBrandKey(req.brandKey)[0];
  if (auditProject) logAudit(auditProject.id, 'client_tracking_generated', 'Client tracking link generated', req.staff);
  res.json({ success: true, link: adminSummary(req, link) });
});

adminRouter.post('/:id/client-tracking/regenerate', requireTrackingTarget, (req, res) => {
  applyPublicHeaders(res);
  const expiry = resolveExpiry(req.body || {});
  if (expiry.error) {
    res.status(400).json({ error: expiry.error });
    return;
  }
  const now = new Date().toISOString();
  for (const link of dbHelpers.getClientTrackingLinksByKey(req.brandKey)) {
    if (link.status === 'active') {
      dbHelpers.updateClientTrackingLink(link.id, { status: 'revoked', revoked_at: now });
    }
  }
  const token = createToken();
  const brandId = req.brandKey.startsWith('brand:id:') ? Number(req.brandKey.slice('brand:id:'.length)) : null;
  const brandName = req.brand?.name || req.project?.brand || null;
  const created = dbHelpers.addClientTrackingLink({
    brand_id: brandId,
    brand_name: brandName,
    project_id: req.project?.id || null,
    token,
    token_hash: hashToken(token),
    status: 'active',
    expires_at: expiry.expires_at,
    created_by: req.staff.id,
  });
  const auditProjectRegenerate = dbHelpers.getProjectsForBrandKey(req.brandKey)[0];
  if (auditProjectRegenerate) logAudit(auditProjectRegenerate.id, 'client_tracking_regenerated', 'Client tracking link regenerated; previous link revoked', req.staff);
  res.json({ success: true, link: adminSummary(req, created) });
});

adminRouter.post('/:id/client-tracking/revoke', requireTrackingTarget, (req, res) => {
  applyPublicHeaders(res);
  const active = dbHelpers.getActiveClientTrackingLinkByKey(req.brandKey);
  if (!active) {
    res.status(404).json({ error: 'No active client tracking link' });
    return;
  }
  const updated = dbHelpers.updateClientTrackingLink(active.id, {
    status: 'revoked',
    revoked_at: new Date().toISOString(),
  });
  const auditProjectRevoke = dbHelpers.getProjectsForBrandKey(req.brandKey)[0];
  if (auditProjectRevoke) logAudit(auditProjectRevoke.id, 'client_tracking_revoked', 'Client tracking link revoked', req.staff);
  res.json({ success: true, link: adminSummary(req, updated) });
});

function publicError(res, status, code, message) {
  applyPublicHeaders(res);
  res.status(status).json({ success: false, code, message });
}

publicRouter.get('/:token', (req, res) => {
  applyPublicHeaders(res);
  const token = String(req.params.token || '').trim();
  if (!token) {
    publicError(res, 404, 'invalid', 'Project Tracking Link Unavailable');
    return;
  }
  const link = dbHelpers.getClientTrackingLinkByHash(hashToken(token));
  if (!link) {
    publicError(res, 404, 'invalid', 'Project Tracking Link Unavailable');
    return;
  }
  const status = linkStatus(link);
  if (status === 'revoked') {
    publicError(res, 410, 'revoked', 'Project Tracking Link Revoked');
    return;
  }
  if (status === 'expired') {
    publicError(res, 410, 'expired', 'Project Tracking Link Expired');
    return;
  }
  const brandKey = dbHelpers.brandKeyForLink(link);
  const projects = brandKey ? dbHelpers.getProjectsForBrandKey(brandKey) : [];
  if (!projects.length) {
    publicError(res, 404, 'project_unavailable', 'Project Tracking / This project is currently unavailable.');
    return;
  }
  recordAccess(link, req);
  res.json({ success: true, ...buildPublicPayload(brandKey) });
});

export { adminRouter, publicRouter };
export default publicRouter;
