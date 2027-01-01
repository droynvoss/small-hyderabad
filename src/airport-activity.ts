import { ContactShades } from './contact-shades';
import { rgiaRemoteGates } from './rgia-layout';
import { runwayPose, WORLD_SPEED_PER_KNOT } from './flight-motion';
import { isHelicopter } from './aircraft-kind.ts';
import * as T from 'three';
import { isFreighter } from './aircraft-livery';
import { taxiSchedule, runwayRoll, arrivalPitch, gateArrivalTime, reserveArrival, reserveParked, reservationsConflict, sampleArrival,
  type AirfieldReservation, type ArrivalMotion } from './airport-arrival-motion';
import { GateService } from './gate-service';
import type { PassengerActivity } from './passenger-activity';
import { planAirportTaxi, planApronShuttles, roundedGroundPath, type ApronGate } from './airport-taxi';
import { aircraftGroundRadius, createPaintedAircraft, type ObservedAircraft } from './observed-aircraft';
import type { FlightTrack, flightPose, runwayFinal } from './flight-motion';
import type { Airport, MapPoint } from './transit-data';

type Elevation=(x:number,z:number)=>number;
type Pose=ReturnType<typeof flightPose>;
export type AirportPosition=Pose&{speedKnots:number};

const length=(a:MapPoint,b:MapPoint)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

function park(model:ObservedAircraft,at:MapPoint,heading:number,floor:Elevation,surface=.04) {
  model.position.set(at[0],floor(...at)-(model.geometry.boundingBox?.min.y??-.22)+surface,at[1]);
  model.rotation.y=heading;
}

export function addAircraftDisplay(group:T.Group,type:string,callsign:string,at:MapPoint,heading:number,floor:Elevation,
  surface=.04,fleet?:Map<string,ObservedAircraft>) {
  // Only permanent exhibits share buffers. Arrivals dispose their own models,
  // and each stand keeps independent transforms, service activity and lamps.
  const key=type+':'+callsign;
  const template=fleet?.get(key);
  let model:ObservedAircraft;
  if(template){
    const lights=template.lights.clone();
    lights.material=template.lights.material.clone();
    lights.onBeforeRender=template.lights.onBeforeRender;
    model=Object.assign(new T.Mesh(template.geometry,template.material),{lights});
    model.add(lights);
  }else{
    model=createPaintedAircraft(type,true,callsign);
    // Propellers and rotor assemblies have independent animation state.
    if(model.children.length===1&&model.children[0]===model.lights)fleet?.set(key,model);
  }
  park(model,at,heading,floor,surface);
  group.add(model);
  return model;
}

type Final=ReturnType<typeof runwayFinal>;
type Arrival=ArrivalMotion&{
  id:string;stamp:number;gate:ApronGate;type:string;callsign:string|null;radius:number;
  gateTime:number;reservation:AirfieldReservation;crew?:GateService;
};

export class RgiaApronActivity {
  readonly group=new T.Group();
  private readonly shades=new ContactShades(this.group,128);
  private readonly reference:GateService[]=[];

  shadeEquipment(span:number,night:boolean){
    if(this.shades.begin(span,190)){
      for(const service of this.reference)service.shade(this.shades,night);
      for(const service of this.demos.values())service.shade(this.shades,night);
      for(const a of this.active.values())a.crew?.shade(this.shades,night);
    }
    this.shades.finish();
  }

  private readonly demos=new Map<ApronGate,GateService>();
  private readonly circuits=new Map<ApronGate,T.CurvePath<T.Vector2>>();

  private service(gate:ApronGate,model:ObservedAircraft,callsign:string|null){
    const {half,span,highWing}=model.geometry.userData.airframe;
    if(half<1.45||highWing&&!gate.remote||isFreighter(callsign))return;
    const reserved=[...this.circuits.values()].flatMap(path=>path.getSpacedPoints(36));
    const [route]=planApronShuttles(this.field,gate,p=>
      this.serviceRoads.every(q=>Math.abs(p[0]-q.x)>1.45||Math.abs(p[1]-q.y)>1.45)
      &&reserved.every(q=>Math.hypot(p[0]-q.x,p[1]-q.y)>1.46)
      &&this.displayParked.every(a=>length(p,a.p)>a.radius+.8)
      &&this.gates.every(g=>g===gate||length(p,g.stand)>3.55)
      &&rgiaRemoteGates.every(g=>g===gate||length(p,g.stand)>3.2),span);
    if(route)this.circuits.set(gate,route);
    const service=new GateService(gate,model,callsign,this.floor,route);
    this.group.add(service.group);
    return service;
  }

