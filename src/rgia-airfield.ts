import { pointInPolygon } from './geo.mjs';
import { uniqueRoadEdges } from './road-layout.mjs';
import type { MapPolygon, Road } from './region';
import type { Airport, MapPoint } from './transit-data';

// AAI AIP India AD 2 VOHS 1-101 and 1-301. Map positions follow the drawn taxiways.
export const rgiaTaxiwaySigns: readonly (readonly [string, number, number])[] = [
  ['A10', -558, 1952], ['A9', -547, 1952], ['A8', -452, 1952],
  ['R4', -422, 1951], ['L1', -388, 1956], ['R3', -373, 1955], ['L2', -353, 1955],
  ['R2', -332, 1952], ['L3', -320, 1952], ['R1', -300, 1952], ['L4', -268, 1952],
  ['A3', -231, 1949], ['A2', -167, 1947], ['A1', -131, 1946],
  ['B6', -452, 1931], ['B5', -400, 1930], ['B4', -354, 1929], ['B3', -297, 1928],
  ['B2', -226, 1927], ['B1', -167, 1927],
  ['B', -425, 1921], ['B', -378, 1920], ['B', -328, 1920], ['B', -262, 1918],
  ['M1', -451, 1903], ['M2', -415, 1874], ['M3', -440, 1865],
  ['E', -377, 1912], ['E2', -400, 1917], ['E3', -354, 1916], ['K2', -322, 1872], ['K3', -328, 1868],
];

// Superseded terminal outlines and two source footprints on the south apron.
export const obsoleteRgiaBuildings = new Set([
  '1ead3d96-3018-4a0a-bdbc-76d19a260ef0',
  'ccd9d4a6-c84d-48d2-903e-9d453dd47375',
  '24673011-06b4-4fe5-96e0-7ae5c8bf6757',
  '688441ee-32de-4fbc-a5bc-5fcaf483ce53',
  'c0980d27-028c-4505-b646-a4d3f6ebec54',
]);

// The northern extension in the source is a future layout. In the February 2026
// imagery the airfield stops south of Airport Approach Road.
export function plannedRgiaApron(points:readonly (readonly number[])[]) {
  return points.length>0&&points.every(([x,z])=>x>-465&&x<-240&&z>1735&&z<1800);
}

function trimNorth(line:MapPoint[],limit:number) {
  const kept:MapPoint[][]=[];
  let run:MapPoint[]=[];
  for(const [i,b] of line.entries()){
    const a=line[i-1];
    if(a&&(a[1]<limit)!==(b[1]<limit)){
      const t=(limit-a[1])/(b[1]-a[1]);
      run.push([a[0]+(b[0]-a[0])*t,limit]);
    }
    if(b[1]>=limit)run.push(b);
    else if(run.length){if(run.length>1)kept.push(run);run=[];}
  }
  if(run.length>1)kept.push(run);
  return kept;
}

export function surveyedRgiaAirport(source:Airport):Airport {
  const surveyed=source.taxiways.flatMap(line=>{
    if(plannedRgiaApron(line))return [];
    if(line.some(([x,z])=>x>-451&&x<-430&&z<1800))return trimNorth(line,1867.67);
    if(line.some(([x,z])=>x>-301&&x<-288&&z<1863.3))
      return trimNorth(line,line.every(([x])=>x>-292)?1865.3:1863.3);
    return [line];
  });
  const taxiways=uniqueRoadEdges(surveyed.map(p=>({p,k:'taxiway'}))).map(({p})=>p) as MapPoint[][];
  return {...source,taxiways,aprons:source.aprons.filter(ring=>!plannedRgiaApron(ring))};
}

// The paved rings follow mapped centerlines. These are the inner kerbs traced from the orthophoto.
export const rgiaRotaries=[
  {x:-457.76,z:1828.86,r:2.63},
  {x:-413.81,z:1828.21,r:2.70},
  {x:-343.94,z:1827.06,r:2.70},
  {x:-457.42,z:1855.06,r:1.21},
  {x:-178.25,z:1831.32,r:2.24},
  {x:-54.27,z:1840.73,r:2.13},
] as const;

export function insideRgiaRotary(x:number,z:number,inset=0) {
  return x>-462&&x<-50&&z>1823&&z<1858&&rgiaRotaries.some(ring=>Math.hypot(x-ring.x,z-ring.z)<ring.r-inset);
}

export function obsoleteRgiaRotaryFootprint(ring:MapPoint[]) {
  if(!ring.length)return false;
  return rgiaRotaries.some(({x,z,r})=>{
    const padding=r+.12,center:MapPoint=[x,z];
    if(ring.every(p=>p[0]<x-padding)||ring.every(p=>p[0]>x+padding)||
      ring.every(p=>p[1]<z-padding)||ring.every(p=>p[1]>z+padding))return false;
    return pointInPolygon(x,z,ring)||ring.some((a,i)=>
      distanceToAirportSegment(center,a,ring[(i+1)%ring.length])<padding);
  });
}

export function obsoleteRgiaForecourtFootprint(x:number,z:number) {
  // The imagery shows the plaza garden and a row of parked vehicles here.
  return (x>-379&&x<-374.8&&z>1858.2&&z<1860.1)||
    (x>-370.1&&x<-363.5&&z>1864.6&&z<1868.25);
}

export function falseRgiaWater(area:MapPolygon) {
  return !area.n&&area.p.length>3&&area.p.every(([x,z])=>x>-413&&x<-345&&z>1828&&z<1839);
}

