import { pointInPolygon } from './geo.mjs';
import { edgeFacing, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { gable, yard, type Yard } from './heritage-district-kit';
import { exterior, frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { NizampetKey } from './nizampet-places';
import plansJson from './nizampet-building-plans.json';
import groundsJson from './nizampet-grounds.json';

type Building={p:Ring;h:number;holes?:Ring[]};
type House=Building&{f:MapPoint};
type CourtKind='tennis'|'basketball';
const plans=plansJson as unknown as Record<string,Building[]>;
const grounds=groundsJson as unknown as {sports:{kind:CourtKind;p:Ring}[];parks:Ring[];paths:Ring[];pool:Ring;fittings:MapPoint[];hillScrub:Planting[];campusScrub:Planting[]};
type Planting=[x:number,z:number,variation:number];

const offWhite='#e0d8c4', shadedWhite='#cfc9b8', sandstone='#b9aa91', paving='#b9b09b';
const glazing='#647a7d', warm='#e2c69b';
const grass='#7f9269', grassShade='#6f8865', lineWhite='#e0dcca';

function founded(art:SiteArt,block:Building,wall:string,roof:string,bottom='#a69a83') {
  const basePoints=exterior(block.p).map(p=>art.floor(...p));
  const y=art.floor(...middle(block.p))+.07;
  const low=Math.min(y,...basePoints)-.055;
  art.prism(block.p,low,y-low,bottom,bottom,block.holes);
  art.prism(block.p,y,block.h,wall,roof,block.holes);
  return y;
}

function faceBox(art:SiteArt,face:Wall,t:number,y:number,w:number,d:number,h:number,tone:string) {
  const [x,,z]=face.point(t,y,d*.5);
  art.box(x,z,w,d,h,y,tone,Math.atan2(face.nx,face.nz));
}

function branded(face:Wall,label:string,y:number,start:number,end:number,color:string,letters='#efe7d6',depth=.044) {
  const size=Math.min(.043,face.length*(end-start)/(label.length*4.9));
  face.ledge(start,end,y-size*3.14,y+size*3.14,depth,color);
  word(face,label,(start+end)*.5,y,size,letters,false,depth+.007,'lamp');
}

function* tower(art:SiteArt,block:Building,index:number) {
  const center=middle(block.p);
  const y=founded(art,block,index%4===1?'#d0c7b2':'#ded8c7','#bbb8ab');
  const fronts=walls(art,block.p);
  const accent=edgeFacing(fronts,index%2===0?.8:-.55,index%2===0?.65:-.72);
  const rows=Math.round(block.h/.34);
  const base=.27, row=(block.h-base-.13)/rows;
  roofEdge(art,block.p,y+block.h+.028,'#e2ddcc',.075);
  for(const [side,face] of fronts.entries()){
    if(face.length<.31)continue;
    const wide=face.length>=1.05, bays=Math.max(1,Math.min(8,Math.round(face.length/.44)));
    const bay=face.length/bays;
    const rail=(index+side)%3===1;
    face.ledge(0,1,y+.065,y+.279,.038,'#bdb6a3');
    if(wide&&face===accent){
      face.ledge(.045,.104,y+.26,y+block.h+.016,.053,
        ['#698995','#aaa294','#9a9e95'][index%3]);
      face.ledge(.90,.961,y+.22,y+block.h+.013,.065,'#c2b8a3');
    }
    for(let level=0;level<rows;level++){
      const h=y+base+row*level;
      if(wide)face.ledge(.026,.976,h-.020,h+.012,.050,'#e4ddc9');
      for(let j=0;j<bays;j++){
        const t=(j+.5)/bays, half=.30/bays;
        const lit=(j*13+level+side*5+index*7)%19===3;
        face.panel(t-half,t+half,h+.051,h+row*.83,lit?warm:glazing,lit?'lamp':'glass',.016);
        if(rail&&wide&&j%2===0&&bay>.24){
          face.ledge(t-half*1.16,t+half*1.16,h+.026,h+.056,.080,'#c4beaa');
          face.panel(t-half,t+half,h+.059,h+.109,'#7a8885','metal',.085);
          face.panel(t-half,t+half,h+.103,h+.116,'#d2c9b5','solid',.090);
        }
      }
    }
    yield;
  }
  accent.ledge(.27,.76,y+.001,y+.258,.063,'#d3cbb5');
  accent.panel(.36,.68,y+.016,y+.208,'#71847c','glass',.073);
  faceBox(art,accent,.5,y+.248,Math.min(1.14,accent.length*.42),.25,.052,offWhite);
  const [x,,z]=accent.point(.52,y,.30);
  art.glow(x,z,y+.22,2.95,5.1);
  const f=frame(block.p);
  for(const u of [-.37,.37]) {
    const roof=f.at(f.w*u*.64,0);
    if(!pointInPolygon(...roof,block.p))continue;
    art.box(...roof,.45,.32,.18,y+block.h,'#cbc8b7',f.angle);
    art.box(...roof,.34,.24,.057,y+block.h+.18,'#959b96',f.angle);
  }
  const forecourt:Ring=[accent.point(.30,0,.05),accent.point(.74,0,.05),accent.point(.74,0,.34),accent.point(.30,0,.34)]
    .map(([x,,z])=>[x,z]);
  art.grade(forecourt,.039,paving);
  if(index%3===1)art.uplight(x,z,3.0,5.1);
}

const villaWalls=['#c7b498','#c9c4b2','#d5c5aa','#d3c9b3','#c0ab90','#d8cdb6'];
const villaBands=['#a78e70','#a8a299','#b19979','#b89e7b','#99876f','#bda27c'];

function villa(art:SiteArt,v:House,index:number) {
  const tone=villaWalls[index%villaWalls.length], accent=villaBands[index%villaBands.length];
  const center=middle(v.p),tall=v.h>.44;
  const y=founded(art,v,tone,index%4===2?'#b5b2a5':'#c3b9a5');
  const faces=walls(art,v.p), facing=edgeFacing(faces,v.f[0]-center[0],v.f[1]-center[1]);
  for(const [side,face] of faces.entries()){
    if(face.length<.37)continue;
    const n=face.length>.87?2:1;
    for(let i=0;i<n;i++){
      const t=(i+.50)/n,span=Math.min(.175/n,.11/face.length);
      face.panel(t-span,t+span,y+.13,y+.26,'#62716f','glass',.016);
      if(tall){
        const lit=(index+side*4+i)%11===4;
        face.ledge(t-span*1.37,t+span*1.37,y+v.h*.55,y+v.h*.87,.019,shadedWhite);
        face.panel(t-span,t+span,y+v.h*.596,y+v.h*.829,lit?warm:glazing,lit?'lamp':'glass',.024);
      }
    }
    face.ledge(.025,.975,y+v.h-.037,y+v.h+.017,.023,shadedWhite);
  }
  if(!tall||facing.length<.48)return;
  facing.panel(.46,.90,y+v.h*.52,y+v.h*.91,accent,'solid',.014);
  facing.panel(.57,.74,y+v.h*.601,y+v.h*.824,'#647775','glass',.029);
  facing.ledge(.10,.89,y+v.h*.459,y+v.h*.509,.055,offWhite);
  facing.panel(.11,.47,y+.04,y+.285,'#747165','solid',.020);
  facing.ledge(.25,.30,y+.045,y+.288,.038,shadedWhite);
  facing.panel(.16,.21,y+.218,y+.244,'#d4bd93','lamp',.027);
  if(index%3!==0)facing.panel(.055,.44,y+v.h*.532,y+v.h*.616,'#8c9084','metal',.054);
  if(index%7===3){
    const f=frame(v.p), roof=f.at(.09,0);
    if(f.w>.67&&f.d>.61&&pointInPolygon(...roof,v.p))
      art.box(...roof,.26,.19,.041,y+v.h+.02,'#677a7f',f.angle,'metal');
  }
}

function* villaSector(art:SiteArt,blocks:House[]) {
  for(const [i,v] of blocks.entries()){
    villa(art,v,i);
    if(i%5===4)yield;
  }
}

function court(art:SiteArt,plan:Ring,kind:CourtKind,tone:string) {
  const f=frame(plan);
  const w=Math.min(f.w,f.d),d=Math.max(f.w,f.d);
  const turn=-f.angle+(f.w>f.d?Math.PI/2:0), s=yard(art,f.x,f.z,turn);
  art.grade(plan,.052,kind==='tennis'?'#a97b6f':'#6f997b');
  art.grade(s.rectangle(0,0,w*.84,d*.86),.056,tone);
  const trace=(p:MapPoint[])=>art.path(p.map(([u,v])=>s.at(u,v)),.018,.064,lineWhite);
  const line=(a:MapPoint,b:MapPoint)=>trace([a,b]);
  const edges=s.rectangle(0,0,w*.75,d*.82);
  art.path([...edges,edges[0]],.017,.063,lineWhite);
  line([-w*.38,0],[w*.38,0]);
  if(kind==='tennis'){
    for(const u of [-w*.28,w*.28])line([u,-d*.405],[u,d*.405]);
    for(const v of [-d*.19,d*.19])line([-w*.28,v],[w*.28,v]);
    line([0,-d*.19],[0,d*.19]);
    for(const u of [-w*.41,w*.41]){
      const [x,z]=s.at(u,0), y=s.grade(u,0);
      art.cylinder(x,z,.019,.134,y,'#76807a',6);
    }
    art.beam(s.point(-w*.41,0,s.grade(-w*.41,0)+.124),s.point(w*.41,0,s.grade(w*.41,0)+.124),.015,'#b7b7a1');
  }else{
    const circle=oval(f.x,f.z,w*.112,w*.112,20);
    art.path([...circle,circle[0]],.017,.065,lineWhite);
    for(const side of [-1,1]){
      const v=side*d*.37, [x,z]=s.at(0,v), y=s.grade(0,v);
      art.grade(s.rectangle(0,side*d*.319,w*.28,d*.177),.059,'#a58270');
      const arc:MapPoint[]=Array.from({length:17},(_,i)=>[
        Math.cos(i*Math.PI/16)*w*.37, v-side*Math.sin(i*Math.PI/16)*d*.29,
      ]);
      trace(arc);
      art.cylinder(x,z,.017,.31,y,'#758080',8);
      s.box(0,v,.24,.030,.096,y+.27,'#dddbcc');
      const hoop=oval(...s.at(0,v-side*.061),.045,.045,12);
      for(let i=0;i<hoop.length;i++){
        const [a,b]=[hoop[i],hoop[(i+1)%hoop.length]];
        art.beam([a[0],y+.276,a[1]],[b[0],y+.276,b[1]],.009,'#b67650');
      }
    }
  }
  const fence=s.rectangle(0,0,w*.956,d*.957);
  for(const [i,a] of fence.entries()){
    const b=fence[(i+1)%fence.length],steps=Math.max(1,Math.floor(Math.hypot(b[0]-a[0],b[1]-a[1])/.48));
    for(let n=0;n<steps;n++){
      const p:MapPoint=[a[0]+(b[0]-a[0])*n/steps,a[1]+(b[1]-a[1])*n/steps];
      art.cylinder(...p,.010,.235,art.floor(...p)+.03,'#5d7569',5);
    }
    art.beam([a[0],art.floor(...a)+.245,a[1]],[b[0],art.floor(...b)+.245,b[1]],.014,'#5d7569');
  }
}

function* clubhouse(art:SiteArt,club:Building) {
  const y=founded(art,club,'#d1c8b2','#bbb59f');
  const fs=walls(art,club.p);
  for(const [side,face] of fs.entries()){
    if(face.length<.46)continue;
    face.ledge(.012,.988,y+.90,y+1.12,.064,'#d9ceba');
    const n=Math.max(1,Math.round(face.length/.43));
    for(let i=0;i<n;i++){
      const t=(i+.5)/n, lit=(side+i)%6===1;
      face.panel(t-.37/n,t+.37/n,y+.256,y+.835,lit?warm:'#688488',lit?'lamp':'glass',.017);
      face.ledge(t-.43/n,t-.37/n,y+.204,y+1.00,.051,'#d6cbb7');
    }
    if(side%5===4)yield;
  }
  roofEdge(art,club.p,y+1.195,offWhite,.080);
  const main=edgeFacing(fs,.9,.45);
  branded(main,'DOWNTOWN CLUB',y+.991,.07,.93,'#717c76');
  const [x,,z]=main.point(.48,y,.43);
  art.uplight(x,z,4.6,8.0);
  const pool=grounds.pool, [px,pz]=middle(pool);
  const rim=pool.map(([x,z]):MapPoint=>[px+(x-px)*1.09,pz+(z-pz)*1.09]);
  art.grade(rim,.070,'#b8a996');
  art.grade(pool,.085,'#69aab1');
  art.path(pool,.075,.10,'#ddd6bf');
  const [bx,bz]:MapPoint=[px-.49,pz+.39];
  art.grade(oval(bx,bz,.46,.35,19),.096,'#8ec1bf');
  const f=frame(pool);
  const deck=yard(art,f.x,f.z,-f.angle);
  for(const [i,u] of [-1.10,-.65,.10,.57].entries()){
    const [a,b]=deck.at(u,f.d*.56+.25);
    const floor=art.floor(a,b);
    deck.box(u,f.d*.56+.25,.24,.104,.043,floor+.024,i%2?'#aabbb6':'#d2c9af');
    if(i%2===1)art.uplight(a,b,2.4,4.0);
  }
}

function scrub(art:SiteArt,points:Planting[]) {
  for(const [x,z,t] of points){
    if(t>.32){
      art.tree(x,z,.38+t*.57,t>.72?'#6e805e':'#81906e');
    }else{
      const y=art.floor(x,z);
      art.rock(x,z,.18+t*.47,.13+t*.20,y-.019,t>.16?'#a69a82':'#938c78',x+z);
    }
  }
}

function* hillCounty(art:SiteArt) {
  const rows=plans.hill, towers=rows.slice(0,11),[club,northBuilding,gateAnnex]=rows.slice(11);
  for(const [i,block] of towers.entries()){
    yield* tower(art,block,i);
  }
  yield* clubhouse(art,club);
  founded(art,northBuilding,'#c8c6b3','#abb3a6');
  founded(art,gateAnnex,'#c9bda4','#a99d87');
  for(const {kind,p} of grounds.sports){
    court(art,p,kind,kind==='basketball'?'#87938e':'#789181');
    yield;
  }
  const hillLawn=oval(-948.8,-1354.35,4.08,3.47,32,.27);
  art.grade(hillLawn,.037,grass);
  art.path([...hillLawn,hillLawn[0]],.23,.051,paving);
  for(const [i,p] of [...grounds.parks,hillLawn].entries()){
    if(i<grounds.parks.length)art.grade(p,.034,i%2?grass:'#879672');
    const c=middle(p);
    for(const [j,[x,z]] of exterior(p).entries()) {
      if(j%2===1)continue;
      const a=x*.66+c[0]*.34,b=z*.66+c[1]*.34;
      if(!pointInPolygon(a,b,p))continue;
      art.tree(a,b,.59+(j%4)*.12,j%3?grassShade:'#738968',(i+j)%6===0);
    }
    yield;
  }
  scrub(art,grounds.hillScrub);
  for(const path of grounds.paths)art.path(path,.115,.046,paving);
  for(const [i,[x,z]] of grounds.fittings.entries()){
    const y=art.floor(x,z), h=.57+i%3*.044;
    art.cylinder(x,z,.020,h,y,'#757e78',7,.014);
    art.box(x,z,.066,.079,.033,y+h,'#e2d7af',i*.41,'lamp');
    if(i%3===0)art.glow(x,z,y+h,2.6,4.25);
    if(i%13===12)yield;
  }
  for(const p of [[-945.58,-1395.06],[-959.96,-1353.04],[-918.26,-1397.98]] as MapPoint[])poleLight(art,...p,.63);
  const [x,z]=[-945.95,-1396.26], entry=yard(art,x,z,.44), low=art.floor(x,z)+.026;
  entry.box(0,0,1.73,.25,.18,low+.44,'#b8b39d');
  for(const u of [-.78,.78])entry.box(u,0,.145,.26,.47,low,'#a49d86');
  branded(walls(art,entry.rectangle(0,0,1.73,.25))[2],'HILL COUNTY',low+.53,.06,.94,'#647872');
}

function* schoolWing(art:SiteArt,block:Building,main:boolean) {
  const y=founded(art,block,'#e2ddd0','#cecabd','#aaa28e');
  const faces=walls(art,block.p);
  const front=edgeFacing(faces,main?.31:-.43,main?-.95:.88);
  const stories=main?4:5, usable=block.h-.135, width=usable/stories;
  roofEdge(art,block.p,y+block.h+.025,'#e5dfd0',.067);
  for(const [side,face] of faces.entries()){
    if(face.length<.25)continue;
    const n=Math.max(1,Math.round(face.length/.32));
    face.ledge(.015,.985,y+.027,y+.115,.043,'#c7c4b5');
    for(let level=0;level<stories;level++){
      const low=y+.087+level*width;
      if(face.length>.60){
        face.panel(.045,.955,low+.043,low+width*.69,'#8e998e','solid',.014);
        face.ledge(.012,.988,low+width*.69,low+width*.76,.046,'#eee6d4');
      }
      for(let j=0;j<n;j++){
        const t=(j+.50)/n, lit=(j*3+level+side*2)%13===4;
        face.panel(t-.387/n,t+.387/n,low+.065,low+width*.658,
          lit?warm:j%5===2?'#8b9992':glazing,lit?'lamp':'glass',.021);
        face.panel(t-.024/n,t+.024/n,low+.064,low+width*.662,'#d7d3c1','solid',.026);
      }
    }
    if(side%4===3)yield;
  }
  const [x,,z]=front.point(.52,y,.21);
  front.ledge(.24,.82,y+.092,y+.371,.066,'#a6aaa0');
  front.panel(.30,.74,y+.11,y+.34,'#657c78','glass',.071);
  faceBox(art,front,.53,y+.367,Math.min(front.length*.55,1.35),.48,.074,offWhite);
  if(main)branded(front,'GANGES VALLEY SCHOOL',y+.470,.13,.93,'#6a8493','#eee3cf',.050);
  art.glow(x,z,y+.325,2.7,5.1);
  const s=yard(art,x,z,-Math.atan2(front.nx,front.nz));
  for(let j=0;j<3;j++){
    const off=.18+j*.116, ground=s.grade(0,off)-.03;
    const riser=Math.max(.04,y+.128-j*.047-ground);
    s.box(0,off,Math.min(1.53,front.length*.61)+j*.065,.131,riser,ground,'#b9b19f');
  }
  const f=frame(block.p);
  for(const u of [-.31,.28]){
    const p=f.at(u*f.w,.01);
    if(pointInPolygon(...p,block.p)){
      art.box(...p,.78,.57,.205,y+block.h,'#dad5c6',f.angle);
      art.box(...p,.80,.60,.033,y+block.h+.20,'#e5decb',f.angle);
    }
  }
}

function indoorCourts(art:SiteArt,hall:Building) {
  const y=founded(art,hall,'#c4c7b4','#abb8a5');
  const f=frame(hall.p), s=yard(art,f.x,f.z,-f.angle);
  gable(art,s,0,0,f.w*.93,f.d*.94,y+hall.h,.187,'#9fae9e','#8b9f8f');
  for(const face of walls(art,hall.p)){
    if(face.length<.64)continue;
    face.ledge(.025,.975,y+hall.h-.115,y+hall.h-.056,.054,offWhite);
    const n=Math.max(2,Math.floor(face.length/.48));
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      face.ledge(t-.013,t+.013,y+.07,y+hall.h-.068,.037,'#aeb6a7');
      face.panel(t-.35/n,t+.35/n,y+.485,y+.665,i%4===1?warm:'#899e96',i%4===1?'lamp':'glass',.022);
    }
  }
  const entrance=edgeFacing(walls(art,hall.p),-.2,.8);
  branded(entrance,'SPORTS HALL',y+.274,.13,.87,'#5d7886',offWhite);
  const [a,,b]=entrance.point(.51,y,.46);
  art.glow(a,b,y+.25,2.3,4.3);
}

function track(art:SiteArt,s:Yard) {
  const laneShape=(r:number)=>Array.from({length:40},(_,i)=>{
    const a=i*Math.PI/20, side=Math.sin(a)<0?-1:1;
    return s.at(Math.cos(a)*r,Math.sin(a)*r+side*2.10);
  });
  art.grade(laneShape(2.51),.038,'#a57a61');
  for(let i=0;i<4;i++)art.grade(laneShape(2.38-i*.203),.041+i*.003,i%2?'#b07e66':'#b58269');
  art.grade(laneShape(1.60),.056,'#82916e');
  for(const rad of [2.39,2.19,1.99,1.79]){
    const ring=laneShape(rad);
    art.path([...ring,ring[0]],.021,.061,'#dac6aa');
  }
  art.grade(s.rectangle(0,0,.45,2),.066,'#aa977a');
  for(const v of [-2.55,2.55]){
    const [x,z]=s.at(0,v), y=art.floor(x,z)+.048;
    for(const u of [-.44,.44])s.box(u,v,.018,.021,.246,y,'#e2ddc8');
    s.box(0,v,.9,.021,.024,y+.226,'#e2ddc8');
    art.path([s.at(-1.27,v),s.at(1.27,v)],.025,.062,'#d4d4b9');
  }
}

function schoolBus(art:SiteArt,x:number,z:number,turn:number) {
  const s=yard(art,x,z,turn), y=art.floor(x,z)+.031;
  s.box(0,0,.205,.82,.237,y+.035,'#cfab4d');
  s.box(0,-.035,.188,.677,.040,y+.261,'#d7bb66');
  for(const face of walls(art,s.rectangle(0,0,.206,.821))){
    const n=face.length>.52?6:2;
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      face.panel(t-.31/n,t+.31/n,y+.166,y+.239,'#5e7071','glass',.012);
    }
  }
  for(const u of [-.105,.105])for(const v of [-.267,.253])s.box(u,v,.033,.128,.091,y,'#514f45');
}

