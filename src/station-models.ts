import { architecturalEdges } from './illustrated-material';
import { inkBuffer, inkBox, illustrateLandmark } from './landmark-ink';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { METRO_TRAIN_HEIGHT, RAIL_TRAIN_HEIGHT } from './motion';
import { metroProfile } from './metro-station-data';
import { metroTrackLift } from './metro-track-height';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { SiteLightAnchor } from './site-model-kit';
import type { Route, Station, TransitData } from './transit-data';

type ElevationAt = (x: number, z: number) => number;
type Platform = NonNullable<Station['platforms']>[number];

const concrete = '#b9beb9';
const edge = '#ddd7b4';
const windows = '#748f9a';
const framing = '#7b8583';

function paint(geometry: T.BufferGeometry, color: string) {
  const tint = new T.Color(color);
  const n = geometry.getAttribute('position').count;
  const colors = new Float32Array(3 * n);
  for (let index = 0; index < n; index++) tint.toArray(colors, index * 3);
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3));
  return geometry;
}

function modelGeometry(metro: boolean, trim: string) {
  const pieces: T.BufferGeometry[] = [];
  const boxes=new Set<T.BufferGeometry>();
  const box = (width: number, height: number, length: number, x: number, y: number, z: number, color: string) => {
    const volume = new T.BoxGeometry(width, height, length);
    const geometry = volume.toNonIndexed().translate(x, y, z);
    volume.dispose();
    boxes.add(geometry);
    geometry.deleteAttribute('uv');
    pieces.push(paint(geometry, color));
  };
  const canopy = (side: number, length: number, x: number, y: number, width: number, color: string) => {
    const profile = [[0,0],[.24,.13],[.68,.15],[1,.045]];
    const points: number[] = [];
    for (let i = 1; i < profile.length; i++) {
      const [a, ay] = profile[i - 1], [b, by] = profile[i];
      const first = [side * (x + width * a), y + ay];
      const second = [side * (x + width * b), y + by];
      const z = length * .5;
      const quad = [[...first,-z],[...first,z],[...second,z],[...second,-z]];
      const order = side > 0 ? [0,1,2,0,2,3] : [0,2,1,0,3,2];
      for (const index of order) points.push(...quad[index]);
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3));
    geometry.computeVertexNormals();
    pieces.push(paint(geometry,color));
  };

  if (metro) {
    // HMRL's standard elevated station has a 20 × 134 m envelope on central piers.
    box(1.72,.18,11.6,0,-.2,0,concrete);
    box(1.28,.26,8.8,0,-.39,0,'#a8b2ad');
    for (const z of [-4,0,4]) box(.52,1.32,.64,0,-.81,z,'#9da8a5');
    for (const side of [-1,1]) {
      box(.53,.16,13.4,side*.8,.12,0,concrete);
      box(.036,.014,12.9,side*.55,.21,0,edge);
      box(.08,.48,9.9,side*1.015,.43,0,windows);
      box(.057,.09,11.45,side*1.045,.67,0,trim);
      for (const z of [-5.1,-3.4,-1.7,0,1.7,3.4,5.1]) {
        box(.054,.67,.056,side*1.02,.55,z,framing);
      }
      canopy(side,11.8,.455,.82,.64,'#8baab6');
      box(.047,.055,11.8,side*1.1,.855,0,trim);
    }
  } else {
    // This shared MMTS shell also appears while the detailed platforms load.
    // The origin is the rail head. Sink the skirt below grade while leaving
    // the walking surface and tactile strip at their boarding heights.
    const top=.097, base=-RAIL_TRAIN_HEIGHT-.25;
    const roofAtPost=.60+.15-.105*((1.13-.60)/.73-.68)/.32;
    for (const side of [-1,1]) {
      box(.85,top-base,13.8,side*.9,(top+base)/2,0,concrete);
      box(.03,.012,13.6,side*.485,.102,0,edge);
      for (const z of [-3.6,-1.8,0,1.8,3.6]) box(.056,roofAtPost-top,.058,side*1.13,(roofAtPost+top)/2,z,framing);
      canopy(side,8.25,.60,.60,.73,'#8b9da2');
      box(.04,.08,8.25,side*1.32,.646,0,trim);
      for (const z of [-2.6,2.6]) box(.27,.11,.2,side*1.21,.17,z,'#8c9892');
    }
  }
  const model = mergeGeometries(pieces)!;
  if(architecturalEdges){
    const ink=inkBuffer(model);
    let offset=0;
    for(const piece of pieces){
      if(boxes.has(piece))inkBox(ink,offset,false);
      offset+=piece.attributes.position.count;
    }
  }
  for (const piece of pieces) piece.dispose();
  model.computeBoundingSphere();
  return model;
}

