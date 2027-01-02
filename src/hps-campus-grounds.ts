import { addDistrictTree } from './district-tree-art';
import { hpsLandscape, hpsLandscapeClearings, hpsLandscapeWalks, hpsVerandah } from './hps-campus-landscape';
import { pointInPolygon } from './geo.mjs';
import { buildFrontage } from './landmark-boundaries';
import { parkingSpaces } from './landmark-parking';
import { gable, yard, type Yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls } from './hitec-facade';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import { parkedCar } from './saidabad-art';
import type { MapPoint } from './transit-data';
import campus from './hps-campus-survey.json';
import correctedRoads from './hps-campus-roads.json';
import { hpsJaguar } from './hps-jaguar-display';

type Court = [number,number,number,number,number];
type Block = {outline:Ring;height:number;kind:string};
const data=campus as unknown as {
  walls:Ring[];gates:Ring[];buildings:Block[];
  grounds: {
    football:Court; practice:Court; basketball:Court; hardCourt:Court; pool:Court; learnerPool:Court;
    ridingRing:Court; northCricket:Court; cricketEast:Court;
    frontGround:Ring; parking:Ring; prePrimaryCourt:Ring; stableCourt:Ring; theatre:Ring;
  };
  circulation:Ring[];
};
const {grounds}=data;
const perimeter=data.walls.flat();
// Reuse the actual road corrections for the tree exclusion zones.
const drives=[...data.circulation,...(correctedRoads as [string,Ring[]][]).flatMap(([,roads])=>roads)];
const chalk='#e2dcc6', iron='#455651', paving='#b7a990', turf='#687c51';
const sandstone='#c6b99e', coping='#d2c6aa';
const grille={masonry:'#a69e8e',cap:'#c0b8a7',iron,base:.12,rail:.29,pitch:.91,picketSpacing:.075};

function line(art:SiteArt,points:Ring,offset=.109,width=.020,color=chalk) {
  art.path(points,width,offset,color);
}
function closed(art:SiteArt,points:Ring,offset=.109,width=.020,color=chalk) {
  line(art,[...points,points[0]],offset,width,color);
}
function ellipse(s:Yard,u:number,v:number,rx:number,rz:number,n=28,start=0,end=2*Math.PI) {
  return Array.from({length:n+1},(_,i)=>{
    const a=start+(end-start)*i/n;
    return s.at(u+rx*Math.cos(a),v+rz*Math.sin(a));
  });
}

function block(art:SiteArt,{outline,height,kind}:Block) {
  const f=frame(outline), y=art.floor(f.x,f.z);
  const academic=kind==='academic', preschool=kind==='primary', admission=kind==='admissions';
  const pool=kind==='pool', infirmary=kind==='infirmary', annexe=kind==='southAnnexe';
  const masonry=infirmary||annexe;
  const hood=kind==='pavilion'||kind==='sportsShed'||kind==='gardenHouse'||kind==='gatehouse';
  const faces=walls(art,outline);
  const courtyard=preschool?[grounds.prePrimaryCourt]:[];
  const body=masonry?'#bdac91':hood?'#d0c6ae':pool?'#c9c2aa':preschool?'#dcd7be':admission?'#c2ac8f':academic?'#d4c8ae':'#c8c3b2';
  const roof=annexe?'#b5b0a0':infirmary?'#a99177':hood?'#9da69b':pool?'#abb6b3':admission?'#a59c88':'#b9afa0';
  art.prism(outline,y-.20,height+.20,body,roof,courtyard,'architectural');
  roofEdge(art,outline,y+height+.014,preschool?'#d9d0b8':coping,.046);
  for(const hall of courtyard){
    roofEdge(art,hall,y+height+.012,coping,.04);
    art.grade(hall,.045,'#738059');
    const court=frame(hall), s=yard(art,court.x,court.z,-court.angle);
    art.path([s.at(-court.w*.45,0),s.at(court.w*.45,0)],.26,.061,'#b7a889');
    art.tree(...s.at(.27,-.13),.91,'#607a49');
    for(const side of [-1,1])for(const u of [-.68,.68]) {
      const b=s.grade(u,side*.46);
      s.box(u,side*.46,.33,.095,.052,b+.08,'#986d54');
      s.box(u,side*.46,.21,.062,.09,b,'#a99171');
    }
  }
  for(const [idx,face] of [...faces,...courtyard.flatMap(p=>walls(art,p,true))].entries()){
    const count=Math.max(1,Math.round(face.length/.43)),levels=academic||admission||annexe?2:1;
    if(masonry||hood)face.ledge(.01,.99,y+.018,y+.09,.035,'#9e8e73');
    for(let row=0;row<levels;row++){
      const low=y+height*(row+.12)/levels;
      face.ledge(.03,.97,low-.018,low+.018,.045,coping);
      for(let i=0;i<count;i++){
        const center=(i+.5)/count, w=(preschool?.36:.27)/count;
        const entrance=preschool&&idx>=outline.length-1 || admission&&face.length>1.65&&i===Math.floor(count/2)&&row===0;
        const lit=(idx*3+i+2*row)%7===0;
        face.panel(center-w,center+w,low+.034,low+height*.58/levels,lit?'#bd9d72':'#557070',lit?'lamp':'glass',.014);
        face.panel(center-.016/count,center+.016/count,low+.024,low+height*.59/levels,iron,'solid',.027);
        if(entrance)face.ledge(center-.45/count,center+.45/count,low+height*.69/levels,low+height*.78/levels,.11,'#d6cbb2');
      }
    }
  }
  if((hood&&f.w>.92)||infirmary||annexe){
    const front=edgeFacing(faces,kind==='gatehouse'?1:.14,.96);
    const [px,,pz]=front.point(.5,y,.012);
    const turn=Math.atan2(-front.nx,front.nz);
    hpsVerandah(art,[px,pz],turn,Math.min(front.length*.78,1.32),Math.min(.35,height));
  }
  if(admission) {
    // The ridge follows the photographed three wings; each array is inset from the parapet.
    for(const [x,z,w,d,a] of [[-92.34,-431.55,.55,1.40,-.29],[-91.72,-428.24,.67,2.42,-.46],[-89.20,-425.42,1.55,.54,.27]] as Court[]) {
      const solar=yard(art,x,z,a);
      const dy=y+height+.083, nx=Math.max(1,Math.floor(w/.21)),nz=Math.max(1,Math.floor(d/.29));
      for(let iu=0;iu<nx;iu++)for(let iv=0;iv<nz;iv++) {
        solar.box((iu+.5-nx/2)*.21,(iv+.5-nz/2)*.27,.193,.241,.023,dy,'#405764','metal');
      }
    }
  }
}

