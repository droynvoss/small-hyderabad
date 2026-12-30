import type { Object3D } from 'three';
import { pointInPolygon } from './geo.mjs';
import type { RoadClearance } from './road-clearance';

// The midpoint and outward unit normal belong to the wall, not the kerb.
// Include the outer faces of all posts and coping in half and depth.
export type PlotRect={cx:number;cz:number;nx:number;nz:number;half:number;depth:number};
type Excluded=(x:number,z:number)=>boolean;
type Roads=(x:number,z:number,radius:number)=>number;
type Tree={x:number;z:number;s:number;kind:string};
type ParcelTile={
  streetBounds:number[];
  roadClearance:RoadClearance;
  sidewalks:{distanceToRoad:Roads;exclusions:()=>Excluded};
  style:{trees:Object3D;lights?:Object3D;kbr?:{trees:Tree[]}};
};

// Clip each polygon edge in plot coordinates. A centre or corner test
// alone misses both narrow wings and old sheds wholly inside the yard.
// The back can meet the host wall, but never ignore a return on that wall.
function cutsPlot({cx,cz,nx,nz,half,depth}:PlotRect,ring:number[][]) {
  const limit=half+.025,front=depth+.025,back=.00001;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const x=ring[j][0]-cx,z=ring[j][1]-cz,u=ring[i][0]-cx,v=ring[i][1]-cz;
    const a=x*nx+z*nz,b=u*nx+v*nz;
    if((a<back&&b<back)||(a>front&&b>front))continue;
    const left=z*nx-x*nz,right=v*nx-u*nz;
    if((left< -limit&&right< -limit)||(left>limit&&right>limit))continue;
    if(b===a||left===right)return true;
    const p=(back-a)/(b-a),q=(front-a)/(b-a);
    const s=(-limit-left)/(right-left),t=(limit-left)/(right-left);
    if(Math.max(0,Math.min(p,q),Math.min(s,t))<=Math.min(1,Math.max(p,q),Math.max(s,t)))return true;
  }
  return pointInPolygon(cx+nx*depth*.5,cz+nz*depth*.5,ring);
}

// Reuse the tile's fitted, smoothed pavement index. Accept a patch only
// when its entire circumscribed disk clears every paved strip. Split near
// bends and junctions rather than leaving untested gaps between probes.
function clearOfRoads(road:Roads,x:number,z:number,nx:number,nz:number,w:number,h:number,steps=7):boolean{
  const radius=Math.sqrt(w*w+h*h);
  const clearance=road(x,z,Math.min(1.5,radius));
  if(clearance>=radius)return true;
  if(!steps||(clearance<1.5&&clearance<=Math.min(w,h)))return false;
  if(w>h){
    w*=.5;
    return clearOfRoads(road,x-w*nz,z+w*nx,nx,nz,w,h,steps-1)&&
      clearOfRoads(road,x+w*nz,z-w*nx,nx,nz,w,h,steps-1);
  }
  h*=.5;
  return clearOfRoads(road,x+h*nx,z+h*nz,nx,nz,w,h,steps-1)&&
    clearOfRoads(road,x-h*nx,z-h*nz,nx,nz,w,h,steps-1);
}

// Index once per loaded tile. Reuse through close-up redraws and zooms.
const treeCells=new WeakMap<Tree[],Map<number,Tree[]>>();
const cell=(x:number)=>Math.floor(x/4);
function treeIndex(trees:Tree[]){
  const cached=treeCells.get(trees);
  if(cached)return cached;
  const cells=new Map<number,Tree[]>();
  for(const t of trees){
    const key=cell(t.x)*65536+cell(t.z),list=cells.get(key);
    if(list)list.push(t);else cells.set(key,[t]);
  }
  treeCells.set(trees,cells);
  return cells;
}

const excluded=new WeakMap<ParcelTile['sidewalks'],Excluded>();

/** One reservation list per street drawing pass, shared across tile edges. */
export class PlotClearance {
  private readonly claims:number[][][]=[];
  private readonly sources:ParcelTile[]=[];
  constructor(tiles:readonly Object3D[]){
    for(const {userData} of tiles){
      if(userData.streetBounds&&userData.roadClearance&&userData.sidewalks)
        this.sources.push(userData as ParcelTile);
    }
  }

  // Expand a clear forecourt to a complete lot only when every side
  // fits. Never trace a detour around a neighbouring building. The owner
  // is identified by reference, so a second footprint within it still vetoes.
  enclose(plot:PlotRect,owner:number[][],ground:(x:number,z:number)=>number,garden=false){
    const {cx,cz,nx,nz,half,depth}=plot;
    let rear=0,width=half;
    for(const [x,z] of owner){
      const u=(z-cz)*nx-(x-cx)*nz,v=(x-cx)*nx+(z-cz)*nz;
      if(v>.00001)return;
      rear=Math.max(rear,-v);
      width=Math.max(width,Math.abs(u));
    }
    if(rear<.35||rear>3.8||width>1.9||width>half*1.5)return;
    // First try a planted strip, then a compact perimeter. Both footprints
    // must clear every other building, street, tree and reserved front yard.
    const floor=ground(cx,cz);
    attempt: for(let k=garden?1:0;k>=0;k--){
      const back=rear+(k?.39:.11),w=width+(k?.265:.09);
      for(const a of [-w,w])for(const b of [-back,-back*.5,0,depth]){
        if(Math.abs(ground(cx+nx*b-nz*a,cz+nz*b+nx*a)-floor)>.14)continue attempt;
      }
      const lot={cx:cx-back*nx,cz:cz-back*nz,nx,nz,half:w,depth:depth+back};
      if(!this.clear(lot,owner))continue;
      this.reserve(lot);
      return k?{half:w,back,garden:true}:{half:w,back};
    }
  }

