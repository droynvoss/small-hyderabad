import { applyIllustratedMaterial } from './illustrated-material.ts';
import * as T from 'three';
import { airlineLivery } from './aircraft-livery';
import { cancelApronVehicle, createAirportShuttles, createAirStairs } from './airport-service';
import type { ApronGate } from './airport-taxi';
import type { PassengerActivity } from './passenger-activity';
import type { ObservedAircraft } from './observed-aircraft';

type Floor=(x:number,z:number)=>number;
type Circuit=T.CurvePath<T.Vector2>;
const smooth=(t:number)=>T.MathUtils.smoothstep(t,0,1);
const forward=new T.Vector3(0,0,1);
const block=new T.BoxGeometry();
const shell=new T.MeshStandardMaterial({roughness:.68});
applyIllustratedMaterial(shell,.65,'model');
type Part=[number,number,number,number,number,number,string];
function assembly(parts:Part[]){
  const mesh=new T.InstancedMesh(block,shell,parts.length);
  parts.forEach(([x,y,z,w,h,d,color],i)=>{
    mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
    mesh.setColorAt(i,new T.Color(color));
  });
  return mesh;
}
const steel='#c1c9c7',rim='#596875',rubber='#303741',gold='#eab440';
function gallery(){
  const parts:Part[]=[
    [0,-.131,0,.36,.068,1,rim],[0,.02,0,.337,.23,1,'#587279'],
    [0,.151,0,.384,.043,1,'#d6ddd9'],
  ];
  for(const side of [-1,1]){
    parts.push([side*.17,-.073,0,.022,.078,1,steel],[side*.18,-.026,0,.014,.012,1,gold]);
    for(let i=-4;i<=4;i++)parts.push([side*.17,.046,i*.12,.018,.17,.009,rim]);
  }
  // A collar and slightly wider outer sleeve move with the enclosed bridge.
  parts.push([0,.179,-.255,.396,.022,.49,steel],[0,.025,-.013,.403,.348,.022,rim]);
  return assembly(parts);
}
function cabin(){
  const parts:Part[]=[[0,0,0,.46,.32,.4,steel],[0,.045,0,.47,.14,.41,'#436574'],
    [0,.17,0,.51,.036,.45,steel],[0,-.14,0,.49,.036,.43,gold],[0,.206,0,.21,.052,.24,rim]];
  for(let i=0;i<6;i++)parts.push([.25+i*.038,0,0,.04,.34,.33,i%2?rubber:rim]);
  return assembly(parts);
}

// Coordinates relative to the stand, with the aircraft pointing towards -Z.
// Keep the mobile cab outside the fuselage. Only the bellows reach the L1 door.
export class GateService {
  readonly group=new T.Group();
  private readonly arm=gallery();
  private readonly head=cabin();
  private readonly gear=assembly([[0,0,0,.12,1,.11,rim]]);
  private readonly base=assembly([[0,.098,0,.4,.065,.19,gold],...[-.14,.14].map<Part>(x=>[x,.052,0,.084,.104,.16,rubber])]);
  private readonly start=new T.Vector3();
  private readonly end=new T.Vector3();
  private readonly direction=new T.Vector3();
  private readonly position=new T.Vector2();
  private readonly tangent=new T.Vector2();
  private readonly fleet:ReturnType<typeof createAirportShuttles>;
  private readonly stairs?:T.Group;
  private readonly stairDoor:number;
  private readonly dockU:number;
  private readonly door:number;
  private readonly side:number;
  private readonly sill:number;
  private readonly cycle:number;
  private readonly baySide:number;
  private readonly bay?:T.InstancedMesh;
  private boarded=0;
  private serviceTime=0;
  private returning=false;
  private readonly nose:number;
  private readonly fuselage:number;
  private clock=0;
  private extension=-1;

