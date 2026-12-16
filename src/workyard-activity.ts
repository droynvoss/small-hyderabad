import { freightShunting } from './freight-shunting';
import * as T from 'three';
import {sitePart} from './site-props';
import type { TerrainField } from './terrain';
import { workyardKinds, type Workyard } from './workyard-places';
import { workPlans, workPoint } from './workyard-layout';
import type { MapPoint } from './transit-data';

type Tone='rubber'|'cab'|'tipper'|'refuse'|'yellow'|'glass'|'steel'|'white'|'tail';
const tones:Record<Tone,T.MeshStandardMaterial>={
  rubber:new T.MeshStandardMaterial({color:'#4b4f49',roughness:.9}),
  cab:new T.MeshStandardMaterial({color:'#d2c9a9',roughness:.82}),
  tipper:new T.MeshStandardMaterial({color:'#a28562',roughness:.8}),
  refuse:new T.MeshStandardMaterial({color:'#5c817e',roughness:.82}),
  yellow:new T.MeshStandardMaterial({color:'#cc9d4f',roughness:.75}),
  glass:new T.MeshStandardMaterial({color:'#5f7278',roughness:.43}),
  steel:new T.MeshStandardMaterial({color:'#74786e',roughness:.65}),
  white:new T.MeshStandardMaterial({color:'#ebd5a0',emissive:'#eac47a',emissiveIntensity:.24,roughness:.6}),
  tail:new T.MeshStandardMaterial({color:'#b57055',emissive:'#b46c50',emissiveIntensity:.25,roughness:.65}),
};
const box=new T.BoxGeometry(1,1,1), cylinder=new T.CylinderGeometry(.5,.5,1,10).rotateZ(Math.PI/2);
const item=(g:T.Object3D,t:Tone,x:number,y:number,z:number,w:number,h:number,d:number,round=false)=>{
  const p=new T.Mesh(round?cylinder:box,tones[t]);
  p.position.set(x,y,z);p.scale.set(w,h,d);g.add(p);
  return p;
};

function truck(refuse:boolean) {
  const unit=new T.Group();
  const bed=new T.Group();
  item(unit,'steel',0,.097,0,.225,.078,.773);
  item(unit,'cab',0,.171,.268,.234,.175,.260);
  item(unit,refuse?'refuse':'tipper',0,.147,-.125,.226,.044,.493);
  item(unit,'glass',0,.216,.382,.187,.077,.020);
  for(const side of [-1,1]){
    item(unit,'glass',side*.117,.22,.267,.011,.072,.160);
    for(const v of [-.233,-.101,.258]){
      item(unit,'rubber',side*.109,.064,v,.071,.128,.128,true);
      item(unit,'steel',side*.146,.064,v,.013,.063,.063,true);
    }
    item(unit,'white',side*.073,.147,.400,.047,.027,.015);
    item(unit,'tail',side*.073,.124,-.387,.034,.021,.013);
  }
  bed.position.set(0,.164,-.338);
  unit.add(bed);
  item(bed,refuse?'refuse':'tipper',0,.064,.239,.240,refuse?.139:.089,.487);
  item(bed,refuse?'refuse':'tipper',0,.11,.008,.241,.132,.026);
  for(const side of [-1,1])for(let i=0;i<5;i++)
    item(bed,'steel',side*.122,.081,.064+i*.085,.014,.073,.016);
  return {unit,bed};
}