function goal(art:SiteArt,s:Yard,v:number,w:number,height:number) {
  const depth=Math.sign(v)*.18;
  const y=s.grade(0,v)+.09;
  for(const u of [-w/2,w/2]){
    art.beam(s.point(u,v,y),s.point(u,v,y+height),.026,'#e5e1cb');
    art.beam(s.point(u,v,y+height),s.point(u,v+depth,y+.016),.016,'#9a9c86');
  }
  art.beam(s.point(-w/2,v,y+height),s.point(w/2,v,y+height),.026,'#e5e1cb');
  for(let i=1;i<7;i++){
    const u=(i/7-.5)*w;
    art.beam(s.point(u,v,y+height),s.point(u,v+depth,y+.014),.006,'#a7a58f');
  }
}

function football(art:SiteArt) {
  art.grade(grounds.frontGround,.044,'#b39a74');
  const [x,z,w,d,a]=grounds.football, s=yard(art,x,z,a);
  art.grade(s.rectangle(0,0,w+.58,d+.37),.048,'#ae956b');
  for(const [u,v,rx,rz] of [[-2.4,-2.8,1.40,1.70],[2.5,2.8,1.06,1.92],[1.8,-2.2,.77,2.64]]) {
    art.grade(ellipse(s,u,v,rx,rz,15),.053,'#a8916c');
  }
  closed(art,s.rectangle(0,0,w,d),.082,.029);
  line(art,[s.at(-w/2,0),s.at(w/2,0)],.082,.029);
  line(art,ellipse(s,0,0,.75,.75),.082,.031);
  for(const sign of [-1,1]){
    const v=sign*d/2;
    for(const [bw,run] of [[3.48,1.33],[1.7,.52]]){
      line(art,[s.at(-bw/2,v),s.at(-bw/2,v-sign*run),s.at(bw/2,v-sign*run),s.at(bw/2,v)],.084,.029);
    }
    const halfArc:[number,number]=sign===1 ? [-Math.PI,0] : [0,Math.PI];
    line(art,ellipse(s,0,v-sign*1.20,.73,.61,15,...halfArc),.085,.024);
    goal(art,s,v, .75,.25);
  }
  const [px,pz,pw,pd,pa]=grounds.practice,t=yard(art,px,pz,pa);
  art.grade(t.rectangle(0,0,pw,pd),.061,'#9d946b');
  for(const side of [-1,1]){
    for(let i=0;i<3;i++) {
      const u=side*(.82+1.62*i);
      art.grade(t.rectangle(u,0,1.61,pd-.055),.069,i%2?'#999368':'#a29b73');
    }
    const bench=t.at(side*(pw*.5+.42),.22);
    const y=art.floor(...bench)+.07;
    const stand=yard(art,...bench,pa+side*Math.PI/2);
    for(let i=0;i<3;i++)stand.box(0,-i*.115,1.62,.12,.08+i*.06,y,'#c5b194');
  }
  closed(art,t.rectangle(0,0,pw-.37,pd-.32),.08,.025);
  for(const side of [-1,0,1]){
    line(art,[t.at(side*pw*.24,-pd*.45),t.at(side*pw*.24,pd*.45)],.083);
  }
  line(art,ellipse(t,-pw*.47,0,1.12,1.17,17,-Math.PI/2,Math.PI/2),.084);
  line(art,ellipse(t,pw*.47,0,1.12,1.17,17,Math.PI/2,Math.PI*1.5),.084);
}

function* courtFence(art:SiteArt,s:Yard,w:number,d:number) {
  const bounds=s.rectangle(0,0,w+.24,d+.25);
  const p=(u:number)=>s.at(u,-(d+.25)/2);
  yield* buildFrontage(art,[[p(.26),bounds[1],bounds[2],bounds[3],bounds[0],p(-.26)]],{
    ...grille,base:.066,rail:.24,pitch:.82,picketSpacing:.12,
  });
}

