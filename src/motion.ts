import { laneOffset, roadContinuation, directionOf, roadKey } from './hyderabad-flyovers.mjs';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pointInPolygon, project, seededRandom } from './geo.mjs';
import type { MetroTimetable } from './live-transport';
import type { TransportFocus } from './transit-data';
import { pavementWidth, smoothRoad } from './road-layout.mjs';
import { metroTrackLift } from './metro-track-height';
import { gibraltarFerryBerth, lumbiniFerryBerth } from './lumbini-layout';
import { type ActiveMetroTrip, assignMetroSlots, easedRailProgress, getActiveMetro, getNextMetroDeparture, metroKey, scheduledDistance } from './metro-time';

type Point = readonly number[];
type Road = { p: readonly Point[]; k?: string; n?: string; y?: number; profile?:string; oneway?: boolean | number | string; bridge?: boolean | number | string };
type Route = { id?: string; name?:string; p: readonly Point[]; color: string; kind: 'metro' | 'rail'; stops: readonly {at: number}[] };
type MotionLayer = 'traffic' | 'boats' | 'trains';
type MetroStatus = { available: boolean; active: number; nextDepartureAt?: number };
type MotionInput = { roads: readonly Road[]; routes?: readonly Route[]; lake?: number[][]; metroTimetable?: MetroTimetable };
type ElevationSampler = (x: number, z: number) => number;
type Path = { points: readonly Point[]; lengths: Float32Array; length: number; bounds: THREE.Box3 };
type RoadPath=Path&{roads:Road[]};
type Travel = { path: RoadPath; direction: 1 | -1; phase: number; speed: number; color: THREE.Color };
type RoadCell = { bounds: THREE.Box3; vehicles: Travel[] };
type RoadFleet = { bodies: THREE.InstancedMesh; details: THREE.InstancedMesh; coverage:THREE.InstancedBufferAttribute; cells: RoadCell[] };
type TrainPart = { body: THREE.Mesh; offset: number };
type TrainOverview = { mesh: THREE.InstancedMesh; count: number };
type Train = { kind:'metro'|'rail'; name:string; path: Path; direction: 1 | -1; phase: number; schedule: Schedule; parts: TrainPart[]; height: number; line?:string; timetableKey?: string; slot: number; simulated: boolean; overview: TrainOverview };
type ScheduleLeg = { from: number; to: number; end: number; travel: number };
type Schedule = { legs: ScheduleLeg[]; duration: number };
type Boat = { path: Path; size: number; speed: number; offset: number; wake: THREE.Mesh; model: THREE.Group; ferryStop?:number; lights:THREE.Mesh };

// Shared with the visual track build. Heights refer to the bottom of rolling stock.
export const METRO_TRAIN_HEIGHT = 1.55;
export const RAIL_TRAIN_HEIGHT = 0.15;

const BIKE_PALETTE=['#922d35','#224a62','#42676f','#d1cabc','#273035','#995b36'];
const FLEET_CLEARANCE=[.47,.38,.81,.225,.208];
const BODY_PALETTE = ['#eff0eb', '#f6f5f1', '#cbd0d2', '#535d67', '#343b43', '#576d82', '#bac4ca', '#d5d8da', '#75413c'];
const ROAD_CLASSES = /^(motorway|trunk|primary|secondary|tertiary|residential|unclassified)(?:_link)?$/;
const UP = new THREE.Vector3(0, 1, 0);
const MODEL = new THREE.Object3D();
const DARK_GLASS = '#355565';
const FLAT: ElevationSampler = () => 0;
const METRO_SLOTS: Record<string, number> = { 'metro-blue': 20, 'metro-red': 15, 'metro-green': 4 };

function makePath(points: readonly Point[], height = 0): Path | undefined {
  const valid = points.filter((point, i) => Number.isFinite(point[0]) && Number.isFinite(point[1]) &&
    (!i || Math.hypot(point[0] - points[i - 1][0], point[1] - points[i - 1][1]) > 0.001));
  if (valid.length < 2) return;
  const lengths = new Float32Array(valid.length);
  const bounds = new THREE.Box3();
  const position = new THREE.Vector3();
  for (const [i, p] of valid.entries()) {
    if (i) lengths[i] = lengths[i - 1] + Math.hypot(p[0] - valid[i - 1][0], p[1] - valid[i - 1][1]);
    bounds.expandByPoint(position.set(p[0], height, p[1]));
  }
  bounds.expandByScalar(8);
  return { points: valid, lengths, length: lengths[lengths.length - 1], bounds };
}

