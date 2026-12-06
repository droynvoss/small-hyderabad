import * as T from 'three';
import { airlineLivery, paintAircraft } from './aircraft-livery';
import { gateArrivalTime, reserveArrival, reserveParked, reservationsConflict, sampleArrival,
  type AirfieldReservation, type ArrivalMotion } from './airport-arrival-motion';
import { setAircraftLighting, type AircraftLightMode } from './aircraft-lights';
import { createAirportShuttles } from './airport-service';
import { planAirportTaxi, planApronShuttles, roundedGroundPath, type ApronGate } from './airport-taxi';
import { begumpetFlightField, begumpetServiceField } from './begumpet-airport';
import { aircraftGroundRadius, createObservedAircraft, type ObservedAircraft } from './observed-aircraft';
import type { FlightTrack, flightPose } from './flight-motion';
import type { Airport, MapPoint } from './transit-data';

type Elevation=(x:number,z:number)=>number;
type Pose=ReturnType<typeof flightPose>;
export type AirportPosition=Pose&{speedKnots:number};
const smooth=(value:number)=>T.MathUtils.smoothstep(value,0,1);
const length=(a:MapPoint,b:MapPoint)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const point=(p:MapPoint)=>new T.Vector3(p[0],0,p[1]);

function park(model:ObservedAircraft,at:MapPoint,heading:number,floor:Elevation) {
  model.position.set(at[0],floor(...at)-(model.geometry.boundingBox?.min.y??-.22)+.04,at[1]);
  model.rotation.y=heading;
}

export function addAircraftDisplay(group:T.Group,type:string,callsign:string,at:MapPoint,heading:number,floor:Elevation) {
  const model=createObservedAircraft(type,true);
  paintAircraft(model.geometry,callsign,model.material);
  park(model,at,heading,floor);
  group.add(model);
  return model;
}

type Shuttle={route:T.CurvePath<T.Vector2>;duration:number;delay:number};
type RampCrew={
  group:T.Group;
  bridge:T.Mesh<T.BoxGeometry,T.MeshStandardMaterial>;
  boot:T.Mesh<T.BoxGeometry,T.MeshStandardMaterial>;
  fleet:ReturnType<typeof createAirportShuttles>;
};
type Arrival=ArrivalMotion&{
  id:string;stamp:number;gate:ApronGate;type:string;callsign:string|null;radius:number;
  doorOffset:number;doorSide:number;shuttles:Shuttle[];gateTime:number;
  reservation:AirfieldReservation;crew:RampCrew;
};

const bridgeGeometry=new T.BoxGeometry(.29,.29,1);
const bootGeometry=new T.BoxGeometry(.33,.31,.19);
const bridgeCladding=new T.MeshStandardMaterial({color:'#aebdb7',roughness:.78});
const bridgeBoot=new T.MeshStandardMaterial({color:'#687677'});
function rampCrew(id:string,callsign:string|null) {
  const group=new T.Group();
  group.name='RGIA stand service '+id;
  const bridge=new T.Mesh(bridgeGeometry,bridgeCladding),boot=new T.Mesh(bootGeometry,bridgeBoot);
  const fleet=createAirportShuttles(3);
  fleet.paint.color.set(airlineLivery(callsign)?.tail??'#638985');
  bridge.visible=boot.visible=false;
  for(const bus of fleet.buses)bus.visible=false;
  group.add(bridge,boot,...fleet.buses);
  return {group,bridge,boot,fleet};
}

export class RgiaApronActivity {
  readonly group=new T.Group();
  private readonly sample=new T.Vector2();
  private readonly active=new Map<string,Arrival>();
  private readonly retryAt=new Map<string,number>();
  private readonly completed=new Map<string,{stamp:number;until:number;gate:ApronGate;plane:ObservedAircraft;radius:number}>();

  get inProgress() { return this.active.size>0; }

  get availableDemoGates() {
    const parked=[...this.completed.values()];
    return this.gates.filter(gate=>parked.every(a=>length(gate.stand,a.gate.stand)>a.radius+3)
      &&this.displayParked.every(a=>length(gate.stand,a.p)>a.radius+3));
  }

