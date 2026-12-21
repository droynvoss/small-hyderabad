import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cityJunctions, signalCycle } from './road-signals.mjs';
import { movingBuses, parkedBuses, terminalBuses, type BusSpace } from './bus-clearance.ts';
import type { PassengerActivity } from './passenger-activity';
import type { Kerb } from './bus-shelters';

type Ground=(x:number,z:number)=>number;
type Edge={x:number;z:number;dx:number;dz:number;seed:number;area:string;y?:number};
type Stand=Omit<Edge,'seed'|'area'>&{y:number};
type Pitch=Stand&{seed:number;cart:boolean};

// Local x runs along the kerb. A striped canopy, crates and stacked stock
// share one vertex-coloured draw across all the markets in the viewport.
function pushcart(){
  const parts:T.BufferGeometry[]=[];
  function part(g:T.BufferGeometry,x:number,y:number,z:number,paint:number){
    const c=new T.Color(paint),values=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<values.length;i+=3)c.toArray(values,i);
    g.setAttribute('color',new T.BufferAttribute(values,3));
    parts.push(g.translate(x,y,z));
  }
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>
    part(new T.BoxGeometry(w,h,d),x,y,z,c);
  box(0,.079,0,.215,.027,.107,0x836344);
  for(const s of [-1,1]){
    box(s*.09,.165,0,.008,.18,.008,0x775945);
    for(const t of [-1,1])part(new T.CylinderGeometry(.031,.031,.012,8).rotateX(Math.PI/2),
      s*.067,.036,t*.045,0x373831);
  }
  for(let i=-2;i<=2;i++)box(i*.05,.254,0,.05,.014,.159,i%2?0xf6dd9d:0xbf4934);
  for(let j=0;j<4;j++){
    const x=j*.045-.0675,h=.023+(j%3)*.008;
    box(x,.093+h*.5,0,.042,h,.082,0xe7d8b7);
    box(x,.096+h,0,.044,.006,.086,[0x48505f,0x5a9469,0xda8b26,0xac4032][j]);
  }
  return mergeGeometries(parts);
}

// Cross from one waiting spot to the other on alternating cycles. The
// opposing streams never share a lane. Both clear before traffic resumes.
export function crossingStep(seconds:number,lane:number){
  const t=((seconds%80)+80)%80,back=(t>=40)!==(lane===1);
  const progress=Math.min(1,Math.max(0,(t%40-23-lane*.85)/(10.8+lane*.34)));
  return {across:(back?-1:1)*(2*progress-1),back,walking:progress>0&&progress<1};
}

export class StreetLife {
  readonly group=new T.Group();
  private readonly cache=new WeakMap<Edge,Pitch|null>();
  private readonly accepted:Pitch[]=[];
  private readonly stamp=new T.Object3D();
  private readonly view=new T.Matrix4();
  private readonly previous=new T.Matrix4();
  private readonly rankTiles=new WeakSet<T.Object3D>();
  private lastTiles=0;
  private shelterRevision=-1;
  private lastBudget=0;
  private readonly screen=new T.Vector3();
  private carts?:T.InstancedMesh;
  private stripes?:T.Mesh;

  private visible(x:number,y:number,z:number){
    const p=this.screen.set(x,y,z).applyMatrix4(this.view);
    return Math.abs(p.x)<1.08&&Math.abs(p.y)<1.12&&Math.abs(p.z)<=1;
  }

  private fit(edge:Edge,tile:T.Object3D,ground:Ground):Pitch|null{
    const {x,z,dx,dz,seed,area}=edge,len=Math.hypot(dx,dz);
    const {kerb,style,roadClearance}=tile.userData;
    const stop=(kerb as Kerb)(x,z,dx/len,dz/len);
    if(!stop)return null;
    const u=stop.x,v=stop.z,y=ground(u,v);
    if(roadClearance.nearbyDistance(u,v,-Infinity,.39)<.39)return null;
    for(const pole of style.lights.userData.poles)if((pole.x-u)**2+(pole.z-v)**2<.19)return null;
    for(const {x:a,z:b} of style.trees.userData.trunks??[])if((a-u)**2+(b-v)**2<.34)return null;
    for(const s of [-1,1])if(Math.abs(ground(u+s*.29*stop.dx,v+s*.29*stop.dz)-y)>.025)return null;
    const cart=area!=='stand'&&area!=='jubilee'&&area!=='banjara'&&seed%5<3;
    return {...stop,y:y+.012,seed,cart};
  }

