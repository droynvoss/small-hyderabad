import { branded, court, faceBox, founded, tower, villa } from './residential-buildings';
import { township, type TownshipPlan } from './township';
import hillGrounds from './hill-county-grounds.json';
import { schoolSign } from './school-signs';
import { pointInPolygon } from './geo.mjs';
import { edgeFacing, poleLight, roofEdge, walls } from './hitec-facade';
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

const offWhite='#e0d8c4', paving='#b9b09b';
const glazing='#647a7d', warm='#e2c69b';
const grass='#7f9269', grassShade='#6f8865';

function* villaSector(art:SiteArt,blocks:House[]) {
  for(const [i,v] of blocks.entries()){
    villa(art,v,i);
    if(i%5===4)yield;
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
  art.path([...pool,pool[0]],.075,.10,'#ddd6bf');
  const [bx,bz]:MapPoint=[px-.49,pz+.39];
  art.grade(oval(bx,bz,.46,.35,19),.096,'#8ec1bf');
  // Open-sided shade along the west edge of the pool deck.
  const shade=yard(art,-945.58,-1387.6,.20);
  const top=shade.grade(0,0)+.39;
  for(const u of [-.23,.23])for(const v of [-.88,0,.88]){
    const base=shade.grade(u,v);
    shade.box(u,v,.038,.038,top-base,base,'#856447');
  }
  for(const u of [-.23,.23])shade.box(u,0,.052,1.87,.04,top,'#846040');
  for(let i=-8;i<=8;i++)shade.box(0,i*.113,.58,.076,.031,top+.04,'#ad8760');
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

// The two pairs of lift gates are on the villa drives, set back from the
// divided Hill County Road. Locations follow OSM nodes 11052304210–213.
function gatehouse(art:SiteArt,x:number,z:number,turn:number){
  const q=yard(art,x,z,turn),y=q.grade(0,0)+.054;
  q.box(0,0,.64,.35,.041,y-.041,'#cec0ab');
  q.box(0,0,.49,.271,.11,y,'#d5c8af');
  q.box(0,0,.48,.267,.129,y+.11,'#46636b','glass');
  for(const a of [-1,1])for(const b of [-1,0,1])
    q.box(b*.236,a*.132,.018,.016,.137,y+.108,'#e2dbcc');
  q.box(0,0,.575,.35,.021,y+.239,'#f1e7cf');
  q.box(0,0,.58,.365,.033,y+.26,'#484f50');
  q.box(0,0,.474,.288,.027,y+.293,'#636965');
  art.glow(x,z,y+.19,1.5,3.5);
}

function checkpoint(art:SiteArt,x:number,z:number,turn:number,side:number){
  const q=yard(art,x,z,turn);
  const v=side*.37,y=q.grade(0,v)+.048;
  q.box(0,v,.081,.069,.12,y,'#bd3d31');
  q.box(0,v,.09,.071,.022,y+.12,'#f2eddb');
  // Raised arms leave both lanes unobstructed.
  const tip=(i:number)=>q.point(0,v-side*i*.029,y+.14+i*.053);
  for(let i=0;i<9;i++)art.beam(tip(i),tip(i+1),.021,i%2?'#eeeada':'#bd352e');
  for(let j=-5;j<=5;j++){
    const u=.103*j;
    q.box(u,v,.104,.048,.041,q.grade(u,v)+.043,j%2?'#4c5152':'#eee7cd');
  }
}

function hillApproach(art:SiteArt){
  // The small roof visible on the traffic island is narrower than the
  // guard cabins at the two internal entrances.
  const median=yard(art,-966.885,-1334.31,-.32),y=median.grade(0,0);
  median.box(0,0,.182,.60,.19,y+.03,'#e1d2b4');
  median.box(0,0,.184,.59,.09,y+.22,'#4d6569','glass');
  median.box(0,0,.22,.66,.032,y+.31,'#d6c6a8');
  for(const s of [-1,1])art.lamp(...median.at(0,.336*s),y+.26);
  // Masonry name panel at the corner, parallel to the approach.
  const corner=yard(art,-964.82,-1332.94,1.244);
  const low=corner.grade(0,0)+.032;
  corner.box(0,0,1.91,.132,.34,low,'#93856f');
  corner.box(0,0,1.972,.161,.034,low+.34,'#ecdfc2');
  const face=edgeFacing(walls(art,corner.rectangle(0,0,1.91,.132)),-1,.34);
  branded(face,'HILL COUNTY',low+.18,.04,.96,'#3e5647');
  art.uplight(...corner.at(0,.18),1.35,3.3);

  gatehouse(art,-945.44,-1396.4,.38);
  checkpoint(art,-944.96,-1397.34,.077,1);
  checkpoint(art,-945.91,-1395.455,.624,-1);
  gatehouse(art,-959.22,-1351.88,.29);
  checkpoint(art,-958.93,-1352.822,.107,1);
  checkpoint(art,-959.52,-1350.906,.538,-1);
  for(const q of [yard(art,-945.44,-1396.4,.38),yard(art,-959.22,-1351.88,.29)]){
    for(const s of [-1,1]){
      const u=s*.57;
      q.box(u,0,.37,.182,.092,q.grade(u,0)+.049,'#598243');
    }
    art.tree(...q.at(.81,0),.735,'#4a764b',true);
  }
}

function* hillCounty(art:SiteArt) {
  yield* township(art,hillGrounds as unknown as TownshipPlan);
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
  for(const [i,p] of grounds.parks.entries()){
    art.grade(p,.034,i%2?grass:'#879672');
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
  hillApproach(art);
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
  if(main)schoolSign(front,'GANGES VALLEY SCHOOL',y+.47,.055,1.6,.31);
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
    art.parkBus(x,art.floor(x,z)+.031,z,Math.PI/2+1.08-(i%3)*.025,'school',.73);
}

export const nizampetBuilders:Record<NizampetKey,(art:SiteArt)=>Generator>={
  'nizampet:hill':hillCounty,
  'nizampet:school':gangesValley,
  ...Object.fromEntries(Object.entries(plans).filter(([key])=>key.startsWith('villas-'))
    .map(([key,buildings])=>[`nizampet:${key}`,(art:SiteArt)=>villaSector(art,buildings as House[])])),
};
