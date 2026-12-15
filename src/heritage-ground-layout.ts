import { pointInPolygon } from './geo.mjs';
import type { Road } from './region';
import type { MapPoint } from './transit-data';
import type { Ring } from './site-model-kit';
import survey from './heritage-ground-survey.json';

export const kotiBoundary=survey.kotiBoundary as Ring;
export const sahifaBoundary=survey.sahifaBoundary as Ring;
export const raceBoundary=survey.raceBoundary as Ring;
export const raceTurf=survey.turf as Ring;
export const raceDirt=survey.dirt as Ring;
export const raceStables=survey.stableFootprints as {id:string;p:Ring}[];

export const kotiGate:MapPoint=[241.47,226.10];
export const sahifaGate:MapPoint=[288.14,318.83];
export const raceGate:MapPoint=[414.66,293.12];

export function racecourseRoadCut(road:Road) {
  if(road.y||!['service','path','footway','track'].includes(road.k)||
    !road.p.some(([x,z])=>x>409&&x<495&&z>234&&z<320))return;
  return (x:number,z:number)=>pointInPolygon(x,z,raceBoundary);
}
