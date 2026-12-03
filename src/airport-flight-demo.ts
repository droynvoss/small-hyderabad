import * as T from 'three';
import { setAircraftLighting, type AircraftLightMode } from './aircraft-lights';
import { flightTrackArea, type FlightAirfield, type FlightPhase } from './flight-motion';
import { createObservedAircraft } from './observed-aircraft';

type Runway = ReturnType<typeof flightTrackArea>['runways'][number];
type DisplayPlane = {
  id:string;
  runway:Runway;
  arrival:boolean;
  model:ReturnType<typeof createObservedAircraft>;
  label:HTMLButtonElement;
  phase:FlightPhase;
  ground:boolean;
};

export class AirportFlightDemo {
  readonly group=new T.Group();
  private readonly planes:DisplayPlane[];
  private readonly iconPosition=new T.Vector3();
  private readonly heading=new T.Vector3();
  private readonly trail=new T.Vector3();
  private readonly rotation=new T.Euler(0,0,0,'YXZ');
  opacity=0;
  private time=0;

  constructor(field:FlightAirfield,private readonly elevationAt:(x:number,z:number)=>number,
    labelRoot:HTMLElement,select:(id:string)=>void) {
    const runways=flightTrackArea(field).runways;
    this.planes=[true,false].flatMap((arrival,i)=>{
      const runway=runways[i%runways.length];
      if(!runway)return [];
      const model=createObservedAircraft(i===0?'A320':'B738');
      model.material.transparent=true;
      model.material.depthWrite=false;
      model.renderOrder=12;
      model.visible=false;
      this.group.add(model);
      const id='demo-rgia-'+i,label=document.createElement('button');
      label.type='button';label.hidden=true;
      label.className='flight-pin flight-demo';
      label.textContent=arrival?'Simulated arrival':'Simulated departure';
      label.addEventListener('click',()=>select(id));
      labelRoot.append(label);
      return [{id,runway,arrival,model,label,phase:arrival?'Final approach':'Taking off',ground:false}];
    });
    this.group.name='Simulated RGIA traffic';
  }

  update(active:boolean,delta:number,span:number,focused:boolean,reduced:boolean,mode:AircraftLightMode) {
    const target=active?1:0;
    const previous=this.opacity;
    const seconds=Math.min(delta,.1);
    this.opacity=reduced||Math.abs(previous-target)<.01?target:T.MathUtils.damp(previous,target,4,seconds);
    this.group.visible=this.opacity>.01;
    if(!this.group.visible)return previous!==this.opacity;
    if(!reduced)this.time+=seconds;
    const scale=T.MathUtils.clamp(span/(focused?112:138),.9,86);
    for(const [i,plane] of this.planes.entries()){
      const t=((this.time+(plane.arrival?51:33))%(plane.arrival?96:110))/(plane.arrival?96:110);
      this.place(plane,t,scale);
      const opacity=this.opacity*.86*T.MathUtils.smoothstep(t,0,.075)*(1-T.MathUtils.smoothstep(t,.91,1));
      plane.model.material.opacity=opacity;
      plane.model.visible=opacity>.015;
      setAircraftLighting(plane.model.lights,mode,plane.phase,this.time*1000,i*.75);
      plane.model.lights.material.uniforms.brightness.value*=opacity;
      plane.model.lights.material.uniforms.haloStrength.value*=opacity;
    }
    return !reduced||previous!==this.opacity;
  }

  private place(plane:DisplayPlane,t:number,scale:number) {
    const {runway,arrival,model}=plane,{origin:[x,z],dx,dz,length}=runway;
    const turn=arrival?.79:.24;
    const airborne=arrival?t<turn:t>turn;
    const air=arrival?Math.max(0,1-t/turn):Math.max(0,(t-turn)/(1-turn));
    const lift=190*Math.pow(air,1.38);
    const before=Math.min(1,t/turn),after=Math.max(0,(t-turn)/(1-turn));
    const along=arrival
      ? airborne?T.MathUtils.lerp(-2200,length*.13,before+.07*before*(1-before))
        :T.MathUtils.lerp(length*.13,length*.91,after*(1.65-.65*after))
      : airborne?length*.66+2350*after*(.62+.38*after)
        :T.MathUtils.lerp(length*.04,length*.66,before*before);
    const u=x+dx*along,v=z+dz*along;
    const modelScale=T.MathUtils.lerp(Math.min(scale,2.6),scale,T.MathUtils.smoothstep(lift,1,19));
    const clearance=-(model.geometry.boundingBox?.min.y??-.29)*modelScale+.13;
    model.position.set(u,this.elevationAt(u,v)+clearance+lift,v);
    const pitch=airborne?(arrival?-.075:.12)*T.MathUtils.smoothstep(air,0,.07):0;
    model.quaternion.setFromEuler(this.rotation.set(-pitch,Math.atan2(dx,dz),0,'YXZ'));
    model.scale.setScalar(modelScale);
    plane.ground=!airborne;
    plane.phase=arrival?(airborne?'Final approach':'Landing roll'):(airborne?'Climbing':'Taking off');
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

  positionLabels(camera:T.Camera,width:number,height:number,selected?:string) {
    for(const {id,model,label} of this.planes){
      const point=this.iconPosition.copy(model.position).project(camera);
      const x=(point.x*.5+.5)*width,y=(.5-point.y*.5)*height;
      label.hidden=!this.group.visible||!model.visible||Math.abs(point.z)>1||
        x<62||x>width-62||y<80||y>height-74;
      if(label.hidden)continue;
      label.setAttribute('aria-pressed',String(id===selected));
      label.style.opacity=String(model.material.opacity);
      label.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;
    }
  }

  sampleVisible(camera:T.Camera,visit:(position:T.Vector3,trail:T.Vector3,heading:T.Vector3,scale:number,wake:number)=>boolean|void) {
    for(const {model,ground} of this.visiblePlanes()){
      if(ground)continue;
      this.iconPosition.copy(model.position).project(camera);
      if(Math.abs(this.iconPosition.x)>1.1||Math.abs(this.iconPosition.y)>1.1||Math.abs(this.iconPosition.z)>1)continue;
      this.heading.set(0,0,1).applyQuaternion(model.quaternion);
      const half=(model.geometry.boundingBox?.max.x??1.9)*model.scale.x;
      this.trail.copy(model.position).addScaledVector(this.heading,-half*4.4);
      if(visit(model.position,this.trail,this.heading,half,model.material.opacity)===false)break;
    }
  }

  dispose() {
    for(const {model,label} of this.planes){
      label.remove();
      model.geometry.dispose();
      model.material.dispose();
      model.lights.geometry.dispose();
      model.lights.material.dispose();
    }
  }
}
