import * as T from 'three';
import { StreetDrawing } from './street-drawing.ts';
import { StreetLife } from './street-life.ts';
import { movingBuses, parkedBuses, terminalBuses, type BusSpace } from './bus-clearance.ts';
import { createPedestrianFigures } from './site-pedestrians.ts';
import type { Point3 } from './site-model-kit';

export type PlatformEdge={a:Point3;b:Point3};
export type PassengerWalk={
  from:Point3;to:Point3;count:number;
  path?:{points:Point3[];distances:number[]};
  kind:'rail'|'metro'|'stairs'|'airport'|'stand';
};

const {smoothstep,euclideanModulo}=T.MathUtils;

// One bounded pair of instanced meshes for the whole viewport. All positions
// are in map coordinates, including the elevated decks and station stairs.
export class PassengerActivity {
  readonly group=new T.Group();
  readonly street=new StreetLife();
  readonly drawing=new StreetDrawing();
  private readonly figures=createPedestrianFigures(144);
  private readonly screen=new T.Vector3();
  private readonly projection=new T.Matrix4();
  private time=0;
  private rush=0;
  private service=1;
  private limit=0;
  private used=0;
  private last=-Infinity;
  constructor(){
    this.group.name='transit-passengers';
    for(const mesh of [this.figures.bodies,this.figures.heads]){
      mesh.frustumCulled=false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      this.group.add(mesh);
    }
    this.group.visible=false;
  }

  begin(time:number,camera:T.Camera,mobile:boolean,span:number,force:boolean,now=Date.now()){
    if(span>=72){this.group.visible=false;this.last=-Infinity;return false;}
    if(!force&&time>=this.last&&time-this.last<1/(mobile?20:30))return false;
    this.projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    this.time=this.last=time;
    const hour=((now/3600000+5.5)%24);
    // Illustrative weekday peaks, independent of the lighting preset.
    const day=Math.floor(now/86400000+5.5/24+4)%7;
    const peak=Math.min(Math.abs(hour-9),Math.abs(hour-18.5));
    this.rush=(day===0||day===6 ? .35 : 1)*(1-smoothstep(peak,.5,2.4));
    this.service=smoothstep(hour,4.7,6.3)*(1-smoothstep(hour,22.6,24));
    this.used=0;
    this.limit=mobile?72:144;
    return true;
  }

  pedestrian(x:number,y:number,z:number,yaw:number,stride:number,id:number){
    this.person(x,y,z,yaw,stride,this.service,id%4===1,id);
  }

  airportPassenger(x:number,y:number,z:number,yaw:number,stride:number,size:number,id:number){
    this.person(x,y,z,yaw,stride,size,id%3!==0,id);
  }

  private person(x:number,y:number,z:number,yaw:number,stride:number,size:number,bag:boolean,identity:number){
    if(this.used>=this.limit||size<=.01)return;
    const p=this.screen.set(x,y+.09,z).applyMatrix4(this.projection);
    if(Math.abs(p.x)>1.06||Math.abs(p.y)>1.08||Math.abs(p.z)>1)return;
    this.figures.put(this.used++,x,y,z,yaw,stride,size,bag,identity);
  }

