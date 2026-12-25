import * as T from 'three';
import type { Building } from './region';
import type { Ring } from './site-model-kit';
import { addDistrictRoofDetails } from './district-roofs';
import { buffer } from './map-geometry';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';

type Terrace={building:Building;points:Ring;top:number;height:number;color:number;seed:number;profile:number;shop?:number[]};
type Cell={lots:Terrace[];bounds:T.Box3;mesh?:T.Mesh;contact?:T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>;built?:boolean;last:number;start:number;fade:SiteCoverage};
const cells=new WeakMap<T.Group,Map<number,Cell>>();
const size=20;

// Defer geometry until street zoom. Store references to the same rings as
// the wall mesh, so corrected parcels and retired footprints stay in sync.
export function rememberTerrace(group:T.Group,building:Building,points:Ring,x:number,z:number,
  top:number,height:number,roof:T.Color,seed:number,profile:number,shop?:number[]) {
  if(points.length<4||points.length>13||building.holes?.length||height<.30)return;
  const col=Math.floor(x/size),row=Math.floor(z/size),key=row*4096+col;
  let grid=cells.get(group);
  if(!grid)cells.set(group,grid=new Map());
  let cell=grid.get(key);
  if(!cell){
    cell={lots:[],last:0,start:0,fade:{value:0},bounds:new T.Box3()};
    grid.set(key,cell);
  }
  const {min,max}=cell.bounds;
  for(const [u,v] of points){
    min.x=Math.min(min.x,u);min.z=Math.min(min.z,v);
    max.x=Math.max(max.x,u);max.z=Math.max(max.z,v);
  }
  min.y=Math.min(min.y,top);max.y=Math.max(max.y,top+.3);
  cell.lots.push({building,points,top,height,color:roof.getHex(T.LinearSRGBColorSpace),seed,profile,shop});
}

// A short, soft contact edge stays on the ground at night and during
// gestures. Use the footprint itself, never a rectangular shadow decal.
function contactEdge(points:Ring,shop:number[]|undefined,ground:(x:number,z:number)=>number,vertices:number[],rgba:number[],indices:number[]){
  const base=vertices.length/3;
  const end=base+2*(points.length+(shop?2:0));
  for(let i=0;i<points.length;i++){
    const [x,z]=points[i],a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length];
    const ax=x-a[0],az=z-a[1],bx=b[0]-x,bz=b[1]-z;
    const u=.125/Math.max(.2,Math.hypot(ax,az)),v=.125/Math.max(.2,Math.hypot(bx,bz));
    const y=ground(x,z)+.016;
    // Only used for convex quads. The sum of the edge normals points outwards.
    const sign=ax*bz-az*bx<0?1:-1;
    const nx=az*u+bz*v,nz=ax*u+bx*v;
    const scale=.142/Math.max(.142,Math.hypot(nx,nz));
    const ox=x-sign*nx*scale,oz=z+sign*nz*scale;
    vertices.push(x,y,z,ox,ground(ox,oz)+.016,oz);
    rgba.push(.015,.045,.14,1,.015,.045,.14,0);
    if(points[i]===shop){
      // A narrow pool only along the middle of the actual shop edge.
      // Two extra pairs in the existing strip, always beneath pavement.
      for(const t of [.23,.77]){
        const sx=x+t*bx,sz=z+t*bz;
        const ux=sx-sign*bz*v*2.6,uz=sz+sign*bx*v*2.6;
        vertices.push(sx,ground(sx,sz)+.016,sz,ux,ground(ux,uz)+.016,uz);
        rgba.push(1,1,1,.68,1,1,1,0);
      }
    }
  }
  for(let j=base;j<end;j+=2){
    const k=j+2===end?base:j+2;
    indices.push(j,j+1,k,k,j+1,k+1);
  }
}