function excavator() {
  const root=new T.Group(), turret=new T.Group(), boom=new T.Group(), stick=new T.Group(), bucket=new T.Group();
  for(const side of [-1,1]){
    item(root,'rubber',side*.096,.050,0,.090,.100,.396);
    for(let i=0;i<5;i++)item(root,'steel',side*.142,.052,.124-i*.064,.012,.047,.047,true);
  }
  item(root,'steel',0,.101,0,.196,.073,.241);
  root.add(turret);
  turret.position.y=.138;
  item(turret,'yellow',0,.073,-.014,.258,.151,.266);
  item(turret,'glass',-.053,.175,.053,.092,.114,.116);
  item(turret,'yellow',-.051,.237,.052,.124,.024,.151);
  turret.add(boom);boom.position.set(.063,.095,.078);
  item(boom,'yellow',0,0,.188,.053,.071,.388);
  item(boom,'steel',0,-.040,.174,.027,.024,.225);
  boom.add(stick);stick.position.z=.366;
  item(stick,'yellow',0,0,.134,.042,.052,.286);
  stick.add(bucket);bucket.position.z=.270;
  item(bucket,'steel',0,-.025,.048,.120,.087,.133);
  item(bucket,'steel',0,-.057,.113,.119,.034,.046);
  return {root,turret,boom,stick,bucket};
}

function loader(dozer:boolean) {
  const root=new T.Group(), attachment=new T.Group();
  item(root,'yellow',0,.136,0,.243,.117,.420);
  item(root,'glass',0,.229,-.073,.181,.157,.178);
  item(root,'yellow',0,.315,-.070,.207,.038,.218);
  for(const side of [-1,1]){
    if(dozer)item(root,'rubber',side*.118,.07,0,.071,.135,.426);
    else for(const v of [-.124,.133])item(root,'rubber',side*.120,.074,v,.09,.148,.148,true);
    item(root,'steel',side*.104,.093,.218,.047,.056,.181);
  }
  attachment.position.set(0,.119,.264);root.add(attachment);
  item(attachment,'steel',0,.012,.030,.303,.151,.055);
  item(attachment,'steel',0,-.050,.069,.312,.035,.095);
  return {root,attachment};
}

function generateFlies(center:MapPoint,ground:(x:number,z:number)=>number,count:number){
  const base=ground(...center);
  const positions=new Float32Array(count*3);
  const geometry=new T.BufferGeometry();
  const attribute=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',attribute);
  const material=new T.PointsMaterial({color:'#5b5448',size:1.7,sizeAttenuation:false,transparent:true,opacity:.62,depthWrite:false});
  const points=new T.Points(geometry,material);
  points.frustumCulled=false;
  const update=(time:number)=>{
    for(let i=0;i<count;i++){
      const a=time*(1.65+i*.06)+i*2.396, r=.085+(i%7)*.038;
      positions[i*3]=center[0]+Math.sin(a)*r+.041*Math.sin(a*2.2);
      positions[i*3+1]=base+.20+.19*(.5+.5*Math.sin(a*1.88+i));
      positions[i*3+2]=center[1]+Math.cos(a*.91)*r;
    }
    attribute.needsUpdate=true;
  };
  update(0);
  return {points,update};
}

