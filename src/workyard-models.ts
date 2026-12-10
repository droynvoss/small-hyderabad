import { pointInPolygon, seededRandom } from './geo.mjs';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word } from './hitec-facade';
import { gable, yard, type Yard } from './heritage-district-kit';
import { frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { fciAisles, fciGuardhouse, fciLoadingPads, fciStock, fciTruckPositions, fciWalls } from './charlapalli-freight-layout';
import { buildFrontage } from './landmark-boundaries';
import { workyardKinds, type Workyard, type WorkyardKey } from './workyard-places';
import { workPlans, type WorkBuilding } from './workyard-layout';
import type { MapPoint } from './transit-data';

const glazing='#606e70', lit='#e5c28f';
const roofTones=['#879b9c','#aeb0a6','#a8a99b','#a28375','#809694','#908e87','#9caca6'];
const siding=['#b7b197','#aaa69a','#c7bda8','#a9b5aa','#b6ac98','#b39c8d'];
const fciRoofRows=[
  ...Array<string>(5).fill('#879e8a'),...Array<string>(6).fill('#7899a1'),
  ...Array<string>(5).fill('#ada292'),...Array<string>(4).fill('#989f9e'),
];
const containerTones=['#9f6657','#577982','#7b886c','#b29761','#879b97','#a97461'];


function building(art:SiteArt,block:WorkBuilding,i:number,key:Workyard) {
  const center=middle(block.p), y=art.floor(...center)+.032;
  const low=Math.min(y,...block.p.map(p=>art.floor(...p)))-.065;
  const tech=block.kind==='heavy'||key==='icd', fci=key==='fci';
  const roof=fci?fciRoofRows[i]:roofTones[(i+(tech?1:0))%roofTones.length];
  const wall=siding[i%siding.length];
  art.prism(block.p,low,y-low,'#a29b88','#a29b88',block.holes);
  art.prism(block.p,y,block.h,wall,roof,block.holes);
  const plan=frame(block.p),fs=walls(art,block.p),front=edgeFacing(fs,block.f[0]-center[0],block.f[1]-center[1]);
  const rectangular=plan.w>1.55&&plan.d>.80&&block.p.length<=9&&!block.holes?.length;
  if(rectangular&&key!=='icd'&&key!=='jawahar'&&(fci||i%5!==3)){
    const section=yard(art,plan.x,plan.z,-plan.angle);
    gable(art,section,0,0,plan.w*.985,plan.d*.989,y+block.h,.085+Math.min(.29,plan.d*.064),
      roof,fci?roof:['#798c87','#939a90','#978f83'][i%3],0);
  }else if(plan.w>1.4){
    roofEdge(art,block.p,y+block.h-.011,'#bebbaa',.047);
    const top=plan.at(0,0);
    if(pointInPolygon(...top,block.p)&&i%4===0)equipment(art,plan,0,0,Math.min(.65,plan.w*.16),.36,y+block.h,.10);
  }
  if(rectangular&&tech){
    for(const u of [-.30,-.09,.12,.33]){
      const [x,z]=plan.at(u*plan.w,plan.d*.07);
      if(pointInPolygon(x,z,block.p))art.box(x,z,Math.min(.40,plan.w*.072),Math.min(1.2,plan.d*.25),.060,y+block.h+.106,'#a4b9b2',plan.angle,'glass');
    }
  }
  for(const [side,f] of fs.entries()){
    if(f.length<.48)continue;
    const bays=Math.max(1,Math.min(25,Math.round(f.length/(tech?.78:.49))));
    f.ledge(.012,.988,y+.018,y+.135,.025,'#a09b87');
    f.ledge(.025,.975,y+block.h-.071,y+block.h-.037,.036,'#c9c1ad');
    for(let j=0;j<bays;j++){
      const t=(j+.5)/bays, warm=(j*3+i+side*7)%13===3;
      const lower=y+(f===front?.395:.46)*block.h;
      const high=lower+Math.min(.23,block.h*.265);
      f.panel(t-.33/bays,t+.33/bays,lower,high,warm?lit:glazing,warm?'lamp':'glass',.014);
      if(f.length>1.03)f.ledge(t-.46/bays,t-.41/bays,y+.14,y+block.h-.074,.028,
        tech?'#d0c7b4':'#b4b5a8');
    }
  }
  const bays=Math.max(1,Math.min(8,Math.round(front.length/(tech?.71:.56))));
  const hood=Math.min(.48,block.h*.51);
  for(let j=0;j<bays;j++) {
    const t=(j+.5)/bays;
    if(bays>2&&(j+i)%5===2)continue;
    front.ledge(t-.35/bays,t+.35/bays,y+.022,y+hood+.042,.055,'#bfb7a3');
    front.panel(t-.28/bays,t+.28/bays,y+.035,y+hood,'#71817d','metal',.061);
    for(let k=1;k<=4;k++)front.panel(t-.278/bays,t+.278/bays,y+hood*k/5,y+hood*k/5+.008,'#86918a','solid',.065);
    front.ledge(t-.38/bays,t+.38/bays,y+hood+.043,y+hood+.081,.095,roof);
  }
  if(i%6===0&&front.length>1.1){
    const [x,,z]=front.point(.50,y,.28);
    front.panel(.455,.545,y+hood+.101,y+hood+.132,lit,'lamp',.068);
    art.glow(x,z,y+hood+.13,2.25,3.8);
  }
}

type Mound={at:MapPoint;rx:number;rz:number;angle:number;height:number;seed:number;covered?:boolean};
const landfill:Mound[]=[
  {at:[1283.8,-1327.9],rx:30.8,rz:18.4,angle:.30,height:4.35,seed:719,covered:true},
  {at:[1354.6,-1317.6],rx:21.6,rz:19.8,angle:-.45,height:3.12,seed:319,covered:true},
  {at:[1272.2,-1301.5],rx:14.6,rz:10.6,angle:.18,height:1.34,seed:211,covered:true},
];

function mound(art:SiteArt,m:Mound) {
  const [cx,cz]=m.at,random=seededRandom(m.seed);
  const rotation=Math.cos(m.angle),sin=Math.sin(m.angle);
  const count=m.covered?38:18;
  const variation=Array.from({length:count},()=>.85+random()*.25);
  const terraces=m.covered?[[1,.0],[.915,.24],[.818,.24],[.73,.50],[.644,.50],[.54,.77],[.46,.77],[.31,.99]]:
    [[1,0],[.82,.31],[.59,.62],[.27,.88],[.12,1]];
  const rings=terraces.map(([r,h])=>Array.from({length:count},(_,i):Point3=>{
    const angle=i/count*Math.PI*2, q=variation[i]*r;
    const x=cx+(Math.cos(angle)*m.rx*rotation-Math.sin(angle)*m.rz*sin)*q;
    const z=cz+(Math.cos(angle)*m.rx*sin+Math.sin(angle)*m.rz*rotation)*q;
    return [x,art.floor(x,z)-.017+m.height*(h+(h>0?.047*Math.sin(i*1.33+m.seed):0)),z];
  }));
  const mulch=m.covered?['#7e8366','#888670','#69785e','#9a8d72','#7c8168','#858265']:
    ['#ab9685','#a68c76','#b1a08c','#95877f','#b8a795','#8c8176'];
  for(let r=1;r<rings.length;r++){
    const b=rings[r-1],t=rings[r];
    for(let i=0;i<count;i++){
      const j=(i+1)%count;
      const tone=m.covered&&r%2===0?'#9f957b':mulch[(i*5+Math.floor(random()*4)+r)%mulch.length];
      art.surface([b[i],b[j],t[j],t[i]],tone);
    }
  }
  const top=rings.at(-1)!;
  const y=art.floor(cx,cz)+m.height;
  for(let i=0;i<count;i++)art.surface([[cx,y,cz],top[i],top[(i+1)%count]],mulch[(i+m.seed)%mulch.length]);
  if(m.covered){
    for(let i=0;i<Math.floor(count/3);i++){
      const p=rings[2+(i%2)*2][(i*3+2)%count];
      art.rock(p[0],p[2],.17+random()*.23,.13+random()*.12,p[1],i%3?'#7d8667':'#687e60',i*.61);
    }
  }else{
    for(let i=0;i<16;i++){
      const p=rings[1+(i%3)][(i*3+4)%count];
      art.rock(p[0],p[2],.07+random()*.19,.045+random()*.09,p[1],
        mulch[(i+2)%mulch.length],random()*6);
    }
  }
}

function markedPad(art:SiteArt,yard: Yard,width:number,depth:number,color:string,offset=.043) {
  art.grade(yard.rectangle(0,0,width,depth),offset,color);
  const points=yard.rectangle(0,0,width*.95,depth*.94);
  art.path([...points,points[0]],.038,offset+.009,'#a99e88');
}

function shed(art:SiteArt,q:Yard,u:number,v:number,w:number,d:number,kind:'transfer'|'rubble') {
  const y=q.grade(u,v)-.024,h=kind==='transfer'?.62:.53;
  q.box(u,v+d*.45,w,.079,h,y,'#aaa78f');
  for(const side of [-1,1])q.box(u+side*w*.46,v,.094,d,h,y,'#b3b29b');
  for(let i=1;i<Math.max(2,Math.round(w/.95));i++){
    const x=u+(i/Math.max(2,Math.round(w/.95))-.5)*w;
    q.box(x,v-d*.42,.070,.087,h,y,'#8b9187','metal');
    art.glow(...q.at(x,v-d*.36),y+h-.115,2.29,3.75);
    q.box(x,v-d*.40,.11,.07,.035,y+h-.072,lit,'lamp');
  }
  gable(art,q,u,v,w*1.065,d*1.07,y+h,.125,'#7c9290','#6f817e');
  q.box(u,v,w*1.05,d*1.05,.035,y+h-.022,'#a6a38f');
}

function stockContainer(art:SiteArt,q:Yard,u:number,v:number,y:number,long:boolean,i:number,lift=0) {
  const w=.24,d=long?1.17:.59,height=.255;
  q.box(u,v,w,d,height,y+lift,containerTones[i%containerTones.length],'metal');
  q.box(u,v,w+.016,d+.012,.021,y+lift+height-.017,'#a1a59d','metal');
  for(const wall of walls(art,q.rectangle(u,v,w,d))){
    const count=Math.min(12,Math.round(wall.length/.075));
    for(let j=1;j<count;j++){
      const t=j/count;
      wall.panel(t-.007,t+.007,y+lift+.035,y+lift+height-.033,'#545953','metal',.004);
    }
  }
}

function washingPlant(art:SiteArt,q:Yard,u:number,v:number,s:number) {
  const y=q.grade(u,v),a=q.point(u-s*.18,v,y+.17),b=q.point(u+s*.16,v+.11,y+.62);
  q.box(u+s*.12,v,.68,.48,.44,y,'#7f8e82','metal');
  art.beam(a,b,.11,'#717b75',.29);
  for(const n of [0,.35,.68,1]){
    const x=u+(-.18+.34*n)*s,z=v+.11*n,base=q.grade(x,z);
    q.box(x,z,.056,.46,Math.max(.075,y+.17+n*.44-base),base,'#697771','metal');
  }
  q.box(u+s*.12,v+.12,.46,.41,.033,y+.59,'#bcb69c','metal');
  q.box(u+s*.15,v+.40,.22,.43,.31,y-.045,'#a6a58d');
  art.uplight(...q.at(u+s*.12,v+.41),2.1,4.2);
}

function buildWasteYard(art:SiteArt,key:Workyard) {
  const plan=workPlans[key],kind=workyardKinds[key].kind;
  if(!plan.work||!plan.area)return;
  const [x,z,w,d,a]=plan.work,q=yard(art,x,z,a),color=kind==='rubble'?'#a99b86':'#96998b';
  art.grade(plan.area,.035,kind==='landfill'?'#a49d8a':kind==='rubble'?'#aaa089':'#a3a294');
  markedPad(art,q,w,d,color,.042);
  const transfer=kind==='transfer', drop=kind==='dropoff';
  const local=(u:number,v:number)=>q.at(w*u,d*v);
  const storage=local(-.34,-.27);
  if(kind==='landfill'){
    art.grade(oval(...local(-.14,-.25),1.93,1.12,22,a),.057,'#aaa08a');
    washingPlant(art,q,.15*w,-.21*d,w*.63);
    for(const b of landfill)mound(art,b);
    for(const side of [-1,1]){
      const [a,b]=local(.36,side*.33);
      const yy=art.floor(a,b);
      art.cylinder(a,b,.145,2.85,yy,'#9caca6',12,.121);
      art.cylinder(a,b,.18,.17,yy+2.6,'#a38870',12);
      art.box(a,b,.075,.08,.076,yy+2.83,'#e5bba2',0,'accent-lamp');
    }
  }else if(transfer){
    const wShed=Math.min(w*.65,5.60),dShed=Math.max(.90,Math.min(d*.29,2.55));
    shed(art,q,.03*w,-.30*d,wShed,dShed,'transfer');
    for(let i=0;i<3;i++){
      const u=w*(-.24+i*.215),v=-.17*d;
      const [a,b]=q.at(u,v),y=art.floor(a,b)+.051;
      q.box(u,v,.34,.73,.22,y,i%2?'#8b8d70':'#8a7665','metal');
      q.box(u,v,.35,.712,.040,y+.196,'#b18f61','metal');
      q.box(u,v,.018,.698,.026,y+.210,'#c3aaa0');
    }
    const random=seededRandom(x*1009+z*13);
    for(let i=0;i<21;i++){
      const u=-.37*w+(random()-.5)*.69,v=-.05*d+(random()-.5)*.63;
      const [a,b]=q.at(u,v);
      art.rock(a,b,.036+random()*.055,.028+random()*.064,art.floor(a,b)+.046,
        ['#827464','#a6967e','#7b8271','#85756e'][i%4],i);
    }
  }else{
    const stock:Mound[]=[
      {at:storage,rx:Math.min(w*.14,1.67),rz:Math.min(d*.14,1.31),angle:a,height:drop?.20:.69,seed:211},
      {at:local(.21,-.29),rx:Math.min(w*.11,1.35),rz:Math.min(d*.105,1.18),angle:a-.15,height:drop?.16:.49,seed:811},
    ];
    for(const b of stock)mound(art,b);
    if(!drop){
      const s=Math.max(2,Math.min(w*.60,5.9));
      washingPlant(art,q,0,-d*.28,s);
      if(plan.blocks.length===0)shed(art,q,.23*w,d*.30,Math.min(.34*w,3.8),Math.min(.20*d,1.60),'rubble');
    }
  }
  for(const p of [local(-.43,-.34),local(.43,.34)])poleLight(art,...p,transfer?.67:.81);
  if(!drop){
    const p=local(.23,.37);
    art.path([local(.38,.41),p,local(-.31,.41)],.40,.055,'#b4a992');
    q.box(.37*w,.31*d,.49,.33,.28,q.grade(.37*w,.31*d)+.060,'#aeaa91');
  }
}

function distToLines(x:number,z:number,lines:Ring[]) {
  let best=Infinity;
  for(const p of lines)for(let i=1;i<p.length;i++){
    const [a,b]=p[i-1],[u,v]=p[i],dx=u-a,dz=v-b;
    const len=dx*dx+dz*dz;
    if(len<.0001)continue;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/len));
    best=Math.min(best,Math.hypot(x-a-t*dx,z-b-t*dz));
  }
  return best;
}

