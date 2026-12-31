import * as T from 'three';
import { createDistrictWater } from './district-water';
import { lakeColors, waterProfileFor, type WaterProfile } from './district-water-palettes';
import type { MapPolygon } from './region';

type Candidate={feature:MapPolygon;bounds:T.Box2;volume:T.Box3;profile:WaterProfile};
type Surface={mesh:T.Mesh;water:ReturnType<typeof createDistrictWater>;presence:number};
type Light=keyof WaterProfile['colors'];

export class RegionalWater {
  readonly group=new T.Group();
  private readonly candidates:Candidate[]=[];
  private readonly cache=new Map<Candidate,Surface>();
  private active:Candidate[]=[];
  private point=new T.Vector2();
  private previousSpan=Infinity;
  private lastFrame=0;
  private mode:Light='day';
  private solar?:T.Vector4;
  private pending?:number;
  private disposed=false;

  constructor(features:MapPolygon[],private geometryFor:(feature:MapPolygon)=>T.BufferGeometry|undefined,
    elevationAt:(x:number,z:number)=>number,private allowArtwork:()=>boolean,
    private prepare:(mesh:T.Mesh)=>Promise<void>|undefined,private changed:()=>void){
    const point=new T.Vector2(),size=new T.Vector2();
    for(const feature of features){
      if(feature.line||feature.p.length<4||waterProfileFor(feature))continue;
      const bounds=new T.Box2();
      let twiceArea=0;
      for(let i=0,j=feature.p.length-1;i<feature.p.length;j=i++){
        const [x,z]=feature.p[i],[u,v]=feature.p[j];
        bounds.expandByPoint(point.set(x,z));
        twiceArea+=u*z-x*v;
      }
      bounds.getSize(size);
      if(Math.abs(twiceArea)<42||Math.min(size.x,size.y)<2.8)continue;
      const width=Math.min(size.x,size.y);
      const profile:WaterProfile={
        name:feature.n??'Local lake',at:bounds.getCenter(point).toArray(),
        bankRange:T.MathUtils.clamp(width*.21,1.6,8),
        detailRange:[65,T.MathUtils.clamp(width*1.7,145,245)],colors:lakeColors,
      };
      const {min,max}=bounds;
      const heights=[elevationAt(...profile.at),elevationAt(min.x,min.y),elevationAt(max.x,min.y),
        elevationAt(min.x,max.y),elevationAt(max.x,max.y)];
      const volume=new T.Box3(new T.Vector3(min.x,Math.min(...heights)-2,min.y),
        new T.Vector3(max.x,Math.max(...heights)+2,max.y));
      this.candidates.push({feature,bounds,volume,profile});
    }
    this.group.name='Close-up shoreline paint';
  }

  setSolar(solar:T.Vector4) {
    if(this.solar===solar)return;
    this.solar=solar;
    for(const {water} of this.cache.values())water.setSolar(solar);
  }

