import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

// The regional low-zoom file is simplified. Recover the original major-road
// vertices from the street tiles while preserving the source direction and grade.
const dataDirectory = new URL('../public/data/', import.meta.url);
const { meta } = JSON.parse(readFileSync(new URL('region.json', dataDirectory), 'utf8'));
const major = /^(motorway|trunk|primary|secondary|tertiary)(?:_link)?$/;
const tileSize = meta.tileSize;
const fragments = [];
const seen = new Map();
let rawCount = 0;

function roadClass({ k, y }) {
  return `${k}:${y ?? 0}`;
}

for (const tileId of [...meta.tiles].sort()) {
  const tilePath = new URL(`tiles/${tileId}.json.gz`, dataDirectory);
  const { roads } = JSON.parse(gunzipSync(readFileSync(tilePath)));
  const [x, z] = tileId.split('_').map(Number);
  for (const { p, k, y } of roads) {
    if (!major.test(k)) continue;
    rawCount++;
    assert(p.length > 1 && p.every(point => point.length === 2 && point.every(Number.isFinite)), tileId);
    const type = roadClass({ k, y });
    const forward = JSON.stringify(p);
    const backward = JSON.stringify(p.toReversed());
    const key = `${type}:${forward < backward ? forward : backward}`;
    const duplicate = seen.get(key);
    if (duplicate) {
      // A line lying along a tile edge can be emitted by both tiles. Retain it
      // once, but leave its continuations untouched when ownership is ambiguous.
      if (duplicate.x !== x || duplicate.z !== z) duplicate.shared = true;
      continue;
    }
    const fragment = { p, k, y, type, x, z, shared: false };
    seen.set(key, fragment);
    fragments.push(fragment);
  }
}

const endpoints = new Map();
for (const [index, fragment] of fragments.entries()) {
  const { p, type } = fragment;
  const start = p[0], end = p.at(-1);
  if (start[0] === end[0] && start[1] === end[1]) continue;
  for (const [tail, point] of [[false, start], [true, end]]) {
    if (point[0] % tileSize !== 0 && point[1] % tileSize !== 0) continue;
    const key = `${type}:${point.join(',')}`;
    if (!endpoints.has(key)) endpoints.set(key, []);
    endpoints.get(key).push({ index, tail, point });
  }
}

function crossesSeam(a, b, [x, z]) {
  const dx = Math.abs(a.x - b.x), dz = Math.abs(a.z - b.z);
  return (dx === 1 || dz === 1) && dx <= 1 && dz <= 1
    && (!dx || x === Math.max(a.x, b.x) * tileSize)
    && (!dz || z === Math.max(a.z, b.z) * tileSize);
}

function inwardTangent(path, atTail) {
  const start = atTail ? path.length - 1 : 0;
  const step = atTail ? -1 : 1;
  const [x, z] = path[start];
  let tangent;
  for (let i = start + step; i >= 0 && i < path.length; i += step) {
    const dx = path[i][0] - x, dz = path[i][1] - z;
    const length = Math.hypot(dx, dz);
    if (length === 0) continue;
    tangent = [dx / length, dz / length];
    if (length >= 1) break;
  }
  return tangent;
}

const next = new Map(), previous = new Set();
for (const bucket of endpoints.values()) {
  // A shared endpoint with a third matching piece may be a merge or fork.
  // Retaining each fragment there avoids inventing a carriageway connection.
  if (bucket.length !== 2 || bucket[0].tail === bucket[1].tail) continue;
  const [from, to] = bucket[0].tail ? bucket : bucket.toReversed();
  const a = fragments[from.index], b = fragments[to.index];
  if (a.shared || b.shared || !crossesSeam(a, b, from.point)) continue;
  const directionA = inwardTangent(a.p, true), directionB = inwardTangent(b.p, false);
  if (!directionA || !directionB) continue;
  if (directionA[0] * directionB[0] + directionA[1] * directionB[1] > -.5) continue;
  next.set(from.index, to.index);
  previous.add(to.index);
}

const roads = [], used = new Set();
function emit(first) {
  if (used.has(first)) return;
  const { p, k, y } = fragments[first];
  const joined = [...p];
  used.add(first);
  let following = next.get(first);
  while (following !== undefined && !used.has(following)) {
    joined.push(...fragments[following].p.slice(1));
    used.add(following);
    following = next.get(following);
  }
  roads.push({ p: joined, k, ...(y ? { y } : {}) });
}

for (const index of fragments.keys()) if (!previous.has(index)) emit(index);
// A closed circuit has no head. Keep the first fragment in tile order as its anchor.
for (const index of fragments.keys()) emit(index);

function countSegments(lines) {
  const counts = new Map();
  for (const line of lines) {
    const type = roadClass(line);
    for (let i = 1; i < line.p.length; i++) {
      const segment = `${type}:${line.p[i - 1].join(',')}>${line.p[i].join(',')}`;
      counts.set(segment, (counts.get(segment) ?? 0) + 1);
    }
  }
  return counts;
}

// No gap fill or reprojection should add, remove, or reverse a source edge.
assert.deepEqual(countSegments(roads), countSegments(fragments));
const output = new URL('road-centerlines.json', dataDirectory);
// Preserve verified one-way tags only when the entire oriented geometry matches.
const directions=new Map((existsSync(output)?JSON.parse(readFileSync(output,'utf8')):[]).filter(r=>r.oneway)
  .map(({oneway,...road})=>[JSON.stringify(road),oneway]));
for(const road of roads){
  const direction=directions.get(JSON.stringify(road));
  if(direction)road.oneway=direction;
}
const json = `${JSON.stringify(roads)}\n`;
writeFileSync(output, json);
const segmentCount = roads.reduce((count, road) => count + road.p.length - 1, 0);
console.log(`${rawCount} tiled major roads, ${fragments.length} unique fragments, ${next.size} compatible seam links.`);
console.log(`${roads.length} connected centerlines retain all ${segmentCount} directed segments in ${Buffer.byteLength(json)} bytes.`);