function freight(art:SiteArt) {
  const {work,rails=[],blocks}=workPlans.icd;
  if(!work)return;
  const [x,z,w,d,a]=work;
  const q=yard(art,x,z,a);
  const color='#a49f8d';
  markedPad(art,q,w,d,color,.034);
  for(const [i,rail] of rails.entries()){
    art.path(rail,.15,.041,'#8d8775');
    for(let j=1;j<rail.length;j++){
      const [a,b]=rail[j-1],[x,z]=rail[j],dx=x-a,dz=z-b,length=Math.hypot(dx,dz);
      if(length<.3)continue;
      const heading=Math.atan2(dz,dx);
      const sleepers=Math.min(140,Math.ceil(length/.3));
      for(let n=0;n<sleepers;n++){
        const t=(n+.5)/sleepers,u=a+dx*t,v=b+dz*t;
        const y=art.floor(u,v)+.045;
        art.box(u,v,.039,.177,.014,y,i%2?'#776e62':'#857a68',-heading);
      }
      for(const side of [-1,1]){
        const offsetX=side*(-dz/length)*.060,offsetZ=side*(dx/length)*.060;
        art.path([[a+offsetX,b+offsetZ],[x+offsetX,z+offsetZ]],.019,.076,'#7b817c');
      }
    }
  }
  for(let u=-w*.44;u<w*.43;u+=.36){
    for(const v of [-d*.35,.0,d*.35]){
      const [x,z]=q.at(u,v);
      if(distToLines(x,z,rails)<.43||blocks.some(o=>pointInPolygon(x,z,o.p)))continue;
      const i=Math.floor((u+w)*7.1+(v+d)*8.5);
      if(i%7===1||i%13===3)continue;
      const yy=art.floor(x,z)+.053;
      stockContainer(art,q,u,v,yy,i%3!==1,i);
      if(i%5<=1)stockContainer(art,q,u,v,yy,i%3!==1,i+3,.253);
    }
  }
  for(const u of [-w*.40,-w*.18,w*.19,w*.41]){
    const [a,b]=q.at(u,d*.49),y=art.floor(a,b);
    poleLight(art,a,b,1.06);
    q.box(u,d*.47,.19,.17,.09,y+.024,'#b2a592');
  }
}

