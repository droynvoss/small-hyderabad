import * as T from 'three';
import type { RgiaApronActivity } from './airport-activity';
import { arrivalPitch, sampleArrival, taxiSchedule, type ArrivalMotion } from './airport-arrival-motion';
import { followTaxiLine } from './taxi-centreline';
import { taxiAt } from './taxi-timing';
import { fallbackLineup, fallbackDeparture, fallbackRunwaySlots } from './airport-fallback-motion';
import { setAircraftLighting, type AircraftLightMode } from './aircraft-lights';
import { airlineLivery } from './aircraft-livery';
import { planAirportTaxi, roundedGroundPath, type ApronGate } from './airport-taxi';
import { flightTrackArea, type FlightPhase } from './flight-motion';
import { aircraftExtent, aircraftTypeName, createPaintedAircraft } from './observed-aircraft';
import type { Airport, MapPoint } from './transit-data';

type DisplayPlane = {
  id:string; type:string; airline:string; carrier:string; role:'arrival'|'departure'|'overflight'; slot:number;
  model:ReturnType<typeof createPaintedAircraft>;
  air:ReturnType<typeof createPaintedAircraft>;
  gear?:ReturnType<typeof createPaintedAircraft>;
  label:HTMLButtonElement; phase:FlightPhase; ground:boolean;
};
type Runway=ReturnType<typeof flightTrackArea>['runways'][number];
const approachSeconds=115;

export class AirportFlightDemo {
  readonly group=new T.Group();
  private readonly planes:DisplayPlane[];
  private readonly runway:Runway;
  private readonly lineup:ReturnType<typeof fallbackLineup>;
  private period=fallbackRunwaySlots(0).duration;
  private readonly arrivals:(ArrivalMotion&{gate?:ApronGate})[]=[];
  private readonly iconPosition=new T.Vector3();
  private readonly heading=new T.Vector3();
  private readonly trail=new T.Vector3();
  private readonly rotation=new T.Euler(0,0,0,'YXZ');
  opacity=0;
  private time=65;

  constructor(private readonly field:Airport,private readonly elevationAt:(x:number,z:number)=>number,
    labelRoot:HTMLElement,select:(id:string)=>void) {
    this.runway=flightTrackArea(field).runways[0];
    this.lineup=fallbackLineup(field);
    const fleet=[
      ['arrival',0,'A21N','IGO'],['arrival',1,'B738','AXB'],['departure',0,'B38M','AKJ'],
      ['overflight',0,'B77W','UAE'],['overflight',1,'B789','QTR'],['overflight',2,'A359','SIA'],
    ] as const;
    this.planes=fleet.map(([role,slot,type,airline],i)=>{
      const prepare=(gear:boolean)=>{
        const model=createPaintedAircraft(type,gear,airline);
        model.material.alphaHash=true;
        model.renderOrder=12;
        model.visible=false;
        this.group.add(model);
        return model;
      };
      const air=prepare(false),gear=role==='overflight'?undefined:prepare(true);
      const id='demo-rgia-'+i,label=document.createElement('button');
      label.type='button';label.hidden=true;
      const operator=airlineLivery(airline)?.airline??aircraftTypeName(type);
      label.className='flight-pin';
      label.append(document.createElement('span'));
      label.firstChild!.textContent=operator;
      label.setAttribute('aria-label',`Focus ${operator}, ${aircraftTypeName(type)}`);
      label.addEventListener('click',()=>select(id));
      labelRoot.append(label);
      return {id,type:aircraftTypeName(type),airline:operator,carrier:airline,role,slot,air,gear,model:air,label,phase:'Cruise',ground:false};
    });
    this.group.name='Simulated RGIA traffic';
  }

