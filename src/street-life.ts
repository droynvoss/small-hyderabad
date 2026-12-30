import { applyIllustratedMaterial } from './illustrated-material.ts';
import * as T from 'three';
import {streetPropsReady} from './pavement-coverage.ts';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cityJunctions, signalCycle } from './road-signals.mjs';
import { movingBuses, parkedBuses, terminalBuses, type BusSpace } from './bus-clearance.ts';
import type { StreetDrawing } from './street-drawing';
import type { PlotClearance } from './plot-clearance';
import type { PassengerActivity, PassengerWalk } from './passenger-activity';
import type { Road } from './region';
import { retailVerge } from './sainikpuri-traffic.ts';
import { clearPitch, fixedFrontage, marketPitches, StreetMarkets, type Pitch as Vendor } from './street-markets.ts';
import type { Kerb } from './bus-shelters';

type Ground=(x:number,z:number)=>number;
type Edge={x:number;z:number;dx:number;dz:number;seed:number;area:string;y?:number};
type Stand=Omit<Edge,'seed'|'area'>&{y:number};
type Pitch=Stand&{seed:number;cart:boolean};

type Walk={x:number;z:number;dx:number;dz:number;half:number;seed:number;valid?:boolean;y?:number;friend?:Walk;companion?:boolean;shopping?:boolean};
type Stations=ReadonlyMap<string,{station:{p:[number,number]};model?:T.Group;coverage:{value:number}}>;
type GroundTest=(x:number,z:number)=>boolean;
type Sidewalks={
  edges:Road[];localRoads:Road[];width:(road:Road)=>number;
  cut:(road:Road)=>unknown;exclusions:()=>GroundTest;
  distanceToRoad:(x:number,z:number,r:number)=>number;
};

function nearWalk(w:Walk,x:number,z:number,r:number){
  const a=x-w.x,b=z-w.z;
  return Math.abs(a*w.dz-b*w.dx)<r&&Math.abs(a*w.dx+b*w.dz)<w.half+r;
}

