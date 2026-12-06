import * as T from 'three';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { PaintedAsset } from './painted-asset';
import { applyIllustratedMaterial } from './illustrated-material';
import { createPedestrians } from './site-pedestrians';
import type { MapPoint } from './transit-data';
import { zooHabitats, zooStation, type ZooHabitat, type ZooSpecies } from './zoo-layout';

// Centreline traced from the brochure and registered to the mapped paths,
// Singos Tank and the entrance. The lines are schematic between those anchors.
export const zooRailWaypoints:MapPoint[]=[
  zooStation,[-165.05,601.9],[-163.6,598.25],[-161.4,594.9],[-159.7,587.4],[-158.7,579.8],[-161.5,572.8],[-171.8,571.4],
  [-178.0,572.6],[-190.0,573.25],[-199.7,573.05],[-205.0,573.4],[-213.4,575.4],[-220.9,581.5],
  [-224.8,582.15],[-230.4,583.35],[-234.1,588.2],[-239.1,593.1],[-242.1,599.1],[-244.7,605.7],[-246.8,610.9],[-246.9,615.2],[-245.2,619.9],
  [-244.4,623.7],[-233.8,631.9],[-221.8,638.5],[-208.1,639.1],[-196.2,632.0],[-194.4,630.7],
  [-191.8,629.4],[-188.6,628.4],[-185.3,625.7],[-182.0,623.65],
  [-178.8,624.2],[-175.7,624.6],[-172.8,624.9],[-170.0,625.1],[-167.6,623.0],[-166.2,619.4],
  [-165.4,615.7],[-165.5,612.3],[-165.23,609.1],[-165.46,606.4],
];
export function zooRailCurve() {
  const curve=new T.CatmullRomCurve3(zooRailWaypoints.map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal');
  curve.arcLengthDivisions=500;
  return curve;
}

export function zooSafariCurve(paths:MapPoint[][]) {
  const approach=paths[5],lion=paths[6];
  const boarding=approach.at(-1)!;
  const approachSpur=approach.slice(10,-1);
  const returnLane=approachSpur.map(([x,z]):MapPoint=>[x-.32,z+.22]);
  const route=[boarding,...approachSpur.slice().reverse(),approach[9],...lion.slice(0,-1).reverse(),
    ...approach.slice(4,10),...returnLane];
  const curve=new T.CatmullRomCurve3(route.map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal');
  curve.arcLengthDivisions=350;
  return curve;
}

function loopDistance(time:number,length:number,speed:number,stopSeconds:number) {
  const ramp=3,travel=length/speed+ramp,cycle=travel+stopSeconds;
  const phase=((time%cycle)+cycle)%cycle-stopSeconds;
  if(phase<=0)return 0;
  if(phase<ramp)return speed*phase*phase/(2*ramp);
  if(phase>travel-ramp)return length-speed*(travel-phase)**2/(2*ramp);
  return speed*(phase-ramp*.5);
}

type Form='rounded'|'square';
type Part = {form:Form;color:T.Color;pos:[number,number,number];size:[number,number,number];tilt:number;step:number};
const rounded=new T.IcosahedronGeometry(.5,1);
const square=new T.BoxGeometry(1,1,1);
const forms={rounded,square};

function animalParts(species:ZooSpecies):Part[] {
  const parts:Part[]=[];
  const fur={
    elephant:'#7f8884',deer:'#af7950',tiger:'#ca8c48',lion:'#b68e5f',bear:'#554c42',
    giraffe:'#d1a45f',rhino:'#838981',hippo:'#8e8282','white-tiger':'#ded7c8',leopard:'#c3a16c',
    gaur:'#5d4c3e',hyena:'#9f8f74',monkey:'#a08b70',otter:'#7d6049',crocodile:'#647353',
    ostrich:'#4d5148',rhea:'#958f7e',waterbird:'#d9d9c8',
  }[species];
  const part=(form:Form,color:string,pos:Part['pos'],size:Part['size'],tilt=0,step=0)=>{
    parts.push({form,color:new T.Color(color),pos,size,tilt,step});
  };
  if(species==='monkey'){
    part('rounded',fur,[0,.25,0],[.20,.31,.20],-.20);
    part('rounded',fur,[.08,.42,0],[.175,.16,.145]);
    part('rounded','#bca58d',[.155,.416,0],[.083,.106,.102]);
    for(const s of [-1,1]){
      part('rounded',fur,[.04,.42,s*.074],[.072,.066,.04]);
      part('rounded',fur,[.087,.195,s*.084],[.063,.21,.063],.31,s);
      part('rounded','#826e55',[-.04,.09,s*.068],[.125,.104,.071],.15,-s);
    }
    part('rounded','#86765f',[-.172,.13,0],[.25,.041,.047],-.28);
    return parts;
  }
  if(species==='ostrich'||species==='rhea'||species==='waterbird'){
    const tall=species!=='waterbird',h=tall?.52:.20, neck=tall?.39:.13;
    const legs=species==='ostrich'?'#b2a38d':species==='rhea'?'#8d8069':'#a87852';
    part('rounded',fur,[0,h,0],[tall?.46:.27,tall?.29:.18,tall?.31:.16]);
    for(const s of [-1,1])part('square',legs,[.028,h*.39,s*.071],[.037,h*.76,.032],0,s);
    part('rounded',legs,[.16,h+neck*.38,0],[.079,neck,.069],-.33);
    part('rounded',fur,[.22,h+neck*.84,0],[.135,.107,.098]);
    part('square','#b38e5e',[.295,h+neck*.81,0],[.085,.035,.044]);
    if(tall)part('rounded',species==='rhea'?'#aaa38b':'#e2ddcf',[-.18,h+.075,0],[.22,.15,.24],.33);
    return parts;
  }
  if(species==='otter'||species==='crocodile'){
    const croc=species==='crocodile',w=croc?.72:.41,h=croc?.083:.10,d=croc?.24:.17;
    part('rounded',fur,[0,h,0],[w,h*1.5,d]);
    part('rounded',fur,[-w*.57,h*.64,0],[w*.80,h*.78,d*.61],.12);
    part('rounded',fur,[w*.45,h*1.04,0],[w*.30,h*1.21,d*.87]);
    part('rounded',croc?'#536447':'#b19777',[w*.66,h*.85,0],[w*.36,h*.66,d*.71]);
    for(const s of [-1,1]){
      part('square',fur,[-w*.20,h*.43,s*d*.51],[w*.23,h*.58,d*.42],0,s);
      part('square',fur,[w*.21,h*.43,s*d*.51],[w*.21,h*.58,d*.42],0,-s);
      part('rounded','#33392f',[w*.51,h*1.33,s*d*.29],[.034,.028,.022]);
    }
    if(croc)for(let i=0;i<6;i++)part('rounded','#818762',[(i/5-.5)*w*.8,h*1.77,0],[.059,.052,.11]);
    return parts;
  }
  const large=species==='elephant'||species==='rhino'||species==='hippo'||species==='gaur';
  const giraffe=species==='giraffe',deer=species==='deer',lion=species==='lion',tiger=species==='tiger'||species==='white-tiger';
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
  if(species==='gaur')for(const s of [-1,1])part('rounded','#d0c5a0',[w*.44,h+.29,s*.196],[.083,.14,.092],-.40);
  if(tiger)for(let i=0;i<5;i++)for(const s of [-1,1]){
    part('rounded','#504638',[(i/4-.5)*w*.69,h+.079,s*d*.46],[.047,.159,.042],.32);
  }
  if(species==='leopard'||species==='hyena')for(let i=0;i<7;i++)for(const s of [-1,1]){
    part('rounded','#625247',[(i/6-.5)*w*.72,h+.01+(i%3)*.054,s*d*.48],[.047,.052,.027]);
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

function safariBusParts():Part[] {
  const parts:Part[]=[];
  const cream='#ded2ac',brown='#8c6745',rail='#697065';
  const add=(form:Form,color:string,pos:Part['pos'],size:Part['size'])=>{
    parts.push({form,color:new T.Color(color),pos,size,tilt:0,step:0});
  };
  add('square',cream,[0,.137,0],[.76,.174,.25]);
  add('square',brown,[0,.173,0],[.764,.034,.255]);
  add('square',cream,[-.008,.328,0],[.785,.042,.272]);
  add('square','#5b7573',[.347,.256,0],[.033,.10,.211]);
  add('square','#4f5752',[.384,.103,0],[.035,.058,.255]);
  for(const side of [-1,1]){
    const z=side*.121;
    for(const x of [-.246,.244])add('rounded','#3d4541',[x,.052,z],[.106,.109,.048]);
    for(const x of [-.356,-.258,-.147,-.035,.08,.193,.314])add('square',rail,[x,.269,z],[.015,.112,.015]);
    add('square',rail,[-.017,.268,z],[.73,.012,.015]);
    add('square','#f9e3b1',[.389,.133,side*.087],[.016,.034,.045]);
    add('square','#d18161',[-.381,.132,side*.087],[.014,.035,.044]);
  }
  for(const x of [-.25,-.08,.09])add('square','#a99778',[x,.228,0],[.036,.075,.189]);
  return parts;
}

type AnimalModel = ZooSpecies|'lioness';
type AnimalDetail = {asset:PaintedAsset;proxy:number;pace:number;step:number;cadence:number;bird?:boolean};
const animalDetail:Record<AnimalModel,AnimalDetail>={
  elephant:{asset:'elephant',proxy:.53,pace:.080,step:.017,cadence:3.0},
  giraffe:{asset:'giraffe',proxy:.41,pace:.090,step:.023,cadence:3.1},
  tiger:{asset:'tiger',proxy:.46,pace:.130,step:.024,cadence:4.7},
  'white-tiger':{asset:'tiger',proxy:.46,pace:.119,step:.022,cadence:4.5},
  hippo:{asset:'hippo',proxy:.32,pace:.062,step:.010,cadence:2.9},
  lion:{asset:'lion',proxy:.37,pace:.120,step:.021,cadence:4.3},
  lioness:{asset:'lioness',proxy:.34,pace:.115,step:.019,cadence:4.7},
  bear:{asset:'bear',proxy:.26,pace:.092,step:.016,cadence:4.2},
  deer:{asset:'deer',proxy:.26,pace:.117,step:.017,cadence:5.1},
  rhino:{asset:'rhino',proxy:.36,pace:.080,step:.014,cadence:3.1},
  leopard:{asset:'leopard',proxy:.30,pace:.110,step:.013,cadence:5.2},
  gaur:{asset:'gaur',proxy:.27,pace:.085,step:.012,cadence:3.6},
  hyena:{asset:'hyena',proxy:.20,pace:.105,step:.010,cadence:5.0},
  monkey:{asset:'macaque',proxy:.18,pace:.060,step:.008,cadence:5.6},
  otter:{asset:'otter',proxy:.22,pace:.087,step:.004,cadence:5.3},
  crocodile:{asset:'crocodile',proxy:.30,pace:.041,step:.005,cadence:3.1},
  ostrich:{asset:'ostrich',proxy:.26,pace:.127,step:.019,cadence:4.8,bird:true},
  rhea:{asset:'rhea',proxy:.19,pace:.110,step:.015,cadence:5.2,bird:true},
  waterbird:{asset:'pelican',proxy:.32,pace:.040,step:.007,cadence:4.5,bird:true},
};
type DetailedAnimal={mesh:T.InstancedMesh<T.BufferGeometry,T.MeshStandardMaterial>; gait:T.InstancedBufferAttribute; size:T.Vector3};

// A slow, continuous change of pace keeps the same stride and world position at either detail level.
const tempo=.23;
const paceAt=(time:number,phase:number)=>.61+.39*Math.cos(time*tempo+phase);
const travelAt=(time:number,phase:number)=>.61*time+.39*(Math.sin(time*tempo+phase)-Math.sin(phase))/tempo;

function habitatBounds(habitat:ZooHabitat,floor:(x:number,z:number)=>number) {
  const {at,outline,rx,rz}=habitat;
  const [x,z]=at, radius=Math.max(rx,rz)+.8;
  const points=outline??[[x-radius,z-radius],[x+radius,z+radius]];
  const box=new T.Box3();
  for(const [px,pz] of [...points,at]){
    const y=floor(px,pz);
    box.expandByPoint(new T.Vector3(px,y,pz));
  }
  return box.expandByScalar(.8);
}

export function createZooActivity(origin:MapPoint, floor:(x:number,z:number)=>number, coverage:SiteCoverage,
  paths:MapPoint[][],signal?:AbortSignal) {
  const group=new T.Group();
  group.name='zoo-activity';
  const material=new T.MeshStandardMaterial({roughness:.85});
  applyIllustratedMaterial(material,.64,'model');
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
  const visitors=createPedestrians({floor},origin,coverage,[
    {path:paths[0],count:6,speed:.114,offset:.164,closed:true},
    {path:paths[1],count:4,speed:.123,offset:.164},
    {path:paths[3],count:11,speed:.110,offset:.164},
    {path:paths[27],count:5,speed:.118,offset:.164},
    {path:paths[30],count:8,speed:.112,offset:.164},
  ]);
  group.add(visitors.group);
  const animals=zooHabitats.flatMap((habitat,i)=>{
    if(!habitat.species||!habitat.count)return [];
    const species=habitat.species,parts=animalParts(species),bounds=habitatBounds(habitat,floor);
    return Array.from({length:habitat.count},(_,j)=>{
      const appearance:AnimalModel=species==='lion'&&j!==0?'lioness':species;
      const detail=animalDetail[appearance];
      return {habitat,bounds,appearance,detail,parts,slot:j,phase:i*.79+j*2.399,
        speed:detail.pace*(.92+(j%3)*.083)/Math.max(.55,habitat.rx*.48),scale:.88+(j%4)*.068};
    });
  });
  const capacity=new Map<AnimalModel,number>();
  for(const {appearance} of animals)capacity.set(appearance,(capacity.get(appearance)??0)+1);
  const contactInk=new T.MeshBasicMaterial({color:'#384635',opacity:.25,transparent:true,depthWrite:false});
  contactInk.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 zooContact;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nzooContact = position.xz;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 zooContact;')
      .replace('#include <alphatest_fragment>','diffuseColor.a *= 1.0-smoothstep(.08,1.0,length(zooContact));\n#include <alphatest_fragment>');
  };
  applySiteCoverage(contactInk,coverage,true);
  const contact=new T.InstancedMesh(new T.CircleGeometry(1,18).rotateX(-Math.PI/2),contactInk,animals.length);
  contact.count=0;contact.frustumCulled=false;contact.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.add(contact);
  const fauna=batch(animals.reduce((n,a)=>n+a.parts.length,0));
  const railway=batch(wagons.reduce((n,a)=>n+a.length,0));
  const safariParts=safariBusParts(),safari=batch(safariParts.length);
  const safariCurve=zooSafariCurve(paths),safariLength=safariCurve.getLength();
  const meshes=[...Object.values(fauna),...Object.values(railway),...Object.values(safari)];
  const curve=zooRailCurve(),length=curve.getLength(),trackPoint=new T.Vector3(),trackTangent=new T.Vector3();
  const dummy=new T.Object3D(), pose=new T.Object3D(), matrix=new T.Matrix4();
  const box=new T.Box3(new T.Vector3(-294,-28,557),new T.Vector3(-143,42,656));
  const area=new T.Frustum(),projection=new T.Matrix4(),previousProjection=new T.Matrix4();
  const requested=new Set<AnimalModel>(),models=new Map<AnimalModel,DetailedAnimal>();
  let previousTime=NaN,previousTrain=false,previousStart=NaN,showDetailed=false,loading=0;

  function load(species:AnimalModel,onReady?:()=>void) {
    if(requested.has(species)||loading>=4)return;
    requested.add(species);
    loading++;
    const settings=animalDetail[species];
    void import('./painted-asset').then(module=>module.loadPaintedAsset(settings.asset)).then(asset=>{
      const {geometry,material}=asset;
      if(signal?.aborted){geometry.dispose();material.map?.dispose();material.dispose();return;}
      const size=geometry.boundingBox!.getSize(new T.Vector3());
      const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
      const gait=new T.InstancedBufferAttribute(new Float32Array(capacity.get(species)!*2),2);
      gait.setUsage(T.DynamicDrawUsage);
      geometry.setAttribute('animalGait',gait);
      material.onBeforeCompile=(shader,renderer)=>{
        compile.call(material,shader,renderer);
        shader.vertexShader=shader.vertexShader
          .replace('#include <common>','#include <common>\nattribute vec2 animalGait;\nvarying vec3 zooPosition;')
          .replace('#include <begin_vertex>',`#include <begin_vertex>
            zooPosition = position;
            float gait = sin(animalGait.x) * animalGait.y * sign(position.x${settings.bird?'':' * position.z'});
            float legs = (1.0-smoothstep(${(size.y*.115).toFixed(4)},${(size.y*.39).toFixed(4)},position.y))
              * (1.0-smoothstep(${(size.z*.39).toFixed(4)},${(size.z*.49).toFixed(4)},abs(position.z)))
              * smoothstep(${(size.x*.03).toFixed(4)},${(size.x*.15).toFixed(4)},abs(position.x));
            transformed.z += gait * legs * ${settings.step.toFixed(4)};
            transformed.y += max(0.0,gait) * legs * ${(settings.step*.66).toFixed(4)};
          `);
        shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 zooPosition;');
        if(species==='white-tiger')shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          float coat = dot(diffuseColor.rgb,vec3(.30,.60,.10));
          diffuseColor.rgb = pow(vec3(coat),vec3(.84)) * vec3(1.09,1.06,1.01);
        `);
        if(species==='gaur')shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          float stockings = smoothstep(.007,.016,zooPosition.y) * (1.0 - smoothstep(.055,.076,zooPosition.y));
          diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.65,.58,.44),stockings*.82);
        `);
        if(species==='hyena')shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec3 sand = mix(vec3(.35,.27,.17),diffuseColor.rgb,.64);
          float stripes = smoothstep(.58,.83,sin(zooPosition.z * 315.0 + zooPosition.y * 28.0));
          float flank = 1.0-smoothstep(.043,.063,abs(zooPosition.z));
          diffuseColor.rgb = sand * (1.0-stripes*flank*.72);
        `);
      };
      material.customProgramCacheKey=()=>key+'|zoo:'+species;
      applySiteCoverage(material,coverage,true);
      const mesh=new T.InstancedMesh(geometry,material,gait.count);
      mesh.name=`Painted zoo ${species}`;
      mesh.count=0;mesh.frustumCulled=false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      group.add(mesh);
      models.set(species,{mesh,gait,size});
    }).catch(()=>{}).finally(()=>{
      loading--;
      previousTime=NaN;
      if(!signal?.aborted)onReady?.();
    });
  }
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
  function update(time:number, camera:T.Camera, showTrain:boolean, trainStart=0,span=Infinity,onReady?:()=>void,night=false) {
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    group.visible=area.setFromProjectionMatrix(projection).intersectsBox(box);
    const close=span<(showDetailed?58:51);
    if(showDetailed!==close)previousTime=NaN;
    showDetailed=close;
    visitors.group.visible=span<70&&!night;
    if(!group.visible||(time===previousTime&&showTrain===previousTrain&&previousStart===trainStart&&previousProjection.equals(projection)))return;
    previousProjection.copy(projection);
    previousTime=time;previousTrain=showTrain;previousStart=trainStart;
    if(visitors.group.visible)visitors.update(time);
    for(const mesh of meshes)mesh.count=0;
    contact.count=0;
    for(const asset of models.values())asset.mesh.count=0;
    const travel=(loopDistance(time-trainStart,length,1.18,4.6)+1.7)%length;
    if(showTrain)for(const [i,parts] of wagons.entries()){
      const progress=((travel-i*.99+length)%length)/length;
      curve.getPointAt(progress,trackPoint);curve.getTangentAt(progress,trackTangent);
      const {x,z}=trackPoint,y=floor(x,z)+.175;
      write(parts,railway,x,z,y,-Math.atan2(trackTangent.z,trackTangent.x),1,0);
    }
    const busProgress=loopDistance(time,safariLength,.77,5.1)/safariLength;
    safariCurve.getPointAt(busProgress,trackPoint);safariCurve.getTangentAt(busProgress,trackTangent);
    const {x,z}=trackPoint;
    write(safariParts,safari,x,z,floor(x,z)+.163,-Math.atan2(trackTangent.z,trackTangent.x),1,0);
    for(const {habitat,bounds,appearance,detail,parts,slot,phase,speed,scale} of animals){
      if(!area.intersectsBox(bounds))continue;
      if(span<66)load(appearance,onReady);
      const travel=travelAt(time,phase),t=travel*speed+phase;
      const pace=paceAt(time,phase),strideAngle=travel*detail.cadence+phase*3.04;
      const [a,b]=habitat.at;
      const deer=habitat.key==='deer-land',hippo=habitat.key==='hippo';
      const rx=habitat.rx*(deer?.20:.49),rz=habitat.rz*(hippo?.20:.44),c=Math.cos(habitat.angle),s=Math.sin(habitat.angle);
      const px=Math.cos(t)*rx+(deer?(slot%3-1)*habitat.rx*.54:0);
      const pz=Math.sin(t)*rz+(hippo?(slot?1:-1)*habitat.rz*.41:0);
      const x=a+px*c+pz*s,z=b-px*s+pz*c;
      const dx=-Math.sin(t)*rx,dz=Math.cos(t)*rz;
      const stride=Math.sin(strideAngle)*pace;
      const inPaddockFill=habitat.kind==='paddock'&&
        ((px+habitat.rx*.11)/(habitat.rx*.66))**2+((pz-habitat.rz*.29)/(habitat.rz*.57))**2<1;
      const surface=habitat.kind==='pool'?.114:habitat.kind==='moat'?.157:inPaddockFill?.115:.089;
      const y=floor(x,z)+surface;
      const heading=-Math.atan2(-dx*s+dz*c,dx*c+dz*s);
      const model=close?models.get(appearance):undefined;
      if(model){
        const i=model.mesh.count++;
        pose.position.set(x-origin[0],y,z-origin[1]);
        pose.rotation.set(0,heading+Math.PI/2,0);
        pose.scale.setScalar(scale);pose.updateMatrix();
        model.mesh.setMatrixAt(i,pose.matrix);
        model.gait.setXY(i,strideAngle,pace);
        if(habitat.kind!=='pool'){
          pose.position.y-=.001;
          pose.scale.set(model.size.x*scale*.67,1,model.size.z*scale*.47);
          pose.updateMatrix();contact.setMatrixAt(contact.count++,pose.matrix);
        }
      }else write(parts,fauna,x,z,y+Math.abs(stride)*.009,heading,scale*detail.proxy,stride);
    }
    for(const mesh of meshes){
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    }
    for(const {mesh,gait} of models.values())if(mesh.count){mesh.instanceMatrix.needsUpdate=true;gait.needsUpdate=true;}
    if(contact.count)contact.instanceMatrix.needsUpdate=true;
  }
  return {group,update};
}
