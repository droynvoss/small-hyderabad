import { smoothRoad } from './road-layout.mjs';
import type { Road } from './region';

export function fitCanopiesNearRoads(roads:Road[],widthOf:(road:Road)=>number) {
  const cellSize=8;
  type Edge={a:number;b:number;dx:number;dz:number;squared:number;buffer:number};
  const cells=new Map<number,Edge[]>();
  for(const road of roads){
    if(road.k==='construction'||road.k==='proposed'||road.y)continue;
    const width=widthOf(road),buffer=width*.5+.09;
    const path=smoothRoad(road.p,width);
    for(let i=0;i+1<path.length;i++){
      const [x,z]=path[i+1];
      const [a,b]=path[i],dx=x-a,dz=z-b,squared=dx*dx+dz*dz;
      if(!squared)continue;
      const margin=buffer+1.5;
      const edge={a,b,dx,dz,squared,buffer};
      const west=Math.floor((Math.min(a,x)-margin)/cellSize),east=Math.floor((Math.max(a,x)+margin)/cellSize);
      const north=Math.floor((Math.min(b,z)-margin)/cellSize),south=Math.floor((Math.max(b,z)+margin)/cellSize);
      for(let col=west;col<=east;col++)for(let row=north;row<=south;row++){
        const id=col*65536+row;
        const edges=cells.get(id);
        if(edges)edges.push(edge);
        else cells.set(id,[edge]);
      }
    }
  }
  return (x:number,z:number,radius:number)=>{
    for(const edge of cells.get(Math.floor(x/cellSize)*65536+Math.floor(z/cellSize))??[]){
      const t=Math.max(0,Math.min(1,((x-edge.a)*edge.dx+(z-edge.b)*edge.dz)/edge.squared));
      const dx=x-edge.a-edge.dx*t,dz=z-edge.b-edge.dz*t;
      const distanceSq=dx*dx+dz*dz,reach=radius+edge.buffer;
      if(distanceSq<reach*reach)radius=Math.sqrt(distanceSq)-edge.buffer;
      if(radius<=0)return 0;
    }
    return radius;
  };
}
