import type { Ring } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { Workyard } from './workyard-places';
import survey from './workyard-survey.json';
import belt from './industrial-belt-survey.json';

export type WorkBuilding={p:Ring;h:number;f:MapPoint;kind:'shed'|'heavy'|'workshop'|'waste';holes?:Ring[]};
export type WorkFrame=[x:number,z:number,width:number,depth:number,rotation:number];
export type WorkPlan={blocks:WorkBuilding[];area?:Ring;work?:WorkFrame;rails?:Ring[]};
export const workPlans={...survey,...belt} as unknown as Record<Workyard,WorkPlan>;

export function workPoint([x,z,,,a]:WorkFrame,u:number,v:number):MapPoint {
  const c=Math.cos(a),s=Math.sin(a);
  return [x+u*c-v*s,z+u*s+v*c];
}