  connectDisplay(model:ObservedAircraft,stand:MapPoint,heading:number,airline:string){
    const outward:MapPoint=[-Math.sin(heading),-Math.cos(heading)];
    const pier=this.gates.find(g=>length(g.stand,stand)<.1&&
      g.outward[0]*outward[0]+g.outward[1]*outward[1]>.98);
    if(!pier)return;
    const service=this.service(pier,model,airline);
    if(service)this.reference.push(service);
  }

  updateDisplays(time:number){
    for(const [i,service] of this.reference.entries())service.update((time+21+i*37)%110,110,time+21+i*37);
  }

  demoTurn(gate:ApronGate,model:ObservedAircraft,airline:string,seconds:number){
    let service=this.demos.get(gate);
    if(seconds< -6||seconds>30){
      if(service){
        service.dispose();
        this.demos.delete(gate);
        this.circuits.delete(gate);
      }
      return;
    }
    if(!service){
      service=this.service(gate,model,airline);
      if(service)this.demos.set(gate,service);
    }
    service?.update(seconds,30);
  }

  clearDemo(){
    for(const [gate,service] of this.demos){
      service.dispose();
      this.circuits.delete(gate);
    }
    this.demos.clear();
  }

  passengers(people:PassengerActivity){
    for(const service of this.demos.values())service.passengers(people);
    for(const service of this.reference)service.passengers(people);
    for(const a of this.active.values())a.crew?.passengers(people);
  }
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
    private displayParked:readonly {p:MapPoint;radius:number}[]=[],
    private serviceRoads:readonly T.Vector2[]=[]) {
    this.group.name='RGIA apron activity';
  }

  cancel(id:string){
    this.finish(id,false);
    this.retryAt.delete(id);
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

  estimate(track:FlightTrack,pose:Pose,now:number,reduced:boolean,hasApproach:boolean,final:Final,model:ObservedAircraft):AirportPosition|undefined {
    if(reduced)return;
    const report=track.report;
    if(isHelicopter(report)){
      if(this.active.has(report.id))this.finish(report.id,false);
      return;
    }
    let a=this.active.get(report.id);
    if(a&&report.observedAt>a.stamp&&report.observedAt<=now&&!report.ground){
      // The newest airborne observation supersedes an inferred landing,
      // including a change of runway or an aborted approach.
      this.finish(a.id,false);
      a=undefined;
    }
    if(!a){
      if(!final&&!report.ground)return;
      const age=now-report.observedAt;
      // Reserve a stand only near the runway. Long finals follow the same
      // profile without running the surface planner on each incoming fix.
      if(final&&final.approach-age/1000>45)return;
      if(age<(final?0:6000)||(!final&&age>105_000)||now<(this.retryAt.get(report.id)??0)||this.completed.has(report.id))return;
      a=this.assign(track,pose,now,hasApproach,final,model);
      if(!a){this.retryAt.set(report.id,now+3500);return;}
      this.retryAt.delete(report.id);
      this.active.set(report.id,a);
    }

    const motion=sampleArrival(a,now);
    const {x,z,agl,dx,dz,pace,phase}=motion;
    const newFix=report.observedAt>a.stamp&&report.observedAt<=now;
    if(newFix){
      const gap=Math.hypot(x-pose.x,z-pose.z);
      if(gap>8||phase==='Parked'&&track.speed>3){this.finish(a.id,false);return;}
      a.stamp=report.observedAt;
    }

    const parkedFor=(now-gateArrivalTime(a))/1000;
    if(this.group.visible)a.crew?.update(parkedFor,a.gateTime);
    const magnitude=Math.hypot(dx,dz)||1;
    return {...pose,x,z,dx:dx/magnitude,dz:dz/magnitude,agl,phase,ground:phase!=='Final approach',
      pitch:arrivalPitch((now-a.time)/1000-a.finalDuration),moving:pace>.01,estimated:true,held:false,time:now,speedKnots:pace/WORLD_SPEED_PER_KNOT};
  }

  private assign(track:FlightTrack,pose:Pose,now:number,hasApproach:boolean,final:Final,model:ObservedAircraft):Arrival|undefined {
    const report=track.report,destination=report.route?.destination.code.toUpperCase();
    if(destination&&destination!=='HYD'&&destination!=='VOHS'||track.course===undefined)return;

    const landed=report.ground&&(hasApproach||track.phase==='Landing roll'||destination==='HYD'||destination==='VOHS');
    if(!final&&(!landed||(!track.onStrip&&(track.phase==='Parked'||track.phase==='On the ground'))))return;
    // A late snapshot, a busy gate or streamed scenery can all put the
    // displayed aircraft past touchdown. Continue from that exact point.
    const rolling=final&&now>=report.observedAt+final.approach*1000?runwayPose(final,now):undefined;
    const current=rolling??pose;
    const inbound=rolling?undefined:final;
    const start:MapPoint=inbound?track.position:[current.x,current.z];
    const heading:MapPoint=inbound?[inbound.dx,inbound.dz]:[current.dx,current.dz];
    const surface=inbound?'air':!rolling&&!track.onStrip&&track.phase==='Taxiing'?'taxi':'runway';
    const pace=inbound?.pace??(current.held?0:current.speedKnots*WORLD_SPEED_PER_KNOT);
    const brakingRoom=Math.max(1.2,2.6+(pace*pace-1.6)/.66);
    const type=model.geometry.userData.airframe.code||report.aircraftType||'A321',radius=aircraftGroundRadius(type),reservations:AirfieldReservation[]=[];
    const active=[...this.active.values()],parked=[...this.completed.values()];
    // Changing stands or taxi speed cannot resolve overlapping runway slots.
    const entry=inbound?report.observedAt+inbound.approach*1000:now;
    if(surface!=='taxi'&&active.some(({reservation:r})=>r.rollUntil>r.rollFrom&&
      entry>=r.rollFrom&&entry<r.rollUntil+4000))return;
    for(const a of active)reservations.push(a.reservation);
    for(const state of parked)reservations.push(reserveParked(state.gate.stand,state.radius,now,state.until));
    for(const {p,radius} of this.displayParked)reservations.push(reserveParked(p,radius,now,now+720_000));

    const occupied=[...active,...parked];
    const gates=[...this.gates,...rgiaRemoteGates].filter(gate=>
      (!gate.remote||radius<=(gate.wide?4.2:2.55))&&occupied.every(a=>length(a.gate.stand,gate.stand)>radius+a.radius+.42)
      &&this.displayParked.every(a=>length(a.p,gate.stand)>radius+a.radius+.42));

    for(const gate of gates){
      const plan=planAirportTaxi(this.field,gate,start,heading,surface,brakingRoom);
      if(!plan||inbound&&length(plan.touchdown,[inbound.x,inbound.z])>1)continue;
      const [exit,...rest]=plan.path;
      const rollLength=length(exit,plan.touchdown);
      const rollEnd=surface==='taxi'?exit:exit.map((end,i)=>T.MathUtils.lerp(end,plan.touchdown[i],Math.min(.32,2.6/rollLength))) as MapPoint;
      const schedule=taxiSchedule(roundedGroundPath([rollEnd,exit,...rest],2.4));
      const base:ArrivalMotion={profile:inbound?.profile,time:inbound?report.observedAt:now,start,agl:inbound?track.height:0,touchdown:plan.touchdown,rollEnd,...schedule,
        finalDuration:inbound?.approach??0,
        rollDuration:0,taxiDelay:0};
      const timings=active.length?[
        [1,0],[1.20,0],[1.48,0],...[6,12,21,33,48,66].map(delay=>[1,delay]),
      ]:[[1,0]];
      for(const [taxiPace,taxiDelay] of timings){
        const exitSpeed=schedule.stops[0].speed/taxiPace;
        const motion={...base,taxiDuration:base.taxiDuration*taxiPace,taxiDelay,
          ...runwayRoll(length(plan.touchdown,rollEnd),pace,exitSpeed)};
        const reservation=reserveArrival(motion,radius,gateArrivalTime(motion)+420_000);
        if(reservations.some(other=>reservationsConflict(reservation,other)))continue;
        return {...motion,id:report.id,stamp:report.observedAt,gate,type,callsign:report.callsign,radius,
          gateTime:94,reservation,crew:this.service(gate,model,report.callsign)};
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
    a.crew?.dispose();
    this.circuits.delete(a.gate);
    this.active.delete(id);
  }
}
