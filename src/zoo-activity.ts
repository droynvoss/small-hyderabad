import * as T from 'three';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { MapPoint } from './transit-data';

type Species='lion'|'tiger'|'bear'|'deer'|'elephant'|'giraffe'|'rhino'|'hippo';
export type ZooHabitat = {at:MapPoint;rx:number;rz:number;angle:number;species:Species;count:number};
export const zooHabitats:ZooHabitat[]=[
  {at:[-274.21,577.06],rx:8.9,rz:5.2,angle:-.20,species:'lion',count:3},
  {at:[-229.75,582.46],rx:6.6,rz:4.1,angle:.43,species:'tiger',count:2},
  {at:[-228.92,596.58],rx:5.4,rz:3.6,angle:-.24,species:'bear',count:2},
  {at:[-186.86,622.37],rx:4.7,rz:3.32,angle:.12,species:'tiger',count:2},
  {at:[-225.1,645.3],rx:5.4,rz:3.5,angle:.16,species:'elephant',count:3},
  {at:[-183.8,577.3],rx:4.5,rz:3.5,angle:.38,species:'giraffe',count:3},
  {at:[-238.3,583.0],rx:4.2,rz:2.4,angle:.32,species:'deer',count:5},
  {at:[-216.8,590.6],rx:3.5,rz:3.1,angle:.13,species:'rhino',count:2},
  {at:[-210.6,603.5],rx:3.8,rz:2.65,angle:-.25,species:'hippo',count:2},
];
export const zooStation:MapPoint=[-160.9,600.2];
// Centreline traced from the brochure and registered to the mapped paths,
// Singos Tank and the entrance. The lines are schematic between those anchors.
export const zooRailWaypoints:MapPoint[]=[
  zooStation,[-162.3,594.9],[-160.2,587.4],[-158.7,579.8],[-161.5,572.8],[-172.9,568.4],[-186.5,566.9],
  [-199.7,568.4],[-204.2,571.3],[-213.4,575.4],[-220.9,582.3],[-223.9,583.1],[-226.8,585.3],[-239.1,593.1],
  [-251.4,597.8],[-265.8,598.4],[-271.8,604.6],[-267.4,614.4],[-255.4,616.5],[-245.2,620.8],
  [-244.4,623.7],[-233.8,631.9],[-221.8,638.5],[-208.1,639.1],[-196.2,632.0],[-182.0,623.0],
  [-177.65,620.06],[-175.9,619.76],[-173,620.1],[-170.9,618.7],[-165.5,612.3],[-164.8,607.4],[-163.9,604.2],[-162.7,601.9],
];
export function zooRailCurve() {
  const curve=new T.CatmullRomCurve3(zooRailWaypoints.map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal');
  curve.arcLengthDivisions=500;
  return curve;
}

type Form='rounded'|'square';
type Part = {form:Form;color:T.Color;pos:[number,number,number];size:[number,number,number];tilt:number;step:number};
const rounded=new T.IcosahedronGeometry(.5,1);
const square=new T.BoxGeometry(1,1,1);
const forms={rounded,square};

function animalParts(species:Species):Part[] {
  const parts:Part[]=[];
  const fur={
    elephant:'#7f8884',deer:'#af7950',tiger:'#ca8c48',lion:'#b68e5f',bear:'#554c42',
    giraffe:'#d1a45f',rhino:'#838981',hippo:'#8e8282',
  }[species];
  const part=(form:Form,color:string,pos:Part['pos'],size:Part['size'],tilt=0,step=0)=>{
    parts.push({form,color:new T.Color(color),pos,size,tilt,step});
  };
  const large=species==='elephant'||species==='rhino'||species==='hippo';
  const giraffe=species==='giraffe', deer=species==='deer', lion=species==='lion',tiger=species==='tiger';
  const w=large?1.03:giraffe?.73:.65;
  const h=giraffe?.74:large?.45:deer?.37:.29;
  const d=large?.60:giraffe?.33:.33;
  part('rounded',fur,[0,h,0],[w,large?.57:.35,d]);
  for(const side of [-1,1])for(const end of [-1,1]){
    part('square',fur,[w*.33*end,h*.44,d*.31*side],[large?.132:.068,h*.87,large?.13:.064],0,side*end);
  }
  if(giraffe){
    part('rounded',fur,[w*.45,1.05,0],[.19,.75,.165],-.28);
    part('rounded',fur,[w*.64,1.38,0],[.31,.20,.19]);
    for(const s of [-1,1]){
      part('square','#91683f',[w*.60,1.52,s*.057],[.034,.108,.034],-.15);
      for(let i=0;i<4;i++)part('rounded','#946444',[(i/3-.5)*w*.68,h+Math.sin(i*2)*.095,s*d*.44],[.098,.13,.042],i*.3);
    }
  }else{
    const head=large?.43:deer?.24:.29;
    part('rounded',lion?'#8c6340':fur,[w*.42,h+.109,0],[head,head*.88,head*.85]);
    part('rounded',large?fur:'#c5a374',[w*.63,h+.06,0],[head*.65,head*.53,head*.63]);
    for(const s of [-1,1]){
      part('rounded',fur,[w*.41,h+.25,s*head*.31],[head*.45,head*.53,head*.31],-.19);
      part('rounded','#3f403b',[w*.54,h+.148,s*head*.36],[.039,.037,.027]);
    }
  }
  if(species==='elephant'){
    part('rounded',fur,[w*.67,h-.042,0],[.14,.38,.15],.34);
    for(const s of [-1,1]){
      part('rounded','#939891',[w*.39,h+.15,s*.176],[.23,.27,.09]);
      part('rounded','#e0d6b6',[w*.65,h+.016,s*.106],[.20,.061,.044],.13);
    }
  }
  if(species==='rhino')part('rounded','#dad0b9',[w*.67,h+.218,0],[.093,.168,.093],-.23);
  if(deer)for(const s of [-1,1])part('square','#d2b28b',[w*.42,h+.35,s*.067],[.034,.21,.033],.31);
  if(tiger)for(let i=0;i<5;i++)for(const s of [-1,1]){
    part('rounded','#504638',[(i/4-.5)*w*.69,h+.079,s*d*.46],[.047,.159,.042],.32);
  }
  if(!large)part('rounded',fur,[-w*.53,h-.02,0],[giraffe?.21:.25,.050,.051],.42);
  return parts;
}

function trainParts(engine:boolean):Part[] {
  const parts:Part[]=[];
  const add=(form:Form,color:string,pos:Part['pos'],size:Part['size'],tilt=0)=>{
    parts.push({form,color:new T.Color(color),pos,size,tilt,step:0});
  };
  const trim='#ddd4ae', green=engine?'#728650':'#76935d';
  add('square','#65716a',[0,.065,0],[.83,.13,.335]);
  add('square',green,[0,.168,0],[.78,.17,.38]);
  add('square','#b9a467',[0,.239,0],[.80,.045,.39]);
  add('square',trim,[engine?-.17:0,.517,0],[engine?.52:.87,.065,.43]);
  for(const s of [-1,1]){
    for(const v of [-.29,.29])add('rounded','#4f5a55',[v,.080,s*.165],[.14,.145,.082]);
    for(const u of [-.34,-.11,.12,.34]){
      if(!engine)add('square',green,[u,.362,s*.179],[.035,.25,.036]);
    }
    if(engine){
      add('square','#657c76',[-.19,.352,s*.166],[.28,.19,.038]);
      add('square',green,[-.33,.357,s*.179],[.052,.277,.048]);
    }else{
      for(const u of [-.13,.15]){
        add('square','#806a51',[u,.267,0],[.045,.20,.26]);
        add('rounded','#b98962',[u,.389,s*.086],[.079,.090,.078]);
      }
      for(const u of [-.21,.06,.26])add('square','#b0a06b',[u,.163,s*.195],[.09,.049,.026],-.28);
    }
  }
  if(engine){
    add('square',green,[.24,.27,0],[.364,.242,.30]);
    add('square','#53615a',[.43,.10,0],[.065,.11,.37]);
    add('rounded','#efe2ac',[.434,.382,0],[.081,.081,.086]);
    add('square','#5c6b58',[.26,.409,0],[.086,.134,.085]);
    add('square',trim,[.33,.316,0],[.20,.029,.311]);
  }
  return parts;
}

export function createZooActivity(origin:MapPoint, floor:(x:number,z:number)=>number, coverage:SiteCoverage) {
  const group=new T.Group();
  group.name='zoo-activity';
  const material=new T.MeshStandardMaterial({roughness:.85});
  applySiteCoverage(material,coverage,true);
  // Each family uses just two draw calls. Per-instance colour and pose carry the detail.
  function batch(capacity:number) {
    const rounded=new T.InstancedMesh(forms.rounded.clone(),material,capacity);
    const square=new T.InstancedMesh(forms.square.clone(),material,capacity);
    const result={rounded,square};
    for(const mesh of Object.values(result)){
      mesh.count=0;
      mesh.frustumCulled=false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      group.add(mesh);
    }
    return result;
  }
  const wagons=Array.from({length:4},(_,i)=>trainParts(i===0));
  const animals=zooHabitats.flatMap((habitat,i)=>Array.from({length:habitat.count},(_,j)=>({
    habitat,parts:animalParts(habitat.species),phase:i*.79+j*2.399,speed:.13+(j%3)*.026,scale:.86+(j%4)*.096,
  })));
  const fauna=batch(animals.reduce((n,a)=>n+a.parts.length,0));
  const railway=batch(wagons.reduce((n,a)=>n+a.length,0));
  const curve=zooRailCurve(),length=curve.getLength(),trackPoint=new T.Vector3(),trackTangent=new T.Vector3();
  const dummy=new T.Object3D(), pose=new T.Object3D(), matrix=new T.Matrix4();
  const box=new T.Box3(new T.Vector3(-294,-28,557),new T.Vector3(-143,42,656));
  const area=new T.Frustum(), projection=new T.Matrix4();
  let previousTime=NaN,previousTrain=false,previousStart=NaN;
  function write(parts:Part[],set:typeof fauna,x:number,z:number,y:number,heading:number,scale:number,pace:number) {
    pose.position.set(x-origin[0],y,z-origin[1]);
    pose.rotation.set(0,heading,0);
    pose.scale.setScalar(scale);pose.updateMatrix();
    for(const p of parts){
      const mesh=set[p.form], i=mesh.count++;
      const stride=pace*p.step;
      dummy.position.set(p.pos[0]+stride*.065,p.pos[1]+Math.abs(stride)*.018,p.pos[2]);
      dummy.rotation.set(0,0,p.tilt+stride*.24);
      dummy.scale.set(...p.size);
      dummy.updateMatrix();
      matrix.multiplyMatrices(pose.matrix,dummy.matrix);
      mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,p.color);
    }
  }
  function update(time:number, camera:T.Camera, showTrain:boolean, trainStart=0) {
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    group.visible=area.setFromProjectionMatrix(projection).intersectsBox(box);
    if(!group.visible||(time===previousTime&&showTrain===previousTrain&&previousStart===trainStart))return;
    previousTime=time;previousTrain=showTrain;previousStart=trainStart;
    for(const mesh of [...Object.values(fauna),...Object.values(railway)])mesh.count=0;
    const travel=(((time-trainStart)*1.18+1.7)%length+length)%length;
    if(showTrain)for(const [i,parts] of wagons.entries()){
      const progress=((travel-i*.99+length)%length)/length;
      curve.getPointAt(progress,trackPoint);curve.getTangentAt(progress,trackTangent);
      const {x,z}=trackPoint,y=floor(x,z)+.175;
      write(parts,railway,x,z,y,-Math.atan2(trackTangent.z,trackTangent.x),1,0);
    }
    for(const {habitat,parts,phase,speed,scale} of animals){
      const [a,b]=habitat.at, t=time*speed+phase;
      const rx=habitat.rx*.49, rz=habitat.rz*.44, c=Math.cos(habitat.angle), s=Math.sin(habitat.angle);
      const px=Math.cos(t)*rx,pz=Math.sin(t)*rz;
      const x=a+px*c+pz*s,z=b-px*s+pz*c;
      const dx=-Math.sin(t)*rx,dz=Math.cos(t)*rz;
      const stride=Math.sin(time*4.3+phase*3.04);
      const y=floor(x,z)+.105+Math.abs(stride)*.018;
      write(parts,fauna,x,z,y,-Math.atan2(-dx*s+dz*c,dx*c+dz*s),scale,stride);
    }
    for(const mesh of [...Object.values(fauna),...Object.values(railway)]){
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    }
  }
  return {group,update};
}
