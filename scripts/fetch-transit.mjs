/** Build the offline transport overlay from public OSM geometry. Run from the repo root. */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { project, simplify } from '../src/geo.mjs';
import { refineTransit } from './refine-transit.mjs';

const cache = new URL('../.cache/transit/', import.meta.url);
await mkdir(cache, { recursive: true });

const metro = [
  { id: 'metro-red', name: 'Red Line', color: '#ce4452', relation: 8297636 },
  { id: 'metro-blue', name: 'Blue Line', color: '#2988b8', relation: 8297688 },
  { id: 'metro-green', name: 'Green Line', color: '#3d9a74', relation: 10692235 },
];

const localRail = [
  { id: 'mmts-umdanagar', name: 'MMTS · Umdanagar to Lingampalli', color: '#8a63a0', relation: 11218414 },
  { id: 'mmts-nampally', name: 'MMTS · Lingampalli to Nampally', color: '#a67746', relation: 11218412 },
  { id: 'mmts-ramachandrapuram', name: 'MMTS · Falaknuma to Ramachandrapuram', color: '#a069ba', relation: 17941856 },
  { id: 'mmts-medchal', name: 'MMTS · Medchal to Secunderabad', color: '#6177a8', relation: 17942352 },
  { id: 'mmts-ghatkesar', name: 'MMTS · Ghatkesar to Lingampalli', color: '#ab6682', relation: 17943307 },
];

const officialStationNames = new Map(Object.entries({
  'parade-grounds': 'Parade Ground',
  'mahatma-gandhi-bus-station': 'Mahatma Gandhi Bus Station',
  jbs: 'JBS',
}));
const bbox = '17.19,78.25,17.67,78.74';
const queries = {
  'airport-full': '[out:json][timeout:60];(way[aeroway~"^(runway|taxiway|apron|terminal)$"](17.20,78.40,17.27,78.46);relation[aeroway=terminal](17.20,78.40,17.27,78.46););out geom;',
  'railways-full': `[out:json][timeout:120];(way[railway=rail](${bbox});nwr[railway~"^(halt|station)$"](${bbox}););out geom;`,
  'rail-relations': `[out:json][timeout:60];relation(id:${localRail.map(r => r.relation).join(',')});out geom;`,
};

