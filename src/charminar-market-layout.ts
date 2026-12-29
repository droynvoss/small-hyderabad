import paths from './old-city-paths.json';
import type { Ring } from './site-model-kit';
import type { MapPoint } from './transit-data';

type Edge = [MapPoint, MapPoint];
type Route = { points:Ring; market:boolean };
export type MarketStation = {
  center:MapPoint;
  normal:MapPoint;
  width:[number,number];
  distance:number;
};

export const pedestrianAprons:Ring[]=[
  [[100.7,485.23],[104.46,485.37],[102.45,490.96],[100.81,500.05],[100.04,500.51],
    [97.78,500.25],[99.87,490.75],[100.68,487.74]],
  [[105.22,482.63],[112.29,484.02],[112.07,485.08],[105.16,483.91]],
  [[103.06,477.36],[104.02,477.62],[104.69,480.68],[102.4,480.08],[101.23,480.15]],
];

export const marketPlaza=paths.circle as Ring;
export const marketPlazaHeight=.148;
export const marketLaneHeight=.137;
export const kamanLaneHeight=.139;
export const gulzarLanding=[106.19,462.53] as MapPoint;

export const routePaint={
  plaza:'#c2ae8f', bazaar:'#c6a07a', bazaarEdge:'#926551',
  kaman:'#ab9b83', roadway:'#827a6c', kerb:'#b8a085',
};

export const marketRoutes:Route[]=[
  {points:[...paths.bazaar as Ring,[99.56,482.42]],market:true},
  {points:[[102.68,479.74],[103.02,478.13],...paths.kamanRoad.slice(0,4) as Ring,[106.18,463.54]],market:false},
];

export const roadwayAt=(z:number)=>z<473.56;

export function marketFootprintEdges(parts:readonly {p:number[][]}[]):Edge[] {
  return parts.filter(({p})=>p.some(([x,z])=>x>72&&x<109&&z>462&&z<485))
    .flatMap(({p})=>p.slice(1).map((point,i):Edge=>[p[i] as MapPoint,point as MapPoint]));
}

function clearWidth([x,z]:MapPoint,[nx,nz]:MapPoint,max:number,edges:Edge[]) {
  let nearest=max+.04;
  for(const [[ax,az],[bx,bz]] of edges){
    if(Math.min(ax,bx)>x+nearest||Math.max(ax,bx)<x-nearest||
      Math.min(az,bz)>z+nearest||Math.max(az,bz)<z-nearest)continue;
    const dx=bx-ax,dz=bz-az,det=nx*dz-nz*dx;
    if(Math.abs(det)<.00001)continue;
    const crossDistance=((ax-x)*dz-(az-z)*dx)/det;
    const along=((ax-x)*nz-(az-z)*nx)/det;
    if(crossDistance>0&&crossDistance<nearest&&along>=0&&along<=1)nearest=crossDistance;
  }
  return Math.max(.11,nearest-.04);
}

export function marketRouteStations({points,market}:Route,edges:Edge[]):MarketStation[] {
  const sampled:MapPoint[]=[points[0]];
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[endX,endZ]=points[i];
    const parts=Math.max(1,Math.ceil(Math.hypot(endX-x,endZ-z)/(market?.69:.71)));
    for(let step=1;step<=parts;step++){
      const t=step/parts;
      sampled.push([x+(endX-x)*t,z+(endZ-z)*t]);
    }
  }
  let distance=0;
  return sampled.map((center,i)=>{
    const before=sampled[Math.max(0,i-1)],after=sampled[Math.min(sampled.length-1,i+1)];
    const dx=after[0]-before[0],dz=after[1]-before[1],length=Math.hypot(dx,dz);
    const normal:MapPoint=[-dz/length,dx/length];
    distance+=Math.hypot(center[0]-before[0],center[1]-before[1]);
    const gateClearance=Math.max(0,1-Math.abs(center[1]-473.45)/1.35);
    const cap=market?.68:(roadwayAt(center[1])?1.04:.85)-gateClearance*.48;
    return {center,normal,distance,width:[
      clearWidth(center,[-normal[0],-normal[1]],cap,edges),
      clearWidth(center,normal,cap,edges),
    ]};
  });
}

export function atMarketStation(station:MarketStation,lateral:number):MapPoint {
  return [
    station.center[0]+station.normal[0]*lateral,
    station.center[1]+station.normal[1]*lateral,
  ];
}
