import { laneOffset, roadContinuation, directionOf, roadKey } from './hyderabad-flyovers.mjs';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { METRES_PER_MAP_UNIT, pointInPolygon, project, seededRandom } from './geo.mjs';
import { metroCar, metroPitch, metroPivot, metroDoorPitch, metroUnit } from './metro-car';
import { TrainLights, metroLightBounds, trainLightBounds } from './train-lights';
import type { MetroTimetable, Route as TransitRoute } from './transit-data';
import type { TransportFocus } from './transit-data';
import { pavementWidth, smoothRoad } from './road-layout.mjs';
import { createRoadTrafficGraph, roadDistance } from './road-traffic.mjs';
import { lakefrontTrip } from './lakefront-roads.mjs';
import type { metroGrade } from './metro-track-height';
import { neredmetRailBridgeLift } from './rk-puram';
import { gibraltarFerryBerth, lumbiniFerryBerth } from './lumbini-layout';
import { enableServiceFade, serviceMatrix } from './service-fade';
import { applySiteCoverage } from './site-detail-fade';
import { MetroLine, metroSetNumbers, metroRunKey, stationDepartures, metroTurnPlan,turnbackPosition,type ActiveMetroTrip, assignMetroSlots, easedRailProgress, getActiveMetro, getNextMetroDeparture, metroKey, scheduledDistance } from './metro-time';
import { applyIllustratedMaterial } from './illustrated-material';
import { StreetFlow, type StreetDriver } from './street-flow';
import { createBusGeometry, createCarGeometry } from './road-vehicle-art';
import type { PaintedAsset } from './painted-asset';
import type { VandeCar } from './painted-asset';
import type { ExpressRollingStock } from './secunderabad-rolling-stock';
import { railBoard } from './station-board';
import { describeExpress, expressRuns, refreshActiveExpress, type ExpressRun } from './express-time';
import { railContactHeight, railHeadLift } from './rail-electrification';
import { describeMetro, describeMmts, mmtsEndpoints } from './railway-details';
import { indexRailTracks, prepareTrainTrack, railResetGapMs, railServicePriority, RailTraffic, type RailMove } from './rail-traffic.mjs';
import { additionalTraffic, cornerLimit, junctionDemand, localVehicle, createRoadPace, observedLightVehicle, onReportedCorridor, roadDensityWeight, roadPaceAt, trafficClockRate } from './road-demand.mjs';

type Point = readonly number[];
type Road = { p: readonly Point[]; k?: string; n?: string; y?: number; profile?:string; oneway?: boolean | number | string; bridge?: boolean | number | string };
type Route = TransitRoute & {slots?:Partial<Record<1|-1,number>>};
type MotionLayer = 'traffic' | 'boats' | 'trains';
type MetroStatus = { available: boolean; active: number; nextDepartureAt?: number };
type MotionInput = { roadSignals?:import('./road-signals.mjs').SignalStops; roads: readonly Road[]; routes?: readonly Route[]; railTracks?:readonly Road[]; lake?: number[][]; metroTimetable?: MetroTimetable; signal?:AbortSignal; commuterInScene?:(x:number,z:number)=>boolean; railNames?:ReadonlyMap<string,string>;
  prepareArtwork?:(mesh:THREE.Object3D)=>Promise<void>|undefined;onArtworkReady?:()=>void };
type ElevationSampler = (x: number, z: number) => number;
type Path = { points: readonly Point[]; lengths: Float32Array; length: number; bounds: THREE.Box3 };
type RoadPath=Path&{roads:Road[];closed?:boolean};
type TimedRoadPath=RoadPath&ReturnType<typeof createRoadPace>;
type Travel = { path: TimedRoadPath; phase: number; rate: number; color: THREE.Color; variant:number;
  compact?:boolean; driver?:StreetDriver };
type DirectedRoad = { road:Road; reverse:boolean };
type RoadCell = { bounds: THREE.Box3; vehicles: Travel[] };
type RoadMeshes = { bodies: THREE.InstancedMesh; details: THREE.InstancedMesh };
type RoadFleet = RoadMeshes & { type:number; variant:number; coverage:THREE.InstancedBufferAttribute;
  cells:RoadCell[]; candidates?:Travel[]; overview:THREE.InstancedMesh; fine?:RoadMeshes; painted?:THREE.InstancedMesh; requestAt?:number;
  coverageValue:number; coverageCount:number };
type TrainPart = { body: THREE.Object3D; offset: number; express?: {batch:TrainOverview; length:number; reverse:boolean; front:boolean; lights:ReturnType<typeof trainLightBounds>} };
type TrainOverview = { mesh: THREE.InstancedMesh; count: number };
type ExpressStockBatch=TrainOverview&{length:number;lights:ReturnType<typeof trainLightBounds>};
// Reuse the endpoints of each visible coach, including the two ends of a
// formation. The overview marker uses the same projection and picking path.
class RailTargets {
  readonly segments:{a:THREE.Vector3;b:THREE.Vector3}[]=[];
  count=0;

  add(body:THREE.Object3D,length:number) {
    const {a,b}=this.segments[this.count++]??= {a:new THREE.Vector3(),b:new THREE.Vector3()};
    a.set(0,0,length*.5).applyQuaternion(body.quaternion);
    b.copy(body.position).sub(a);
    a.add(body.position);
    a.y+=.27;
    b.y+=.27;
  }
}

type Train = { fade?:{value:number;material:THREE.Material}; railHalfLength?:number; railWidth?:number; railPriority?:number; kind:'metro'|'rail'; name:string; path: Path; direction: 1 | -1; phase: number; schedule: Schedule; parts: TrainPart[]; height: number; line?:string; timetableKey?: string; slot: number; simulated: boolean; overview: TrainOverview; formation?:readonly ExpressRollingStock[]; express?: ExpressRun; railTargets?:RailTargets };
type RailRun = {trip:ActiveMetroTrip;key:string;endsAt:number;arrival?:{stop:number;time:number}};
type ScheduleLeg = { from: number; to: number; end: number; travel: number };
type Schedule = { legs: ScheduleLeg[]; duration: number };
type Boat = { path: Path; size: number; speed: number; offset: number; wake: THREE.Mesh; model: THREE.Group; ferryStop?:number; lights:THREE.Mesh };

// Shared with the visual track build. Heights refer to the bottom of rolling stock.
export const METRO_TRAIN_HEIGHT = 1.55;

function trainOutline(){
  const rim=new THREE.Shape();
  rim.moveTo(-.5,-.5).lineTo(-.5,.5).lineTo(.5,.5).lineTo(.5,-.5).closePath();
  const cutout=new THREE.Path();
  cutout.moveTo(-.45,-.484).lineTo(.45,-.484).lineTo(.45,.484).lineTo(-.45,.484).closePath();
  rim.holes.push(cutout);
  return rim;
}
export const RAIL_TRAIN_HEIGHT = railHeadLift;
export const RAIL_OVERVIEW_SPAN = 220;

const BIKE_PALETTE=['#922d35','#224a62','#42676f','#d1cabc','#273035','#995b36'];
// Half the rendered vehicle widths with a small buffer at a building edge.
const FLEET_CLEARANCE=[.118,.126,.155,.07,.07,.15];
const FLEET_HALF_LENGTH=[.23,.255,.57,.21,.21,.41];
const FLEET_HALF_WHEELBASE=[.1225,.165,.284,.145,.124,.26];
const BODY_PALETTE = ['#eff0eb', '#f6f5f1', '#cbd0d2', '#535d67', '#343b43', '#576d82', '#bac4ca', '#d5d8da', '#75413c'];
const ROAD_CLASSES = /^(motorway|trunk|primary|secondary|tertiary|residential|unclassified)(?:_link)?$/;
const UP = new THREE.Vector3(0, 1, 0);
const MODEL = new THREE.Object3D();
const VEHICLE_BOUNDS = new THREE.Sphere(MODEL.position);
const DARK_GLASS = '#355565';
const FLAT: ElevationSampler = () => 0;
const METRO_SLOTS: Record<string, number> = { 'metro-blue': 20, 'metro-red': 15, 'metro-green': 4 };
const MMTS_COACHES=12;
const MMTS_CAPACITY=4;
const MMTS_CAR_SCALE={width:.52,height:.66,length:.69};
const METRO_CAR_SCALE={width:.85,height:.85,length:.85};
const EXPRESS_CAR_SCALE=.81;
const coachSpacing=metroPitch;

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
  const d = THREE.MathUtils.clamp(distance,path.lengths[0],path.length);
  const i = segmentAt(path, d);
  const from = path.points[i - 1];
  const to = path.points[i];
  const t = (d - path.lengths[i - 1]) / (path.lengths[i] - path.lengths[i - 1]);
  return target.set(THREE.MathUtils.lerp(from[0], to[0], t), height, THREE.MathUtils.lerp(from[1], to[1], t));
}

function pose(path: Path, distance: number, forward: number, height: number, target: THREE.Object3D, lane = 0, lookAhead = 0.75, closed = false) {
  sample(path, distance, target.position, height);
  sample(path, closed?roadDistance(distance + lookAhead,path.length,true):distance + lookAhead, tangentEnd, height);
  sample(path, closed?roadDistance(distance - lookAhead,path.length,true):distance - lookAhead, tangentStart, height);
  tangentEnd.sub(tangentStart).normalize().multiplyScalar(forward);
  target.position.x += tangentEnd.z * lane;
  target.position.z -= tangentEnd.x * lane;
  target.quaternion.setFromAxisAngle(UP, Math.atan2(tangentEnd.x, tangentEnd.z));
}
const tangentStart = new THREE.Vector3();
const tangentEnd = new THREE.Vector3();
const axleFront=new THREE.Vector3(),axleRear=new THREE.Vector3();

// The drawing count bounds the contiguous instances written this frame.
function uploadActiveInstances(attribute:THREE.BufferAttribute,count:number) {
  if(!count)return;
  attribute.clearUpdateRanges();
  attribute.addUpdateRange(0,count*attribute.itemSize);
  attribute.needsUpdate=true;
}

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

function directedPath(trip:{edges:DirectedRoad[];closed:boolean},shapes:Map<Road,Point[]>):TimedRoadPath|undefined {
  const points:Point[]=[],sections:Road[]=[];
  for(const {road,reverse} of trip.edges){
    let shaped=shapes.get(road);
    if(!shaped){shaped=smoothRoad(road.p,pavementWidth(road));shapes.set(road,shaped);}
    const start=reverse?shaped.length-1:0,step=reverse?-1:1;
    if(!points.length)points.push(shaped[start]);
    for(let i=1;i<shaped.length;i++){
      const point=shaped[start+i*step];
      const [x,z]=points.at(-1)!;
      if(Math.hypot(point[0]-x,point[1]-z)<=.002)continue;
      points.push(point);
      sections.push(road);
    }
  }
  if(trip.closed&&points.length>2)points[points.length-1]=points[0];
  const path=makePath(points);
  return path&&path.points.length-1===sections.length
    ?{...path,...createRoadPace(path.lengths,sections),roads:sections,closed:trip.closed}:undefined;
}