function* basketball(art:SiteArt,[x,z,w,d,a]:Court,synthetic:boolean) {
  const s=yard(art,x,z,a);
  art.grade(s.rectangle(0,0,w,d),.086,synthetic?'#965f51':'#a69d86');
  for(const u of [-w*.246,w*.246]){
    const cw=w*.46, cd=d-.28;
    if(synthetic)art.grade(s.rectangle(u,0,cw,cd),.092,'#587363');
    closed(art,s.rectangle(u,0,cw,cd),.108);
    line(art,[s.at(u-cw/2,0),s.at(u+cw/2,0)]);
    line(art,ellipse(s,u,0,.22,.22,18));
    for(const side of [-1,1]){
      const v=side*(cd/2-.35), y=s.grade(u,v)+.09;
      art.grade(s.rectangle(u,v,.62,.70),.098,synthetic?'#a06454':'#9e6958');
      closed(art,s.rectangle(u,v,.62,.70));
      line(art,ellipse(s,u,side*(cd/2-.11),.77,1.04,16,side>0?Math.PI:0,side>0?2*Math.PI:Math.PI));
      s.box(u,side*(cd/2+.08),.045,.047,.30,y,'#ad923f');
      art.beam(s.point(u,side*(cd/2+.08),y+.28),s.point(u,side*(cd/2-.12),y+.28),.031,'#ad923f');
      s.box(u,side*(cd/2-.12),.15,.022,.088,y+.245,'#e2d6b5');
      s.box(u,side*(cd/2-.16),.066,.069,.013,y+.275,'#a55842');
    }
  }
  for(const u of [-w*.54,w*.54])for(const v of [-d*.44,d*.44]){
    const p=s.at(u,v),y=s.grade(u,v);
    art.cylinder(...p,.027,.65,y,iron,7);
    s.box(u,v,.13,.055,.04,y+.648,'#e8deba','floodlight');
    art.glow(...p,y+.60,2.7,3.4);
  }
  yield* courtFence(art,s,w,d);
}

function badminton(art:SiteArt,{outline}:Block) {
  const f=frame(outline),s=yard(art,f.x,f.z,-f.angle), long=f.w-.12,short=f.d-.11;
  art.grade(outline,.059,'#a67862');
  const count=long>1.7?2:1;
  for(let i=0;i<count;i++){
    const u=(i+.5-count/2)*long/count,w=long/count*.89,d=short*.88;
    closed(art,s.rectangle(u,0,w,d),.074,.014);
    for(const shift of [-w*.30,w*.30])line(art,[s.at(u+shift,-d/2),s.at(u+shift,d/2)],.074,.014);
    const y=s.grade(u,0)+.064;
    for(const v of [-d/2,d/2])s.box(u,v,.024,.024,.15,y,iron);
    art.surface([s.point(u,-d/2,y+.07),s.point(u,d/2,y+.07),s.point(u,d/2,y+.15),s.point(u,-d/2,y+.15)],'#788077');
    art.beam(s.point(u,-d/2,y+.151),s.point(u,d/2,y+.151),.016,chalk);
  }
}

function* tennis(art:SiteArt) {
  const s=yard(art,-72.20,-450.15,.008);
  art.grade(s.rectangle(0,0,3.8,3.11),.074,'#a47360');
  for(const u of [-.91,.91]){
    art.grade(s.rectangle(u,0,1.46,2.67),.082,'#647c62');
    closed(art,s.rectangle(u,0,1.09,2.41),.102);
    closed(art,s.rectangle(u,0,.83,1.30),.102);
    const y=s.grade(u,0)+.083;
    art.surface([s.point(u-.62,0,y+.04),s.point(u+.62,0,y+.04),s.point(u+.62,0,y+.12),s.point(u-.62,0,y+.12)],'#7a8170');
    art.beam(s.point(u-.62,0,y+.121),s.point(u+.62,0,y+.121),.013,chalk);
  }
  yield* courtFence(art,s,3.8,3.11);
}


function pool(art:SiteArt) {
  const [x,z,w,d,a]=grounds.pool, s=yard(art,x,z,a), y=s.grade(0,0);
  const [px,pz,pw,pd,pa]=grounds.learnerPool, shallow=yard(art,px,pz,pa);
  const main=s.rectangle(0,0,w,d), small=shallow.rectangle(0,0,pw,pd);
  const deck=s.rectangle(.43,0,w+1.83,d+1.45);
  art.prism(deck,y-.22,.359,'#a79c87','#cfc3a9',[main,small],'architectural');
  for(const shape of [main,small]){
    art.prism(shape,y-.18,.257,'#4c8592');
    art.water(shape,0,'#489bae',[],y+.111);
    roofEdge(art,shape,y+.143,'#e1d9be',.06);
  }
  for(let i=0;i<8;i++){
    const v=(i-3.5)*d/8;
    s.box(-w/2-.12,v,.13,.147,.105,y+.138,'#ded7c1');
    s.box(-w/2-.125,v,.11,.117,.018,y+.245,'#6f92a3');
    if(i<7)art.beam(s.point(-w/2+.03,v+d/16,y+.126),s.point(w/2-.03,v+d/16,y+.126),.011,i%3===0?'#bda267':'#e3e1c8');
  }
  for(const v of [-d*.33,d*.34]){
    for(const u of [-.041,.041]){
      art.beam(s.point(u,v,y+.09),s.point(u,v,y+.238),.016,'#bac3bf');
      art.beam(s.point(u,v,y+.238),s.point(u,v+Math.sign(v)*.13,y+.257),.016,'#bac3bf');
    }
  }
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const v=side*(d/2+.25+.16*i);
      s.box(-.19,v,w+.13,.17,.09+i*.038,y+.11,'#c0b49e','architectural');
      if(side===-1&&i===3)for(let k=0;k<14;k++)s.box((k-6.5)*.34-.19,v,.29,.11,.024,y+.319,'#788f8e');
    }
    for(const u of [-2.64,0,2.6]){
      const v=side*(d/2+.84), p=s.at(u,v);
      poleLight(art,...p,.59);
      art.glow(...p,s.grade(u,v)+.57,2.9,4.3);
      art.grade(ellipse(s,u,v+side*.10,.35,.19,14),.069,'#948a72',[],'floodlit');
    }
  }
}

