import * as T from 'three';
import raw from './traffic-signal-survey.json';

type Approach=[dx:number,dz:number,side:0|1,setback:number];
const survey=raw as [number,number,Approach[]][];
const poleHeight=.54;
export class TrafficSignals {
  readonly group=new T.Group();
  private readonly active:T.InstancedMesh;
  private readonly phases:number[]=[];
  private readonly offsets:number[]=[];
  private tick=-1;
  private night=false;

  constructor(elevation:(x:number,z:number)=>number) {
    const count=survey.reduce((sum,[,,approaches])=>sum+approaches.length,0);
    const steel=new T.MeshStandardMaterial({color:'#586366',roughness:.8});
    const housings=new T.MeshStandardMaterial({color:'#282d2d',roughness:.9});
    const poles=new T.InstancedMesh(new T.CylinderGeometry(.017,.025,poleHeight,6),steel,count);
    const heads=new T.InstancedMesh(new T.BoxGeometry(.106,.206,.074),housings,count);
    const lenses=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({toneMapped:false}),count*3);
    const colors=['#532a25','#514026','#224c3e'];
    const stamp=new T.Object3D();
    let index=0;
    for(const [cx,cz,approaches] of survey)for(const [dx,dz,phase,setback] of approaches){
      const x=cx+dx*1.32+dz*setback,z=cz+dz*1.32-dx*setback,y=elevation(x,z);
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
      this.phases.push(phase);
      this.offsets.push(Math.floor((Math.abs(cx*.37+cz*.29))%40));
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
    const tick=Math.floor(seconds);
    if(!this.group.visible||(tick===this.tick&&night===this.night))return;
    this.tick=tick;this.night=night;
    const lenses=this.group.children[2] as T.InstancedMesh;
    const stamp=new T.Matrix4(),front=new T.Matrix4().makeTranslation(0,0,.19);
    const palette=(night?['#ff3b24','#ffb62c','#31ef91']:['#e84431','#dfad46','#32b978']).map(value=>new T.Color(value));
    for(const [i,phase] of this.phases.entries()){
      const t=(tick+this.offsets[i]+phase*20)%40;
      const slot=t<16?2:t<19?1:0;
      lenses.getMatrixAt(i*3+slot,stamp);
      this.active.setMatrixAt(i,stamp.multiply(front));
      this.active.setColorAt(i,palette[slot]);
    }
    this.active.instanceMatrix.needsUpdate=true;
    if(this.active.instanceColor)this.active.instanceColor.needsUpdate=true;
  }
}