  prepare(tiles:T.Object3D[],camera:T.Camera,ground:Ground,autos:Stand[],mobile:boolean,shelters?:T.InstancedMesh){
    this.view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const budget=mobile?8:16;
    const revision=shelters?.visible?shelters.instanceMatrix.version:-1;
    let key=0;
    for(const tile of tiles)if(tile.visible)key=(Math.imul(key,31)+tile.id+tile.children.length*65537)|0;
    // A stopped camera doesn't need to repopulate the same static props
    // every animation frame. Only the people and moving vehicles advance.
    if(this.group.visible&&this.lastBudget===budget&&this.previous.equals(this.view)&&
       this.lastTiles===key&&this.shelterRevision===revision)return;
    this.previous.copy(this.view);
    this.lastBudget=budget;this.lastTiles=key;this.shelterRevision=revision;
    this.accepted.length=autos.length=0;
    this.group.visible=true;
    let used=0;
    for(const tile of tiles){
      if(!tile.visible||!tile.userData.kerb)continue;
      if(!this.rankTiles.has(tile)){
        this.rankTiles.add(tile);
        const bounds=tile.userData.streetBounds;
        // Rank space around interchange approaches ahead of shopfronts.
        for(const junction of cityJunctions)for(const a of junction.approaches){
          const x=a.x+a.dx*3.25,z=a.z+a.dz*3.25;
          if(x<bounds[0]||x>=bounds[2]||z<bounds[1]||z>=bounds[3])continue;
          const edges:Edge[]=tile.userData.style.mass.userData.shopEdges??=[];
          for(const s of [-1,1])edges.unshift({x,z,dx:s*a.dx,dz:s*a.dz,seed:Math.round(Math.abs(x-z)),area:'stand'});
        }
      }
      for(const batch of tile.children){
        const candidates:Edge[]|undefined=batch.userData.shopEdges;
        if(!candidates||!batch.visible)continue;
        next:for(const edge of candidates){
          if(used>=budget&&autos.length>=budget)break;
          const {x,z}=edge;
          if(!this.visible(x,edge.y??=ground(x,z),z))continue;
          let spot=this.cache.get(edge);
          if(spot===undefined){
            spot=this.fit(edge,tile,ground);
            this.cache.set(edge,spot);
          }
          if(!spot||(spot.cart?used:autos.length)>=budget)continue;
          const {x:u,y,z:v,dx,dz}=spot;
          for(const p of this.accepted)if((p.x-u)**2+(p.z-v)**2<1.8)continue next;
          if(shelters?.visible){
            const m=shelters.instanceMatrix.array;
            for(let i=0;i<shelters.count*16;i+=16)if((m[i+12]-u)**2+(m[i+14]-v)**2<.82)continue next;
          }
          if(movingBuses.blocked(u,y,v,dx,dz,.34,.14)||parkedBuses.blocked(u,y,v,dx,dz,.34,.14)||
            terminalBuses.blocked(u,y,v,dx,dz,.34,.14))continue;
          this.accepted.push(spot);
          if(!spot.cart){autos.push(spot);continue;}
          if(!this.carts){
            this.carts=new T.InstancedMesh(pushcart(),new T.MeshLambertMaterial({vertexColors:true}),16);
            this.carts.name='Market book and produce carts';
            this.carts.frustumCulled=false;
            this.group.add(this.carts);
          }
          this.stamp.position.set(u,y,v);
          this.stamp.rotation.y=Math.atan2(-dz,dx);
          this.stamp.updateMatrix();
          this.carts.setMatrixAt(used++,this.stamp.matrix);
        }
      }
    }
    if(this.carts){
      this.carts.count=used;
      if(used)this.carts.instanceMatrix.needsUpdate=true;
    }
  }

  private paint(ground:Ground){
    const vertices:number[]=[];
    for(const junction of cityJunctions)for(const {x,z,dx,dz,halfWidth,paintLift,bank} of junction.approaches){
      const bars=Math.floor(halfWidth/.055);
      for(let i=0;i<bars;i++){
        const offset=(i-(bars-1)/2)*.107;
        for(const [s,t] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]){
          const u=x+dx*s*.172+dz*(offset+t*.027),v=z+dz*s*.172-dx*(offset+t*.027);
          vertices.push(u,ground(u,v)+paintLift+bank*Math.max(0,-(offset+t*.027)/halfWidth),v);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:0xe5dfca,side:T.DoubleSide,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-10}));
    mesh.name='Junction zebra crossings';
    this.group.add(mesh);
    return mesh;
  }

  animate(people:PassengerActivity,seconds:number,ground:Ground,
    clearance:(x:number,z:number,y:number,r:number)=>number,street?:BusSpace){
    let visible=false;
    for(const {x:cx,z:cz,approaches} of cityJunctions)for(const {x,z,dx,dz,phase,halfWidth,paintLift,bank} of approaches){
      if(!this.visible(x,ground(x,z),z))continue;
      visible=true;
      const time=signalCycle(cx,cz,phase,seconds,80);
      for(let i=0;i<2;i++){
        const {across,back,walking}=crossingStep(time,i);
        const shift=(i-.5)*.148,t=across*(halfWidth+.128);
        const u=x+dx*shift+dz*t,v=z+dz*shift-dx*t;
        const y=ground(u,v)+(paintLift+bank*Math.max(0,-t/halfWidth))*(1-T.MathUtils.smoothstep(Math.abs(t),halfWidth,halfWidth+.125));
        if(clearance(u,v,y,.068)<.068||movingBuses.blocked(u,y,v,dx,dz,.058,.058)||
          street?.blocked(u,y,v,dx,dz,.058,.058))continue;
        people.pedestrian(u,y,v,Math.atan2(dz,-dx)+(back?Math.PI:0),walking?Math.sin(seconds*9+i):0,
          Math.abs(Math.round(cx*31+z*17))+i);
      }
    }
    if(visible)this.stripes??=this.paint(ground);
    if(this.stripes)this.stripes.visible=visible;
    for(const {x,z,y,dx,dz,seed,cart} of this.accepted){
      for(const sign of cart?[-1,1]:[1]){
        const f=sign*(cart?.19:.25)+.035*Math.sin(seconds*1.1+seed);
        const u=x+dx*f,v=z+dz*f;
        if(!street?.blocked(u,y,v,dx,dz,.06,.06))
          people.pedestrian(u,ground(u,v)+.01,v,Math.atan2(dx,dz)+(sign>0?Math.PI:0),0,seed+sign);
      }
    }
  }
}