  update(x:number,z:number,span:number,time:number,mode:Light,frustum:T.Frustum,viewChanged:boolean,now:number) {
    this.group.visible=span<245;
    if(!this.group.visible){
      if(this.previousSpan!==Infinity)for(const surface of this.cache.values()){
        surface.presence=0;
        surface.mesh.visible=false;
      }
      this.previousSpan=Infinity;
      return false;
    }
    const step=T.MathUtils.clamp(now-this.lastFrame,0,64)/350;
    this.lastFrame=now;
    this.point.set(x,z);
    if(viewChanged||span!==this.previousSpan){
      const zoomingIn=span<this.previousSpan;
      this.previousSpan=span;
      const nearby=this.candidates.filter(lake=>span<lake.profile.detailRange[1]&&frustum.intersectsBox(lake.volume));
      const visible=new Set(nearby);
      const retained=zoomingIn?this.active.filter(lake=>visible.delete(lake)):[];
      const entering=[...visible].sort((a,b)=>a.bounds.distanceToPoint(this.point)-b.bounds.distanceToPoint(this.point));
      this.active=[...retained,...entering].slice(0,3);
    }
    const lightChanged=this.mode!==mode;
    this.mode=mode;
    let changed=false,room=this.cache.size<6;
    // Three banks can be in focus and three can finish fading out.
    // Starting or evicting a cached lake never flashes a complete overlay.
    for(const [lake,surface] of this.cache){
      const {mesh,water}=surface;
      const wanted=this.active.includes(lake)&&span<lake.profile.detailRange[1];
      if(lightChanged)water.setTime(mode);
      const target=wanted?1:0;
      if(surface.presence!==target){
        surface.presence=T.MathUtils.clamp(surface.presence+(wanted?step:-step),0,1);
        changed=true;
      }
      if(!wanted&&!surface.presence)room=true;
      mesh.visible=surface.presence>0&&span<lake.profile.detailRange[1];
      if(mesh.visible)this.updateSurface(lake,water,span,time,surface.presence);
    }
    if(room&&this.pending===undefined&&this.allowArtwork()&&this.active.some(lake=>!this.cache.has(lake))){
      this.pending=window.setTimeout(()=>void this.prepareSurface(),0);
    }
    return changed;
  }

  private async prepareSurface() {
    try{
      if(this.disposed||!this.group.visible||!this.allowArtwork())return;
      const missing=this.active.find(lake=>!this.cache.has(lake));
      if(!missing)return;
      await this.buildSurface(missing);
      if(!this.disposed)this.changed();
    }catch(error){
      console.warn('Could not load local shoreline art',error);
    }finally{
      this.pending=undefined;
    }
  }

  private async buildSurface(missing:Candidate) {
    if(this.cache.size>=6){
      const retired=[...this.cache.keys()].find(lake=>!this.active.includes(lake)&&!this.cache.get(lake)!.presence);
      if(!retired)return;
      this.remove(retired);
    }
    const {feature,profile}=missing,geometry=this.geometryFor(feature);
    if(!geometry){
      this.candidates.splice(this.candidates.indexOf(missing),1);
      this.previousSpan=Infinity;
      return;
    }
    const water=createDistrictWater(feature,profile);
    water.material.transparent=true;
    water.material.forceSinglePass=true;
    water.material.depthWrite=false;
    const mesh=new T.Mesh(geometry,water.material);
    // Share the exact surface height. Depth bias alone separates the
    // translucent bank from the always-visible lake on sloping shores.
    water.material.polygonOffsetUnits=-3;
    water.material.opacity=0;
    mesh.name=feature.n??'Local lake';
    try{
      await this.prepare(mesh);
    }catch{/* The regular draw path can link the material if warming failed. */}
    finally{
      if(this.disposed){
        mesh.geometry.dispose();
        water.material.dispose();
        water.dispose();
      }else{
        water.setTime(this.mode);
        if(this.solar)water.setSolar(this.solar);
        // A camera move may have made this lake irrelevant while it linked.
        mesh.visible=false;
        this.cache.set(missing,{mesh,water,presence:0});
        this.group.add(mesh);
      }
    }
  }

  private updateSurface(lake:Candidate,water:Surface['water'],span:number,time:number,presence:number) {
    water.detail.value=1-T.MathUtils.smoothstep(span,...lake.profile.detailRange);
    // Zoom affects only the shore pigment, as it does on larger lakes.
    // Opacity handles the asynchronous arrival of the entire layer.
    water.paint.value=water.detail.value;
    water.material.opacity=T.MathUtils.smoothstep(presence,0,1);
    water.time.value=time;
  }

  private remove(lake:Candidate) {
    const {mesh,water}=this.cache.get(lake)!;
    this.group.remove(mesh);
    mesh.geometry.dispose();
    water.material.dispose();
    water.dispose();
    this.cache.delete(lake);
  }

  dispose() {
    this.disposed=true;
    window.clearTimeout(this.pending);
    for(const lake of this.cache.keys())this.remove(lake);
  }
}