function segmentAt(path: Path, distance: number) {
  let lo = 1;
  let hi = path.lengths.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (path.lengths[mid] < distance) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function sample(path: Path, distance: number, target: THREE.Vector3, height: number) {
  const d = THREE.MathUtils.clamp(distance, 0, path.length);
  const i = segmentAt(path, d);
  const from = path.points[i - 1];
  const to = path.points[i];
  const t = (d - path.lengths[i - 1]) / (path.lengths[i] - path.lengths[i - 1]);
  return target.set(THREE.MathUtils.lerp(from[0], to[0], t), height, THREE.MathUtils.lerp(from[1], to[1], t));
}

function pose(path: Path, distance: number, forward: number, height: number, target: THREE.Object3D, lane = 0, lookAhead = 0.75) {
  sample(path, distance, target.position, height);
  sample(path, distance + lookAhead, tangentEnd, height);
  sample(path, distance - lookAhead, tangentStart, height);
  tangentEnd.sub(tangentStart).normalize().multiplyScalar(forward);
  target.position.x += tangentEnd.z * lane;
  target.position.z -= tangentEnd.x * lane;
  target.quaternion.setFromAxisAngle(UP, Math.atan2(tangentEnd.x, tangentEnd.z));
}
const tangentStart = new THREE.Vector3();
const tangentEnd = new THREE.Vector3();
const axleFront=new THREE.Vector3(),axleRear=new THREE.Vector3();

type ColoredPart = { geometry: THREE.BufferGeometry; color: string };
function box(w: number, h: number, l: number, x: number, y: number, z: number, color: string): ColoredPart {
  return { geometry: new THREE.BoxGeometry(w, h, l).translate(x, y, z), color };
}

function partsMesh(parts: ColoredPart[]) {
  const color = new THREE.Color();
  const geometries = parts.map(part => {
    const geometry = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry;
    if (geometry !== part.geometry) part.geometry.dispose();
    color.set(part.color);
    const colors = new Float32Array(geometry.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i);
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geometry;
  });
  const combined = mergeGeometries(geometries)!;
  geometries.forEach(g => g.dispose());
  return combined;
}

function material(vertexColors = true) {
  return new THREE.MeshLambertMaterial({ vertexColors, color: '#ffffff', emissive: '#334044', emissiveIntensity: 0.13 });
}

export function trafficPath(road:Road,nearby:Map<string,Road[]>,shapes:Map<Road,Point[]>,exit?:Road):RoadPath|undefined {
  const sections:Road[]=[];
  const points:Point[]=[];
  const used=new Set<Road>();
  let section=road,reverse=directionOf(road)===-1;
  for(let step=0;step<10;step++){
    used.add(section);
    let filtered=shapes.get(section);
    if(!filtered){filtered=smoothRoad(section.p,pavementWidth(section));shapes.set(section,filtered);}
    const shaped=reverse?[...filtered].reverse():filtered;
    if(!points.length)points.push(shaped[0]);
    for(const point of shaped.slice(1)){
      const last=points.at(-1)!;
      if(Math.hypot(point[0]-last[0],point[1]-last[1])<=.002)continue;
      points.push(point);
      sections.push(section);
    }
    if(points.length<2)break;
    const end=points.at(-1)!,prior=points.at(-2)!;
    const junction=roadKey(end),candidates=nearby.get(junction)??[];
    const best=exit&&!used.has(exit)&&roadKey(exit.p[0])===junction&&candidates.includes(exit)
      ?{road:exit,reverse:false}:roadContinuation(section,prior,end,candidates,used);
    if(!best)break;
    section=best.road;reverse=best.reverse;
  }
  const path=makePath(points);
  return path?{...path,roads:sections}:undefined;
}

function* buildRoadFleets(roads: readonly Road[]):Generator<void,RoadFleet[]> {
  const random = seededRandom(196216);
  const stations = new Map<string, {roads: Road[]; seen: Set<string>}>();
  const connections = new Map<string, Road[]>();
  const pathCache = new Map<Road, RoadPath | undefined>();
  const shapes = new Map<Road,Point[]>();
  // Tile-weighted seeding keeps peripheral neighbourhoods from losing all their traffic to the centre.
  let indexed=0;
  for (const road of roads) {
    if(++indexed%192===0)yield;
    if (!road.p[0] || !road.p[1] || !ROAD_CLASSES.test(road.k || '')) continue;
    const center = road.p[Math.floor(road.p.length / 2)];
    const key = `${Math.floor(center[0] / 105)},${Math.floor(center[1] / 105)}`;
    let cell = stations.get(key);
    if (!cell) stations.set(key, cell = {roads: [], seen: new Set()});
    const first = road.p[0];
    const last = road.p[road.p.length - 1];
    const id = `${roadKey(first)}:${roadKey(last)}`;
    if (cell.seen.has(id)) continue;
    cell.seen.add(id);
    const estimatedLength = Math.hypot(last[0] - first[0], last[1] - first[1]);
    if (estimatedLength>=6||road.p.length>=4) cell.roads.push(road);
    for (const endpoint of [first,last]) {
      const key = roadKey(endpoint);
      let neighbours = connections.get(key);
      if (!neighbours) connections.set(key,neighbours=[]);
      neighbours.push(road);
    }
  }
  const fleets: Travel[][] = [[], [], [], [], []];
  const lake = project(78.474, 17.422);
  let seeded=0;
  for (const cell of stations.values()) {
    if(++seeded%5===0)yield;
    const eligible = cell.roads;
    if (!eligible.length) continue;
    const main = eligible.filter(road => /motorway|trunk|primary|secondary/.test(road.k || ''));
    const p = eligible[0].p[0];
    const byLake = Math.hypot(p[0] - lake[0], p[1] - lake[1]) < 300;
    const count = Math.min(eligible.length * 3, byLake ? 12 : 5);
    for (let i = 0; i < count; i++) {
      const pool = i % 3 !== 2 && main.length ? main : eligible;
      const road = pool[Math.floor(random() * pool.length)];
      const fast = /motorway|trunk/.test(road.k || '');
      const oneWay = directionOf(road) !== 0;
      if (!pathCache.has(road)) pathCache.set(road,trafficPath(road,connections,shapes));
      const path = pathCache.get(road);
      if (!path || path.length < 6) continue;
      const type = !fast&&i%5===1 ? 3 : !fast&&i%7===3 ? 4 : !fast&&i%7===0 ? 1 : i%11===0 ? 2 : 0;
      const palette=type===1?['#e7b034','#daa42c','#e6a72f']:type===2?['#a13b39','#59717f','#dddeda']:type>=3?BIKE_PALETTE:BODY_PALETTE;
      fleets[type].push({ path, direction: oneWay || fast || random() < .5 ? 1 : -1, phase: random(),
        speed: (fast?7:[4.1,2.8,3.35,3.8,3.25][type])*(.82+random()*.45),
        color: new THREE.Color(palette[Math.floor(random() * palette.length)]) });
    }
  }
  const corridorStarts:Point[]=[[348.81,-546.61],[493.8,-885.49],[557.98,-1154.1]];
  for(const [i,stop] of corridorStarts.entries()){
    const options=connections.get(roadKey(stop))??[];
    const road=options.find(option=>option.k==='primary'&&roadKey(option.p[0])===roadKey(stop));
    const path=road&&trafficPath(road,connections,shapes);
    if(!path||path.length<12)continue;
    fleets[2].push({path,direction:1,phase:.45+i*.13,speed:2.85,
      color:new THREE.Color(i===1?'#6e8287':'#ad3f39')});
  }
  for(const [i,profile] of ['saidabad-up','saidabad-down'].entries()){
    const exit=roads.find(item=>item.profile===profile);
    if(!exit)continue;
    const junction=roadKey(exit.p[0]);
    const approach=connections.get(junction)?.find(road=>
      road.k==='primary'&&(road.y??0)===i&&directionOf(road)!==-1&&roadKey(road.p.at(-1))===junction);
    const path=trafficPath(approach??exit,connections,shapes,exit);
    if(path)fleets[0].push({path,direction:1,phase:.23+i*.39,speed:3.93,
      color:new THREE.Color(i===0?'#a69684':'#777e86')});
  }
  const vehicles:RoadFleet[]=[];
  for(const [type,fleet] of fleets.entries()){
    yield;
    vehicles.push(roadFleet(fleet,type));
  }
  return vehicles;
}

function bikeParts(scooter:boolean) {
  const tire='#3b4547',metal='#a1acab',cloth=scooter?'#716664':'#5f7382',plastic='#26363a';
  const wheelRadius=scooter?.052:.066,wheelBase=scooter?.124:.145;
  const colored=[
    box(scooter?.115:.078,scooter?.055:.064,scooter?.156:.112,0,scooter?.105:.139,-.045,'#fff'),
    box(scooter?.096:.060,.060,.043,0,.139,wheelBase-.018,'#fff'),
  ];
  const details:ColoredPart[]=[];
  for(const z of [-wheelBase,wheelBase]){
    details.push({geometry:new THREE.CylinderGeometry(wheelRadius,wheelRadius,.032,12)
      .rotateZ(Math.PI/2).translate(0,wheelRadius,z),color:tire});
    details.push({geometry:new THREE.CylinderGeometry(wheelRadius*.55,wheelRadius*.55,.034,10)
      .rotateZ(Math.PI/2).translate(0,wheelRadius,z),color:metal});
  }
  details.push(box(.058,.049,.083,0,.083,-.019,'#788481'),
    box(.078,.02,.111,0,.174,-.074,plastic),
    box(.020,.122,.020,0,.132,wheelBase-.021,metal),
    box(.128,.013,.019,0,.215,wheelBase-.040,plastic),
    box(.050,.033,.025,0,.149,wheelBase+.014,'#faefcb'),
    box(.053,.022,.019,0,.129,-wheelBase-.048,'#c2483d'),
    box(.075,.087,.059,0,.226,-.039,cloth));
  for(const side of [-1,1]){
    const arm=new THREE.BoxGeometry(.020,.022,.112).rotateX(-.28).rotateY(side*.32);
    details.push({geometry:arm.translate(side*.044,.245,.015),color:cloth});
    details.push(box(.025,.063,.074,side*.039,.141,-.039,'#36494f'));
  }
  details.push({geometry:new THREE.SphereGeometry(.038,9,6).scale(.89,1,.98).translate(0,.314,-.014),color:scooter?'#ede6d2':'#263e45'},
    box(.053,.022,.017,0,.311,.015,'#52787b'));
  return {colored,pieces:details};
}

function carParts(type: number) {
  const w = [0.34, 0.31, 0.43][type];
  const h = [0.20, 0.22, 0.40][type];
  const l = [0.68, 0.50, 1.30][type];
  const colored = [box(w, h, l, 0, h / 2 + 0.06, 0, '#ffffff')];
  const glassWidth = w * 0.84;
  const glassLength = [0.37, 0.39, 1.19][type];
  const roofHeight = [0.30, 0.35, 0.48][type];
  const pieces = [
    box(glassWidth, 0.14, glassLength, 0, roofHeight - 0.038, -0.024, DARK_GLASS),
    box(glassWidth + 0.012, 0.036, glassLength + 0.02, 0, roofHeight + 0.034, -0.024, ['#dce0df','#273331','#e1e4e0'][type]),
    box(w + 0.05, 0.065, l * 0.69, 0, 0.067, 0, '#3d4746'),
  ];
  for (const side of [-1, 1]) {
    pieces.push(box(0.069, 0.061, 0.031, side * w * 0.29, 0.155, l / 2, '#fff0b3'));
    pieces.push(box(0.067, 0.052, 0.027, side * w * 0.29, 0.145, -l / 2, '#ef5d4a'));
  }
  const axles = type === 1 ? [[-1,-0.30],[1,-0.30],[0,0.31]] : [[-1,-0.34],[1,-0.34],[-1,0.34],[1,0.34]];
  const tyreRadius = type === 2 ? 0.096 : 0.072;
  for (const [side,offset] of axles) {
    const wheel = new THREE.CylinderGeometry(tyreRadius,tyreRadius,0.056,6).rotateZ(Math.PI / 2);
    wheel.translate(side * w / 2,tyreRadius,l * offset);
    pieces.push({geometry:wheel,color:'#3e484c'});
  }
  if (type === 2) for (let z = -0.48; z < 0.5; z += 0.23) {
    pieces.push(box(w * 0.86, 0.13, 0.019, 0, roofHeight - 0.038, z, '#e2d6b7'));
  }
  return {colored,pieces};
}

function roadFleet(vehicles: Travel[], type: number): RoadFleet {
  const model = type >= 3 ? bikeParts(type === 4) : carParts(type);
  const capacity = Math.min(vehicles.length, 750);
  const bodies = new THREE.InstancedMesh(partsMesh(model.colored), material(), capacity);
  const details = new THREE.InstancedMesh(partsMesh(model.pieces), material(), capacity);
  bodies.name=['Cars','Auto-rickshaws','Buses','Motorbikes','Scooters'][type];
  const coverage=new THREE.InstancedBufferAttribute(new Float32Array(capacity),1).setUsage(THREE.DynamicDrawUsage);
  // Frustum-check each route below before filling the compact instance array.
  for (const mesh of [bodies, details]) {
    mesh.geometry.setAttribute('vehicleCoverage',coverage);
    mesh.material.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace('#include <common>',
        '#include <common>\nattribute float vehicleCoverage;\nvarying float vVehicleCoverage;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nvVehicleCoverage=vehicleCoverage;');
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>',
        '#include <common>\nvarying float vVehicleCoverage;')
        .replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
          vec2 pixel=floor(gl_FragCoord.xy);
          float threshold=fract(52.9829189*fract(dot(pixel,vec2(.06711056,.00583715))));
          if(vVehicleCoverage<threshold)discard;`);
    };
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.count = 0;
  }
  const byArea = new Map<string, RoadCell>();
  for (const vehicle of vehicles) {
    const point = vehicle.path.points[0];
    const key = `${Math.floor(point[0]/150)},${Math.floor(point[1]/150)}`;
    let cell = byArea.get(key);
    if (!cell) byArea.set(key,cell={bounds:new THREE.Box3(),vehicles:[]});
    cell.bounds.union(vehicle.path.bounds);
    cell.vehicles.push(vehicle);
  }
  return { bodies, details, coverage, cells:[...byArea.values()] };
}

function inLake(points: readonly Point[], lake: number[][]) {
  return points.every((p, i) => {
    if (!pointInPolygon(p[0], p[1], lake)) return false;
    if (!i) return true;
    const a = points[i - 1];
    const steps = Math.ceil(Math.hypot(p[0] - a[0], p[1] - a[1]) / 2);
    for (let j = 1; j < steps; j++) {
      if (!pointInPolygon(THREE.MathUtils.lerp(a[0],p[0],j / steps),THREE.MathUtils.lerp(a[1],p[1],j / steps),lake)) return false;
    }
    return true;
  });
}

function boatWake() {
  const positions: number[] = [];
  const opacity: number[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 13; i++) {
      const segment = (t: number, edge: number) => {
        positions.push(side * (0.26 + 2.1 * t + edge * (0.12 + 0.32 * t)), 0, -1.0 - 8 * t);
        opacity.push((1 - t) ** 1.7 * (edge ? 0.3 : 0.85));
      };
      const a = i / 13;
      const b = (i + 1) / 13;
      segment(a, 0); segment(a, 1); segment(b, 0);
      segment(a, 1); segment(b, 1); segment(b, 0);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('edgeAlpha', new THREE.Float32BufferAttribute(opacity, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { tint: { value: new THREE.Color('#eef8e9') }, phase: { value: 0 }, strength: { value: 0.85 } },
    vertexShader: `attribute float edgeAlpha; varying float vOpacity; varying float vLength;
      void main() { vOpacity = edgeAlpha; vLength = position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 tint; uniform float phase; uniform float strength; varying float vOpacity; varying float vLength;
      void main() { gl_FragColor = vec4(tint, vOpacity * strength * (0.77 + 0.23 * sin(2.8 * vLength + phase)));
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  return new THREE.Mesh(geometry, mat);
}

function buildBoats(lake?: number[][]): Boat[] {
  const coordinates = [
    [[78.4749,17.4131],[78.4778,17.4152],[78.4763,17.4187],[78.4735,17.4191],[78.4722,17.4169],[78.4736,17.4142],[78.4749,17.4131]],
    [[78.4740,17.4191],[78.4772,17.4204],[78.4819,17.4208],[78.4831,17.4238],[78.4803,17.4260],[78.4773,17.4243],[78.4740,17.4191]],
    [[78.4669,17.4261],[78.4698,17.4290],[78.4718,17.4310],[78.4713,17.4290],[78.4749,17.4254],[78.4709,17.4250],[78.4669,17.4261]],
    [[78.4741,17.4162],[78.4754,17.4175],[78.4774,17.4160],[78.4766,17.4137],[78.4748,17.4135],[78.4741,17.4162]],
  ];
  const models: Boat[] = [];
  for (const [index, points] of coordinates.entries()) {
    const ferry=index===0;
    const projected = ferry?[lumbiniFerryBerth,[85.1,-72],[89,-88],[101,-104],[110.9,-113.3],gibraltarFerryBerth,
      [111.6,-121.2],[106,-124],[100,-120.8],[92.7,-104],[81.5,-84],[82.8,-72.6],lumbiniFerryBerth]
      :points.map(([lon,lat])=>project(lon,lat));
    const controls=projected.slice(0,-1);
    const curve = new THREE.CatmullRomCurve3(controls.map(p => new THREE.Vector3(p[0], 0, p[1])), true);
    const smooth = curve.getPoints(controls.length*12).map(v => [v.x, v.z]);
    const pointsInWater = !lake?.length || inLake(smooth, lake);
    if (!pointsInWater && lake?.length && !inLake(projected,lake)) continue;
    const path = makePath(pointsInWater ? smooth : projected);
    if (!path) continue;
    const ferryStop=ferry?path.lengths[pointsInWater?60:5]:undefined;
    const body = new THREE.Group();
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-0.63, -1.18); hullShape.lineTo(0.63, -1.18); hullShape.lineTo(0.7,0.53);
    hullShape.quadraticCurveTo(0.57,1.08,0,1.66); hullShape.quadraticCurveTo(-0.57,1.08,-0.7,0.53); hullShape.closePath();
    const hull = new THREE.ExtrudeGeometry(hullShape, {depth:0.23, bevelEnabled:false, curveSegments:4});
    hull.rotateX(Math.PI / 2); hull.translate(0,0.24,0);
    const colors = ['#b34d38','#d2a247','#336f77','#637f50'];
    const pieces = [
      {geometry:hull,color:'#f8edce'},
      box(1.15,0.13,1.8,0,0.24,-0.15,colors[index]),
      box(0.89,0.43,1.32,0,0.37,-0.23,'#6d9193'),
      box(1,0.10,1.48,0,0.61,-0.23,'#faeecb'),
      box(0.08,0.24,0.08,0.29,0.75,-0.62,'#7d8a80'),
      box(0.28,0.13,0.065,0.41,0.83,-0.62,colors[index]),
      box(0.032,0.14,0.66,-0.57,0.36,0.46,'#fff8e9'),
      box(0.032,0.14,0.66,0.57,0.36,0.46,'#fff8e9'),
    ];
    for(const side of [-1,1]){
      for(const z of [-.77,-.47,-.19,.08,.30])pieces.push(box(.028,.37,.042,side*.445,.37,z,'#d3d4c4'));
      for(const z of [-.40,.58])pieces.push(box(.083,.075,.16,side*.65,.19,z,'#4e5956'));
      pieces.push(box(.039,.06,1.72,side*.59,.245,-.29,colors[index]));
    }
    const lights=new THREE.Mesh(partsMesh([
      box(.057,.072,.062,-.43,.62,.24,'#d95543'),box(.057,.072,.062,.43,.62,.24,'#71ba83'),
      box(.068,.065,.09,.0,.70,-.49,'#fbe2ad'),box(.43,.046,.10,0,.55,.439,'#ffe5b4'),
    ]),new THREE.MeshBasicMaterial({vertexColors:true}));
    body.add(new THREE.Mesh(partsMesh(pieces), material()));
    body.add(lights);
    body.name=ferry?'Lumbini–Gibraltar ferry':'Lake sightseeing boat';
    const wake = boatWake();
    const size=[0.49,0.62,0.43,0.37][index];
    body.scale.setScalar(size);
    models.push({path,size,speed:ferry?1.7:1.35+index*.11,offset:[.089,.13,.10,.7][index],wake,model:body,ferryStop,lights});
  }
  return models;
}

function boatDistance(boat:Boat,time:number) {
  const {ferryStop,speed,path,offset}=boat;
  if(ferryStop===undefined)return (time*speed+offset*path.length)%path.length;
  const outbound=ferryStop/speed,inbound=(path.length-ferryStop)/speed;
  const dwell=4.2,cycle=outbound+inbound+dwell*2;
  const elapsed=(time+offset*cycle)%cycle;
  if(elapsed<=outbound)return ferryStop*easedRailProgress(elapsed/outbound);
  if(elapsed<=outbound+dwell)return ferryStop;
  if(elapsed<=outbound+dwell+inbound)return ferryStop+(path.length-ferryStop)*easedRailProgress((elapsed-outbound-dwell)/inbound);
  return 0;
}

function makeSchedule(length: number, stops: readonly {at:number}[], direction: 1 | -1, metro: boolean): Schedule {
  const distances = [0, ...stops.map(stop => stop.at).filter(at => at > 4 && at < length - 4).sort((a,b)=>a-b), length];
  const ordered = distances.filter((dist, i) => !i || dist - distances[i - 1] > 4);
  if (direction === -1) ordered.reverse();
  const legs: ScheduleLeg[] = [];
  let duration = 0;
  for (let i = 1; i < ordered.length; i++) {
    const from = ordered[i - 1];
    const to = ordered[i];
    const travel = Math.max(metro ? 14 : 3.4, Math.abs(to - from) / (metro ? 1.35 : 16));
    const terminal = i === ordered.length - 1;
    duration += travel + (metro ? (terminal ? 40 : 24) : (terminal ? 7 : 2.25));
    legs.push({from, to, travel, end:duration});
  }
  return {legs,duration};
}

function trainDistance(schedule: Schedule, time: number) {
  const t = time % schedule.duration;
  const index = schedule.legs.findIndex(leg => t < leg.end);
  const leg = schedule.legs[Math.max(0,index)];
  const localTime = t - (schedule.legs[index - 1]?.end || 0);
  const u = THREE.MathUtils.clamp(localTime / leg.travel,0,1);
  // Ease out of and into the platforms, with a steady central cruise between them.
  return THREE.MathUtils.lerp(leg.from,leg.to,easedRailProgress(u));
}

function pantograph(parts:ColoredPart[],z:number,y:number) {
  for(const side of [-1,1]){
    const bottom=new THREE.Vector3(side*.095,y,z-.23),top=new THREE.Vector3(side*.095,y+.21,z-.052);
    const lower=new THREE.CylinderGeometry(.012,.012,bottom.distanceTo(top),6);
    const lowerCenter=bottom.clone().lerp(top,.5);
    parts.push({geometry:lower.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,
      top.clone().sub(bottom).normalize())).translate(lowerCenter.x,lowerCenter.y,lowerCenter.z),color:'#7f8583'});
    const head=new THREE.Vector3(side*.095,y+.24,z+.094);
    const upper=new THREE.CylinderGeometry(.010,.010,top.distanceTo(head),6);
    const upperCenter=top.clone().lerp(head,.5);
    parts.push({geometry:upper.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,
      head.clone().sub(top).normalize())).translate(upperCenter.x,upperCenter.y,upperCenter.z),color:'#737d78'});
  }
  parts.push(box(.34,.015,.037,0,y+.249,z+.094,'#474f50'));
}