// A walk is a clear stretch of one verge, never a shortcut between roads.
// Derive these lazily for close-up tiles only. Keep starts and turns back
// from junctions and from tile seams where adjacent objects can be missing.
function vergeWalks({edges,localRoads,width,cut}:Sidewalks,bounds:number[],pitches:Edge[],promenades:Set<Road['p'][number]>,vendors:Vendor[],stations?:Stations){
  const walks:Walk[]=[],frontage:Walk[]=[];
  const stops:[number,number][]=[];
  if(stations)for(const {station:{p}} of stations.values()){
    if(p[0]>=bounds[0]-14&&p[0]<=bounds[2]+14&&p[1]>=bounds[1]-14&&p[1]<=bounds[3]+14)stops.push(p);
  }
  for(const roads of [edges,localRoads])for(const road of roads){
    if(road.y||!/^(primary|secondary|tertiary|residential|unclassified)$/.test(road.k)||cut(road))continue;
    // Short shop-to-shop walks fit between driveways. Reserve space for
    // people along the active frontage before filling quieter side streets.
    const highStreet=retailVerge(road),margin=width(road)*.5;
    for(let i=1;i<road.p.length;i++){
      const [a,b]=road.p[i-1],u=road.p[i][0]-a,v=road.p[i][1]-b;
      const length=Math.hypot(u,v);
      if(length<2.8)continue;
      const shopping=promenades.has(road.p[i-1]),retail=shopping||highStreet,offset=margin+(retail ? .24 : .29);
      const dx=u/length,dz=v/length,n=Math.ceil(length/(retail?3:6)),half=Math.min(1.9,length/(2*n)-(retail ? .36 : .57));
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,cx=a+u*t,cz=b+v*t;
        if(cx<bounds[0]+3||cx>bounds[2]-3||cz<bounds[1]+3||cz>bounds[3]-3)continue;
        const seed=Math.abs(Math.round(cx*853+cz*317));
        // Prefer short ranks on the approaches, clear of the elevated
        // platform and stairs. Each position still has to pass fit().
        const approach=stops.length&&/^(primary|secondary|tertiary)$/.test(road.k)&&stops.some(([x,z])=>{
          const along=Math.abs((cx-x)*dx+(cz-z)*dz);
          return along>7&&along<13&&Math.abs((cx-x)*dz-(cz-z)*dx)<2.3;
        });
        if(approach){
          // Leave one kerb for a pair of autos and use the other for
          // refreshments. Do not put a second market on a surveyed strip.
          if(!shopping&&half>.65){
            const sign=road.oneway?Math.sign(road.oneway):seed%2?1:-1;
            for(const slot of [0,1]){
              const along=slot*.82-.41,side=sign*(margin+.43);
              vendors.push({x:cx+dx*along+dz*side,z:cz+dz*along-dx*side,dx:sign*dx,dz:sign*dz,
                kind:slot?'chaat':seed%3?'chai':'dosa',evening:slot===1});
            }
          }
          const directions=road.oneway?[Math.sign(road.oneway)]:[-1,1];
          for(const sign of directions)for(const offset of [-.28,.28]){
            pitches.unshift({x:cx+dx*offset,z:cz+dz*offset,dx:sign*dx,dz:sign*dz,seed,area:'rank'});
          }
        }else if(retail?seed%5===0:roads===edges&&seed%7===0&&/^(primary|secondary|tertiary)$/.test(road.k)){
          const sign=seed%2?1:-1;
          pitches.push({x:cx,z:cz,dx:sign*dx,dz:sign*dz,seed,area:'roadside'});
        }
        for(const side of retail&&j%2?[1,-1]:[-1,1]){
          const x=cx+side*offset*dz,z=cz-side*offset*dx;
          const w:Walk={x,z,dx,dz,half,shopping,seed:seed+(side+1)*137};
          // Occasional pairs only on the shopping strips. Vet both paths
          // independently, including the full sweep of the outward lane.
          if(shopping&&w.seed%3===0){
            w.friend={...w,x:x+side*.128*dz,z:z-side*.128*dx,companion:true};
          }
          (retail?frontage:walks).push(w);
        }
      }
    }
  }
  return frontage.length?frontage.concat(walks):walks;
}