function grainSacks(q:Yard,u:number,v:number,y:number,layers:number) {
  for(let layer=0;layer<layers;layer++){
    for(let i=0;i<3;i++){
      q.box(u+(i-1)*.079,v+(i%2)*.027,.073,.103,.046,y+layer*.043,
        (layer+i)%2?'#cbbb8c':'#b8a67d');
    }
  }
}

function fciWagon(q:Yard,y:number,i:number) {
  const color=i%4===1?'#718894':'#9b6555';
  q.box(0,0,1.43,.26,.24,y+.095,color);
  q.box(0,0,1.46,.279,.036,y+.324,'#a09987');
  q.box(0,0,1.51,.245,.049,y+.053,'#4a4c46');
  for(const u of [-.49,.50])q.box(u,0,.23,.245,.073,y+.015,'#454946');
  for(const side of [-1,1]){
    const v=side*.133;
    q.box(0,v,.35,.026,.177,y+.111,i%3===1&&side===-1?'#433d33':color);
    for(const u of [-.65,-.48,-.31,-.19,.19,.31,.48,.65])
      q.box(u,v,.015,.018,.223,y+.096,'#a18b75');
    q.box(.49,v,.091,.020,.018,y+.159,'#d5cbb5');
  }
}

function fciLorry(q:Yard,y:number,i:number) {
  const paint=['#a87048','#697b76','#b78f56','#b76854'][i%4];
  q.box(0,0,.247,.73,.075,y+.044,'#4e514b');
  q.box(0,.248,.254,.207,.188,y+.112,paint);
  q.box(0,.359,.216,.016,.067,y+.205,'#5f8290','glass');
  q.box(0,-.105,.238,.437,.069,y+.109,paint);
  for(const u of [-.119,.119]){
    q.box(u,-.105,.027,.458,.124,y+.124,paint);
    for(const v of [-.247,-.112,.255])q.box(u,v,.030,.099,.086,y,'#434844');
  }
  q.box(0,-.332,.232,.031,.127,y+.115,paint);
  grainSacks(q,0,-.12,y+.177,2);
}

