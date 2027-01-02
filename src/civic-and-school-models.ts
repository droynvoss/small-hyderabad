import { schoolSign } from './school-signs';
import { shaheenForecourt } from './hps-campus-landscape';
import { hpsCampusGrounds } from './hps-campus-grounds';
import type { MapPoint } from './transit-data';
import { ameenpurShallows } from './hill-and-lake-details';
import { sandalwoodGeometry } from './kbr-canopy';
import { exterior, frame, oval, type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { doorOn, flutedColumn, gable, wideSteps, yard, type Yard } from './heritage-district-kit';
import { pointInPolygon } from './geo.mjs';
import { precinctBoundary } from './precinct-parcels';
import index from './civic-and-school-index.json';
import { erragaddaHealth } from './erragadda-health';
import { timsCampus } from './tims-campus';
import shapes from './civic-and-school-survey.json';

type Key=keyof typeof index;
type Part={p:Ring;h:number};
type Survey={parts:Part[];street?:MapPoint;paths?:Ring[];shore?:Ring};
const survey=shapes as unknown as Record<Key,Survey>;
const ivory='#e1dbcb',trim='#eee6d6',shadow='#aea18e',buildGrey='#959387';
const glass='#566b6b',warmGlass='#d8ad70',brick='#aa655c';

function schoolBlock(art:SiteArt,part:Part,wall:string,band:string,floors=2,accent=glass) {
  const f=frame(part.p),y=art.floor(f.x,f.z);
  art.prism(part.p,y-.38,part.h+.38,wall,band);
  const faces=walls(art,part.p);
  for(const [side,face] of faces.entries()){
    if(face.length<.31)continue;
    const bays=Math.max(1,Math.round(face.length/.51));
    for(let level=0;level<floors;level++){
      const step=part.h/floors,low=y+level*step;
      face.ledge(0,1,low+step*.16,low+step*.21,.052,band);
      for(let i=0;i<bays;i++){
        const left=(i+.17)/bays,right=(i+.85)/bays,mid=(left+right)/2;
        const lit=(side*3+i+level*2)%9===0;
        face.panel(left,right,low+step*.34,low+step*.84,'#877e73','solid',.017);
        face.panel(left+.05/bays,right-.05/bays,low+step*.4,low+step*.78,lit?warmGlass:accent,lit?'lamp':'glass',.023);
        face.panel(mid-.018/bays,mid+.018/bays,low+step*.36,low+step*.8,band,'solid',.035);
      }
    }
  }
  roofEdge(art,part.p,y+part.h+.04,band,.082);
  return {f,y,faces,top:y+part.h};
}

function court(art:SiteArt,q:Yard,u:number,v:number,w:number,d:number,color:string) {
  art.grade(q.rectangle(u,v,w+.24,d+.24),.019,'#b4a180');
  art.grade(q.rectangle(u,v,w,d),.027,color);
  for(const s of [-1,1]){
    art.path([q.at(u+s*w*.46,v-d*.45),q.at(u+s*w*.46,v+d*.45)],.021,.033,'#ebe1c9');
    art.path([q.at(u-w*.46,v+s*d*.45),q.at(u+w*.46,v+s*d*.45)],.021,.033,'#ebe1c9');
  }
  art.path([q.at(u-w*.46,v),q.at(u+w*.46,v)],.023,.033,'#ebe1c9');
  const y=q.grade(u,v);
  q.box(u-w*.45,v,.027,.027,.147,y,'#6c7366');
  q.box(u+w*.45,v,.027,.027,.147,y,'#6c7366');
  art.beam(q.point(u-w*.46,v,y+.135),q.point(u+w*.46,v,y+.135),.019,'#929082');
}
function bench(q:Yard,u:number,v:number) {
  const y=q.grade(u,v);
  for(const d of [-.13,.13])q.box(u+d,v,.035,.075,.053,y,'#666960');
  q.box(u,v,.37,.112,.029,y+.052,'#9b7456');
  q.box(u,v-.052,.37,.024,.071,y+.091,'#b18e6b');
}
function gardenGrove(art:SiteArt,x:number,z:number,rx:number,rz:number,count:number,seed:number) {
  const colors=['#718959','#819466','#637e52','#8c995d'];
  for(let i=0;i<count;i++){
    const angle=i*2.399+seed,r=Math.sqrt((i+.5)/count);
    art.tree(x+Math.cos(angle)*rx*r,z+Math.sin(angle)*rz*r,.63+((i*17)%11)*.063,colors[i%4]);
  }
}
function postFence(art:SiteArt,q:Yard,length:number,v:number,breakWidth:number) {
  const posts=Math.ceil(length/.44);
  for(let i=0;i<=posts;i++){
    const u=-length/2+i*length/posts;
    if(Math.abs(u)<breakWidth/2)continue;
    const x=q.at(u,v),a=q.grade(u,v);
    q.box(u,v,.035,.05,.35,a,'#59675c');
    const b=u+length/posts;
    if(i<posts&&Math.abs(b)>=breakWidth/2){
      const y=q.grade(b,v);
      art.beam([x[0],a+.24,x[1]],q.point(b,v,y+.24),.034,'#586d62');
      art.beam([x[0],a+.086,x[1]],q.point(b,v,y+.086),.023,'#697568');
    }
  }
}

function openArcade(art:SiteArt,q:Yard,u:number,v:number,w:number,y:number,height:number,
  bays:number,color:string,pointed=true,depth=.22) {
  const bay=w/bays,half=bay*.37;
  const pier=bay-2*half;
  for(let i=0;i<=bays;i++){
    const a=u-w/2+i*bay;
    q.box(a,v,pier,depth,height*.91,y,color);
    q.box(a,v,pier*1.18,depth*1.20,.065,y,color);
  }
  q.box(u,v,w+pier,depth,height*.12,y+height*.88,color);
  for(let b=0;b<bays;b++){
    const a=u-w/2+(b+.5)*bay;
    for(let i=0;i<10;i++){
      const x=-1+2*i/10,next=-1+2*(i+1)/10;
      const spring=(t:number)=>height*(.52+.34*(pointed?1-Math.abs(t)**1.25:Math.sqrt(1-t*t)));
      const lo=spring(x),hi=spring(next);
      for(const side of [-1,1])art.surface([
        q.point(a+x*half,v+side*depth/2,y+lo),q.point(a+next*half,v+side*depth/2,y+hi),
        q.point(a+next*half,v+side*depth/2,y+height*.9),q.point(a+x*half,v+side*depth/2,y+height*.9)],color);
      art.surface([q.point(a+x*half,v-depth/2,y+lo),q.point(a+next*half,v-depth/2,y+hi),
        q.point(a+next*half,v+depth/2,y+hi),q.point(a+x*half,v+depth/2,y+lo)],'#b1a18c');
    }
  }
}
function arcadeSides(art:SiteArt,q:Yard,w:number,d:number,y:number,h:number,count:number,color:string) {
  for(const sign of [-1,1]){
    openArcade(art,q,0,sign*d/2,w,y,h,count,color);
    openArcade(art,yard(art,...q.at(sign*w/2,0),q.turn+Math.PI/2),0,0,d,y,h,count,color);
  }
}
function stoneFinial(art:SiteArt,x:number,z:number,y:number,h:number,color:string) {
  art.profile(x,z,y,[[h*.18,0],[h*.2,h*.17],[h*.105,h*.30],[h*.13,h*.45],
    [h*.07,h*.57],[h*.021,h*.82],[0,h]],color,10);
}
function cupola(art:SiteArt,x:number,z:number,y:number,r:number,h:number,color:string) {
  art.cylinder(x,z,r*.93,.075,y,color,10);
  art.cylinder(x,z,r*.73,h*.37,y+.06,shadow,10);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    art.cylinder(x+Math.sin(a)*r*.67,z+Math.cos(a)*r*.67,r*.093,h*.37,y+.06,color,6);
  }
  art.dome(x,z,r,h*.64,y+.06+h*.37,color);
  stoneFinial(art,x,z,y+.06+h,h*.36,color);
}
function crenels(q:Yard,w:number,v:number,y:number,color:string,step=.24) {
  const n=Math.max(2,Math.round(w/step));
  for(let i=0;i<n;i++)q.box(w*(i+.5-n/2)/n,v,step*.52,.11,.084,y,color);
}