const parkingAisles:Ring[]=[
  [[-59.42,-434.59],[-57.75,-435.83],[-52.68,-439.77]],
  [[-58.70,-433.48],[-56.15,-435.39],[-51.55,-438.92]],
  [[-58.02,-432.29],[-55.48,-434.24],[-50.20,-438.21]],
  [[-57.21,-431.24],[-54.58,-433.33],[-48.76,-437.64]],
  [[-56.41,-430.04],[-53.61,-432.28],[-47.64,-436.91]],
];
function parking(art:SiteArt) {
  art.grade(grounds.parking,.072,'#88877c');
  const drives:Ring[]=[
    [[-60.1,-436.31],[-58.95,-434.26],[-57.79,-432.06],[-55.77,-429.08],[-55.15,-428.18]],
    [[-53.89,-440.95],[-52.7,-440.44],[-50.20,-438.21],[-48.76,-437.64],[-46.09,-436.59]],
  ];
  for(const drive of drives)line(art,drive,.095,.54,'#85867d');
  for(const [i,aisle] of parkingAisles.entries()){
    line(art,aisle,.089,.55,'#929185');
    const start=aisle[0],end=aisle[2],angle=Math.atan2(end[1]-start[1],end[0]-start[0]);
    const dx=Math.cos(angle),dz=Math.sin(angle);
    const rowA:MapPoint=[start[0]+dx*.38-dz*.28,start[1]+dz*.38+dx*.28];
    const rowB:MapPoint=[end[0]-dx*.33-dz*.28,end[1]-dz*.33+dx*.28];
    parkingSpaces(art,rowA,rowB,13,-1,.119);
    // Striped bays sit alongside the planted medians with gaps at both ends.
    for(let j=1;j<=8;j++){
      const f=j/9, x=start[0]+(end[0]-start[0])*f-dz*.47,z=start[1]+(end[1]-start[1])*f+dx*.47;
      if(j%4!==2){
        art.grade(oval(x,z,.55,.225,16,-angle),.104,'#747d58');
        addDistrictTree(art,x,z,.43+((j+i)%4)*.104,i%4===0?1:0,i*9+j,'oldCity');
      }else if((j+i*2)%4!==2){
        parkedCar(art,x,z,angle+Math.PI/2,['#d6d5cb','#617c84','#7a5650','#564f53'][(j+i)%4]);
      }
    }
    for(const p of [start,end])poleLight(art,...p,.46);
  }
}

function cricket(art:SiteArt) {
  const [x,z,w,d,a]=grounds.northCricket, s=yard(art,x,z,a);
  const outer=ellipse(s,-.17,-.21,w*.66,d*.72,44);
  art.grade(outer,.059,'#798154');
  // Broken bands give the open turf the variation visible in the aerials.
  for(const [u,v,rx,rz] of [[-3.15,-3.08,1.45,3.35],[-1.38,.04,.78,4.61],[1.20,-2.34,.89,2.74],
    [2.10,1.59,1.34,3.8],[3.72,.91,1.16,4.26],[.23,3.24,.86,2.5]]){
    art.grade(ellipse(s,u,v,rx,rz,22),.064,(u<0?'#7f875a':'#747c50'));
  }
  line(art,ellipse(s,-.17,-.21,w*.607,d*.66,44),.068,.031,'#bea983');
  art.grade(s.rectangle(.28,.06,.59,2.21),.084,'#b99e75');
  for(const v of [-.91,.96])line(art,[s.at(-.12,v),s.at(.67,v)],.098);
  for(const v of [-1.04,1.10])for(const u of [.21,.28,.35])s.box(u,v,.011,.012,.078,s.grade(u,v)+.085,'#e1d4b4');
  const [ex,ez,ew,ed,ea]=grounds.cricketEast,e=yard(art,ex,ez,ea);
  const pitch:Ring=[[-90.44,-466.71],[-87.63,-469.49],[-83.34,-468.92],[-80.33,-466.38],
    [-77.78,-463.85],[-76.44,-459.83],[-77.77,-457.62],[-80.63,-456.34],[-84.26,-459.53],[-87.50,-462.72]];
  art.grade(pitch,.064,'#a38e6a');
  art.grade(ellipse(e,.16,.25,ew*1.06,ed*.57,26),.072,'#8a895d');
  line(art,ellipse(e,.10,.05,ew*.63,ed*.47,31),.093,.025,'#bcb08a');
  art.grade(e.rectangle(0,0,.56,2.25),.084,'#bd9e72');
  for(const v of [-.95,.95])line(art,[e.at(-.33,v),e.at(.33,v)],.098);
}

