import type { MapPoint } from './transit-data';

export const nagalapalleHeading=.413;
const cos=Math.cos(nagalapalleHeading),sin=Math.sin(nagalapalleHeading);
export const nagalapallePoint=(u:number,v:number):MapPoint=>[-2500+u*cos+v*sin,-618-u*sin+v*cos];

export const nagalapalleTrainTrack=1.26;
const northSpur:MapPoint[]=[[-61.52,-3.54],[-55.03,-2.31],[-51.71,-2.07],[-26.76,-1.96],[-19.48,-1.88],
  [3.52,-1.85],[18.49,-1.82],[21.49,-1.53],[25.37,-.65]];
const northLoop:MapPoint[]=[[-63.88,-3.22],[-56.59,-1.63],[-52.61,-.94],[-46.85,-1.19],[-43.59,-1.41],
  [-26.76,-1.45],[3.44,-1.29],[18.81,-1.30],[21.93,-1.14],[25.37,-.65],[28.13,.04],[33.79,1.31],[41.4,2.11]];
const throughLimits=[-63,63] as const;

export function throughTrackOffset(u:number,v:number){
  const west=Math.max(0,-43-u)/20;
  const east=Math.max(0,u-34)/29;
  return v-west*west*2.16+east*east*2.35;
}

const span=[throughLimits[0],-57,-51,-44,-27,0,22,34,41,48,55,throughLimits[1]];
const throughTracks=[nagalapalleTrainTrack,2.22].map(v=>span.map((u):MapPoint=>[u,throughTrackOffset(u,v)]));
const loopSwitch:MapPoint=[48,throughTrackOffset(48,2.22)];
export const nagalapalleTrackLayout=[...throughTracks,northSpur,[...northLoop,loopSwitch]];