function* hps(art:SiteArt) {
  const [main,entry,dorm,...school]=survey.hps.parts;
  const m=frame(main.p),q=yard(art,m.x,m.z,-.50),y=q.grade(0,0)+.13;
  const e=frame(entry.p),front=yard(art,e.x,e.z,-.50);
  art.prism(main.p,y-.51,main.h+.24,ivory,'#b0a28f');
  const wing=walls(art,main.p);
  for(const face of wing){
    if(face.length<.60)continue;
    face.ledge(0,1,y+1.55,y+1.63,.11,trim);
    for(let i=0,n=Math.round(face.length/.46);i<n;i++){
      doorOn(art,face,(i+.5)/n,y+.26,.24,.55,trim,glass,'pointed',i%6===0);
      doorOn(art,face,(i+.5)/n,y+1.04,.23,.41,trim,glass,'pointed',i%8===2);
    }
  }
  const fy=front.grade(0,0)+.19;
  art.prism(entry.p,fy-.30,.34,'#bdad96','#c9bfae');
  front.box(0,.10,5.15,2.54,1.69,fy,ivory);
  front.box(0,.10,5.26,2.68,.13,fy+1.67,trim);
  const entrance=walls(art,front.rectangle(0,.10,5.15,2.54))[2];
  entrance.ledge(0,1,fy+1.617,fy+1.67,.13,'#e5d9be');
  for(let i=0;i<25;i++){
    const t=(i+.5)/25;
    entrance.ledge(t-.0055,t+.0055,fy+1.541,fy+1.637,.139,'#ded0b5');
  }
  for(const t of [.13,.34,.50,.66,.87]){
    const width=t===.50?.55:.37;
    doorOn(art,entrance,t,fy+.135,width,.58,trim,'#9a8669','pointed');
    entrance.ledge(t-.035,t+.035,fy+.597,fy+.677,.080,'#e4d6b8');
    doorOn(art,entrance,t,fy+.91,width,.52,trim,glass,'pointed',t===.34||t===.66);
    entrance.ledge(t-.018,t+.018,fy+.12,fy+1.43,.042,'#cdbea4');
  }
  crenels(front,5.22,1.38,fy+1.80,trim);
  for(const u of [-1.92,1.92]){
    front.box(u,.11,.75,2.61,.34,fy+1.67,ivory);
    front.box(u,.52,.83,1.62,.094,fy+1.98,trim);
    cupola(art,...front.at(u,.79),fy+2.09,.56,.84,trim);
    for(const a of [-.36,.36])cupola(art,...front.at(u+a,1.24),fy+1.83,.132,.255,ivory);
    for(const du of [-.31,.31])stoneFinial(art,...front.at(u+du,1.31),fy+2.06,.29,trim);
  }
  for(const side of [-1,1]){
    const w=yard(art,...front.at(side*3.36,.99),front.turn);
    const base=w.grade(0,.15)+.078;
    openArcade(art,w,0,.15,1.65,base,fy+.86-base,3,ivory,true,.14);
    w.box(0,-.13,1.79,.76,.091,fy+.86,trim);
    crenels(w,1.69,.186,fy+.945,ivory,.168);
  }
  // The drive is centred 27.2 m in front of the block's centreline.
  // Meet the forecourt above the pavement and keep the bottom tread off the drive.
  const bottom=front.grade(0,2.12)+.082,top=fy+.128;
  front.box(0,1.505,2.44,.29,.092,top-.092,'#d7c6a8');
  wideSteps(art,front,0,2.10,2.44,top-bottom,.51,bottom,'#c7b699',8);
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const rise=(top-bottom)*(i+1)/4;
      front.box(side*1.27,2.064-i*.128,.098,.13,rise+.045,bottom,'#b3a088');
      front.box(side*1.27,2.064-i*.128,.11,.13,.023,bottom+rise+.045,trim);
    }
  }
  shaheenForecourt(art,front);
  yield;
  const f=frame(dorm.p),b=yard(art,f.x,f.z,-.48),cy=b.grade(0,0);
  const quad=b.rectangle(0,-.07,2.39,2.40);
  art.prism(dorm.p,cy-.35,dorm.h+.35,'#d9d1be',buildGrey,[quad],'lime-plaster');
  art.grade(quad,.069,'#b3aa92');
  art.grade(b.rectangle(0,-.07,1.08,1.08),.084,'#788960');
  art.tree(...b.at(0,-.07),.78,'#657b51');
  roofEdge(art,quad,cy+dorm.h+.025,trim,.060);
  for(const face of walls(art,quad,true)){
    face.ledge(0,1,cy+.64,cy+.69,.073,trim);
    for(const t of [.18,.39,.61,.82])doorOn(art,face,t,cy+.19,.27,.43,trim,glass,'round',t===.61);
  }
  for(const face of walls(art,dorm.p)){
    if(face.length<.55)continue;
    const n=Math.max(1,Math.round(face.length/.46));
    face.ledge(0,1,cy+1.17,cy+1.26,.08,trim);
    for(let i=0;i<n;i++)for(const level of [.17,.72])doorOn(art,face,(i+.5)/n,cy+level,.24,.42,trim,glass,'round',i%7===2);
  }
  b.box(0,1.5,2.64,1.04,.17,cy+1.30,trim);
  for(const u of [-1.36,1.36])cupola(art,...b.at(u,1.65),cy+1.54,.25,.43,ivory);
  wideSteps(art,b,0,3.2,2.54,.38,1.3,b.grade(0,3.2),'#b3a893');
  // Walk on the boarding-house side of the junction. The drive serves the
  // west end and the court-side promenade meets the bottom of the stair.
  const walk:Ring=[[-74.06,-437.46],[-73.51,-437.15],[-70.53,-435.98],
    [-69.10,-435.32],[-68.57,-435.38],[-67.48,-435.95],b.at(0,3.29)];
  art.path(walk,.33,.069,'#a28f73');
  art.path(walk,.276,.078,'#d2bd99');
  for(const part of school){schoolBlock(art,part,'#c9ba9e','#e1d6bf');yield;}
  yield* hpsCampusGrounds(art,survey.hps.parts.map(({p})=>p));
  poleLight(art,...b.at(-3.2,2.32));
}