function clearWalk(w:Walk,tile:T.Object3D,ground:Ground,excluded:GroundTest){
  const {style,roadClearance,sidewalks}=tile.userData;
  const {x,z,dx,dz,half}=w;
  for(const p of style.lights.userData.poles)if(nearWalk(w,p.x,p.z,.15))return false;
  for(const trees of [style.trees.userData.trunks,style.kbr?.trees])
    if(trees)for(const p of trees)if(nearWalk(w,p.x,p.z,.29))return false;
  for(const j of cityJunctions)for(const a of j.approaches)
    if(nearWalk(w,a.x,a.z,a.halfWidth+.36))return false;
  const steps=Math.ceil(half*2/.14);
  let last=ground(x-dx*half,z-dz*half);
  for(let i=0;i<=steps;i++){
    const f=half*(2*i/steps-1),u=x+dx*f,v=z+dz*f;
    if(w.shopping&&fixedFrontage(u,v))return false;
    if(sidewalks.distanceToRoad(u,v,.12)<.12||roadClearance.nearbyDistance(u,v,-Infinity,.16)<.16||excluded(u,v))return false;
    const y=ground(u,v);
    if(Math.abs(y-last)>.024)return false;
    last=y;
  }
  return true;
}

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
  private readonly verges=new WeakMap<T.Object3D,{paths:Walk[];excluded:GroundTest;vendors:Vendor[]}>();
  private readonly walks:Walk[]=[];
  private readonly markets=new StreetMarkets();
  private readonly sellers:Vendor[]=[];
  private evening=false;
  private readonly accepted:Pitch[]=[];
  private readonly stamp=new T.Object3D();
  private readonly view=new T.Matrix4();
  private readonly previous=new T.Matrix4();
  private readonly reprojection=new T.Matrix4();
  // Map the new orthographic view into the previous selection. Its 8%
  // overscan covers small pans and wheel ticks without reranking vendors.
  private withinOverscan(){
    if(this.previous.equals(this.view))return true;
    const m=this.reprojection.copy(this.view).invert().premultiply(this.previous).elements;
    const w=Math.abs(m[0])+Math.abs(m[4])+Math.abs(m[8]);
    const h=Math.abs(m[1])+Math.abs(m[5])+Math.abs(m[9]);
    return w>.94&&h>.94&&w+Math.abs(m[12])<1.055&&h+Math.abs(m[13])<1.075;
  }
  private plots?:PlotClearance;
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
    if(fixedFrontage(u,v))return null;
    if(roadClearance.nearbyDistance(u,v,-Infinity,.39)<.39||this.verges.get(tile)?.excluded(u,v))return null;
    for(const pole of style.lights.userData.poles)if((pole.x-u)**2+(pole.z-v)**2<.19)return null;
    for(const {x:a,z:b} of style.trees.userData.trunks??[])if((a-u)**2+(b-v)**2<.34)return null;
    for(const s of [-1,1])if(Math.abs(ground(u+s*.29*stop.dx,v+s*.29*stop.dz)-y)>.025)return null;
    const cart=area!=='rank'&&area!=='stand'&&area!=='jubilee'&&area!=='banjara'&&seed%5<3;
    return {...stop,y:y+.012,seed,cart};
  }

  private walkOccupied(w:Walk,shelters?:T.InstancedMesh){
    if(this.plots?.blocksWalk(w,.086))return true;
    for(const p of this.sellers)if(nearWalk(w,p.x,p.z,.38))return true;
    for(const p of this.accepted)if(nearWalk(w,p.x,p.z,.52))return true;
    for(const p of this.walks){
      if((p.x-w.x)**2+(p.z-w.z)**2>=(p.half+w.half+.24)**2)continue;
      // The opposing pavement is still usable on a straight high street.
      if(!w.shopping)return true;
      const reach=.24+Math.abs(w.dx*p.dz-w.dz*p.dx)*p.half;
      if(Math.abs((p.x-w.x)*w.dz-(p.z-w.z)*w.dx)<reach)return true;
    }
    if(shelters?.visible){
      const m=shelters.instanceMatrix.array;
      for(let i=0;i<shelters.count*16;i+=16)if(nearWalk(w,m[i+12],m[i+14],.95))return true;
    }
    return false;
  }

  private readonly exits=new Map<PassengerWalk,number>();
  private groundAt?:Ground;
  exitRun(walk:PassengerWalk){return this.group.visible?(this.exits.get(walk)??0):0;}
  exitHeight(x:number,z:number,y:number,distance:number){
    if(!this.groundAt||distance<=.31)return y;
    return T.MathUtils.lerp(y,this.groundAt(x,z)+.013,T.MathUtils.smoothstep(distance,.31,.58));
  }

  private prepareExits(stations:Stations|undefined,tiles:T.Object3D[],ground:Ground,shelters?:T.InstancedMesh){
    this.groundAt=ground;
    this.exits.clear();
    if(!stations)return;
    for(const {model,coverage} of stations.values()){
      if(!model?.visible||coverage.value<=.92)continue;
      const paths:PassengerWalk[]=model.userData.passengerWalks??[];
      for(const walk of paths){
        const {from,to}=walk;
        if(walk.kind!=='stairs'||from[1]<=to[1])continue;
        const length=Math.hypot(to[0]-from[0],to[2]-from[2]);
        if(length<.1||Math.abs(to[1]-ground(to[0],to[2]))>.125)continue;
        const dx=(to[0]-from[0])/length,dz=(to[2]-from[2])/length;
        const shift=walk.count>=3?.155:.018,x=to[0]+dz*shift,z=to[2]-dx*shift;
        for(const tile of tiles){
          const verges=this.verges.get(tile);
          if(!verges||!streetPropsReady(tile))continue;
          const [l,t,r,b]=tile.userData.streetBounds;
          if(x<l||x>=r||z<t||z>=b)continue;
          for(const run of [2.4,1.6,.92,.55]){
            const half=(run-.31)*.5;
            const w={x:x+dx*(run-half),z:z+dz*(run-half),half,dx,dz,seed:0,shopping:true};
            if(x+dx*run<l||x+dx*run>=r||z+dz*run<t||z+dz*run>=b)continue;
            if(!this.walkOccupied(w,shelters)&&clearWalk(w,tile,ground,verges.excluded)){
              this.exits.set(walk,run);
              break;
            }
          }
          break;
        }
      }
    }
  }

  private prepareWalks(tiles:T.Object3D[],ground:Ground,budget:number,shelters?:T.InstancedMesh){
    this.walks.length=0;
    for(const tile of tiles){
      if(!streetPropsReady(tile))continue;
      const cached=this.verges.get(tile);
      if(!cached)continue;
      for(const w of cached.paths){
        // The camera is orthographic, so elevations don't affect screen x.
        const m=this.view.elements;
        if(w.valid===false||Math.abs(w.x*m[0]+w.z*m[8]+m[12])>1.08||
           !this.visible(w.x,w.y??=ground(w.x,w.z),w.z))continue;
        if(!(w.valid??=clearWalk(w,tile,ground,cached.excluded)))continue;
        if(this.walkOccupied(w,shelters))continue;
        const f=w.friend;
        if(f&&this.walks.length+1<budget&&(f.valid??=clearWalk(f,tile,ground,cached.excluded))&&
          !this.walkOccupied(f,shelters))this.walks.push(f);
        this.walks.push(w);
        if(this.walks.length>=budget)return;
      }
    }
  }

  prepare(tiles:T.Object3D[],camera:T.Camera,ground:Ground,autos:Stand[],mobile:boolean,shelters?:T.InstancedMesh,evening=false,drawing?:StreetDrawing,stations?:Stations){
    const plots=drawing?.group.visible?drawing.plots:undefined;
    this.view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const budget=mobile?8:16;
    const revision=shelters?.visible?shelters.instanceMatrix.version:-1;
    let key=0;
    for(const tile of tiles)if(streetPropsReady(tile))key=(Math.imul(key,31)+tile.id+tile.children.length*65537)|0;
    if(stations)for(const {model,coverage} of stations.values()){
      if(model?.visible&&coverage.value>.92)key=(Math.imul(key,31)+model.id)|0;
    }
    // A stopped camera doesn't need to repopulate the same static props
    // every animation frame. Only the people and moving vehicles advance.
    if(this.plots===plots&&this.group.visible&&!this.markets.pending&&this.evening===evening&&this.lastBudget===budget&&this.withinOverscan()&&
       this.lastTiles===key&&this.shelterRevision===revision)return;
    this.plots=plots;
    this.previous.copy(this.view);
    this.lastBudget=budget;this.lastTiles=key;this.shelterRevision=revision;
    this.accepted.length=autos.length=this.sellers.length=0;
    this.evening=evening;
    this.markets.begin(mobile,evening);
    // Use the same scooter instances and budget as the shopping streets.
    if(plots&&drawing)for(const p of drawing.parking){
      if(this.markets.full('scooters'))break;
      if(this.visible(p.x,p.y!,p.z))this.markets.place(p,this.group);
    }
    this.group.visible=true;
    let used=0;
    for(const tile of tiles){
      if(!streetPropsReady(tile)||!tile.userData.kerb)continue;
      if(!this.rankTiles.has(tile)){
        this.rankTiles.add(tile);
        const bounds=tile.userData.streetBounds;
        const source:Sidewalks|undefined=tile.userData.sidewalks;
        if(source){
          const pitches:Edge[]=tile.userData.style.mass.userData.shopEdges??=[];
          const shopping=new Set<Road['p'][number]>(),vendors=marketPitches(source,bounds,shopping);
          this.verges.set(tile,{paths:vergeWalks(source,bounds,pitches,shopping,vendors,stations),excluded:source.exclusions(),vendors});
        }
        // Rank space around interchange approaches ahead of shopfronts.
        for(const junction of cityJunctions)for(const a of junction.approaches){
          const x=a.x+a.dx*3.25,z=a.z+a.dz*3.25;
          if(x<bounds[0]||x>=bounds[2]||z<bounds[1]||z>=bounds[3])continue;
          const edges:Edge[]=tile.userData.style.mass.userData.shopEdges??=[];
          for(const s of [-1,1])edges.unshift({x,z,dx:s*a.dx,dz:s*a.dz,seed:Math.round(Math.abs(x-z)),area:'stand'});
        }
      }
      const verges=this.verges.get(tile);
      if(verges)markets:for(const p of verges.vendors){
        if(this.markets.full(p.kind)||plots?.occupied(p.x,p.z,.39))continue;
        if(p.clear===false||(p.evening&&!evening)||!this.visible(p.x,p.y??=ground(p.x,p.z),p.z))continue;
        if(!(p.clear??=clearPitch(p,tile,ground,verges.excluded)))continue;
        const {x,z,dx,dz}=p,y=p.y;
        for(const s of this.sellers)if((s.x-x)**2+(s.z-z)**2<.49)continue markets;
        if(shelters?.visible){
          const m=shelters.instanceMatrix.array;
          for(let i=0;i<shelters.count*16;i+=16)if((m[i+12]-x)**2+(m[i+14]-z)**2<.92)continue markets;
        }
        if(parkedBuses.blocked(x,y,z,dx,dz,.3,.3)||terminalBuses.blocked(x,y,z,dx,dz,.3,.3))continue;
        if(this.markets.place(p,this.group))this.sellers.push(p);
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
          if(plots?.occupied(u,v,.29))continue;
          for(const p of this.sellers)if((p.x-u)**2+(p.z-v)**2<.87)continue next;
          for(const p of this.accepted){
            const paired=edge.area==='rank'&&!p.cart&&p.seed===spot.seed&&p.dx*dx+p.dz*dz>.99;
            if((p.x-u)**2+(p.z-v)**2<(paired ? .25 : 1.8))continue next;
          }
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
            applyIllustratedMaterial(this.carts.material as T.MeshLambertMaterial,.58,'model');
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
    this.markets.finish();
    this.prepareWalks(tiles,ground,mobile?12:24,shelters);
    this.prepareExits(stations,tiles,ground,shelters);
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
    for(const {x,z,dx,dz,seed,half,companion} of this.walks){
      const speed=.115+.008*(seed%6),travel=2*half/speed,leg=travel+1.6;
      const cycle=(seconds+seed)%(leg*2),returning=cycle>=leg,t=cycle%leg;
      const f=(Math.min(t,travel)*speed-half)*(returning?-1:1);
      const u=x+dx*f,v=z+dz*f,y=ground(u,v)+.01;
      if(clearance(u,v,y,.085)<.085||street?.blocked(u,y,v,dx,dz,.07,.07)||
        movingBuses.blocked(u,y,v,dx,dz,.07,.07)||terminalBuses.blocked(u,y,v,dx,dz,.07,.07)||
        parkedBuses.blocked(u,y,v,dx,dz,.07,.07))continue;
      const turn=T.MathUtils.smoothstep(t,travel+.3,travel+1.3);
      const heading=Math.atan2(dx,dz)+Math.PI*(returning?1-turn:turn);
      const identity=companion?seed+17:seed;
      people.pedestrian(u,y,v,heading,t<travel?Math.sin(seconds*speed*67+identity):0,identity);
    }
    for(const {x,z,y,dx,dz,seed,cart} of this.accepted){
      for(const sign of cart?[-1,1]:[1]){
        const f=sign*(cart?.235:.32)+.022*Math.sin(seconds*1.1+seed);
        const u=x+dx*f,v=z+dz*f;
        if(!movingBuses.blocked(u,y,v,dx,dz,.06,.06)&&!street?.blocked(u,y,v,dx,dz,.06,.06))
          people.pedestrian(u,ground(u,v)+.01,v,Math.atan2(dx,dz)+(sign>0?Math.PI:0),0,seed+sign);
      }
    }
  }
}