function metroParts(face:-1|0|1) {
  const shell='#d8e0de',skirt='#738185',blue='#366d95',length=2.23,w=.44;
  const stop=face?length-.21:length;
  const parts=[
    box(w,.354,stop,0,.269,-face*.105,shell),
    box(w-.04,.051,stop-.028,0,.463,-face*.105,'#e5e6d8'),
    box(w-.055,.085,stop*.85,0,.066,-face*.09,'#455357'),
    box(w*.63,.046,.49,0,.511,-.08,'#a9aead'),
  ];
  for(const side of [-1,1]){
    parts.push(box(.014,.070,stop-.042,side*(w/2+.004),.173,-face*.105,blue));
    for(const z of [-.88,-.49,-.10,.30,.69])parts.push(box(.016,.11,.22,side*w/2,.336,z-face*.062,'#496979'));
    for(const z of [-.73,-.25,.20,.62]){
      const x=side*(w/2+.011),track=z-face*.068;
      parts.push(box(.016,.255,.119,x,.275,track,'#a6b2b3'),
        box(.019,.109,.076,x+side*.009,.341,track,'#527682'),
        box(.019,.237,.009,x+side*.013,.276,track,'#788585'));
    }
  }
  if(face){
    const nose=face*(length*.5-.076);
    parts.push(box(.407,.335,.170,0,.270,nose,'#d3dcdb'),
      box(.376,.224,.036,0,.360,nose+face*.089,'#354c56'),
      box(.351,.038,.026,0,.224,nose+face*.105,'#319087'),
      box(.351,.025,.027,0,.190,nose+face*.107,'#b35c55'),
      box(.318,.070,.074,0,.129,nose+face*.047,skirt),
      box(.072,.031,.075,0,.082,nose+face*.174,'#495456'));
    for(const side of [-1,1])parts.push(box(.054,.034,.011,side*.147,.168,nose+face*.117,face>0?'#f2e7bc':'#ca5c5e'));
  }
  return partsMesh(parts);
}
function commuterParts(face:-1|0|1,variant:'blue'|'lavender'|'motor'='blue') {
  const width=.55,length=2.24,livery=variant==='lavender'?'#927099':'#416c9d';
  const slate='#5a6567',cream='#ede6d3';
  const parts=[
    box(width,.367,length,0,.270,0,cream),
    box(width-.045,.082,length-.031,0,.454,0,'#a6aeb0'),
    box(width-.115,.095,length*.89,0,.071,0,'#4a5353'),
    box(width+.020,.152,length,0,.190,0,livery),
    box(.26,.047,.52,0,.518,-.27,'#a8ada7'),
    box(.18,.027,.55,0,.524,.48,'#909d9c'),
  ];
  for(const z of [-.71,.71]){
    parts.push(box(.465,.138,.29,0,.096,z,slate));
    for(const side of [-1,1])for(const axle of [-.102,.102]){
      parts.push({geometry:new THREE.CylinderGeometry(.079,.079,.061,8).rotateZ(Math.PI/2)
        .translate(side*.22,.085,z+axle),color:'#303c41'});
    }
  }
  for(const side of [-1,1]){
    const x=side*(width/2+.013);
    for(const z of [-.66,-.39,-.11,.17,.43,.70]){
      parts.push(box(.011,.137,.207,x,.338,z,'#64848b'));
      if(variant==='motor'&&z<-.32){
        for(let stripe=0;stripe<4;stripe++)parts.push(box(.008,.012,.204,x+side*.009,.295+stripe*.026,z,'#426167'));
      }else{
        for(let stripe=0;stripe<3;stripe++)parts.push(box(.008,.010,.198,x+side*.008,.306+stripe*.035,z,'#b2b8ad'));
      }
    }
    for(const z of [-.986,.96]){
      parts.push(box(.024,.265,.124,x,.249,z,cream),
        box(.011,.132,.080,x+side*.016,.320,z,'#5d7a80'),
        box(.015,.024,.095,x+side*.018,.122,z,'#a6a299'));
    }
    parts.push(box(.018,.021,length-.13,x,.266,0,'#b4afa1'));
  }
  if(variant==='motor')pantograph(parts,-.07,.518);
  if(face){
    const z=face*(length*.5+.015);
    parts.push(box(.514,.366,.050,0,.275,z,'#e3b653'),
      box(.476,.067,.058,0,.126,z,'#4d6074'),
      box(.151,.037,.027,0,.441,z+face*.035,'#485650'),
      box(.075,.028,.026,0,.443,z+face*.049,'#cf915a'),
      box(.061,.042,.037,0,.255,z+face*.037,face===1?'#f7efd1':'#d87462'),
      box(.142,.044,.121,0,.112,z+face*.065,'#404847'));
    for(const side of [-1,1]){
      const x=side*.112;
      parts.push(box(.179,.12,.029,x,.357,z+face*.031,'#41565e'),
        box(.023,.105,.014,x+side*.015,.362,z+face*.051,'#667878'),
        box(.051,.041,.022,side*.181,.152,z+face*.039,face===1?'#e6d2a8':'#d47368'));
    }
  }else{
    for(const z of [-length*.5,length*.5])parts.push(box(.207,.264,.05,0,.258,z,'#858d88'));
  }
  return partsMesh(parts);
}