function* picket(art:SiteArt) {
  const {parts,paths}=shapes.kvPicket;
  for(const [i,part] of (parts as Part[]).entries()){
    const {y,top,faces}=schoolBlock(art,part,'#ba6c57','#f0dfc5',part.h>1?3:2,'#516c74');
    const front=edgeFacing(faces,i===0?0:i===1?1:-1,i===0?-1:0);
    if(i===0){
      const q=yard(art,322.69,-526.08,-.05);
      q.box(0,-.157,1.7,.41,.078,y+.457,ivory);
      for(const u of [-.73,-.39,.39,.73])q.box(u,-.302,.073,.073,.437,y+.04,ivory);
      q.box(0,-.056,.62,.083,.371,y+.074,'#425859','glass');
      front.ledge(.25,.75,y+.929,y+1.105,.079,'#384f68');
      schoolSign(front,'KV PICKET',y+1.019,.088,1.68,.214);
      art.uplight(...q.at(0,-.58),1.73,3.45);
    }
    if(i===1||i===2){
      for(const h of [.48,.92])front.ledge(.02,.98,y+h,y+h+.055,.134,ivory);
      for(let j=0;j<9;j++)front.ledge(.03+j*.116,.043+j*.116,y+.073,top,.128,'#e5d5be');
    }
    if(i===0||i===4){
      const [x,z]=i===0?[321.07,-525.08]:[319.52,-528.11];
      art.box(x,z,.55,.68,.245,top,'#d3c7b6',.048);
      art.cylinder(x,z,.168,.248,top+.245,'#58605e',12);
    }
    yield;
  }

  const court=yard(art,322.61,-528.03,-.05);
  art.grade(court.rectangle(0,0,2.19,3.73),.067,'#b9ae98');
  for(let i=-3;i<=3;i++)art.path([court.at(i*.24,-1.33),court.at(i*.24,1.12)],.015,.082,'#e6dabe');
  art.cylinder(...court.at(0,-1.57),.145,.115,court.grade(0,-1.57)+.06,ivory,10);
  const h=court.grade(0,-1.57);
  court.box(0,-1.57,.021,.021,1.54,h+.13,trim);
  for(const [i,color] of ['#39914b',trim,'#eb9243'].entries())
    court.box(.167,-1.57,.315,.017,.066,h+1.44+i*.066,color);
  art.grade(paths[0] as Ring,.061,'#ba996f');
  const field=yard(art,329.63,-526.51,.044);
  const line=(a:number,b:number,c:number,d:number)=>art.path([field.at(a,b),field.at(c,d)],.023,.084,'#e3d5b9');
  for(const s of [-1,1]){
    line(s*2.51,-4.42,s*2.51,4.42);
    line(-2.51,s*4.42,2.51,s*4.42);
    line(-1.26,s*3.3,1.26,s*3.3);
    for(const u of [-1.26,1.26])line(u,s*3.3,u,s*4.42);
    const y=field.grade(0,s*4.42);
    for(const u of [-.44,.44])field.box(u,s*4.42,.031,.031,.308,y+.061,trim);
    field.box(0,s*4.42,.907,.03,.03,y+.359,trim);
  }
  line(-2.51,0,2.51,0);
  const ring=oval(329.63,-526.51,.79,.79);
  art.path([...ring,ring[0]],.022,.084,'#e3d5b9');
}

