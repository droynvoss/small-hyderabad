import * as T from 'three';
import { createPedestrians, type PedestrianRoute } from './site-pedestrians';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import { cinemaFront } from './rtc-cinema-models';
import type { Ring, SiteArt } from './site-model-kit';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { indiraLoop, pondTrail, pondLowerTrail, ntrWalk } from './lower-tank-bund-paths';

import { groveWalk, pavilionWalk, playCourtWalk, southWalk, lumbiniEntryPath, lumbiniLanding, lumbiniPool, lumbiniWalk } from './lumbini-layout';

function route3(path:Ring,closed:boolean,center:MapPoint) {
  const local=path.map(([x,z])=>new T.Vector3(x-center[0],0,z-center[1]));
  const curve=new T.CurvePath<T.Vector3>();
  for(let i=1;i<local.length;i++)curve.add(new T.LineCurve3(local[i-1],local[i]));
  if(closed)curve.closePath();
  return curve;
}

function pondBoats(art:SiteArt,center:MapPoint,coverage:SiteCoverage){
  const group=new T.Group();
  const loops=[
    route3([[191.5,-99.6],[197,-98.7],[202.6,-94.8],[203.2,-91.4],[199.4,-94.3],[194.8,-96.6]],true,center),
    route3([[196.5,-98.4],[200.8,-96.6],[204.9,-92.7],[204.7,-89.1],[202.1,-91.7],[198.7,-95.7]],true,center),
  ];
  const hull=new T.Shape();
  hull.moveTo(-.101,-.17);hull.lineTo(.101,-.17);hull.lineTo(.114,.071);
  hull.quadraticCurveTo(.077,.166,0,.225);hull.quadraticCurveTo(-.077,.166,-.114,.071);hull.closePath();
  const hullMaterial=new T.MeshStandardMaterial({color:'#d6c6a0',roughness:.72});
  const cabinMaterial=new T.MeshStandardMaterial({color:'#985b4e',roughness:.80});
  applySiteCoverage(hullMaterial,coverage,true);
  applySiteCoverage(cabinMaterial,coverage,true);
  const body=new T.ExtrudeGeometry(hull,{depth:.052,bevelEnabled:false,curveSegments:3}).rotateX(Math.PI/2).translate(0,.061,0);
  const seats=[
    new T.BoxGeometry(.158,.032,.044).translate(0,.078,-.08),
    new T.BoxGeometry(.150,.036,.050).translate(0,.078,.034),
  ];
  const seating=mergeGeometries(seats);
  seats.forEach(seat=>seat.dispose());
  const boats=loops.map(()=>{
    const boat=new T.Group();
    boat.add(new T.Mesh(body,hullMaterial),new T.Mesh(seating,cabinMaterial));group.add(boat);
    return boat;
  });
  const p=new T.Vector3(),q=new T.Vector3();
  const update=(time:number,visible:boolean)=>{
    group.visible=visible;
    if(!visible)return;
    for(const [i,boat] of boats.entries()){
      const curve=loops[i],t=(time*(.007+i*.001)+i*.5)%1;
      curve.getPoint(t,p);
      curve.getPoint((t+.006)%1,q);
      boat.position.set(p.x,art.floor(p.x+center[0],p.z+center[1])+.046+.007*Math.sin(2*time+i),p.z);
      boat.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);
    }
  };
  update(0,true);
  return {group,update};
}

function lumbiniFountain(art:SiteArt,center:MapPoint,coverage:SiteCoverage){
  const [x,z]=lumbiniPool;
  const jets=Array.from({length:27},(_,i)=>{
    const u=((i%9)-4)*.43,v=[-.73,.04,.67][Math.floor(i/9)];
    return {u,v,y:art.floor(x+u,z+v)+.135};
  });
  const geometry=new T.CylinderGeometry(.27,.76,1,7).translate(0,.5,0);
  const material=new T.MeshStandardMaterial({roughness:.38,emissive:'#9b9cee',emissiveIntensity:0});
  applySiteCoverage(material,coverage,true);
  const mesh=new T.InstancedMesh(geometry,material,jets.length);
  mesh.name='lumbini-water-jets';
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const bounds=new T.Box3();
  const pose=new T.Object3D(),color=new T.Color();
  for(const {u,v,y} of jets)bounds.expandByPoint(pose.position.set(x+u-center[0],y,z+v-center[1]));
  mesh.boundingSphere=bounds.expandByScalar(1).getBoundingSphere(new T.Sphere());
  const palette=['#91ced4','#9f9ee3','#be8ed2','#d8aa75'].map(tint=>new T.Color(tint));
  const day=new T.Color('#b1cfcc');
  const update=(time:number,night:boolean)=>{
    const phase=time*.74,theme=(phase*.63)%palette.length,i0=Math.floor(theme);
    color.copy(day);
    if(night)color.copy(palette[i0]).lerp(palette[(i0+1)%palette.length],theme%1);
    for(const [i,{u,v,y}] of jets.entries()){
      const wave=.5+.5*Math.sin(phase*2.5+u*1.65+v*2.45);
      const peak=Math.max(0,Math.sin(phase*1.25-Math.abs(u)*.7-v));
      pose.position.set(x+u-center[0],y,z+v-center[1]);
      pose.scale.set(.014,.10+wave*.17+peak**2*(night?.64:.32),.014);
      pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
    }
    material.color.copy(color);
    material.emissive.copy(color);
    material.emissiveIntensity=night?.78:.02;
    mesh.instanceMatrix.needsUpdate=true;
  };
  update(0,false);
  return {mesh,update};
}