function* buildRoadFleets(roads: readonly Road[]):Generator<void,RoadFleet[]> {
  const random = seededRandom(196216);
  const sampledAt=Date.now();
  const stations = new Map<string, {roads: Road[]; seen: Set<string>}>();
  const connections = new Map<string, Road[]>();
  const pathCache = new Map<DirectedRoad,TimedRoadPath|undefined>();
  const shapes = new Map<Road,Point[]>();
  const pathTraffic = new Map<TimedRoadPath,Travel[]>();
  const graph = yield* createRoadTrafficGraph(roads.filter(road=>ROAD_CLASSES.test(road.k||'')));
  const route=(road:Road,forward:boolean,via?:Road)=>{
    const entries:DirectedRoad[]|undefined=graph.entries.get(road);
    const edge=entries?.find(edge=>edge.reverse!==forward)??entries?.[0];
    if(!edge)return;
    if(!via&&pathCache.has(edge))return pathCache.get(edge);
    const trip=graph.trip(edge,via);
    const path=trip?.closed?directedPath(trip,shapes):undefined;
    if(!via)pathCache.set(edge,path);
    return path;
  };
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
  const fleets: Travel[][] = [[], [], [], [], [], []];
  const lake = project(78.474, 17.422);
  for (const cell of stations.values()) {
    yield;
    const eligible = cell.roads;
    if (!eligible.length) continue;
    const main = eligible.filter(road => /motorway|trunk|primary|secondary/.test(road.k || ''));
    const reported=main.filter(onReportedCorridor);
    const p = eligible[0].p[0];
    const byLake = Math.hypot(p[0] - lake[0], p[1] - lake[1]) < 300;
    const weights=new Map(eligible.map(road=>[road,roadDensityWeight(road,sampledAt)]));
    const busy=Math.max(...weights.values());
    const extra=Math.min(4,reported.length);
    // Add capacity where the graph has through roads and room for spaced vehicles.
    const budget=byLake?16:main.length>=3?12:10;
    const count=Math.min(eligible.length*3,Math.round(budget*busy)+extra);
    const weighted=(pool:Road[])=>{
      let total=0;
      const cumulative=pool.map(road=>total+=(weights.get(road)??0));
      return {pool,cumulative,total};
    };
    const localPool=weighted(eligible),mainPool=main.length?weighted(main):localPool,reportedPool=weighted(reported);
    let i=0;
    for (let attempt=0; i<count&&attempt<count*4; attempt++) {
      // Each probe may search hundreds of edges. Return to the scheduler between probes.
      if(attempt)yield;
      const {pool,cumulative,total}=attempt%3!==2&&i>=count-extra?reportedPool:i%3!==2?mainPool:localPool;
      const pick=random()*total;
      const road=pool[cumulative.findIndex(weight=>weight>=pick)];
      if(!road)continue;
      const fast = /motorway|trunk/.test(road.k || '');
      const forward=directionOf(road)!==0||fast||random()<.5;
      const path = route(road,forward)??route(road,!forward);
      if (!path) continue;
      let traffic=pathTraffic.get(path);
      if(!traffic)pathTraffic.set(path,traffic=[]);
      if(traffic.length>=Math.max(2,Math.floor(path.length/13)))continue;
      const sample=observedLightVehicle(road,random());
      const sampledType=sample==='two-wheel' ? (i%3===1?4:3) : sample==='rickshaw' ? 1 : 0;
      const type=sample?sampledType:localVehicle(road,i,fast);
      const palette=type===1?['#e7b034','#daa42c','#e6a72f']:type===5?['#b46e41']:type>=3?BIKE_PALETTE:BODY_PALETTE;
      const phase=random(),rate=[1,.91,.86,.98,.94,.79][type]*(.94+random()*.12);
      const colorIndex=Math.floor(random()*palette.length);
      const variant=type===0?phase<.13?3:colorIndex%3:0;
      const vehicle={path,phase,rate,variant,
        color:new THREE.Color(variant===3?'#eceae0':palette[colorIndex])};
      traffic.push(vehicle);
      fleets[type].push(vehicle);
      i++;
    }
  }
  // Feed both sides of the Sangeet and RTC junctions from long through streets.
  // Share the normal spacing pass and the existing instanced vehicle batches.
  const approaches:Point[]=[[429.03,-399],[336.63,-20.23]];
  for(const stop of approaches){
    const road=connections.get(roadKey(stop))?.find(r=>r.k==='primary'&&roadKey(r.p[0])===roadKey(stop)&&
      Math.hypot(r.p.at(-1)![0]-stop[0],r.p.at(-1)![1]-stop[1])>10);
    if(!road)continue;
    for(const forward of [true,false]){
      yield;
      const path=route(road,forward);
      if(!path||path.length<65)continue;
      const traffic=pathTraffic.get(path)??[];
      pathTraffic.set(path,traffic);
      const count=Math.min(18,Math.floor(path.length/13));
      for(let i=traffic.length;i<count;i++){
        const type=[0,3,1,0,4][i%5],palette=type===0?BODY_PALETTE:BIKE_PALETTE;
        const vehicle={path,phase:forward?.13:.41,rate:.91,variant:type===0?i%3:0,
          color:new THREE.Color(type===1?'#e7b034':palette[i%palette.length])};
        fleets[type].push(vehicle);
        traffic.push(vehicle);
      }
    }
  }
  // Fill the quieter arms of the major junctions. These are actual
  // incoming road endpoints, distinct from the pedestrian crossing centres.
  // Only these few searches can go past the usual short circuit budget.
  const junctionFeeds:[endpoint:Point,kind:string,capacity:number,deliveries?:boolean][]=[
    [[238.08,-425.28],'trunk',19], // Paradise
    [[-222.63,-349.64],'trunk',55],[[-219.61,-353.68],'secondary',48], // Ameerpet
    [[913.06,648.86],'tertiary',18],[[915.77,650.64],'primary',48],[[910.97,651.10],'primary',54], // LB Nagar
    [[-896.24,-515.71],'primary',32], // Cyber Towers
    [[-134.95,-246.06],'trunk',32],[[-133.04,-240.48],'trunk',20], // Punjagutta
    [[60.83,346.3],'tertiary',16,true], // Begum Bazaar deliveries
  ];
  const {volume,deliveryInterval}=junctionDemand(sampledAt);
  for(const [endpoint,kind,capacity,deliveries] of junctionFeeds){
    yield;
    const key=roadKey(endpoint);
    const road=connections.get(key)?.find(r=>!r.y&&roadKey(r.p.at(-1)!)===key&&r.k===kind);
    if(!road)continue;
    const first=graph.entries.get(road)?.find((edge:DirectedRoad)=>!edge.reverse);
    if(!first)continue;
    const trip=graph.trip(first,undefined,1450);
    const path=pathCache.get(first)??(trip?.closed?directedPath(trip,shapes):undefined);
    if(!path)continue;
    const traffic=pathTraffic.get(path)??[];
    pathTraffic.set(path,traffic);
    const target=Math.floor(Math.min(capacity,path.length/4.4)*volume);
    // Short wheelbase goods carriers can fit the wholesale market's feeder
    // lanes. Keep articulated and full-size trucks on the wider corridors.
    const market=deliveries&&path.roads.every(r=>pavementWidth(r)>=.54);
    for(let i=traffic.length;i<target;i++){
      const compact=!!market&&i%deliveryInterval===1;
      const type=compact?5:[3,0,1,0,4,0][i%6],palette=type===0?BODY_PALETTE:BIKE_PALETTE;
      const vehicle={path,compact,phase:random(),rate:market?.79:.95,variant:type===0?i%3:0,
        color:new THREE.Color(compact?'#bf7838':type===1?'#daa42c':palette[i%palette.length])};
      fleets[type].push(vehicle);
      traffic.push(vehicle);
    }
  }
  let filled=0;
  for(const [path,traffic] of pathTraffic){
    if(++filled%128===0)yield;
    const extra=additionalTraffic(path,traffic.length,sampledAt);
    for(let i=0;i<extra;i++){
      const type=[0,3,0,1,4][(i+filled)%5];
      const palette=type===0?BODY_PALETTE:BIKE_PALETTE;
      const vehicle={path,phase:0,rate:1,variant:type===0?filled%3:0,
        color:new THREE.Color(type===1?'#e7b034':palette[(i+filled)%palette.length])};
      fleets[type].push(vehicle);
      traffic.push(vehicle);
    }
    if(traffic.length<2)continue;
    const {phase}=traffic[0];
    const rate=traffic.reduce((pace,vehicle)=>Math.min(pace,vehicle.rate),1);
    for(const [index,vehicle] of traffic.entries()){
      vehicle.rate=rate;
      // Stagger the line of cars without letting the tail overlap the head.
      vehicle.phase=(phase+(index+.28*vehicle.phase)/traffic.length)%1;
    }
  }
  // Reassign existing fleet slots to the lakefront. The route wraps through
  // public junctions, so cars stay visible when they reach the next shore.
  const lakeTrip=lakefrontTrip(graph.entries);
  const lakePath=lakeTrip&&directedPath(lakeTrip,shapes);
  if(lakePath){
    const trafficMix=[[0,42],[1,8],[3,13],[4,9]] as const;
    const slots=trafficMix.reduce((sum,[type,count])=>sum+Math.min(fleets[type].length,count),0);
    const phases=Array.from({length:slots},(_,i)=>(i+.25+random()*.5)/slots);
    for(let i=phases.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [phases[i],phases[j]]=[phases[j],phases[i]];
    }
    for(const [type,count] of trafficMix){
      const vehicles=fleets[type],assigned=Math.min(vehicles.length,count);
      for(let i=0;i<assigned;i++){
        const index=Math.floor((i+.5)*vehicles.length/assigned);
        vehicles[index]={...vehicles[index],path:lakePath,phase:phases.pop()!,rate:.90};
      }
    }
  }
  for(const [i,profile] of ['saidabad-up','saidabad-down'].entries()){
    const exit=roads.find(item=>item.profile===profile);
    if(!exit)continue;
    const junction=roadKey(exit.p[0]);
    const approach=connections.get(junction)?.find(road=>
      road.k==='primary'&&road.p.length>1&&(road.y??0)===i&&directionOf(road)!==-1&&roadKey(road.p[road.p.length-1])===junction);
    const path=route(approach??exit,true,exit);
    if(path)fleets[0].push({path,phase:.23+i*.39,rate:.97,variant:i,
      color:new THREE.Color(i===0?'#a69684':'#777e86')});
  }
  const vehicles:RoadFleet[]=[];
  for(const [type,fleet] of fleets.entries()){
    const variants=type===0?4:type===2?2:1;
    for(let variant=0;variant<variants;variant++){
      const subset=fleet.filter(vehicle=>vehicle.variant===variant);
      if(!subset.length)continue;
      yield;
      vehicles.push(roadFleet(subset,type,variant));
    }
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

function rickshawParts() {
  const w=.31,h=.22,l=.50;
  const colored = [box(w, h, l, 0, h / 2 + 0.06, 0, '#ffffff')];
  const glassWidth = w * 0.84;
  const glassLength=.39,roofHeight=.35;
  const pieces = [
    box(glassWidth, 0.14, glassLength, 0, roofHeight - 0.038, -0.024, DARK_GLASS),
    box(glassWidth + 0.012, 0.036, glassLength + 0.02, 0, roofHeight + 0.034, -0.024, '#273331'),
    box(w + 0.05, 0.065, l * 0.69, 0, 0.067, 0, '#3d4746'),
  ];
  for (const side of [-1, 1]) {
    pieces.push(box(0.069, 0.061, 0.031, side * w * 0.29, 0.155, l / 2, '#fff0b3'));
    pieces.push(box(0.067, 0.052, 0.027, side * w * 0.29, 0.145, -l / 2, '#ef5d4a'));
  }
  const axles = [[-1,-0.30],[1,-0.30],[0,0.31]];
  const tyreRadius=.072;
  for (const [side,offset] of axles) {
    const wheel = new THREE.CylinderGeometry(tyreRadius,tyreRadius,0.056,6).rotateZ(Math.PI / 2);
    wheel.translate(side * w / 2,tyreRadius,l * offset);
    pieces.push({geometry:wheel,color:'#3e484c'});
  }
  return {colored,pieces};
}

export function roadVehicleGeometry(type:number,variant:number,detail:boolean) {
  if(type===0)return createCarGeometry(variant===3?2:variant,detail);
  if(type===2)return createBusGeometry(variant,detail);
  if(type===5){
    const colored=[box(.242,.197,.242,0,.211,.229,'#fff'),box(.245,.17,.48,0,.188,-.135,'#fff')];
    const trim=[box(.21,.070,.018,0,.249,.356,'#465d63'),box(.27,.056,.77,0,.084,0,'#434a47')];
    for(const x of [-.116,.116])for(const z of [-.246,.242])trim.push({geometry:new THREE.CylinderGeometry(.051,.051,.043,8)
      .rotateZ(Math.PI*.5).translate(x,.051,z),color:'#3d4340'});
    return {body:partsMesh(colored),trim:partsMesh(trim)};
  }
  const model=type>=3?bikeParts(type===4):rickshawParts();
  // Match the painted rickshaw footprint while its close mesh loads.
  if(type===1)for(const part of [...model.colored,...model.pieces])part.geometry.scale(.66,.71,.90);
  return {body:partsMesh(model.colored),trim:partsMesh(model.pieces)};
}

function roadFleet(vehicles: Travel[], type: number,variant:number): RoadFleet {
  const {body,trim}=roadVehicleGeometry(type,variant,false);
  const capacity = vehicles.length+(type===1?16:0);
  const bodies = new THREE.InstancedMesh(body, material(), capacity);
  const details = new THREE.InstancedMesh(trim, material(), capacity);
  // Prewarm the same vertex-colour shader used when traffic becomes visible.
  bodies.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(capacity*3),3)
    .setUsage(THREE.DynamicDrawUsage);
  bodies.name=['Cars','Auto-rickshaws','Buses','Motorbikes','Scooters','Trucks'][type];
  const coverage=new THREE.InstancedBufferAttribute(new Float32Array(capacity),1).setUsage(THREE.DynamicDrawUsage);
  // Frustum-check each route below before filling the compact instance array.
  for (const mesh of [bodies, details]) {
    mesh.geometry.setAttribute('vehicleCoverage',coverage);
    const surface=mesh.material;
    applyIllustratedMaterial(surface,.58,'model');
    const compile=surface.onBeforeCompile,key=surface.customProgramCacheKey();
    surface.onBeforeCompile=(shader,renderer)=>{
      compile.call(surface,shader,renderer);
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
    surface.customProgramCacheKey=()=>key+'|traffic-coverage';
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.count = 0;
  }
  // At district scale the wheels and trim are smaller than a screen pixel.
  // Keep the body dimensions and paint, and share the transform and colour buffers.
  body.computeBoundingBox();
  const size=body.boundingBox!.getSize(new THREE.Vector3());
  const center=body.boundingBox!.getCenter(new THREE.Vector3());
  const paint=new THREE.Color().fromBufferAttribute(body.getAttribute('color'),0);
  const overviewGeometry=partsMesh([
    box(size.x,size.y*.64,size.z,center.x,center.y-size.y*.18,center.z,'#'+paint.getHexString()),
    box(size.x*.78,size.y*.36,size.z*(type===2?.84:.50),center.x,center.y+size.y*.32,center.z,type===2?'#62767b':'#829499'),
  ]);
  overviewGeometry.setAttribute('vehicleCoverage',coverage);
  const overview=new THREE.InstancedMesh(overviewGeometry,bodies.material,capacity);
  overview.instanceMatrix=bodies.instanceMatrix;
  overview.instanceColor=bodies.instanceColor;
  overview.count=0;
  overview.frustumCulled=false;
  overview.name=bodies.name+' at district scale';
  const byArea = new Map<string, RoadCell>();
  for (const vehicle of vehicles) {
    const point = vehicle.path.points[0];
    const key = `${Math.floor(point[0]/150)},${Math.floor(point[1]/150)}`;
    let cell = byArea.get(key);
    if (!cell) byArea.set(key,cell={bounds:new THREE.Box3(),vehicles:[]});
    cell.bounds.union(vehicle.path.bounds);
    cell.vehicles.push(vehicle);
  }
  return { bodies, details, overview, coverage, type, variant, cells:[...byArea.values()], coverageValue:-1, coverageCount:0 };
}

function roadFineMeshes(fleet:RoadFleet) {
  const shape=roadVehicleGeometry(fleet.type,fleet.variant,true);
  const mesh=(geometry:THREE.BufferGeometry,source:THREE.InstancedMesh)=>{
    geometry.setAttribute('vehicleCoverage',fleet.coverage);
    const result=new THREE.InstancedMesh(geometry,source.material,source.instanceMatrix.count);
    result.frustumCulled=false;
    result.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    result.count=0;
    source.parent?.add(result);
    return result;
  };
  return {bodies:mesh(shape.body,fleet.bodies),details:mesh(shape.trim,fleet.details)};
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
  const cycle=2*schedule.duration;
  const elapsed=((time%cycle)+cycle)%cycle;
  const t=Math.min(elapsed,cycle-elapsed);
  if(t>=schedule.duration)return schedule.legs.at(-1)!.to;
  const index = schedule.legs.findIndex(leg => t < leg.end);
  const leg = schedule.legs[Math.max(0,index)];
  const localTime = t - (schedule.legs[index - 1]?.end || 0);
  const u = THREE.MathUtils.clamp(localTime / leg.travel,0,1);
  // Ease out of and into the platforms, with a steady central cruise between them.
  return THREE.MathUtils.lerp(leg.from,leg.to,easedRailProgress(u));
}

function pantograph(parts:ColoredPart[],z:number,y:number,headHeight:number) {
  const rise=headHeight-y;
  for(const side of [-1,1]){
    const bottom=new THREE.Vector3(side*.095,y,z-.23),top=new THREE.Vector3(side*.095,y+rise*.73,z-.052);
    const lower=new THREE.CylinderGeometry(.012,.012,bottom.distanceTo(top),6);
    const lowerCenter=bottom.clone().lerp(top,.5);
    parts.push({geometry:lower.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,
      top.clone().sub(bottom).normalize())).translate(lowerCenter.x,lowerCenter.y,lowerCenter.z),color:'#7f8583'});
    const head=new THREE.Vector3(side*.095,headHeight-.013,z+.094);
    const upper=new THREE.CylinderGeometry(.010,.010,top.distanceTo(head),6);
    const upperCenter=top.clone().lerp(head,.5);
    parts.push({geometry:upper.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,
      head.clone().sub(top).normalize())).translate(upperCenter.x,upperCenter.y,upperCenter.z),color:'#737d78'});
  }
  parts.push(box(.34,.015,.037,0,headHeight-.0075,z+.094,'#474f50'));
}