type CampusKey='saints'|'anns'|'kvBegumpet'|'kvBowenpally';
function* campus(art:SiteArt,key:CampusKey) {
  const {parts,street}=survey[key];
  const isKV=key.startsWith('kv');
  const palette:Record<CampusKey,[string,string,string,string]> = {
    saints:['#d6cab8','#f1e5cb','#5c7070','ALL SAINTS HIGH SCHOOL'],
    anns:['#d1c5ae','#e0d6bd','#637b77','ST ANNS HIGH SCHOOL'],
    kvBegumpet:['#c8b99c','#dccfb5','#70847d','KV AFS BEGUMPET'],
    kvBowenpally:['#d4b895','#ede0c4','#637e7c','KV BOWENPALLY'],
  };
  const [wall,band,glazing,sign]=palette[key];
  const blocks=parts.map((part,i)=>schoolBlock(art,part,wall,band,part.h<.55?1:key==='saints'&&i===0?3:2,glazing));
  const {faces,y}=blocks[0];
  const front=edgeFacing(faces,...(street??[0,1]));
  const [x,,z]=front.point(.5,y,.49);
  front.ledge(.15,.85,y+.40,y+.49,.42,key==='kvBegumpet'?'#416b91':band);
  front.panel(.20,.8,y+.53,y+.71,key==='kvBegumpet'?'#456681':'#697e7d','solid',.057);
  if(sign.startsWith('KV '))schoolSign(front,sign,y+.62,.066,front.length*.6,.186);
  else word(front,sign,.5,y+.62,Math.min(.021,front.length*.57/(sign.length*4)),trim,false,.066);
  const [px,,pz]=front.point(.46,y,.73);
  art.uplight(px,pz,3.6,9);
  for(const block of blocks.slice(1)){
    const [u,v]=block.f.at(0,0);
    const dy=block.top;
    art.box(u,v,.28,.24,.16,dy,'#939289',block.f.angle);
    yield;
  }
  if(key==='kvBegumpet'){
    const [gx,gz]=[26.22,-616.45],g=yard(art,gx,gz,.80),base=g.grade(0,0);
    for(const side of [-1,1]){
      g.box(side*.88,0,.23,.27,.67,base,brick);
      g.box(side*.88,0,.28,.31,.065,base+.67,'#dcceb1');
    }
    for(let i=0;i<9;i++){
      const u=-.88+1.76*i/9,next=-.88+1.76*(i+1)/9;
      const crest=(a:number)=>base+.78+.38*(1-(a/.88)**2);
      art.beam(g.point(u,0,crest(u)),g.point(next,0,crest(next)),.14,'#416890',.12);
    }
    g.box(1.43,0,.87,.13,.57,base,'#ab866e');
    const plate=walls(art,g.rectangle(1.43,0,.87,.13))[2];
    schoolSign(plate,'KV AFS BEGUMPET',base+.46,.021,.81,.17);
    // Join the two openings in the compound to the tile's service lane.
    // Turn across the end of the teaching wing before reaching its doorway.
    art.path([[25.34,-615.47],g.at(0,0),[26.87,-617.24],[29.23,-618.28],[29.47,-618.94]],.56,.086,'#c6b994');
    art.path([[25.03,-614.13],[25.46,-614.10],[25.84,-614.31]],.32,.086,'#c6b994');
    for(const [i,edge,t] of [[2,0,.64],[4,1,.70]]){
      const entry=blocks[i].faces[edge],half=Math.min(.23,.21/entry.length);
      entry.ledge(t-half,t+half,blocks[i].y+.04,blocks[i].y+.39,.063,band);
      entry.panel(t-half*.85,t+half*.85,blocks[i].y+.052,blocks[i].y+.36,glass,'glass',.069);
      entry.ledge(t-.008,t+.008,blocks[i].y+.052,blocks[i].y+.36,.074,band);
    }
    art.uplight(...g.at(.74,.36),3,8);
    // The pavilion fits between both classroom wings. The games court
    // occupies the south lawn, separate from the eastern playing field.
    const courtYard=yard(art,28.97,-622.46,.837),p=courtYard.grade(0,0);
    for(const u of [-1.11,1.11])for(const v of [-.74,.74])courtYard.box(u,v,.061,.064,.51,p,'#938b7a');
    gable(art,courtYard,0,0,2.39,1.64,p+.49,.22,'#b59c80','#aa9177');
    const field=yard(art,35.9,-623.25,-.30);
    art.grade(field.rectangle(0,0,5.32,6.49),.054,'#a69572');
    court(art,yard(art,36.08,-616.22,.25),0,0,3.70,2.18,'#82968b');
  }else if(key==='kvBowenpally'){
    court(art,yard(art,8.04,-682.38,.16),0,0,3.3,1.82,'#80988c');
    art.path([[4.97,-681.65],[4.98,-682.1],[5.93,-685.47],[6.15,-686.75]],.56,.085,'#bcb097');
  }else{
    const q=yard(art,x,z,Math.atan2(-front.nx,front.nz));
    const base=q.grade(0,0);
    const colored=key==='saints'?'#7c8983':'#997967';
    for(const s of [-1,1]){
      q.box(s*.74,0,.13,.18,.57,base,colored);
      q.box(s*.74,0,.20,.22,.066,base+.57,band);
    }
    q.box(0,0,1.55,.14,.11,base+.64,band);
    art.lamp(...q.at(.73,0),base+.78);
    if(key==='anns')court(art,yard(art,404.07,-412.05,.035),0,0,3.14,1.73,'#a88871');
  }
  if(isKV){
    const [poleX,,poleZ]=front.point(.86,y,.70);
    poleLight(art,poleX,poleZ,.52);
  }
}