  constructor(private field:Airport,readonly gates:ApronGate[],private floor:Elevation,
    private displayParked:readonly {p:MapPoint;radius:number}[]=[]) {
    this.group.name='RGIA apron activity';
  }

  expire(now:number) {
    for(const [id,arrival] of this.active)if(now>gateArrivalTime(arrival)+1000*(arrival.gateTime+1)){
      this.finish(id,true);
    }
    for(const [id,state] of this.completed)if(now>state.until){
      this.removeParked(state.plane);this.completed.delete(id);
    }
    for(const [id,at] of this.retryAt)if(now-at>180_000)this.retryAt.delete(id);
  }

  replaces(report:FlightTrack['report']) {
    const parked=this.completed.get(report.id);
    if(!parked)return false;
    if(report.observedAt<=parked.stamp)return true;
    this.removeParked(parked.plane);this.completed.delete(report.id);
    return false;
  }

  estimate(track:FlightTrack,pose:Pose,now:number,reduced:boolean,hasApproach:boolean):AirportPosition|undefined {
    if(reduced)return;
    const report=track.report;
    let a=this.active.get(report.id);
    if(!a){
      const age=now-report.observedAt;
      if(age<6000||age>105_000||now<(this.retryAt.get(report.id)??0)||this.completed.has(report.id))return;
      a=this.assign(track,pose,now,hasApproach);
      if(!a){this.retryAt.set(report.id,now+3500);return;}
      this.retryAt.delete(report.id);
      this.active.set(report.id,a);
      this.group.add(a.crew.group);
    }

    const motion=sampleArrival(a,now);
    const {x,z,agl,dx,dz,pace,phase}=motion;
    const newFix=report.observedAt>a.stamp&&now-report.observedAt<13_000;
    if(newFix){
      const gap=Math.hypot(x-pose.x,z-pose.z);
      const climbing=!report.ground&&(track.height>400||track.phase==='Climbing');
      const differentGroundPath=report.ground&&track.speed>3&&(gap>8||phase==='Parked');
      if(climbing||differentGroundPath){this.finish(a.id,false);return;}
      a.stamp=report.observedAt;
      if(!report.ground&&phase==='Final approach'&&gap<10)return {...pose,speedKnots:track.speed};
    }

    const parkedFor=(now-gateArrivalTime(a))/1000;
    this.moveShuttles(a,parkedFor);
    if(phase==='Parked')this.dock(a,parkedFor);
    const magnitude=Math.hypot(dx,dz)||1;
    return {...pose,x,z,dx:dx/magnitude,dz:dz/magnitude,agl,phase,ground:phase!=='Final approach',
      pitch:0,moving:pace>.01,estimated:true,held:false,time:now,speedKnots:pace/.0514444};
  }

