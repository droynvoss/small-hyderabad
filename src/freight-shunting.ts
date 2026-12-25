import { applyIllustratedMaterial } from './illustrated-material.ts';
import * as T from 'three';
import type { MapPoint } from './transit-data';
import type { TerrainField } from './terrain';
import { railHeadLift } from './rail-electrification';
import { fciStock } from './charlapalli-freight-layout';

type Box=(x:number,z:number,length:number,width:number,height:number,base:number,color:string)=>void;

export function fciWagon(box:Box,y:number,i:number,unloading=false) {
  const color=i%4===1?'#718894':'#9b6555';
  box(0,0,1.43,.26,.24,y+.095,color);
  box(0,0,1.46,.279,.036,y+.324,'#a09987');
  box(0,0,1.51,.245,.049,y+.053,'#4a4c46');
  for(const u of [-.49,.50])box(u,0,.23,.245,.073,y+.015,'#454946');
  for(const side of [-1,1]){
    const v=side*.133;
    box(0,v,.35,.026,.177,y+.111,unloading&&side===-1?'#433d33':color);
    for(const u of [-.65,-.48,-.31,-.19,.19,.31,.48,.65])
      box(u,v,.015,.018,.223,y+.096,'#a18b75');
    box(.49,v,.091,.020,.018,y+.159,'#d5cbb5');
  }
}

function containerFlat(box:Box,i:number){
  box(0,0,1.37,.25,.045,.049,'#455761');
  for(const x of [-.47,.47])box(x,0,.22,.237,.073,.014,'#393f40');
  const cargo=['#467584','#963f28','#526b57','#b46c41','#567999'];
  const split=i%2===0;
  for(const x of split?[-.31,.31]:[0]){
    const length=split?.602:1.215;
    box(x,0,length,.244,.258,.094,cargo[(i+Number(x>0))%cargo.length]);
    for(const side of [-1,1]){
      for(let j=1;j<(split?6:12);j++)box(x-length*.5+j*.1,side*.123,.017,.007,.235,.106,'#66635c');
      box(x-.19,side*.124,.145,.008,.042,.26,'#efe3c3');
    }
  }
}

function shunter(box:Box){
  box(0,0,1.63,.297,.063,.081,'#51493e');
  for(const x of [-.50,.50])box(x,0,.39,.26,.099,.014,'#3b3f40');
  box(0,0,1.53,.212,.191,.144,'#315d76');
  box(0,0,1.54,.218,.047,.215,'#e6c585');
  box(.35,0,.343,.284,.26,.144,'#38668a');
  box(.35,0,.35,.291,.085,.308,'#253a42');
  box(.35,0,.384,.31,.028,.4,'#d2c5ac');
  box(.045,0,.077,.065,.069,.334,'#444443');
  for(const side of [-1,1]){
    for(let i=0;i<7;i++)box(-.677+i*.078,side*.107,.035,.01,.059,.27,'#384342');
    box(-.304,side*.14,.874,.012,.012,.227,'#e3cd92');
    for(const x of [-.73,-.304,.12])box(x,side*.14,.012,.012,.09,.143,'#e3cd92');
    box(side*.792,0,.047,.30,.076,.091,'#aa4f3b');
  }
}

// Straight portions of mapped freight sidings in region.rail. Stop well
// short of the points at Sanathnagar and of the wagons unloading at FCI.
// These are local yard movements, independent of the passenger timetable.
export function freightShunting(key:'fci'|'icd',terrain:TerrainField){
  const grain=key==='fci';
  const [x,z]=grain?[1366.89,-502.53]:[-474.06,-620.33];
  const [endX,endZ]=grain?fciStock[0]:[-423.17,-633.83];
  const length=Math.hypot(endX-x,endZ-z),cos=(endX-x)/length,sin=(endZ-z)/length;
  const at:MapPoint=[(x+endX)*.5,(z+endZ)*.5];
  const group=new T.Group();
  group.name='workyard-activity';
  group.userData.railFreight=true;
  const poses:T.Matrix4[]=[],parts:{car:number;matrix:T.Matrix4;color:string}[]=[];
  const wagons=5,spacing=grain?1.53:1.4;
  for(let car=0;car<=wagons;car++){
    poses.push(new T.Matrix4());
    const box:Box=(x,z,l,w,h,y,color)=>{
      parts.push({car,matrix:new T.Matrix4().makeScale(l,h,w).setPosition(x,y+h*.5,z),color});
    };
    if(car===0)shunter(box);
    else if(grain)fciWagon(box,0,car-1);
    else containerFlat(box,car);
  }

  // One batch for the entire rake and one for reversible marker lamps.
  const geometry=new T.BoxGeometry(1,1,1);
  const body=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({roughness:.83}),parts.length);
  applyIllustratedMaterial(body.material,.58,'model');
  const markers=new T.InstancedMesh(geometry,new T.MeshBasicMaterial(),4);
  body.instanceMatrix.setUsage(T.DynamicDrawUsage);
  markers.instanceMatrix.setUsage(T.DynamicDrawUsage);
  body.frustumCulled=markers.frustumCulled=false;
  group.add(body,markers);
  const tone=new T.Color(),transform=new T.Matrix4();
  parts.forEach(({color},i)=>body.setColorAt(i,tone.set(color)));
  const start=4+wagons*spacing,end=length-3.5,travel=(end-start)*1.5/.38,leg=travel+8;
  const sample=(s:number)=>terrain.sampleSurface(x+cos*s,z+sin*s)+railHeadLift;
  const markerOffsets=Array.from({length:4},(_,i)=>new T.Matrix4().makeScale(.019,.031,.034)
    .setPosition(i<2?.82:grain?-.759:-.69,.128,i%2?.085:-.085));
  let elapsed=travel*.28,previous=-1,signal=-1,lastHead=-1;
  const update=(time:number,moving:boolean,night:boolean)=>{
    if(previous>=0&&moving)elapsed+=Math.min(.5,Math.max(0,time-previous));
    previous=time;
    const reverse=elapsed%(leg*2)>=leg;
    const phase=Math.min(1,(elapsed%leg)/travel);
    const t=phase*phase*(3-2*phase);
    const head=start+(end-start)*(reverse?1-t:t);
    const state=Number(reverse)+2*Number(night);
    if(signal!==state){
      signal=state;
      for(let i=0;i<4;i++)markers.setColorAt(i,tone.set((i<2)!==reverse?'#fff2bb':'#ee5131').multiplyScalar(night?2:.68));
      markers.instanceColor!.needsUpdate=true;
    }
    if(head===lastHead)return;
    lastHead=head;
    for(let car=0;car<=wagons;car++){
      const s=head-car*spacing-(car ? .135 : 0);
      const rear=sample(s-.49),front=sample(s+.49),slope=Math.atan2(front-rear,.98);
      const c=Math.cos(slope),b=Math.sin(slope);
      poses[car].set(cos*c,-cos*b,-sin,x+cos*s, b,c,0,(front+rear)*.5, sin*c,-sin*b,cos,z+sin*s, 0,0,0,1);
    }
    for(let i=0;i<parts.length;i++){
      const {car,matrix}=parts[i];
      body.setMatrixAt(i,transform.multiplyMatrices(poses[car],matrix));
    }
    for(let i=0;i<4;i++)markers.setMatrixAt(i,transform.multiplyMatrices(poses[i<2?0:wagons],markerOffsets[i]));
    body.instanceMatrix.needsUpdate=markers.instanceMatrix.needsUpdate=true;
  };
  update(0,false,false);
  group.visible=false;
  return {group,at,update};
}