function* assembly(art:SiteArt) {
  const part=survey.assembly.parts[0],q=yard(art,31.48,37.32,-2.36),y=q.grade(0,0)+.15;
  const edge=q.at(0,1.17),outward=q.at(0,2.17);
  const distance=([x,z]:MapPoint)=>(x-edge[0])*(outward[0]-edge[0])+(z-edge[1])*(outward[1]-edge[1]);
  const outline=exterior(part.p),rear:Ring=[];
  for(const [i,a] of outline.entries()){
    const b=outline[(i+1)%outline.length],da=distance(a),db=distance(b);
    if(da<=0)rear.push(a);
    if((da<=0)!==(db<=0)){
      const t=da/(da-db);
      rear.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
    }
  }
  art.prism(part.p,y-.48,.55,'#b3a592','#cdbfa9');
  art.prism(rear,y-.04,1.24,ivory,'#9c9c8d');
  for(const face of walls(art,rear)){
    if(face.length<.48)continue;
    const n=Math.max(1,Math.round(face.length/.49));
    for(const h of [.14,.67]){
      face.ledge(0,1,y+h-.11,y+h-.035,.091,trim);
      for(let i=0;i<n;i++)doorOn(art,face,(i+.5)/n,y+h,.26,.41,trim,glass,'round',i%5===1);
    }
    face.ledge(0,1,y+1.12,y+1.21,.087,trim);
  }
  q.box(0,-.02,6.23,2.65,1.72,y-.18,ivory);
  q.box(0,-.01,6.28,2.71,.13,y+1.53,trim);
  const backing=walls(art,q.rectangle(0,-.02,6.23,2.65))[2];
  for(let i=0;i<9;i++){
    const t=(i+1.03)/11;
    doorOn(art,backing,t,y+.14,.28,.52,trim,glass,'round',i%3===1);
    doorOn(art,backing,t,y+1.08,.27,.45,trim,glass,'round',i%4===1);
  }
  const entrance=yard(art,...q.at(0,1.47),q.turn);
  openArcade(art,entrance,0,0,5.85,y,.82,9,ivory,false,.22);
  openArcade(art,entrance,0,-.04,5.84,y+.93,.71,9,trim,false,.16);
  entrance.box(0,-.25,5.92,.85,.107,y+.82,trim);
  entrance.box(0,-.23,5.91,.79,.12,y+1.60,trim);
  crenels(entrance,5.98,.13,y+1.72,trim);
  for(const u of [-2.80,2.80]){
    q.box(u,1.09,.66,.76,2.03,y,ivory);
    q.box(u,1.09,.78,.85,.13,y+2.01,trim);
    cupola(art,...q.at(u,1.09),y+2.14,.38,.55,ivory);
  }
  for(const u of [-1.63,1.63]){
    q.box(u,1.17,.25,.32,.91,y+1.16,trim);
    stoneFinial(art,...q.at(u,1.17),y+2.08,.27,trim);
  }
  q.box(0,.78,1.37,1.30,.65,y+1.66,ivory);
  openArcade(art,q,0,1.43,1.29,y+1.68,.63,3,trim,false,.16);
  q.box(0,.78,1.50,1.43,.13,y+2.29,trim);
  cupola(art,...q.at(0,.78),y+2.39,.64,.68,trim);
  const [fx,fz]=q.at(0,.78);
  art.cylinder(fx,fz,.017,.42,y+3.32,'#7a7a6c',6);
  art.flag(q.point(.014,.78,y+3.71),.33,.22,q.turn,'india');
  yield;
  const garden=yard(art,...q.at(0,3.75),q.turn);
  art.grade(garden.rectangle(0,0,6.65,2.55),.02,'#bdb29a');
  for(const s of [-1,1]){
    art.grade(garden.rectangle(s*1.97,.08,2.65,2.02),.037,'#789064');
    art.path([garden.at(s*.65,1.24),garden.at(s*.65,-.94)],.15,.046,'#536c47');
    art.tree(...garden.at(s*2.91,.68),.82,'#718960',true);
    art.uplight(...q.at(s*2.51,1.89),5.1,11);
  }
  const start=garden.grade(0,-1.05);
  wideSteps(art,garden,0,-.88,2.35,Math.max(.13,y-start),.86,start,'#c2b59d',8);
  const base=garden.grade(0,.7);
  garden.box(0,.7,.57,.65,.24,base,'#6e685c');
  garden.box(0,.7,.63,.71,.064,base+.22,'#887e6a');
  art.ellipsoid(...garden.at(0,.7),base+.40,.19,.10,.14,'#5f5e49');
  art.ellipsoid(...garden.at(0,.68),base+.53,.081,.17,.083,'#65634f');
  art.ellipsoid(...garden.at(0,.66),base+.74,.052,.062,.051,'#696756');
  postFence(art,garden,6.59,1.30,1.10);
}

function* jubilee(art:SiteArt) {
  const part=survey.jubilee.parts[0],q=yard(art,29.65,67.84,.045),y=q.grade(0,0)+.11;
  const pink='#dcbcac',cream='#eee2ce';
  art.prism(part.p,y-.45,1.758,pink,'#b5a598');
  for(const face of walls(art,part.p)){
    if(face.length<.50)continue;
    const n=Math.max(1,Math.floor(face.length/.43));
    face.ledge(0,1,y+1.26,y+1.34,.065,cream);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      doorOn(art,face,t,y+.35,.29,.72,cream,glass,'round',i%4===0);
    }
  }
  const front=yard(art,...q.at(0,-4.93),q.turn+Math.PI);
  front.box(0,-.20,4.28,.73,1.48,y,pink);
  for(let i=-2;i<=2;i++){
    front.box(i*.756,.17,.485,.018,.678,y+.19,'#594a43');
    front.box(i*.756,.184,.028,.018,.655,y+.19,cream);
  }
  openArcade(art,front,0,.19,3.78,y,.98,5,cream,false,.21);
  front.box(0,.02,4.51,.87,.192,y+1.36,cream);
  front.box(0,0,2.38,.70,.23,y+1.54,pink);
  const fascia=walls(art,front.rectangle(0,.02,3.9,.92))[2];
  word(fascia,'JUBILEE HALL',.5,y+1.451,.032,'#61463f',false,.024);
  wideSteps(art,front,0,1.01,2.63,.24,.64,front.grade(0,1.01),'#b7a38f',7);
  // Small service pavilions replace overlapping generic shells, set back
  // from both the east service lane and the drive to the north arcade.
  for(const [x,z,w,d,angle] of [[33.38,60.06,1.21,1.54,.045],[26.86,70.92,.71,.56,.05],
    [26.42,63.51,.88,1.39,.62],[25.32,62.47,1.45,1.22,.62]]){
    const plan=yard(art,x,z,angle).rectangle(0,0,w,d),base=art.floor(x,z);
    art.prism(plan,base-.11,.53,pink,'#b5a598');
    roofEdge(art,plan,base+.418,cream,.046);
    for(const face of walls(art,plan)){
      face.panel(.18,.82,base+.15,base+.32,glass,'glass');
      face.ledge(.12,.88,base+.321,base+.35,.056,cream);
    }
  }
  // North portico to the garden drive. Stay outside the two stair cheeks.
  const forecourt:Ring=[front.at(0,.98),front.at(0,2.13),front.at(-2.05,2.13),
    [32.56,61.38],[33.37,62.39],[34.34,63.24],[35.19,63.32]];
  art.path(forecourt,.58,.052,'#c6b49a');
  art.grade(front.rectangle(0,1.49,2.66,.97),.043,'#cfbca1');
  // A second approach joins the cross drive at the north edge of the grounds.
  art.path([front.at(0,2.13),[29.995,59.42],[30.06,57.27]],.61,.055,'#c6b49a');
  for(const [x,z,w,d] of [[28.18,59.91,2.53,2.55],[31.36,59.44,1.82,1.52],
    [25.75,60.27,1.53,1.76],[26.19,66.64,.8,2.93],[33.31,65.04,.88,2.95]]){
    art.grade(yard(art,x,z,.045).rectangle(0,0,w,d),.036,'#879b6b');
  }
  for(const [i,[x,z]] of [[27.28,59.12],[28.67,59.26],[27.37,60.48],[31.85,59.54],
    [25.24,59.71],[26.11,60.65],[25.96,65.72],[26.12,67.58],[33.26,64.45],
    [33.38,65.84],[32.53,67.11],[27.18,69.35],[27.13,72.3],[31.9,72.61]].entries()){
    art.tree(x,z,.73+i%4*.085,i%2?'#628558':'#4e7449',i%3===0,'canopy');
  }
  for(const [x,z] of [[31.38,61.35],[33.88,62.32],[28.32,61.44]] as const) poleLight(art,x,z,.42);
  for(const side of [-1,1]){
    art.grade(front.rectangle(side*2.16,1.21,1.39,1.11),.031,'#829268');
    art.tree(...front.at(side*2.61,1.14),.90,'#78905d',true);
    art.uplight(...front.at(side*1.89,.78),4.9,12);
  }
  yield;
}