  private assign(track:FlightTrack,pose:Pose,now:number,hasApproach:boolean):Arrival|undefined {
    const report=track.report,destination=report.route?.destination.code.toUpperCase();
    if(destination&&destination!=='HYD'&&destination!=='VOHS'||track.course===undefined)return;
    const final=track.phase==='Final approach'&&track.height<320;
    const landed=report.ground&&(hasApproach||destination==='HYD'||destination==='VOHS');
    if(!final&&!landed)return;
    const start:MapPoint=[pose.x,pose.z],heading:MapPoint=[pose.dx,pose.dz];
    const surface=final?'air':track.phase==='Taxiing'?'taxi':'runway';
    const type=report.aircraftType??'A320',radius=aircraftGroundRadius(type),reservations:AirfieldReservation[]=[];
    const active=[...this.active.values()],parked=[...this.completed.values()];
    for(const a of active)reservations.push(a.reservation);
    for(const state of parked)reservations.push(reserveParked(state.gate.stand,state.radius,now,state.until));
    for(const {p,radius} of this.displayParked)reservations.push(reserveParked(p,radius,now,now+720_000));
    const groundRoutes=active.flatMap(a=>a.shuttles.flatMap(bus=>bus.route.getPoints(28)));
    const gates=this.gates.filter(gate=>[...active,...parked].every(a=>length(a.gate.stand,gate.stand)>radius+a.radius+.42)
      &&this.displayParked.every(a=>length(a.p,gate.stand)>radius+a.radius+.42));

    for(const gate of gates){
      const plan=planAirportTaxi(this.field,gate,start,heading,surface);
      if(!plan||length(start,plan.touchdown)>450)continue;
      const [exit,...rest]=plan.path;
      const forward=(plan.touchdown[0]-start[0])*pose.dx+(plan.touchdown[1]-start[1])*pose.dz;
      if(final&&(forward<2||forward<length(start,plan.touchdown)*.72))continue;
      const rollLength=length(exit,plan.touchdown);
      const rollEnd=surface==='taxi'?exit:exit.map((end,i)=>T.MathUtils.lerp(end,plan.touchdown[i],Math.min(.32,2.6/rollLength))) as MapPoint;
      const taxi=roundedGroundPath([rollEnd,exit,...rest],2.4),taxiLength=taxi.getLength();
      const shuttleRoutes=planApronShuttles(this.field,gate,
        p=>groundRoutes.every(q=>Math.hypot(p[0]-q.x,p[1]-q.y)>1.25)
          &&this.displayParked.every(a=>length(p,a.p)>a.radius+.50));
      if(shuttleRoutes.length!==3)continue;
      const shuttles=shuttleRoutes.map((route,i)=>({route,duration:Math.max(7,route.getLength()/.85),delay:2+i*5}));
      const gateTime=Math.max(37,...shuttles.map(shuttle=>2*(shuttle.delay+shuttle.duration)+15));
      const base:ArrivalMotion={time:now,start,agl:Math.min(pose.agl,240),touchdown:plan.touchdown,rollEnd,taxi,taxiLength,
        taxiDuration:Math.max(9,taxiLength/1.15),finalDuration:final?T.MathUtils.clamp(forward/(track.speed*.05144),3,33):0,
        rollDuration:surface==='taxi'?0:T.MathUtils.clamp(length(plan.touchdown,rollEnd)/4.2,1.6,46),taxiDelay:0};
      const timings=active.length?[
        [0,1,0],[0,1.20,0],[0,1.48,0],
        ...[6,12,21,33,48,66].map(delay=>final?[delay,1,0]:[0,1,delay]),
        ...[8,18,32,48,68,90].map(delay=>[final?Math.min(delay,25):0,1.2,delay]),
      ]:[[0,1,0]];
      for(const [extraFinal,taxiPace,taxiDelay] of timings){
        const motion={...base,finalDuration:base.finalDuration+extraFinal,taxiDuration:base.taxiDuration*taxiPace,taxiDelay};
        const reservation=reserveArrival(motion,radius,gateArrivalTime(motion)+420_000);
        if(reservations.some(other=>reservationsConflict(reservation,other)))continue;
        const widebody=/^(A3[358]|B7[478])/.test(type);
        return {...motion,id:report.id,stamp:report.observedAt,gate,type,callsign:report.callsign,radius,
          doorOffset:widebody?2.75:type==='A321'||type==='A21N'?1.8:1.49,doorSide:widebody?.38:.25,
          shuttles,gateTime,reservation,crew:rampCrew(report.id,report.callsign)};
      }
    }
  }

  private removeParked(plane:ObservedAircraft) {
    plane.removeFromParent();plane.geometry.dispose();plane.material.dispose();
    plane.lights.geometry.dispose();plane.lights.material.dispose();
  }

  private finish(id:string,parked:boolean) {
    const a=this.active.get(id);
    if(!a)return;
    if(parked){
      const [dx,dz]=a.gate.outward;
      const plane=addAircraftDisplay(this.group,a.type,a.callsign??'',a.gate.stand,Math.atan2(-dx,-dz),this.floor);
      this.completed.set(id,{stamp:a.stamp,until:gateArrivalTime(a)+420_000,gate:a.gate,plane,radius:a.radius});
    }
    a.crew.group.removeFromParent();
    a.crew.fleet.paint.dispose();
    this.active.delete(id);
  }

