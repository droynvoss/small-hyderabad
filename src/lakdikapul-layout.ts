import { pointInPolygon } from './geo.mjs';
import type { Road } from './region';
import type { Ring } from './site-model-kit';

export const auditoriumCourt:Ring=[
  [19.67,20.48],[22.12,17.57],[24.62,17.00],[27.41,19.04],[27.01,23.59],[22.83,23.27],[20.59,22.57],
];
export const auditoriumWalk:Ring=[
  [22.7,22.32],[23.92,22.74],[25.7,22.8],[26.65,22.15],[26.3,20.8],[24.04,20.64],[22.06,20.94],
];
export const eastWalks:Ring[]=[
  [[9.56,20.07],[10.99,21.08],[12.22,21.7],[14.03,22.31],[18.1,22.94],[20.75,23.39],[22.48,23.68]],
  [[14.14,25.39],[18.47,26.09],[22.2,26.66],[25.65,27.16],[27.72,27.93],[30.14,28.44],[33.4,30.19],[36.43,33.85]],
  [[38.64,34.94],[42.14,39.24],[46.4,44.89]],
];
export const westWalks:Ring[]=[
  [[-2.4,8.27],[.41,10.58],[2.14,12.46],[4.35,14.92],[6.31,17.06]],
  [[-9.12,14.34],[-10.45,15.37],[-13.9,18.14],[-17.58,21.37],[-19.74,23.37]],
  [[-21.81,22.47],[-20.28,21.24],[-17.51,19.02]],
];

export const mmtsApproach:Ring=[[-15.28,12.93],[-13.3,12.17],[-12.35,11.88],[-10.32,10.24]];

export function auditoriumPavementCut(road:Road) {
  if((road.k!=='service'&&road.k!=='footway')||road.y||
    !road.p.some(([x,z])=>x>19&&x<27.5&&z>17&&z<24))return;
  return (x:number,z:number)=>pointInPolygon(x,z,auditoriumCourt);
}

export function mmtsFootbridgePavementCut(road:Road) {
  if(road.k==='footway'&&road.y===1&&
    road.p.some(([x,z])=>x===-20.06&&z===12.3)&&road.p.some(([x,z])=>x===-17.58&&z===10.51))
    return ()=>true;
}

const bridgeNodes=new Set([
  '-9.88,11.89','-13.44,14.33','-16.63,16.76',
  '-12.41,15.55','-15.74,18.3','-20.67,21.51',
]);

export function lakdikapulBridgeLift(x:number,z:number) {
  const along=Math.abs(-.800*(x+14.9)+.600*(z-16.4));
  const ramp=Math.max(0,Math.min(1,(along-1.35)/9.2));
  return .69*(1-ramp*ramp*(3-2*ramp));
}

export function lakdikapulRoadLift(x:number,z:number,road:{k?:string;p:readonly (readonly number[])[]}) {
  if(x< -28||x> -4||z<8||z>26||road.k!=='trunk')return;
  if(!bridgeNodes.has(road.p[0].join(','))&&!bridgeNodes.has(road.p.at(-1)!.join(',')))return;
  return lakdikapulBridgeLift(x,z);
}

export const bridgeEdges:Ring[]=[
  [[-12.10,12.53],[-13.90,13.78],[-17.25,16.33],[-18.86,17.56]],
  [[-11.92,16.05],[-14.01,17.78],[-15.48,18.87],[-17.02,19.95]],
];

const clearancePaths=[auditoriumWalk,mmtsApproach,...eastWalks,...westWalks];
export function clearsLakdikapulWalks(x:number,z:number,size:number) {
  if(x< -24||x>49||z<6||z>47)return true;
  const margin=.13+size*.52;
  for(const path of clearancePaths)for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i],dx=c-a,dz=d-b;
    if(x<Math.min(a,c)-margin||x>Math.max(a,c)+margin||z<Math.min(b,d)-margin||z>Math.max(b,d)+margin)continue;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    if((a+t*dx-x)**2+(b+t*dz-z)**2<margin**2)return false;
  }
  return true;
}