function* birla(art:SiteArt) {
  const x=60.43,z=20.14,q=yard(art,x,z,-Math.PI/2),y=q.grade(0,0)+.20;
  const marble='#e7e3d8',curb='#bbbcb0';
  const r=1.29;
  art.cylinder(x,z,r+.26,.30,y-.23,curb,32,r+.22);
  art.cylinder(x,z,r,.87,y,marble,40);
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16;
    const p=q.at(Math.sin(a)*r,Math.cos(a)*r);
    art.box(...p,.22,.028,.42,y+.19,i%6===0?warmGlass:glass,-a-q.turn,i%6===0?'lamp':'glass');
  }
  for(let i=0;i<6;i++)art.cylinder(x,z,r+.07-i*.027,.038,y+.65+i*.082,marble,40);
  art.cylinder(x,z,1.16,.16,y+1.1,curb,36);
  art.dome(x,z,1.11,1.05,y+1.24,'#e1dfd7',false);
  q.box(0,1.42,2.05,.89,.14,y+.8,marble);
  for(const s of [-1,0,1])flutedColumn(art,...q.at(s*.81,1.74),y,.81,.085,marble);
  const sign=walls(art,q.rectangle(0,1.42,2.05,.91))[2];
  word(sign,'BIRLA PLANETARIUM',.5,y+.865,.018,'#6d776d');
  // The colonnade opens onto the east walk, clear of the south gallery.
  art.grade(q.rectangle(0,2.43,2.16,.45),.108,curb);
  wideSteps(art,q,0,2.25,2.10,.155,.67,q.grade(0,2.25)+.097,curb);
  for(const side of [-1,1])q.box(side*.20,1.29,.365,.034,.56,y+.035,glass,'glass');
  for(const s of [-1,1])art.uplight(...q.at(s*1.37,1.53),4.4,13);
  yield;
  for(const [i,part] of survey.birla.parts.entries()){
    const f=frame(part.p),low=art.floor(f.x,f.z);
    const {faces}=schoolBlock(art,part,i===1?'#a9a498':'#d2d4cb','#e0e1d6',i===0?2:1);
    // Glazed entries at the ends of the west court and south garden walks.
    const door=i===0?faces[10]:i===2?faces[9]:undefined;
    if(door){
      const t=i===0?.73:.58;
      door.panel(t-.18,t+.18,low+.06,low+.58,'#435860','glass',.073);
      door.panel(t-.01,t+.01,low+.06,low+.58,marble,'solid',.082);
      door.ledge(t-.24,t+.24,low+.58,low+.64,.28,marble);
    }
    const face=edgeFacing(faces,1,-.4);
    face.ledge(.08,.92,low+.64,low+.73,.25,'#b8c2b4');
    if(i===0){
      word(face,'SCIENCE CENTRE',.50,low+.83,Math.min(.019,face.length*.8/55),'#5b6b66');
      art.uplight(f.x-.7,f.z-.3,3.2,8);
    }
    yield;
  }
  const foyer=yard(art,55.18,20.98,Math.PI/2),base=foyer.grade(0,0);
  const front=walls(art,foyer.rectangle(0,0,1.64,.75))[2];
  foyer.box(0,0,1.7,.70,1.92,base,'#9e9b8f');
  for(const u of [-.84,.84]){
    const point=foyer.at(u,.21);
    art.cylinder(...point,.229,1.93,base,'#b2ad9e',12);
    art.cylinder(...point,.24,.062,base+1.92,'#c0b6a6',12);
  }
  for(let i=0;i<6;i++)for(let j=0;j<8;j++){
    front.panel(.10+i*.133,.219+i*.133,base+.13+j*.219,base+.330+j*.219,
      j%3===0&&i%3===1?warmGlass:'#658088',j%3===0&&i%3===1?'lamp':'glass',.018);
  }
  for(let i=0;i<9;i++){
    const t=i*Math.PI/8,x=Math.cos(t)*.84,y=Math.sin(t)*.29;
    art.beam(foyer.point(x,-.36,base+1.96),foyer.point(x,.37,base+1.96+y),.025,'#897362');
  }
  art.uplight(...foyer.at(0,.69),4.7,10);
  const [ox,oz]=[59.85,22.81],gallery=survey.birla.parts[2],centre=frame(gallery.p);
  const level=art.floor(centre.x,centre.z)+gallery.h;
  art.cylinder(ox,oz,.59,.39,level,'#c1b5a3',20);
  art.dome(ox,oz,.47,.37,level+.39,'#b08a71',false);
  art.grade(foyer.rectangle(0,.52,1.27,.37),.108,curb);
}