function raisePaintedCollector(geometry:THREE.BufferGeometry,kind:ExpressRollingStock) {
  const originalLocomotive=kind==='wap7'||kind==='wag9';
  if(!originalLocomotive&&kind!=='lhb-wap5'&&!kind.startsWith('lhb-amrit-wap')&&
    !kind.startsWith('vande-pantograph'))return;
  const roof=originalLocomotive?.443:.49;
  const head=geometry.boundingBox!.max.y;
  if(head<=roof)return;
  const scale=(railContactHeight/EXPRESS_CAR_SCALE-roof)/(head-roof);
  const positions=geometry.getAttribute('position');
  for(let i=0;i<positions.count;i++){
    const y=positions.getY(i);
    // The older WAP-7/WAG-9 model has one raised collector and one folded one.
    if(y>roof&&(!originalLocomotive||positions.getZ(i)>.35))
      positions.setY(i,roof+(y-roof)*scale);
  }
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
}

// Each bogie follows its own point on the offset rail. The rigid body sits
// on their chord and pitches with the grade, even at a turnout.
function poseMetro(path:Path,distance:number,forward:number,lane:number,body:THREE.Object3D,ground:(x:number,z:number)=>number){
  const half=metroPivot*METRO_CAR_SCALE.length*forward;
  const axle=(at:number,out:THREE.Vector3)=>{
    sample(path,at,out,0);
    sample(path,at+.45,tangentEnd,0);
    sample(path,at-.45,tangentStart,0);
    tangentEnd.sub(tangentStart).normalize().multiplyScalar(forward*lane);
    out.x+=tangentEnd.z;
    out.z-=tangentEnd.x;
    out.y=METRO_TRAIN_HEIGHT+ground(out.x,out.z);
  };
  axle(distance+half,axleFront);
  axle(distance-half,axleRear);
  body.position.addVectors(axleFront,axleRear).multiplyScalar(.5);
  axleFront.sub(axleRear);
  body.rotation.set(-Math.atan2(axleFront.y,Math.hypot(axleFront.x,axleFront.z)),Math.atan2(axleFront.x,axleFront.z),0,'YXZ');
}

