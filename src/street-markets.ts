import * as T from 'three';
import { applyIllustratedMaterial } from './illustrated-material.ts';
import { hawkerModel, type HawkerKind } from './hawker-models.ts';
import { cityJunctions } from './road-signals.mjs';
import { ScooterRows } from './street-scooters.ts';
import { tradingStreets } from './trading-streets.ts';
import type { Road } from './region';

type Profile=keyof typeof tradingStreets;
const mix:Record<Profile,HawkerKind[]>={
  cafes:['juice','chai','chaat','fruit','dosa'],
  arcades:['flowers','juice','chai','fruit'],
  books:['books','chai','books','juice'],
  snacks:['dosa','chai','juice','chaat','dosa'],
  shops:['juice','fruit','chai','chaat'],
  produce:['fruit','flowers','fruit','juice','chai'],
  flowers:['flowers','fruit','flowers','chai'],
  commute:['chai','dosa','fruit','juice'],
};
const centres=(Object.keys(tradingStreets) as Profile[]).flatMap(profile=>
  tradingStreets[profile].map(([x,z])=>({x,z,profile})));
type Sidewalks={
  edges:Road[];localRoads:Road[];width:(road:Road)=>number;cut:(road:Road)=>unknown;
  distanceToRoad:(x:number,z:number,r:number)=>number;
};
type Ground=(x:number,z:number)=>number;
export type Pitch={x:number;z:number;dx:number;dz:number;kind:HawkerKind|'scooters';evening:boolean;
  y?:number;clear?:boolean;yaw?:number};
const reach=11;
const step=.78;

export function fixedFrontage(x:number,z:number){
  // Reserve the permanent kiosks on Fifth Avenue and the walls and gates
  // along the western end of Barkas Market Road by the playing field.
  // Leave the book walk and the opposite row at Bata to the bazaar model.
  return (x>119.15&&x<120.85&&z>129.35&&z<140.22)||
    (x>117.03&&x<118.15&&z>136.1&&z<139.36)||
    (x>815&&x<821.9&&z>-930&&z< -922)||
    (x>169&&x<181&&z>968&&z<979);
}

// Keep a compact group to one side of a road. Leave gaps between sellers
// at side streets, driveways and bends. Nothing is placed on an elevated link.
export function marketPitches({edges,localRoads,width,cut}:Sidewalks,bounds:number[],promenades?:Set<Road['p'][number]>){
  const [west,north,east,south]=bounds;
  const nearby=centres.filter(p=>p.x>=west-reach&&p.x<=east+reach&&p.z>=north-reach&&p.z<=south+reach);
  const pitches:Pitch[]=[];
  if(!nearby.length)return pitches;
  for(const roads of [edges,localRoads])for(const road of roads){
    if(road.y||!/^(primary|secondary|tertiary|unclassified|residential)$/.test(road.k)||cut(road))continue;
    const margin=width(road)*.5+.43;
    for(let i=1;i<road.p.length;i++){
      const [x,z]=road.p[i-1],u=road.p[i][0]-x,v=road.p[i][1]-z,len=Math.hypot(u,v);
      if(len<1.55)continue;
      const tx=u/len,tz=v/len;
      for(const {x:cx,z:cz,profile} of nearby){
        if(cx<Math.min(x,x+u)-reach||cx>Math.max(x,x+u)+reach||
           cz<Math.min(z,z+v)-reach||cz>Math.max(z,z+v)+reach)continue;
        const lateral=(cx-x)*tz-(cz-z)*tx;
        if(Math.abs(lateral)>=reach)continue;
        const along=(cx-x)*tx+(cz-z)*tz,half=Math.sqrt(reach*reach-lateral*lateral);
        const lo=Math.max(.7,along-half),hi=Math.min(len-.7,along+half);
        if(lo>hi)continue;
        // In the residential grid use only the shopping spine or a lane
        // immediately beside the landmark, never a whole neighbourhood.
        const local=road.k==='residential'||road.k==='unclassified';
        if(local&&Math.abs(lateral)>3.1)continue;
        const seed=Math.abs(Math.round(cx*719+cz*181+x*67+z*117));
        const busy=profile==='snacks'||profile==='produce'||profile==='cafes';
        const shopping=profile==='cafes'||profile==='arcades'||profile==='books';
        // Keep the segment start by reference. One mapped road can run
        // through many blocks beyond the shopfronts.
        if(shopping)promenades?.add(road.p[i-1]);
        const vendors=mix[profile];
        for(let j=0;lo+step*j<=hi;j++){
          const slot=(j+seed)%7;
          // Reserve breaks in the canopies for short rows of customers’
          // scooters. Use the same surveyed road side and full-site vetoes.
          const parking=shopping&&slot===5;
          if(!parking&&slot>=(busy?4:3))continue;
          // Left-hand traffic places the public footpath on the left.
          const side=road.oneway?Math.sign(road.oneway):(Math.floor((j+seed)/7)%2===0?1:-1);
          const dx=tx*side,dz=tz*side,d=lo+step*j;
          const a=x+tx*d+dz*margin,b=z+tz*d-dx*margin;
          if(a<west+.75||a>east-.75||b<north+.75||b>south-.75)continue;
          // The Koi entrance and the opposite bank of permanent kiosks
          // have their own parking, service counter and footpaths.
          if(fixedFrontage(a,b))continue;
          const kind=parking?'scooters':vendors[(j+seed)%vendors.length];
          pitches.push({x:a,z:b,dx,dz,kind,evening:!parking&&slot>=2&&(profile==='snacks'||profile==='cafes'||kind==='chaat')});
        }
      }
    }
  }
  return pitches;
}