async function snapshot(id, query, url = process.env.OVERPASS_URL || 'https://overpass-api.de/api/interpreter') {
  const file = new URL(`${id}.json`, cache);
  if (!process.argv.includes('--refresh')) {
    try { return JSON.parse(await readFile(file, 'utf8')); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  const response = await fetch(url, {
    ...(query ? { method: 'POST', body: new URLSearchParams({ data: query }) } : {}),
    headers: { 'User-Agent': 'SmallHyderabad/2.0 (offline cartography export)' },
    signal: AbortSignal.timeout(150000),
  });
  if (!response.ok) throw new Error(`${id}: ${response.status} ${response.statusText}`);
  const contents = await response.json();
  if (contents.remark || !contents.elements?.length) throw new Error(`${id}: ${contents.remark ?? 'Empty snapshot'}`);
  await writeFile(file, JSON.stringify(contents));
  return contents;
}

function rounded(point) {
  return point.map(value => Math.round(value * 100) / 100);
}
function toPoint(osm) {
  return rounded(project(osm.lon, osm.lat));
}
function distance(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}
function length(points) {
  return points.reduce((sum, point, i) => i ? sum + distance(points[i - 1], point) : 0, 0);
}
function nearestOnPath(points, target) {
  let offset = 0;
  let closest = { distance: Infinity, at: 0, index: 0, p: points[0] };
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const x = b[0] - a[0];
    const z = b[1] - a[1];
    const squared = x * x + z * z;
    if (!squared) continue;
    const t = Math.max(0, Math.min(1, ((target[0] - a[0]) * x + (target[1] - a[1]) * z) / squared));
    const p = [a[0] + t * x, a[1] + t * z];
    const d = distance(p, target);
    if (d < closest.distance) closest = { distance: d, at: offset + Math.sqrt(squared) * t, index: i, p };
    offset += Math.sqrt(squared);
  }
  return closest;
}

const stations = new Map();
const routes = [];

function addStation(id, name, p, kind, line) {
  const found = stations.get(id);
  if (found) {
    if (!found.lines.includes(line)) found.lines.push(line);
  } else stations.set(id, { id, name, p, lines: [line], kind });
}

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// Route member ways are ordered, but OSM may store any individual way backwards.
// Find the orientations that minimize the total distance between adjoining endpoints.
function orient(parts) {
  const choices = parts.map(part => [part, [...part].reverse()]);
  const previous = [[0, 0]];
  let scores = [0, 0];
  for (let i = 1; i < choices.length; i++) {
    const scoresForWay = choices[i].map(part => {
      const candidates = choices[i - 1].map((prior, direction) => [scores[direction] + distance(prior.at(-1), part[0]), direction]);
      return candidates.sort((a, b) => a[0] - b[0])[0];
    });
    scores = scoresForWay.map(([score]) => score);
    previous.push(scoresForWay.map(([, direction]) => direction));
  }
  const result = [];
  let direction = scores[0] <= scores[1] ? 0 : 1;
  for (let i = choices.length - 1; i >= 0; i--) {
    result.push(choices[i][direction]);
    direction = previous[i][direction];
  }
  return result.reverse();
}

function trimToStops(path, stops) {
  const start = nearestOnPath(path, stops[0]);
  const end = nearestOnPath(path, stops.at(-1));
  if (end.at === start.at) throw new Error('First and last stops resolve to the same track position.');
  if (end.at < start.at) return trimToStops([...path].reverse(), stops);
  return simplify([rounded(start.p), ...path.slice(start.index + 1, end.index + 1), rounded(end.p)], .12);
}

function metroGeometry(elements, config) {
  const nodes = new Map(elements.filter(e => e.type === 'node').map(node => [node.id, node]));
  const ways = new Map(elements.filter(e => e.type === 'way').map(way => [way.id, way]));
  const relation = elements.find(e => e.type === 'relation' && e.id === config.relation);
  const stops = relation.members.filter(m => m.type === 'node' && m.role.startsWith('stop')).map(m => nodes.get(m.ref));
  const parts = relation.members.filter(m => m.type === 'way' && ways.get(m.ref)?.tags?.railway === 'subway')
    .map(m => ways.get(m.ref).nodes.map(id => toPoint(nodes.get(id))));
  const path = [];
  for (const part of orient(parts)) {
    const gap = path.length ? distance(path.at(-1), part[0]) : 0;
    if (gap > 5) throw new Error(`${config.name}: discontinuous track near ${part[0].join(', ')}`);
    path.push(...(path.length && gap < .01 ? part.slice(1) : part));
  }
  const p = trimToStops(path, stops.map(toPoint));
  const railStops = stops.map(node => {
    const baseName = node.tags.name.replace(/ \([^)]+ Line\)$/, '');
    const id = `metro-${slug(baseName)}`;
    const name = officialStationNames.get(slug(baseName)) ?? baseName;
    const point = toPoint(node);
    addStation(id, name, point, 'metro', config.id);
    return { id, at: +nearestOnPath(p, point).at.toFixed(2) };
  });
  if (railStops.some((stop, i) => i && stop.at <= railStops[i - 1].at)) throw new Error(`${config.name}: stops are not ordered`);
  const { id, name, color } = config;
  return { id, name, color, kind: 'metro', p, stops: railStops };
}

function isRailStation(e) {
  return ['station', 'halt'].includes(e.tags?.railway) && !e.tags.subway && e.tags.station !== 'subway';
}

function featurePoint(e) {
  if (e.type === 'node') return toPoint(e);
  const points = e.geometry ?? e.members?.flatMap(m => m.geometry ?? []) ?? [];
  return points.length ? rounded(points.reduce(([x, z], point) => {
    const [px, pz] = toPoint(point);
    return [x + px / points.length, z + pz / points.length];
  }, [0, 0])) : null;
}

function railGraph(elements) {
  const nodes = new Map();
  for (const e of elements) {
    if (e.type !== 'way' || e.tags?.railway !== 'rail' || e.tags.access === 'private' || !e.geometry || !e.nodes) continue;
    const cost = ['siding', 'spur', 'yard'].includes(e.tags.service) ? 1.65 : 1;
    const features = e.nodes.map((id, i) => {
      const location = e.geometry[i];
      if (!location) return null;
      if (!nodes.has(id)) nodes.set(id, { id, p: toPoint(location), edges: [] });
      return nodes.get(id);
    });
    for (let i = 1; i < features.length; i++) {
      const a = features[i - 1];
      const b = features[i];
      if (!a || !b || a.id === b.id) continue;
      const weight = distance(a.p, b.p) * cost;
      a.edges.push({ id: b.id, weight });
      b.edges.push({ id: a.id, weight });
    }
  }
  return nodes;
}

