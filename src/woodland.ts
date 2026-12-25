import { pointInPolygon, seededRandom } from './geo.mjs';
import type { MapPolygon } from './region';

// A reserve may span several tiles even though its survey is stored in just
// one. Index the shared outline once, including any unplanted interior rings.
type Stand={area:MapPolygon;left:number;right:number;top:number;bottom:number};
export function woodlandIndex(areas:MapPolygon[],size:number){
  const tiles=new Map<string,Stand[]>();
  for(const area of areas){
    if(area.line||area.p.length<3||(area.k!=='wood'&&area.k!=='forest'))continue;
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(const [x,z] of area.p){
      left=Math.min(left,x);right=Math.max(right,x);
      top=Math.min(top,z);bottom=Math.max(bottom,z);
    }
    const stand={area,left,right,top,bottom};
    for(let u=Math.floor(left/size);u<Math.ceil(right/size);u++){
      for(let v=Math.floor(top/size);v<Math.ceil(bottom/size);v++){
        const key=u+'_'+v;
        const list=tiles.get(key);
        if(list)list.push(stand);
        else tiles.set(key,[stand]);
      }
    }
  }
  return tiles;
}

// Sample a staggered world grid. Jitter belongs to the cell, not the tile,
// so the edge neither doubles up nor opens a seam when a neighbour loads.
export function* plantWoodland(stands:Stand[],west:number,north:number,size:number,
  points:{x:number;z:number;s:number;kind:string}[]){
  const dx=3.28,dz=2.94;
  let work=0;
  for(const {area,left,right,top,bottom} of stands){
    const x0=Math.max(west,left),x1=Math.min(west+size,right);
    const z0=Math.max(north,top),z1=Math.min(north+size,bottom);
    for(let j=Math.floor(z0/dz)-1;j<=Math.ceil(z1/dz);j++){
      for(let i=Math.floor(x0/dx)-1;i<=Math.ceil(x1/dx);i++){
        if(++work%384===0)yield;
        const rand=seededRandom(Math.imul(i,73856093)^Math.imul(j,19349663)^87283);
        const x=(i+(j&1)*.5+(rand()-.5)*.73)*dx,z=(j+(rand()-.5)*.76)*dz;
        if(x<x0||x>=x1||z<z0||z>=z1||!pointInPolygon(x,z,area.p)
          ||area.holes?.some(ring=>pointInPolygon(x,z,ring)))continue;
        const s=1.73+rand()*.98;
        points.push({x,z,s,kind:'grove'});
      }
    }
  }
}