  selectArrivalStands(gates:readonly ApronGate[]) {
    this.time=65;
    const {origin:[x,z],dx,dz,length}=this.runway;
    const start:MapPoint=[x-dx*1420,z-dz*1420];
    this.arrivals.length=0;
    for(const gate of gates){
      if(this.arrivals.length===2)break;
      if(this.arrivals.some(a=>a.taxi.getPoint(1).distanceTo(new T.Vector2(...gate.stand))<9))continue;
      const near:MapPoint=[x-dx*80,z-dz*80];
      const plan=planAirportTaxi(this.field,gate,near,[dx,dz]);
      if(!plan)continue;
      const [exit,...rest]=plan.path;
      const rollEnd:MapPoint=[exit[0]-dx*2.4,exit[1]-dz*2.4];
      const schedule=taxiSchedule(roundedGroundPath([rollEnd,exit,...rest],2.4));
      const rollLength=Math.hypot(rollEnd[0]-plan.touchdown[0],rollEnd[1]-plan.touchdown[1]);
      this.arrivals.push({gate,time:0,start,agl:840,touchdown:plan.touchdown,rollEnd,...schedule,taxiDelay:0,
        finalDuration:approachSeconds,rollDuration:T.MathUtils.clamp(rollLength/4.15,27,49)});
    }
    while(this.arrivals.length<2){
      const touchdown:MapPoint=[x+dx*length*.11,z+dz*length*.11];
      const rollEnd:MapPoint=[x+dx*length*.60,z+dz*length*.60];
      const hold:MapPoint=[rollEnd[0]-dz*2.3,rollEnd[1]+dx*2.3];
      const taxi=roundedGroundPath([rollEnd,hold],1);
      this.arrivals.push({time:0,start,agl:840,touchdown,rollEnd,taxi,taxiLength:taxi.getLength(),taxiDelay:0,
        taxiDuration:8,finalDuration:approachSeconds,rollDuration:41});
    }
    // Allow each plane to park and fade before its next approach, including
    // the eight seconds of variation between consecutive runway slots.
    this.period=Math.max(fallbackRunwaySlots(0).duration,
      ...this.arrivals.map(a=>a.finalDuration+a.rollDuration+a.taxiDuration+35+8));
  }

  update(active:boolean,delta:number,span:number,focused:boolean,reduced:boolean,mode:AircraftLightMode,apron?:RgiaApronActivity) {
    const target=active?1:0,previous=this.opacity,seconds=Math.min(delta,.1);
    this.opacity=reduced||Math.abs(previous-target)<.01?target:T.MathUtils.damp(previous,target,4,seconds);
    this.group.visible=this.opacity>.01;
    if(!this.group.visible)return previous!==this.opacity;
    if(!reduced)this.time+=seconds;
    const scale=T.MathUtils.clamp(span/(focused?112:138),.9,36);
    for(const [i,plane] of this.planes.entries()){
      plane.air.visible=false;
      if(plane.gear)plane.gear.visible=false;
      const fade=this.place(plane,scale,active?apron:undefined);
      if(fade<=.015)continue;
      const opacity=this.opacity*fade;
      plane.model.material.opacity=opacity;
      plane.model.visible=opacity>.015;
      setAircraftLighting(plane.model.lights,mode,plane.phase,this.time*1000,i*.75);
      plane.model.lights.material.uniforms.brightness.value*=opacity;
      plane.model.lights.material.uniforms.haloStrength.value*=opacity;
    }
    return !reduced||previous!==this.opacity;
  }