class MinHeap {
  values = [];
  push(value) {
    const items = this.values;
    let index = items.length;
    items.push(value);
    while (index) {
      const parent = (index - 1) >> 1;
      if (items[parent][0] <= value[0]) break;
      items[index] = items[parent];
      index = parent;
    }
    items[index] = value;
  }
  pop() {
    const items = this.values;
    const first = items[0];
    const last = items.pop();
    if (items.length) {
      let index = 0;
      while (index * 2 + 1 < items.length) {
        let child = index * 2 + 1;
        if (child + 1 < items.length && items[child + 1][0] < items[child][0]) child++;
        if (last[0] <= items[child][0]) break;
        items[index] = items[child];
        index = child;
      }
      items[index] = last;
    }
    return first;
  }
}

function railCandidates(nodes, p) {
  return [...nodes.values()].map(node => [node.id, distance(node.p, p)])
    .filter(([, d]) => d < 30).sort((a, b) => a[1] - b[1]).slice(0, 16);
}

function findRailPath(nodes, initial, terminal) {
  const queue = new MinHeap();
  const distances = new Map();
  const previous = new Map();
  const targets = new Map(terminal);
  let end, best = Infinity;
  for (const [node, d] of initial) {
    distances.set(node, d * 2.2);
    queue.push([d * 2.2, node]);
  }
  while (queue.values.length) {
    const [d, node] = queue.pop();
    if (d > distances.get(node)) continue;
    if (d > best) break;
    if (targets.has(node) && d + targets.get(node) * 2.2 < best) {
      end = node;
      best = d + targets.get(node) * 2.2;
    }
    for (const edge of nodes.get(node).edges) {
      const next = d + edge.weight;
      if (next >= (distances.get(edge.id) ?? Infinity)) continue;
      distances.set(edge.id, next);
      previous.set(edge.id, node);
      queue.push([next, edge.id]);
    }
  }
  const path = [];
  while (end !== undefined) {
    path.push(end);
    end = previous.get(end);
  }
  return path.reverse();
}

function railGeometry(elements, relations) {
  const graph = railGraph(elements);
  const namedRailStations = elements.filter(isRailStation).map(e => ({
    name: e.tags['name:en'] || e.tags.name,
    p: featurePoint(e),
  })).filter(station => station.name && station.p);
  for (const config of localRail) {
    const osm = relations.find(e => e.id === config.relation);
    if (!osm) throw new Error(`Missing MMTS relation ${config.relation}.`);
    const railwayStops = osm.members.flatMap((member, i, members) => {
      if (member.type === 'node' && member.role.startsWith('stop')) return [toPoint(member)];
      if (!member.role.startsWith('platform') || members[i + 1]?.role.startsWith('stop')) return [];
      const point = featurePoint(member);
      return point ? [point] : [];
    });
    const parts = osm.members.filter(m => m.type === 'way' && !m.role.startsWith('platform') && m.geometry).map(m => m.geometry.map(toPoint));
    const path = [];
    for (const part of orient(parts)) {
      const gap = path.length ? distance(path.at(-1), part[0]) : 0;
      if (gap > .05) {
        const connection = findRailPath(graph, railCandidates(graph, path.at(-1)), railCandidates(graph, part[0]));
        const bridge = connection.map(id => graph.get(id).p);
        if (!bridge.length || length(bridge) > gap * 4 + 20) throw new Error(`${config.name}: could not repair a ${gap.toFixed(1)}-unit gap.`);
        path.push(...bridge);
      }
      path.push(...(path.length && distance(path.at(-1), part[0]) < .01 ? part.slice(1) : part));
    }
    const p = trimToStops(path, railwayStops);
    const stops = railwayStops.flatMap(point => {
      const match = namedRailStations.map(station => ({ station, d: distance(point, station.p) })).sort((a, b) => a.d - b.d)[0];
      const { at, distance: distanceToTrack } = nearestOnPath(p, point);
      if (match.d > 45 || distanceToTrack > 35) return [];
      const { name } = match.station;
      const id = `rail-${slug(name)}`;
      addStation(id, name, match.station.p, 'rail', config.id);
      return [{ id, at: +at.toFixed(2) }];
    });
    const uniqueStops = [...new Map(stops.reverse().map(stop => [stop.id, stop])).values()]
      .sort((a, b) => a.at - b.at);
    const { id, name, color } = config;
    routes.push({ id, name, color, kind: 'rail', p, stops: uniqueStops });
  }
}