  // A train unloads in small groups. Offset each exit by its walk from the
  // platform, then descend in the outside lane and disperse at the kerb.
  stationWave(model:T.Object3D,age:number){
    const paths:PassengerWalk[]|undefined=model.userData.passengerWalks;
    if(!paths||age<7||this.used>=this.limit)return;
    for(const walk of paths){
      if(walk.kind!=='stairs')continue;
      const {from,to}=walk;
      const [x,y,z]=from[1]>to[1]?from:to,end=from[1]>to[1]?to:from;
      const length=Math.hypot(end[0]-x,end[2]-z);
      if(length<.1)continue;
      const dx=(end[0]-x)/length,dz=(end[2]-z)/length;
      const seed=Math.abs(Math.round(x*83+z*47)),travel=length/.092;
      const run=this.street.exitRun(walk),duration=travel+run/.124;
      const shift=walk.count>=3?.155:.018;
      for(let i=0;i<5;i++){
        const t=age-7-seed%6-i*1.94;
        if(t<=0||t>=duration)continue;
        const distance=t<travel?t*.092:length+(t-travel)*.124;
        const a=x+dx*distance+dz*shift,b=z+dz*distance-dx*shift;
        const h=t<travel?y+(end[1]-y)*t/travel:this.street.exitHeight(a,b,end[1],distance-length);
        const size=smoothstep(t,0,.85)*smoothstep(duration-t,0,1.2)*(i<3?1:this.rush);
        this.person(a,h,b,Math.atan2(dx,dz),Math.sin(t*7.2+i),size,i%2===0,seed+17+i);
      }
    }
  }

  walks(model:T.Object3D,demand=0){
    const paths:PassengerWalk[]|undefined=model.userData.passengerWalks;
    if(!paths||!model.visible)return;
    for(const {from,to,count,kind,path} of paths){
      const length=path?.distances.at(-1)??Math.hypot(to[0]-from[0],to[2]-from[2]);
      if(length<.1)continue;
      const seed=Math.abs(Math.round(from[0]*31+from[2]*17));
      const stairs=kind==='stairs';
      const speed=stairs?.082:kind==='airport'?.136:.119;
      const travel=length/speed,wait=kind==='rail'?7:stairs?.7:2.2;
      const half=travel+wait;
      const commuters=stairs||kind==='metro';
      // Keep each walker's phase fixed as extra commuters fade in.
      const extra=commuters?Math.ceil(count/3):0;
      for(let i=0;i<count+extra;i++){
        // Opposing streams stay in separate lanes. Pause to look around
        // before reversing, with extra passengers as a train arrives.
        if(this.used>=this.limit)return;
        const phase=euclideanModulo(this.time+from[0]*3.7+from[2]+(i<count?i:(i-count)*3+.5)*half*2/count,2*half);
        const reverse=phase>=half,local=phase%half;
        const u=Math.min(1,local/travel);
        let t=reverse?1-u:u,a=from,b=to;
        if(path){
          const {points,distances}=path,at=t*length;
          let j=1;
          while(j<points.length-1&&distances[j]<at)j++;
          a=points[j-1];b=points[j];
          t=(at-distances[j-1])/Math.max(.0001,distances[j]-distances[j-1]);
        }
        const [x,y,z]=a,dx=b[0]-x,dz=b[2]-z;
        const yaw=Math.atan2(dx,dz),segment=path?Math.max(.0001,Math.hypot(dx,dz)):length;
        const turn=smoothstep(local,travel,half);
        const shift=(reverse?-1:1)*Math.cos(turn*Math.PI)*(stairs?.068:.054);
        const step=Math.sin(local*speed*76+i)*smoothstep(local,0,.28)*(1-smoothstep(local,travel-.28,travel));
        const size=commuters?this.service*(i<count?1:this.rush):
          kind==='rail'&&i%3===2?smoothstep(Math.max(demand,this.rush*.48),.04,.64):1;
        this.person(x+dx*t+dz/segment*shift,y+(b[1]-y)*t,z+dz*t-dx/segment*shift,
          yaw+Math.PI*(Number(reverse)+turn),step,size,!stairs&&i%(kind==='airport'?2:5)===1,seed+i);
      }
    }
  }

  shelter(x:number,y:number,z:number,dx:number,dz:number){
    if(this.service<.01||this.used>=this.limit)return;
    const seed=Math.abs(Math.round(x*11+z*17));
    for(let i=0;i<3;i++){
      const offset=(i===0?0:i===1?-.18:.16);
      const a=x+offset*dx-.052*dz,b=z+offset*dz+.052*dx;
      if(movingBuses.blocked(a,y,b,dx,dz,.05,.05))continue;
      const weight=i===0||i===1&&seed%3===0?1:this.rush;
      this.person(a,y,b,Math.atan2(-dz,dx)+.15*Math.sin(this.time*.7+seed+i),0,
        weight*this.service,i===1,seed+i);
    }
  }