  private place(plane:DisplayPlane,scale:number,apron?:RgiaApronActivity) {
    let x:number,z:number,dx:number,dz:number,lift:number,pitch=0,gearDown=false,fade=1;
    const period=this.period;
    const lap=Math.floor(this.time/period),clock=this.time-lap*period,slots=fallbackRunwaySlots(lap);
    const {origin,length}=this.runway;
    if(plane.role==='arrival'){
      const approach=this.arrivals[plane.slot];
      let elapsed=clock-slots.arrivals[plane.slot]+approachSeconds;
      if(elapsed<0&&lap>0)elapsed=clock+period-fallbackRunwaySlots(lap-1).arrivals[plane.slot]+approachSeconds;
      else if(clock>period-approachSeconds){
        const next=clock-period-fallbackRunwaySlots(lap+1).arrivals[plane.slot]+approachSeconds;
        if(next>=0)elapsed=next;
      }
      const terminal=approachSeconds+approach.rollDuration+approach.taxiDuration;
      if(approach.gate&&plane.gear)apron?.demoTurn(approach.gate,plane.gear,plane.carrier,elapsed-terminal);
      if(elapsed<0||elapsed>terminal+35)return 0;
      const motion=sampleArrival(approach,elapsed*1000);
      ({x,z,dx,dz}=motion);
      lift=motion.agl*.10;
      pitch=arrivalPitch(elapsed-approach.finalDuration);
      gearDown=lift<36;
      plane.phase=motion.phase;
      plane.ground=plane.phase!=='Final approach';
      fade=T.MathUtils.smoothstep(elapsed,0,10)*(1-T.MathUtils.smoothstep(elapsed,terminal+30,terminal+35));
    }else if(plane.role==='departure'){
      const elapsed=clock-slots.departure,entry=this.lineup;
      if(elapsed<0&&entry){
        const time=elapsed+entry.duration;
        if(time<0)return 0;
        ({x,z,dx,dz}=followTaxiLine(entry.taxi,taxiAt(entry.stops,time).distance));
        lift=0;
        plane.ground=gearDown=true;
        plane.phase='Taxiing';
        fade=T.MathUtils.smoothstep(time,0,4);
      }else{
        const offset=entry?.offset??0,motion=fallbackDeparture(elapsed,length-offset);
        if(!motion)return 0;
        ({dx,dz}=this.runway);
        x=origin[0]+dx*(offset+motion.distance);z=origin[1]+dz*(offset+motion.distance);
        ({lift,pitch}=motion);
        gearDown=lift<11;
        plane.ground=motion.onRunway;
        plane.phase=motion.onRunway?'Taking off':'Climbing';
        fade=1-T.MathUtils.smoothstep(elapsed,104,121);
      }
    }else{
      const slot=plane.slot,leg=218+slot*24,t=((this.time+37+slot*82)%leg)/leg;
      const tracks=[[1,.13,17,-55],[-.83,.55,94,84],[.48,-.88,-160,210]] as const;
      const [u,v,cx,cz]=tracks[slot];
      dx=u;dz=v;
      x=cx+(2*t-1)*1510*dx;z=cz+(2*t-1)*1510*dz;
      lift=178+slot*49;
      plane.ground=false;
      plane.phase='Cruise';
      fade=T.MathUtils.smoothstep(t,0,.065)*(1-T.MathUtils.smoothstep(t,.935,1));
    }
    plane.model=gearDown&&plane.gear?plane.gear:plane.air;
    const figure=plane.model;
    const airScale=plane.role==='overflight'?scale:Math.min(scale,3);
    const detailScale=T.MathUtils.lerp(1,airScale,T.MathUtils.smoothstep(lift,3,60));
    const clearance=-(figure.geometry.boundingBox?.min.y??-.29)*detailScale+(plane.phase==='Parked'?.043:.11);
    figure.scale.setScalar(detailScale);
    figure.position.set(x,this.elevationAt(x,z)+clearance+lift,z);
    figure.quaternion.setFromEuler(this.rotation.set(-pitch,Math.atan2(dx,dz),0,'YXZ'));
    return fade;
  }

  hideInactiveLabels() {
    for(const {label,model} of this.planes)if(!this.group.visible||!model.visible)label.hidden=true;
  }

  visiblePlanes() {
    return this.group.visible?this.planes.filter(plane=>plane.model.visible):[];
  }

  bounds() {
    const bounds=new T.Box3();
    for(const plane of this.visiblePlanes())bounds.expandByPoint(plane.model.position);
    return bounds.isEmpty()?undefined:bounds;
  }

  inView(camera:T.Camera) {
    return this.visiblePlanes().some(({model})=>{
      const p=this.iconPosition.copy(model.position).project(camera);
      return Math.abs(p.x)<1.2&&Math.abs(p.y)<1.2&&Math.abs(p.z)<1;
    });
  }

  sampleVisible(camera:T.Camera,visit:(position:T.Vector3,trail:T.Vector3,heading:T.Vector3,scale:number,wake:number)=>boolean|void) {
    for(const {model,ground} of this.visiblePlanes()){
      if(ground)continue;
      this.iconPosition.copy(model.position).project(camera);
      if(Math.abs(this.iconPosition.x)>1.1||Math.abs(this.iconPosition.y)>1.1||Math.abs(this.iconPosition.z)>1)continue;
      this.heading.set(0,0,1).applyQuaternion(model.quaternion);
      const half=aircraftExtent(model);
      this.trail.copy(model.position).addScaledVector(this.heading,-half*4.4);
      if(visit(model.position,this.trail,this.heading,half,model.material.opacity)===false)break;
    }
  }

  dispose() {
    for(const {air,gear,label} of this.planes){
      label.remove();
      for(const model of gear?[air,gear]:[air]){
        model.geometry.dispose();
        model.material.dispose();
        model.lights.geometry.dispose();
        model.lights.material.dispose();
      }
    }
  }
}