function airportGeometry(elements) {
  const airport = {
    name: 'Rajiv Gandhi International Airport', p: rounded(project(78.43030, 17.23498)),
    runways: [], taxiways: [], aprons: [], terminals: [],
  };
  const terminalMembers = new Set(elements.filter(e => e.type === 'relation' && e.tags?.aeroway === 'terminal').flatMap(e => e.members.map(m => m.ref)));
  for (const e of elements) {
    const type = e.tags?.aeroway;
    if (e.type === 'relation' && type === 'terminal') {
      const parts = e.members.filter(m => m.role === 'outer' && m.geometry?.length > 1).map(m => m.geometry.map(toPoint));
      while (parts.length) {
        const ring = parts.shift();
        while (distance(ring[0], ring.at(-1)) > .01) {
          const next = parts.findIndex(part => distance(part[0], ring.at(-1)) < .01 || distance(part.at(-1), ring.at(-1)) < .01);
          if (next < 0) throw new Error(`Airport terminal ${e.id} contains an incomplete footprint.`);
          const [part] = parts.splice(next, 1);
          if (distance(part[0], ring.at(-1)) > .01) part.reverse();
          ring.push(...part.slice(1));
        }
        airport.terminals.push(simplify(ring, .08));
      }
      continue;
    }
    if (!e.geometry?.length) continue;
    const p = simplify(e.geometry.map(toPoint), .12);
    if (type === 'runway') {
      const name = e.tags.ref || e.tags.name || 'Runway';
      const westToEast = p[0][0] <= p.at(-1)[0] ? p : [...p].reverse();
      airport.runways.push({ name, p: westToEast, width: (Number(e.tags.width) || 45) / 10 });
    }
    if (type === 'taxiway') airport.taxiways.push(p);
    if (type === 'apron') airport.aprons.push(p);
    if (type === 'terminal' && !terminalMembers.has(e.id)) airport.terminals.push(p);
  }
  airport.runways.sort((a, b) => b.width - a.width);
  if (airport.runways.length !== 2) throw new Error('The airport snapshot must contain both runways.');
  return airport;
}

for (const config of metro) {
  const osm = await snapshot(`route-${config.id.slice(6)}`, null, `https://api.openstreetmap.org/api/0.6/relation/${config.relation}/full.json`);
  routes.push(metroGeometry(osm.elements, config));
}
const airportSource = await snapshot('airport-full', queries['airport-full']);
const railSource = await snapshot('railways-full', queries['railways-full']);
const railRelations = await snapshot('rail-relations', queries['rail-relations']);
railGeometry(railSource.elements, railRelations.elements);
const airport = airportGeometry(airportSource.elements);
if (!routes.some(route => route.kind === 'rail')) throw new Error('No MMTS routes could be traced.');

const data = refineTransit({
  meta: {
    source: 'OpenStreetMap contributors', license: 'ODbL-1.0',
    fetched: new Date().toISOString(),
    notes: [
      'Hyderabad Metro geometry follows OpenStreetMap route relations and mapped stop positions.',
      'MMTS routes follow mapped track geometry through selected station patterns. Operations are illustrative.',
      'Runway centerlines and airport facilities come from OpenStreetMap. Intended for the model only.',
    ],
  },
  stations: [...stations.values()], routes, airport,
});
console.log(`${data.stations.length} stations, ${data.routes.length} routes, ${airport.runways.length} runways and ${airport.taxiways.length} taxiways`);
for (const route of routes) console.log(`${route.name}: ${(length(route.p) / 100).toFixed(1)} km, ${route.stops.length} stops`);
await writeFile(new URL('../public/data/transit.json', import.meta.url), JSON.stringify(data) + '\n');
