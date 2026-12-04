import type { MapPoint } from './transit-data';

type Crossing={
  path:MapPoint[];kind:'service'|'secondary'|'trunk'|'tertiary';width:number;historic:boolean;rise:number;
};
export const puranaCrossings:Crossing[]=[
  {path:[[-75.39,407.89],[-69.51,424.60]],kind:'service',width:1.07,historic:true,rise:.38},
  {path:[[-74.07,406.89],[-67.90,423.77]],kind:'secondary',width:1.72,historic:false,rise:.31},
];
export const nayaCrossings:Crossing[]=[
  {path:[[118.579,361.937],[121.833,370.142],[126.703,381.746]],kind:'trunk',width:1.18,historic:true,rise:.37},
  {path:[[115.467,364.009],[120.248,380.780]],kind:'trunk',width:1.19,historic:false,rise:.34},
];
export const mgbsRoadCrossings:Crossing[]=[
  {path:[[218.09,306.06],[223.61,310.98]],kind:'tertiary',width:.72,historic:false,rise:.18},
  {path:[[218.76,305.42],[224.44,310.25]],kind:'tertiary',width:.72,historic:false,rise:.18},
];
type Elevation=(x:number,z:number)=>number;

export function bridgeLength(path:MapPoint[]) {
  return path.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-path[i][0],p[1]-path[i][1]),0);
}

export function bridgeDeck(span:Crossing,t:number,elevate:Elevation) {
  const a=span.path[0],b=span.path.at(-1)!;
  return elevate(...a)*(1-t)+elevate(...b)*t+.137+span.rise*Math.sin(Math.PI*t)**2;
}

export function bridgePoint(span:Crossing,t:number,lateral:number):MapPoint {
  const path=span.path;
  let distance=Math.min(1,Math.max(0,t))*bridgeLength(path);
  for(let k=1;k<path.length;k++){
    const [x,z]=path[k-1],[u,v]=path[k],dx=u-x,dz=v-z,length=Math.hypot(dx,dz);
    if(distance>length&&k<path.length-1){distance-=length;continue;}
    const ratio=distance/length;
    return [x+dx*ratio-dz/length*lateral,z+dz*ratio+dx/length*lateral];
  }
  return path[0];
}

export function musiRoadDeck(x:number,z:number,kind:string|undefined,level:number|undefined,elevate:Elevation) {
  if(level!==1)return;
  const crossings=x>217&&x<226&&z>304&&z<312?mgbsRoadCrossings
    :z>=361&&z<=426&&x>=-77&&x<=-65?puranaCrossings
    :z>=361&&z<=426&&x>=113&&x<=128?nayaCrossings:undefined;
  if(!crossings)return;
  let height:number|undefined,nearest=1;
  for(const span of crossings){
    if(span.kind!==kind)continue;
    let distance=0;
    const total=bridgeLength(span.path);
    for(let k=1;k<span.path.length;k++){
      const [a,b]=[span.path[k-1],span.path[k]],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
      const t=((x-a[0])*dx+(z-a[1])*dz)/(l*l);
      const f=Math.max(0,Math.min(1,t)),gap=Math.hypot(x-(a[0]+dx*f),z-(a[1]+dz*f));
      if(t>-.06&&t<1.06&&gap<Math.min(nearest,span.width*.69)){
        nearest=gap;
        height=bridgeDeck(span,(distance+l*f)/total,elevate);
      }
      distance+=l;
    }
  }
  return height;
}

