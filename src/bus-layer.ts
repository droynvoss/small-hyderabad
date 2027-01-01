import { ContactShades } from './contact-shades';
import { applyIllustratedMaterial } from './illustrated-material.ts';
import { createShelters, type Kerb } from './bus-shelters';
import * as T from 'three';
import { enableServiceFade,serviceMatrix } from './service-fade';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createAirportBusGeometry, createBusGeometry } from './road-vehicle-art';
import { BusSpace, movingBuses, advanceBus, reserveDriver, busFits, type Driver } from './bus-clearance';
import { sameKerb, busCall, busDaySeconds, busLivery, busProgress, stopDwell, busStopTime } from './bus-clock';
import { chooseService, markGroup } from './service-chooser';
import { yieldBusTask } from './bus-routes';
export { loadBusNetwork } from './bus-routes';
import type { BusLeg, BusRoute, BusNetwork } from './bus-routes';
import type { RailPinBounds } from './rail-pins';

type Height=(x:number,z:number,road:BusLeg['roads'][number])=>number;
type StopState={index:number;boarding:boolean};
type Trip={route:BusRoute;departure:number;start:number;livery:number;pin?:StopState&{sampled:number;x:number;z:number}};
export type BusDetails={route:BusRoute;departure:number;index:number;boarding:boolean};
const flat=()=>0;
function tripLabel(route:BusRoute,boarding:boolean,stop:string){
  return (route.pushpak?'Pushpak ':'')+route.number+' to '+route.stops.at(route.parkAfterArrival?-2:-1)!.name+' · '+(boarding?'At ':'Next ')+stop;
}

function segmentAt(leg:BusLeg,distance:number){
  const {lengths}=leg;
  let low=1,high=lengths.length-1;
  while(low<high){
    const mid=(low+high)>>1;
    if(lengths[mid]<distance)low=mid+1;
    else high=mid;
  }
  return low-1;
}

function position(leg:BusLeg,distance:number,at:T.Vector3,height:Height,view?:T.Box2){
  const i=segmentAt(leg,distance),low=i+1,j=i*2,{points,lengths}=leg;
  const x=points[j]/100,z=points[j+1]/100,u=points[j+2]/100,v=points[j+3]/100;
  const t=T.MathUtils.clamp((distance-lengths[i])/(lengths[low]-lengths[i]||1),0,1);
  const a=x+(u-x)*t,b=z+(v-z)*t;
  if(view&&(a<view.min.x||a>view.max.x||b<view.min.y||b>view.max.y))return;
  return at.set(a,height===flat ? .016 : height(a,b,leg.roads[i])+.016,b);
}

function sampleFlat(route:BusRoute,elapsed:number,at:T.Vector3,view?:T.Box2){
  const move=busProgress(route.stops,elapsed);
  if(!move)return;
  const leg=route.legs[move.index]??route.legs.at(-1)!;
  const distance=leg.lengths.at(-1)!*(move.index===route.legs.length?1:move.fraction);
  if(position(leg,distance,at,flat,view))return move;
}