function trainOverview(color: string) {
  return partsMesh([-.89,0,.89].flatMap(z => [
    box(.93,.13,.81,0,.095,z,'#243746'),
    box(.83,.21,.77,0,.265,z,color),
    box(.63,.10,.67,0,.415,z,'#f1f4f2'),
  ]));
}

function buildTrains(routes: readonly Route[]): Train[] {
  const result: Train[] = [];
  const overviewMaterial = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const metroGeometries=[metroParts(-1),metroParts(0),metroParts(1)];
  const railGeometries=[commuterParts(-1),commuterParts(0),commuterParts(1),commuterParts(0,'lavender'),commuterParts(0,'motor')];
  for (const [routeIndex, route] of routes.entries()) {
    const metro = route.kind === 'metro';
    const height = metro ? METRO_TRAIN_HEIGHT : RAIL_TRAIN_HEIGHT;
    const path = makePath(route.p,height);
    if (!path || path.length < 15) continue;
    const modelGeometries = metro ? metroGeometries : railGeometries;
    const mat = material();
    const metroDemoCount = route.id === 'metro-green' ? 1 : 2;
    const metroCapacity = Math.max(metroDemoCount, METRO_SLOTS[route.id ?? ''] ?? 0);
    const overview = {
      mesh: new THREE.InstancedMesh(trainOverview(route.color),overviewMaterial,(metro?metroCapacity:4)*2),count:0,
    };
    overview.mesh.name = metro?'Metro train marker':'MMTS train marker';
    overview.mesh.count = 0;
    overview.mesh.frustumCulled = false;
    overview.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (const direction of [1,-1] as const) {
      const schedule = makeSchedule(path.length, route.stops, direction, metro);
      const carCount = metro ? 3 : routeIndex%2 ? 12 : 9;
      const serviceCount = metro ? metroDemoCount : Math.max(1, Math.min(4, Math.round(schedule.duration / 52)));
      const timetableKey = metro && route.id ? metroKey(route.id, direction) : undefined;
      const capacity = metro ? metroCapacity : serviceCount;
      for (let i = 0; i < capacity; i++) {
        const parts: TrainPart[] = [];
        for (let c = 0; c < carCount; c++) {
          const stock=c===0?2:c===carCount-1?0:!metro&&c===1?3:!metro&&c%3===2?4:1;
          const body = new THREE.Mesh(modelGeometries[stock],mat);
          body.name=metro?'Hyderabad Metro car':'South Central Railway MMTS car';
          body.visible = false;
          parts.push({body,offset:(c-(carCount-1)/2)*2.36});
        }
        const phase = (i + (direction === 1 ? 0.2 : 0.58) + routeIndex * 0.14) * schedule.duration / serviceCount;
        result.push({kind:route.kind,name:route.name??(metro?'Hyderabad Metro':'MMTS'),path,direction,phase,schedule,parts,height,line:route.id,timetableKey,slot:i,simulated:i < serviceCount,overview});
      }
    }
  }
  return result;
}