export function keepRgiaRoad(road:Road) {
  const {k,p,y}=road;
  // Replace the rough parking aisles with marked bays, bus kerb and
  // pedestrian spine. Keep the perimeter drives and the through service road.
  if(k==='service'&&!y&&p[0][0]>-412&&p[0][0]<-346&&p[0][1]>1839&&p[0][1]<1868){
    if(p.every(([x,z])=>x>=-409&&x<=-346&&z>=1858.75&&z<=1867.55&&
      (x<-382.25||x>-372)))return false;
    if(p.every(([x,z])=>x>=-409&&x<=-346&&z>=1849.02&&z<=1856.94))return false;
    if(p.some(([x,z])=>x===-361.12&&z===1858.19))return false;
  }
  // These elevated footways are boarding bridges already modeled on the terminal.
  if(k==='footway'&&y===1&&p.every(([x,z])=>x>-455&&x<-303&&z>1874&&z<1905))return false;
  if(k==='taxiway'&&p.some(([x,z])=>x>-600&&x<-75&&z>1735&&z<1985))return false;
  return true;
}

export function rgiaDepartureRoad(road:Road) {
  if(road.k!=='tertiary'||road.y!==1||
    !road.p.every(([x,z])=>x>=-410.30&&x<=-351.49&&z>1866&&z<1874))return road;
  return {...road,profile:'rgia-departures',pavement:.94};
}

export function rgiaDepartureLift(x:number,road:{profile?:string}) {
  if(road.profile!=='rgia-departures')return undefined;
  const fade=Math.max(0,Math.min(1,(x+410.29)/15,(-351.5-x)/15));
  return .9*fade*fade*(3-2*fade);
}

export function distanceToAirportSegment([x,z]:MapPoint,[ax,az]:MapPoint,[bx,bz]:MapPoint) {
  const dx=bx-ax,dz=bz-az,squared=dx*dx+dz*dz;
  const u=squared?Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/squared)):0;
  return Math.hypot(x-ax-u*dx,z-az-u*dz);
}

// Use the same widths as the pavement. Include polygon edges so large stale
// footprints whose centroids fall off a taxiway are still caught.
export function airportPavementClearance(airport:Airport) {
  const routes=[...airport.runways.map(({p,width})=>({p,halfWidth:width/2})),
    ...airport.taxiways.map(p=>({p,halfWidth:.95}))];
  const segments=routes.flatMap(({p,halfWidth})=>p.slice(1).map((b,i)=>({a:p[i],b,halfWidth})));
  return (ring:MapPoint[])=>{
    const west=Math.min(...ring.map(p=>p[0])),east=Math.max(...ring.map(p=>p[0]));
    const north=Math.min(...ring.map(p=>p[1])),south=Math.max(...ring.map(p=>p[1]));
    for(const {a,b,halfWidth:w} of segments){
      if(west>Math.max(a[0],b[0])+w||east<Math.min(a[0],b[0])-w||
        north>Math.max(a[1],b[1])+w||south<Math.min(a[1],b[1])-w)continue;
      if(ring.some(p=>distanceToAirportSegment(p,a,b)<w-.03)||pointInPolygon(...a,ring)||pointInPolygon(...b,ring))return true;
      for(const [i,c] of ring.entries()){
        const d=ring[(i+1)%ring.length];
        const across=(p:MapPoint,q:MapPoint,r:MapPoint)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
        if(across(a,b,c)*across(a,b,d)<0&&across(c,d,a)*across(c,d,b)<0)return true;
        if(distanceToAirportSegment(a,c,d)<w-.03||distanceToAirportSegment(b,c,d)<w-.03)return true;
      }
    }
    return false;
  };
}

export function airportRoadClearance(airport:Airport) {
  const routeSegments=(lines:{p:MapPoint[];width:number}[])=>lines.flatMap(({p,width})=>
    p.slice(1).map((b,i)=>({a:p[i],b,width})));
  const runways=routeSegments(airport.runways.map(({p,width})=>({p,width:width+1.8})));
  const taxiways=routeSegments(airport.taxiways.map(p=>({p,width:2.05})));
  const intersects=(x:number,z:number,segments:typeof runways)=>
    segments.some(({a,b,width})=>x>=Math.min(a[0],b[0])-width*.5&&x<=Math.max(a[0],b[0])+width*.5&&
      z>=Math.min(a[1],b[1])-width*.5&&z<=Math.max(a[1],b[1])+width*.5&&distanceToAirportSegment([x,z],a,b)<width*.5);
  return (x:number,z:number)=>insideRgiaRotary(x,z,.15)||
    (z>=1862&&z<=1985&&x>-605&&x<-73&&(intersects(x,z,runways)||
      intersects(x,z,taxiways)||airport.aprons.some(ring=>pointInPolygon(x,z,ring))));
}

// Modern concrete behind the north pier taxilanes replaced several source-tile structures.
const northApronClearance:MapPoint[][]=[
  [[-453.3,1863.4],[-424.5,1863.0],[-409.4,1869.8],[-399.8,1877.8],[-404.9,1887.8],[-418.8,1893.9],[-453.0,1907.3]],
  [[-343.3,1874.0],[-325.3,1864.0],[-305.4,1863.5],[-289.3,1866.0],[-288.6,1881.0],[-312.6,1883.7],[-335.6,1884.6]],
];

export function obsoleteNorthApronFootprint(x:number,z:number) {
  return northApronClearance.some(ring=>pointInPolygon(x,z,ring));
}
