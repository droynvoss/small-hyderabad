import { createCarGeometry } from './road-vehicle-art';
import * as T from 'three';
import { createPedestrianFigures, createPedestrians, type PedestrianRoute } from './site-pedestrians';
import { applySiteCoverage } from './site-detail-fade';
import type { Yard } from './heritage-district-kit';
import type { Ring, SiteArt } from './site-model-kit';

export function walkers(art:SiteArt,routes:PedestrianRoute[]){
  art.addMachine((model,coverage)=>{
    const crowd=createPedestrians(art,[model.position.x,model.position.z],coverage,routes);
    model.add(crowd.group);
    return crowd.update;
  });
}

type Player={q:Yard;u:number;v:number;color:string;range:number;pace:number;lift:number;phase:number};
type Rally={q:Yard;depth:number;range:number;phase:number;pace:number};

// One set of articulated figures for all courts. Each athlete stays on their
// own side of the net, facing the other player as they move across the court.
export function practice(art:SiteArt){
  const players:Player[]=[],rallies:Rally[]=[];
  art.addMachine((model,coverage)=>{
    const {x:cx,z:cz}=model.position;
    const {put,bodies,heads,finish}=createPedestrianFigures(players.length,coverage);
    const balls=new T.InstancedMesh(new T.IcosahedronGeometry(.016,0),
      new T.MeshStandardMaterial({color:'#ffed82'}),rallies.length);
    balls.name='rally-balls';
    applySiteCoverage(balls.material,coverage,true);
    const matrix=new T.Matrix4(),tint=new T.Color();
    for(const [i,p] of players.entries()){
      for(const part of [0,3,4])bodies.setColorAt(8*i+part,tint.set(p.color));
    }
    for(const mesh of [bodies,heads,balls]){
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.boundingSphere=new T.Sphere(new T.Vector3(),18);
      model.add(mesh);
    }
    function update(time:number){
      for(let i=0;i<players.length;i++){
        const {q,u,v,range,pace,lift,phase}=players[i];
        const t=time*pace+phase,offset=range*Math.sin(t);
        const [x,z]=q.at(u+offset,v);
        const yaw=(v>0?Math.PI:0)-q.turn;
        put(i,x-cx,art.floor(x,z)+lift,z-cz,yaw,Math.cos(t)*Math.sin(11*time+i)*.93);
      }
      finish(players.length);
      for(let i=0;i<rallies.length;i++){
        const {q,depth,range,pace,phase}=rallies[i];
        const t=time*pace+phase,leg=Math.floor(t/Math.PI),f=t/Math.PI-leg;
        const [x,z]=q.at(range*Math.sin(t),depth*(leg%2?1-2*f:2*f-1));
        balls.setMatrixAt(i,matrix.makeTranslation(x-cx,art.floor(x,z)+.245+f*(1-f)*.652,z-cz));
      }
      balls.instanceMatrix.needsUpdate=true;
    }
    update(0);
    return update;
  });
  function athlete(q:Yard,u:number,v:number,color:string,range:number,lift:number,pace=1.1,phase=players.length*1.79){
    players.push({q,u,v,color,range,lift,pace,phase});
  }
  function rally(q:Yard,depth:number,range:number){
    const phase=rallies.length*.91,pace=1.76+rallies.length*.093;
    rallies.push({q,depth:depth-.065,range,phase,pace});
    for(const side of [-1,1])athlete(q,0,side*depth,side===1?'#cd5736':'#fff4d7',range,.106,pace,phase);
  }
  return {athlete,rally};
}

