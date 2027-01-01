import * as T from 'three';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { CitySite } from './city-site-places';
import type { SiteArt } from './site-model-kit';
import type { SiteActivity } from './city-site-models';
import survey from './outer-landmark-survey.json';

// The builders sample the same profile as the racing mats. The four chutes
// flatten before the water so each rider enters the runout horizontally.
export const racers=[-1.746,-1.345,-.183,.232];
export function chute(t:number){
  const k=Math.min(1,Math.max(0,(t-.12)/.825));
  return {u:-2.796+t*5.313,h:1.68-1.655*k*k*(3-2*k)};
}

export function escapeActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage):SiteActivity|undefined {
  if(site.key!=='outer:escape')return;
  const group=new T.Group();
  group.name='water-park-activity';
  const {turn}=survey.find(item=>item.key==='escape')!;
  const [x,z]=site.center,c=Math.cos(turn),s=Math.sin(turn);
  const height=(u:number,v:number)=>art.floor(x+c*u-s*v,z+s*u+c*v);
  const deck=height(0,0)+.122;
  group.rotation.y=-turn;
  const material=new T.MeshStandardMaterial({roughness:.78});
  applySiteCoverage(material,coverage,true);
  // Allow room for all riders, spray, swimmers and visitors in one draw call.
  const batch=new T.InstancedMesh(new T.BoxGeometry(),material,384);
  // Link the instance-colour shader before the first visible rider.
  batch.setColorAt(0,new T.Color());
  batch.instanceColor!.setUsage(T.DynamicDrawUsage);
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
  batch.frustumCulled=false;
  batch.count=0;
  group.add(batch);
  const colors=['#e76341','#37a58b','#f8bf41','#6676ba','#ef9087','#1686ba'].map(hex=>new T.Color(hex));
  const dark=new T.Color('#354853'),skin=new T.Color('#bb8464'),foam=new T.Color('#effffb'),spray=new T.Color('#a4e3f1');
  const pose=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4();
  function place(u:number,y:number,v:number,yaw=0,tilt=0){
    pose.position.set(u,y,v);
    pose.rotation.set(0,yaw,tilt);
    pose.updateMatrix();
  }
  function box(color:T.Color,u:number,y:number,v:number,w:number,h:number,d:number,roll=0){
    part.position.set(u,y,v);
    part.scale.set(w,h,d);
    part.rotation.z=roll;
    part.updateMatrix();
    batch.setColorAt(batch.count,color);
    batch.setMatrixAt(batch.count++,matrix.multiplyMatrices(pose.matrix,part.matrix));
  }
  const swimmers=Array.from({length:20},(_,i)=>{
    const u=3.613+i%4*.296,v=-.987+Math.floor(i/4)*.558+Math.sin(i)*.064;
    return {u,v,y:height(u,v)+.137};
  });
  const paths=[
    [4.68,-3.16,4.68,-1.66],[5.43,-1.31,5.81,1.96],
    [1.16,1.365,2.86,1.365],[-3.82,2.05,-3.82,.04],
    [1.13,2.342,2.95,2.342],
  ].map(([u,v,a,b])=>({u,v,dx:a-u,dz:b-v,y:height(u,v)+.088,end:height(a,b)+.088,angle:Math.atan2(b-v,a-u)}));
  const exits=racers.map(v=>height(2.69,v)+.135);
  const lip=height(4.072,2.316)+.106;
  const wave=height(4.07,.404)+.144;
  let previous=-1;
  function update(time:number){
    const frame=Math.floor(time*30);
    if(frame===previous)return;
    previous=frame;
    time=frame/30;
    batch.count=0;
    for(let i=0;i<racers.length;i++){
      const phase=(time*.198+i*.247)%1,v=racers[i];
      if(phase<.69){
        const k=phase/.69,t=k*(.43+.57*k);
        const {u,h}=chute(t),next=chute(t+.002);
        place(u,deck+h+.016,v,0,Math.atan2(next.h-h,next.u-u));
        box(colors[2],0,.012,0,.229,.022,.116);
        box(colors[i],0,.05,0,.163,.057,.075);
        box(skin,-.069,.087,0,.055,.054,.059);
        box(foam,-.122,.015,0,.043,.026,.095);
      }else if(phase<.91){
        const k=(phase-.69)/.22;
        place(2.514,exits[i],v);
        for(let j=0;j<12;j++){
          const rise=4*k*(1-k)*(.13+.039*(j%4));
          box(j%2?spray:foam,k*(.28+.145*Math.sin(j*2.4)),rise,k*.119*Math.cos(j*2.4),.035,.045,.029);
        }
      }
    }
    for(let i=0;i<swimmers.length;i++){
      const {u,v,y}=swimmers[i],stroke=time*3+i;
      place(u,y+Math.sin(stroke)*.02,v+.103*Math.sin(.7*time+i),i*.79);
      box(colors[i%6],0,.021,0,.077,.067,.075);
      box(skin,0,.077,0,.05,.05,.05);
      box(dark,0,.102,0,.054,.013,.052);
      for(const side of [-1,1])box(skin,side*.06,.041,0,.057,.019,.026,.51*Math.sin(stroke));
    }
    for(let j=0;j<3;j++){
      const k=(time*.216+j/3)%1;
      for(let i=-4;i<=4;i++){
        place(4.07+i*.14,wave,1.84-3*k+.065*Math.cos(i+time*2));
        box(i%2?foam:spray,0,.015,0,.131,.017,.026+.038*Math.sin(Math.PI*k));
      }
    }
    for(let i=0;i<21;i++){
      const t=(time*1.95+i*.173)%1;
      place(4.07+Math.sin(i*2.4)*(.084+.116*t),lip+.356*(1-t*t),1.975-.256*t);
      box(i%3?foam:spray,0,0,0,.031,.068,.032);
    }
    for(let i=0;i<paths.length;i++){
      const p=paths[i];
      for(let j=0;j<4;j++){
        const progress=(time*(.065+.005*i)+j*.5+i*.214)%2;
        const t=progress>1?2-progress:progress;
        const lane=(progress>1?-1:1)*Math.min(.088,t,1-t);
        place(p.u+p.dx*t-Math.sin(p.angle)*lane,p.y+(p.end-p.y)*t,
          p.v+p.dz*t+Math.cos(p.angle)*lane,-p.angle+(progress>1?Math.PI:0));
        box(colors[(i+j)%6],0,.103,0,.072,.079,.066);
        box(skin,0,.168,0,.054,.053,.053);
        box(dark,0,.194,0,.054,.017,.054);
        const stride=Math.sin(time*6+j)*.024;
        for(const side of [-1,1])box(dark,stride*side,.038,.019*side,.029,.076,.029);
      }
    }
    batch.instanceMatrix.needsUpdate=true;
    if(batch.instanceColor)batch.instanceColor.needsUpdate=true;
  }
  update(0);
  return {group,maxSpan:100,radius:10,update};
}