function* horseGrounds(art:SiteArt) {
  const [x,z,w,d,a]=grounds.ridingRing,s=yard(art,x,z,a), f=frame(grounds.stableCourt);
  const ring=s.rectangle(0,0,w,d);
  art.grade(ring,.063,'#b99a73');
  for(const u of [-w*.28,w*.10])art.grade(ellipse(s,u,0,1.95,1.62,21),.066,'#ae8c65');
  for(const u of [-w*.26,w*.20])line(art,ellipse(s,u,.03,1.48,1.50,28),.069,.035,'#a98662');
  const gap=(u:number)=>s.at(u,d/2);
  yield* buildFrontage(art,[[gap(-.50),ring[3],ring[0],ring[1],ring[2],gap(.54)]],{
    masonry:'#9c8568',cap:'#c2a682',iron:'#bbb091',base:.027,rail:.152,pitch:.56,picketSpacing:.38,
  });
  const q=yard(art,f.x,f.z,-f.angle), y=q.grade(0,0), ww=f.w,dd=f.d;
  art.grade(grounds.stableCourt,.079,'#a29473');
  art.grade(q.rectangle(0,0,ww*.5,dd*.59),.090,turf);
  for(const side of [-1,1]){
    q.box(0,side*dd*.38,ww*.96,dd*.24,.33,y,'#d4c9aa');
    gable(art,q,0,side*dd*.38,ww,dd*.27,y+.33,.12,side>0?'#afb5ab':'#bec2b4','#a4a99e');
    for(let bay=0;bay<6;bay++){
      const u=(bay-2.5)*ww*.144;
      q.box(u,side*dd*.25,.23,.038,.225,y+.049,'#676d60');
      q.box(u,side*dd*.23,.22,.024,.055,y+.092,'#9d8467');
    }
  }
  q.box(-ww*.45,0,ww*.16,dd*.5,.32,y,'#cbc0a6');
  q.box(-ww*.45,0,ww*.19,dd*.52,.052,y+.32,'#aeb8a6');
  const path:Ring=[q.at(ww*.49,0),[-117.52,-471.09],[-116.94,-471.57]];
  line(art,path,.095,.31,paving);
  for(const u of [-.67,.67])poleLight(art,...q.at(ww*.50,u),.46);
}

function theatre(art:SiteArt) {
  const s=yard(art,-110.37,-471.54,.43);
  art.grade(grounds.theatre,.073,'#b4ac98');
  for(let i=0;i<6;i++){
    const r=.9+i*.61;
    const pts=ellipse(s,-1.25,0,r,r*.81,24,-1.02,1.03);
    line(art,pts,.097+i*.004,.11,i%2===0?'#c0b69e':'#a8a18e');
  }
  const y=s.grade(-2.01,.02);
  s.box(-2.01,.02,.77,2.49,.17,y,'#b3a48a');
  s.box(-2.18,.02,.21,2.56,.30,y+.13,'#a5967e');
  for(const v of [-1.23,1.23])poleLight(art,...s.at(-1.70,v),.59);
}

function* boundary(art:SiteArt) {
  const [north,east,display,middle,west]=data.walls;
  yield* buildFrontage(art,[north],{masonry:'#a99f89',cap:coping,iron,base:.27,rail:0,pitch:2.4});
  yield* buildFrontage(art,[east,display.slice(1),middle],{
    masonry:sandstone,cap:coping,iron,base:.28,rail:0,pitch:1.95,
  });
  // A low stone plinth and steel grille expose the Jaguar to the street.
  yield* buildFrontage(art,[display.slice(0,2)],{...grille,base:.087,rail:.31,pitch:.88,picketSpacing:.069});
  yield* buildFrontage(art,[west],{masonry:'#a0967d',cap:'#b6ab91',iron,base:.245,rail:0,pitch:2.35});
  for(const [i,gate] of data.gates.entries()){
    const [a,b]=gate,dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    const g=yard(art,(a[0]+b[0])*.5,(a[1]+b[1])*.5,Math.atan2(dz,dx));
    art.grade(g.rectangle(0,0,length+.24,.70),.058,'#baa883');
    for(const s of [-1,1]){
      const u=s*(length/2-.08);
      // Park the open leaves inside the grounds along either side of the drive.
      const y=g.grade(u,.28);
      for(const h of [.09,.38])g.box(u,.31,.026,.52,.032,y+h,iron);
      for(let j=0;j<8;j++)g.box(u,.08+j*.066,.018,.019,.37,y+.066,iron);
    }
    const height=i===1?.67:.52;
    for(const p of gate){
      const y=art.floor(...p);
      art.box(...p,.23,.26,height,y,'#b2a790',-g.turn,'lime-plaster');
      art.box(...p,.27,.3,.047,y+height,coping,-g.turn);
      const top=y+height+.047;
      art.box(...p,.22,.25,.053,top,sandstone,-g.turn);
      art.cylinder(...p,.062,.083,top+.053,'#f2d297',8,.044,'lamp');
      art.uplight(...p,1.75,2.6);
    }
  }
}