function build(cell:Cell,group:T.Group,ground:(x:number,z:number)=>number){
  const vertices:number[]=[],rgba:number[]=[],indices:number[]=[];
  const positions:number[]=[],colors:number[]=[],facades:number[]=[],roof=new T.Color();
  let count=0;
  // Larger roofs are legible first. A deterministic tie-break keeps the
  // distribution independent of the source file's record order.
  cell.lots.sort((a,b)=>b.height-a.height||a.seed-b.seed);
  for(const lot of cell.lots){
    const start=positions.length;
    addDistrictRoofDetails(positions,colors,facades,lot.points,0,lot.top,
      roof.setHex(lot.color,T.LinearSRGBColorSpace),lot.seed,undefined,lot.building,lot.height,lot.profile);
    if(positions.length===start)continue;
    if(lot.points.length===4)contactEdge(lot.points,lot.shop,ground,vertices,rgba,indices);
    if(++count===36)break;
  }
  cell.built=true;
  if(!positions.length)return;
  // Match the district overview shader that is already linked at tile load.
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  applySiteCoverage(material,cell.fade,true);
  cell.mesh=new T.Mesh(buffer(positions,colors),material);
  cell.mesh.matrixAutoUpdate=false;
  group.add(cell.mesh);
  if(indices.length){
    const strip=new T.BufferGeometry();
    strip.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    strip.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
    strip.setIndex(indices);
    const shade=new T.MeshBasicMaterial({color:0x202735,vertexColors:true,side:T.DoubleSide,transparent:true,
      depthWrite:false,toneMapped:false,forceSinglePass:true});
    cell.contact=new T.Mesh(strip,shade);
    cell.contact.matrixAutoUpdate=false;
    group.add(cell.contact);
  }
}

// A single pending cell wins across all visible tiles. Recently visible
// meshes stay warm on reverse zoom, within a bounded GPU budget.
export class StreetTerraces {
  private active=new Map<Cell,T.Group>();
  private candidate?:Cell;
  private owner?:T.Group;
  private distance=Infinity;
  consider(group:T.Group,frustum:T.Frustum,target:T.Vector3,time:number) {
    const grid=cells.get(group);
    if(!grid)return;
    for(const cell of grid.values()){
      if(!frustum.intersectsBox(cell.bounds))continue;
      cell.last=time;
      if(cell.built)continue;
      const {min,max}=cell.bounds;
      const d=(min.x+max.x-2*target.x)**2+(min.z+max.z-2*target.z)**2;
      if(d<this.distance){
        this.distance=d;this.candidate=cell;this.owner=group;
      }
    }
  }
  update(time:number,span:number,busy:boolean,ground:(x:number,z:number)=>number,night=0) {
    const candidate=this.candidate;
    if(candidate&&this.owner&&!busy){
      build(candidate,this.owner,ground);
      candidate.start=time;
      if(candidate.mesh)this.active.set(candidate,this.owner);
    }
    this.candidate=undefined;this.owner=undefined;this.distance=Infinity;
    let changing=!!candidate&&!busy;
    const amount=1-T.MathUtils.smoothstep(span,42,84);
    for(const [cell,group] of this.active){
      const mesh=cell.mesh!;
      mesh.visible=cell.last===time&&amount>0;
      if(cell.contact)cell.contact.visible=mesh.visible;
      if(mesh.visible){
        const age=time-cell.start;
        cell.fade.value=amount*T.MathUtils.smoothstep(age,0,170);
        mesh.visible=cell.fade.value>0;
        if(cell.contact){
          const material=cell.contact.material;
          material.opacity=.58*cell.fade.value;
          material.color.setRGB(.016+night*.72,.022+night*.33,.036+night*.09);
        }
        if(age<170)changing=true;
      }else if(time-cell.last>2200||this.active.size>36){
        if(cell.contact){
          group.remove(cell.contact);
          cell.contact.geometry.dispose();
          cell.contact.material.dispose();
          cell.contact=undefined;
        }
        group.remove(mesh);
        mesh.geometry.dispose();
        (mesh.material as T.Material).dispose();
        cell.mesh=undefined;cell.built=false;
        this.active.delete(cell);
      }
    }
    return changing;
  }
}