// Follow the actual practice-road centreline. Share geometry across all four
// carts and their riders, with constant headway even on the bends.
export function trainingCarts(art:SiteArt,loop:Ring){
  art.addMachine((model,coverage)=>{
    const {x:cx,z:cz}=model.position;
    const curve=new T.CatmullRomCurve3(loop.map(([x,z])=>new T.Vector3(x,0,z)),true,'catmullrom',.18);
    const count=4,parts=9;
    const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),
      new T.MeshStandardMaterial(),parts*count);
    mesh.name='training-carts';
    applySiteCoverage(mesh.material,coverage,true);
    mesh.boundingSphere=new T.Sphere(new T.Vector3(),8);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    model.add(mesh);
    const pose=new T.Object3D(),p=new T.Vector3(),ahead=new T.Vector3(),tint=new T.Color();
    const length=curve.getLength();
    function update(time:number){
      let n=0;
      for(let i=0;i<count;i++){
        const t=(time*.241/length+i/count)%1;
        curve.getPointAt(t,p);
        curve.getPointAt((t+.003)%1,ahead);
        const yaw=Math.atan2(ahead.x-p.x,ahead.z-p.z),c=Math.cos(yaw),s=Math.sin(yaw);
        const ground=art.floor(p.x,p.z)+.116;
        const part=(x:number,y:number,z:number,w:number,h:number,d:number,color:string)=>{
          pose.position.set(p.x-cx+x*c+z*s,ground+y,p.z-cz-x*s+z*c);
          pose.rotation.y=yaw;
          pose.scale.set(w,h,d);
          pose.updateMatrix();
          if(time===0)mesh.setColorAt(n,tint.set(color));
          mesh.setMatrixAt(n++,pose.matrix);
        };
        part(0,.036,0,.083,.045,.141,i%2?'#e5a946':'#3f7492');
        for(const u of [-.041,.041])for(const v of [-.042,.042])part(u,.016,v,.016,.031,.025,'#303536');
        part(0,.076,-.007,.043,.052,.039,i%2?'#c45337':'#efe1c8');
        part(0,.108,-.007,.032,.027,.033,'#9c6843');
        part(0,.126,-.007,.04,.018,.04,'#ffe872');
        part(0,.051,.068,.062,.016,.01,'#fff4d7');
      }
      mesh.instanceMatrix.needsUpdate=true;
    }
    update(0);
    return update;
  });
}

// A slow pickup circuit inside the gate. Keep the turning ends clear of the
// ticket queue and of the last parked car on the sloping western wall.
export function pickupCar(art:SiteArt,q:Yard){
  art.addMachine((model,coverage)=>{
    const line:Ring=[[-.67,3.72],[-1.49,3.72],[-1.98,3.42],[-2.124,2.78],
      [-2.124,.1],[-2.014,-.61],[-1.73,-.8],[-1.438,-.622],[-1.318,-.12],
      [-1.318,2.49],[-1.202,2.9],[-.672,3.018],[-.353,3.16],[-.336,3.508]];
    const curve=new T.CatmullRomCurve3(line.map(([u,v])=>{
      const [x,z]=q.at(u,v);
      return new T.Vector3(x,0,z);
    }),true);
    const {body,trim}=createCarGeometry(1,true);
    const car=new T.Group();
    car.name='cinema-pickup';
    for(const geometry of [body,trim]){
      const material=new T.MeshStandardMaterial({vertexColors:true,color:geometry===body?'#a14940':'#ffffff'});
      applySiteCoverage(material,coverage,true);
      car.add(new T.Mesh(geometry,material));
    }
    model.add(car);
    const p=new T.Vector3(),ahead=new T.Vector3();
    function update(time:number){
      const t=Math.min((time%44)/32,1);
      // Ease in and out of the twelve-second wait at the pickup point.
      const u=(t-Math.sin(2*Math.PI*t)/(2*Math.PI));
      curve.getPointAt(u,p);
      curve.getPointAt((u+.003)%1,ahead);
      car.position.set(p.x-model.position.x,art.floor(p.x,p.z)+.083,p.z-model.position.z);
      car.rotation.y=Math.atan2(ahead.x-p.x,ahead.z-p.z);
    }
    update(0);
    return update;
  });
}
