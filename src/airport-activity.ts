import { isHelicopter } from './aircraft-kind.ts';
import * as T from 'three';
import { isFreighter, paintAircraft } from './aircraft-livery';
import { arrivalPitch, gateArrivalTime, reserveArrival, reserveParked, reservationsConflict, sampleArrival,
  type AirfieldReservation, type ArrivalMotion } from './airport-arrival-motion';
import { GateService } from './gate-service';
import type { PassengerActivity } from './passenger-activity';
import { planAirportTaxi, planApronShuttles, roundedGroundPath, type ApronGate } from './airport-taxi';
import { aircraftGroundRadius, createObservedAircraft, type ObservedAircraft } from './observed-aircraft';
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

export function addAircraftDisplay(group:T.Group,type:string,callsign:string,at:MapPoint,heading:number,floor:Elevation,surface=.04) {
  const model=createObservedAircraft(type,true,isFreighter(callsign));
  paintAircraft(model.geometry,callsign,model.material);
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
  private readonly reference:GateService[]=[];
  private readonly demos=new Map<ApronGate,GateService>();
  private readonly circuits=new Map<ApronGate,T.CurvePath<T.Vector2>>();

  private service(gate:ApronGate,model:ObservedAircraft,callsign:string|null){
    const {half,span,highWing}=model.geometry.userData.airframe;
    if(half<1.45||highWing||isFreighter(callsign))return;
    const reserved=[...this.circuits.values()].flatMap(path=>path.getSpacedPoints(36));
    const [route]=planApronShuttles(this.field,gate,p=>
      this.serviceRoads.every(q=>Math.abs(p[0]-q.x)>1.45||Math.abs(p[1]-q.y)>1.45)
      &&reserved.every(q=>Math.hypot(p[0]-q.x,p[1]-q.y)>1.46)
      &&this.displayParked.every(a=>length(p,a.p)>a.radius+.8)
      &&this.gates.every(g=>g===gate||length(p,g.stand)>3.55),span);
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
    if(a&&report.observedAt>a.stamp&&!report.ground){
      // The newest airborne observation supersedes an inferred landing,
      // including a change of runway or an aborted approach.
      this.finish(a.id,false);
      a=undefined;
    }
    if(!a){
      // Never jump backwards from a runway-only roll to a gate plan.
      if(final?now>report.observedAt+final.approach*1000:!report.ground)return;
      const age=now-report.observedAt;
      if(age<6000||age>105_000||now<(this.retryAt.get(report.id)??0)||this.completed.has(report.id))return;
      a=this.assign(track,pose,now,hasApproach,final,model);
      if(!a){this.retryAt.set(report.id,now+3500);return;}
      this.retryAt.delete(report.id);
      this.active.set(report.id,a);
    }

    const motion=sampleArrival(a,now);
    const {x,z,agl,dx,dz,pace,phase}=motion;
    const newFix=report.observedAt>a.stamp;
    if(newFix){
      const gap=Math.hypot(x-pose.x,z-pose.z);
      if(gap>8||phase==='Parked'&&track.speed>3){this.finish(a.id,false);return;}
      a.stamp=report.observedAt;
    }

    const parkedFor=(now-gateArrivalTime(a))/1000;
    if(this.group.visible)a.crew?.update(parkedFor,a.gateTime);
    const magnitude=Math.hypot(dx,dz)||1;
    return {...pose,x,z,dx:dx/magnitude,dz:dz/magnitude,agl,phase,ground:phase!=='Final approach',
      pitch:arrivalPitch((now-a.time)/1000-a.finalDuration),moving:pace>.01,estimated:true,held:false,time:now,speedKnots:pace/.0514444};
  }

  private assign(track:FlightTrack,pose:Pose,now:number,hasApproach:boolean,final:Final,model:ObservedAircraft):Arrival|undefined {
    const report=track.report,destination=report.route?.destination.code.toUpperCase();
    if(destination&&destination!=='HYD'&&destination!=='VOHS'||track.course===undefined)return;

    const landed=report.ground&&(hasApproach||destination==='HYD'||destination==='VOHS');
    if(!final&&!landed)return;
    const start:MapPoint=final?track.position:[pose.x,pose.z];
    const heading:MapPoint=final?[final.dx,final.dz]:[pose.dx,pose.dz];
    const surface=final?'air':track.phase==='Taxiing'?'taxi':'runway';
    const type=report.aircraftType??model.geometry.userData.airframe.code??'A320',radius=aircraftGroundRadius(type),reservations:AirfieldReservation[]=[];
    const active=[...this.active.values()],parked=[...this.completed.values()];
    for(const a of active)reservations.push(a.reservation);
    for(const state of parked)reservations.push(reserveParked(state.gate.stand,state.radius,now,state.until));
    for(const {p,radius} of this.displayParked)reservations.push(reserveParked(p,radius,now,now+720_000));

    const gates=this.gates.filter(gate=>[...active,...parked].every(a=>length(a.gate.stand,gate.stand)>radius+a.radius+.42)
      &&this.displayParked.every(a=>length(a.p,gate.stand)>radius+a.radius+.42));

    for(const gate of gates){
      const plan=planAirportTaxi(this.field,gate,start,heading,surface);
      if(!plan||length(start,plan.touchdown)>501||final&&length(plan.touchdown,[final.x,final.z])>1)continue;
      const [exit,...rest]=plan.path;
      const rollLength=length(exit,plan.touchdown);
      const rollEnd=surface==='taxi'?exit:exit.map((end,i)=>T.MathUtils.lerp(end,plan.touchdown[i],Math.min(.32,2.6/rollLength))) as MapPoint;
      const taxi=roundedGroundPath([rollEnd,exit,...rest],2.4),taxiLength=taxi.getLength();
      const base:ArrivalMotion={time:final?report.observedAt:now,start,agl:final?track.height:0,touchdown:plan.touchdown,rollEnd,taxi,taxiLength,
        taxiDuration:Math.max(9,taxiLength/1.15),finalDuration:final?.approach??0,
        rollDuration:surface==='taxi'?0:T.MathUtils.clamp(length(plan.touchdown,rollEnd)/4.2,1.6,46),taxiDelay:0};
      const timings=active.length?[
        [1,0],[1.20,0],[1.48,0],...[6,12,21,33,48,66].map(delay=>[1,delay]),
      ]:[[1,0]];
      for(const [taxiPace,taxiDelay] of timings){
        const motion={...base,taxiDuration:base.taxiDuration*taxiPace,taxiDelay};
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