const walks:Ring[]=[
  [[-75.33,-446.01],[-74.55,-447.68],[-74.56,-451.23],[-73.77,-452.4],[-72.20,-452.42],[-72.20,-451.79]],
  [[-67.44,-446.10],[-65.30,-446.08],[-62.62,-445.46],[-60.74,-443.91],[-58.40,-442.15]],
  [[-54.23,-441.17],[-51.51,-442.69],[-49.18,-443.21],[-48.63,-442.88]],
  [[-55.45,-427.99],[-56.14,-427.71],[-57.25,-427.35],[-57.90,-427.12]],
  [[-59.33,-428.15],[-60.38,-429.50],[-61.09,-431.67],[-63.11,-433.25]],
  [[-56.55,-448.44],[-56.22,-448.73],[-54.65,-448.52],[-52.81,-448.03],[-51.28,-447.21]],
  [[-92.92,-433.61],[-93.23,-432.39],[-93.68,-430.83],[-94.02,-428.22]],
  [[-91.76,-424.82],[-92.91,-424.01],[-94.59,-424.22],[-95.19,-425.78]],
  [[-113.90,-470.02],[-115.07,-471.0],[-116.35,-471.95]],
  [[-109.23,-483.52],[-111.15,-484.49],[-114.1,-485.29],[-117.29,-484.43],[-119.98,-481.39],[-121.03,-478.48],[-119.34,-476.49],[-118.32,-475.67]],
  [[-118.32,-475.67],[-117.28,-475.63],[-116.04,-475.02],[-115.07,-475.17]],
  [[-124.56,-474.62],[-124.83,-474.25],[-124.31,-473.66],[-121.92,-471.51],[-120.61,-470.54]],
  [[-112.92,-468.52],[-114.12,-469.14],[-115.29,-469.51],[-117.27,-469.52]],
];
const groves:Ring[]=[
  [[-130.24,-479.6],[-128.3,-486],[-123.0,-490.07],[-115.9,-492.57],[-113.67,-488.42],[-116.33,-482.39],[-120.3,-479.42],[-125.57,-479.13],[-127.27,-474.88]],
  [[-125.90,-472.68],[-122.5,-472.05],[-120.0,-468.4],[-115.9,-467.24],[-112.75,-466.65],[-108.58,-464.58],[-104.70,-461.98],[-108.7,-461.61],[-114.56,-463.89],[-122.17,-468.18]],
  [[-116.68,-476.11],[-113.55,-479.2],[-109.84,-480.75],[-106.77,-483.0],[-103.4,-480.56],[-104.67,-477.5],[-109.4,-477.0],[-111.8,-474.1],[-115.29,-472.98]],
  [[-106.90,-467.11],[-104.56,-470.27],[-103.57,-470.9],[-101.96,-468.73],[-99.5,-469.56],[-98.06,-466.01],[-100.12,-462.35],[-103.88,-462.9]],
  [[-96.94,-484.1],[-94.47,-486.15],[-90.2,-485.45],[-86.88,-482.16],[-85.83,-478.41],[-86.96,-472.43],[-87.9,-472.26],[-88.48,-477.32],[-90.57,-481.17]],
  [[-100.87,-473.98],[-98.50,-479.67],[-97.5,-478.84],[-98.47,-475.01],[-97.67,-471.16],[-96.00,-467.64],[-92.86,-466.87],[-93.08,-465.35],[-97.24,-466.8]],
  [[-88.8,-472.85],[-87.2,-475.40],[-84.76,-471.75],[-80.47,-469.95],[-78.27,-466.79],[-78.93,-466.15],[-82.11,-468.45],[-85.23,-469.10],[-87.9,-468.64]],
  [[-99.83,-458.47],[-96.14,-457.11],[-94.85,-453.35],[-95.95,-448.7],[-98.0,-447.72],[-100.2,-450.1]],
  [[-102.83,-437.54],[-100.13,-446.00],[-97.82,-444.08],[-95.36,-440.79],[-96.78,-434.20],[-99.18,-433.05],[-101.25,-432.02]],
  [[-101.71,-427.92],[-97.73,-432.04],[-94.45,-433.62],[-94.88,-430.20],[-96.79,-427.96],[-95.85,-424.42],[-91.75,-422.07],[-88.09,-423.22],[-86.48,-426.02],[-86.31,-422.42],[-85.32,-418.81],[-86.78,-415.93],[-92.31,-417.40],[-98.03,-421.79]],
  [[-83.14,-415.10],[-81.15,-415.9],[-79.66,-414.19],[-76.65,-415.45],[-72.26,-417.53],[-68.26,-420.64],[-67.25,-419.67],[-73.86,-414.91],[-79.09,-412.51],[-83.9,-409.42]],
  [[-75.80,-435.25],[-73.84,-435.73],[-70.92,-435.17],[-69.88,-432.98],[-68.24,-429.66],[-67.05,-427.25],[-65.57,-425.4],[-66.27,-423.92],[-69.04,-426.56],[-70.25,-428.93],[-72.13,-431.55],[-74.82,-433.38]],
  [[-63.14,-436.26],[-59.33,-438.53],[-57.65,-438.0],[-59.87,-435.74],[-60.52,-432.88],[-58.74,-430.08],[-60.35,-429.58],[-62.85,-430.12],[-64.0,-433.42]],
  [[-69.17,-445.39],[-66.52,-444.90],[-64.89,-443.97],[-61.88,-441.34],[-62.48,-439.80],[-65.33,-440.35],[-68.15,-441.21],[-70.29,-442.53]],
  [[-61.23,-451.56],[-58.49,-452.32],[-54.51,-450.92],[-52.94,-449.30],[-53.55,-448.19],[-55.01,-448.66],[-57.58,-449.47],[-60.33,-450.19]],
  [[-53.46,-447.02],[-51.27,-449.62],[-48.46,-450.09],[-46.45,-449.12],[-48.86,-447.59],[-50.63,-444.57],[-52.20,-443.61]],
  [[-94.02,-434.76],[-91.6,-436.17],[-89.91,-434.36],[-90.03,-432.34],[-88.59,-429.97],[-89.23,-428.54],[-90.42,-430.36],[-93.25,-431.1]],
  [[-50.66,-441.31],[-48.89,-442.96],[-44.19,-442.75],[-42.85,-443.84],[-40.91,-442.31],[-41.31,-439.34],[-45.45,-437.40],[-45.7,-439.7]],
  [[-109.83,-485.96],[-106.72,-486.2],[-101.52,-483.06],[-99.80,-480.9],[-100.66,-475.44],[-102.45,-474.77],[-104.64,-476.1],[-106.43,-480.5]],
  [[-115.59,-471.47],[-113.14,-474.59],[-111.32,-476.74],[-108.84,-475.75],[-109.84,-474.14],[-112.78,-473.14],[-113.85,-471.07]],
  [[-115.95,-465.97],[-112.28,-467.44],[-109.27,-466.98],[-105.90,-464.37],[-104.47,-462.31],[-106.58,-460.96],[-109.17,-462.48],[-113.79,-464.12]],
  [[-99.4,-460.74],[-97.47,-460.27],[-94.76,-459.92],[-92.59,-457.44],[-91.87,-454.95],[-94.38,-454.47],[-96.09,-456.05],[-98.6,-457.12]],
  [[-92.01,-451.45],[-89.08,-453.96],[-86.01,-455.4],[-84.02,-453.79],[-83.61,-451.05],[-85.37,-448.6],[-86.55,-446.40],[-88.08,-449.38]],
  [[-84.55,-446.44],[-82.02,-448.47],[-79.02,-449.37],[-77.93,-447.93],[-78.4,-445.04],[-80.39,-444.86],[-81.39,-444.91],[-83.74,-444.33]],
  [[-77.6,-453.53],[-75.18,-453.38],[-74.21,-452.18],[-75.48,-450.54],[-76.75,-450.46],[-77.54,-451.18]],
  [[-71.26,-454.40],[-68.10,-455.39],[-64.8,-455.09],[-60.98,-453.08],[-60.33,-451.8],[-62.77,-451.88],[-65.61,-451.31],[-67.94,-451.98],[-70.37,-452.04]],
  [[-73.14,-442.78],[-71.26,-444.33],[-69.61,-444.08],[-70.13,-442.51],[-71.45,-441.04],[-72.57,-441.13]],
  [[-66.56,-439.02],[-64.8,-440.02],[-62.74,-438.77],[-61.1,-437.29],[-61.41,-435.96],[-63.04,-436.06],[-65.67,-436.45]],
  [[-56.78,-428.84],[-55.70,-428.81],[-54.66,-428.38],[-49.02,-432.83],[-47.33,-434.12],[-46.63,-435.81],[-46.17,-435.35],[-46.64,-434.35],[-49.01,-432.4],[-53.94,-428.17],[-56.65,-426.13],[-57.11,-426.77]],
  [[-99.59,-433.99],[-97.14,-435.71],[-95.17,-435.87],[-94.47,-434.75],[-96.34,-433.71],[-99.14,-432.47]],
  [[-96.73,-425.35],[-94.78,-424.17],[-92.64,-423.95],[-91.71,-422.97],[-92.29,-421.19],[-94.39,-421.46],[-96.62,-422.32]],

];
// Most planting candidates are several courtyards away from each path.
// Reject them against one padded rectangle per path before testing edges.
function exclusion(path:Ring,margin:number,closed=false) {
  const xs=path.map(p=>p[0]),zs=path.map(p=>p[1]);
  const x0=Math.min(...xs)-margin,x1=Math.max(...xs)+margin;
  const z0=Math.min(...zs)-margin,z1=Math.max(...zs)+margin;
  const edges=closed?[...path,path[0]]:path;
  return (x:number,z:number)=>x>=x0&&x<=x1&&z>=z0&&z<=z1&&
    ((closed&&pointInPolygon(x,z,path))||nearPath(x,z,edges,margin));
}

