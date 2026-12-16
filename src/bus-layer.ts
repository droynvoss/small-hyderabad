import * as T from 'three';
import { enableServiceFade,serviceMatrix } from './service-fade';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createAirportBusGeometry, createBusGeometry } from './road-vehicle-art';
import { BusSpace, movingBuses, advanceBus, reserveDriver, busFits, type Driver } from './bus-clearance';
import { busDaySeconds, busLivery, busProgress } from './bus-clock';
export { loadBusNetwork } from './bus-routes';
import type { BusLeg, BusRoute, BusNetwork } from './bus-routes';
import type { RailPinBounds } from './rail-pins';

type Height=(x:number,z:number,road:BusLeg['roads'][number])=>number;
type Trip={route:BusRoute;departure:number;start:number;livery:number;x?:number;z?:number;index?:number;boarding?:boolean};
export type BusDetails={route:BusRoute;departure:number;index:number;boarding:boolean};
const flat=()=>0;
function tripLabel(route:BusRoute,boarding:boolean,stop:string){
  return (route.pushpak?'Pushpak ':'')+route.number+' to '+route.stops.at(route.parkAfterArrival?-2:-1)!.name+' · '+(boarding?'At ':'Next ')+stop;
}

function position(leg:BusLeg,distance:number,at:T.Vector3,height:Height,view?:T.Box2){
  const {lengths}=leg;
  let low=1,high=lengths.length-1;
  while(low<high){
    const mid=(low+high)>>1;
    if(lengths[mid]<distance)low=mid+1;
    else high=mid;
  }
  const i=low-1,[x,z]=leg.path[i],[u,v]=leg.path[low];
  const t=T.MathUtils.clamp((distance-lengths[i])/(lengths[low]-lengths[i]||1),0,1);
  const a=x+(u-x)*t,b=z+(v-z)*t;
  if(view&&(a<view.min.x||a>view.max.x||b<view.min.y||b>view.max.y))return;
  return at.set(a,height(a,b,leg.roads[i])+.016,b);
}

// One instanced draw for both lamps and their fading pools on the road.
// Local origin is the centre of the front bumper for either body length.
function headlamps(capacity:number){
  const points:number[]=[],colors:number[]=[],indices:number[]=[];
  for(const x of [-.094,.094]){
    const n=points.length/3;
    points.push(x-.021,.075,.009,x+.021,.075,.009,x+.021,.103,.009,x-.021,.103,.009,
      x-.043,.024,.018,x+.043,.024,.018,x+.16,.024,.73,x-.16,.024,.73);
    for(const alpha of [1,1,1,1,.48,.48,0,0])colors.push(1,.9,.61,alpha);
    for(const i of [n,n+4])indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  geometry.setIndex(indices);
  const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),capacity);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled=false;
  mesh.name='Bus headlights';
  mesh.count=0;
  return mesh;
}

