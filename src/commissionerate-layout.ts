import type { MapPoint } from './transit-data';

export const commissionerateCenter:MapPoint=[-397.54,-108.27];
export const commissionerateTurn=-.020;
function toMap(u:number,v:number):MapPoint {
  const c=Math.cos(commissionerateTurn),s=Math.sin(commissionerateTurn);
  return [commissionerateCenter[0]+u*c-v*s,commissionerateCenter[1]+u*s+v*c];
}

// The two tall volumes sit behind the outer portal. The central volume is a low curved wing.
const profiles:{outline:MapPoint[];height:number;floors:number}[]=[
  {outline:[[-4.57,-2.54],[-2.42,-2.54],[-1.72,-2.08],[-1.72,1.88],[-4.57,1.88]],height:8.35,floors:20},
  {outline:[[1.76,-2.57],[4.48,-2.57],[4.48,2.11],[2.45,2.11],[1.77,1.58]],height:6.52,floors:15},
  {outline:[[-1.65,-.30],[.43,-.30],[1.15,-.09],[1.41,.33],[1.41,1.02],[1.17,1.53],[.65,1.81],
    [-1.42,1.81],[-1.65,1.53]],height:3.42,floors:6},
];
export const commissionerateVolumes=profiles.map(({outline,...part})=>({...part,outline:outline.map(([u,v])=>toMap(u,v))}));