  // Use a real parallel platform face for each visible car. Trains may
  // stop on adjacent tracks or extend beyond the usable platform.
  railCar(edges:PlatformEdge[],front:T.Vector3,rear:T.Vector3,age:number,duration:number,flow:'arrival'|'both'){
    if(this.used>=this.limit)return;
    const x=(front.x+rear.x)*.5,z=(front.z+rear.z)*.5,y=(front.y+rear.y)*.5;
    const length=Math.hypot(front.x-rear.x,front.z-rear.z);
    if(length<1)return;
    const dx=(front.x-rear.x)/length,dz=(front.z-rear.z)/length;
    let gap=.308,side=0,level=0;
    for(const {a,b} of edges){
      const u=b[0]-a[0],v=b[2]-a[2],d=u*u+v*v;
      if((u*dx+v*dz)**2<.99*d||d<.001)continue;
      const t=((x-a[0])*u+(z-a[2])*v)/d;
      if(t<0||t>1)continue;
      const h=a[1]+(b[1]-a[1])*t;
      const across=(a[0]+u*t-x)*dz-(a[2]+v*t-z)*dx;
      if(Math.abs(y-h)>.20||Math.abs(across)<.158||Math.abs(across)>=gap)continue;
      gap=Math.abs(across);side=Math.sign(across);level=h;
    }
    if(!side)return;
    this.exchange(x,level+.01,z,dx*side,dz*side,age,duration,length*.34,-length*.34,'rail',undefined,flow);
  }

  // Clear the doorway for alighting first. The driver's local stop clock
  // freezes with traffic holds and never runs on while the vehicle moves.
  exchange(x:number,y:number,z:number,dx:number,dz:number,age:number,duration:number,
    entry:number,exit:number,kind:'bus'|'metro'|'airport'|'terminal'|'rail',street?:BusSpace,flow:'both'|'arrival'|'departure'='both'){
    if(this.used>=this.limit||duration<3||age<0||age>=duration)return;
    const metro=kind==='metro',airport=kind==='airport';
    const side=airport?-1:1;
    const width=metro?.138:kind==='rail'?.16:.144;
    const length=metro?.24:kind==='terminal'?.16:.215;
    const run=Math.min(2.35,duration*.25);
    for(let i=0;i<4;i++){
      const board=i>=2;
      if(board?flow==='arrival':flow==='departure')continue;
      const start=board?duration-run-.35-(3-i)*run*.61:.28+i*run*.61;
      const t=(age-start)/run;
      if(t<=0||t>=1)continue;
      const u=board?1-t:t;
      const along=(board?entry:exit)+(board?-.13:.13)*u*u;
      const across=side*(width+length*u);
      const a=x+dx*along+dz*across,b=z+dz*along-dx*across;
      if(!metro&&kind!=='rail'&&u>.23&&(street?.blocked(a,y,b,dx,dz,.037,.036)||
        parkedBuses.blocked(a,y,b,dx,dz,.037,.036)||movingBuses.blocked(a,y,b,dx,dz,.037,.036)||
        terminalBuses.blocked(a,y,b,dx,dz,.037,.036)))continue;
      const heading=Math.atan2(dx,dz)+side*(board?-1:1)*Math.atan2(length,.26*u);
      const size=smoothstep(t,0,.12)*(1-smoothstep(t,.82,1));
      this.person(a,y+.024*(1-u),b,heading,Math.sin(t*run*10),size,airport&&i%2===0,Math.abs(Math.round(x*31+z*17))+i);
    }
  }

  finish(){
    this.group.visible=this.used>0;
    this.figures.finish(this.used);
  }
}
