import { pointInPolygon } from './geo.mjs';
import type { MapPolygon, Road } from './region';
import type { MapPoint } from './transit-data';

// Gates, courts and their paths are drawn together by the campus model.
// Match both ends instead of clipping an arbitrary road at the school wall.
const internalLanes=new Set([
  '265.92,89.07:263.09,88.43',
  '260.6,91.99:262.56,83.36',
  '265.26,92.49:275.83,83.83',
  '263.88,84.86:266.61,85.45',
  '277.76,76.99:275.83,83.83',
  '262.05,83.26:266.94,84.24',
]);

export function kmitAccess(road:Road):Road|Road[]{
  if(road.k!=='service'||road.y||road.p.length<2)return road;
  const ends=road.p[0]+':'+road.p.at(-1);
  if(internalLanes.has(ends))return [];
  // Keep the Narayanaguda Road approach through the east gate. End it
  // before the entrance steps of the block on the north side of the drive.
  if(ends==='279.15,84.03:284.23,89.52')return {...road,p:[[280.12,84.3],...road.p.slice(1)]};
  return road;
}

export const kmitParkName='Kesav Memorial Playground';

// Keep street lamps on the street side of Harivihar Colony Road and
// the northern lane. The forecourts have their own lights.
const innerCampus:MapPoint[]=[
  [262.51,83.49],[263.72,78.53],[267.38,79.32],[269.17,72.73],
  [276.82,73.82],[276.13,76.63],[277.18,77.27],[284.06,79.28],
  [282.65,87.96],[278.61,88.49],[274.25,90.86],[269.72,93.43],[261.01,91.63],
];
export function insideKmit(x:number,z:number){
  return x>261&&x<284.1&&z>72.7&&z<93.5&&pointInPolygon(x,z,innerCampus);
}

export const engineeringGrounds:MapPoint[]=[
  [1671.87,107.48],[1663.71,107.63],[1659.96,107.81],[1660.57,102.98],[1661.05,101.61],
  [1661.61,100.67],[1662.12,97.28],[1663,93.48],[1664.52,90.65],[1666.69,87.99],
  [1686.34,87.12],[1683.94,94.3],[1679.07,107.17],[1676.79,107.4],[1673.29,107.48],
];

// Only the on-site walks and service loop are replaced. The residential
// street along the south wall and the lane northwest of KMEC remain public.
export function collegeLane(road:Road){
  return !road.y&&['service','path','footway','pedestrian'].includes(road.k)&&
    road.p.every(([x,z])=>x>=1660.4&&x<=1678.56&&z>=90.14&&z<=108.24);
}

export function collegePitch(area:MapPolygon){
  return area.k==='pitch'&&area.p.every(([x,z])=>x>1667&&x<1675.2&&z>94.5&&z<101.2);
}
