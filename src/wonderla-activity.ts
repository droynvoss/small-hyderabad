import * as T from 'three';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { recoilOrigin, recoilProfile, skyWheel, wonderlaCenter, wonderlaWalks } from './wonderla-layout';

export function wonderlaRecoilCurve() {
  return new T.CatmullRomCurve3(recoilProfile.map(point=>new T.Vector3(...point)));
}

export function wonderlaWalkCurves() {
  return wonderlaWalks.map(path=>new T.CatmullRomCurve3(path.map(([x,z])=>new T.Vector3(x,0,z))));
}

export function createWonderlaActivity(floor:(x:number,z:number)=>number,coverage:SiteCoverage) {
  const group=new T.Group();
  group.name='wonderla-activity';
  const [x,z]=wonderlaCenter;
  const [wx,wz]=skyWheel.offset,[rx,rz]=recoilOrigin;
  const wheelHeight=floor(x+wx,z+wz)+skyWheel.radius+.34;
  const trackHeight=floor(x+rx,z+rz);
  const track=wonderlaRecoilCurve();
  const trackLength=track.getLength();
  const walks=wonderlaWalkCurves();
  const sizes=walks.map(curve=>curve.getLength());
  const geometry=new T.BoxGeometry(1,1,1);
  const material=new T.MeshStandardMaterial({roughness:.79});
  const lamps=new T.MeshStandardMaterial({roughness:.60,emissive:'#edb16c',emissiveIntensity:.12});
  applySiteCoverage(material,coverage,true);
  applySiteCoverage(lamps,coverage,true);
  const solids=new T.InstancedMesh(geometry,material,224);
  const lights=new T.InstancedMesh(geometry,lamps,24);
  const batches=[solids,lights];
  for(const batch of batches){
    batch.count=0;
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    batch.frustumCulled=false;
    group.add(batch);
  }
  const colors=['#b4766b','#85a6ab','#c4a260','#556e60','#d3c8aa','#677e94'].map(c=>new T.Color(c));
  const steel=new T.Color('#9caaa8'),skin=new T.Color('#c58f70'),dark=new T.Color('#4e5655');
  const light=new T.Color('#e4c28f'),seat=new T.Color('#799194');
  const pose=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4();
  const point=new T.Vector3(),tangent=new T.Vector3(),xAxis=new T.Vector3(1,0,0);
  let previousTime=NaN;
  function box(batch:T.InstancedMesh,color:T.Color,a:number,b:number,c:number,w:number,h:number,d:number,zAngle=0) {
    part.position.set(a,b,c);
    part.scale.set(w,h,d);
    part.rotation.set(0,0,zAngle);
    part.updateMatrix();
    matrix.multiplyMatrices(pose.matrix,part.matrix);
    batch.setColorAt(batch.count,color);
    batch.setMatrixAt(batch.count++,matrix);
  }
  function update(time:number,night:boolean) {
    lamps.emissiveIntensity=night?1.8:.12;
    if(time===previousTime)return;
    previousTime=time;
    solids.count=lights.count=0;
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
      box(lights,light,a,b-.226,.082,.184,.022,.013);
    }
    const cycle=time*.38,progress=.15+.70*(.5-.5*Math.cos(cycle));
    for(let i=0;i<4;i++){
      const along=progress-i*.29/trackLength;
      track.getPointAt(along,point);track.getTangentAt(along,tangent);
      pose.position.set(rx+point.x,trackHeight+point.y,rz+point.z);
      pose.quaternion.setFromUnitVectors(xAxis,tangent);
      pose.updateMatrix();
      box(solids,dark,0,.043,0,.28,.080,.244);
      box(solids,colors[0],0,.106,0,.269,.083,.23);
      box(solids,seat,-.078,.168,0,.055,.115,.206);
      for(const side of [-1,1])box(solids,skin,-.04,.211,side*.055,.049,.055,.047);
      if(i===0)box(lights,light,.143,.12,0,.011,.026,.166);
    }
    for(let i=0;i<27;i++){
      const walk=i%walks.length,cycle=(time*(.18+(i%4)*.013)/sizes[walk]+i*.3186)%2;
      const progress=cycle<1?cycle:2-cycle;
      walks[walk].getPointAt(progress,point);walks[walk].getTangentAt(progress,tangent);
      const lane=i%2===0?.145:-.145;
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
  group.visible=false;
  return {group,update};
}