function recordPin(trip:Trip,pose:T.Vector3,move:StopState,time:number){
  const pin=trip.pin??={sampled:time,x:pose.x,z:pose.z,index:move.index,boarding:move.boarding};
  pin.sampled=time;
  pin.x=pose.x;pin.z=pose.z;
  pin.index=move.index;pin.boarding=move.boarding;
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

export async function createBusLayer({busLegs,busRoutes}:BusNetwork,root:HTMLElement,height:Height,clearance:(x:number,z:number,y:number,r:number)=>number,focus:(x:number,z:number)=>void,inspect:(details?:BusDetails)=>void,
  prepare?:(group:T.Group)=>Promise<void>|undefined,kerb?:Kerb,ground?:(x:number,z:number)=>number){
  const group=new T.Group();
  group.name='TGSRTC scheduled buses';
  const shelters=kerb&&ground?createShelters(busLegs,kerb,ground,clearance):undefined;
  if(shelters)group.add(shelters.mesh);
  // Airport trips get first pick of empty label slots at interchange stops.
  const routes=[...busRoutes].sort((a,b)=>Number(b.pushpak)-Number(a.pushpak));
  // Several liners share the same published minute. Dispatch them within
  // that minute so all can occupy the boarding kerb without spawning on top.
  const slots=new Uint8Array(2880);
  const trips:Trip[]=[];
  // Difference arrays count starts and finishes (including midnight wrap)
  // without walking every minute of every trip on the input thread.
  const concurrent=Array.from({length:4},()=>new Int32Array(1440));
  await yieldBusTask();
  let deadline=performance.now()+5;
  for(let i=0;i<routes.length;i++){
    if(i%64===0&&performance.now()>=deadline){await yieldBusTask();deadline=performance.now()+5;}
    const route=routes[i];
    const duration=Math.ceil(route.stops.at(-1)!.minutes)+2;
    for(let j=0;j<route.departures.length;j++){
      const departure=route.departures[j],livery=busLivery(route.pushpak,i,j);
      let start=departure*60;
      if(route.pushpak){
        const slot=route.parkAfterArrival?1440+Math.floor(departure+route.stops.at(-2)!.minutes)%1440:departure;
        start+=slots[slot]++*(route.parkAfterArrival?12:15);
      }
      trips.push({route,departure,start,livery});
      const minutes=concurrent[livery],end=departure+duration;
      minutes[departure]++;
      if(end>=1440)minutes[0]++;
      minutes[end%1440]--;
    }
  }
  const count=new Set(busRoutes.map(r=>r.number)).size;
  const bounds=new T.Box2();
  const point=new T.Vector2();
  for(const leg of busLegs){
    bounds.expandByPoint(point.set(leg.minX,leg.minZ));
    bounds.expandByPoint(point.set(leg.maxX,leg.maxZ));
  }
  const coarsePointer=matchMedia('(pointer: coarse)');
  const meshes:T.InstancedMesh<T.BufferGeometry,T.MeshStandardMaterial>[]=[];
  for(let index=0;index<concurrent.length;index++){
    await yieldBusTask();
    let active=0,capacity=0;
    for(const delta of concurrent[index]){
      active+=delta;
      capacity=Math.max(capacity,active);
    }
    const {body,trim}=index>=2?createAirportBusGeometry(index===3):createBusGeometry(index,true);
    const mesh=new T.InstancedMesh(mergeGeometries([body,trim])!,new T.MeshStandardMaterial({vertexColors:true}),capacity);
    applyIllustratedMaterial(mesh.material,.65,'model');
    enableServiceFade(mesh);
    body.dispose();trim.dispose();
    mesh.count=0;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;
    group.add(mesh);
    meshes.push(mesh);
  }
  const lights=headlamps(meshes.reduce((n,m)=>n+m.instanceMatrix.count,0));
  enableServiceFade(lights);
  group.add(lights);
  const shades=new ContactShades(group,160);
  const batches=[...meshes,lights];
  await prepare?.(group);
  let detailed:typeof meshes|undefined,requestAfter=0,disposed=false;
  function requestDetail(){
    requestAfter=Infinity;
    void import('./painted-asset').then(async({loadBusPaint,disposePaintedAsset})=>{
      const assets=await Promise.all(meshes.map((_,i)=>loadBusPaint(i)));
      if(disposed){assets.forEach(disposePaintedAsset);return;}
      const pendingFleet=new T.Group();
      const ready=assets.map(({geometry,material},i)=>{
        applyIllustratedMaterial(material,.68,'model');
        const mesh=new T.InstancedMesh(geometry,material,meshes[i].instanceMatrix.count);
        mesh.name=['City Ordinary','Express','Pushpak','Green Metro Express'][i];
        mesh.count=0;
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
        mesh.frustumCulled=false;
        enableServiceFade(mesh);
        pendingFleet.add(mesh);
        return mesh;
      });
      // A zero instance count still lets Three query shader uniforms during
      // rendering. Keep the fleet off-scene until the program has linked.
      try{await prepare?.(pendingFleet);}
      catch(error){assets.forEach(disposePaintedAsset);throw error;}
      if(disposed){assets.forEach(disposePaintedAsset);return;}
      group.add(...ready);
      batches.push(...ready);
      detailed=ready;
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
  const sample={x:0,y:0,z:0,dx:0,dz:0,pitch:0,pull:0};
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
  const owners:Trip[]=[];
  const nearby=new Map<Trip,Trip[]>();
  function selectTrip(trip:Trip){
    const pin=trip.pin;
    if(pin)follow(trip,pin.x,pin.z,pin.index,pin.boarding);
  }
  // Index visible pins in 96 px cells. A full-city view can contain several
  // thousand buses, most of which never need a DOM node.
  const cells=new Map<number,number>();
  const links:number[]=[];
  const trackedBody={a:new T.Vector3(),b:new T.Vector3()};
  const trackedPath={count:0,segments:[trackedBody]};
  const trackedTip=new T.Vector3();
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
  function hide(preserveSelection=false){
    occupied.length=0;
    for(const button of buttons.values())button.remove();
    buttons.clear();pending.clear();layoutFrame=0;
    group.visible=false;
    movingBuses.clear();
    previous.clear();visible.clear();denied.clear();
    lastFilter=-Infinity;
    if(!preserveSelection)release();
  }
  const vicinity=new T.Box2();
  function update(now:number,camera:T.Camera,width:number,h:number,span:number,blocks:RailPinBounds[],center:T.Vector3,night:boolean,paused:boolean,street?:BusSpace,passengers?:import('./passenger-activity').PassengerActivity,hold?:import('./bus-clearance').CrossingHold,roadCoverageAt?:(x:number,z:number)=>number){
    trackedPath.count=0;
    const pinHeight=coarsePointer.matches?44:24;
    const topInset=coarsePointer.matches&&width<681?50:0;
    // Reject remote vehicles before sampling terrain or bridge heights.
    const radius=span*Math.max(1,width/h)*1.6+60;
    vicinity.min.set(center.x-radius,center.z-radius);
    vicinity.max.set(center.x+radius,center.z+radius);
    group.visible=true;
    shelters?.update(center,span,width/h);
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
    const shade=shades.begin(span);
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
        nearTrips.push(trip);
      }
      vicinity.expandByScalar(-padding);
      status=count+' routes · '+active+' buses · 2026 timetable';
    }
    const layoutTime=performance.now();
    layoutFrame++;
    shown.clear();
    occupied.length=owners.length=0;
    nearby.clear();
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
      let clock=elapsed,fraction=0,move:StopState|undefined;
      if(span<400){
        const read=(time:number,ground=height)=>{
          const move=busProgress(route.stops,time);
          if(!move)return;
          const leg=route.legs[move.index]??route.legs.at(-1)!;
          const distance=leg.lengths.at(-1)!*(move.index===route.legs.length?1:move.fraction);
          position(leg,distance,pose.position,ground);
          position(leg,distance-.32,rear,ground);
          position(leg,distance+.32,front,ground);
          // Support the chassis on both axles over crests and ramp joins.
          pose.position.y=Math.max(pose.position.y,(front.y+rear.y)*.5);
          front.sub(rear).normalize();
          const yaw=Math.atan2(front.x,front.z);
          sample.x=pose.position.x;sample.y=pose.position.y;sample.z=pose.position.z;
          sample.dx=Math.sin(yaw);sample.dz=Math.cos(yaw);sample.pitch=-Math.asin(front.y);
          sample.pull=0;
          if(shelters&&ground!==flat&&!route.pushpak&&shelters.mesh.visible){
            // Ease towards the kerb over the last 24 m. The driver still
            // checks every move against walls, buses and street traffic.
            if(distance<2.4)sample.pull=(shelters.offsets.get(leg)??0)*(1-T.MathUtils.smoothstep(distance,.1,2.4));
            const remaining=leg.lengths.at(-1)!-distance;
            if(remaining<2.4&&move.index+1<route.legs.length){
              const next=route.legs[move.index+1],p=next.points;
              const a=p[2]-p[0],b=p[3]-p[1];
              if(a*sample.dx+b*sample.dz>.97*Math.hypot(a,b))
                sample.pull=Math.max(sample.pull,(shelters.offsets.get(next)??0)*(1-T.MathUtils.smoothstep(remaining,.1,2.4)));
            }
          }
          // The Platform 1 stand has parallel kerbs either side of the
          // drive aisle. Pull in along the last straight and unload there.
          if(move.index>=route.legs.length-1){
            if(leg.points.at(-2)===38719&&leg.points.at(-1)===-32385){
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
            if(!advanceBus(driver,Math.min(.1,left),goal,read,clearance,street,hold)){finished=true;break;}
          }
          if(finished)continue;
        }else{
          // Reject offscreen trips before sampling both axles, road
          // height and clearance. A close view may include a busy depot.
          if(trip!==selected){
            if(!sampleFlat(route,elapsed,screen))continue;
            screen.project(camera);
            if(Math.abs(screen.x)>1.12||Math.abs(screen.y)>1.12||Math.abs(screen.z)>1)continue;
            if(denied.has(trip)){deferred.add(trip);continue;}
          }
          // Check crossing/turning movements at admission. Buses already
          // on the road retain their slots and continue through the queue.
          const at=read(elapsed);
          if(!at)continue;
          const {x,y,z,dx,dz}=at;
          // Retry on the next frame when passing street traffic clears.
          // A blocked lane delays admission, but must not cancel a tracked
          // trip as we cross from the overview into street-level traffic.
          if(street?.blocked(x,y,z,dx,dz,half+.09,.14)||hold?.(x,z,dx,dz,half,true,y)||
            movingBuses.blocked(x,y,z,dx,dz,half+.18,.14)||!busFits(at,half,clearance)){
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
        const progress=busProgress(route.stops,clock);
        if(!progress)continue;
        move=progress;
        fraction=progress.fraction;
      }else{
        // At this scale a bus moves less than a pixel in 100 ms. Reproject
        // every frame during a pan, but interpolate only the tracked bus
        // every frame. Other pins can reuse their latest timetable sample.
        const pin=trip.pin;
        if(selected!==trip&&pin&&now>=pin.sampled&&now-pin.sampled<100){
          pose.position.set(pin.x,.016,pin.z);
          move=pin;
        }else{
          move=sampleFlat(route,elapsed,pose.position,trip===selected?undefined:vicinity);
          if(!move)continue;
          recordPin(trip,pose.position,move,now);
        }
        if(selected===trip)target.copy(pose.position);
      }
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
      // Keep tracking the trip while a camera flight crosses an unloaded district.
      const pavement=span<400?roadCoverageAt?.(pose.position.x,pose.position.z)??1:1;
      if(!pavement)continue;
      const coverage=pavement*(next===here?T.MathUtils.smoothstep(here.minutes*60+20-clock,0,4):1);
      if(span<400){
        pose.updateMatrix();
        if(span<125&&requestAfter!==Infinity&&performance.now()>=requestAfter)requestDetail();
        const mesh=fleet[trip.livery];
        serviceMatrix(mesh,mesh.count++,pose.matrix,coverage);
        if(shade)shades.vehicle(pose,.286,2*half,coverage,night);
        if(selected===trip&&coverage>.5&&span<90){
          trackedPath.count=1;
          trackedBody.a.set(0,.19,-half).applyMatrix4(pose.matrix);
          trackedBody.b.set(0,.19,half).applyMatrix4(pose.matrix);
          // The upper end changes as the bus turns. Anchor the number
          // above both ends, including the width of the roof.
          for(let i=0;i<2;i++){
            trackedTip.copy(i?trackedBody.b:trackedBody.a);
            trackedTip.y+=.21;
            screen.y=Math.max(screen.y,trackedTip.project(camera).y+.16*camera.projectionMatrix.elements[5]);
          }
        }
        if(passengers&&move.boarding&&coverage>.9&&!(route.parkAfterArrival&&here===next)){
          const {x,y,z}=pose.position;
          const airport=route.pushpak&&Math.abs(z-1858.33)<.22&&Math.abs(x+364.46)<3.5;
          passengers.exchange(x,y,z,Math.sin(pose.rotation.y),Math.cos(pose.rotation.y),
            clock-here.minutes*60,stopDwell(route.stops,move.index),half-.115,trip.livery>=2?-.06:-.34,
            airport?'airport':'bus',street,here===next||route.parkAfterArrival&&move.index===route.stops.length-2
              ?'arrival':move.index===0||route.pushpak&&!route.parkAfterArrival&&move.index===1?'departure':'both');
        }
        if(lights.visible){
          const {x,y,z}=pose.position;
          pose.translateZ(half);
          pose.updateMatrix();
          // A rigid extension of the bus nose dives into the pavement on
          // a rising grade. Fit only the light stamp to the road ahead.
          const leg=route.legs[move.index]??route.legs.at(-1)!;
          const start=move.index===route.legs.length?leg.lengths.at(-1)!:leg.lengths.at(-1)!*fraction;
          const m=pose.matrix.elements,bx=m[12],bz=m[14];
          const pavement=(d:number)=>height(bx+d*m[8],bz+d*m[10],leg.roads[segmentAt(leg,start+half+d)]);
          const near=pavement(0),mid=pavement(.36),far=pavement(.73);
          // Keep the two lamp lenses attached even at a deck transition.
          m[13]+=T.MathUtils.clamp(near+.021-m[13],-.023,.023);
          m[9]=T.MathUtils.clamp(Math.max((mid+.021-m[13])/.36,(far+.021-m[13])/.73),-.19,.19);
          serviceMatrix(lights,lights.count++,pose.matrix,coverage);
          pose.position.set(x,y,z);
        }
      }
      if(coverage<1)continue;
      const x=Math.round((screen.x+1)*width*.5);
      let y=Math.round((1-screen.y)*h*.5)-10;
      const label=route.pushpak?'✈ '+route.number:route.number;
      const badge=span>=400&&span<=2300&&selected!==trip?7:0;
      const w=Math.max(pinHeight,18+label.length*7.5)+2*badge,boxHeight=pinHeight+badge;
      const retainedPin=buttons.has(trip),gap=retainedPin?3:route.pushpak||selected===trip?5:11;
      const margin=retainedPin||selected===trip?0:7;
      if(y<topInset+boxHeight+gap||x<w/2+margin||x>width-w/2-margin||y>h-65-margin)continue;
      const collides=(b:RailPinBounds)=>Math.abs(x-b.x)<(w+b.w)*.5+gap&&y>b.y-b.h-gap&&y-boxHeight-gap<b.y;
      let lift=0;
      if((selected===trip||route.pushpak)&&blocks.some(collides)){
        const home=y;
        for(const offset of [18,34,48]){
          y=home-offset;
          if(y>=topInset+boxHeight&&!blocks.some(collides)){lift=offset;break;}
        }
        if(!lift)continue;
      }
      const cx=Math.floor(x/96),cy=Math.floor(y/96);
      let collision=false;
      if(selected!==trip){
        for(let u=cx-2;u<=cx+2&&!collision;u++)for(let v=cy-1;v<=cy+1&&!collision;v++){
          for(let j=cells.get(u*65536+v)??-1;j>=0;j=links[j]){
            if(!collides(occupied[j]))continue;
            collision=true;
            // At district scale offer nearby departures behind a retained
            // label. At citywide scale one cell can contain hundreds of trips.
            const owner=owners[j];
            if(span>=400&&span<=2300&&owner!==selected&&shown.has(owner)){
              let group=nearby.get(owner);
              if(!group)nearby.set(owner,group=[owner]);
              group.push(trip);
            }
            break;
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
      occupied.push({x,y,w,h:boxHeight});
      owners.push(trip);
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
          const group=nearby.get(trip);
          if(!group)return selectTrip(trip);
          chooseService('Nearby buses',group.map(bus=>{
            const pin=bus.pin!;
            const stop=bus.route.stops[Math.min(pin.index+(pin.boarding?0:1),bus.route.stops.length-1)];
            const clock=busStopTime(bus.departure+stop.minutes);
            return {text:tripLabel(bus.route,pin.boarding,stop.name)+' · '+clock,select:()=>selectTrip(bus)};
          }));
        });
        root.append(button);
      }
      if(span<400)recordPin(trip,pose.position,move,-Infinity);
      const description=route.parkAfterArrival&&stop===route.stops.at(-1)
        ?'Pushpak '+route.number+' · Out of service · Aero Plaza'
        :tripLabel(route,move.boarding,stop.name);
      if(button.dataset.tip!==description)button.dataset.tip=description;
      if(lift||button.style.getPropertyValue('--bus-lift'))button.style.setProperty('--bus-lift',lift?lift+'px':'');
      button.style.transform='translate('+x+'px,'+y+'px)';
      if(button.getAttribute('aria-pressed')!==String(selected===trip))button.setAttribute('aria-pressed',String(selected===trip));
    }
    shades.finish();
    for(const trip of shown)markGroup(buttons.get(trip)!,nearby.get(trip)?.length??1,'buses');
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
    if(passengers)shelters?.waiters(passengers);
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
  function pickStop(camera:T.Camera,x:number,y:number,width:number,h:number,radius:number,temple:boolean){
    if(!group.visible)return;
    const leg=shelters?.pick(camera,x,y,width,h,radius,temple);
    if(!leg)return;
    // Do the timetable lookup on tap, never while drawing or panning.
    const calls=new Map<BusRoute,number>();
    let name='';
    for(const route of routes){
      const i=route.legs.indexOf(leg);
      if(i>=0){name=route.stops[i].name;break;}
    }
    if(!name)return;
    for(const route of routes){
      const i=route.legs.findIndex((other,j)=>route.stops[j].name===name&&sameKerb(leg.points,other.points));
      if(i>=0&&!(route.parkAfterArrival&&i===route.legs.length-1))calls.set(route,i);
    }
    const services=trips.filter(t=>calls.has(t.route));
    function rows(now:number){
      const next=new Map<string,{at:number;label:string;follow?:()=>boolean}>();
      for(const trip of services){
        const {route,start}=trip,index=calls.get(route)!;
        const label=route.number+' → '+route.stops.at(route.parkAfterArrival?-2:-1)!.name;
        const {at,running}=busCall(start,route.stops[index].minutes,now);
        if((next.get(label)?.at??Infinity)<=at)continue;
        const followRun=()=>{
          const move=sampleFlat(route,(busDaySeconds(lastFrame)-start+86400)%86400,screen);
          if(!move||move.index>index)return false;
          follow(trip,screen.x,screen.z,move.index,move.boarding);
          return true;
        };
        next.set(label,{at,label,follow:running?followRun:undefined});
      }
      return [...next.values()].sort((a,b)=>a.at-b.at).slice(0,4);
    }
    if(services.length)return {name,rows};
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
  return {group,bounds,labelBounds:occupied,shelters:shelters?.mesh,update,hide,dispose,release,resume,shuffle,pickStop,get selection(){return selected;},get tracking(){return selected?target:undefined;},get followedBus(){return selected&&trackedPath.count?trackedPath:undefined;},get status(){return status;}};
}