  constructor(private gate:ApronGate,model:ObservedAircraft,callsign:string|null,private floor:Floor,
      private route?:Circuit){
    const {stand:[x,z],outward:[dx,dz]}=gate;
    const {half,radius,center,code}=model.geometry.userData.airframe;
    this.nose=-half;
    this.fuselage=radius;
    this.stairDoor=gate.remote?-half*.715:half*(code==='A21N'||code==='A321'?.656:code.startsWith('B')?.565:.601);
    // The ramp vehicle's upper deck ends at local +Z .396. Park on
    // the aircraft's left, between the swept wing and tailplane.
    this.dockU=-radius*.945-.396;
    if(gate.remote||/^(A31[89]|A32[01]|A19N|A2[01]N|B73[789]|B3[89]M)$/.test(code)){
      this.stairs=createAirStairs();
      this.stairs.rotation.y=Math.atan2(dz,-dx);
      this.group.add(this.stairs);
    }
    this.door=-half*.715;
    this.side=-radius-.45;
    this.sill=floor(x,z)+.04-(model.geometry.boundingBox?.min.y??-.24)+center;
    if(!gate.remote){
      this.start.set(gate.bridge[0],gate.height,gate.bridge[1]);
      this.group.add(this.arm,this.head,this.gear,this.base);
    }
    this.group.name=gate.remote?'Remote stand stairs and transfer':'Boarding bridge and apron transfer';
    this.fleet=createAirportShuttles(route?(gate.remote?1:3):0);
    this.fleet.paint.color.set(airlineLivery(callsign)?.tail??'#638985');
    for(const bus of this.fleet.buses)this.group.add(bus);
    this.head.rotation.y=this.base.rotation.y=Math.atan2(dx,dz);
    this.cycle=(route?.getLength()??0)/.52+10;
    this.baySide=1;
    if(route){
      const p=route.getPoint(0),d=route.getTangent(0),opposite=route.getPoint(.5);
      this.baySide=Math.sign((p.x-opposite.x)*d.y-(p.y-opposite.y)*d.x)||1;
      const lines:Part[]=[];
      const stripe=(u:number,v:number,w:number,l:number)=>{
        const x=p.x+d.x*v+d.y*u,z=p.y+d.y*v-d.x*u;
        lines.push([u,this.floor(x,z)+.055,v,w,.009,l,'#e7ddbb']);
      };
      stripe(this.baySide*.22,0,.022,1.92);
      for(let j=-3;j<=3;j++)stripe(this.baySide*.30,.26*j,.115,.08);
      for(const sign of [-1,1])stripe(0,sign*.95,.44,.022);
      this.bay=assembly(lines);
      this.bay.position.set(p.x,0,p.y);
      this.bay.rotation.y=Math.atan2(d.x,d.y);
      this.group.add(this.bay);
    }
    this.update(-1,80);
  }

  shade(shades:import('./contact-shades').ContactShades,night:boolean){
    if(!this.group.visible)return;
    if(this.stairs?.children.length)shades.vehicle(this.stairs,.27,.68,.95,false);
    for(const bus of this.fleet.buses){
      if(bus.visible&&bus.children.length)shades.vehicle(bus,.286,1.15,.95,night);
    }
  }

  update(seconds:number,duration:number,clock=seconds){
    const {stand:[x,z],outward:[dx,dz]}=this.gate;
    const t=smooth((seconds-1)/8)*smooth((duration-seconds-1)/8);
    if(this.gate.remote)this.group.visible=seconds>=0;
    if(!this.gate.remote&&t!==this.extension){
      this.extension=t;
      const u=this.side-.46*(1-t),v=this.door;
      this.end.set(x+dz*u+dx*v,this.sill,z-dx*u+dz*v).lerp(this.start,(1-t)*.75);
      this.direction.subVectors(this.end,this.start);
      this.arm.position.lerpVectors(this.start,this.end,.5);
      this.arm.scale.z=this.direction.length()+.03;
      this.arm.quaternion.setFromUnitVectors(forward,this.direction.normalize());
      this.head.position.copy(this.end);
      this.base.position.copy(this.end);
      this.base.position.y=this.floor(this.end.x,this.end.z)+.046;
      this.gear.scale.y=Math.max(.01,this.end.y-this.base.position.y-.16);
      this.gear.position.copy(this.base.position);
      this.gear.position.y+=this.gear.scale.y*.5+.08;
    }
    if(this.stairs){
      // Approach straight in only after the airframe stops. Adjust to
      // the local pavement under the truck, not the terminal floor.
      const progress=smooth((seconds-2)/7)*smooth((duration-seconds-2)/7);
      const u=T.MathUtils.lerp(-2.44,this.dockU,progress);
      const sx=x+dz*u+dx*this.stairDoor,sz=z-dx*u+dz*this.stairDoor;
      const base=this.floor(sx,sz)+.052;
      this.stairs.position.set(sx,base,sz);
      this.stairs.scale.y=T.MathUtils.lerp(.68,(this.sill-.078-base)/.425,progress);
    }
    this.boarded=Math.min(seconds-10,duration-seconds-10);
    this.serviceTime=Math.min(seconds,duration-seconds);
    this.returning=seconds>duration/2;
    this.clock=clock;
    if(!this.route)return;
    const half=(this.cycle-10)*.5;
    for(const [i,bus] of this.fleet.buses.entries()){
      const time=T.MathUtils.euclideanModulo(clock+i*this.cycle/3,this.cycle);
      // Stop at both ends, easing through braking and pull-away.
      const leg=time>half+5?1:0;
      const a=Math.max(0,time-5-leg*(half+5))/half;
      const progress=a<.1?5*a*a:a>.9?.9-5*(1-a)**2:a-.05;
      const f=(leg+progress/.9)*.5;
      const p=this.route.getPoint(f,this.position),dir=this.route.getTangent(f,this.tangent);
      bus.position.set(p.x,this.floor(p.x,p.y)+.068,p.y);
      bus.rotation.y=Math.atan2(dir.x,dir.y);
    }
  }