export class CityMotion {
  readonly root = new THREE.Group();
  private readonly groups: Record<MotionLayer, THREE.Group> = {traffic:new THREE.Group(),boats:new THREE.Group(),trains:new THREE.Group()};
  private readonly enabled: Record<MotionLayer, boolean> = {traffic:true,boats:true,trains:true};
  private fleet:RoadFleet[]=[];
  private pendingRoads?:Generator<void,RoadFleet[]>;
  private readonly boats: Boat[];
  private readonly trains: Train[];
  private readonly trainOverviews = new Set<TrainOverview>();
  private readonly metroSlots = new Map<string,(ActiveMetroTrip | undefined)[]>();
  private readonly trainBounds = new THREE.Sphere();
  private readonly trainPose = new THREE.Object3D();
  private readonly frustum = new THREE.Frustum();
  private readonly projection = new THREE.Matrix4();
  private readonly elevatedBounds = new THREE.Box3();
  private elevationAt: ElevationSampler = FLAT;
  private waterAt: ElevationSampler = FLAT;
  private roadHeightAt:(x:number,z:number,road:Road)=>number=(x,z)=>this.elevationAt(x,z)+.12;
  private roadClearanceAt?:(x:number,z:number,y:number,range:number)=>number;
  private roadWidth=pavementWidth;
  private focus: TransportFocus = 'city';
  private metroTimetable?: MetroTimetable;
  private metroPausedAt?: number;
  private currentMetroSecond = -1;
  private metroStatus: MetroStatus = { available: false, active: 0 };