export type WorkyardActivity=ReturnType<typeof createWorkyardActivity>;
export function createWorkyardActivity(key:Workyard,terrain:TerrainField) {
  if(key==='fci'||key==='icd')return freightShunting(key,terrain);
  const group=new T.Group();group.name='workyard-activity';
  const {work}=workPlans[key],{kind}=workyardKinds[key];
  if(!work)return;
  const [, ,w,d,angle]=work;
  const at=(u:number,v:number)=>workPoint(work,u*w,v*d);
  const local:[number,number][]=[[-.37,.39],[.31,.39],[.37,.27],[.37,.12],[.19,.034],[-.119,.041],[-.37,.13]];
  const curve=new T.CatmullRomCurve3(local.map(([u,v])=>{const [x,z]=at(u,v);return new T.Vector3(x,0,z);}),true,'centripetal');
  curve.arcLengthDivisions=90;
  const binTruck=kind==='transfer'||kind==='landfill';
  const vehicle=truck(binTruck);
  const digger=kind==='dropoff'?undefined:excavator();
  const bulldozer=kind==='landfill'||kind==='rubble'?loader(kind==='landfill'):undefined;
  group.add(vehicle.unit);
  const workSide=at(-.20,-.064);
  if(digger){
    group.add(digger.root);digger.root.position.set(workSide[0],terrain.sampleSurface(...workSide)+.050,workSide[1]);
    digger.root.rotation.y=-angle+1.28;
  }
  const front=at(.15,.26);
  if(bulldozer)group.add(bulldozer.root);
  const flies=binTruck?generateFlies(at(-.35,-.054),terrain.sampleSurface.bind(terrain),kind==='landfill'?12:9):undefined;
  if(flies)group.add(flies.points);
  const position=new T.Vector3(),dir=new T.Vector3();
  const period=curve.getLength()/1.29+5.7;
  let requested=false;
  function detailFleet(){
    requested=true;
    if(!binTruck){
      const chassis=new T.Group(),skip=new T.Group();
      void Promise.all([sitePart(chassis,'Truck',.419,[0,-.009,0]),
        sitePart(skip,'Skip',.419,[0,.046,-.014])]).then(()=>{
        for(const part of vehicle.unit.children)
          if(part!==vehicle.bed&&!(part instanceof T.Mesh&&(part.material===tones.white||part.material===tones.tail)))part.visible=false;
        for(const part of vehicle.bed.children)part.visible=false;
        vehicle.unit.add(chassis);
        vehicle.bed.add(skip);
      }).catch(()=>{ /* keep the basic truck */ });
      if(bulldozer){
        const frame=new T.Group(),scoop=new T.Group();
        void Promise.all([sitePart(frame,'Loader',.405,[0,0,0]),
          sitePart(scoop,'Scoop',.405,[0,0,0])]).then(()=>{
          for(const part of bulldozer.root.children)if(part!==bulldozer.attachment)part.visible=false;
          for(const part of bulldozer.attachment.children)part.visible=false;
          bulldozer.attachment.position.set(0,.118,.223);
          bulldozer.attachment.add(scoop);
          bulldozer.root.add(frame);
        }).catch(()=>{ /* keep the basic loader */ });
      }
    }
  }
  const update=(time:number,moving:boolean,night:boolean,span:number)=>{
    if(!requested&&group.visible&&span<80)detailFleet();
    tones.white.emissiveIntensity=night?1.35:.24;
    tones.tail.emissiveIntensity=night?.95:.25;
    const t=moving?time:0, seconds=((t+work[0]*.17)%period+period)%period;
    const drive=period-5.7;
    const half=drive*.57;
    const easing=(x:number)=>x*x*(3-2*x);
    const p=seconds<half?easing(seconds/half)*.57:
      seconds<half+5.7?.57:.57+easing((seconds-half-5.7)/(drive-half))*.43;
    curve.getPointAt(p,position);
    curve.getTangentAt(p,dir);
    vehicle.unit.position.set(position.x,terrain.sampleSurface(position.x,position.z)+.09,position.z);
    vehicle.unit.rotation.y=Math.atan2(dir.x,dir.z);
    const q=seconds-half;
    vehicle.bed.rotation.x=binTruck||q<0||q>5.7?0:-.42*Math.sin(q/5.7*Math.PI);
    if(digger){
      const swing=t*.66, cycle=(1+Math.sin(swing))*.5;
      digger.turret.rotation.y=.50*Math.sin(swing);
      digger.boom.rotation.x=-.36-.34*cycle;
      digger.stick.rotation.x=-.32+.77*cycle;
      digger.bucket.rotation.x=.42-.61*Math.sin(swing+.4);
    }
    if(bulldozer){
      const [a,b]=at(.16+Math.sin(t*.26)*.082,-.03);
      bulldozer.root.position.set(a,terrain.sampleSurface(a,b)+.065,b);
      bulldozer.root.rotation.y=1.55-angle+.22*Math.sin(t*.22);
      bulldozer.attachment.rotation.x=.12+.18*Math.sin(t*.69);
    }
    if(flies){
      flies.points.visible=!night&&span<43;
      if(flies.points.visible)flies.update(t);
    }
  };
  group.visible=false;
  update(0,false,false,28);
  return {group,at:front,update};
}