  passengers(people:PassengerActivity){
    if(!this.group.visible)return;
    // Ground staff work the starboard side while passengers use the
    // port side. Clear the nose again before the stairs withdraw.
    if(this.serviceTime>3){
      const {stand:[x,z],outward:[dx,dz]}=this.gate;
      for(let i=0;i<2;i++){
        const t=this.serviceTime-3-i*1.25;
        if(t<=0)continue;
        const walk=smooth(t/10);
        // After reaching the airframe, pause, inspect the forward bays
        // and step back along the same route as the service window closes.
        const phase=T.MathUtils.euclideanModulo(Math.max(0,t-12),19);
        const check=smooth((phase-2)/3)-smooth((phase-10)/3);
        const u=this.fuselage+.41+i*.18-walk*.26;
        const v=this.nose-.31+walk*(.31-this.nose*(.20+i*.19))+.24*check;
        const px=x+dz*u+dx*v,pz=z-dx*u+dz*v;
        const turn=smooth((t-8)/2);
        const inspect=Math.sin(Math.PI*check)*(phase<9?1:-1);
        const face=this.returning?-Math.PI:0;
        const yaw=Math.atan2(dx,dz)+T.MathUtils.lerp(face,(inspect*(this.returning?-1:1)-1)*Math.PI*.5,turn);
        people.rampWorker(px,this.floor(px,pz)+.05,pz,yaw,
          Math.sin(this.clock*9+i)*(1-turn+Math.abs(inspect)),smooth(t/1.35),i);
      }
    }
    if(this.gate.remote&&this.route&&this.stairs?.children.length){
      // Walk from the forward door down the stairs and round the nose to
      // the aircraft-facing side of the shuttle during its five-second stop.
      if(this.boarded<=0)return;
      const {stand:[x,z],outward:[dx,dz]}=this.gate;
      const bus=this.route.getPoint(0,this.position);
      const pickup=(bus.x-x)*dx+(bus.y-z)*dz+.26;
      const turn=this.dockU-.52,walk=this.stairDoor-pickup;
      const distance=.92+walk-turn;
      for(let i=0;i<5;i++){
        const wait=T.MathUtils.euclideanModulo(this.cycle+1+i*.74-this.clock,this.cycle);
        const run=distance-wait*.15;
        if(run<0||this.clock-run/.15<10)continue;
        const step=.396-Math.min(run,.92);
        const u=run<=.92?this.dockU+step:turn+Math.max(0,run-.92-walk);
        const v=this.stairDoor-Math.min(walk,Math.max(0,run-.92));
        const px=x+dz*u+dx*v,pz=z-dx*u+dz*v;
        const rise=step>.174?.425:step>-.253?.106+.319*(step+.253)/.427:.106*smooth((step+.4)/.147);
        const y=this.floor(px,pz)+.052+rise*this.stairs.scale.y;
        const yaw=run<.92?Math.atan2(-dz,dx):run<.92+walk?Math.atan2(-dx,-dz):Math.atan2(dz,-dx);
        people.airportPassenger(px,y,pz,yaw,Math.sin(this.clock*9+i),smooth(Math.min(run,wait*.15,this.boarded*.15)/.10),90+i);
      }
      return;
    }
    if(this.boarded>0&&this.stairs&&this.stairs.children.length){
      const {position,scale}=this.stairs;
      const [dx,dz]=this.gate.outward;
      // Follow the landing and the actual tread slope of the shared
      // stair mesh. Leave an interval between disembarking groups.
      for(let i=0;i<6;i++){
        const run=T.MathUtils.euclideanModulo(this.clock*.117+i*.25,2.22);
        if(run>1.56)continue;
        const z=.388-run,x=position.x+dz*z,w=position.z-dx*z;
        const h=z>.174?.425:z>-.253?.106+.319*(z+.253)/.427:.106*smooth((z+.4)/.147);
        const size=smooth(Math.min(run,1.56-run,this.boarded*.14)/.15);
        const y=h>0?position.y+scale.y*h:this.floor(x,w)+.052;
        people.airportPassenger(x,y,w,Math.atan2(-dz,dx),Math.sin(this.clock*9+i),size,90+i);
      }
    }
    if(!this.route)return;
    for(let i=0;i<this.fleet.buses.length;i++){
      const stop=T.MathUtils.euclideanModulo(this.clock+i*this.cycle/3,this.cycle);
      if(stop>5)continue;
      const p=this.route.getPoint(0,this.position),d=this.route.getTangent(0,this.tangent);
      const side=this.baySide;
      for(let n=0;n<4;n++){
        const t=(stop-.65*n)/3;
        if(t<=0||t>=1)continue;
        const along=.32-.69*t,lateral=side*(.19+.45*t);
        const x=p.x+d.x*along+d.y*lateral,z=p.y+d.y*along-d.x*lateral;
        people.airportPassenger(x,this.floor(x,z)+.05,z,Math.atan2(-.69*d.x+.45*side*d.y,-.69*d.y-.45*side*d.x),Math.sin(t*28),
          smooth(Math.min(t,1-t)*6),i*7+n);
      }
    }
  }

  dispose(){
    this.group.removeFromParent();
    if(this.stairs)cancelApronVehicle(this.stairs);
    for(const bus of this.fleet.buses)cancelApronVehicle(bus);
    this.fleet.paint.dispose();
    this.bay?.dispose();
    for(const mesh of [this.arm,this.head,this.gear,this.base])mesh.dispose();
  }
}