  private dock(a:Arrival,seconds:number) {
    const {stand,bridge,outward,height}=a.gate;
    const {bridge:jetway,boot}=a.crew;
    const near=new T.Vector3(bridge[0],height,bridge[1]);
    const [dx,dz]=outward;
    const planeDoor=new T.Vector3(stand[0]-dx*a.doorOffset-dz*a.doorSide,this.floor(...stand)+.68,stand[1]-dz*a.doorOffset+dx*a.doorSide);
    const docking=smooth((seconds-1)/7),far=near.clone().lerp(planeDoor,docking);
    jetway.visible=boot.visible=docking>.015;
    jetway.position.copy(near).lerp(far,.5);
    jetway.scale.z=near.distanceTo(far);
    jetway.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),far.clone().sub(near).normalize());
    boot.position.copy(far);boot.quaternion.copy(jetway.quaternion);
  }

  private moveShuttles(a:Arrival,seconds:number) {
    for(const [i,{route,duration,delay}] of a.shuttles.entries()){
      const bus=a.crew.fleet.buses[i],departure=a.gateTime-1-delay-duration;
      const u=smooth((seconds-delay)/duration)*(1-smooth((seconds-departure)/duration));
      const position=route.getPoint(u,this.sample),direction=route.getTangent(u);
      bus.visible=true;
      bus.position.set(position.x,this.floor(position.x,position.y)+.09,position.y);
      bus.rotation.y=Math.atan2(direction.x,direction.y);
    }
  }
}

export class BegumpetTraining {
  readonly group=new T.Group();
  private readonly plane=createObservedAircraft('C172',true);
  private readonly departure:T.CatmullRomCurve3;
  private readonly arrival:T.CatmullRomCurve3;
  private readonly loop:T.CatmullRomCurve3;

  constructor(private floor:Elevation) {
    this.group.name='Begumpet training circuit';
    this.group.add(this.plane);
    const [runwayStart,runwayEnd]=begumpetFlightField.runways[0].p;
    const stand=begumpetServiceField.stands[0];
    const apron=stand.at(-1)!;
    const parallel=[68,-517.4] as MapPoint;
    const holding=[-100,-521.7] as MapPoint;
    const outbound:MapPoint[]=[...stand,apron,parallel,holding,[-105,-532.6],[-91,-533.6],[-49,-534.5],runwayEnd];
    this.departure=new T.CatmullRomCurve3(outbound.filter((p,i)=>!i||length(p,outbound[i-1])>.04).map(point));
    const inbound:MapPoint[]=[runwayStart,[-72,-534],[-9,-535.3],[56,-536.5],[74,-535.1],
      [73,-526.2],[72,-518.1],...stand.slice().reverse()];
    this.arrival=new T.CatmullRomCurve3(inbound.map(point));
    const circuit:MapPoint[]=[[470,-450],[598,-210],[403,94],[31,178],[-376,15],[-545,-249],[-398,-405],[-22,-465]];
    const airbornePath:MapPoint[]=[runwayEnd,...circuit,...circuit,[-355,-511],[-264,-530],runwayStart];
    this.loop=new T.CatmullRomCurve3(airbornePath.map(point));
  }

  update(time:number,mode:AircraftLightMode,reduced:boolean) {
    const t=reduced?0:time%1130;
    const route=t<55?this.departure:t<1080?this.loop:this.arrival;
    const flying=t>=55&&t<1080;
    const f=t<55?T.MathUtils.clamp((t-4)/51,0,1):flying?(t-55)/1025:T.MathUtils.clamp((t-1080)/39,0,1);
    const p=route.getPointAt(f),d=route.getTangentAt(f);
    const lift=flying?(8+112*smooth(f/.10))*smooth((1-f)/.11):t<55?8*smooth((f-.83)/.17):0;
    park(this.plane,[p.x,p.z],Math.atan2(d.x,d.z),this.floor);
    this.plane.position.y+=lift;
    this.plane.rotation.x=flying?-.075*(smooth(f/.04)-smooth((f-.06)/.10)):-.07*smooth((f-.93)/.07);
    this.plane.rotation.z=flying?-.16*smooth(f/.16)*smooth((1-f)/.18):0;
    setAircraftLighting(this.plane.lights,mode,flying?'Cruise':'Taxiing',time*1000,0);
  }
}
