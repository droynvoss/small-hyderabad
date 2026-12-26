import { directionOf, roadKey } from './hyderabad-flyovers.mjs';
import { roadVertexKey } from './road-layout.mjs';

const level = road => road.y ?? 0;
const kind = road => road.k?.replace(/_link$/, '');

// Vehicle trips should cover several streets. This span excludes compact traffic islands
// even when the importer split the circle into multiple roads and dropped its junction tag.
const minimumCircuitSpan = 21;

/** Split the shared paint and driving centerline at exact, same-grade branch vertices. */
export function splitRoadJunctions(roads) {
  const layers = new Map(), interiors=new Map();
  for (const road of roads) {
    if (road.p.length < 2) continue;
    const grade=level(road);
    let owners=layers.get(grade);
    if(!owners)layers.set(grade,owners=new Map());
    const last=road.p.length-1;
    const interior=last>1?new Array(last-1):undefined;
    if(interior)interiors.set(road,interior);
    for(let index=0;index<=last;index++){
      const key=roadVertexKey(road.p[index]),owner=owners.get(key);
      if(index>0&&index<last)interior[index-1]=key;
      if(owner===undefined)owners.set(key,road);
      else if(owner!==road&&owner!==null)owners.set(key,null);
    }
  }
  return roads.flatMap(road => {
    const interior=interiors.get(road);
    if(!interior)return road;
    const owners=layers.get(level(road));
    let from = 0;
    const pieces = [];
    for (let i = 1; i <= interior.length; i++) {
      if (owners.get(interior[i-1])!==null) continue;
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
  if (from.road === to.road || to.start === to.end) return -Infinity;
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

function streetCircuit(path,span) {
  const visited = new Set();
  let west = Infinity, north = Infinity, east = -Infinity, south = -Infinity;
  for (const { start, end, extent } of path) {
    if (start === end || visited.has(start)) return false;
    visited.add(start);
    west = Math.min(west, extent[0]);
    north = Math.min(north, extent[1]);
    east = Math.max(east, extent[2]);
    south = Math.max(south, extent[3]);
  }
  return Math.max(east - west, south - north) >= span;
}

/** Index directed centerlines and resolve bounded, legal street trips on demand. */
export function* createRoadTrafficGraph(roads,span=minimumCircuitSpan) {
  const entries = new Map(), outgoing = new Map(), turns = new WeakMap();
  for (const [i,road] of roads.entries()) {
    if (i && i%192 === 0) yield;
    if (road.p.length < 2) continue;
    const direction = directionOf(road);
    const extent = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [x, z] of road.p) {
      extent[0] = Math.min(extent[0], x);
      extent[1] = Math.min(extent[1], z);
      extent[2] = Math.max(extent[2], x);
      extent[3] = Math.max(extent[3], z);
    }
    const edges = [];
    // The two directed edges share their centerline and endpoint tangents.
    const fromStart=tangent(road.p,true),fromEnd=tangent(road.p,false);
    if(!Math.hypot(...fromStart)||!Math.hypot(...fromEnd))continue;
    const first=roadKey(road.p[0]),last=roadKey(road.p.at(-1));
    for (const reverse of direction === -1 ? [true] : direction === 1 ? [false] : [false,true]) {
      const outward=reverse?fromEnd:fromStart,inward=reverse?fromStart:fromEnd;
      const start=reverse?last:first,end=reverse?first:last;
      const edge = { road, reverse, outward, inward, start, end, extent };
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
      // Road 45 splits into the Durgam deck and a surface slip road.
      // The through lane rises here even though the slip stays at grade.
      (edge.end==='-619.53,-243.05'&&to.end==='-622.07,-245.16'&&edge.road.k==='secondary') ||
      // The surveyed through lanes split from a same-level slip road.
      (!level(edge.road)&&(to.road.profile==='saidabad-deck'||to.road.profile==='saidabad-up'||
        to.road.profile==='mindspace-underpass')) ||
      (!sameLevel.length && gradeChanges.length===1)).map(({to})=>to);
    turns.set(edge,choices);
    return choices;
  }

  const cache = new WeakMap();
  function trip(first, via, searchLimit=380) {
    if (!first) return;
    if (!via && cache.has(first) && (searchLimit<=380 || cache.get(first)?.closed)) return cache.get(first);
    const forced = via && next(first).find(edge=>edge.road===via);
    const start = first.reverse ? first.road.p.at(-1) : first.road.p[0];
    const leavesJunction = ({extent:[west,north,east,south]}) =>
      Math.max(start[0]-west,start[1]-north,east-start[0],south-start[1]) >= span;
    const head = { edge:first, parent:null, throughStreets:leavesJunction(first) };
    const anchor = forced
      ? { edge:forced, parent:head, throughStreets:head.throughStreets || leavesJunction(forced) }
      : head;
    // The shortest arrival at an edge may still be on the island. Keep a
    // separate arrival once the route has reached the surrounding streets.
    const local = new Set(), through = new Set();
    (anchor.throughStreets ? through : local).add(anchor.edge);
    const queue = [anchor];
    for (let i=0;i<queue.length&&i<searchLimit;i++) {
      const item=queue[i];
      for (const branch of next(item.edge)) {
        if (branch===first) {
          if (!item.throughStreets) continue;
          const path=[];
          for (let leg=item;leg;leg=leg.parent)path.push(leg.edge);
          if (!streetCircuit(path,span)) continue;
          const result={ edges:path.reverse(), closed:true };
          if (!via) cache.set(first,result);
          return result;
        }
        const throughStreets = item.throughStreets || leavesJunction(branch);
        const visited = throughStreets ? through : local;
        if (visited.has(branch)) continue;
        visited.add(branch);
        queue.push({edge:branch,parent:item,throughStreets});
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
  return { entries, trip, next };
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
