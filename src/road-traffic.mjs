import { directionOf, roadKey } from './hyderabad-flyovers.mjs';

const level = road => road.y ?? 0;
const kind = road => road.k?.replace(/_link$/, '');
const junction = (point, road) => `${roadKey(point)}:${level(road)}`;

/** Split the shared paint and driving centerline at exact, same-grade branch vertices. */
export function splitRoadJunctions(roads) {
  const ends = new Set();
  for (const road of roads) {
    if (road.p.length < 2) continue;
    ends.add(junction(road.p[0], road));
    ends.add(junction(road.p.at(-1), road));
  }
  return roads.flatMap(road => {
    let from = 0;
    const pieces = [];
    for (let i = 1; i < road.p.length - 1; i++) {
      if (!ends.has(junction(road.p[i], road))) continue;
      pieces.push({ ...road, p: road.p.slice(from, i + 1) });
      from = i;
    }
    if (!from) return road;
    pieces.push({ ...road, p: road.p.slice(from) });
    return pieces;
  });
}

function tangent(points, fromStart) {
  const first = fromStart ? points[0] : points.at(-1);
  for (let i = 1; i < points.length; i++) {
    const next = fromStart ? points[i] : points.at(-1-i);
    const dx = next[0] - first[0], dz = next[1] - first[1];
    const length = Math.hypot(dx,dz);
    if (length > .02) return [dx / length, dz / length];
  }
  return [0,0];
}

function turnScore(from, to) {
  const cosine = -(from.inward[0]*to.outward[0] + from.inward[1]*to.outward[1]);
  if (from.road === to.road) return from === to && from.start === from.end && cosine > -.36 ? cosine : -Infinity;
  const a = kind(from.road), b = kind(to.road);
  const restricted = a === 'motorway' || b === 'motorway';
  if (restricted && a !== b && !from.road.k.endsWith('_link') && !to.road.k.endsWith('_link')) return -Infinity;
  const difference = Math.abs(level(from.road)-level(to.road));
  if (difference > 0) {
    const surveyed = from.road.profile && from.road.profile === to.road.profile;
    if (difference > 1 || (!surveyed && (a !== b || cosine < .92))) return -Infinity;
  }
  if (cosine < (restricted ? .48 : -.30)) return -Infinity;
  const sameName = from.road.n && from.road.n === to.road.n;
  return cosine + (sameName ? .35 : 0) + (a === b ? .19 : 0) - difference*.20;
}

/** Index directed centerlines and resolve bounded, legal round trips on demand. */
export function* createRoadTrafficGraph(roads) {
  const entries = new Map(), outgoing = new Map(), turns = new WeakMap();
  for (const [i,road] of roads.entries()) {
    if (i && i%192 === 0) yield;
    if (road.p.length < 2) continue;
    const direction = directionOf(road);
    const edges = [];
    for (const reverse of direction === -1 ? [true] : direction === 1 ? [false] : [false,true]) {
      const points = reverse ? [...road.p].reverse() : road.p;
      const outward = tangent(points,true), inward = tangent(points,false);
      if (!Math.hypot(...outward) || !Math.hypot(...inward)) continue;
      const start = roadKey(points[0]), end = roadKey(points.at(-1));
      const edge = { road, reverse, outward, inward, start, end };
      edges.push(edge);
      const list = outgoing.get(start);
      if (list) list.push(edge); else outgoing.set(start,[edge]);
    }
    if (edges.length) entries.set(road, edges);
  }

  function next(edge) {
    const cached = turns.get(edge);
    if (cached) return cached;
    const candidates = (outgoing.get(edge.end)??[]).map(to=>({to,score:turnScore(edge,to)}))
      .filter(({score})=>Number.isFinite(score)).sort((a,b)=>b.score-a.score);
    const sameLevel = candidates.filter(({to})=>level(to.road)===level(edge.road));
    const gradeChanges = candidates.filter(({to})=>level(to.road)!==level(edge.road));
    // Shared XY alone never joins an ambiguous deck to a surface street.
    const choices = candidates.filter(({to})=>level(to.road)===level(edge.road) ||
      (edge.road.profile && edge.road.profile===to.road.profile) ||
      (!sameLevel.length && gradeChanges.length===1)).map(({to})=>to);
    turns.set(edge,choices);
    return choices;
  }

  const cache = new WeakMap();
  function trip(first, via) {
    if (!first) return;
    if (!via && cache.has(first)) return cache.get(first);
    const forced = via && next(first).find(edge=>edge.road===via);
    const anchor = forced || first;
    const parent = new Map([[first,null]]);
    if (forced) parent.set(forced,first);
    const queue = [anchor];
    for (let i=0;i<queue.length&&i<380;i++) {
      const edge=queue[i];
      for (const branch of next(edge)) {
        if (branch===first) {
          const path=[];
          for (let leg=edge;leg;leg=parent.get(leg))path.push(leg);
          const result={ edges:path.reverse(), closed:true };
          if (!via) cache.set(first,result);
          return result;
        }
        if (parent.has(branch)) continue;
        parent.set(branch,edge);
        queue.push(branch);
      }
    }
    // A disconnected mapped road stays usable without a jump to its start.
    const edges = forced ? [first,forced] : [first];
    const used = new Set(edges);
    for(let i=edges.length;i<12;i++) {
      const branch = next(edges.at(-1)).find(edge=>!used.has(edge));
      if (!branch) break;
      used.add(branch);
      edges.push(branch);
    }
    const result={edges,closed:false};
    if (!via) cache.set(first,result);
    return result;
  }
  return { entries, trip };
}

export function roadDistance(distance, length, closed) {
  if (!closed) return Math.max(0,Math.min(length,distance));
  const value=distance%length;
  return value<0 ? value+length : value;
}

/** Ease into a network boundary and wait there. A circuit has no boundary. */
export function travelDistance(time, length, speed, phase, closed) {
  const distance = Math.max(0,time)*speed + length*phase;
  if (closed) return roadDistance(distance,length,true);
  const approach = Math.min(length*.16,Math.max(1.4,speed*.7));
  const lead = length-approach;
  if (distance <= lead) return distance;
  const progress = Math.min(1,(distance-lead)/(2*approach));
  return lead+approach*(2*progress-progress*progress);
}