function* gangesValley(art:SiteArt) {
  const [north,south,hall,...sheds]=plans.school;
  yield* schoolWing(art,south,true);
  yield* schoolWing(art,north,false);
  indoorCourts(art,hall);
  for(const [i,block] of sheds.entries()){
    founded(art,block,i%2?'#c6baa0':'#c8c9b6',i%2?'#a5aaa0':'#a5b1a4');
  }
  yield;

  const fields=yard(art,-1059.04,-1293.48,.407);
  track(art,fields);
  const courts=yard(art,-1065.05,-1296.54,.407);
  court(art,courts.rectangle(0,-1.32,1.65,2.57),'basketball','#6689a1');
  court(art,courts.rectangle(0,1.29,1.68,2.55),'tennis','#729280');
  const junior=yard(art,-1072.82,-1281.95,.385);
  court(art,junior.rectangle(0,0,1.90,2.51),'basketball','#658795');
  for(const [u,v] of [[-2.3,-3.8],[2.45,-3.4],[-2.28,3.46],[2.32,3.45]])poleLight(art,...fields.at(u,v),.94);
  for(const [u,v] of [[-.92,-2.40],[.96,2.51]])poleLight(art,...courts.at(u,v),.72);
  yield;
  scrub(art,grounds.campusScrub);
  const gardens:Ring[]=[
    [[-1071.9,-1281.4],[-1070.0,-1282.53],[-1068.8,-1281.8],[-1069.15,-1279.65],[-1070.2,-1278.76]],
    [[-1068.55,-1281.32],[-1067.19,-1281.38],[-1065.22,-1280.49],[-1065.87,-1278.35],[-1067.54,-1278.43]],
    [[-1070.65,-1286.85],[-1068.87,-1286.8],[-1067.63,-1285.86],[-1068.30,-1284.55],[-1070.35,-1285.49]],
  ];
  for(const [i,garden] of gardens.entries()){
    art.grade(garden,.033,i===2?'#84936c':grass);
    const c=middle(garden);
    for(const [j,p] of garden.entries()){
      if(j%2===1)continue;
      art.tree(p[0]*.65+c[0]*.35,p[1]*.65+c[1]*.35,.57+j*.055,'#738961',j===0);
    }
  }
  art.path([[-1071.9,-1282.34],[-1071.06,-1281.85],[-1070.18,-1281.6],[-1069.14,-1282.03]],.24,.045,paving);
  art.path([[-1068.82,-1282.04],[-1068.71,-1280.95],[-1068.35,-1280.21],[-1067.75,-1279.73]],.33,.044,'#c7bda6');
  art.path([[-1068.43,-1286.46],[-1067.9,-1285.62],[-1066.46,-1285.19]],.19,.041,paving);
  const assembly=yard(art,-1065.95,-1292.48,-1.16);
  const base=assembly.grade(0,0)+.04;
  for(let j=0;j<4;j++)assembly.box(0,.10+j*.13,1.19,.147,.19-j*.043,base,'#bcb9ab');
  assembly.box(0,-.02,1.26,.091,.27,base+.18,'#52749a');
  const face=walls(art,assembly.rectangle(0,-.02,1.26,.091))[2];
  branded(face,'SPIRIT OF GANGES',base+.315,.05,.95,'#4e719f','#e5bd5e',.012);
  for(const u of [-.51,.51])poleLight(art,...assembly.at(u,.7),.57);
  for(const [x,z] of [[-1071.8,-1282.45],[-1066.9,-1280.0],[-1071.74,-1285.34],[-1064.7,-1285.02]] as MapPoint[])
    poleLight(art,x,z,.60);
  for(const [i,[x,z]] of ([[-1075.90,-1288.56],[-1075.53,-1288.36],[-1075.16,-1288.15],
    [-1074.79,-1287.93],[-1073.01,-1287.78],[-1072.70,-1287.67]] as MapPoint[]).entries())
    schoolBus(art,x,z,1.08-(i%3)*.025);
}

export const nizampetBuilders:Record<NizampetKey,(art:SiteArt)=>Generator>={
  'nizampet:hill':hillCounty,
  'nizampet:school':gangesValley,
  ...Object.fromEntries(Object.entries(plans).filter(([key])=>key.startsWith('villas-'))
    .map(([key,buildings])=>[`nizampet:${key}`,(art:SiteArt)=>villaSector(art,buildings as House[])])),
};
