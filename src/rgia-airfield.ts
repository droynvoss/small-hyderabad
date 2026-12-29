import { pointInPolygon } from './geo.mjs';
import { rgiaCargoDrives, rgiaReplacesBuilding } from './rgia-layout.ts';
import { uniqueRoadEdges } from './road-layout.mjs';
import type { Building, MapPolygon, Road } from './region';
import type { Airport, MapPoint } from './transit-data';

// VOHS AD 2 1-101 and 1-301 identifiers, with positions approximated on the
// shoulders of the mapped turnoffs. Heading is towards the runway. The
// signed offset locates the board relative to the painted holding position.
export type TaxiSign=readonly [ref:string,x:number,z:number,heading:number,offset:number,runway?:string,width?:number];
export const rgiaTaxiwaySigns: readonly TaxiSign[] = [
  ['A10',-555.767,1954.082,.254,2.1,'09R-27L'],
  ['A9',-546.356,1954.837,.021,2.1,'09R-27L'],
  ['A8',-450.596,1953.466,.013,2.1,'09R-27L'],
  ['R4',-421.026,1951.382,1.043,2.1,'09R-27L'],
  ['L1',-387.177,1954.200,-1.104,-2.1,'09R-27L'],
  ['R3',-373.065,1952.484,1.123,2.1,'09R-27L'],
  ['L2',-350.699,1956.363,-1.080,2.1,'09R-27L'],
  ['R2',-331.394,1950.677,1.061,2.1,'09R-27L'],
  ['L3',-318.890,1953.363,-1.012,2.1,'09R-27L'],
  ['R1',-299.293,1949.977,1.080,2.1,'09R-27L'],
  ['L4',-266.705,1952.899,-1.010,2.1,'09R-27L'],
  ['A3',-231.032,1950.308,.013,2.1,'09R-27L'],
  ['A2',-164.956,1949.363,.012,2.1,'09R-27L'],
  ['A1',-123.579,1947.829,-.133,2.1,'09R-27L'],
  ['B6',-450.923,1930.819,.016,2.1,'09L-27R'],
  ['B5',-398.309,1930.069,.011,2.1,'09L-27R'],
  ['B4',-352.415,1929.407,.011,2.1,'09L-27R'],
  ['B3',-295.567,1928.594,.007,2.1,'09L-27R'],
  ['B2',-224.329,1927.560,.013,2.1,'09L-27R'],
  ['B1',-165.231,1926.710,.012,2.1,'09L-27R'],
  ['B',-424.957,1923.909,-1.556,2.1],['B',-377.953,1923.214,-1.556,2.1],
  ['B',-327.963,1922.476,-1.556,2.1],['B',-261.948,1921.501,-1.556,2.1],
  ['M1',-449.586,1902.986,.010,2.1],['E',-376.980,1913.372,-1.556,2.1],
  ['E2',-398.379,1917.007,-.005,2.1],['E3',-352.597,1915.975,.018,2.1],
  ['K2',-322.003,1871.731,-1.559,2.1],['K3',-327.955,1871.801,-1.559,2.1],
];

export const signWidth=(ref:string,runway?:string)=>runway?.length ? .96 : ref.length===1 ? .38 : .5;
const panels=rgiaTaxiwaySigns.map(([ref,x,z,yaw,,runway])=>{
  const half=signWidth(ref,runway)/2;
  return {x,z,w:Math.abs(Math.cos(yaw))*half+.05,h:Math.abs(Math.sin(yaw))*half+.05};
});

export function clearsTaxiwaySigns([x,z]:MapPoint,margin=.86){
  return panels.every(panel=>Math.abs(x-panel.x)>panel.w+margin||Math.abs(z-panel.z)>panel.h+margin);
}

