import { pointInPolygon } from './geo.mjs';
import type { Building } from './region';

const cellSize=8;
const coordinate=(x:number)=>Math.floor(x/cellSize);
type Footprint={p:number[][];holes:number[][][];west:number;east:number;north:number;south:number;roof:number};

function edgeDistance(x:number,z:number,ring:number[][],best:number) {
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[j],b=ring[i],dx=b[0]-a[0],dz=b[1]-a[1],length=dx*dx+dz*dz;
    if(!length)continue;
    const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/length));
    const sx=x-a[0]-dx*t,sz=z-a[1]-dz*t;
    best=Math.min(best,sx*sx+sz*sz);
  }
  return best;
}

/** Look up the same building outlines the tile renderer mounts. */
export class RoadClearance {
  private cells=new Map<number,Map<number,Footprint[]>>();
  private elevationAt:(x:number,z:number)=>number;

  constructor(buildings:Building[],elevationAt:(x:number,z:number)=>number) {
    this.elevationAt=elevationAt;
    this.add(buildings);
  }

  add(buildings:Building[]) {
    for(const building of buildings){
      const {p}=building;
      if(p.length<3)continue;
      let west=Infinity,east=-Infinity,north=Infinity,south=-Infinity;
      for(const [x,z] of p){west=Math.min(west,x);east=Math.max(east,x);north=Math.min(north,z);south=Math.max(south,z);}
      const h=building.h||building.estimatedHeight||.5;
      const roof=this.elevationAt((west+east)/2,(north+south)/2)+h+.13;
      const outline={p,holes:building.holes??[],west,east,north,south,roof};
      for(let j=coordinate(north-2);j<=coordinate(south+2);j++){
        let row=this.cells.get(j);
        if(!row)this.cells.set(j,row=new Map());
        for(let i=coordinate(west-2);i<=coordinate(east+2);i++){
          const cell=row.get(i);
          if(cell)cell.push(outline);else row.set(i,[outline]);
        }
      }
    }
  }

  nearbyDistance(x:number,z:number,y:number,best:number) {
    let squared=best*best;
    const cell=this.cells.get(coordinate(z))?.get(coordinate(x));
    if(!cell)return best;
    for(const building of cell){
      if(y>building.roof||x<building.west-best||x>building.east+best||z<building.north-best||z>building.south+best)continue;
      const inside=pointInPolygon(x,z,building.p);
      if(inside){
        const courtyard=building.holes.find(ring=>pointInPolygon(x,z,ring));
        if(!courtyard)return 0;
        squared=edgeDistance(x,z,courtyard,squared);
      }else squared=edgeDistance(x,z,building.p,squared);
    }
    return Math.sqrt(squared);
  }
}
