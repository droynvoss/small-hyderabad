import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import { cinemaFront } from './rtc-cinema-models';
import type { Ring, SiteArt } from './site-model-kit';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { indiraLoop, pondTrail, pondLowerTrail, ntrWalk } from './lower-tank-bund-paths';

import { lumbiniEntryPath, lumbiniLanding, lumbiniPool, lumbiniWalk } from './lumbini-layout';

type CrowdRoute = { path:Ring; count:number; speed:number; offset:number; closed?:boolean };
const shirts=['#ad6654','#527e82','#d9c2a1','#a89356','#707f5c','#8b758b','#ad744d','#487880'];
const skin=['#c18e68','#9e6c50','#865b43','#ddb18b'];

function route3(path:Ring,closed:boolean,center:MapPoint) {
  const local=path.map(([x,z])=>new T.Vector3(x-center[0],0,z-center[1]));
  const curve=new T.CurvePath<T.Vector3>();
  for(let i=1;i<local.length;i++)curve.add(new T.LineCurve3(local[i-1],local[i]));
  if(closed)curve.closePath();
  return curve;
}

function closeUpCrowd(art:SiteArt,center:MapPoint,coverage:SiteCoverage,routes:CrowdRoute[]){
  const group=new T.Group(),position=new T.Vector3(),before=new T.Vector3(),after=new T.Vector3();
  const pose=new T.Object3D(),color=new T.Color();
  const count=routes.reduce((sum,route)=>sum+route.count,0);
  const material=new T.MeshStandardMaterial({roughness:.91,flatShading:true});
  applySiteCoverage(material,coverage,true);
  const clothing=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,count*5);
  const heads=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),material,count);
  const bounds=new T.Box3();
  const prepared=routes.map(route=>{
    const curve=route3(route.path,!!route.closed,center);
    for(const [x,z] of route.path)bounds.expandByPoint(position.set(x-center[0],art.floor(x,z)+route.offset,z-center[1]));
    return {...route,curve,length:curve.getLength()};
  });
  const sphere=bounds.expandByScalar(.38).getBoundingSphere(new T.Sphere());
  for(const mesh of [clothing,heads]){
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.boundingSphere=sphere;
    group.add(mesh);
  }
  for(let i=0;i<count;i++){
    const shirt=shirts[(i*5+Math.floor(i/2))%shirts.length];
    clothing.setColorAt(i*5,color.set(shirt));
    for(let part=1;part<5;part++)clothing.setColorAt(i*5+part,color.set(part>2?shirt:i%3?'#4d5453':'#6a5f54'));
    heads.setColorAt(i,color.set(skin[i%skin.length]));
  }
  const write=(mesh:T.InstancedMesh,index:number,x:number,y:number,z:number,yaw:number,pitch:number,w:number,h:number,d:number)=>{
    pose.position.set(x,y,z);pose.rotation.set(pitch,yaw,0,'YXZ');pose.scale.set(w,h,d);pose.updateMatrix();
    mesh.setMatrixAt(index,pose.matrix);
  };
  const update=(time:number)=>{
    let index=0;
    for(const route of prepared){
      const {curve,length,closed,speed,count,offset}=route;
      const loop=closed?length:length*2;
      for(let i=0;i<count;i++,index++){
        const pace=speed*(1+i%3*.09);
        const d=(time*pace+loop*(i+.37)/count)%loop;
        const backwards=d>length;
        const distance=(backwards?2*length-d:d)/length;
        curve.getPoint(distance,position);
        curve.getPoint(closed?(distance+.995)%1:Math.max(0,distance-.005),before);
        curve.getPoint(closed?(distance+.005)%1:Math.min(1,distance+.005),after);
        const yaw=Math.atan2(after.x-before.x,after.z-before.z)+(backwards?Math.PI:0);
        const x=position.x,z=position.z,y=art.floor(x+center[0],z+center[1])+offset;
        const cycle=(time*3.2*pace+i*.61)*Math.PI*2,step=Math.sin(cycle),bob=.003*Math.abs(step);
        write(clothing,index*5,x,y+.114+bob,z,yaw,0,.052,.063,.036);
        write(heads,index,x,y+.173+bob,z,yaw,0,.026,.029,.025);
        const c=Math.cos(yaw),s=Math.sin(yaw);
        for(const side of [-1,1]){
          const j=side===-1?1:2;
          write(clothing,index*5+j,x+side*.014*c,y+.042,z-side*.014*s,yaw,side*step*.51,.021,.076,.024);
          write(clothing,index*5+j+2,x+side*.032*c,y+.107+bob,z-side*.032*s,yaw,-side*step*.40,.014,.055,.017);
        }
      }
    }
    clothing.instanceMatrix.needsUpdate=heads.instanceMatrix.needsUpdate=true;
  };
  update(0);
  return {group,update};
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
  const routes:CrowdRoute[]=[];
  const key=site.key.slice('lower-tank-bund:'.length);
  const worldPoint=(t:number,offset:number,face:ReturnType<typeof cinemaFront>):MapPoint=>{
    const [x,,z]=face.point(t,0,offset);
    return [x,z];
  };
  if(key==='lumbini'){
    routes.push({path:lumbiniEntryPath,count:5,speed:.17,offset:.10},
      {path:lumbiniWalk.slice(3,14),count:9,speed:.19,offset:.104},
      {path:lumbiniLanding,count:4,speed:.12,offset:.103});
  }else if(key==='park'){
    routes.push({path:indiraLoop,count:10,speed:.25,offset:.110,closed:true},
      {path:pondTrail,count:3,speed:.16,offset:.110},{path:pondLowerTrail,count:3,speed:.15,offset:.110});
  }else if(key==='stadium'){
    routes.push({path:ntrWalk,count:6,speed:.37,offset:.072,closed:true},
      {path:[[217.1,-68.4],[221.4,-69.7],[223.9,-68.6],[226.4,-70.8]],count:3,speed:.25,offset:.05});
  }else if(key==='math'){
    routes.push({path:[[176.1,-64.2],[176.7,-64.9],[177.4,-66.6],[178.6,-68.2]],count:3,speed:.12,offset:.10});
  }else if(key==='snow'){
    routes.push({path:[[165.6,-107.0],[165.5,-106.5],[164.9,-105.1],[164.5,-103.9]],count:3,speed:.14,offset:.11});
  }else if(key==='sandhya'||key==='devi'||key==='sudarshan'||key==='odeon'){
    const face=cinemaFront(art,key);
    const path=[[.16,.48],[.37,.49],[.74,.47],[.81,.31],[.23,.33]].map(([t,d])=>worldPoint(t,d,face));
    routes.push({path,count:key==='odeon'?5:3,speed:.12,offset:.101,closed:true});
  }
  if(!routes.length)return;
  const crowd=closeUpCrowd(art,site.center,coverage,routes);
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
