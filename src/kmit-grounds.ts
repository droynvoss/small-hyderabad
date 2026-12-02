import { pointInPolygon } from './geo.mjs';
import type { Road } from './region';
import type { MapPoint } from './transit-data';

export const kmitPlayground:MapPoint[]=[[265.65,85.31],[270.87,85.77],[270.19,88.04],[269.04,92.51],[264.05,91.42],[264.63,89.58]];
const schoolGround:MapPoint[]=[[261.5,83.75],[267.66,84.59],[271.17,85.41],[269.55,93.17],[260.75,91.91]];

export function kmitPavementCut(road:Road) {
  if(road.k!=='service'||road.y||!road.p.some(([x,z])=>x>260.7&&x<271.8&&z>83.7&&z<93.3))return;
  return (x:number,z:number)=>pointInPolygon(x,z,schoolGround);
}
