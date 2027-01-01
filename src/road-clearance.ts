import { pointInPolygon } from './geo.mjs';
import type { Building, Road } from './region';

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
  // Only walls that survived campus replacement and actually reached
  // the renderer should receive a shadow or shop threshold.
  private drawn=new WeakMap<number[][],number[]|null>();
  private homes=new WeakSet<number[][]>();
  revision=0;
  recordWall(ring:number[][],front?:number[],home=false){
    if(home)this.homes.add(ring);else this.homes.delete(ring);
    this.drawn.set(ring,front??null);
    this.revision++;
  }

  private cells=new Map<number,Map<number,Footprint[]>>();
  private elevationAt:(x:number,z:number)=>number;

  readonly frontages?:Road[];
  constructor(buildings:Building[],elevationAt:(x:number,z:number)=>number,frontages?:Road[]) {
    this.frontages=frontages;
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

  *outlines(west:number,north:number,east:number,south:number){
    // Keep the same footprint order as plot collision checks. Reuse the
    // result object within a pass, so a dense block creates no per-wall garbage.
    const next={ring:[] as number[][],front:null as number[]|null,home:false};
    for(const ring of this.footprints(west,north,east,south)){
      const front=this.drawn.get(ring);
      if(front===undefined)continue;
      next.ring=ring;
      next.front=front;
      next.home=this.homes.has(ring);
      yield next;
    }
  }

  // Include outlines whose close-detail geometry hasn't arrived yet so a
  // planted entrance cannot occupy a future building. Visit each only once.
  forEachFootprint(west:number,north:number,east:number,south:number,visit:(ring:number[][])=>void){
    for(const ring of this.footprints(west,north,east,south))visit(ring);
  }

  private *footprints(west:number,north:number,east:number,south:number){
    const left=coordinate(west),top=coordinate(north);
    for(let j=top;j<=coordinate(south);j++){
      const row=this.cells.get(j);
      if(!row)continue;
      for(let i=left;i<=coordinate(east);i++){
        const cell=row.get(i);
        if(!cell)continue;
        for(const b of cell){
          if(i!==Math.max(left,coordinate(b.west-2))||j!==Math.max(top,coordinate(b.north-2)))continue;
          if(b.east<west||b.west>east||b.south<north||b.north>south)continue;
          yield b.p;
        }
      }
    }
  }

  // One distance query clears all three points in open space. At turns
  // and narrow doorways retain the exact two bumper checks.
  vehicleFits(x:number,z:number,y:number,w:number,dx:number,dz:number){
    const radius=w+Math.abs(dx)+Math.abs(dz);
    const distance=this.nearbyDistance(x,z,y,Math.min(radius,2));
    if(distance>=radius)return true;
    return distance>=w&&this.nearbyDistance(x+dx,z+dz,y,w)>=w&&this.nearbyDistance(x-dx,z-dz,y,w)>=w;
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
