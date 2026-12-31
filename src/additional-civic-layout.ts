import { necklaceWalks } from './necklace-walk-layout';
import { secondGardenGate } from './nampally-layout';
import type { Ring } from './site-model-kit';

export const gardenWalks: [route:Ring,width:number][] = [
  // Start outside the paved gate thresholds. Keep each crossing in the
  // service lane surface and restart on its opposite kerb.
  [[[46.25,50.21],[46.02,50.68],[46.19,51.26],[47.48,52.74],[48.55,53.85]],.45],
  [[[35.58,64.08],[36.46,64.1]],.34],
  [[[36.46,64.10],[35.94,74.41],[36.29,74.87],[46.73,74.75],[47.08,74.33],[48.09,64.62],[47.72,64.23],[36.46,64.10]],.32],
  [[[34.24,76.83],[33.67,80.05],[33.05,84.07],[34.3,86.88],[37.9,87.78],[40.03,86],[41.67,83.37],[44.19,83.05],[44.25,83.28]],.34],
  [[[47.78,75.72],[48.81,76.52],[49.47,77.19],[49.66,78.12],[49.95,79.73],[50.62,79.05]],.32],
  [[[48.02,74.52],[50.04,74.38],[52.46,73.81]],.32],
  [[[47.90,64.42],[50.02,64.67]],.42],
  [[[secondGardenGate[0]-1.30,secondGardenGate[1]-.22],[57.68,99.23],[55.81,99.63],[54.69,100.19],[53.74,100.6],[51.62,101.5],[48.71,102.12],[47.65,102.22]],.40],
  [[[50.44,64.72],[51.49,65.00],[52.66,64.82]],.42],
  [[[49.29,53.92],[51.35,55.76],[53.98,58.01],[55.20,59.54]],.43],
  [[[50.11,65.88],[51.69,69.26],[52.46,73.81]],.31],
  [[[51.69,69.26],[51.98,69.14]],.25],
  [[[51.77,97.07],[52.97,96.89],[54.2,94.4],[55.24,91.51],[56.27,88.57],[57.33,85.07],[58.03,82.71],[57.52,80.35],[55.11,79.87]],.36],
  [[[49.95,79.73],[50.96,79.68],[52.5,79.16],[53.83,79.64],[55.11,79.87]],.32],
  [[[44.47,85.44],[45.52,85.65]],.30],
  [[[46.57,85.8],[47.77,86.14]],.30],
];

const promenades=Object.values(necklaceWalks);

function nearWalk(x:number,z:number,route:Ring,buffer:number){
  for(let i=1;i<route.length;i++){
    const [ax,az]=route[i-1],[bx,bz]=route[i];
    if(x<Math.min(ax,bx)-buffer||x>Math.max(ax,bx)+buffer
        ||z<Math.min(az,bz)-buffer||z>Math.max(az,bz)+buffer)continue;
    const dx=bx-ax,dz=bz-az;
    const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));
    if((x-ax-t*dx)**2+(z-az-t*dz)**2<buffer*buffer)return true;
  }
  return false;
}

const gardenCanopyClearance:[x:number,z:number,radius:number][]=[
  [47.17,49.32,1.36],[60.74,99.54,.71],[46.03,85.73,.68],
  [54.24,83.60,.55],[46.31,102.21,1.33],[58.62,75.13,.48],[52.66,68.89,1.12],
];

export function clearsAdditionalCivicWalks(x:number,z:number,size:number){
  if(x>31&&x<63&&z>47&&z<105)
    return !gardenCanopyClearance.some(([a,b,r])=>Math.hypot(x-a,z-b)<r+size*.46)
      &&!gardenWalks.some(([route,width])=>nearWalk(x,z,route,width*.5+size*.64));
  if(x> -36&&x<231&&z> -365&&z< -66&&(z< -282||x<72))
    return !promenades.some(route=>nearWalk(x,z,route,.36+size*.58));
  return true;
}
