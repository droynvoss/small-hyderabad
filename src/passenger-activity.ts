import * as T from 'three';
import { StreetDrawing } from './street-drawing.ts';
import { handBottle, panjaguttaWalk } from './panjagutta-walk.ts';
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

// Routes from the two gangways back onto the jetty and island terrace.
// Y is relative to lake level. Distances are baked once, not per passenger.
const landings=[
  [[85.07,.13,-67.145],[84.86,.13,-67.01],[84.35,.13,-66.4],[84.66,.13,-63.29]],
  [[111.36,.13,-117.57],[110.94,.13,-117.57],[110.62,.264,-117.57],[107.91,.274,-117.57]],
].map(points=>{
  const distances=[0];
  for(let i=1;i<points.length;i++){
    const [x,,z]=points[i],prev=points[i-1];
    distances.push(distances[i-1]+Math.hypot(x-prev[0],z-prev[2]));
  }
  return {points,distances};
});

// One bounded pair of instanced meshes for the whole viewport. All positions
// are in map coordinates, including the elevated decks and station stairs.
export class PassengerActivity {
  readonly group=new T.Group();
  readonly street=new StreetLife();
  readonly drawing=new StreetDrawing();
  private readonly figures=createPedestrianFigures(144);
  private readonly screen=new T.Vector3();
  private readonly projection=new T.Matrix4();
  private friends?:ReturnType<typeof panjaguttaWalk>;
  private bottle?:ReturnType<typeof handBottle>;
  private readonly sleeve=new T.Matrix4();
  private time=0;
  private rush=0;
  private service=1;
  private limit=0;
  private used=0;
  private last=-Infinity;
  private readonly stops:{x:number;y:number;z:number;dx:number;dz:number;age:number;duration:number;
    entry:number;exit:number;street?:BusSpace;claimed:boolean}[]=[];
  private readonly refill=new Map<number,number>();
  constructor(){
    this.group.name='transit-passengers';
    // Allocate instance colours before the renderer chooses a shader.
    const white=new T.Color();
    for(const mesh of [this.figures.bodies,this.figures.heads]){
      mesh.frustumCulled=false;
      mesh.setColorAt(0,white);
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
    if(this.bottle)this.bottle.visible=false;
    const hour=((now/3600000+5.5)%24);
    // Illustrative weekday peaks, independent of the lighting preset.
    const day=Math.floor(now/86400000+5.5/24+4)%7;
    const peak=Math.min(Math.abs(hour-9),Math.abs(hour-18.5));
    this.rush=(day===0||day===6 ? .35 : 1)*(1-smoothstep(peak,.5,2.4));
    this.service=smoothstep(hour,4.7,6.3)*(1-smoothstep(hour,22.6,24));
    this.used=0;
    this.stops.length=0;
    for(const [key,at] of this.refill)if(time<at||time>at+10)this.refill.delete(key);
    this.limit=mobile?72:144;
    return true;
  }

  pedestrian(x:number,y:number,z:number,yaw:number,stride:number,id:number){
    this.person(x,y,z,yaw,stride,this.service,id%4===1,id);
  }

  airportPassenger(x:number,y:number,z:number,yaw:number,stride:number,presence:number,id:number){
    this.person(x,y,z,yaw,stride,presence,id%3!==0,id);
  }

  rampWorker(x:number,y:number,z:number,yaw:number,stride:number,presence:number,id:number){
    this.person(x,y,z,yaw,stride,presence,false,id,true);
  }

  private person(x:number,y:number,z:number,yaw:number,stride:number,presence:number,bag:boolean,identity:number,crew=false){
    if(this.used>=this.limit||presence<=.01)return;
    // Stable thinning keeps quieter services sparse without shrinking passengers.
    if(presence<1&&(Math.imul(identity,0x9e3779b1)>>>0)>=presence*0x100000000)return;
    const p=this.screen.set(x,y+.09,z).applyMatrix4(this.projection);
    if(Math.abs(p.x)>1.06||Math.abs(p.y)>1.08||Math.abs(p.z)>1)return;
    this.figures.put(this.used++,x,y,z,yaw,stride,bag,identity,crew);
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
        const presence=smoothstep(t,0,.85)*smoothstep(duration-t,0,1.2)*(i<3?1:this.rush);
        this.person(a,h,b,Math.atan2(dx,dz),Math.sin(t*7.2+i),presence,i%2===0,seed+17+i);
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
      // Keep each walker's phase fixed as extra commuters join.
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
        const presence=commuters?this.service*(i<count?1:this.rush):
          kind==='rail'&&i%3===2?smoothstep(Math.max(demand,this.rush*.48),.04,.64):1;
        this.person(x+dx*t+dz/segment*shift,y+(b[1]-y)*t,z+dz*t-dx/segment*shift,
          yaw+Math.PI*(Number(reverse)+turn),step,presence,!stairs&&i%(kind==='airport'?2:5)===1,seed+i);
      }
    }
  }

  ferry(age:number,level:number,island:boolean){
    if(age< -20||age>25||this.used>=this.limit)return;
    const {points,distances}=landings[Number(island)],length=distances.at(-1)!;
    for(let i=0;i<7;i++){
      const leaving=i<3,index=leaving?i:i-3;
      const wait=1.14+index*.178;
      // Offset lanes at the rail. Disembark first, then advance the line.
      const start=leaving?.38+index*1.28:6.3+index*.38;
      const entry=Math.max(0,(-age-1+index*.4)*.195);
      const distance=leaving?(age-start)*.212:wait+entry-Math.max(0,age-start)*.219;
      if(distance<=0||distance>=length)continue;
      let j=1;
      while(distances[j]<distance)j++;
      const [x,y,z]=points[j-1],[a,b,c]=points[j];
      const t=(distance-distances[j-1])/(distances[j]-distances[j-1]);
      const yaw=Math.atan2(a-x,c-z)+(leaving?0:Math.PI);
      // The gangway bounds above determine when each passenger steps ashore.
      const step=leaving||entry>0||age>start?Math.sin(age*10+i):0;
      this.person(x+(a-x)*t+.046*Math.cos(yaw),level+y+(b-y)*t,z+(c-z)*t-.046*Math.sin(yaw),
        yaw,step,1,false,88+i);
    }
  }

  shelter(x:number,y:number,z:number,dx:number,dz:number){
    if(this.service<.01||this.used>=this.limit)return;
    // A shelter is matched only on the passenger side of a stopped bus.
    // The bus layer submits all door clocks before visiting its shelters.
    let stop:typeof this.stops[number]|undefined,nearest=1.6;
    for(const door of this.stops){
      if(door.claimed||Math.abs(y-door.y)>.21||door.dx*dx+door.dz*dz<.885)continue;
      const u=x-door.x,v=z-door.z,across=u*door.dz-v*door.dx;
      const d=u*u+v*v;
      if(across>.285&&across<1&&d<nearest){stop=door;nearest=d;}
    }
    const key=Math.round(x*16)*1e6+Math.round(z*16);
    const since=this.time-(this.refill.get(key)??-Infinity);
    if(stop){stop.claimed=true;this.refill.set(key,this.time);}
    const seed=Math.abs(Math.round(x*11+z*17));
    for(let i=0;i<3;i++){
      const offset=(i===0?0:i===1?-.18:.16);
      const a=x+offset*dx-.052*dz,b=z+offset*dz+.052*dx;
      const weight=i===0||i===1&&seed%3===0?1:this.rush;
      let px=a,py=y,pz=b,step=0,presence=stop?1:smoothstep(since,2+i*1.8,4+i*1.8);
      let yaw=Math.atan2(-dz,dx)+.15*Math.sin(this.time*.7+seed+i);
      if(stop){
        const run=Math.min(stop.duration*.55,6);
        const t=Math.max(0,(stop.age-stop.duration+.24+run*(1-i*.21))/(run*.58));
        if(t>=1)continue;
        const u=stop.x+stop.entry*stop.dx+.15*stop.dz-a,v=stop.z+stop.entry*stop.dz-.15*stop.dx-b;
        px+=u*t;pz+=v*t;py+=(stop.y+.024-y)*t;
        if(t>0){yaw=Math.atan2(u,v);step=Math.sin(t*run*5.4);presence=1-smoothstep(t,.86,1);}
        if(stop.street?.blocked(px,py,pz,dx,dz,.037,.036)||parkedBuses.blocked(px,py,pz,dx,dz,.037,.036))continue;
      }
      if(movingBuses.blocked(px,py,pz,dx,dz,.037,.036))continue;
      this.person(px,py,pz,yaw,step,weight*this.service*presence,i===1,seed+i);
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
    if(kind==='bus'&&flow!=='arrival'&&this.service>.01){
      this.stops.push({x,y,z,dx,dz,age,duration,entry,exit,street,claimed:false});
      if(flow==='departure')return;
      flow='arrival';
    }
    this.doorway(x,y,z,dx,dz,age,duration,entry,exit,kind,street,flow);
  }

  private doorway(x:number,y:number,z:number,dx:number,dz:number,age:number,duration:number,
    entry:number,exit:number,kind:'bus'|'metro'|'airport'|'terminal'|'rail',street:BusSpace|undefined,flow:'both'|'arrival'|'departure'){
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
      const presence=smoothstep(t,0,.12)*(1-smoothstep(t,.82,1));
      this.person(a,y+.024*(1-u),b,heading,Math.sin(t*run*10),presence,airport&&i%2===0,Math.abs(Math.round(x*31+z*17))+i);
    }
  }

  panjagutta(ground:(x:number,z:number)=>number,mainLift:number,laneLift:number){
    if(this.used+2>this.limit)return;
    const {x,z,dx,dz,facing,lane,stride}=(this.friends??=panjaguttaWalk()).sample(this.time);
    const lift=T.MathUtils.lerp(mainLift,laneLift,lane)+.002;
    for(const side of [-1,1]){
      const across=side*(.044-.013*lane),along=side*(.012+.041*lane);
      const u=x+dz*across+dx*along,v=z-dx*across+dz*along;
      const step=Math.sin(this.time*7.7+side*.54)*stride;
      const slot=this.used;
      this.person(u,ground(u,v)+lift,v,facing,step,1,false,side>0?9:2);
      if(side<0||this.used===slot)continue;
      if(!this.bottle){
        this.bottle=handBottle();
        this.group.add(this.bottle);
      }
      // Read the actual swinging sleeve after culling and batch compaction.
      this.figures.bodies.getMatrixAt(slot*8+4,this.sleeve);
      this.bottle.position.set(.27,-.50,.13).applyMatrix4(this.sleeve);
      this.bottle.rotation.set(step*.27,facing,.12,'YXZ');
      this.bottle.visible=true;
    }
  }

  private readonly bystander=(x:number,y:number,z:number,yaw:number,stride:number,id:number)=>{
    this.person(x,y,z,yaw,stride,1,false,id);
  };

  finish(){
    this.drawing.gathering?.(this.time,this.bystander);
    // Only stops without a matching platform need a generic boarding walk.
    for(const s of this.stops)if(!s.claimed)this.doorway(s.x,s.y,s.z,s.dx,s.dz,s.age,s.duration,
      s.entry,s.exit,'bus',s.street,'departure');
    this.group.visible=this.used>0;
    this.figures.finish(this.used);
  }
}
