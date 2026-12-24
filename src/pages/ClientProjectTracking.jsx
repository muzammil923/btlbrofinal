import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const ROUTE_COLORS = ['#F2701D', '#2563EB', '#6D28D9', '#059669', '#B45309', '#0891B2'];
const STATUS_LABEL = {
  completed: 'Completed',
  in_progress: 'In progress',
  pending: 'Pending',
  cancelled: 'Cancelled',
};

const routeColor = (index) => ROUTE_COLORS[index % ROUTE_COLORS.length];
const statusLabel = (status) => STATUS_LABEL[status] || 'Pending';
const escapeHtml = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));

function ClientDeliveryMap({ routes }) {
  const canvasRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const fitRef = useRef(null);
  const pointsRef = useRef([]);

  useEffect(() => {
    if (!canvasRef.current || mapRef.current) return undefined;
    mapRef.current = L.map(canvasRef.current, { center: [20.59, 78.96], zoom: 5, scrollWheelZoom: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(mapRef.current);
    layerRef.current = L.layerGroup().addTo(mapRef.current);
    return () => {
      if (mapRef.current) mapRef.current.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerRef.current;
    if (!map || !group) return undefined;
    group.clearLayers();
    const points = [];
    routes.forEach((route, routeIndex) => {
      const color = routeColor(routeIndex);
      const stops = Array.isArray(route.stops) ? route.stops : [];
      const validStops = stops.map((stop, index) => {
        const lat = Number(stop.latitude);
        const lng = Number(stop.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
        if (Math.abs(lat) > 90 || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) return null;
        return { stop, index, point: [lat, lng] };
      }).filter(Boolean);
      const routePoints = validStops.map((entry) => entry.point);
      if (routePoints.length > 1) {
        L.polyline(routePoints, { color, weight: 3, opacity: 0.9 }).addTo(group);
      } else if (routePoints.length === 1) {
        L.circleMarker(routePoints[0], { color, weight: 3, radius: 6, fillOpacity: 0.9 }).addTo(group);
      }
      validStops.forEach(({ stop, index, point }) => {
        points.push(point);
        const sequence = Number(stop.sequence) || index + 1;
        const label = `Stop ${String(sequence).padStart(2, '0')}`;
        const hasProof = !!stop.proof_url;
        const markerColor = stop.delivered ? '#059669' : (hasProof ? '#F2701D' : color);
        const markerContent = stop.delivered ? '&#10003;' : escapeHtml(String(sequence).padStart(2, '0'));
        const icon = L.divIcon({
          className: 'ctl-pin-wrap',
          html: `<div class="ctl-pin${hasProof ? ' ctl-pin-done' : ''}" style="background:${markerColor};border-color:${hasProof ? '#ffffff' : color}"><span>${markerContent}</span></div>`,
          iconSize: [26, 26],
          iconAnchor: [13, 24],
        });
        const popup = `<div class="ctl-popup"><strong>${escapeHtml(label)}</strong>${hasProof ? `<img class="ctl-popup-proof" src="${escapeHtml(stop.proof_url)}" alt="Delivery proof for ${escapeHtml(label)}" loading="lazy" />` : '<div class="ctl-popup-empty">No proof image yet</div>'}</div>`;
        L.marker(point, { icon, keyboard: true, title: label }).bindPopup(popup, { maxWidth: 320, minWidth: 220, className: 'ctl-proof-popup' }).addTo(group);
      });
    });
    pointsRef.current = points;
    fitRef.current = () => {
      if (points.length) map.fitBounds(L.latLngBounds(points), { padding: [32, 32], maxZoom: 15 });
      else map.setView([20.59, 78.96], 5);
    };
    fitRef.current();
    const timer = window.setTimeout(() => map.invalidateSize(), 80);
    return () => window.clearTimeout(timer);
  }, [routes]);

  return (
    <div className="ctl-map-wrap">
      <div className="ctl-map-top">
        <span className="ctl-map-hint">All mapped delivery routes</span>
        <button className="ctl-fit" type="button" onClick={() => fitRef.current?.()}>Fit all routes</button>
      </div>
      <div className="ctl-map" ref={canvasRef} />
    </div>
  );
}

function ClientRouteLegend({ routes }) {
  return (
    <div className="ctl-legend">
      {routes.map((route, index) => (
        <span className="ctl-legend-item" key={`${route.routeNumber}-${index}`}>
          <i style={{ background: routeColor(index) }} />
          {route.routeNumber}
        </span>
      ))}
    </div>
  );
}

export default function ClientProjectTracking({ token }) {
  const resolvedToken = useMemo(() => {
    if (token) return token;
    const parts = window.location.pathname.split('/').filter(Boolean);
    return parts.length >= 2 ? decodeURIComponent(parts[1]) : '';
  }, [token]);
  const [state, setState] = useState('loading');
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [message, setMessage] = useState('Loading project tracking…');

  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    let created = false;
    if (!meta) {
      meta = document.createElement('meta');
      created = true;
    }
    const previous = meta.getAttribute('content');
    meta.setAttribute('name', 'robots');
    meta.setAttribute('content', 'noindex, nofollow');
    if (created) document.head.appendChild(meta);
    const previousTitle = document.title;
    document.title = 'Project Tracking | BTLbro';
    return () => {
      if (created) meta.remove();
      else if (previous !== null) meta.setAttribute('content', previous);
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!resolvedToken) {
      setState('error');
      setMessage('Project Tracking Link Unavailable');
      return undefined;
    }
    fetch(`/api/client-tracking/${encodeURIComponent(resolvedToken)}`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw data;
        return data;
      })
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data.projects) && data.projects.length
          ? data.projects.map((project, index) => ({
              name: project.name || `Project ${index + 1}`,
              process: Array.isArray(project.process) ? project.process : [],
              routes: Array.isArray(project.routes) ? project.routes : [],
            }))
          : (Array.isArray(data.process) || Array.isArray(data.routes)
            ? [{ name: 'Project 1', process: Array.isArray(data.process) ? data.process : [], routes: Array.isArray(data.routes) ? data.routes : [] }]
            : []);
        setProjects(list);
        setSelectedProject(null);
        setState('ready');
      })
      .catch((data) => {
        if (cancelled) return;
        setState('error');
        setMessage(data?.message || 'Project Tracking Link Unavailable');
      });
    return () => { cancelled = true; };
  }, [resolvedToken]);

  return (
    <>
      <style>{CLIENT_CSS}</style>
      <div className="ctl-shell">
        <header className="ctl-header">
          <div className="ctl-brand"><img src="/btlbro-logo.png" alt="BTLbro" style={{ height: 30, width: "auto", objectFit: "contain" }} /></div>
          <span className="ctl-header-tag">Client view</span>
        </header>
        <main className="ctl-main">
          <div className="ctl-heading">
            <h1>Project Progress</h1>
            <p>Read-only updates shared by the BTLbro team.</p>
          </div>
          {state === 'loading' && <div className="ctl-card ctl-state">Loading project tracking…</div>}
          {state === 'error' && (
            <div className="ctl-card ctl-state ctl-error">
              <span className="ctl-error-mark">!</span>
              <strong>{message}</strong>
            </div>
          )}
          {state === 'ready' && projects.length > 0 && (
            <>
              <section className="ctl-card">
                <div className="ctl-card-head">
                  <h2>Projects</h2>
                  <span>{projects.length} project{projects.length === 1 ? '' : 's'}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                  {projects.map((project, index) => (
                    <button
                      key={`${project.name}-${index}`}
                      type="button"
                      onClick={() => setSelectedProject(index)}
                      style={{
                        textAlign: 'left', padding: 12, borderRadius: 10, border: selectedProject === index ? '2px solid #F2701D' : '1px solid #E7E2D8',
                        background: selectedProject === index ? '#FFF7ED' : '#fff', cursor: 'pointer',
                      }}
                    >
                      <div style={{ fontWeight: 700, color: '#161616' }}>{project.name}</div>
                      <div style={{ fontSize: 12, color: '#949494', marginTop: 4 }}>
                        {project.process.length} step{project.process.length === 1 ? '' : 's'} � {project.routes.length} route{project.routes.length === 1 ? '' : 's'}
                      </div>
                    </button>
                  ))}
                </div>
              </section>
              {selectedProject !== null && projects[selectedProject] && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <h2 style={{ margin: 0, fontSize: 18 }}>{projects[selectedProject].name}</h2>
                    <button type="button" onClick={() => setSelectedProject(null)} style={{ border: '1px solid #E7E2D8', background: '#fff', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' }}>
                      Back to projects
                    </button>
                  </div>
                  <section className="ctl-card">
                    <div className="ctl-card-head">
                      <h2>Process</h2>
                      <span>{projects[selectedProject].process.length} step{projects[selectedProject].process.length === 1 ? '' : 's'}</span>
                    </div>
                    {projects[selectedProject].process.length === 0 ? (
                      <div className="ctl-empty">Project progress is not available yet.</div>
                    ) : (
                      <div className="ctl-process">
                        {projects[selectedProject].process.map((step, index) => (
                          <div className="ctl-process-row" key={`${step.name}-${index}`}>
                            <span className="ctl-process-name">{step.name}</span>
                            <span className={`ctl-status ctl-status-${step.status}`}>{statusLabel(step.status)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                  <section className="ctl-card">
                    <div className="ctl-card-head">
                      <h2>Delivery Routes</h2>
                      <span>{projects[selectedProject].routes.length} route{projects[selectedProject].routes.length === 1 ? '' : 's'}</span>
                    </div>
                    {projects[selectedProject].routes.length === 0 ? (
                      <div className="ctl-empty">Delivery routes will appear here once they are assigned.</div>
                    ) : (
                      <>
                        <ClientRouteLegend routes={projects[selectedProject].routes} />
                        <ClientDeliveryMap routes={projects[selectedProject].routes} />
                      </>
                    )}
                  </section>
                </>
              )}
            </>
          )}
        </main>
        <footer className="ctl-footer">BTLbro · Read-only client view</footer>
      </div>
    </>
  );
}

const CLIENT_CSS = `
* { box-sizing: border-box; }
html, body, #root { width: 100%; min-height: 100%; margin: 0; }
body { background: #FAF9F7; color: #161616; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
.ctl-shell { min-height: 100dvh; display: flex; flex-direction: column; width: 100%; overflow-x: hidden; }
.ctl-header { min-height: 60px; padding: 0 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px; background: #fff; border-bottom: 1px solid #E7E2D8; }
.ctl-brand { display: inline-flex; align-items: center; gap: 9px; font-size: 16px; font-weight: 700; letter-spacing: -0.2px; }
.ctl-brand-dot { width: 28px; height: 28px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; background: #F2701D; color: #fff; font-size: 13px; font-weight: 800; }
.ctl-header-tag { font-size: 11px; color: #949494; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; }
.ctl-main { width: 100%; max-width: 1040px; margin: 0 auto; padding: 26px 20px 34px; display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.ctl-heading h1 { margin: 0; font-size: clamp(22px, 4vw, 30px); letter-spacing: -0.5px; }
.ctl-heading p { margin: 6px 0 0; color: #949494; font-size: 13px; }
.ctl-card { background: #fff; border: 1px solid #E7E2D8; border-radius: 12px; padding: 18px; min-width: 0; }
.ctl-card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.ctl-card-head h2 { margin: 0; font-size: 16px; }
.ctl-card-head span { font-size: 12px; color: #949494; }
.ctl-state { min-height: 140px; display: flex; align-items: center; justify-content: center; color: #4A4A4A; font-size: 14px; }
.ctl-error { flex-direction: column; gap: 10px; color: #B45309; background: #FFFBEB; border-color: #FDE68A; }
.ctl-error-mark { width: 30px; height: 30px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; background: #FEF3C7; color: #B45309; font-weight: 800; }
.ctl-empty { padding: 22px; border: 1px dashed #E7E2D8; border-radius: 10px; background: #FAF9F7; color: #949494; font-size: 13px; text-align: center; }
.ctl-process { display: flex; flex-direction: column; gap: 8px; }
.ctl-process-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; border: 1px solid #F1EDE4; border-radius: 9px; background: #FAF9F7; }
.ctl-process-name { font-size: 14px; font-weight: 600; min-width: 0; }
.ctl-status { flex: 0 0 auto; display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; background: #F3F4F6; color: #4A4A4A; }
.ctl-status-completed { background: #ECFDF5; color: #059669; }
.ctl-status-in_progress { background: #FEF3C7; color: #B45309; }
.ctl-status-cancelled { background: #FEF2F2; color: #DC2626; }
.ctl-legend { display: flex; flex-wrap: wrap; gap: 8px 14px; margin-bottom: 12px; }
.ctl-legend-item { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: #4A4A4A; }
.ctl-legend-item i { width: 14px; height: 3px; border-radius: 999px; display: inline-block; }
.ctl-map-wrap { min-width: 0; }
.ctl-map-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 8px; }
.ctl-map-hint { font-size: 11px; color: #949494; }
.ctl-fit { border: 1px solid #E7E2D8; background: #fff; color: #4A4A4A; border-radius: 8px; height: 30px; padding: 0 10px; font-size: 12px; font-weight: 600; cursor: pointer; }
.ctl-map { width: 100%; height: min(62vh, 560px); min-height: 340px; border-radius: 10px; overflow: hidden; border: 1px solid #E7E2D8; background: #FAF9F7; z-index: 0; }
.ctl-pin-wrap { background: transparent; border: none; }
.ctl-pin { width: 26px; height: 26px; border: 2px solid #fff; border-radius: 50%; box-shadow: 0 2px 7px rgba(22,22,22,.25); display: flex; align-items: center; justify-content: center; color: #fff; font-size: 10px; font-weight: 800; }
.ctl-pin-done span { font-size: 14px; line-height: 1; }
.ctl-popup-proof { display: block; width: 100%; max-height: 260px; object-fit: cover; margin-top: 8px; border-radius: 8px; border: 1px solid #E7E2D8; background: #F7F5F2; }
        .ctl-popup-empty { margin-top: 8px; font-size: 12px; color: #6B6B6B; }
        .ctl-proof-popup .leaflet-popup-content-wrapper { border-radius: 12px; }
        .ctl-proof-popup .leaflet-popup-content { margin: 12px 14px; }
.ctl-footer { margin-top: auto; padding: 14px 20px 22px; text-align: center; font-size: 11px; color: #B8B3A8; }
@media (max-width: 640px) {
  .ctl-header { padding: 0 14px; }
  .ctl-main { padding: 18px 12px 26px; }
  .ctl-card { padding: 14px; }
  .ctl-card-head { align-items: flex-start; flex-direction: column; gap: 3px; }
  .ctl-map { min-height: 300px; height: 48vh; }
}
`;