function* fciDepot(art:SiteArt){
  yield* buildFrontage(art,fciWalls,{
    masonry:'#a5a191',cap:'#b9b4a3',iron:'#656a60',base:.23,rail:0,pitch:1.75,
  });
  for(const aisle of fciAisles)art.path(aisle,.64,.041,'#aeaa9a');
  for(const pad of fciLoadingPads)art.grade(pad,.054,'#bdb4a2');
  const [gx,gz]=middle(fciGuardhouse),base=art.floor(gx,gz);
  art.prism(fciGuardhouse,base-.018,.31,'#bcb69f','#929a8e');
  const gateFace=edgeFacing(walls(art,fciGuardhouse),-.89,.46);
  gateFace.panel(.16,.72,base+.08,base+.19,'#607f86','glass',.014);
  gateFace.panel(.09,.91,base+.225,base+.285,'#40656a','solid',.018);
  word(gateFace,'FCI',.50,base+.24,.011,'#e3d9bf');
  poleLight(art,gx+.47,gz-.29,.73);
  for(const [i,[x,z,heading]] of fciStock.entries()){
    const q=yard(art,x,z,heading),y=art.floor(x,z)+.058;
    fciWagon(q,y,i);
    if(i%3===1){
      const [sx,sz]=q.at(.12,-.38),grade=art.floor(sx,sz)+.03;
      q.box(.12,-.38,.28,.27,.059,grade,'#867963');
      grainSacks(q,.12,-.38,grade+.058,2);
      q.box(-.19,-.36,.21,.131,.037,grade,'#7e7360');
      q.box(-.23,-.41,.041,.026,.111,grade+.037,'#7e7360');
    }
    if(i%4===3)yield;
  }
  for(const [i,[x,z,heading]] of fciTruckPositions.entries()){
    const q=yard(art,x,z,heading);
    fciLorry(q,art.floor(x,z)+.048,i);
    const [px,pz]=q.at(.66,-.05);
    const ground=art.floor(px,pz)+.028;
    grainSacks(q,.66,-.05,ground,3);
    grainSacks(q,.69,.13,ground,2);
    poleLight(art,...q.at(.8,.95),.91);
  }
}


function* buildWorkyard(art:SiteArt,key:Workyard) {
  const plan=workPlans[key];
  const {kind}=workyardKinds[key];
  for(const [i,block] of plan.blocks.entries()){
    building(art,block,i,key);
    if(i%4===3)yield;
  }
  if(key==='fci')yield* fciDepot(art);
  else if(kind==='freight')freight(art);
  else if(plan.work&&plan.area)buildWasteYard(art,key);
}

export const workyardBuilders=Object.fromEntries(
  (Object.keys(workPlans) as Workyard[]).map(key=>[`workyard:${key}`,(art:SiteArt)=>buildWorkyard(art,key)]),
) as Record<WorkyardKey,(art:SiteArt)=>Generator>;