  constructor({roads,routes = [],lake,metroTimetable}: MotionInput) {
    this.root.name = 'Surface transport';
    for (const [name,group] of Object.entries(this.groups)) {
      group.name = name;
      this.root.add(group);
    }
    this.pendingRoads=buildRoadFleets(roads);
    this.boats = buildBoats(lake);
    for (const {model,wake} of this.boats) this.groups.boats.add(model,wake);
    this.trains = buildTrains(routes);
    for (const train of this.trains) {
      for (const part of train.parts) this.groups.trains.add(part.body);
      if (!this.trainOverviews.has(train.overview)) {
        this.trainOverviews.add(train.overview);
        this.groups.trains.add(train.overview.mesh);
      }
      if (train.timetableKey) {
        let slots = this.metroSlots.get(train.timetableKey);
        if (!slots) this.metroSlots.set(train.timetableKey, slots = []);
        slots.push(undefined);
      }
    }
    this.setMetroTimetable(metroTimetable);
  }

  prepareRoadTraffic(span:number,budget=4,prepare?:(group:THREE.Group)=>Promise<unknown>|undefined,ready?:()=>void) {
    if(!this.pendingRoads||!this.enabled.traffic||this.focus!=='city'||span>=1150)return false;
    const deadline=performance.now()+budget;
    do{
      const next=this.pendingRoads.next();
      if(next.done){
        this.pendingRoads=undefined;
        const fleet=next.value;
        const group=new THREE.Group();
        for(const {bodies,details} of fleet)group.add(bodies,details);
        this.groups.traffic.add(group);
        const prepared=prepare?.(group);
        if(prepared){
          group.visible=false;
          const reveal=()=>{
            this.fleet=fleet;
            group.visible=true;
            ready?.();
          };
          void prepared.then(reveal,reveal);
        }else this.fleet=fleet;
        break;
      }
    }while(performance.now()<deadline);
    return true;
  }

  setElevationSampler(elevationAt: ElevationSampler, waterAt = elevationAt) {
    this.elevationAt = elevationAt;
    this.waterAt = waterAt;
  }

  setRoadSamplers(height:(x:number,z:number,road:Road)=>number,clearance:(x:number,z:number,y:number,range:number)=>number,width=pavementWidth) {
    this.roadHeightAt=height;
    this.roadClearanceAt=clearance;
    this.roadWidth=width;
  }

  setMetroTimetable(timetable?: MetroTimetable) {
    this.metroTimetable = timetable;
    for (const slots of this.metroSlots.values()) slots.fill(undefined);
    this.currentMetroSecond = -1;
  }

  setFocus(focus: TransportFocus) {
    this.focus = focus;
    this.root.visible = focus !== 'aircraft';
  }

  setReducedMotion(reduced: boolean) {
    this.metroPausedAt = reduced ? this.metroPausedAt ?? Date.now() : undefined;
  }

  getMetroStatus(now = this.metroPausedAt ?? Date.now()): MetroStatus {
    this.refreshMetro(now);
    return this.metroStatus;
  }