export const obsoleteRgiaBuildings = new Set([
  // Duplicate survey shell over the named GMR Aerotechnic hangar.
  '95fcefbc-6277-4af4-a458-f522f1c307a5',
  // The Aero Plaza and flag are modeled in the landside scene.
  'd23911d9-a3cd-43c7-847b-04232c16bc84',
  // The satellite fire station and its service yard are part of cargoApron.
  'b7b8ef82-3fa0-4b2b-bced-9d2e6c07eb55',
  '86c216eb-1849-4545-9328-5969689fbb00',
  // Outdated shed bisecting the main rescue bay.
  '22efd5d7-f007-4f5f-b46f-eb3937760812',
  // Parallel outlines inside the international departures building.
  'ffa3c4d0-9acb-4ddb-aaa9-ce75c138a94a',
  'a5f69250-b473-4762-9c1c-d2873aaaf359',
  '1ead3d96-3018-4a0a-bdbc-76d19a260ef0',
  'ccd9d4a6-c84d-48d2-903e-9d453dd47375',
  '24673011-06b4-4fe5-96e0-7ae5c8bf6757',
  '688441ee-32de-4fbc-a5bc-5fcaf483ce53',
  'c0980d27-028c-4505-b646-a4d3f6ebec54',
]);

// The tile has only the L-shaped tower. Approximate the second office
// wing inside the remaining loop, leaving the access lanes open.
export const aeroTowerAnnex:Building={
  n:'GMR Aero Tower',k:'commercial',h:2.47,
  p:[[-313.81,1846.29],[-306.02,1846.22],[-306.03,1848.63],[-309.18,1848.66],
    [-309.18,1849.08],[-313.81,1849.12],[-313.81,1846.29]],
};

// Restrict the facade pass to surveyed lots. The main terminal, existing
// landmark models, cargo and the MRO campus have their own builders.
export function rgiaBuildingUse(b:Building,x:number,z:number) {
  switch(b.n){
    case 'General Aviation Terminal':return 'lounge';
    case 'International Departures Terminal':return 'departures';
    case 'GMR Aero Tower':return 'tower';
    case 'Project Office':return 'office';
    case 'Decathlon Store':return 'retail';
    case 'LSG Sky Chefs':case 'Sky Gourmet':return 'kitchen';
    case 'GMR Aerotechnic':case 'Air India Engineering Services Limited':return 'hangar';
    case 'Rajiv Gandhi International Airport ARFF Main Station':return 'fire';
  }
  if(x>-341&&x<-317&&z>1844&&z<1859.5)return 'office';
  if(x>-286&&x<-271&&z>1835&&z<1847)return 'workshop';
  if(x>-174.6&&x<-164&&z>1861&&z<1888)return 'workshop';
  if(x>-466&&x<-456&&z>1900&&z<1915)return 'utility';
  if(x>-214&&x<-194&&z>1893&&z<1904)return 'workshop';
  if((x>-341&&x<-291&&z>1835&&z<1864.9)||(x>-362&&x<-346&&z>1870&&z<1885)
    ||(x>-171&&x<-145&&z>1844&&z<1858))return 'utility';
}

// The aerodrome polygon ends at the fence. Include the developed cargo
// and access-road lots north of it, without clearing neighboring villages.
export function rgiaCampusBlock(b:Building,x:number,z:number,boundary:MapPoint[],aprons:MapPoint[][]){
  const known=rgiaBuildingUse(b,x,z);
  if(known&&b.n)return known;
  const landside=x>-523&&x<-125&&z>1834&&z<1871;
  if(!known&&!landside&&!pointInPolygon(x,z,boundary))return;
  // MRO aircraft, equipment and boarding bridges have also been digitised
  // as anonymous sheds. Leave the hardstands and service strips clear.
  if(aprons.some(r=>pointInPolygon(x,z,r))||!clearsTaxiwaySigns([x,z],.3))return 'omit';
  // Anonymous slivers crossing the K2/K3 fence and the D5 parking aisle.
  if(!b.n&&((x>-342&&x<-291&&z>1860&&z<1861.6)||
    (x>-412&&x<-400&&z>1840&&z<1849.6)))return 'omit';
  if(b.p.some(([u,v])=>rgiaReplacesBuilding(u,v)))return 'omit';
  if(known)return known;
  let twiceArea=0;
  for(let i=0;i<b.p.length;i++){
    const a=b.p[i],c=b.p[(i+1)%b.p.length];
    twiceArea+=a[0]*c[1]-c[0]*a[1];
  }
  const area=Math.abs(twiceArea)/2;
  if(!b.n&&b.k==='yes'&&area<.52)return 'omit';
  if(b.k==='hangar')return 'hangar';
  return area>2.4?'workshop':'utility';
}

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
    // The eastern stub on the future extension stops beyond the last
    // usable turn. Keep the curve back to the cargo apron, omit the stub.
    if(line.some(([x,z])=>x>-301&&x<-288&&z<1863.3))
      return line.every(([x])=>x>-292)?[]:trimNorth(line,1863.3);
    // Carry the isolated bay's straight lead over the lip to the stop bar.
    if(line[0]?.[0]===-155.42&&line[0][1]===1926.44)
      return [[[-155.49,1923.55] as MapPoint,...line]];
    return [line];
  });
  // The west return continues around the north side of the contact slab.
  // Align its stop with the last swept lead instead of leaving a blind gap.
  surveyed.push([[-436.4,1867.67],[-434.22,1866.77],[-426.88,1866.69],
    [-424.89,1867.14],[-421.85,1869.86],[-416.16,1872.42]]);
  const taxiways=uniqueRoadEdges(surveyed.map(p=>({p,k:'taxiway'}))).map(({p})=>p) as MapPoint[][];
  // Include the paved strip up to the east through-lane above the tunnel.
  // Guidance and taxi routing both require the lead to be inside the apron.
  const aprons=source.aprons.filter(ring=>!plannedRgiaApron(ring)).map(ring=>
    ring.map(([x,z]):MapPoint=>x===-310.26&&z===1888.48?[-306.12,z]:
      x===-310.1&&z===1874.84?[-306.32,z]:[x,z]));
  return {...source,taxiways,aprons};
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