export function createBusLayer({busLegs,busRoutes}:BusNetwork,root:HTMLElement,height:Height,clearance:(x:number,z:number,y:number,r:number)=>number,focus:(x:number,z:number)=>void,inspect:(details?:BusDetails)=>void){
  const group=new T.Group();
  group.name='TGSRTC scheduled buses';
  // Airport trips get first pick of empty label slots at interchange stops.
  const routes=[...busRoutes].sort((a,b)=>Number(b.pushpak)-Number(a.pushpak));
  // Several liners share the same published minute. Dispatch them within
  // that minute so all can occupy the boarding kerb without spawning on top.
  const slots=new Uint8Array(2880);
  const trips:Trip[]=routes.flatMap((route,i)=>route.departures.map((departure,j)=>{
    let start=departure*60;
    if(route.pushpak){
      const slot=route.parkAfterArrival?1440+Math.floor(departure+route.stops.at(-2)!.minutes)%1440:departure;
      start+=slots[slot]++*(route.parkAfterArrival?12:15);
    }
    return {route,departure,start,livery:busLivery(route.pushpak,i,j)};
  }));
  const count=new Set(busRoutes.map(r=>r.number)).size;
  const bounds=new T.Box2();
  const point=new T.Vector2();
  for(const leg of busLegs){
    bounds.expandByPoint(point.set(leg.minX,leg.minZ));
    bounds.expandByPoint(point.set(leg.maxX,leg.maxZ));
  }
  // Reserve matrices for the busiest minute, including trips that cross midnight.
  const concurrent=Array.from({length:4},()=>new Uint16Array(1440));
  for(const {departure,route,livery} of trips){
    const duration=Math.ceil(route.stops.at(-1)!.minutes)+1;
    const minutes=concurrent[livery];
    for(let i=0;i<=duration;i++)minutes[(departure+i)%1440]++;
  }
  const coarsePointer=matchMedia('(pointer: coarse)');
  const meshes=concurrent.map((minutes,index)=>{
    const capacity=Math.max(...minutes);
    const {body,trim}=index>=2?createAirportBusGeometry(index===3):createBusGeometry(index,true);
    const mesh=new T.InstancedMesh(mergeGeometries([body,trim])!,new T.MeshStandardMaterial({vertexColors:true}),capacity);
    enableServiceFade(mesh);
    body.dispose();trim.dispose();
    mesh.count=0;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;
    group.add(mesh);
    return mesh;
  });
  const lights=headlamps(meshes.reduce((n,m)=>n+m.instanceMatrix.count,0));
  enableServiceFade(lights);
  group.add(lights);
  const batches=[...meshes,lights];
  let detailed:typeof meshes|undefined,requestAfter=0,disposed=false;
  function requestDetail(){
    requestAfter=Infinity;
    void import('./painted-asset').then(async({loadBusPaint,disposePaintedAsset})=>{
      const assets=await Promise.all(meshes.map((_,i)=>loadBusPaint(i)));
      if(disposed){assets.forEach(disposePaintedAsset);return;}
      detailed=assets.map(({geometry,material},i)=>{
        const mesh=new T.InstancedMesh(geometry,material,meshes[i].instanceMatrix.count);
        mesh.name=['City Ordinary','Express','Pushpak','Green Metro Express'][i];
        mesh.count=0;
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
        mesh.frustumCulled=false;
        enableServiceFade(mesh);
        group.add(mesh);
        batches.push(mesh);
        return mesh;
      });
    }).catch(()=>{requestAfter=performance.now()+30_000;});
  }
  function dispose(transferring=false){
    disposed=true;
    if(transferring)selected=undefined;
    hide();
  }
  let denied=new Set<Trip>(),deferred=new Set<Trip>();
  let previous=new Map<Trip,Driver>(),visible=new Map<Trip,Driver>(),lastFrame=0;
  // Sample a 23 s turning window twice per second without terrain queries.
  const forecast=Array.from({length:46},()=>new BusSpace());
  let predicted=-Infinity;
  const sample={x:0,y:0,z:0,dx:0,dz:0,pitch:0};
  const screen=new T.Vector3(),front=new T.Vector3(),rear=new T.Vector3(),pose=new T.Object3D();
  const buttons=new Map<Trip,HTMLButtonElement>();
  const shown=new Set<Trip>();
  // Only track candidates with a free slot. Never allocate a timer per bus.
  const displaced=new WeakMap<Trip,number>();
  const pending=new Map<Trip,{since:number;frame:number}>();
  let layoutFrame=0;
  let running:Trip[]=[],minute=-1;
  const nearTrips:Trip[]=[];
  let lastFilter=-Infinity,filterX=Infinity,filterZ=Infinity,filterSize=0;
  const occupied:RailPinBounds[]=[];
  // Index visible pins in 96 px cells. A full-city view can contain several
  // thousand buses, most of which never need a DOM node.
  const cells=new Map<number,number>();
  const links:number[]=[];
  let selected:Trip|undefined;
  let status='';
  const target=new T.Vector3();
  let lastStop=-1,lastBoarding=false;
  function release(){
    if(!selected)return;
    selected=undefined;
    lastStop=-1;
    inspect();
  }
  function hide(){
    for(const button of buttons.values())button.remove();
    buttons.clear();pending.clear();layoutFrame=0;
    group.visible=false;
    movingBuses.clear();
    previous.clear();visible.clear();denied.clear();
    lastFilter=-Infinity;
    release();
  }
  const vicinity=new T.Box2();
  function update(now:number,camera:T.Camera,width:number,h:number,span:number,blocks:RailPinBounds[],center:T.Vector3,night:boolean,paused:boolean){
    const pinHeight=coarsePointer.matches?44:24;
    // Reject remote vehicles before sampling terrain or bridge heights.
    const radius=span*Math.max(1,width/h)*1.6+60;
    vicinity.min.set(center.x-radius,center.z-radius);
    vicinity.max.set(center.x+radius,center.z+radius);
    group.visible=true;
    const seconds=busDaySeconds(now);
    let found=false;
    movingBuses.clear();
    visible.clear();deferred.clear();
    if(span>=400||now<lastFrame||now-lastFrame>5000)previous.clear();
    const dt=Math.min(.5,(now-lastFrame)/1000);
    lastFrame=now;
    for(const driver of previous.values())reserveDriver(driver);
    const refresh=span<400&&(now-predicted>=500||now<predicted||!previous.size);
    if(refresh){predicted=now;for(const cell of forecast)cell.clear();}
    for(const mesh of batches)mesh.count=0;
    lights.visible=night&&span<400;
    const fleet=span<110&&detailed?detailed:meshes;
    // GTFS departures have minute precision. Keep a small working set for
    // interpolation and retire labels when trips finish or leave the viewport.
    if(minute!==Math.floor(seconds/60)){
      minute=Math.floor(seconds/60);
      lastFilter=-Infinity;
      running=trips.filter(({departure,route})=>
        (minute-departure+1440)%1440<=route.stops.at(-1)!.minutes+1);
    }
    // Keep a padded shortlist through small pans and zoom gestures. Fit the
    // entire new viewport inside it, reserving 5 units for one second of travel.
    const shift=Math.max(Math.abs(center.x-filterX),Math.abs(center.z-filterZ));
    if(now-lastFilter>=1000||now<lastFilter||radius+shift>filterSize-5||radius*2<filterSize-35){
      lastFilter=now;filterX=center.x;filterZ=center.z;
      const padding=Math.max(35,radius*.24);
      filterSize=radius+padding;
      nearTrips.length=0;
      let active=0;
      vicinity.expandByScalar(padding);
      for(const trip of running){
        const {route,start}=trip,elapsed=(seconds-start+86400)%86400;
        const state=busProgress(route.stops,elapsed);
        if(!state)continue;
        active++;
        const leg=route.legs[state.index]??route.legs.at(-1)!;
        if(leg.maxX<vicinity.min.x||leg.minX>vicinity.max.x||leg.maxZ<vicinity.min.y||leg.minZ>vicinity.max.y)continue;
        const d=leg.lengths[leg.lengths.length-1]*(state.index===route.legs.length?1:state.fraction);
        if(position(leg,d,screen,flat,vicinity))nearTrips.push(trip);
      }
      vicinity.expandByScalar(-padding);
      status=count+' routes · '+active+' buses · 2026 timetable';
    }
    const layoutTime=performance.now();
    layoutFrame++;
    shown.clear();
    occupied.length=0;
    cells.clear();
    // Reserve the selected pin's space first. Keep the remaining order
    // stable so that two nearby labels do not trade places every frame.
    // Give retained pins priority over newcomers. Two margins prevent
    // near-tangent labels from swapping at consecutive pixel boundaries.
    const retained=Array.from(buttons.keys());
    // Preserve body priority independently of label placement. A zoom or a
    // nearby pin should never evict the vehicle someone is following.
    for(const trip of previous.keys())if(!buttons.has(trip))retained.push(trip);
    // Walk this list forwards. Reversing it gives every unlabelled driver
    // priority over the visible pins, swapping neighbours on every frame.
    for(let i=-1;i<retained.length+nearTrips.length;i++){
      const trip=i<0?selected:i<retained.length?retained[i]:nearTrips[i-retained.length];
      if(!trip||(i>=retained.length&&(buttons.has(trip)||previous.has(trip)))||(trip===selected&&i!==-1))continue;
      const {route,departure}=trip;
      const elapsed=(seconds-trip.start+86400)%86400;
      const half=trip.livery>=2 ? .60 : .56;
      let clock=elapsed;
      if(span<400){
        const read=(time:number,ground=height)=>{
          const move=busProgress(route.stops,time);
          if(!move)return;
          const leg=route.legs[move.index]??route.legs.at(-1)!;
          const distance=leg.lengths.at(-1)!*(move.index===route.legs.length?1:move.fraction);
          position(leg,distance,pose.position,ground);
          position(leg,distance-.32,rear,ground);
          position(leg,distance+.32,front,ground);
          front.sub(rear).normalize();
          const yaw=Math.atan2(front.x,front.z);
          sample.x=pose.position.x;sample.y=pose.position.y;sample.z=pose.position.z;
          sample.dx=Math.sin(yaw);sample.dz=Math.cos(yaw);sample.pitch=-Math.asin(front.y);
          // The Platform 1 stand has parallel kerbs either side of the
          // drive aisle. Pull in along the last straight and unload there.
          if(move.index>=route.legs.length-1){
            const [u,v]=leg.path.at(-1)!;
            if(u===387.19&&v===-323.85){
              const pull=.18*(1-T.MathUtils.smoothstep(leg.lengths.at(-1)!-distance,0,1.45));
              sample.x+=pull*sample.dz;sample.z-=pull*sample.dx;
            }
          }
          return sample;
        };
        let driver=previous.get(trip);
        if(driver){
          // Split long frames so a vehicle can't tunnel through a queue.
          const goal=elapsed<driver.time?elapsed+86400:elapsed;
          let finished=false;
          for(let left=dt;left>0;left-=.1){
            if(!advanceBus(driver,Math.min(.1,left),goal,read,clearance)){finished=true;break;}
          }
          if(finished)continue;
        }else{
          const at=read(elapsed,flat);
          if(!at)continue;
          screen.copy(pose.position).project(camera);
          if(trip!==selected&&(Math.abs(screen.x)>1.12||Math.abs(screen.y)>1.12||Math.abs(screen.z)>1))continue;
          if(denied.has(trip)&&trip!==selected){deferred.add(trip);continue;}
          // Check crossing/turning movements at admission. Buses already
          // on the road retain their slots and continue through the queue.
          read(elapsed);
          const {x,y,z,dx,dz}=at;
          if(movingBuses.blocked(x,y,z,dx,dz,half+.18,.14)||!busFits(at,half,clearance)){
            if(trip===selected){
              found=true;
              target.set(x,y,z);
            }
            deferred.add(trip);continue;
          }
          driver={...at,time:elapsed,rate:1,lane:0,half};
          if(trip!==selected&&forecast.some((cell,i)=>{
            const p=read(elapsed+(i+1)*.5,flat);
            if(!p)return false;
            const other=cell.first(p.x,p.y,p.z,p.dx,p.dz,half+.21,.23);
            return other&&other.dx*p.dx+other.dz*p.dz<.94;
          })){deferred.add(trip);continue;}
          reserveDriver(driver);
        }
        if(refresh||!previous.has(trip)){
          for(let i=0;i<forecast.length;i++){
            const p=read(driver.time+(i+1)*.5,flat);
            if(!p)break;
            forecast[i].add(p.x,p.y,p.z,p.dx,p.dz,half+.18,.16);
          }
        }
        clock=driver.time;
        pose.position.set(driver.x,driver.y,driver.z);
        pose.rotation.set(driver.pitch,Math.atan2(driver.dx,driver.dz),0,'YXZ');
        if(selected===trip)target.copy(pose.position);
        screen.copy(pose.position).project(camera);
        if(Math.abs(screen.x)<=1.14&&Math.abs(screen.y)<=1.14||selected===trip)visible.set(trip,driver);
      }else{
        const move=busProgress(route.stops,elapsed);
        if(!move)continue;
        const leg=route.legs[move.index]??route.legs.at(-1)!;
        const d=leg.lengths.at(-1)!*(move.index===route.legs.length?1:move.fraction);
        if(!position(leg,d,pose.position,flat,trip===selected?undefined:vicinity))continue;
        if(selected===trip)target.copy(pose.position);
      }
      const move=busProgress(route.stops,clock)!;
      const here=route.stops[move.index],next=route.stops[move.index+1]??here;
      const stop=move.boarding?here:next;
      if(selected===trip){
        found=true;
        if(move.index!==lastStop||move.boarding!==lastBoarding){
          lastStop=move.index;
          lastBoarding=move.boarding;
          inspect({route,departure,index:lastStop,boarding:lastBoarding});
        }
      }
      screen.copy(pose.position);
      screen.y+=.38;
      screen.project(camera);
      if(Math.abs(screen.x)>1.02||Math.abs(screen.y)>1.02||Math.abs(screen.z)>1)continue;
      // Finish the actual trip before clearing its stop. Keep reserving
      // this space until the last pixels of the body and lights have gone.
      const coverage=next===here?T.MathUtils.smoothstep(here.minutes*60+20-clock,0,4):1;
      if(span<400){
        pose.updateMatrix();
        if(span<125&&requestAfter!==Infinity&&performance.now()>=requestAfter)requestDetail();
        const mesh=fleet[trip.livery];
        serviceMatrix(mesh,mesh.count++,pose.matrix,coverage);
        if(lights.visible){
          const {x,y,z}=pose.position;
          pose.translateZ(half);
          pose.updateMatrix();
          serviceMatrix(lights,lights.count++,pose.matrix,coverage);
          pose.position.set(x,y,z);
        }
      }
      if(coverage<1)continue;
      const x=Math.round((screen.x+1)*width*.5),y=Math.round((1-screen.y)*h*.5)-10;
      const label=route.pushpak?'✈ '+route.number:route.number;
      const w=Math.max(pinHeight,18+label.length*7);
      const retainedPin=buttons.has(trip),gap=retainedPin?3:11;
      const margin=retainedPin||selected===trip?0:7;
      if(y<pinHeight+gap||x<w/2+margin||x>width-w/2-margin||y>h-65-margin)continue;
      const collides=(b:RailPinBounds)=>Math.abs(x-b.x)<(w+b.w)*.5+gap&&y>b.y-b.h-gap&&y-pinHeight-gap<b.y;
      const cx=Math.floor(x/96),cy=Math.floor(y/96);
      let collision=false;
      if(selected!==trip){
        for(let u=cx-2;u<=cx+2&&!collision;u++)for(let v=cy-1;v<=cy+1&&!collision;v++){
          for(let j=cells.get(u*65536+v)??-1;j>=0;j=links[j]){
            if(collides(occupied[j])){collision=true;break;}
          }
        }
        if(collision||blocks.some(collides))continue;
        // A transient gap while zooming should not flash a new label. Reserve
        // it during qualification so other newcomers cannot steal the slot.
        // With reduced motion a settled scene may never draw another frame.
        if(!paused&&!retainedPin&&layoutFrame>1){
          if(layoutTime<(displaced.get(trip)??0))continue;
          let slot=pending.get(trip);
          if(!slot)pending.set(trip,slot={since:layoutTime,frame:layoutFrame});
          slot.frame=layoutFrame;
        }
      }
      const cell=cx*65536+cy;
      links[occupied.length]=cells.get(cell)??-1;
      cells.set(cell,occupied.length);
      occupied.push({x,y,w,h:pinHeight});
      const slot=pending.get(trip);
      if(slot){
        if(!paused&&selected!==trip&&layoutTime-slot.since<300)continue;
        pending.delete(trip);
      }
      shown.add(trip);
      let button=buttons.get(trip);
      if(!button){
        button=document.createElement('button');
        buttons.set(trip,button);
        button.className=route.pushpak?'flight-pin bus-pin pushpak':'flight-pin bus-pin';
        button.type='button';
        button.textContent=label;
        button.addEventListener('click',()=>{
          if(selected===trip){release();return;}
          follow(trip,trip.x!,trip.z!,trip.index!,trip.boarding!);
        });
        root.append(button);
      }
      trip.index=move.index;trip.boarding=move.boarding;
      trip.x=pose.position.x;trip.z=pose.position.z;
      const description=route.parkAfterArrival&&stop===route.stops.at(-1)
        ?'Pushpak '+route.number+' · Out of service · Aero Plaza'
        :tripLabel(route,move.boarding,stop.name);
      if(button.title!==description){button.title=description;button.setAttribute('aria-label',description);}
      button.style.transform='translate('+x+'px,'+y+'px)';
      if(button.getAttribute('aria-pressed')!==String(selected===trip))button.setAttribute('aria-pressed',String(selected===trip));
    }
    for(const [trip,slot] of pending)if(slot.frame!==layoutFrame)pending.delete(trip);
    for(const [trip,button] of buttons)if(!shown.has(trip)){
      button.remove();
      buttons.delete(trip);
      displaced.set(trip,layoutTime+550);
    }
    const waiting=denied;denied=deferred;deferred=waiting;
    const swap=previous;previous=visible;visible=swap;
    for(const mesh of batches)if(mesh.count){
      mesh.instanceMatrix.clearUpdateRanges();
      mesh.instanceMatrix.addUpdateRange(0,mesh.count*16);
      mesh.instanceMatrix.needsUpdate=true;
    }
    if(!found)release();
  }
  function follow(trip:Trip,x:number,z:number,index:number,boarding:boolean){
    selected=trip;
    target.set(x,0,z);
    lastStop=index;
    lastBoarding=boarding;
    focus(x,z);
    inspect({route:trip.route,departure:trip.departure,index,boarding});
  }
  function shuffle(now:number,inside:(x:number,z:number)=>boolean){
    const seconds=busDaySeconds(now);
    const start=Math.floor(Math.random()*trips.length);
    for(let i=0;i<trips.length;i++){
      const trip=trips[(start+i)%trips.length],{route}=trip;
      const elapsed=(seconds-trip.start+86400)%86400;
      // Leave enough time to land the camera and follow at least one stop.
      if(elapsed+120>=route.stops.at(route.parkAfterArrival?-2:-1)!.minutes*60)continue;
      const move=busProgress(route.stops,elapsed);
      if(!move||move.boarding)continue;
      const leg=route.legs[move.index];
      if(!leg)continue;
      position(leg,leg.lengths.at(-1)!*move.fraction,screen,flat);
      if(!inside(screen.x,screen.z))continue;
      follow(trip,screen.x,screen.z,move.index,move.boarding);
      return true;
    }
    return false;
  }
  function resume(previous?:Trip){
    if(previous){
      selected=trips.find(t=>t.route===previous.route&&t.start===previous.start);
      if(!selected)inspect();
    }
  }
  return {group,bounds,update,hide,dispose,release,resume,shuffle,get selection(){return selected;},get tracking(){return selected?target:undefined;},get status(){return status;}};
}
