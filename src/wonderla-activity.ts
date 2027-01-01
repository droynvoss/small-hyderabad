import * as T from 'three';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { secondBeach, river, roundabouts, equinox, jalaviharCenter, jalaviharWalks, matSlides, racerPoint, recoilOrigin, recoilProfile, skyWheel, wavePools, wonderlaCenter, wonderlaWalks } from './wonderla-layout';

export function wonderlaRecoilCurve() {
  return new T.CatmullRomCurve3(recoilProfile.map(point=>new T.Vector3(...point)));
}

export function waterParkWalkCurves(wonderla:boolean) {
  return (wonderla?wonderlaWalks:jalaviharWalks).map(path=>new T.CatmullRomCurve3(path.map(([x,z])=>new T.Vector3(x,0,z))));
}

export function createWaterParkActivity(floor:(x:number,z:number)=>number,coverage:SiteCoverage,wonderla:boolean) {
  const group=new T.Group();
  group.name='water-park-activity';
  const [x,z]=wonderla?wonderlaCenter:jalaviharCenter;
  const park=wonderla?'wonderla':'jalavihar';
  const pool=wavePools[park];
  const {lanes,angle,center:[tx,tz]}=matSlides[park];
  const tower=floor(x+tx,z+tz);
  const exits=Array.from({length:lanes},(_,lane)=>racerPoint(park,lane,1));
  const [wx,wz]=skyWheel.offset,[rx,rz]=recoilOrigin;
  const wheelHeight=floor(x+wx,z+wz)+skyWheel.radius+.34+skyWheel.deck;
  const trackHeight=floor(x+rx,z+rz);
  const track=wonderlaRecoilCurve();
  const trackLength=track.getLength();
  const walks=waterParkWalkCurves(wonderla);
  const sizes=walks.map(curve=>curve.getLength());
  const geometry=new T.BoxGeometry(1,1,1);
  const material=new T.MeshStandardMaterial({roughness:.79});
  const lamps=new T.MeshStandardMaterial({roughness:.60,emissive:'#edb16c',emissiveIntensity:.12});
  applySiteCoverage(material,coverage,true);
  applySiteCoverage(lamps,coverage,true);
  const solids=new T.InstancedMesh(geometry,material,wonderla?1160:576);
  const lights=new T.InstancedMesh(geometry,lamps,24);
  const batches=[solids,lights];
  for(const batch of batches){
    batch.count=0;
    // Link the instance-colour shader before the first visible rider.
    batch.setColorAt(0,new T.Color());
    batch.instanceColor!.setUsage(T.DynamicDrawUsage);
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    batch.frustumCulled=false;
    group.add(batch);
  }
  const colors=['#b4766b','#85a6ab','#c4a260','#556e60','#d3c8aa','#677e94'].map(c=>new T.Color(c));
  const steel=new T.Color('#9caaa8'),skin=new T.Color('#c58f70'),dark=new T.Color('#4e5655');
  const light=new T.Color('#e4c28f'),seat=new T.Color('#799194');
  const foam=new T.Color('#deffff'),spray=new T.Color('#96dae3');
  const pose=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4();
  const point=new T.Vector3(),tangent=new T.Vector3(),xAxis=new T.Vector3(1,0,0);
  // Cache static terrain samples for swimmers, spray and pendulum supports.
  const beaches=(wonderla?[pool,secondBeach]:[pool]).map(beach=>{
    const [cx,cz]=beach.center;
    const cols=beach===pool?7:4;
    const bathers=Array.from({length:cols*4},(_,i)=>{
      const u=((i%cols+.5)/cols-.5)*beach.w*.82,v=(Math.floor(i/cols)-1.5)*beach.d*.17+Math.cos(i)*.095;
      const a=cx+u*Math.cos(beach.angle)+v*Math.sin(beach.angle);
      const b=cz-u*Math.sin(beach.angle)+v*Math.cos(beach.angle);
      return {a,b,y:floor(x+a,z+b)+.163};
    });
    return {beach,bathers,waveY:floor(x+cx,z+cz)+.17};
  });
  const [ex,ez]=equinox;
  const rampHeight=floor(x+2.02,z+2.43)+.205;
  const pivot=floor(x+ex,z+ez)+2.92;
  let previousTime=NaN,previousPhase='';
  function box(batch:T.InstancedMesh,color:T.Color,a:number,b:number,c:number,w:number,h:number,d:number,zAngle=0) {
    part.position.set(a,b,c);
    part.scale.set(w,h,d);
    part.rotation.set(0,0,zAngle);
    part.updateMatrix();
    matrix.multiplyMatrices(pose.matrix,part.matrix);
    batch.setColorAt(batch.count,color);
    batch.setMatrixAt(batch.count++,matrix);
  }
  function update(time:number,night:boolean,phase:'open'|'dry'|'closed'='open') {
    lamps.emissiveIntensity=night?1.8:.12;
    // Cap updates at 30 Hz. The two batches only upload while this park is in view.
    const open=phase!=='closed',wet=phase==='open';
    // Keep the empty cabins and coaster on their supports without uploading
    // a fresh instance buffer every frame while the park is shut.
    time=open?Math.floor(time*30)/30:0;
    if(time===previousTime&&phase===previousPhase)return;
    previousPhase=phase;
    previousTime=time;
    solids.count=lights.count=0;
    if(wonderla)rides(time,open,wet);
    if(wet)water(time);
    const count=open?(wonderla?100:41):0;
    for(let i=0;i<count;i++){
      const walk=i%walks.length,cycle=(time*(.145+(i%4)*.013)/sizes[walk]+i*.3186)%2;
      const progress=cycle<1?cycle:2-cycle;
      walks[walk].getPointAt(progress,point);walks[walk].getTangentAt(progress,tangent);
      const lane=i%2===0?.115:-.115;
      const a=point.x-tangent.z*lane,b=point.z+tangent.x*lane;
      const stride=Math.sin(time*6+i)*.026;
      pose.position.set(a,floor(x+a,z+b)+.145+Math.abs(stride)*.24,b);
      pose.rotation.set(0,-Math.atan2(tangent.z,tangent.x)+(cycle>1?Math.PI:0),0);
      pose.updateMatrix();
      box(solids,colors[i%colors.length],0,.105,0,.082,.09,.069);
      box(solids,skin,.003,.175,0,.057,.055,.059);
      box(solids,dark,0,.202,0,.054,.018,.058);
      for(const side of [-1,1])box(solids,dark,stride*side,.043,side*.023,.045,.084,.030);
    }
    for(const batch of batches){
      batch.instanceMatrix.needsUpdate=true;
      if(batch.instanceColor)batch.instanceColor.needsUpdate=true;
    }
  }
  const decks=wonderla?roundabouts.map(([a,b])=>floor(x+a,z+b)):[];

  function rides(time:number,open:boolean,wet:boolean){
    // Family rides and river floats share the existing moving instance batch.
    for(let j=0;j<decks.length;j++){
      const [u,v]=roundabouts[j];
      for(let i=0;i<8;i++){
        const angle=time*(.63+j*.21)+i*Math.PI/4;
        pose.position.set(u,decks[j]+.37+(open&&j===0?.13*Math.sin(time*2+i):0),v);
        pose.rotation.set(0,angle,0);
        pose.updateMatrix();
        box(solids,steel,.52,0,0,.82,.053,.062);
        box(solids,colors[(i+j)%6],.93,0,0,.33,.16,.38);
        box(solids,seat,.93,.114,-.13,.30,.15,.055);
        if(open)box(solids,skin,.93,.22,0,.061,.064,.059);
      }
    }
    if(wet)for(let i=0;i<12;i++){
      const a=time*.18+i*Math.PI/6,r=.087*Math.sin(i*8);
      const u=river.x+(river.rx+r)*Math.cos(a),v=river.z+(river.rz+r)*Math.sin(a);
      pose.position.set(u,floor(x+u,z+v)+.167,v);
      pose.rotation.set(0,-a,0);
      pose.updateMatrix();
      for(const side of [-1,1])box(solids,colors[2],.088*side,.021,0,.069,.047,.21);
      box(solids,colors[i%6],0,.042,0,.112,.066,.154);
      box(solids,skin,0,.103,-.042,.052,.057,.053);
    }
    pose.position.set(wx,wheelHeight,wz);
    pose.rotation.set(0,skyWheel.angle,0);
    pose.updateMatrix();
    for(let i=0;i<12;i++){
      const angle=time*.29+i*Math.PI/6,r=skyWheel.radius;
      const a=Math.cos(angle)*r,b=Math.sin(angle)*r;
      box(solids,steel,a*.5,b*.5,0,r,.032,.035,angle);
      box(solids,steel,a,b-.072,0,.025,.153,.024);
      box(solids,colors[i%colors.length],a,b-.198,0,.21,.14,.16);
      box(solids,seat,a,b-.183,.078,.167,.078,.011);
      box(solids,steel,a,b-.112,0,.228,.024,.173);
      if(open)box(lights,light,a,b-.226,.082,.184,.022,.013);
    }
    const cycle=time*.38,progress=open?.15+.70*(.5-.5*Math.cos(cycle)):.26;
    for(let i=0;i<4;i++){
      const along=progress-i*.29/trackLength;
      track.getPointAt(along,point);track.getTangentAt(along,tangent);
      pose.position.set(rx+point.x,trackHeight+point.y,rz+point.z);
      pose.quaternion.setFromUnitVectors(xAxis,tangent);
      pose.updateMatrix();
      box(solids,dark,0,.043,0,.28,.080,.244);
      box(solids,colors[0],0,.106,0,.269,.083,.23);
      box(solids,seat,-.078,.168,0,.055,.115,.206);
      if(open)for(const side of [-1,1])box(solids,skin,-.04,.211,side*.055,.049,.055,.047);
      if(open&&i===0)box(lights,light,.143,.12,0,.011,.026,.166);
    }
    // Equinox swings between the two A-frames while its passenger ring spins.
    pose.position.set(ex,pivot,ez);
    pose.rotation.set(0,0,Math.sin(time*1.28)*1.82);
    pose.updateMatrix();
    box(solids,steel,0,-1.04,0,.117,2.16,.117);
    box(solids,colors[2],0,-2.05,0,.38,.18,.38);
    for(let i=0;i<12;i++){
      const t=time*1.5+i*Math.PI/6,a=.52*Math.cos(t),b=.52*Math.sin(t);
      box(solids,steel,a*.60,-2.08,b*.60,.277,.059,.277);
      box(solids,colors[i%3],a,-2.13,b,.19,.26,.19);
      if(open)box(solids,skin,a,-1.97,b,.065,.058,.065);
    }
  }
  function waves(time:number,pool:typeof secondBeach,bathers:typeof beaches[number]['bathers'],waveY:number){
    const [cu,cv]=pool.center;
    pose.position.set(cu,waveY,cv);
    pose.rotation.set(0,pool.angle,0);
    pose.updateMatrix();
    for(let row=0;row<3;row++){
      const phase=(time*.19+row/3)%1;
      for(let i=-4;i<=4;i++){
        const a=i*pool.w*.092,b=(phase-.5)*pool.d*.78+Math.sin(i*.53+time)*.045;
        box(solids,i%2===0?foam:spray,a,.032,b,pool.w*.091,.024,.023+.04*Math.sin(Math.PI*phase));
      }
    }
    for(const [i,{a,b,y}] of bathers.entries()){
      const stroke=time*3+i;
      pose.position.set(a,y+Math.sin(stroke)*.016,b+Math.sin(time*.68+i)*.105);
      pose.rotation.set(0,i*1.62,0);
      pose.updateMatrix();
      box(solids,colors[i%colors.length],0,.024,0,.09,.077,.072);
      box(solids,skin,0,.087,0,.052,.055,.052);
      box(solids,dark,0,.112,0,.054,.018,.055);
      for(const side of [-1,1])box(solids,skin,side*.068,.039,0,.068,.022,.024,.6*Math.sin(stroke));
      if(i%3===0)box(solids,foam,.08,.028,0,.07,.018,.035);
    }
  }

  function water(time:number){
    if(!wonderla){
      // A double tube runs up and back along the U-shaped slide.
      const u=1.41*Math.cos(time*2.14);
      pose.position.set(2.02+u,rampHeight+1.48*(u/1.62)**2+.083,2.43);
      pose.rotation.set(0,0,Math.atan(2.96*u/(1.62**2)));
      pose.updateMatrix();
      for(const side of [-1,1]){
        box(solids,colors[2],0,0,side*.12,.212,.085,.227);
        box(solids,colors[1],0,.084,side*.12,.096,.11,.076);
        box(solids,skin,0,.17,side*.12,.053,.055,.056);
      }
    }
    for(const {beach,bathers,waveY} of beaches)waves(time,beach,bathers,waveY);
    for(let lane=0;lane<lanes;lane++){
      const cycle=(time*.224+lane*.257)%1,t=Math.min(1,cycle/.76);
      const [a,h,b]=racerPoint(park,lane,t*t);
      pose.position.set(a,tower+h+(floor(x+a,z+b)-tower)*t*t+.055,b);
      pose.rotation.set(0,angle,0);
      pose.updateMatrix();
      if(t<1){
        box(solids,colors[2],0,.018,0,.137,.031,.24);
        box(solids,colors[lane],0,.06,0,.084,.05,.152);
        box(solids,skin,0,.087,.088,.055,.058,.062);
      }else{
        const [u,,v]=exits[lane];
        pose.position.set(u,floor(x+u,z+v)+.17,v);
        pose.updateMatrix();
        // A short ballistic fan at each flume outlet, timed to the rider.
        const p=(cycle-.76)/.24;
        for(let j=0;j<15;j++){
          const dx=Math.cos(j*2.4)*.17*p,dz=(.24+.17*Math.sin(j*2.4))*p;
          const rise=4*p*(1-p)*(.11+.043*(j%5));
          box(solids,j%3===0?spray:foam,dx,rise,dz,.029,.048,.025);
        }
      }
    }
  }
  group.visible=false;
  return {group,update};
}