// The service loop reaches the apron beside the terminal, then crosses
// the eastern taxi lanes as paint. The individual parking aisles are
// superseded by the marked stands. Keep the perimeter access roads.
export const rgiaServiceCrossings:MapPoint[][]=[
  [[-309.12,1889.55],[-309.22,1878.51],[-287.92,1871.76],
    [-226.75,1871.15],[-224.08,1872.5],[-223.76,1898.81],[-225.83,1899.83],[-269.1,1900.15],[-286.65,1900.99],
    [-291.76,1903.76],[-295.05,1904.03],[-309.25,1897.32],[-309.12,1889.55]],
  [[-309.25,1897.32],[-338.53,1897.64],[-341.23,1897.34],[-341.21,1894.39]],
  [[-359.52,1886.34],[-348.34,1886.31],[-345.8,1886.1],[-327.19,1878.24],[-323.22,1878.53],[-309.22,1878.51]],
  // Fire station, western apron and hangar perimeter crossings.
  [[-460.98,1921.10],[-460.95,1923.54]],
  [[-459.6,1894.9],[-431.05,1894.27],[-423.66,1896.35],[-417.22,1896.35],
    [-408.8,1895.85],[-398.62,1895.53],[-352.24,1894.78],[-331.65,1894.29],[-320.65,1890.42]],
  [[-169.0,1906.76],[-166.4,1906.72]],
];

export function keepRgiaRoad(road:Road) {
  const {k,p,y}=road;
  // The obsolete GA ramp branches inside the departures deck and ends
  // mid-carriageway. Use the continuous east-to-west deck for cars and buses.
  if(k==='tertiary'&&y===1&&p[0][0]===-351.5&&p[0][1]===1866.99&&
    p.at(-1)?.[0]===-395.21&&p.at(-1)?.[1]===1871.12)return false;
  if(k==='service'&&!y){
    // The D4 perimeter replaces this isolated piece of the former parking aisle.
    if(p[0][0]===-359.23&&p[0][1]===1866.53&&p.at(-1)?.[0]===-362.88)return false;
    if((p[0][0]===-456.79&&p[0][1]===1894.93)||(p[0][0]===-400&&p[0][1]===1896.74))return false;
    if(p.every(([x,z])=>x>=-310.32&&x<=-223.7&&z>=1871&&z<=1915.1))return false;
    if(p.some(([x,z])=>x===-309.22&&z===1878.51))return false;
  }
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
  const routes=[...rgiaCargoDrives.map(p=>({p,halfWidth:.52})),
    ...airport.runways.map(({p,width})=>({p,halfWidth:width/2})),
    ...airport.taxiways.map(p=>({p,halfWidth:.95}))];
  return pavedRouteClearance(routes);
}

export function pavedRouteClearance(routes:{p:MapPoint[];halfWidth:number}[]){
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
