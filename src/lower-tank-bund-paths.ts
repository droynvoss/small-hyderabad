import { pointInPolygon } from './geo.mjs';
import type { Ring } from './site-model-kit';
import survey from './lower-tank-bund-survey.json';

export const indiraLoop=survey.mainWalk as Ring;
export const [pondTrail,pondLowerTrail]=survey.pondWalks as Ring[];
export const indiraWalks:Ring[]=[
  [...indiraLoop,indiraLoop[0]],pondTrail,pondLowerTrail,...survey.sideWalks as Ring[],
];
const skating=survey.skating as Ring;
const skatingEdge=[...skating,skating[0]];

export function clearsIndiraWalks(x:number,z:number,canopy:number) {
  if(x<154||x>220||z<-146||z>-70)return true;
  if(pointInPolygon(x,z,skating)||distanceToWalk(x,z,skatingEdge)<canopy+.28)return false;
  return indiraWalks.every(walk=>distanceToWalk(x,z,walk)>canopy+.25);
}

export const ntrWalk:Ring=[[211.8,-67.2],[218.4,-64.8],[226.3,-62.6],[230.2,-72.1],[233,-82.1],[234.7,-87.8],
  [227,-91.4],[220.6,-92.8],[216.4,-81.7]];

export function distanceToWalk(x:number,z:number,walk:Ring) {
  let squared=Infinity;
  for(let i=1;i<walk.length;i++){
    const [a,b]=walk[i-1],[dx,dz]=[walk[i][0]-a,walk[i][1]-b];
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
    squared=Math.min(squared,(x-a-dx*t)**2+(z-b-dz*t)**2);
  }
  return Math.sqrt(squared);
}