function* taramati(art:SiteArt) {
  yield* precinctBoundary(art,'taramati',.28,'#a6967c','#8d8879');
  art.path([[-914.97,316.04],[-915.49,316.48],[-915.73,317.40],[-916.79,319.41],[-917.87,319.71],[-918.64,319.81],[-918.92,320.48],[-919.01,322.10]],.52,.046,'#b2a48b');
  for(const [x,z] of [[-915.67,317.48],[-917.33,319.79],[-925.54,319.47]])poleLight(art,x,z,.56);
  for(const [x,z] of [[-915.45,316.20],[-914.68,316.16]]){
    const base=art.floor(x,z);
    art.box(x,z,.153,.162,.38,base,'#baa489');
    art.box(x,z,.184,.186,.041,base+.356,'#d1c0a5');
  }
  const [main,...remaining]=survey.taramati.parts;
  const q=yard(art,-922.18,321.49,.075),y=q.grade(0,0)+.09;
  const sandstone='#af9277',pink='#e1c7b0',beige='#d9bfa6';
  art.prism(main.p,y-.65,.70,sandstone,'#b6a18b');
  q.box(0,0,4.42,4.44,.08,y+.052,'#c3aa90');
  for(const s of [-1,1]){
    q.box(0,s*2.16,4.44,.086,.096,y+.125,'#ae9579');
    q.box(s*2.16,0,.086,4.44,.096,y+.125,'#ae9579');
  }
  q.box(0,0,2.49,2.48,.20,y+.117,'#ad8d72');
  q.box(0,0,2.39,2.39,.07,y+.31,'#c8ab90');
  const bottom=y+.38;
  arcadeSides(art,q,2.03,2.03,bottom,1.05,3,pink);
  q.box(0,0,2.25,2.27,.11,bottom+1.03,beige);
  q.box(0,0,2.09,2.09,.08,bottom+1.116,'#ab937c');
  const top=bottom+1.196;
  for(const side of [q,yard(art,...q.at(0,0),q.turn+Math.PI/2)])for(const v of [-1.025,1.025]){
    side.box(0,v,2.15,.049,.047,top+.15,beige);
    for(let i=0;i<9;i++)side.box(-.99+i*.2475,v,.135,.062,.157,top,pink);
  }
  for(const s of [-1,1]){
    for(const v of [-1.03,1.03])stoneFinial(art,...q.at(s*1.03,v),top,.24,beige);
    const deck=yard(art,...q.at(s*1.39,.05),q.turn-Math.PI/2*s);
    wideSteps(art,deck,0,.30,1.63,.25,.44,y+.126,'#b8a18b',8);
    art.uplight(...q.at(s*.74,1.22),3.62,7.2);
    for(const v of [-.86,.86]){
      const a=q.at(s*.87,v);
      art.box(...a,.13,.113,.025,bottom+.014,'#d6a86e',q.angle,'lamp');
    }
  }
  const outer=yard(art,...q.at(2.58,.07),q.turn-Math.PI/2);
  wideSteps(art,outer,0,.47,2.4,.43,.81,outer.grade(0,.47)-.08,'#a78d73',11);
  const axis=yard(art,...q.at(4.34,.37),q.turn-Math.PI/2);
  art.path([q.at(2.45,.32),[-919.01,322.10],[-918.37,322.14]],.68,.025,'#b8a78e');
  for(const s of [-1,1]){
    art.grade(axis.rectangle(s*1.10,-.20,1.23,1.77),.03,'#798b62');
    for(let i=0;i<5;i++)art.rock(...axis.at(s*1.67,-.83+i*.31),.135,.15,axis.grade(s*1.67,-.83+i*.31),'#7a8a56',i);
  }
  yield;
  for(const [i,part] of remaining.entries()){
    const f=frame(part.p),base=art.floor(f.x,f.z);
    if(i===2)continue;
    if(i===1){
      art.prism(part.p,base-.34,.88,'#ad9b82','#ab967e');
      const [a,b]=[-919.98,327.92];
      art.cylinder(a,b,1.38,.17,base+.57,'#ac9981',32);
      art.dome(a,b,1.25,.16,base+.74,'#948b7b',false);
      art.uplight(a,b-1.45,3.1,6.1);
      continue;
    }
    art.prism(part.p,base-.34,part.h+.34,'#c7af91','#b69a7f');
    for(const face of walls(art,part.p))if(face.length>.58){
      doorOn(art,face,.5,base+.12,Math.min(.68,face.length*.52),Math.min(.67,part.h*.65),
        '#ddc5a9','#826f62','pointed',face.length>1.7);
    }
    yield;
  }
  const theatre=yard(art,-912.11,325.9,.065),stage=theatre.grade(0,0);
  theatre.box(-.24,0,1.21,2.75,.22,stage-.14,'#b5987c');
  for(let row=0;row<12;row++){
    const r=1.23+row*.195;
    const points=(radius:number)=>Array.from({length:19},(_,i)=>{
      const a=-1.07+i*2.14/18;
      return theatre.at(radius*Math.cos(a),radius*Math.sin(a)*.93);
    });
    const band=points(r).concat(points(r+.169).reverse());
    art.prism(band,stage-.53,.56+row*.036,'#a29582',row%3===0?'#b7aa92':'#afa28d');
    if(row%4===0)yield;
  }
  poleLight(art,...theatre.at(2.3,2.4),.45);
  poleLight(art,...theatre.at(2.7,-2.07),.45);
  for(const path of survey.taramati.paths??[])art.path(path,.34,.028,'#c7b29a');
  for(const [a,b] of [[-927.1,320.7],[-926.1,327],[-918.8,317.5],[-917.6,324.3]])art.tree(a,b,.83,'#788b5b');
  gardenGrove(art,-926.0,323.37,1.29,3.42,23,1.3);
  gardenGrove(art,-922.1,325.30,1.77,.99,12,2);
}