function nearPath(x:number,z:number,path:Ring,margin:number) {
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],length=dx*dx+dz*dz;
    if(!length)continue;
    const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/length));
    if(Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<margin)return true;
  }
  return false;
}

function* woodland(art:SiteArt,academicOutlines:Ring[]) {
  const blocks=[...academicOutlines,grounds.stableCourt,...hpsLandscapeClearings,...data.buildings.map(b=>b.outline),grounds.frontGround,grounds.parking,grounds.theatre];
  const pads=[grounds.practice,grounds.basketball,grounds.hardCourt,grounds.pool,grounds.ridingRing,grounds.northCricket,grounds.cricketEast].map(([x,z,w,d,a])=>
    yard(art,x,z,a).rectangle(0,0,w+.72,d+.62));
  const clearings=[...blocks,...pads].map(area=>exclusion(area,.39,true));
  const paths=[...drives,...walks,...data.walls,...hpsLandscapeWalks].map(path=>exclusion(path,.51));
  const trunks:MapPoint[]=[];
  let probes=0;
  // Small groups along the approaches are planted separately so a crown
  // cannot obscure either side of a gate or the court entrances.
  const rows:Ring[]=[
    [[-84.27,-417.53],[-84.95,-419.03],[-85.48,-420.74],[-86.03,-422.23]],
    [[-76.54,-438.99],[-75.63,-439.27],[-74.71,-439.62]],
    [[-60.83,-436.92],[-60.39,-436.06],[-59.93,-435.12]],
    [[-64.65,-421.34],[-63.55,-422.11],[-62.55,-422.99],[-61.65,-423.73]],
    [[-65.50,-451.81],[-64.29,-450.74],[-62.90,-449.88],[-61.79,-449.24]],
    [[-131.11,-478.0],[-129.64,-477.40],[-128.67,-475.15],[-126.8,-473.54]],
    [[-114.61,-464.66],[-112.11,-463.48],[-110.26,-462.32],[-108.39,-461.43]],
    [[-100.95,-441.35],[-101.30,-439.7],[-101.59,-437.92],[-101.40,-436.11]],
  ];
  for(const row of rows){
    for(const [i,[x,z]] of row.entries()){
      if(clearings.some(fn=>fn(x,z))||paths.some(fn=>fn(x,z))||!pointInPolygon(x,z,perimeter))continue;
      trunks.push([x,z]);
      art.grade(oval(x,z,.45,.35,10),.05,'#758954');
      art.tree(x,z,.87+(i%3)*.145,i%2?'#47704b':'#608143');
    }
    yield;
  }
  for(const [i,ring] of groves.entries()){
    art.grade(ring,.031+i*.00021,['#637649','#687a4f','#6c7c50','#738052'][i%4]);
    const xx=ring.map(p=>p[0]),zz=ring.map(p=>p[1]);
    for(let x=Math.min(...xx)+.26;x<Math.max(...xx);x+=.65){
      for(let z=Math.min(...zz)+.25;z<Math.max(...zz);z+=.71){
        if(++probes%48===0)yield;
        const seed=Math.sin(x*79.1+z*43.3+i*57.2)*914.3, fraction=seed-Math.floor(seed);
        const a=x+(fraction-.5)*.34,b=z+Math.sin(seed)*.29;
        if(fraction<.20||!pointInPolygon(a,b,ring)||!pointInPolygon(a,b,perimeter))continue;
        if(clearings.some(inside=>inside(a,b)))continue;
        if(trunks.some(([x,z])=>Math.abs(x-a)<.40&&Math.abs(z-b)<.38))continue;
        if(paths.some(inside=>inside(a,b)))continue;
        trunks.push([a,b]);
        const h=.62+fraction*.94, hash=Math.floor(fraction*997);
        if(hash%7<2)addDistrictTree(art,a,b,h,hash%4===2?0:hash%4,hash,'oldCity');
        else art.tree(a,b,h,['#526c43','#58744a','#48663e','#658052'][Math.floor(fraction*4)]);
        if(hash%3===0){
          const x=a+.17,z=b-.20,size=.11+fraction*.13;
          art.rock(x,z,size,size*.76,art.floor(x,z),'#6e7d4c',hash*.23);
        }
      }
    }
    yield;
  }
}

