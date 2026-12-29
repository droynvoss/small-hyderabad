import * as T from 'three';
import raw from './traffic-signal-survey.json';
import {additionalJunctions,cityJunctions,SignalStops} from './road-signals.mjs';

type Approach=[dx:number,dz:number,side:0|1,setback:number];
const survey=raw as [number,number,Approach[]][];
const poleHeight=.54;
export class TrafficSignals extends SignalStops {
  readonly group=new T.Group();
  private readonly active:T.InstancedMesh;
  private tick=-1;
  private night=false;

  constructor(elevation:(x:number,z:number)=>number) {
    super([...cityJunctions,...additionalJunctions,...survey.map(([x,z,legs])=>({
      x,z,approaches:legs.map(([dx,dz,phase,setback])=>({
        x:x+dx*1.32,z:z+dz*1.32,dx,dz,phase,halfWidth:setback-.19,surveyed:true,
      })),
    }))],elevation);
    const count=this.stops.length;
    const steel=new T.MeshStandardMaterial({color:'#586366',roughness:.8});
    const housings=new T.MeshStandardMaterial({color:'#282d2d',roughness:.9});
    const poles=new T.InstancedMesh(new T.CylinderGeometry(.017,.025,poleHeight,6),steel,count);
    const heads=new T.InstancedMesh(new T.BoxGeometry(.106,.206,.074),housings,count);
    const lenses=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({toneMapped:false}),count*3);
    const colors=['#532a25','#514026','#224c3e'];
    const stamp=new T.Object3D();
    let index=0;
    for(const {x:cx,z:cz,dx,dz,halfWidth,surveyed} of this.stops){
      const setback=(halfWidth+.19)*(surveyed?-1:1),along=surveyed?0:.26;
      const x=cx-dz*setback+dx*along,z=cz+dx*setback+dz*along,y=elevation(x,z);
      stamp.rotation.set(0,Math.atan2(dx,dz),0);
      stamp.position.set(x,y+poleHeight*.5,z);
      stamp.scale.setScalar(1);
      stamp.updateMatrix();
      poles.setMatrixAt(index,stamp.matrix);
      stamp.position.y=y+poleHeight+.05;
      stamp.updateMatrix();
      heads.setMatrixAt(index,stamp.matrix);
      for(let slot=0;slot<3;slot++){
        const j=index*3+slot;
        stamp.position.set(x+dx*.043,y+poleHeight+.113-slot*.062,z+dz*.043);
        stamp.scale.set(.024,.023,.012);
        stamp.updateMatrix();
        lenses.setMatrixAt(j,stamp.matrix);
        lenses.setColorAt(j,new T.Color(colors[slot]));
      }
      index++;
    }
    this.active=new T.InstancedMesh(lenses.geometry,new T.MeshBasicMaterial({toneMapped:false}),count);
    this.active.name='Lit traffic signal lenses';
    this.active.instanceMatrix.setUsage(T.DynamicDrawUsage);
    this.active.frustumCulled=false;
    this.group.name='Surveyed road traffic signals';
    this.group.add(poles,heads,lenses,this.active);
    this.update(0,false,100);
  }

  update(seconds:number,night:boolean,span:number) {
    this.group.visible=span<290;
    // Neither close drivers nor buses query the lamps at district zoom.
    if(span>=400){this.tick=-1;return;}
    const tick=Math.floor(seconds);
    if(tick===this.tick&&night===this.night)return;
    this.setTime(tick);
    this.tick=tick;this.night=night;
    const lenses=this.group.children[2] as T.InstancedMesh;
    const stamp=new T.Matrix4(),front=new T.Matrix4().makeTranslation(0,0,.19);
    const palette=(night?['#ff3b24','#ffb62c','#31ef91']:['#e84431','#dfad46','#32b978']).map(value=>new T.Color(value));
    for(const [i,{slot}] of this.stops.entries()){
      lenses.getMatrixAt(i*3+slot,stamp);
      this.active.setMatrixAt(i,stamp.multiply(front));
      this.active.setColorAt(i,palette[slot]);
    }
    this.active.instanceMatrix.needsUpdate=true;
    if(this.active.instanceColor)this.active.instanceColor.needsUpdate=true;
  }
}