function platformFallback(station: Station, route: Route): Platform {
  const stop = route.stops.find(stop => stop.id === station.id);
  const at = stop?.at ?? 0;
  let along = 0;
  for (let i = 1; i < route.p.length; i++) {
    const from = route.p[i - 1], to = route.p[i];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    if (!length) continue;
    if (along + length >= at || i === route.p.length - 1) {
      const t = T.MathUtils.clamp((at - along) / length, 0, 1);
      return {line:route.id, p:[T.MathUtils.lerp(from[0],to[0],t), T.MathUtils.lerp(from[1],to[1],t)],
        heading:Math.atan2(to[0] - from[0], to[1] - from[1])};
    }
    along += length;
  }
  return {line:route.id, p:station.p, heading:0};
}

export function stationPlatforms(station:Station,routes:Map<string,Route>) {
  const primary=routes.get(station.lines[0]);
  return station.platforms?.length?station.platforms:primary?[platformFallback(station,primary)]:[];
}

export function createStationModels(transit: TransitData, elevationAt: ElevationAt, coverages:Map<string,SiteCoverage>) {
  const group = new T.Group();
  group.name = 'transit-detail';
  const geometry = new Map<string, T.BufferGeometry>();
  const routes = new Map(transit.routes.map(route => [route.id,route]));
  const material = new T.MeshStandardMaterial({vertexColors:true, roughness:.86, side:T.DoubleSide});
  illustrateLandmark(material,.89);
  for (const station of transit.stations) {
    const metro = station.kind === 'metro';
    const surveyed = stationPlatforms(station,routes);
    // MMTS itineraries share physical platforms, while Metro interchange corridors can cross at different levels.
    const platforms = metro ? surveyed : surveyed.slice(0,1);
    const coverage=coverages.get(station.id);
    const appearance=coverage?material.clone():material;
    if(coverage){
      illustrateLandmark(appearance,.89);
      applySiteCoverage(appearance,coverage,false);
    }
    for (const platform of platforms) {
      const trim = metro ? routes.get(platform.line)?.color ?? '#638494' : '#966c69';
      const key = `${station.kind}:${trim}`;
      let template = geometry.get(key);
      if (!template) geometry.set(key, template = modelGeometry(metro,trim));
      const model = new T.Mesh(template,appearance);
      let [x,z] = platform.p;
      model.name = station.name;
      model.userData.stationId = station.id;
      model.userData.line = platform.line;
      const y=elevationAt(x,z)+(metro?METRO_TRAIN_HEIGHT+metroTrackLift(platform.line,x,z):RAIL_TRAIN_HEIGHT);
      if(metro){
        const [length,width,offset]=metroProfile(station.id,platform.line);
        x+=Math.sin(platform.heading)*offset;z+=Math.cos(platform.heading)*offset;
        model.scale.set(width/2.22,1,length/13.4);
      }
      model.position.set(x,y,z);
      model.rotation.y = platform.heading;
      model.updateMatrix();
      model.matrixAutoUpdate=false;
      {
        const lights:SiteLightAnchor[]=[];
        const heading=platform.heading,c=Math.cos(heading),s=Math.sin(heading);
        for(const side of [-1,1])for(const at of [-5.64,-3.38,-1.13,1.13,3.38,5.64]){
          const across=side*.86*model.scale.x,along=at*model.scale.z;
          const px=x+c*across+s*along,pz=z-s*across+c*along;
          lights.push({position:[px,y+.52,pz],range:2.56,power:2.72});
        }
        model.userData.nightLights=lights;
      }
      group.add(model);
    }
  }
  return group;
}
