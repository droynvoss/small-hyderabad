import * as T from 'three';
import { createDistrictWater } from './district-water';
import { waterProfileByName, type WaterProfile } from './district-water-palettes';
import type { MapPolygon } from './region';

const colors:WaterProfile['colors']={
  day:{deep:'#467da7',shelf:'#759db8',silt:'#909b9c',ripple:'#afc8bb'},
  sunset:{deep:'#627f9b',shelf:'#8199ae',silt:'#9e9d9a',ripple:'#d1b991'},
  night:{deep:'#244652',shelf:'#41586e',silt:'#566878',ripple:'#648895'},
};
type Candidate={feature:MapPolygon;bounds:T.Box2;volume:T.Box3;profile:WaterProfile};
type Surface={mesh:T.Mesh;water:ReturnType<typeof createDistrictWater>};
type Light=keyof WaterProfile['colors'];

export class RegionalWater {
  readonly group=new T.Group();
  private readonly candidates:Candidate[]=[];
  private readonly cache=new Map<Candidate,Surface>();
  private active:Candidate[]=[];
  private point=new T.Vector2();
  private previousSpan=Infinity;
  private mode:Light='day';
  private solar?:T.Vector4;

  constructor(features:MapPolygon[],private geometryFor:(feature:MapPolygon)=>T.BufferGeometry|undefined,
    elevationAt:(x:number,z:number)=>number){
    const point=new T.Vector2(),size=new T.Vector2();
    for(const feature of features){
      if(feature.line||feature.p.length<4||waterProfileByName.has(feature.n??''))continue;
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
        detailRange:[65,T.MathUtils.clamp(width*1.7,135,245)],colors,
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

  update(x:number,z:number,span:number,time:number,mode:Light,frustum:T.Frustum,viewChanged:boolean,allowArtwork:boolean) {
    this.group.visible=span<245;
    if(!this.group.visible){
      this.previousSpan=Infinity;
      return false;
    }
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
    let changed=false;
    for(const [lake,{mesh,water}] of this.cache){
      const visible=this.active.includes(lake)&&span<lake.profile.detailRange[1];
      if(mesh.visible!==visible){mesh.visible=visible;changed=true;}
      if(lightChanged)water.setTime(mode);
      if(visible)this.updateSurface(lake,water,span,time);
    }
    if(!allowArtwork)return changed;
    const missing=this.active.find(lake=>!this.cache.has(lake));
    if(!missing)return changed;
    const inactive=[...this.cache.keys()].find(lake=>!this.active.includes(lake));
    if(this.cache.size>=6&&inactive)this.remove(inactive);
    const {feature,profile}=missing,geometry=this.geometryFor(feature);
    if(!geometry){
      this.candidates.splice(this.candidates.indexOf(missing),1);
      this.previousSpan=Infinity;
      return true;
    }
    const water=createDistrictWater(feature,profile);
    water.material.transparent=true;
    water.material.depthWrite=false;
    water.setTime(mode);
    if(this.solar)water.setSolar(this.solar);
    this.updateSurface(missing,water,span,time);
    const mesh=new T.Mesh(geometry,water.material);
    mesh.position.y=.018;
    mesh.name=feature.n??'Local lake';
    this.cache.set(missing,{mesh,water});
    this.group.add(mesh);
    return true;
  }

  private updateSurface(lake:Candidate,water:Surface['water'],span:number,time:number) {
    water.detail.value=1-T.MathUtils.smoothstep(span,...lake.profile.detailRange);
    const [,far]=lake.profile.detailRange;
    water.material.opacity=1-T.MathUtils.smoothstep(span,far*.78,far);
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
    for(const lake of this.cache.keys())this.remove(lake);
  }
}
