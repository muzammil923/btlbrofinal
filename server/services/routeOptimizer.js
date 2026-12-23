const EARTH_RADIUS_M = 6371000;

function cell(matrix, from, to) {
  const rows = matrix && matrix.matrix ? matrix.matrix : matrix;
  return rows?.[from]?.[to] || { distance_m: 0, duration_s: 0 };
}

function nodeIds(matrix) {
  const meta = matrix && matrix.meta ? matrix.meta : {};
  return Array.isArray(meta.point_ids) ? meta.point_ids : null;
}

function resolveNode(node, matrix) {
  const ids = nodeIds(matrix);
  if (ids && node != null && typeof node !== 'number') {
    const index = ids.indexOf(node);
    if (index >= 0) return index;
  }
  return Number(node) || 0;
}

export function routeDistance(routeNodeIds, matrix) {
  let distance = 0;
  let duration = 0;
  const ids = Array.isArray(routeNodeIds) ? routeNodeIds : [];
  for (let i = 0; i + 1 < ids.length; i++) {
    const leg = cell(matrix, resolveNode(ids[i], matrix), resolveNode(ids[i + 1], matrix));
    distance += Number(leg.distance_m) || 0;
    duration += Number(leg.duration_s) || 0;
  }
  return { total_distance_m: Math.round(distance), estimated_duration_s: Math.round(duration) };
}

function straightDistance(a, b) {
  const lat1 = Number(a.latitude) * Math.PI / 180;
  const lat2 = Number(b.latitude) * Math.PI / 180;
  const dLat = (Number(b.latitude) - Number(a.latitude)) * Math.PI / 180;
  const dLng = (Number(b.longitude) - Number(a.longitude)) * Math.PI / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function optimizeRoute({ start, end, stops, matrix, preferences } = {}) {
  const orderedStops = Array.isArray(stops) ? stops.slice() : [];
  const warnings = [];
  const addWarning = (message) => {
    if (message && !warnings.includes(message)) warnings.push(message);
  };
  const optimizeBy = preferences?.optimize_by === 'distance' ? 'distance' : 'duration';
  const provider = matrix?.provider || 'unknown';
  const algorithm = 'nearest_neighbor_2opt';
  const startNode = resolveNode(start, matrix);
  const endNode = resolveNode(end, matrix);
  const n = orderedStops.length;
  const seenLocations = new Map();
  const duplicateLocationIds = [];
  const coordinateGroups = [];
  const stopLabel = (stop) => {
    const id = stop.location_id ?? stop.id;
    return stop.name ? `${stop.name} (#${id})` : `#${id}`;
  };

  for (const stop of orderedStops) {
    const key = stop.location_id != null ? `id:${stop.location_id}` : null;
    if (key && seenLocations.has(key)) {
      if (!duplicateLocationIds.includes(stop.location_id)) duplicateLocationIds.push(stop.location_id);
    } else if (key) {
      seenLocations.set(key, true);
    }
    const group = coordinateGroups.find((entry) => straightDistance(entry.representative, stop) < 10);
    if (group) group.stops.push(stop);
    else coordinateGroups.push({ representative: stop, stops: [stop] });
  }

  if (duplicateLocationIds.length) {
    addWarning(`Duplicate stop location_ids: ${duplicateLocationIds.join(', ')}`);
  }
  const nearIdenticalGroups = coordinateGroups.filter((group) => group.stops.length > 1);
  if (nearIdenticalGroups.length) {
    const samples = nearIdenticalGroups.slice(0, 3).map((group) => `${group.stops.length}× ${stopLabel(group.representative)}`);
    const extra = nearIdenticalGroups.length - samples.length;
    addWarning(`${nearIdenticalGroups.length} near-identical stop cluster${nearIdenticalGroups.length === 1 ? '' : 's'} detected (within 10m): ${samples.join('; ')}${extra > 0 ? `; +${extra} more` : ''}`);
  }

  const nodes = Array.from({ length: n }, (_, i) => i + 1);
  const cost = (a, b) => {
    const c = cell(matrix, a, b);
    const primary = optimizeBy === 'distance' ? Number(c.distance_m) || 0 : Number(c.duration_s) || 0;
    const tie = optimizeBy === 'distance' ? Number(c.duration_s) || 0 : Number(c.distance_m) || 0;
    return primary * 1000 + tie;
  };

  let route = [startNode];
  const remaining = nodes.slice();
  while (remaining.length) {
    let bestIndex = 0;
    let bestCost = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const candidate = cost(route[route.length - 1], remaining[i]);
      if (candidate < bestCost) {
        bestCost = candidate;
        bestIndex = i;
      }
    }
    route.push(remaining.splice(bestIndex, 1)[0]);
  }
  route.push(endNode);

  if (n > 2) {
    let improved = true;
    while (improved) {
      improved = false;
      for (let i = 1; i < route.length - 2; i++) {
        for (let j = i + 1; j < route.length - 1; j++) {
          const before = cost(route[i - 1], route[i]) + cost(route[j], route[j + 1]);
          const after = cost(route[i - 1], route[j]) + cost(route[i], route[j + 1]);
          if (after < before) {
            const reversed = route.slice(i, j + 1).reverse();
            route = [...route.slice(0, i), ...reversed, ...route.slice(j + 1)];
            improved = true;
          }
        }
      }
    }
  }

  const totals = routeDistance(route, matrix);
  const internal = route.slice(1, -1);
  const finalStops = [];
  for (const node of internal) {
    const stop = orderedStops[node - 1];
    if (stop) finalStops.push(stop);
  }

  return {
    orderedStops: finalStops,
    total_distance_m: totals.total_distance_m,
    estimated_duration_s: totals.estimated_duration_s,
    metadata: {
      provider,
      algorithm,
      optimize_by: optimizeBy,
      warnings,
      node_count: n + 2,
    },
  };
}

export default optimizeRoute;