export function* hpsCampusGrounds(art:SiteArt,academicOutlines:Ring[]) {
  // A single draped campus underlay follows the surveyed compound to the
  // gates. Road surfaces, fields and individual groves sit above it.
  art.grade(perimeter,.014,'#91a36d');
  yield;
  for(const building of data.buildings){
    if(building.kind==='badminton')badminton(art,building);
    else block(art,building);
    yield;
  }
  yield* boundary(art);
  football(art);
  yield;
  yield* basketball(art,grounds.basketball,true);
  yield* basketball(art,grounds.hardCourt,false);
  yield* tennis(art);
  pool(art);
  yield;
  parking(art);
  hpsJaguar(art);
  yield;
  cricket(art);
  theatre(art);
  yield* horseGrounds(art);
  // Approach paths run between beds and the entrances, below access roads.
  for(const [i,walk] of walks.entries()){
    line(art,walk,.078,.25,'#9f9075');
    line(art,walk,.086,.19,paving);
    // Set lamps beside the walk, clear of intersections and driveways.
    const [x,z]=walk[1],dx=walk[2][0]-walk[0][0],dz=walk[2][1]-walk[0][1];
    const factor=(i%2?-.23:.23)/Math.hypot(dx,dz),p:MapPoint=[x+dz*factor,z-dx*factor];
    if(!drives.some(path=>nearPath(...p,path,.46))){
      poleLight(art,...p,.51);
      art.grade(oval(...p,.088,.088,10),.083,'#b1a285',[],'floodlit');
    }
    yield;
  }
  yield* hpsLandscape(art);
  yield* woodland(art,academicOutlines);
}