function commuterParts(face:-1|0|1,motor=false,stock?:'memu'|'demu') {
  const palette=stock==='memu'?{livery:'#335790',body:'#dedfe2',cab:'#eeb939'}:
    stock==='demu'?{livery:'#255184',body:'#f0ecdc',cab:'#ba4138'}:
    {livery:'#416c9d',body:'#ede6d3',cab:'#e3b653'};
  const width=.55,length=2.24,{livery,body:cream,cab}=palette;
  const slate='#5a6567';
  const parts=[
    box(width,.367,length,0,.270,0,cream),
    box(width-.045,.082,length-.031,0,.454,0,'#a6aeb0'),
    box(width-.115,.095,length*.89,0,.071,0,'#4a5353'),
    box(width+.020,.152,length,0,.190,0,livery),
    ...(stock==='demu'?[box(width+.012,.164,length,0,.35,0,cab)]:[]),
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
      if(motor&&z<-.32){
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
  if(motor&&stock!=='demu'){
    const heightScale=stock==='memu'?EXPRESS_CAR_SCALE:MMTS_CAR_SCALE.height;
    pantograph(parts,-.07,.518,railContactHeight/heightScale);
  }
  if(face){
    const z=face*(length*.5+.015);
    parts.push(box(.514,.366,.050,0,.275,z,cab),
      box(.476,.067,.058,0,.126,z,stock?livery:'#4d6074'),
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

function expressOverviewStyle(service:ExpressRun['service']) {
  const {consist}=service;
  return consist==='vande-bharat'?service.livery:consist==='lhb'?service.coachLivery??consist:consist;
}

type TrackIndex=ReturnType<typeof indexRailTracks>;

function buildExpressTrains(tracks:TrackIndex):Train[] {
  type Style=ReturnType<typeof expressOverviewStyle>;
  const paths=new Map<ExpressRun['path'],{prepare:(direction:1|-1)=>Path;directions:Map<number,Path>}>();
  const overviews=new Map<Style,TrainOverview>();
  const capacity=new Map<Style,number>();
  for(const {service} of expressRuns){
    const style=expressOverviewStyle(service);
    capacity.set(style,(capacity.get(style)??0)+1);
  }
  const material=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const trains:Train[]=[];
  for(const run of expressRuns){
    let route=paths.get(run.path);
    if(!route){
      const centerline=makePath(run.path,RAIL_TRAIN_HEIGHT);
      if(!centerline)continue;
      route={prepare:prepareTrainTrack(centerline,tracks,run.service.corridor),directions:new Map()};
      paths.set(run.path,route);
    }
    let path=route.directions.get(run.direction);
    if(!path){
      path=route.prepare(run.direction);
      route.directions.set(run.direction,path);
    }
    const {number,name}=run.service;
    const style=expressOverviewStyle(run.service);
    let overview=overviews.get(style);
    if(!overview){
      const color={saffron:'#e56627','white-blue':'#eef1f7',icf:'#427db2',lhb:'#a24548',shatabdi:'#5193bd',humsafar:'#509998',amrit:'#dd7a41',memu:'#725587',demu:'#638866'}[style];
      const mesh=new THREE.InstancedMesh(trainOverview(color),material,capacity.get(style)!);
      mesh.name='Indian Railways express marker';
      mesh.count=0;
      mesh.frustumCulled=false;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      overview={mesh,count:0};
      overviews.set(style,overview);
    }
    const formation=expressFormation(run);
    // Longest painted coach and coupler are just under two map units at this scale.
    trains.push({kind:'rail',name:number+' '+name,path,direction:run.direction,phase:0,
      schedule:{legs:[],duration:0},parts:[],height:RAIL_TRAIN_HEIGHT,slot:0,simulated:false,overview,formation,express:run,
      // The painted models are at most .273 wide at running scale. The
      // procedural MEMU and DEMU shells use a wider envelope.
      railPriority:railServicePriority(run.service),railHalfLength:formation.length*.995+.2,railWidth:formation.some(car=>car.startsWith('memu-')||car.startsWith('demu-'))?.32:.30,
      railTargets:new RailTargets()});
  }
  return trains;
}

function expressFormation({service}:ExpressRun):readonly ExpressRollingStock[] {
  if(service.formation)return service.formation;
  const {coaches,consist}=service;
  if(consist==='vande-bharat')return Array.from({length:coaches},(_,i):ExpressRollingStock=>{
    const car:VandeCar=i===0||i===coaches-1?'vande-cab':i%4===2?'vande-pantograph':'vande-coach';
    return service.livery==='saffron'?`${car}-saffron`:car;
  });
  if(consist==='lhb'&&service.coachLivery==='shatabdi'){
    const cars:ExpressRollingStock[]=['lhb-vistadome','lhb-eog',
      ...Array.from({length:coaches-3},()=>'lhb-shatabdi' as const),'lhb-eog'];
    return [service.engine,...(service.number==='12025'?cars:cars.reverse())];
  }
  if(consist==='lhb'&&service.coachLivery==='humsafar'){
    const cars:ExpressRollingStock[]=['lhb-power',...Array<ExpressRollingStock>(10).fill('lhb-humsafar'),
      'lhb-pantry',...Array<ExpressRollingStock>(coaches-13).fill('lhb-sleeper'),'lhb-brake'];
    return [service.engine,...(service.number==='20915'?cars:cars.reverse())];
  }
  if(!('engine' in service))return [];
  return [service.engine,...Array.from({length:coaches},(_,i):ExpressRollingStock=>
    consist==='lhb'?'lhb':i<3||i>=coaches-3?'icf-general':'icf-sleeper')];
}

function buildTrains(routes: readonly Route[],tracks:TrackIndex): Train[] {
  const result: Train[] = [];
  if (!routes.length) return result;
  const overviewMaterial = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const metroGeometries=routes.some(route=>route.kind==='metro')?[metroCar(-1),metroCar(0),metroCar(1)]:[];
  const railGeometries=[commuterParts(-1),commuterParts(0),commuterParts(1),commuterParts(0,true)];
  const railWidth=Math.max(...railGeometries.map(geometry=>{
    geometry.computeBoundingBox();
    const {min,max}=geometry.boundingBox!;
    return (max.x-min.x)*MMTS_CAR_SCALE.width;
  }));
  for (const [routeIndex, route] of routes.entries()) {
    if(route.trackOnly)continue;
    const metro = route.kind === 'metro';
    const height = metro ? METRO_TRAIN_HEIGHT : RAIL_TRAIN_HEIGHT;
    const path = makePath(route.p,height);
    if (!path || path.length < 15) continue;
    const modelGeometries = metro ? metroGeometries : railGeometries;
    const mat = material();
    const metroDemoCount = route.id === 'metro-green' ? 1 : 2;
    const metroCapacity = Math.max(metroDemoCount, METRO_SLOTS[route.id ?? ''] ?? 0);
    const defaultCapacity = metro?metroCapacity:MMTS_CAPACITY;
    const {slots} = route;
    const overviewCapacity = slots?(slots[1]??0)+(slots[-1]??0):defaultCapacity*2;
    const overview = {
      mesh: new THREE.InstancedMesh(trainOverview(route.color),overviewMaterial,overviewCapacity),count:0,
    };
    overview.mesh.name = metro?'Metro train marker':'MMTS train marker';
    overview.mesh.count = 0;
    overview.mesh.frustumCulled = false;
    overview.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const prepareTrack=metro?undefined:prepareTrainTrack(path,tracks,route.id);
    for (const direction of [1,-1] as const) {
      const track=prepareTrack?.(direction)??path;
      const schedule = makeSchedule(path.length, route.stops, direction, metro);
      const carCount = metro ? 3 : MMTS_COACHES;
      const spacing=coachSpacing*(metro?METRO_CAR_SCALE.length:MMTS_CAR_SCALE.length);
      const serviceCount = metro ? metroDemoCount : Math.max(1, Math.min(4, Math.round(schedule.duration / 52)));
      const timetableKey = route.id ? metroKey(route.id, direction) : undefined;
      const capacity = slots?(slots[direction]??0):defaultCapacity;
      for (let i = 0; i < capacity; i++) {
        const parts: TrainPart[] = [];
        for (let c = 0; c < carCount; c++) {
          const stock=c===0?2:c===carCount-1?0:!metro&&c%3===2?3:1;
          const body = new THREE.Mesh(modelGeometries[stock],mat);
          body.name=metro?'Hyderabad Metro car':'South Central Railway MMTS EMU car';
          body.visible = false;
          parts.push({body,offset:(c-(carCount-1)/2)*spacing});
        }
        const phase = (i + (direction === 1 ? 0.2 : 0.58) + routeIndex * 0.14) * schedule.duration / serviceCount;
        result.push({kind:route.kind,name:route.name??(metro?'Hyderabad Metro':'MMTS'),path:track,direction,phase,schedule,parts,height,line:route.id,timetableKey,slot:i,simulated:!slots&&i<serviceCount,overview,railHalfLength:metro?undefined:carCount*spacing*.5+.2,
          railWidth:metro?undefined:railWidth,railTargets:new RailTargets()});
      }
    }
  }
  return result;
}

const parkedAutoColor=new THREE.Color('#e7b034');
export class CityMotion {
  readonly autoStands:{x:number;y:number;z:number;dx:number;dz:number}[]=[];
  readonly root = new THREE.Group();
  private readonly groups: Record<MotionLayer, THREE.Group> = {traffic:new THREE.Group(),boats:new THREE.Group(),trains:new THREE.Group()};
  private readonly enabled: Record<MotionLayer, boolean> = {traffic:true,boats:true,trains:true};
  private readonly streetFlow=new StreetFlow();
  private fleet:RoadFleet[]=[];
  private pendingRoads?:Generator<void,RoadFleet[]>;
  private readonly boats: Boat[];
  private readonly trains: Train[];
  private readonly railTracks:TrackIndex;
  private readonly railTraffic=new RailTraffic<Path>();
  private readonly trainLights=new TrainLights();
  private readonly railTrains:Train[]=[];
  private readonly retiring=new Map<Train,{until:number;key:string;position:{distance:number;path:Path}}>();
  private readonly railCenters=new Map<Train,number>();
  private readonly railPaths=new Map<Train,Path>();
  private readonly railRuns=new Map<Train,RailRun>();
  private railDispatchAt=NaN;
  private readonly trainOverviews = new Set<TrainOverview>();
  private readonly activeExpress=new Map<ExpressRun,ActiveMetroTrip>();
  private readonly expressStock=new Map<ExpressRollingStock,ExpressStockBatch>();
  private readonly expressCapacity=new Map<ExpressRollingStock,number>();
  private readonly loadingExpressStock=new Set<ExpressRollingStock>();
  private readonly retryExpressStockAt=new Map<ExpressRollingStock,number>();
  private readonly metroSlots = new Map<string,(ActiveMetroTrip | undefined)[]>();
  private readonly trainBounds = new THREE.Sphere();
  private readonly trainPose = new THREE.Object3D();
  private readonly railHighlight = new THREE.InstancedMesh(
    new THREE.ShapeGeometry(trainOutline()).rotateX(-Math.PI*.5),
    new THREE.MeshBasicMaterial({color:'#ffc35a',transparent:true,opacity:.74,depthWrite:false,toneMapped:false}),
    Math.max(...expressRuns.map(run=>run.service.coaches+2)),
  );
  private readonly highlightPose=new THREE.Object3D();
  private highlightedTrain?:number;
  private readonly frustum = new THREE.Frustum();
  private readonly projection = new THREE.Matrix4();
  private readonly roadView = new THREE.Matrix4();
  private roadViewFlat = true;
  private readonly elevatedBounds = new THREE.Box3();
  private elevationAt: ElevationSampler = FLAT;
  private metroElevation:ReturnType<typeof metroGrade>=()=>0;
  private waterAt: ElevationSampler = FLAT;
  private roadHeightAt:(x:number,z:number,road:Road)=>number=(x,z)=>this.elevationAt(x,z)+.12;
  private roadClearanceAt?:(x:number,z:number,y:number,range:number)=>number;
  private roadWidth=pavementWidth;
  private focus: Exclude<TransportFocus, 'aircraft'> = 'city';
  private metroTimetable?: MetroTimetable;
  private readonly metroLines=new Map<string,MetroLine>();
  private metroNumbers=new Map<ActiveMetroTrip['trip'],string>();
  private readonly metroTitles=new WeakMap<ActiveMetroTrip['trip'],string>();
  readonly metroSummary:string;
  private mmtsTimetable?: MetroTimetable;
  private metroPausedAt?: number;
  private turns:ReturnType<typeof metroTurnPlan>=new Map();
  private currentMetroSecond = -1;
  private metroStatus: MetroStatus = { available: false, active: 0 };
  private readonly signal?:AbortSignal;
  private readonly commuterInScene:(x:number,z:number)=>boolean;
  private readonly railNames:ReadonlyMap<string,string>;
  private readonly prepareArtwork?:MotionInput['prepareArtwork'];
  private readonly onArtworkReady?:MotionInput['onArtworkReady'];
  private boatsReady=true;
  private roadTick=0;
  private trafficMinute=-1;
  private roadRates=trafficClockRate(Date.now());
  private cityProgress=0;
  private highwayProgress=0;

  constructor({roads,roadSignals,routes = [],railTracks=[],lake,metroTimetable,signal,commuterInScene=()=>true,railNames=new Map(),prepareArtwork,onArtworkReady}: MotionInput) {
    this.signal=signal;
    this.streetFlow.signals=roadSignals;
    this.prepareArtwork=prepareArtwork;
    this.onArtworkReady=onArtworkReady;
    this.commuterInScene=commuterInScene;
    this.railNames=railNames;
    const stations=new Set<string>();
    for(const route of routes){
      if(route.kind!=='metro'||route.trackOnly)continue;
      this.metroLines.set(route.id,new MetroLine(route));
      for(const stop of route.stops)stations.add(stop.id);
    }
    this.metroSummary=this.metroLines.size+' lines · '+stations.size+' stations';
    this.root.name = 'Surface transport';
    for (const [name,group] of Object.entries(this.groups)) {
      group.name = name;
      this.root.add(group);
    }
    this.railHighlight.name='Selected train outline';
    this.railHighlight.count=0;
    this.railHighlight.frustumCulled=false;
    this.railHighlight.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.groups.trains.add(this.railHighlight,this.trainLights.group);
    this.pendingRoads=buildRoadFleets(roads);
    this.boats = buildBoats(lake);
    for (const {model,wake} of this.boats) this.groups.boats.add(model,wake);
    this.trains = [];
    this.railTracks=indexRailTracks(railTracks);
    const express=buildExpressTrains(this.railTracks);
    for(const {formation} of express)for(const kind of formation!){
      this.expressCapacity.set(kind,(this.expressCapacity.get(kind)??0)+1);
    }
    this.addTrains([...buildTrains(routes,this.railTracks),...express]);
    this.setMetroTimetable(metroTimetable);
  }

  private addTrains(trains: Train[]) {
    for (const train of trains) {
      this.trains.push(train);
      if(train.kind==='rail')this.railTrains.push(train);
      for (const part of train.parts) this.groups.trains.add(part.body);
      if (!this.trainOverviews.has(train.overview)) {
        enableServiceFade(train.overview.mesh);
        this.trainOverviews.add(train.overview);
        this.groups.trains.add(train.overview.mesh);
      }
      if (train.timetableKey) {
        let slots = this.metroSlots.get(train.timetableKey);
        if (!slots) this.metroSlots.set(train.timetableKey, slots = []);
        slots.push(undefined);
      }
    }
  }

  get trainModels(){return this.groups.trains;}
  get streetOccupancy(){
    return this.groups.traffic.visible?this.streetFlow.occupied:undefined;
  }

  get roadTrafficPending(){return this.pendingRoads!==undefined;}

  prepareRoadTraffic(span:number,budget=4,prepare?:(group:THREE.Group)=>Promise<unknown>|undefined,ready?:()=>void) {
    if(!this.pendingRoads||!this.enabled.traffic||this.focus!=='city'||span>=1150)return false;
    const deadline=performance.now()+budget;
    do{
      const next=this.pendingRoads.next();
      if(next.done){
        this.pendingRoads=undefined;
        const fleet=next.value;
        const group=new THREE.Group();
        for(const {bodies,details,overview} of fleet)group.add(bodies,details,overview);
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

  setElevationSampler(elevationAt: ElevationSampler, waterAt:ElevationSampler=elevationAt,metroElevation:ReturnType<typeof metroGrade>=(_,x,z)=>elevationAt(x,z)) {
    this.metroElevation=metroElevation;
    this.elevationAt = elevationAt;
    this.waterAt = waterAt;
  }

  setRoadSamplers(height:(x:number,z:number,road:Road)=>number,clearance:(x:number,z:number,y:number,range:number)=>number,width=pavementWidth) {
    this.roadHeightAt=height;
    this.roadClearanceAt=clearance;
    this.roadWidth=width;
  }

  setMetroTimetable(timetable?: MetroTimetable) {
    if(timetable)for(const [id,line] of this.metroLines){
      for(const direction of timetable.routes[id]??[])for(const trips of Object.values(direction.byService)){
        for(const trip of trips)trip.motionStops=trip.stops.map(([a,d,at])=>[a,d,line.platform(at).at]);
      }
    }
    this.metroTimetable = timetable;
    this.turns=timetable?metroTurnPlan(timetable):new Map();
    this.metroNumbers=timetable?metroSetNumbers(timetable,this.turns):new Map();
    for(const [key,slots] of this.metroSlots)if(key.startsWith('metro-'))slots.fill(undefined);
    this.currentMetroSecond = -1;
  }

  setMmtsTimetable(timetable: MetroTimetable) {
    const paths = timetable.paths?.filter(route=>route.kind==='rail'&&![1,-1].some(direction=>this.metroSlots.has(metroKey(route.id,direction)))) ?? [];
    this.addTrains(buildTrains(paths,this.railTracks));
    // At multi-platform terminals with spare berths, clear the line and wait
    // on the assigned platform, preserving the published arrival on cards.
    for(const directions of Object.values(timetable.routes))for(const {byService} of directions){
      for(const trip of Object.values(byService).flat()){
        if(trip.stops.length<2||trip.motionStops)continue;
        // Both an intermediate stop and the terminus can have padding on
        // the same run. Keep both changes on one private motion timetable.
        for(let i=1;i<trip.stops.length;i++){
          const station=trip.stations?.[i],terminal=i===trip.stops.length-1;
          const [arrive,depart,x]=trip.stops[i],[,leave,y]=trip.stops[i-1];
          // Chandanagar to Lingampalli includes up to half an hour of recovery
          // over just 1.9 km. Use the assigned platform for that time, even
          // for a local continuing on to Tellapur. Keep the published calls.
          const morning=(trip.start+arrive)%86400<9*3600;
          const westBank=station==='lingampalli'&&trip.stations?.[i-1]==='chandanagar';
          const spare=westBank||terminal&&station==='telapur'||(terminal
            ?station&&(['secunderabad-junction','hyderabad-deccan-nampally','falaknuma','medchal'].includes(station)
              ||morning&&station==='lingampalli')
            :morning&&station==='secunderabad-junction');
          if(!spare)continue;
          const reach=leave+Math.max(240,Math.ceil(Math.abs(x-y)*1.5));
          if(arrive-reach<(terminal?240:480))continue;
          trip.motionStops??=trip.stops.slice();
          trip.motionStops[i]=[reach,depart,x];
        }
      }
    }
    this.mmtsTimetable=timetable;
    this.railDispatchAt=NaN;
    this.currentMetroSecond=-1;
  }

  private async loadExpressModel(kind:ExpressRollingStock) {
    if(kind==='memu-cab'||kind==='memu-trailer'||kind==='demu-cab'||kind==='demu-trailer'){
      const family=kind.startsWith('memu')?'memu':'demu';
      const cab=kind.endsWith('-cab');
      const geometry=commuterParts(cab?1:0,cab,family);
      geometry.scale(.65,1,1);
      geometry.computeBoundingBox();
      const {min,max}=geometry.boundingBox!;
      const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98});
      applyIllustratedMaterial(material,.88,'model');
      return {geometry,material,length:max.z-min.z};
    }
    const {loadPassengerRollingStock}=await import('./secunderabad-rolling-stock');
    return loadPassengerRollingStock(kind);
  }

  private loadExpressStock(kind:ExpressRollingStock) {
    if(this.expressStock.has(kind)||this.loadingExpressStock.has(kind)||
      performance.now()<(this.retryExpressStockAt.get(kind)??0))return;
    this.loadingExpressStock.add(kind);
    void this.loadExpressModel(kind).then(async ({geometry,material,length})=>{
      const lights=trainLightBounds(geometry);
      raisePaintedCollector(geometry,kind);
      const mesh=new THREE.InstancedMesh(geometry,material,this.expressCapacity.get(kind)!);
      enableServiceFade(mesh);
      mesh.name=kind==='icf-general'||kind==='icf-sleeper'?'Indian Railways blue ICF coaches':`Indian Railways ${kind.toUpperCase()}`;
      mesh.count=0;
      mesh.frustumCulled=false;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      if(!this.signal?.aborted)await this.prepareArtwork?.(mesh);
      if(this.signal?.aborted){
        mesh.dispose();
        geometry.dispose();
        material.map?.dispose();
        material.dispose();
        return;
      }
      const batch={mesh,length:length*EXPRESS_CAR_SCALE,count:0,lights};
      this.expressStock.set(kind,batch);
      this.groups.trains.add(mesh);
      this.onArtworkReady?.();
    }).catch(error=>{
      if(!this.signal?.aborted)console.warn('Express train model unavailable',kind,error);
      this.retryExpressStockAt.set(kind,performance.now()+30_000);
    }).finally(()=>this.loadingExpressStock.delete(kind));
  }

  private prepareExpressTrain(train:Train) {
    if(train.parts.length)return;
    const formation=train.formation!;
    const missing=formation.filter(kind=>!this.expressStock.has(kind));
    if(missing.length){
      for(const kind of new Set(missing))this.loadExpressStock(kind);
      return;
    }
    const closeCoupled=train.express?.service.consist==='vande-bharat';
    const gap=(closeCoupled?.023:.048)*EXPRESS_CAR_SCALE;
    let offset=-(formation.reduce((sum,key)=>sum+this.expressStock.get(key)!.length,0)+gap*(formation.length-1))*.5;
    for(const [index,kind] of formation.entries()){
      const batch=this.expressStock.get(kind)!;
      const {length}=batch;
      const body=new THREE.Object3D();
      body.scale.setScalar(EXPRESS_CAR_SCALE);
      const reverse=index===formation.length-1&&(kind.endsWith('-cab')||kind==='vande-cab-saffron'||
        kind==='lhb-vistadome'||kind.startsWith('lhb-amrit-wap'));
      train.parts.push({body,offset:offset+length*.5,express:{batch,length,reverse,front:index===0,lights:batch.lights}});
      offset+=length+gap;
    }
  }

  getRailwayCounts(time:number,now=this.metroPausedAt??Date.now()) {
    this.refreshMetro(now);
    const meta=this.mmtsTimetable?.meta;
    const year=(meta?.updated??meta?.published)?.slice(0,4);
    const timetableLabel=year?`${year} timetable`:undefined;
    const running=(this.focus==='city'||this.focus==='rail')&&now>=this.railDispatchAt&&now-this.railDispatchAt<=railResetGapMs;
    let mmts=0,express=running?0:this.activeExpress.size;
    for(const train of this.railTrains){
      if(train.express){
        if(running&&this.railCenters.has(train))express++;
        continue;
      }
      const distance=running?this.railCenters.get(train):this.trainDistanceAt(train,time,now);
      if(distance===undefined)continue;
      const {x,z}=sample(this.railPaths.get(train)??train.path,distance,this.trainBounds.center,train.height);
      if(this.commuterInScene(x,z))mmts++;
    }
    return {express,mmts,timetableLabel};
  }

  stationBoard(id:string){
    const now=this.transportTime;
    const station=id==='nagalapalle-railway-station'?'nagalapalle':id.replace(/^rail-/,'');
    return railBoard(station,now,this.mmtsTimetable,this.railNames).map(call=>({
      at:call.at,label:call.number+' → '+call.destination,
      key:this.dispatchedTrain(call)>=0?call:undefined,
    }));
  }

  dispatchedTrain(call:ActiveMetroTrip){
    return this.trains.findIndex(train=>{
      const active=this.railRuns.get(train)?.trip;
      return active?.trip===call.trip&&active.epochSeconds===call.epochSeconds;
    });
  }

  metroDepartures(station:string) {
    const now=this.transportTime;
    if(!this.metroTimetable||!this.getMetroStatus(now).available)return;
    return stationDepartures(this.metroTimetable,this.metroLines,station,now);
  }

  metroTrainIndex(run:ActiveMetroTrip) {
    this.refreshMetro(this.transportTime);
    return this.trains.findIndex(train=>{
      if(train.kind!=='metro')return false;
      const active=this.scheduledTrip(train);
      return active?.trip===run.trip&&active.epochSeconds===run.epochSeconds;
    });
  }

  getRailDetails(index:number,now=this.metroPausedAt??Date.now()) {
    const train=this.trains[index];
    if(train?.kind==='metro'&&train.line){
      const active=this.scheduledTrip(train),line=this.metroLines.get(train.line);
      if(active&&line){
        const details=describeMetro(active,now,this.railNames,train.parts.length,line);
        if(details)details.setNumber=this.metroNumbers.get(active.trip);
        return details;
      }
      return;
    }
    if(train?.kind!=='rail')return;
    const active=this.railRuns.get(train);
    if(!active)return;
    const position=this.railTraffic.positions.get(active.key);
    if(!position)return;
    const speedKmh=Math.round(Math.abs(position.speed??0)*METRES_PER_MAP_UNIT*3600);
    const run=train.express;
    if(run)return describeExpress(run,active.trip,now,{distance:position.distance,speedKmh,direction:train.direction});
    return describeMmts(active.trip,now,this.railNames,train.parts.length,{distance:position.distance,speedKmh,
      direction:train.direction,stopDistance:distance=>this.trainCenter(train,distance)});
  }

  getRailTrainNumber(index:number) {
    const train=this.trains[index];
    if(train?.kind==='metro'&&train.line){
      const active=this.scheduledTrip(train);
      return active&&metroRunKey(train.line,active);
    }
    if(train?.kind==='rail')return train.express?.service.number??this.railRuns.get(train)?.trip.trip.id;
  }

  private readonly westExpress=expressRuns.find(run=>run.service.number==='18261');
  private morningLocal?:ActiveMetroTrip;

  private scheduledTrip(train:Train) {
    const active=train.timetableKey?this.metroSlots.get(train.timetableKey)?.[train.slot]:undefined;
    // 47150 normally starts two minutes before 18261. On their shared
    // operating day give the non-stop service the first westbound slot.
    if(active?.trip.id!=='47150'||!this.westExpress||!this.activeExpress.has(this.westExpress))return active;
    if(this.morningLocal?.epochSeconds!==active.epochSeconds){
      const trip=active.trip,motionStops=(trip.motionStops??trip.stops).slice();
      motionStops[0]=[0,185,trip.stops[0][2]];
      // Recover gradually at the following calls, without skipping James Street.
      for(let i=1;i<motionStops.length;i++){
        const [arrival,departure,x]=motionStops[i],[,prior,y]=motionStops[i-1];
        const reach=Math.max(arrival,prior+Math.ceil(Math.abs(x-y)*.72));
        if(reach===arrival)break;
        motionStops[i]=[reach,Math.max(departure,reach+25),x];
      }
      this.morningLocal={...active,trip:{...trip,motionStops}};
    }
    return this.morningLocal;
  }

  setHighlightedTrain(index?:number) {
    this.highlightedTrain=index;
    if(index===undefined)this.railHighlight.count=0;
  }

  visitRailTargets(visit:(index:number,number:string,name:string,targets:RailTargets,line?:string)=>void) {
    if(!this.root.visible||!this.groups.trains.visible)return;
    for(const [index,train] of this.trains.entries()){
      const {express,railTargets}=train;
      if(!railTargets?.count)continue;
      if(train.kind==='metro'){
        const active=this.scheduledTrip(train),line=train.line&&this.metroLines.get(train.line);
        if(!active||!line)continue;
        const number=this.metroNumbers.get(active.trip);
        if(!number)continue;
        let title=this.metroTitles.get(active.trip);
        if(!title){
          title=train.name+' '+number+' to '+this.railNames.get(line.station(active.trip.stops.at(-1)![2]));
          this.metroTitles.set(active.trip,title);
        }
        visit(index,number,title,railTargets,train.line);
      }else if(express)visit(index,express.service.number,train.name,railTargets);
      else{
        const active=this.railRuns.get(train)?.trip;
        if(!active?.trip.id)continue;
        const service=mmtsEndpoints(active,this.railNames);
        if(service)visit(index,active.trip.id,`MMTS ${active.trip.id} ${service.origin} to ${service.destination}`,railTargets);
      }
    }
  }

  private highlightRail(body:THREE.Object3D,width:number,length:number){
    const instance=this.highlightPose;
    instance.position.copy(body.position);
    instance.position.y+=.026;
    instance.quaternion.copy(body.quaternion);
    instance.scale.set(width,1,length);
    instance.updateMatrix();
    this.railHighlight.setMatrixAt(this.railHighlight.count++,instance.matrix);
  }

  setFocus(focus: Exclude<TransportFocus, 'aircraft'>) {
    this.focus = focus;
    this.railDispatchAt=NaN;
  }

  setReducedMotion(reduced: boolean) {
    this.metroPausedAt = reduced ? this.metroPausedAt ?? Date.now() : undefined;
  }

  // Read the actual dispatched centre, including a train running late. Ignore
  // through traffic and origin dwells. Only close, visible stations ask for this.
  arrivalDemand(station:string,passengers?:import('./passenger-activity').PassengerActivity,
    edges?:import('./passenger-activity').PlatformEdge[]){
    if(!this.groups.trains.visible)return 0;
    let demand=0;
    for(const [train,run] of this.railRuns){
      const distance=this.railCenters.get(train);
      if(distance===undefined)continue;
      const {trip}=run.trip,express=train.express;
      const calls=express&&(trip===express.temporaryTrip?express.service.temporaryStops!.stops:express.service.stops);
      for(let i=1;i<trip.stops.length;i++){
        if((calls?.[i][0]??trip.stations?.[i])!==station)continue;
        const offset=(distance-this.trainCenter(train,trip.stops[i][2]))*train.direction;
        if(offset< -38||offset>95)continue;
        const loading=offset<0?THREE.MathUtils.smoothstep(offset,-38,0):1-THREE.MathUtils.smoothstep(offset,0,95);
        // A rake held on a platform for timetable recovery should only
        // trigger one pickup wave, even during a long layover.
        if(offset>=-.5&&run.arrival?.stop!==i)run.arrival={stop:i,time:this.railDispatchAt};
        const age=run.arrival?.stop===i?(this.railDispatchAt-run.arrival.time)/1000:0;
        const targets=train.railTargets;
        if(passengers&&targets?.count&&edges?.length&&Math.abs(offset)<.002){
          const stop=trip.stops[i],duration=stop[1]-stop[0];
          // Use dispatch time, not nominal time, for a delayed arrival.
          const remaining=run.trip.epochSeconds+trip.start+stop[1]-this.railDispatchAt/1000;
          if(remaining>0&&duration>=3){
            const flow=i===trip.stops.length-1?'arrival':'both';
            const dwell=Math.min(duration,remaining+age);
            for(let j=express?1:0;j<targets.count;j++){
              const {a,b}=targets.segments[j];
              passengers.railCar(edges,a,b,age,dwell,flow);
            }
          }
        }
        demand+=loading*(express ? .88 : .64)*(1-THREE.MathUtils.smoothstep(age,65,210));
      }
    }
    return Math.min(1,demand);
  }

  // Use the current coach transform (including curves and lane crossovers)
  // and the same dwell clock as the vehicles. Never board a train just
  // because it is slow near a station or reversing beyond the platform.
  metroPassengers(people:import('./passenger-activity').PassengerActivity,
    stations:ReadonlyMap<string,{model?:THREE.Group;coverage:{value:number}}>,target:THREE.Vector3,range:number){
    if(!this.groups.trains.visible)return;
    const now=this.transportTime/1000;
    const door=metroDoorPitch*metroUnit*METRO_CAR_SCALE.length;
    for(const train of this.trains){
      if(train.kind!=='metro'||!train.line)continue;
      const cab=train.parts[0].body;
      if(!cab.visible||Math.abs(cab.position.x-target.x)>range||Math.abs(cab.position.z-target.z)>range)continue;
      const active=this.scheduledTrip(train),line=this.metroLines.get(train.line);
      if(!active||!line)continue;
      const trip=active.trip,seconds=now-active.epochSeconds-trip.start;
      const stops=trip.motionStops??trip.stops;
      for(let i=0;i<stops.length;i++){
        const [arrival,departure]=stops[i];
        if(seconds>departure)continue;
        if(seconds<arrival)break;
        const station=stations.get(line.station(trip.stops[i][2]));
        if(!station?.model?.visible||station.coverage.value<.9)break;
        for(const {body} of train.parts){
          const {x,y,z}=body.position;
          const dx=Math.sin(body.rotation.y),dz=Math.cos(body.rotation.y);
          for(const sign of [-1,1]){
            // The outer doors discharge first, then the inner doors board.
            people.exchange(x,y+.11,z,dx,dz,seconds-arrival,departure-arrival,sign*door*.5,sign*door*1.5,'metro');
          }
        }
        break;
      }
    }
  }

  get transportTime(){return this.metroPausedAt??Date.now();}

  getMetroStatus(now = this.metroPausedAt ?? Date.now()): MetroStatus {
    this.refreshMetro(now);
    return this.metroStatus;
  }

  private refreshMetro(now: number) {
    const second = Math.floor(now / 1000);
    if (second === this.currentMetroSecond) return;
    this.currentMetroSecond = second;
    refreshActiveExpress(this.activeExpress,now);
    const activeMetro = this.metroTimetable && getActiveMetro(this.metroTimetable,now,false,this.turns);
    const activeRail = this.mmtsTimetable && getActiveMetro(this.mmtsTimetable,now,true);
    if(activeRail&&now>=this.railDispatchAt&&now-this.railDispatchAt<=railResetGapMs){
      // Keep a delayed MMTS trip in its existing slot until dispatch clears it.
      for(const [train,run] of this.railRuns){
        if(train.timetableKey&&now>run.endsAt)activeRail.get(train.timetableKey)?.push(run.trip);
      }
    }
    const available = activeMetro !== undefined;
    let active = 0;
    for (const [key,slots] of this.metroSlots) {
      const metro=key.startsWith('metro-');
      const trips = (metro?activeMetro:activeRail)?.get(key) ?? [];
      assignMetroSlots(slots, trips);
      if(metro)active += trips.length;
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

  prepareBoatArtwork(prepare:(group:THREE.Group)=>Promise<void>|undefined,redraw:()=>void) {
    if(!this.boats.length)return;
    const pending=prepare(this.groups.boats);
    if(!pending)return;
    this.boatsReady=false;
    const finish=()=>{
      this.boatsReady=true;
      if(!this.signal?.aborted)redraw();
    };
    void pending.then(finish,finish);
  }

  setLayer(layer: MotionLayer, enabled: boolean) {
    this.enabled[layer] = enabled;
    this.groups[layer].visible = enabled;
  }

  update(time: number, span: number, camera: THREE.Camera, mode: 'day' | 'sunset' | 'night', roadTime=time, overviewTraffic=false) {
    const now=Date.now(),minute=Math.floor(now/60_000);
    if(minute!==this.trafficMinute){
      this.trafficMinute=minute;
      this.roadRates=trafficClockRate(now);
    }
    const elapsed=Math.max(0,roadTime-this.roadTick);
    this.roadTick=roadTime;
    // Keep both clocks advancing outside the viewport. A change of pace does not change position.
    this.cityProgress+=elapsed*this.roadRates.city;
    this.highwayProgress+=elapsed*this.roadRates.highway;
    const city = this.focus === 'city';
    this.groups.traffic.visible = city && this.enabled.traffic && span < 1150;
    this.groups.boats.visible = city && this.enabled.boats && this.boatsReady && span < 1350;
    this.groups.trains.visible = city ? this.enabled.trains && span < 1800 : this.focus!=='bus';
    if (!this.groups.traffic.visible && !this.groups.boats.visible && !this.groups.trains.visible) return;
    camera.updateMatrixWorld();
    this.projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.projection);
    if (this.groups.traffic.visible) this.updateRoads(span,mode,overviewTraffic,elapsed);
    if (this.groups.boats.visible) this.updateBoats(time,span,mode);
    if (this.groups.trains.visible) this.updateTrains(time,span,mode==='night');
  }

  private positionRoadVehicle(path:RoadPath,distance:number,direction:1|-1,target:THREE.Object3D) {
    const closed=path.closed??false;
    distance=roadDistance(distance,path.length,closed);
    const road=path.roads[segmentAt(path,distance)-1];
    // Interpolate across source joins so a change from divided to
    // two-way pavement never nudges a car sideways in a single frame.
    const prior=segmentAt(path,roadDistance(distance-.85,path.length,closed));
    const ahead=path.roads[segmentAt(path,roadDistance(distance+.85,path.length,closed))-1];
    const behind=path.roads[prior-1];
    let lane=laneOffset(road,this.roadWidth(road));
    if(ahead!==behind){
      const boundary=path.lengths[prior];
      const delta=closed&&distance-boundary<-path.length/2?distance+path.length-boundary:distance-boundary;
      const t=THREE.MathUtils.smoothstep(delta,-.85,.85);
      lane=THREE.MathUtils.lerp(laneOffset(behind,this.roadWidth(behind)),laneOffset(ahead,this.roadWidth(ahead)),t);
    }
    pose(path,distance,direction,0,target,lane,.38,closed);
    target.position.y=this.roadHeightAt(target.position.x,target.position.z,road);
    return lane;
  }

  private positionVisibleRoadVehicle(path:RoadPath,distance:number,overview:boolean) {
    const index=segmentAt(path,distance);
    const start=path.lengths[index-1],end=path.lengths[index];
    const from=path.points[index-1],to=path.points[index];
    const dx=to[0]-from[0],dz=to[1]-from[1];
    const progress=(distance-start)/(end-start);
    const centreX=from[0]+dx*progress,centreZ=from[1]+dz*progress;
    // Lane offsets are at most a quarter of a map unit. Reject centres
    // outside that envelope before sampling joints or precise road heights.
    const radius=VEHICLE_BOUNDS.radius+.38;
    this.elevatedBounds.min.set(centreX-radius,path.bounds.min.y-100,centreZ-radius);
    this.elevatedBounds.max.set(centreX+radius,path.bounds.max.y+150,centreZ+radius);
    if(!this.frustum.intersectsBox(this.elevatedBounds))return;
    // Keep the existing eased lane and heading through joins and tight bends.
    if(!overview||distance-start<=.85||end-distance<=.85)return this.positionRoadVehicle(path,distance,1,MODEL);
    const road=path.roads[index-1],length=Math.hypot(dx,dz);
    const lane=laneOffset(road,this.roadWidth(road));
    const x=centreX+dz/length*lane,z=centreZ-dx/length*lane;
    MODEL.position.set(x,this.roadHeightAt(x,z,road),z);
    MODEL.quaternion.setFromAxisAngle(UP,Math.atan2(dx,dz));
    return lane;
  }

  private loadPaintedFleet(fleet:RoadFleet,name:PaintedAsset) {
    fleet.requestAt=Infinity;
    void import('./painted-asset').then(async ({loadPaintedAsset,disposePaintedAsset})=>{
      const {geometry,material}=await loadPaintedAsset(name);
      // Routes and the other fleet meshes use +Z as forward. The truck's hood
      // is at -Z in the source mesh, so fix its geometry once at the LOD boundary.
      if(name==='truck'){
        geometry.rotateY(Math.PI);
        geometry.computeBoundingBox();
      }
      const mesh=new THREE.InstancedMesh(geometry,material,fleet.bodies.instanceMatrix.count);
      mesh.name=`Painted ${name} fleet`;
      mesh.frustumCulled=false;
      mesh.count=0;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      if(!this.signal?.aborted&&fleet.bodies.parent)await this.prepareArtwork?.(mesh);
      const parent=fleet.bodies.parent;
      if(!parent||this.signal?.aborted){
        mesh.dispose();
        disposePaintedAsset(mesh);
        return;
      }
      parent.add(mesh);
      fleet.painted=mesh;
      this.onArtworkReady?.();
    }).catch(()=>{fleet.requestAt=performance.now()+15_000;});
  }

  private tiltRoadVehicle(path:RoadPath,distance:number,lane:number,type:number,scale:number) {
    const {x,z}=MODEL.position,closed=path.closed??false;
    const look=FLEET_HALF_WHEELBASE[type]*scale;
    const back=roadDistance(distance-look,path.length,closed),front=roadDistance(distance+look,path.length,closed);
    sample(path,back,axleRear,0);sample(path,front,axleFront,0);
    const normalX=tangentEnd.z*lane,normalZ=-tangentEnd.x*lane;
    const rearHeight=this.roadHeightAt(axleRear.x+normalX,axleRear.z+normalZ,path.roads[segmentAt(path,back)-1]);
    const frontHeight=this.roadHeightAt(axleFront.x+normalX,axleFront.z+normalZ,path.roads[segmentAt(path,front)-1]);
    MODEL.position.y=Math.max(MODEL.position.y,(frontHeight+rearHeight)*.5)+.012;
    const pitch=Math.atan2(frontHeight-rearHeight,Math.max(.1,axleRear.distanceTo(axleFront)));
    MODEL.rotateX(-THREE.MathUtils.clamp(pitch,-.32,.32));
    const road=path.roads[segmentAt(path,distance)-1],halfWidth=Math.min(.14,this.roadWidth(road)*.23);
    const u=tangentEnd.z*halfWidth,v=-tangentEnd.x*halfWidth;
    const roll=Math.atan2(this.roadHeightAt(x+u,z+v,road)-this.roadHeightAt(x-u,z-v,road),halfWidth*2);
    MODEL.rotateZ(THREE.MathUtils.clamp(roll,-.19,.19));
    if(type===3||type===4){
      const bend=(axleFront.x+axleRear.x-2*(x-normalX))*tangentEnd.z
        -(axleFront.z+axleRear.z-2*(z-normalZ))*tangentEnd.x;
      MODEL.rotateZ(THREE.MathUtils.clamp(bend*.5,-.14,.14));
    }
  }

  private updateRoads(span: number, mode: string, overviewTraffic:boolean,elapsed=0) {
    const now=performance.now();
    const scale = THREE.MathUtils.clamp(span / 135,.84,1.65);
    const coverage=1-THREE.MathUtils.smoothstep(span,920,1150);
    const close=span<180;
    // Route bounds are static. Only rebuild the visible route list on a
    // camera or terrain change. Individual vehicles still move and undergo
    // visibility, collision and signal checks every frame.
    const flat=this.elevationAt===FLAT&&this.waterAt===FLAT;
    const changed=flat!==this.roadViewFlat||!this.roadView.equals(this.projection);
    if(changed){
      this.roadView.copy(this.projection);
      this.roadViewFlat=flat;
    }
    this.streetFlow.begin();
    if(span<48)for(const {x,y,z,dx,dz} of this.autoStands){
      this.streetFlow.occupied.add(x,y,z,dx,dz,FLEET_HALF_LENGTH[1]*scale,FLEET_CLEARANCE[1]*scale);
    }
    // At district zoom the axles are subpixel. Keep road elevation and corner
    // easing, but skip the extra height samples for each vehicle's pitch and roll.
    const simplifiedPose=!close&&(overviewTraffic||span>=520);
    for (const fleet of this.fleet) {
      const fleetIndex=fleet.type;
      const halfLength=FLEET_HALF_LENGTH[fleetIndex];
      VEHICLE_BOUNDS.radius=halfLength*scale*1.52;
      const painted=span<48?fleet.painted:undefined;
      const meshes=span<56?(fleet.fine??fleet):fleet;
      let count = 0;
      const capacity = fleet.bodies.instanceMatrix.count;
      if(changed||!fleet.candidates){
        const candidates=fleet.candidates??=[];
        candidates.length=0;
        for(const {bounds,vehicles} of fleet.cells){
          if(!this.intersectsTerrain(bounds))continue;
          for(const vehicle of vehicles)if(this.intersectsTerrain(vehicle.path.bounds))candidates.push(vehicle);
        }
      }
      if(coverage>=.018)for(const vehicle of fleet.candidates){
        const {path}=vehicle;
        const end=path.pacing.at(-1)!;
        const clock=THREE.MathUtils.lerp(this.cityProgress,this.highwayProgress,path.highwayShare);
        const driver=vehicle.driver;
        const moved=close&&driver?this.streetFlow.advance(driver,elapsed*vehicle.rate*
          THREE.MathUtils.lerp(this.roadRates.city,this.roadRates.highway,path.highwayShare),elapsed):0;
        let paced=roadDistance(clock*vehicle.rate+end*vehicle.phase-(driver?.delay??0),end,true);
        let distance=roadPaceAt(paced,path.pacing,path.lengths);
        let lane=this.positionVisibleRoadVehicle(path,distance,simplifiedPose);
        if(lane===undefined||!this.frustum.intersectsSphere(VEHICLE_BOUNDS))continue;
        const size=vehicle.compact?Math.min(.72,scale*.79):scale;
        if(close){
          const clearance=FLEET_CLEARANCE[fleetIndex]*size;
          const d:StreetDriver=vehicle.driver??={speed:1,shift:0,delay:0};
          const segment=segmentAt(path,distance);
          d.limit=cornerLimit(path,segment,distance);
          let road=path.roads[segment-1];
          const length=halfLength*size;
          if(!this.streetFlow.place(d,MODEL.position.x,MODEL.position.y,MODEL.position.z,tangentEnd.x,tangentEnd.z,
            length,clearance,lane,this.roadWidth(road),elapsed,this.roadClearanceAt)){
            // A crossing or tight bend can block a turn after braking.
            // Keep the last safe pose until a full step fits again.
            if(!d.slot)continue;
            d.delay+=moved;
            d.speed=0;
            paced=roadDistance(paced-moved,end,true);
            distance=roadPaceAt(paced,path.pacing,path.lengths);
            lane=this.positionRoadVehicle(path,distance,1,MODEL);
            road=path.roads[segmentAt(path,distance)-1];
            if(!this.streetFlow.place(d,MODEL.position.x,MODEL.position.y,MODEL.position.z,tangentEnd.x,tangentEnd.z,
              length,clearance,lane,this.roadWidth(road),elapsed,this.roadClearanceAt))continue;
          }
          if(d.shift){
            MODEL.position.x+=tangentEnd.z*d.shift;
            MODEL.position.z-=tangentEnd.x*d.shift;
            MODEL.position.y=this.roadHeightAt(MODEL.position.x,MODEL.position.z,road);
            lane+=d.shift;
          }
        }
        if(!simplifiedPose)this.tiltRoadVehicle(path,distance,lane,fleetIndex,size);
        MODEL.scale.setScalar(size);
        MODEL.updateMatrix();
        if(painted)painted.setMatrixAt(count,MODEL.matrix);
        else{
          meshes.bodies.setMatrixAt(count,MODEL.matrix);
          if(!overviewTraffic)meshes.details.setMatrixAt(count,MODEL.matrix);
          meshes.bodies.setColorAt(count,vehicle.color);
        }
        count++;
        if (count >= capacity) break;
      }
      // Waiting autos share the moving fleet's artwork and draw call.
      if(fleetIndex===1&&span<48){
        for(const {x,y,z,dx,dz} of this.autoStands){
          if(count>=capacity)break;
          MODEL.position.set(x,y,z);
          MODEL.rotation.set(0,Math.atan2(dx,dz),0);
          MODEL.scale.setScalar(scale);
          MODEL.updateMatrix();
          if(painted)painted.setMatrixAt(count,MODEL.matrix);
          else{
            meshes.bodies.setMatrixAt(count,MODEL.matrix);
            meshes.details.setMatrixAt(count,MODEL.matrix);
            meshes.bodies.setColorAt(count,parkedAutoColor);
          }
          count++;
        }
      }
      if(count&&span<54&&now>=(fleet.requestAt??0)){
        const name=fleetIndex===1?'rickshaw':fleetIndex===2?(fleet.variant===0?'bus':'bus-express')
          :fleetIndex===5?'truck':fleetIndex===0&&fleet.variant===3?'cab':undefined;
        if(name)this.loadPaintedFleet(fleet,name);
      }
      if (fleetIndex === 2 && span > 800) {
        // The few larger buses remain identifiable after most streets disappear.
        (fleet.details.material as THREE.MeshLambertMaterial).emissiveIntensity = mode === 'night' ? 0.55 : 0.13;
      }
      if(fleet.painted)fleet.painted.count=painted?count:0;
      if(painted)uploadActiveInstances(painted.instanceMatrix,count);
      fleet.overview.count=overviewTraffic?count:0;
      fleet.bodies.count=fleet.details.count=!overviewTraffic&&!painted&&meshes===fleet?count:0;
      if(fleet.fine)fleet.fine.bodies.count=fleet.fine.details.count=!painted&&meshes===fleet.fine?count:0;
      if(!painted){
        uploadActiveInstances(meshes.bodies.instanceMatrix,count);
        if(!overviewTraffic)uploadActiveInstances(meshes.details.instanceMatrix,count);
        if(meshes.bodies.instanceColor)uploadActiveInstances(meshes.bodies.instanceColor,count);
        if(count&&(coverage!==fleet.coverageValue||count>fleet.coverageCount)){
          const from=coverage===fleet.coverageValue?fleet.coverageCount:0;
          fleet.coverage.array.fill(coverage,from,count);
          uploadActiveInstances(fleet.coverage,count);
          fleet.coverageValue=coverage;
          fleet.coverageCount=count;
        }
      }
      if(count&&span<62&&!fleet.fine&&(fleetIndex===0||fleetIndex===2))fleet.fine=roadFineMeshes(fleet);
    }
  }

  private updateBoats(time: number, span: number, mode: string) {
    const distantScale = 1 + 0.5 * THREE.MathUtils.smoothstep(span, 115, 480);
    for (const [index,boat] of this.boats.entries()) {
      const visible = this.intersectsTerrain(boat.path.bounds);
      boat.model.visible = boat.wake.visible = visible;
      if (!visible) continue;
      const distance=boatDistance(boat,time);
      pose(boat.path,distance,1,0.018 + Math.sin(1.8 * time + index) * 0.012,boat.model,0,1.15,true);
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
    if(train.express){
      const trip=this.activeExpress.get(train.express);
      if(trip)return scheduledDistance(trip,now);
      return;
    }
    const trip = this.scheduledTrip(train);
    if(trip){
      const turn=this.turns.get(trip.trip)?.inbound;
      const seconds=now/1000-trip.epochSeconds;
      if(turn?.cross==='tail'&&seconds>=turn.arrival)return turnbackPosition(turn,seconds,(trip.trip.motionStops??trip.trip.stops).at(-1)![2]);
      return scheduledDistance(trip,now);
    }
    if(train.kind==='rail'&&this.mmtsTimetable)return;
    if (train.kind === 'metro') {
      if (this.focus !== 'metro' || this.metroStatus.available) return;
    }
    if (!train.simulated) return;
    return trainDistance(train.schedule,time+train.phase);
  }

  // Use the last dispatched pose just as the street layer uses the previous
  // vehicle grid. Refresh once before a jump, never dispatch twice per frame.
  updateCrossings(crossings:import('./level-crossings').LevelCrossings,time:number){
    this.streetFlow.hold=crossings.blocks;
    if(this.focus!=='rail'&&(this.focus!=='city'||!this.enabled.trains))return;
    const now=this.transportTime;
    if(!Number.isFinite(this.railDispatchAt)||Math.abs(this.railDispatchAt-now)>1000){
      this.refreshMetro(now);
      this.dispatchRail(time,now);
    }
    for(const [train,center] of this.railCenters){
      const run=this.railRuns.get(train);
      const speed=run?Math.abs(this.railTraffic.positions.get(run.key)?.speed??0):.001;
      const path=this.railPaths.get(train)??train.path;
      // World units per millisecond. Leave time for the slowest road
      // vehicle to exit and for both arms to swing down.
      crossings.train(path,center,train.direction,train.railHalfLength!,Math.max(4,speed*12500),now);
    }
  }

  private dispatchRail(time:number,now:number) {
    if(now===this.railDispatchAt)return;
    if(now<this.railDispatchAt||now-this.railDispatchAt>railResetGapMs){
      this.railRuns.clear();this.retiring.clear();
    }
    this.railDispatchAt=now;
    const moves: (RailMove<Path>&{train:Train;run?:RailRun})[]=[];
    for(const [index,train] of this.railTrains.entries()){
      if(this.focus!=='city'&&this.focus!=='rail')break;
      const previous=this.railRuns.get(train);
      const trip=previous?.trip??(train.express?this.activeExpress.get(train.express):this.scheduledTrip(train));
      const distance=trip?scheduledDistance(trip,now):this.trainDistanceAt(train,time,now);
      if(distance===undefined)continue;
      const run:RailRun|undefined=previous??(trip&&{trip,key:`${index}:${trip.epochSeconds}:${trip.trip.id??trip.trip.start}`,
        endsAt:(trip.epochSeconds+trip.trip.start+trip.trip.stops.at(-1)![train.express?1:0])*1000});
      const destination=trip&&this.trainCenter(train,trip.trip.stops.at(-1)![2]);
      if(run&&now>run.endsAt&&destination!==undefined){
        // Only a formation already on the network can run beyond its timetable.
        const position=this.railTraffic.positions.get(run.key);
        if(!position)continue;
        if((destination-position.distance)*train.direction<=.002){
          // Release the dispatch slot on time. Reuse this exact berth only
          // for the fade, with no pin, route reservation or extra consist.
          this.retiring.set(train,{until:now+3500,key:run.key,position});
          continue;
        }
      }
      const key=run?.key??`${index}:${Math.floor((time+train.phase)/(train.schedule.duration||1))}:demo`;
      moves.push({train,run,key,path:train.path,direction:train.direction,
        desired:this.trainCenter(train,distance),halfLength:train.railHalfLength!,width:train.railWidth!,
        forecast:trip&&(at=>this.trainCenter(train,scheduledDistance(trip,at))),
        stops:trip?.trip.stops,priority:train.railPriority,recoveryStation:trip?.trip.recoveryStation,
        endsAt:run&&now<=run.endsAt?run.endsAt:undefined,
        origin:trip&&this.trainCenter(train,trip.trip.stops[0][2]),
        destination});
    }
    const positions=this.railTraffic.update(moves,now);
    for(const [train,fade] of this.retiring){
      if(now>=fade.until||this.railTraffic.blocked(fade.key,fade.position))this.retiring.delete(train);
    }
    this.railCenters.clear();
    this.railPaths.clear();
    this.railRuns.clear();
    for(const {key,train,run} of moves){
      const position=positions.get(key);
      if(position){
        this.retiring.delete(train);
        this.railCenters.set(train,position.distance);
        this.railPaths.set(train,position.path);
        if(run)this.railRuns.set(train,run);
      }
    }
  }

  private trainCenter(train:Train,distance:number) {
    if(train.express)return THREE.MathUtils.clamp(distance,0,train.path.length);
    const {length}=train.kind==='rail'?MMTS_CAR_SCALE:METRO_CAR_SCALE;
    const endClearance=train.parts.at(-1)!.offset+coachSpacing*length*.5+.14;
    const buffer=Math.min(train.path.length*.5,Math.max(3.9,endClearance));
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

  shuffleTrain(kind:Train['kind'],time:number,inside:(x:number,z:number)=>boolean) {
    const now=this.transportTime;
    this.refreshMetro(now);
    const position=new THREE.Vector3();
    // Sample without replacement. Routes grouped together in the timetable
    // must not give the first service after a long inactive stretch extra weight.
    const candidates:number[]=[];
    for(let i=0;i<this.trains.length;i++)if(this.trains[i].kind===kind)candidates.push(i);
    while(candidates.length){
      const slot=Math.floor(Math.random()*candidates.length);
      const index=candidates[slot];
      candidates[slot]=candidates[candidates.length-1];
      candidates.pop();
      if(this.getTrainPosition(index,time,position,now)&&inside(position.x,position.z)
        &&this.getRailDetails(index,now))return index;
    }
  }

  private trainElevationAt(train:Pick<Train,'kind'|'line'>,x:number,z:number) {
    return train.kind==='rail'?this.elevationAt(x,z)+neredmetRailBridgeLift(x,z):this.metroElevation(train.line,x,z);
  }

  getTrainPosition(index:number,time:number,position:THREE.Vector3,now=this.metroPausedAt ?? Date.now()) {
    const train=this.trains[index];
    if(!train)return false;
    this.refreshMetro(now);
    if(train.kind==='rail')this.dispatchRail(time,now);
    const distance=train.kind==='rail'?this.railCenters.get(train):this.trainDistanceAt(train,time,now);
    if(distance===undefined)return false;
    const lift=train.express?.28:train.kind==='rail'?.20:.25;
    sample(this.railPaths.get(train)??train.path,this.trainCenter(train,distance),position,train.height+lift);
    if(train.kind==='rail'&&!train.express&&!this.commuterInScene(position.x,position.z))return false;
    position.y+=this.trainElevationAt(train,position.x,position.z);
    return true;
  }

  private updateTrains(time: number, span: number, night=false) {
    this.trainLights.begin(night&&span<RAIL_OVERVIEW_SPAN);
    const scale = THREE.MathUtils.clamp(span / 150,1,1.23);
    const networkFocus = this.focus !== 'city';
    const useOverview = span >= RAIL_OVERVIEW_SPAN;
    const markerWidth = Math.max(.90,span/(networkFocus ? 174 : 242));
    const markerLength = Math.max(2.26,span/(networkFocus ? 151 : 248));
    const markerHeight = Math.min(1.72,markerWidth);
    const markerLift = networkFocus ? 4 * THREE.MathUtils.smoothstep(span,500,1700) : 0;
    const marker = this.trainPose;
    const {center: position} = this.trainBounds;
    const now = this.metroPausedAt ?? Date.now();
    this.refreshMetro(now);
    this.dispatchRail(time,now);
    for (const overview of this.trainOverviews) overview.count = 0;
    for (const batch of this.expressStock.values()) batch.count=0;
    this.railHighlight.count=0;
    for (const [index,train] of this.trains.entries()) {
      const commuter=train.kind==='rail'&&!train.express;
      const fade=train.kind==='rail'&&this.focus!=='metro'?this.retiring.get(train):undefined;
      const highlighted=!fade&&index===this.highlightedTrain;
      if(train.railTargets)train.railTargets.count=0;
      const target=fade?undefined:train.railTargets;
      const distance = train.kind==='rail'?this.railCenters.get(train)??fade?.position.distance:this.trainDistanceAt(train,time,now);
      if (distance===undefined) {
        for (const part of train.parts) part.body.visible = false;
        continue;
      }
      const center = this.trainCenter(train,distance);
      const retireAt=fade?.until;
      let coverage=retireAt?THREE.MathUtils.smoothstep(retireAt-now,0,3500):1;
      let lane=0;
      if(train.kind==='metro'){
        lane=.23;
        const active=this.scheduledTrip(train);
        if(active){
          const trip=active.trip,turn=this.turns.get(trip);
          const seconds=now/1000-active.epochSeconds;
          const stops=trip.motionStops??trip.stops;
          const end=stops.at(-1)!;
          const toEnd=Math.abs(center-this.trainCenter(train,end[2]));
          const fromStart=Math.abs(center-this.trainCenter(train,stops[0][2]));
          if(turn?.inbound?.cross==='in')lane*=2*THREE.MathUtils.smoothstep(toEnd,0,14)-1;
          if(turn?.outbound?.cross==='out')lane*=2*THREE.MathUtils.smoothstep(fromStart,0,14)-1;
          if(turn?.inbound?.cross==='tail'&&seconds>(turn.inbound.arrival+turn.inbound.departure)/2){
            lane*=2*THREE.MathUtils.smoothstep(toEnd,0,13)-1;
          }
          if(!turn?.inbound)coverage=THREE.MathUtils.smoothstep(trip.start+end[0]+8-seconds,0,4);
        }
      }
      const path=fade?.position.path??this.railPaths.get(train)??train.path;
      if(!useOverview&&train.express&&!train.parts.length){
        sample(path,center,position,train.height);
        position.y+=this.trainElevationAt(train,position.x,position.z);
        this.trainBounds.radius=36;
        if(this.frustum.intersectsSphere(this.trainBounds))this.prepareExpressTrain(train);
      }
      if (useOverview||train.express&&!train.parts.length) {
        for (const part of train.parts) part.body.visible = false;
        pose(path,center,train.direction,train.height + markerLift,marker,lane,3);
        const {x,z} = marker.position;
        if(commuter&&!this.commuterInScene(x,z))continue;
        marker.position.y += this.trainElevationAt(train,x,z);
        this.trainBounds.center.copy(marker.position);
        this.trainBounds.radius = 1.4 * markerLength;
        if (this.frustum.intersectsSphere(this.trainBounds)) {
          const width=train.kind==='rail'?.39:markerWidth;
          const length=train.kind==='rail'?Math.min(markerLength*(train.express?1.25:1),train.railHalfLength!*.71):markerLength;
          marker.scale.set(width,markerHeight,length);
          marker.updateMatrix();
          serviceMatrix(train.overview.mesh,train.overview.count++,marker.matrix,coverage);
          if(target){
            target.add(marker,length);
            if(highlighted)this.highlightRail(marker,width*.87,length*1.18);
          }
        }
        continue;
      }
      // Shift the train away from the end buffer while retaining the middle car at each normal station.
      sample(path,center,position,train.height);
      position.y += this.trainElevationAt(train,position.x,position.z);
      this.trainBounds.radius = train.parts.at(-1)!.offset + 2.2;
      if (!this.frustum.intersectsSphere(this.trainBounds)) {
        for (const part of train.parts) part.body.visible = false;
        continue;
      }
      if(!train.express&&(coverage<1||train.fade)){
        if(!train.fade){
          const fade=train.fade={value:coverage,material:((train.parts[0].body as THREE.Mesh).material as THREE.Material).clone()};
          applySiteCoverage(fade.material,fade,true);
          for(const {body} of train.parts)(body as THREE.Mesh).material=fade.material;
        }
        train.fade.value=coverage;
      }
      const dimensions=commuter?MMTS_CAR_SCALE:METRO_CAR_SCALE;
      const lightGround=(x:number,z:number)=>this.trainElevationAt(train,x,z);
      // metroElevation is the grade correction. The viaduct sits above it.
      const deckLift=train.kind==='metro'?train.height+(this.focus==='metro'&&span>=105?.145:0):0;
      for (const {body,offset,express} of train.parts) {
        const distance=center-offset*train.direction;
        if(express){
          const half=express.length*.5;
          if(distance<path.lengths[0]+half||distance>path.length-half)continue;
          pose(path,distance,train.direction,train.height,body,0,half);
          body.position.y+=this.trainElevationAt(train,body.position.x,body.position.z);
          const wheelbase=express.length*.58;
          sample(path,distance+wheelbase*.5*train.direction,axleFront,0);
          sample(path,distance-wheelbase*.5*train.direction,axleRear,0);
          const grade=this.trainElevationAt(train,axleFront.x,axleFront.z)-this.trainElevationAt(train,axleRear.x,axleRear.z);
          body.rotateX(-Math.atan2(grade,wheelbase));
          if(express.reverse)body.rotateY(Math.PI);
          this.trainBounds.center.copy(body.position);
          this.trainBounds.radius=half+.5;
          if(!this.frustum.intersectsSphere(this.trainBounds))continue;
          body.updateMatrix();
          const {batch}=express;
          serviceMatrix(batch.mesh,batch.count++,body.matrix,coverage);
          if(night&&coverage>.55)this.trainLights.add(body,express.front,lightGround,express.lights,true);
          target?.add(body,express.length);
          if(highlighted)this.highlightRail(body,.54*EXPRESS_CAR_SCALE,express.length+.032);
          continue;
        }
        if(commuter)pose(path,distance,train.direction,train.height,body,lane,1.42*dimensions.length);
        else poseMetro(path,distance,train.direction,lane,body,lightGround);
        const {x,z}=body.position;
        if(commuter&&!this.commuterInScene(x,z)){
          body.visible=false;
          continue;
        }
        if(commuter)body.position.y += this.trainElevationAt(train,x,z);
        body.visible = true;
        body.scale.set(dimensions.width,(commuter?scale:1)*dimensions.height,dimensions.length);
        if(night&&coverage>.55&&this.trainLights.group.visible){
          body.updateMatrix();
          this.trainLights.add(body,offset===train.parts[0].offset,lightGround,commuter?undefined:metroLightBounds,false,deckLift);
        }
        target?.add(body,coachSpacing*dimensions.length);
        if(highlighted)this.highlightRail(body,.71*body.scale.x,coachSpacing*dimensions.length);
      }
    }
    this.trainLights.end();
    uploadActiveInstances(this.railHighlight.instanceMatrix,this.railHighlight.count);
    for (const batches of [this.trainOverviews,this.expressStock.values()])for(const {mesh,count} of batches){
      mesh.count=count;
      uploadActiveInstances(mesh.instanceMatrix,count);
    }
  }

}