export function createLowerTankBundActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage) {
  const routes:PedestrianRoute[]=[];
  const key=site.key.slice('lower-tank-bund:'.length);
  const worldPoint=(t:number,offset:number,face:ReturnType<typeof cinemaFront>):MapPoint=>{
    const [x,,z]=face.point(t,0,offset);
    return [x,z];
  };
  if(key==='lumbini'){
    routes.push({path:lumbiniEntryPath,count:5,speed:.17,offset:.10},
      {path:playCourtWalk,count:4,speed:.129,offset:.104,passing:.045},
      {path:groveWalk,count:6,speed:.157,offset:.104},
      {path:lumbiniWalk.slice(3,14),count:9,speed:.19,offset:.104},
      {path:lumbiniLanding,count:4,speed:.12,offset:.103},
      {path:pavilionWalk,count:5,speed:.13,offset:.105,passing:.045},
      {path:southWalk,count:6,speed:.14,offset:.105,passing:.045});
  }else if(key==='rajiv'){
    routes.push({path:[[71.77,-51.15],[71.77,-47.37],[71.77,-43.75],[71.77,-42.61]],count:3,speed:.112,offset:.065,passing:.04});
  }else if(key==='park'){
    routes.push({path:indiraLoop,count:10,speed:.25,offset:.110,closed:true},
      {path:pondTrail,count:3,speed:.16,offset:.110},{path:pondLowerTrail,count:3,speed:.15,offset:.110});
  }else if(key==='stadium'){
    routes.push({path:ntrWalk,count:6,speed:.37,offset:.072,closed:true},
      {path:[[217.1,-68.4],[221.4,-69.7],[223.9,-68.6],[226.4,-70.8]],count:3,speed:.25,offset:.05});
  }else if(key==='math'){
    routes.push({path:[[176.1,-64.2],[176.7,-64.9],[177.4,-66.6],[178.6,-68.2]],count:3,speed:.12,offset:.10});
  }else if(key==='snow'){
    routes.push({path:[[167.77,-107.25],[166.75,-105.66],[165.84,-104.45],[164.18,-101.96]],count:3,speed:.14,offset:.11});
  }else if(key==='sandhya'||key==='devi'||key==='sudarshan'||key==='odeon'||key==='saptagiri'){
    const face=cinemaFront(art,key);
    const outer=key==='sandhya'?1.14:key==='odeon'?.69:.56;
    const path=[[.13,outer],[.6,outer],[.89,outer-.04],[.85,.39],[.15,.39]].map(([t,d])=>worldPoint(t,d,face));
    routes.push({path,count:key==='sandhya'?10:key==='saptagiri'?3:5,speed:.11,offset:.101,closed:true});
  }
  if(!routes.length)return;
  const crowd=createPedestrians(art,site.center,coverage,routes);
  const boats=key==='park'?pondBoats(art,site.center,coverage):undefined;
  const fountain=key==='lumbini'?lumbiniFountain(art,site.center,coverage):undefined;
  const group=new T.Group();
  group.name='site-activity';
  group.add(crowd.group);
  if(boats)group.add(boats.group);
  if(fountain)group.add(fountain.mesh);
  return {group,update(time:number,showBoats:boolean,night=false){
    crowd.update(time);
    boats?.update(time,showBoats);
    fountain?.update(time,night);
  }};
}
export type LowerTankBundActivity=NonNullable<ReturnType<typeof createLowerTankBundActivity>>;