  private refreshMetro(now: number) {
    const second = Math.floor(now / 1000);
    if (second === this.currentMetroSecond) return;
    this.currentMetroSecond = second;
    const activeMetro = this.metroTimetable && getActiveMetro(this.metroTimetable, now);
    const available = activeMetro !== undefined;
    let active = 0;
    for (const [key,slots] of this.metroSlots) {
      const trips = activeMetro?.get(key) ?? [];
      assignMetroSlots(slots, trips);
      active += trips.length;
    }
    this.metroStatus = { available, active };
    if (available && !active && this.metroTimetable) this.metroStatus.nextDepartureAt = getNextMetroDeparture(this.metroTimetable, now);
  }

  private intersectsTerrain(bounds: THREE.Box3) {
    if (this.elevationAt === FLAT && this.waterAt === FLAT) return this.frustum.intersectsBox(bounds);
    this.elevatedBounds.copy(bounds);
    this.elevatedBounds.min.y -= 100;
    this.elevatedBounds.max.y += 150;
    return this.frustum.intersectsBox(this.elevatedBounds);
  }

  setLayer(layer: MotionLayer, enabled: boolean) {
    this.enabled[layer] = enabled;
    this.groups[layer].visible = enabled;
  }

  update(time: number, span: number, camera: THREE.Camera, mode: 'day' | 'sunset' | 'night') {
    if (this.focus === 'aircraft') return;
    const city = this.focus === 'city';
    this.groups.traffic.visible = city && this.enabled.traffic && span < 1150;
    this.groups.boats.visible = city && this.enabled.boats && span < 1350;
    this.groups.trains.visible = city ? this.enabled.trains && span < 1800 : true;
    if (!this.groups.traffic.visible && !this.groups.boats.visible && !this.groups.trains.visible) return;
    camera.updateMatrixWorld();
    this.projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.projection);
    if (this.groups.traffic.visible) this.updateRoads(time,span,mode);
    if (this.groups.boats.visible) this.updateBoats(time,span,mode);
    if (this.groups.trains.visible) this.updateTrains(time,span);
  }

  private positionRoadVehicle(path:RoadPath,distance:number,direction:1|-1,target:THREE.Object3D) {
    const road=path.roads[segmentAt(path,distance)-1];
    // Interpolate across source joins so a change from divided to
    // two-way pavement never nudges a car sideways in a single frame.
    const ahead=path.roads[segmentAt(path,distance+.85)-1];
    const behind=path.roads[segmentAt(path,distance-.85)-1];
    let lane=laneOffset(road,this.roadWidth(road));
    if(ahead!==behind){
      const boundary=path.lengths[segmentAt(path,distance-.85)];
      const t=THREE.MathUtils.smoothstep(distance-boundary,-.85,.85);
      lane=THREE.MathUtils.lerp(laneOffset(behind,this.roadWidth(behind)),laneOffset(ahead,this.roadWidth(ahead)),t);
    }
    pose(path,distance,direction,0,target,lane,.38);
    target.position.y=this.roadHeightAt(target.position.x,target.position.z,road);
    return lane;
  }

  private updateRoads(time: number, span: number, mode: string) {
    const scale = THREE.MathUtils.clamp(span / 92,1.0,2.8);
    for (const [fleetIndex,fleet] of this.fleet.entries()) {
      let count = 0;
      const capacity = fleet.bodies.instanceMatrix.count;
      for (const {bounds,vehicles} of fleet.cells) {
        if (count >= capacity) break;
        if (!this.intersectsTerrain(bounds)) continue;
        for (const vehicle of vehicles) {
          if (!this.intersectsTerrain(vehicle.path.bounds)) continue;
          const pulse = 1.85;
          const routeTime = vehicle.path.length / vehicle.speed;
          const runningTime = (time + vehicle.phase * (routeTime + pulse)) % (routeTime + pulse);
          if (runningTime > routeTime) continue;
          const d=runningTime*vehicle.speed,path=vehicle.path;
          const distance=vehicle.direction>0?d:path.length-d;
          const clearance=FLEET_CLEARANCE[fleetIndex]*scale;
          const lane=this.positionRoadVehicle(path,distance,vehicle.direction,MODEL);
          const {x,z}=MODEL.position;
          if(!this.frustum.containsPoint(MODEL.position))continue;
          const look=clearance*.82,direction=vehicle.direction;
          const back=distance-direction*look,front=distance+direction*look;
          sample(path,back,axleRear,0);sample(path,front,axleFront,0);
          const normalX=tangentEnd.z*lane,normalZ=-tangentEnd.x*lane;
          const rearHeight=this.roadHeightAt(axleRear.x+normalX,axleRear.z+normalZ,path.roads[segmentAt(path,back)-1]);
          const frontHeight=this.roadHeightAt(axleFront.x+normalX,axleFront.z+normalZ,path.roads[segmentAt(path,front)-1]);
          const pitch=Math.atan2(frontHeight-rearHeight,Math.max(.1,axleRear.distanceTo(axleFront)));
          MODEL.rotateX(-THREE.MathUtils.clamp(pitch,-.32,.32));
          if(fleetIndex>=3){
            const bend=(axleFront.x+axleRear.x-2*(x-normalX))*tangentEnd.z
              -(axleFront.z+axleRear.z-2*(z-normalZ))*tangentEnd.x;
            MODEL.rotateZ(THREE.MathUtils.clamp(bend*.5,-.14,.14));
          }
          const ends=THREE.MathUtils.smoothstep(Math.min(d,path.length-d),.14,Math.max(1.12,clearance*2.2));
          const open=this.roadClearanceAt&&span<760
            ?THREE.MathUtils.smoothstep(this.roadClearanceAt(x,z,MODEL.position.y,clearance+1.05),clearance,clearance+.87)
            :1;
          const coverage=ends*open;
          if(coverage<.018)continue;
          MODEL.scale.setScalar(scale);
          fleet.coverage.setX(count,coverage);
          MODEL.updateMatrix();
          fleet.bodies.setMatrixAt(count,MODEL.matrix);
          fleet.details.setMatrixAt(count,MODEL.matrix);
          fleet.bodies.setColorAt(count,vehicle.color);
          count++;
          if (count >= capacity) break;
        }
      }
      if (fleetIndex === 2 && span > 800) {
        // The few larger buses remain identifiable after most streets disappear.
        (fleet.details.material as THREE.MeshLambertMaterial).emissiveIntensity = mode === 'night' ? 0.55 : 0.13;
      }
      fleet.bodies.count = fleet.details.count = count;
      fleet.bodies.instanceMatrix.needsUpdate = fleet.details.instanceMatrix.needsUpdate = true;
      fleet.coverage.needsUpdate=true;
      if (fleet.bodies.instanceColor) fleet.bodies.instanceColor.needsUpdate = true;
    }
  }

  private updateBoats(time: number, span: number, mode: string) {
    const distantScale = 1 + 0.5 * THREE.MathUtils.smoothstep(span, 115, 480);
    for (const [index,boat] of this.boats.entries()) {
      const visible = this.intersectsTerrain(boat.path.bounds);
      boat.model.visible = boat.wake.visible = visible;
      if (!visible) continue;
      const distance=boatDistance(boat,time);
      pose(boat.path,distance,1,0.018 + Math.sin(1.8 * time + index) * 0.012,boat.model,0,1.15);
      const water = this.waterAt(boat.model.position.x, boat.model.position.z);
      const scale = boat.size * distantScale;
      boat.model.position.y += water;
      boat.model.scale.setScalar(scale);
      boat.lights.visible=mode==='night';
      boat.wake.position.copy(boat.model.position).setY(water + 0.042);
      boat.wake.quaternion.copy(boat.model.quaternion);
      boat.wake.scale.set(scale,1,scale);
      const mat = boat.wake.material as THREE.ShaderMaterial;
      mat.uniforms.phase.value = time * 4;
      const dockClearance=boat.ferryStop===undefined?Infinity:Math.min(distance,boat.path.length-distance,Math.abs(distance-boat.ferryStop));
      mat.uniforms.strength.value=(mode==='night'?.63:.88)*THREE.MathUtils.smoothstep(dockClearance,.15,2.4);
    }
  }

  private trainDistanceAt(train:Train,time:number,now:number) {
    if(this.focus!=='city'&&this.focus!==train.kind)return;
    if (train.kind === 'metro') {
      const trip = train.timetableKey && this.metroSlots.get(train.timetableKey)?.[train.slot];
      if (trip) return scheduledDistance(trip,now);
      if (this.focus !== 'metro' || this.metroStatus.active) return;
    }
    if (!train.simulated) return;
    return trainDistance(train.schedule,time+train.phase);
  }

  private trainCenter(train:Train,distance:number) {
    const buffer=Math.min(train.path.length*.5,Math.max(3.9,train.parts.at(-1)!.offset+1.22));
    return THREE.MathUtils.clamp(distance,buffer,train.path.length-buffer);
  }

  metroTerminalClear(line:string,time:number) {
    const now=this.metroPausedAt??Date.now(),lookahead=52_000;
    const approach=line==='metro-green'?101:56;
    this.refreshMetro(now);
    for(const train of this.trains){
      if(train.line!==line)continue;
      const trip=train.timetableKey&&this.metroSlots.get(train.timetableKey)?.[train.slot];
      if(trip){
        if(Math.min(scheduledDistance(trip,now),scheduledDistance(trip,now+lookahead))<approach)return false;
      }else{
        const distance=this.trainDistanceAt(train,time,now);
        if(distance!==undefined&&distance<approach)return false;
      }
    }
    if(!this.metroTimetable)return true;
    for(const offset of [lookahead/2,lookahead]){
      const time=now+offset;
      const future=getActiveMetro(this.metroTimetable,time);
      if([1,-1].some(direction=>future?.get(metroKey(line,direction))
        ?.some(trip=>scheduledDistance(trip,time)<approach)))return false;
    }
    return true;
  }

  shuffleTrain(kind:'metro'|'rail',time:number,inside:(x:number,z:number)=>boolean) {
    const now=this.metroPausedAt ?? Date.now();
    this.refreshMetro(now);
    const choices:{index:number;position:THREE.Vector3;name:string}[]=[];
    for(const [index,train] of this.trains.entries()){
      if(train.kind!==kind)continue;
      const scheduled=Boolean(train.timetableKey&&this.metroSlots.get(train.timetableKey)?.[train.slot]);
      if(kind==='metro'&&!scheduled)continue;
      const position=new THREE.Vector3();
      if(this.getTrainPosition(index,time,position,now)&&inside(position.x,position.z))
        choices.push({index,position,name:train.name});
    }
    return choices[Math.floor(Math.random()*choices.length)];
  }

  getTrainPosition(index:number,time:number,position:THREE.Vector3,now=this.metroPausedAt ?? Date.now()) {
    const train=this.trains[index];
    if(!train)return false;
    this.refreshMetro(now);
    const distance=this.trainDistanceAt(train,time,now);
    if(distance===undefined)return false;
    sample(train.path,this.trainCenter(train,distance),position,train.height+.34);
    position.y+=this.elevationAt(position.x,position.z)+metroTrackLift(train.line,position.x,position.z);
    return true;
  }

  private updateTrains(time: number, span: number) {
    const scale = THREE.MathUtils.clamp(span / 125,1,1.95);
    const networkFocus = this.focus !== 'city';
    const useOverview = span >= 220;
    const markerWidth = Math.max(1.08,span/(networkFocus ? 145 : 208));
    const markerLength = Math.max(2.72,span/(networkFocus ? 125 : 220));
    const markerHeight = Math.min(2.05,markerWidth);
    const markerLift = networkFocus ? 4 * THREE.MathUtils.smoothstep(span,500,1700) : 0;
    const marker = this.trainPose;
    const {center: position} = this.trainBounds;
    const now = this.metroPausedAt ?? Date.now();
    this.refreshMetro(now);
    for (const overview of this.trainOverviews) overview.count = 0;
    for (const train of this.trains) {
      const distance = this.trainDistanceAt(train,time,now);
      if (distance===undefined) {
        for (const part of train.parts) part.body.visible = false;
        continue;
      }
      const center = this.trainCenter(train,distance);
      if (useOverview) {
        for (const part of train.parts) part.body.visible = false;
        pose(train.path,center,train.direction,train.height + markerLift,marker,.23,3);
        const {x,z} = marker.position;
        marker.position.y += this.elevationAt(x,z) + metroTrackLift(train.line,x,z);
        this.trainBounds.center.copy(marker.position);
        this.trainBounds.radius = 1.4 * markerLength;
        if (this.frustum.intersectsSphere(this.trainBounds)) {
          marker.scale.set(markerWidth,markerHeight,markerLength);
          marker.updateMatrix();
          train.overview.mesh.setMatrixAt(train.overview.count++,marker.matrix);
        }
        continue;
      }
      // Shift the train away from the end buffer while retaining the middle car at each normal station.
      sample(train.path,center,position,train.height);
      position.y += this.elevationAt(position.x,position.z) + metroTrackLift(train.line,position.x,position.z);
      this.trainBounds.radius = train.parts.at(-1)!.offset + 2.2;
      if (!this.frustum.intersectsSphere(this.trainBounds)) {
        for (const part of train.parts) part.body.visible = false;
        continue;
      }
      for (const {body,offset} of train.parts) {
        pose(train.path,center - offset * train.direction,train.direction,train.height,body,0.23,1.3);
        body.position.y += this.elevationAt(body.position.x, body.position.z)
          + metroTrackLift(train.line,body.position.x,body.position.z);
        body.visible = true;
        body.scale.set(scale,scale,Math.min(scale,1.07));
      }
    }
    for (const {mesh,count} of this.trainOverviews) {
      mesh.count = count;
      if (count) mesh.instanceMatrix.needsUpdate = true;
    }
  }

}