// Circumscribed radius includes counter, customers, wheels and shade.
// The clearance test is shared by all zooms and runs once per visible pitch.
export function clearPitch(p:Pitch,tile:T.Object3D,ground:Ground,excluded:(x:number,z:number)=>boolean){
  const {style,sidewalks,roadClearance}=tile.userData;
  const {x,z,dx,dz}=p,y=ground(x,z);
  if(sidewalks.distanceToRoad(x,z,.32)<.32||roadClearance.nearbyDistance(x,z,-Infinity,.34)<.34||excluded(x,z))return false;
  for(const junction of cityJunctions)for(const a of junction.approaches)
    if((x-a.x)**2+(z-a.z)**2<(a.halfWidth+.55)**2)return false;
  for(const pole of style.lights.userData.poles)if((pole.x-x)**2+(pole.z-z)**2<.18)return false;
  for(const trunk of style.trees.userData.trunks??[])if((trunk.x-x)**2+(trunk.z-z)**2<.39)return false;
  for(const s of [-.22,.22])for(const t of [-.22,.22]){
    const a=x+dx*s-dz*t,b=z+dz*s+dx*t;
    if(Math.abs(ground(a,b)-y)>.018||excluded(a,b)||fixedFrontage(a,b))return false;
  }
  return true;
}

const capacity=24;
function makeBatch(kind:HawkerKind,group:T.Group){
  const {body,lights}=hawkerModel(kind);
  const material=new T.MeshLambertMaterial({vertexColors:true});
  applyIllustratedMaterial(material,.62,'model');
  const stalls=new T.InstancedMesh(body,material,capacity);
  const bulbs=new T.InstancedMesh(lights,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),capacity);
  stalls.name='Street vendors · '+kind;
  bulbs.name='Counter lights · '+kind;
  bulbs.instanceMatrix=stalls.instanceMatrix;
  stalls.frustumCulled=bulbs.frustumCulled=false;
  stalls.count=bulbs.count=0;
  group.add(stalls,bulbs);
  return {stalls,bulbs};
}

// One shared pool of warm spill across all lit stalls, without point lights.
function counterLight(){
  const geometry=new T.CircleGeometry(.405,12).rotateX(-Math.PI/2).translate(0,.002,.065);
  const colors=new Float32Array(geometry.attributes.position.count*3);
  colors.set([.33,.17,.055]);
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
  }),capacity);
  mesh.frustumCulled=false;
  mesh.name='Vendor lighting';
  return mesh;
}

export class StreetMarkets {
  private readonly scooters=new ScooterRows();
  private spill?:T.InstancedMesh;
  private evening=false;
  private batches=new Map<HawkerKind,ReturnType<typeof makeBatch>>();
  private pose=new T.Object3D();
  private count=0;
  private limit=capacity;
  private baking=false;
  pending=false;

  begin(mobile:boolean,evening:boolean){
    this.evening=evening;
    this.limit=mobile?14:capacity;
    this.pending=this.baking=false;
    this.count=0;
    this.scooters.begin(mobile);
    for(const {stalls} of this.batches.values())stalls.count=0;
  }

  full(kind:Pitch['kind']){return kind==='scooters'?this.scooters.full:this.count>=this.limit;}

  place(p:Pitch,group:T.Group){
    // Only build one new prototype per frame on entering a busy market.
    if(p.kind==='scooters'?!this.scooters.ready:!this.batches.has(p.kind)){
      if(this.baking){this.pending=true;return false;}
      this.baking=true;
    }
    if(p.kind==='scooters')return this.scooters.place(p,group);
    let batch=this.batches.get(p.kind);
    if(!batch)this.batches.set(p.kind,batch=makeBatch(p.kind,group));
    const {stalls}=batch;
    this.pose.position.set(p.x,p.y!+.014,p.z);
    this.pose.rotation.y=Math.atan2(-p.dz,p.dx);
    this.pose.updateMatrix();
    stalls.setMatrixAt(stalls.count++,this.pose.matrix);
    if(this.evening){
      if(!this.spill)group.add(this.spill=counterLight());
      this.spill.setMatrixAt(this.count,this.pose.matrix);
    }
    this.count++;
    return true;
  }

  finish(){
    this.scooters.finish();
    if(this.spill){
      this.spill.visible=this.evening&&this.count>0;
      this.spill.count=this.count;
      if(this.spill.visible)this.spill.instanceMatrix.needsUpdate=true;
    }
    for(const {stalls,bulbs} of this.batches.values()){
      stalls.visible=stalls.count>0;
      bulbs.visible=this.evening&&stalls.visible;
      bulbs.count=stalls.count;
      if(stalls.visible)stalls.instanceMatrix.needsUpdate=true;
    }
  }
}
