import * as T from 'three';
import type { Building } from './region';
import type { Ring } from './site-model-kit';
import { addDistrictRoofDetails } from './district-roofs';
import { addStreetBays } from './street-bays';
import { buffer } from './map-geometry';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';

type Terrace={building:Building;points:Ring;top:number;height:number;color:number;seed:number;profile:number;floors:number;front?:number[]};
type Cell={lots:Terrace[];bounds:T.Box3;mesh?:T.Mesh;built?:boolean;last:number;start:number;fade:SiteCoverage};
const cells=new WeakMap<T.Group,Map<number,Cell>>();
const size=20;

// Defer geometry until street zoom. Store references to the same rings as
// the wall mesh, so corrected parcels and retired footprints stay in sync.
export function rememberTerrace(group:T.Group,building:Building,points:Ring,x:number,z:number,
  top:number,height:number,roof:T.Color,seed:number,profile:number,floors=1,front?:number[]) {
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
  min.y=Math.min(min.y,top-height-.26);max.y=Math.max(max.y,top+.3);
  cell.lots.push({building,points,top,height,color:roof.getHex(T.LinearSRGBColorSpace),seed,profile,floors,front});
}

// The wall shader and sun projection own ground shading. A separate outline
// sampled at terrain height can float across windows on sloping lots.
function* build(cell:Cell,group:T.Group){
  const positions:number[]=[],colors:number[]=[],facades:number[]=[],roof=new T.Color();
  let count=0,visited=0;
  // Larger roofs are legible first. A deterministic tie-break keeps the
  // distribution independent of the source file's record order.
  cell.lots.sort((a,b)=>b.height-a.height||a.seed-b.seed);
  for(const lot of cell.lots){
    if(++visited%6===0)yield;
    const start=positions.length;
    addDistrictRoofDetails(positions,colors,facades,lot.points,0,lot.top,
      roof.setHex(lot.color,T.LinearSRGBColorSpace),lot.seed,undefined,lot.building,lot.height,lot.profile);
    addStreetBays(positions,colors,lot.points,lot.building,lot.top,lot.height,lot.floors,lot.seed,lot.front,group.userData.roadClearance);
    if(positions.length===start)continue;
    if(++count===46)break;
  }
  cell.built=true;
  if(!positions.length)return;
  // Match the district overview shader that is already linked at tile load.
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  applySiteCoverage(material,cell.fade,true);
  cell.mesh=new T.Mesh(buffer(positions,colors),material);
  cell.mesh.matrixAutoUpdate=false;
  group.add(cell.mesh);

}

// A single pending cell wins across all visible tiles. Recently visible
// meshes stay warm on reverse zoom, within a bounded GPU budget.
export class StreetTerraces {
  constructor(private readonly prepare?:(mesh:T.Mesh)=>void){}
  private active=new Map<Cell,T.Group>();
  private candidate?:Cell;
  private owner?:T.Group;
  private distance=Infinity;
  private partial?:{cell:Cell;steps:ReturnType<typeof build>};
  consider(group:T.Group,frustum:T.Frustum,target:T.Vector3,time:number) {
    const grid=cells.get(group);
    if(!grid)return;
    for(const cell of grid.values()){
      if(!frustum.intersectsBox(cell.bounds))continue;
      cell.last=time;
      if(cell.built)continue;
      const {min,max}=cell.bounds;
      const d=cell===this.partial?.cell?-1:(min.x+max.x-2*target.x)**2+(min.z+max.z-2*target.z)**2;
      if(d<this.distance){
        this.distance=d;
        this.candidate=cell;this.owner=group;
      }
    }
  }
  update(time:number,span:number,busy:boolean) {
    const candidate=this.candidate;
    if(this.partial&&this.partial.cell!==candidate)this.partial=undefined;
    if(candidate&&this.owner&&!busy){
      // A densely built block can contain dozens of surveyed lots.
      // Yield between lots; publish one complete mesh so roofs never tear.
      const until=performance.now()+1.8;
      const work=this.partial??={cell:candidate,steps:build(candidate,this.owner)};
      do{
        if(work.steps.next().done){
          this.partial=undefined;
          candidate.start=time;
          if(candidate.mesh){
            this.prepare?.(candidate.mesh);
            this.active.set(candidate,this.owner);
          }
          break;
        }
      }while(performance.now()<until);
    }
    this.candidate=undefined;this.owner=undefined;this.distance=Infinity;
    let changing=!!candidate&&!busy;
    const amount=1-T.MathUtils.smoothstep(span,42,84);
    for(const [cell,group] of this.active){
      const mesh=cell.mesh!;
      mesh.visible=cell.last===time&&amount>0;
      if(mesh.visible){
        const age=time-cell.start;
        cell.fade.value=amount*T.MathUtils.smoothstep(age,0,170);
        mesh.visible=cell.fade.value>0;
        if(age<170)changing=true;
      }else if(time-cell.last>2200||this.active.size>36){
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