  // Query actual reserved space for vendors, vehicles and walking paths.
  occupied(x:number,z:number,r:number){
    return this.lots.some(p=>{
      const u=x-p.cx,v=z-p.cz,along=u*p.nx+v*p.nz;
      return along>=-r&&along<=p.depth+r&&Math.abs(v*p.nx-u*p.nz)<=p.half+r;
    });
  }
  // Separating axes for a walking segment and a padded oriented plot.
  // One pass over the lots, independent of the length of the walk.
  blocksWalk({x,z,dx,dz,half}:{x:number;z:number;dx:number;dz:number;half:number},r:number){
    for(const p of this.lots){
      const a=p.half+r,b=p.depth*.5+r;
      const u=x-p.cx-p.nx*p.depth*.5,v=z-p.cz-p.nz*p.depth*.5;
      const along=Math.abs(dx*p.nx+dz*p.nz),across=Math.abs(dx*p.nz-dz*p.nx);
      if(Math.abs(u*p.nx+v*p.nz)>b+half*along||Math.abs(v*p.nx-u*p.nz)>a+half*across)continue;
      if(Math.abs(v*dx-u*dz)<=a*along+b*across)return true;
    }
    return false;
  }
  private readonly lots:PlotRect[]=[];

  clear(plot:PlotRect,owner?:number[][]){
    const {cx,cz,nx,nz,half,depth}=plot;
    if(!(half>0&&depth>0&&Number.isFinite(cx+cz+half+depth)&&Math.abs(nx*nx+nz*nz-1)<.00001))return false;
    const h=depth*.5,x=cx+nx*h,z=cz+nz*h;
    const dx=Math.abs(nz)*half+Math.abs(nx)*h+.03,dz=Math.abs(nx)*half+Math.abs(nz)*h+.03;
    const w=x-dx,e=x+dx,n=z-dz,s=z+dz;
    let covered=false;
    for(const {streetBounds:[west,north,east,south],roadClearance,style,sidewalks} of this.sources){
      if(west>e+2||north>s+2||east<w-2||south<n-2)continue;
      // Do not guess the other half of a parcel beyond a streamed tile.
      if(w>=west&&e<=east&&n>=north&&s<=south)covered=true;
      let blocked=false;
      roadClearance.forEachFootprint(w,n,e,s,ring=>{
        if(!blocked&&ring!==owner&&cutsPlot(plot,ring))blocked=true;
      });
      if(blocked||!clearOfRoads(sidewalks.distanceToRoad,x,z,nx,nz,half,h))return false;
      for(const p of style?.lights?.userData.poles??[]){
        const u=p.x-x,v=p.z-z;
        if(Math.abs(u*nx+v*nz)<h+.09&&Math.abs(v*nx-u*nz)<half+.09)return false;
      }
      for(const trunks of [style?.trees?.userData.trunks,style?.kbr?.trees]){
        if(!trunks?.length)continue;
        const cells=treeIndex(trunks);
        for(let i=cell(w-.3);i<=cell(e+.3);i++)for(let j=cell(n-.3);j<=cell(s+.3);j++){
          const list=cells.get(i*65536+j);
          if(!list)continue;
          for(const t of list){
            const u=t.x-x,v=t.z-z;
            const r=t.kind==='verge'?.3:Math.min(.26,.065+t.s*.22);
            if(Math.abs(u*nx+v*nz)<h+r&&Math.abs(v*nx-u*nz)<half+r)return false;
          }
        }
      }
      let test=excluded.get(sidewalks);
      if(!test){test=sidewalks.exclusions();excluded.set(sidewalks,test);}
      // The site masks include a .16 skirt. Keep half a sampling diagonal
      // smaller than that, including in the middle of a rotated parcel.
      const across=Math.ceil(2*half/.22),along=Math.ceil(depth/.22);
      for(let i=0;i<=across;i++){
        const t=half*(2*i/across-1);
        for(let j=0;j<=along;j++){
          const u=depth*j/along;
          if(test(cx+nx*u-nz*t,cz+nz*u+nx*t))return false;
        }
      }
    }
    return covered&&!this.claims.some(ring=>cutsPlot(plot,ring));
  }

  claim(plot:PlotRect){
    if(!this.clear(plot))return false;
    this.reserve(plot);
    return true;
  }

  private reserve(plot:PlotRect){
    this.lots.push(plot);
    const {cx,cz,nx,nz,half,depth}=plot;
    const corner=(t:number,u:number)=>[cx+nx*u-nz*t,cz+nz*u+nx*t];
    this.claims.push([corner(-half,0),corner(half,0),corner(half,depth),corner(-half,depth)]);
  }
}