function mappedPaths(art:SiteArt,paths:Ring[],inside:Ring,color:string,width:number) {
  for(const path of paths){
    let run:Ring=[];
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
      if(pointInPolygon(x,z,inside)){
        if(!run.length)run.push(a);
        run.push(b);
      }else if(run.length){
        art.path(run,width,.033,color);
        run=[];
      }
    }
    if(run.length)art.path(run,width,.033,color);
  }
}
function plantedBed(art:SiteArt,x:number,z:number,radius:number,flowers:string,seed:number) {
  art.grade(oval(x,z,radius,radius*.68,12),.041,'#a08d72');
  art.grade(oval(x,z,radius*.88,radius*.59,12),.048,'#688257');
  for(let i=0;i<13;i++){
    const a=i*2.399+seed,d=radius*.77*Math.sqrt((i+.6)/13);
    const u=x+Math.cos(a)*d,v=z+Math.sin(a)*d*.66;
    art.rock(u,v,.077+(i%4)*.018,.09,art.floor(u,v)+.042,i%3===1?flowers:'#729355',a);
  }
}
function* botanical(art:SiteArt) {
  const {shore,paths,parts}=survey.botanical;
  mappedPaths(art,paths??[],shore!,'#b59e79',.31);
  const bamboo=parts[0],f=frame(bamboo.p),g=yard(art,f.x,f.z,-f.angle),y=g.grade(0,0)+.08;
  art.prism(bamboo.p,y-.17,.18,'#847052','#b9a77f');
  for(const u of [-.60,0,.60])for(const v of [-.44,.44]){
    g.box(u,v,.055,.056,.45,y,'#938052');
    art.beam(g.point(u,v,y+.14),g.point(u+.28,v,y+.38),.026,'#ab9060');
  }
  gable(art,g,0,0,1.66,1.28,y+.42,.29,'#9c854f','#716b49');
  for(const s of [-1,1])for(let i=0;i<9;i++){
    const a=i*2.4,r=.23+((i*7)%11)*.046;
    const [x,z]=g.at(s*1.45+Math.cos(a)*r,.31+Math.sin(a)*r);
    const base=art.floor(x,z),h=.61+(i%4)*.23;
    art.cylinder(x,z,.032,h,base,'#8b985d',6,.018);
    art.rock(x+.05,z-.09,.18,h*.21,base+h*.75,i%2?'#638458':'#739155',a);
  }
  art.uplight(...g.at(0,.70),2.4,5.2);
  const ticket=yard(art,-1108.84,-571.29,-.37);
  for(const part of parts.slice(1)){
    const f=frame(part.p),low=art.floor(f.x,f.z),q=yard(art,f.x,f.z,-f.angle);
    art.prism(part.p,low-.19,part.h+.19,'#c6b795','#9a8667');
    gable(art,q,0,0,f.w*.93,f.d*.93,low+part.h,.14,'#a87659','#8f644e',.13);
    yield;
  }
  for(const [i,[x,z]] of [[-1111.4,-572.5],[-1113.7,-570.1],[-1115.9,-568],[-1124.2,-574.2],
    [-1130.5,-576.7],[-1135.7,-574],[-1142.2,-570.5],[-1136.5,-555.6],[-1125.6,-550],
    [-1106.8,-551.1],[-1102.2,-549.8],[-1103,-542.7]].entries()){
    plantedBed(art,x,z,.58+(i%4)*.24,['#b27575','#c49b59','#997d9c'][i%3],i);
    if(i%2===0)yield;
  }
  for(const [i,[x,z]] of [[-1116.85,-568.75],[-1114.65,-570.89],[-1112.24,-573.34]].entries()){
    art.coloredGeometry(sandalwoodGeometry().scale(.38+i*.047,.82+i*.09,.38)
      .rotateY(i*2.399).translate(x,art.floor(x,z),z),'canopy');
  }
  art.grade(ticket.rectangle(0,0,2.32,1.86),.037,'#bfb090');
  for(const s of [-1,1]){
    const x=s*.87,h=ticket.grade(x,0);
    ticket.box(x,0,.12,.20,.68,h,'#bb9a71');
    art.lamp(...ticket.at(x,.02),h+.64);
    bench(ticket,x*2.46,-.81);
  }
  ticket.box(0,0,1.95,.23,.18,ticket.grade(0,0)+.67,'#678258');
  for(const p of [[-1114.4,-572.6],[-1116.3,-566.9],[-1119.6,-565.6],[-1124.0,-572.9]] as Ring)poleLight(art,...p,.44);
}

function* ameenpur(art:SiteArt) {
  const shore=survey.ameenpur.shore!;
  // Work from the water polygon so shoreline detail remains on the correct side of the lake.
  for(const [band,[start,end]] of [[0,9],[10,13],[25,37],[39,51]].entries()){
    for(let i=start;i<end;i++){
      const a=shore[i],b=shore[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
      const nx=dz/len,nz=-dx/len;
      const mid:[number,number]=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      const wetSide=pointInPolygon(mid[0]+nx*.2,mid[1]+nz*.2,shore)?1:-1;
      const count=Math.min(14,Math.max(2,Math.round(len*.8)));
      for(let j=0;j<count;j++){
        const t=(j+.38)/count,w=.35+.29*(j%4),x=a[0]+dx*t-nx*w*wetSide,z=a[1]+dz*t-nz*w*wetSide;
        const height=art.floor(x,z),angle=(i+j)*2.12;
        if((i+j*3)%5<=1){
          art.rock(x,z,.25+(j%4)*.14,.14+(i%4)*.075,height,['#a18e75','#978671','#ae9b80'][(i+j)%3],angle);
        }else art.rock(x,z,.105+(j%3)*.037,.14,height,['#92a072','#718660','#8d9864'][(i+j)%3],angle);
        if((i+j)%3===0&&band!==2){
          for(let k=0;k<5;k++){
            const xx=x+Math.cos(k*2.39)*.14,zz=z+Math.sin(k*2.39)*.14;
            const f=art.floor(xx,zz);
            art.beam([xx,f,zz],[xx+.03,f+.14+.038*k,zz-.035],.019,k%2?'#929c63':'#758953');
          }
        }
      }
      yield;
    }
  }
  yield* ameenpurShallows(art,shore);
}

export const civicAndSchoolBuilders={
  'civic:imh':(art:SiteArt)=>erragaddaHealth(art,'imh'),
  'civic:unani':(art:SiteArt)=>erragaddaHealth(art,'unani'),
  'civic:tims':timsCampus,
  'civic:hps':hps,'civic:saints':(art:SiteArt)=>campus(art,'saints'),'civic:anns':(art:SiteArt)=>campus(art,'anns'),
  'civic:assembly':assembly,'civic:jubilee':jubilee,'civic:birla':birla,'civic:taramati':taramati,
  'civic:botanical':botanical,'civic:ameenpur':ameenpur,
  'civic:kvBegumpet':(art:SiteArt)=>campus(art,'kvBegumpet'),'civic:kvBowenpally':(art:SiteArt)=>campus(art,'kvBowenpally'),
  'civic:kvPicket':picket,
};
