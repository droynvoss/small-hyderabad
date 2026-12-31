import { pistaMark } from './pista-house';
import { buildFrontage } from './landmark-boundaries';
import { southIndiaFront, southIndiaStore } from './south-india-front';
import { league } from './league-grounds';
import type { MapPoint } from './transit-data';
import { frame, middle, type Ring, type SiteArt } from './site-model-kit';
import { facadeMark, edgeFacing, equipment, roofEdge, walls, word, type Wall } from './hitec-facade';
import { doorOn, flutedColumn, gable, yard, type Yard } from './heritage-district-kit';
import { udayFootprint } from './uday-footprint';
import index from './saved-place-index.json';
import data from './saved-place-survey.json';

type Key=Exclude<keyof typeof index,'sarath'>;
type Part={p:Ring;h:number};
const survey=data as unknown as Record<Exclude<Key,'uday'|'kohler'>,{parts:Part[];street?:MapPoint}>;
const warm='#d5b07c',darkGlass='#536a6c',cream='#e9d9bf';

type StorefrontKey='golmorich'|'gopal'|'milk'|'mama'|'haiku'|'roys'|'ice'|'sama'|'alWadi'|'moya'|'paasa'|'southIndiaMall'|'korea';
type Storefront={
  title:string;wall:string;trim:string;sign:string;roof:string;style:'counter'|'glazed'|'shutter';
  level?:number;floors?:number;slats?:boolean;
};
const store:Record<StorefrontKey,Storefront>={
  golmorich:{title:'GOLMORICH',wall:'#c9b99d',trim:'#80574f',sign:'#ecdebd',roof:'#8c8e7c',style:'counter'},
  gopal:{title:'GOPAL IDLY POINT',wall:'#b9a992',trim:'#725c4c',sign:'#e7d6aa',roof:'#a99b84',style:'counter'},
  milk:{title:'CHATTU RAM YADAV',wall:'#c6b694',trim:'#557d81',sign:'#eadbaf',roof:'#a89e83',style:'counter'},
  mama:{title:'MAMA MIA ITALIA',wall:'#dbd8c7',trim:'#4b667f',sign:'#ebddbd',roof:'#b18669',style:'glazed'},
  haiku:{title:'HAIKU',wall:'#a79b8a',trim:'#434e4d',sign:'#e2cfb6',roof:'#aaa18d',style:'glazed',floors:2,level:1,slats:true},
  roys:{title:'ROYS PIZZERIA',wall:'#a79c89',trim:'#755d51',sign:'#e9d6b4',roof:'#969690',style:'glazed'},
  ice:{title:'ICE AND SPICE',wall:'#c1b399',trim:'#648285',sign:'#e7d2b2',roof:'#a38e74',style:'counter'},
  sama:{title:'SA MA',wall:'#c3b598',trim:'#73806b',sign:'#ecdfc2',roof:'#a88468',style:'glazed',slats:true},
  alWadi:{title:'AL WADI',wall:'#cdbda3',trim:'#6f6552',sign:'#e6c892',roof:'#a3957e',style:'glazed'},
  moya:{title:'MOYAAAH',wall:'#afb3aa',trim:'#8a583e',sign:'#f3d09c',roof:'#aab0a7',style:'glazed',floors:3,level:1},
  paasa:{title:'',wall:'#b9ab99',trim:'#8b847a',sign:'#bab0a1',roof:'#a7a095',style:'shutter',floors:2},
  southIndiaMall:{title:'SOUTH INDIA SHOPPING MALL',wall:'#afb2a9',trim:'#383d3c',sign:'#eac768',roof:'#9fa39a',style:'glazed',floors:5,level:0},
  korea:{title:'STREETS OF KOREA',wall:'#c8bfaf',trim:'#515d5c',sign:'#e3bab3',roof:'#9a9b8c',style:'counter'},
};

function fascia(face:Wall,label:string,at:number,y:number,start:number,end:number,color:string,glow=false) {
  if(!label)return;
  const width=(end-start)*face.length;
  word(face,label,at,y,Math.min(.032,width*.82/(label.length*4-1)),color,false,.059,glow?'lamp':'solid');
}
function shopWindows(face:Wall,start:number,end:number,y:number,h:number,bays:number,wall:string) {
  for(let i=0;i<bays;i++){
    const a=start+(end-start)*(i+.06)/bays,b=start+(end-start)*(i+.94)/bays;
    face.panel(a,b,y+h*.18,y+h*.82,i%4===2?warm:darkGlass,i%4===2?'lamp':'glass',.015);
    face.ledge(a,b,y+h*.16,y+h*.20,.05,wall);
    const m=(a+b)/2,t=.015/face.length;
    face.panel(m-t,m+t,y+h*.18,y+h*.82,wall,'solid',.025);
  }
}
function planter(art:SiteArt,x:number,z:number,s:number) {
  const y=art.floor(x,z);
  art.cylinder(x,z,s*.71,s*.84,y,'#ab8065',9,s);
  art.rock(x+.028,z+.012,s*1.29,s*1.6,y+s*.61,'#6e875c',1.4);
}
function table(art:SiteArt,q:Yard,u:number,v:number,y:number) {
  const [x,z]=q.at(u,v);
  art.cylinder(x,z,.026,.092,y,'#665c4e',7,.018);
  art.cylinder(x,z,.099,.022,y+.094,'#a67f60',12);
  for(const s of [-1,1]){
    q.box(u+s*.16,v,.074,.079,.040,y,'#7d614d');
    q.box(u+s*.16,v+s*.031,.074,.020,.082,y+.020,'#876b54');
  }
}

function storefront(art:SiteArt,key:StorefrontKey) {
  const {parts:[part],street}=survey[key],e=store[key];
  const f=frame(part.p),y=art.floor(f.x,f.z),floors=e.floors??1,level=e.level??0;
  art.prism(part.p,y-.24,part.h+.24,e.wall,e.roof);
  roofEdge(art,part.p,y+part.h+.043,e.wall,.068);
  const faces=walls(art,part.p);
  const front=key==='southIndiaMall'?southIndiaFront(faces,-.64,.77):edgeFacing(faces,...(street??[0,1]));
  for(const face of faces){
    if(face.length<.38||key==='southIndiaMall'&&face===front)continue;
    const n=Math.max(1,Math.round(face.length/.48));
    for(let l=0;l<floors;l++){
      if(l===level&&face===front&&e.style!=='shutter')continue;
      const step=part.h/floors,low=y+l*step;
      face.ledge(0,1,low+.059,low+.083,.032,e.wall);
      shopWindows(face,.02,.98,low,step,n,e.wall);
    }
  }
  if(key==='southIndiaMall'){
    southIndiaStore(front,y,y+part.h);
    art.path([[-1022.85,-333.84],[-1023.52,-333.05],[-1024.36,-332.41]],.56,.049,'#b8aea0');
    for(const t of [.09,.19,.81,.91]){
      const [x,,z]=front.point(t,0,.39);
      planter(art,x,z,.102);
    }
    equipment(art,f,0,0,.78,.5,y+part.h+.03,.11);
    return;
  }
  const step=part.h/floors,base=y+step*level;
  const mid=key==='ice'?.63:key==='moya'?.67:.50;
  const fraction=key==='ice'||key==='moya'?Math.min(.64,1.95/front.length):.91;
  const a=Math.max(.035,mid-fraction/2),b=Math.min(.965,mid+fraction/2);
  const height=Math.min(.54,step*.90);
  front.ledge(a,b,base+height*.74,base+height*.97,.055,e.trim);
  if(e.style==='shutter'){
    front.panel(a,b,base+.078,base+height*.69,'#7d7f77','metal',.02);
    for(let row=0;row<7;row++){
      const z=base+.11+row*height*.07;
      front.panel(a,b,z,z+.012,'#99998d','solid',.023);
    }
  }else{
    fascia(front,e.title,mid,base+height*.865,a,b,e.sign);
    if(e.style==='counter'){
      front.panel(a,b,base+.14,base+height*.71,'#51584e','solid',.025);
      front.ledge(a,b,base+.11,base+.15,.116,e.trim);
      front.panel(a+.022,b-.022,base+height*.55,base+height*.63,'#c8ab7f','lamp',.04);
      for(let n=0;n<4;n++){
        const [x,zY,z]=front.point(a+(n+.5)*(b-a)/4,base+.15,.092);
        art.box(x,z,.041,.041,.040,zY,'#a98b69');
      }
    }else{
      shopWindows(front,a,b,base+.023,height*.79,Math.max(2,Math.round(front.length*(b-a)/.30)),e.trim);
      front.panel(mid-.018,mid+.018,base+.036,base+height*.63,warm,'lamp',.033);
    }
  }
  if(e.slats){
    for(let i=0;i<11;i++){
      const t=a+(b-a)*(i+.5)/11;
      front.ledge(t-.014/front.length,t+.014/front.length,base+.029,base+height*.74,.068,e.trim);
    }
  }
  if(key==='ice'){
    const inner=faces[2]; // Food court side of the western wing.
    inner.ledge(.28,.57,y+.245,y+.58,.09,'#393627');
    facadeMark(inner,'PISTA HOUSE',.425,y+.412,1.62,.32,.105,'#f6d596');
    Object.assign(art.signs!.at(-1)!,{tenantId:'pista-house-tolichowki',paintMark:pistaMark});
    for(let i=0;i<5;i++)inner.panel(.28+i*.058,.335+i*.058,y+.01,y+.234,'#22505b','glass',.042);
  }
  if(key==='haiku'){
    front.ledge(.08,.92,y+.234,y+.36,.061,'#575b4e');
    fascia(front,'GOOD EARTH',.5,y+.298,.08,.92,cream);
  }
  const [x,,z]=front.point(mid,base,.19);
  const fground=art.floor(x,z);
  if(e.style!=='shutter')art.glow(x,z,Math.max(base,fground)+.36,2.4,5.4);
  if(level===0&&e.style==='glazed'){
    for(const t of [a+.035,b-.035]){
      const [px,,pz]=front.point(t,base,.18);
      planter(art,px,pz,.053);
    }
  }
  if(f.w>1.25&&f.d>.87){
    equipment(art,f,0,0,Math.min(.47,f.w*.26),Math.min(.31,f.d*.34),y+part.h,.105);
  }
}

function* food(art:SiteArt,key:StorefrontKey) {
  storefront(art,key);
  if(key==='mama'){
    const f=frame(survey.mama.parts[0].p),q=yard(art,f.x,f.z,-f.angle);
    const v=f.d/2+.30,y=q.grade(0,v);
    q.box(0,v,.93,.56,.045,y,'#ba9c83');
    for(const s of [-1,1]){
      q.box(s*.42,v-.25,.038,.043,.43,y,'#e1d7c0');
      q.box(s*.42,v+.24,.038,.043,.43,y,'#e1d7c0');
      planter(art,...q.at(s*.44,v+.18),.06);
    }
    for(let i=0;i<6;i++)q.box(-.40+i*.16,v,.034,.56,.033,y+.42,'#d7cebb');
    table(art,q,0,v,y+.048);
  }
  yield;
}

function* uday(art:SiteArt) {
  const y=art.floor(159.86,179.54),blue='#255699',wood='#78432b';
  art.grade([[159.56,179.71],[160.18,179.69],[160.2,180.0],[159.56,180.06]],.018,'#c5b59c');
  art.prism(udayFootprint,y-.24,.69,blue,'#a05636');
  const face=walls(art,udayFootprint)[0];
  const p=face.point;
  for(let i=1;i<18;i++)art.beam(p(i/18,y+.452,.012),p(i/18,y+.452,-.516),.007,'#c4734b');
  face.ledge(0,1,y+.428,y+.451,.025,'#953f25');
  face.ledge(.31,.69,y+.012,y+.041,.075,'#aa927a');
  face.panel(.335,.665,y+.041,y+.277,wood);
  face.panel(.36,.64,y+.042,y+.261,'#29242a','solid',.016);
  face.panel(.36,.427,y+.042,y+.261,'#af6f47','solid',.021);
  for(const t of [.08,.72]){
    face.panel(t,t+.2,y+.21,y+.273,'#ecdfc7');
    face.panel(t+.01,t+.19,y+.215,y+.269,'#172943','glass',.016);
    for(let j=1;j<4;j++)face.panel(t+.05*j-.004,t+.05*j+.004,y+.215,y+.269,cream,'metal',.02);
  }
  for(let i=0;i<15;i++)art.surface([p(i/15,y+.313,.014),p((i+.5)/15,y+.284,.014),p((i+1)/15,y+.313,.014)],'#f6f1dc');
  face.ledge(.025,.975,y+.317,y+.424,.032,'#11387b');
  facadeMark(face,'UDAY-CAFE',.5,y+.379,.48,.066,.038,'#ffe059',true,null);
  face.panel(.19,.81,y+.332,y+.337,'#e78238','solid',.038);
  // Keep the bench and two-wheelers off the doorway and through pavement.
  face.ledge(.028,.27,y+.064,y+.075,.055,'#795c46');
  for(const t of [.05,.25])art.beam(p(t,y+.018,.043),p(t,y+.065,.043),.009,'#3c4248');
  for(const x of [160.04,160.14])art.parkVehicle('scooter',x,179.88,1.35,.175,.023);
  yield;
}

function* kohler(art:SiteArt) {
  const y=art.floor(159.04,179.50),metal='#484c50';
  const plot:Ring=[[158.59,179.76],[159.49,179.73],[159.46,179.04],[158.59,179.06]];
  art.prism(plot,y-.24,1.04,'#9fa4aa','#cec8b9');
  const face=walls(art,plot)[0];
  // The apron fans out to meet the bend in front of the showroom.
  const kerb=(t:number):MapPoint=>[158.59+.9*t,180.29-.22*t];
  const edge=(t:number):MapPoint=>[158.59+.9*t,179.76-.03*t];
  for(let i=0;i<14;i++){
    const a=i/14,b=(i+1)/14;
    art.grade([edge(a),edge(b),kerb(b),kerb(a)],.018,i%2?'#e0d8ca':'#b06c59');
  }
  for(let i=0;i<3;i++)face.ledge(.05,.95,y+.018+i*.021,y+.039+i*.021,.13-i*.04,'#d8d5cb');
  face.panel(.04,.96,y+.081,y+.573,'#405a64','glass');
  for(let i=0;i<=6;i++){
    const t=.05+.15*i;
    face.ledge(t-.007,t+.007,y+.081,y+.573,.027,'#9da8ac');
  }
  face.ledge(.04,.96,y+.399,y+.417,.035,metal);
  for(const t of [.47,.53])face.panel(t-.005,t+.005,y+.16,y+.23,cream,'metal',.03);
  face.ledge(0,1,y+.57,y+.799,.045,metal);
  for(const t of [0,.938])face.ledge(t,t+.062,y+.018,y+.799,.059,'#747980');
  facadeMark(face,'KOHLER',.5,y+.687,.61,.133,.053,'#f4f5f2');
  yield;
}

function* mazuri(art:SiteArt) {
  const [{p,h}]=survey.mazuri.parts;
  const [east,west]=[p[2],p[3]];
  const width=Math.hypot(west[0]-east[0],west[1]-east[1]);
  const front=yard(art,(east[0]+west[0])/2,(east[1]+west[1])/2,Math.atan2(west[1]-east[1],west[0]-east[0]));
  const floor=front.grade(0,0)+.12;
  const wood='#81674d',dark='#584737',creamStone='#dbccae',gold='#d5aa67',red='#a13c30';
  const face=walls(art,front.rectangle(0,-.095,width,.19))[2];
  art.prism(p,floor-.32,h+.30,wood,'#9d9682');
  front.box(0,0,width,.066,.124,floor-.123,creamStone);
  front.box(0,.043,width+.08,.12,.036,floor+h-.275,'#9a7959');
  front.box(0,.038,width+.10,.139,.057,floor+h-.052,dark);
  front.box(0,.012,width+.12,.106,.023,floor+h-.006,'#b7a289');

  for(let i=0;i<8;i++){
    const left=(i+.10)/8,right=(i+.9)/8;
    face.ledge(left,right,floor+.527,floor+.678,.023,dark);
    for(let j=0;j<5;j++){
      const y=floor+.539+j*.025;
      face.panel(left+.007,right-.007,y,y+.007,'#aa8b63','solid',.036);
    }
    if(i%3===1){
      const a=face.point(left+.012,floor+.541,.043),b=face.point(right-.012,floor+.660,.043);
      const c=face.point(left+.012,floor+.660,.043),d=face.point(right-.012,floor+.541,.043);
      art.beam(a,b,.012,'#b19a76');
      art.beam(c,d,.012,'#b19a76');
    }
  }
  yield;

  const signBottom=floor+.334,signTop=floor+.520;
  face.ledge(.10,.75,signBottom,signTop,.076,gold);
  for(let i=0;i<9;i++){
    const t=.12+i*.069;
    art.surface([face.point(t-.016,signBottom+.084,.079),face.point(t,signBottom+.019,.079),
      face.point(t+.016,signBottom+.084,.079),face.point(t,signTop-.014,.079)],i%2?'#e3bd82':'#dcb273');
  }
  face.panel(.295,.531,signBottom+.029,signTop-.023,'#e5d3a9','solid',.085);
  face.panel(.303,.523,signBottom+.038,signTop-.032,red,'solid',.089);
  word(face,'MAZURI',.413,signBottom+.100,.017,'#f0dfbd',false,.093);
  word(face,'CAFE',.413,signBottom+.055,.0057,'#e6d3ad',false,.094);
  for(const [i,label] of ['NASHTA','CHAI','BAKERY'].entries()){
    word(face,label,.663,signTop-.041-i*.049,.0068,'#5e5141',false,.084);
  }
  face.panel(.102,.749,signTop-.010,signTop-.004,'#dec393','lamp',.081);
  face.panel(.103,.749,signBottom+.005,signBottom+.011,'#dec393','lamp',.081);

  const door=.864,frames=[.022,.153,.284,.414,.544,.674,.748];
  for(const [i,t] of frames.entries()){
    const a=t+.018,b=t+.108;
    if(b>.85)continue;
    face.panel(a,b,floor+.027,floor+.279,i%3===1?'#b39b79':'#7a8174','glass',.029);
    face.panel(a,b,floor+.251,floor+.279,'#d6b487','lamp',.034);
    face.ledge(t+.001,t+.019,floor+.015,floor+.323,.040,wood);
    for(let j=0;j<4;j++){
      const low=floor+.280+j*.010;
      face.panel(a,b,low,low+.0035,'#b6926c','solid',.036);
    }
  }
  face.ledge(.018,.748,floor+.037,floor+.064,.059,wood);
  face.ledge(.018,.748,floor+.317,floor+.340,.038,wood);
  face.ledge(door-.076,door+.076,floor+.006,floor+.327,.047,dark);
  face.panel(door-.064,door+.064,floor+.025,floor+.281,'#a38361','solid',.057);
  for(const j of [-.030,.030]){
    face.panel(door+j-.023,door+j+.023,floor+.148,floor+.260,'#8d9787','glass',.061);
    face.panel(door+j-.023,door+j+.023,floor+.051,floor+.124,'#927051','solid',.063);
  }
  face.ledge(door-.007,door+.007,floor+.124,floor+.150,.069,'#c8ae7c');

  const [dx,,dz]=face.point(door,0,.19);
  const stairs=yard(art,dx,dz,front.turn);
  const foot=stairs.grade(0,.097);
  for(let i=0;i<4;i++){
    const tread=(.097-i*.055);
    const height=Math.max(.023,(floor-foot)*(i+1)/4);
    stairs.box(0,tread,.422,.061,height,foot,'#d5c9af');
  }
  for(const side of [-.211,.211]){
    stairs.box(side,.114,.024,.029,.155,foot,'#8ba1a1');
    stairs.box(side,-.092,.024,.029,.155,floor-.024,'#8ba1a1');
    art.beam(stairs.point(side,.114,foot+.141),stairs.point(side,-.092,floor+.121),.015,'#a2b1ac');
  }
  const pots=[.054,.176,.296,.421,.550,.679,.965];
  for(const [i,t] of pots.entries()){
    const [x,,z]=face.point(t,0,.145);
    const y=art.floor(x,z),pot=yard(art,x,z,front.turn);
    pot.box(0,0,i===6?.120:.216,.139,.061,y,'#d4c4a5');
    pot.box(0,0,i===6?.129:.226,.147,.018,y+.057,'#e1d5b7');
    for(const u of [-.045,.035]){
      const [a,b]=pot.at(u,0);
      art.rock(a,b,.052,.112+(i%3)*.020,y+.078,i%2?'#7c8d5c':'#60744f',i);
    }
  }
  for(const t of [.22,.47,.69]){
    const [x,,z]=face.point(t,0,.11);
    art.glow(x,z,floor+.44,1.18,1.8);
  }
}

function* lastHouse(art:SiteArt) {
  const q=yard(art,-777.41,-332.71,.68);
  const y=q.grade(0,0)+.045;
  q.box(0,0,1.85,.96,.15,y-.10,'#795e4b');
  for(let i=0;i<15;i++)q.box(0,-.433+i*.062,1.84,.058,.021,y+.048,i%3===1?'#ad6f52':'#b67a58');
  q.box(-.48,-.289,.756,.42,.39,y+.065,'#c9bfa7');
  q.box(-.48,-.289,.804,.49,.037,y+.466,'#b6ab93');
  q.box(-.49,-.066,.48,.020,.235,y+.16,'#a9a890','glass');
  for(const u of [-.88,-.30,.36,.88]){
    q.box(u,.467,.031,.034,.28,y+.069,'#a08b55');
    q.box(u,-.43,.030,.030,.46,y+.075,'#a08b55');
    q.box(u,.40,.030,.030,.46,y+.075,'#a08b55');
  }
  q.box(0,.47,1.78,.034,.029,y+.32,'#a78a52');
  q.box(-.31,-.015,1.23,.95,.035,y+.551,'#c7b789','metal');
  for(const u of [-.61,-.29,.033,.37,.69])q.box(u,-.015,.019,.97,.028,y+.567,'#ac9a6f');
  art.beam(q.point(.22,.37,y+.535),q.point(.87,.37,y+.535),.013,'#8d7652');
  for(const u of [-.58,-.07,.50]){
    table(art,q,u,.24,y+.074);
    const [a,b]=q.at(u,.37);
    art.box(a,b,.045,.033,.042,y+.46,'#dfb881',q.angle,'lamp');
  }
  for(const [u,v] of [[-.81,.40],[.74,.39],[.78,-.40]])planter(art,...q.at(u,v),.078);
  art.tree(-778.41,-333.50,.91,'#71875c');
  art.tree(-778.25,-331.41,.88,'#627f56');
  art.glow(...q.at(0,.24),y+.38,2.8,6.3);
  const fasciaFace=walls(art,q.rectangle(-.31,-.015,1.23,.96))[2];
  word(fasciaFace,'LASTHOUSE',.5,y+.52,.023,cream,false,.025);
  yield;
}
function* aqeeq(art:SiteArt) {
  const [x,z]=index.aqeeq.pin,q=yard(art,x,z,.56),y=q.grade(0,0);
  q.box(0,-.16,.86,.36,.43,y,'#aba28b');
  q.box(0,.04,.90,.12,.101,y+.355,'#646955');
  q.box(0,.035,.67,.035,.18,y+.14,'#53574d','glass');
  q.box(0,.08,.59,.034,.025,y+.312,warm,'lamp');
  const face=walls(art,q.rectangle(0,.026,.90,.16))[2];
  word(face,'CAFE 555',.5,y+.403,.019,'#e7d7b8');
  q.box(0,.108,.73,.14,.063,y+.12,'#837a65');
  art.glow(...q.at(0,.2),y+.31,2.1,4.4);
  yield;
}

function* avasa(art:SiteArt) {
  // The wedge between the two service drives narrows to under one map
  // unit. A rotated bounding box overhangs the PACE forecourt here.
  const {parts:[{p}]}=survey.mekong;
  const levels=p.map(([x,z])=>art.floor(x,z)),low=Math.min(...levels),base=Math.max(...levels)+.03;
  const stone='#e4dfd5',glazing='#698795',top=base+4.04;
  art.prism(p,low-.11,base-low+.12,'#948e84','#b6ae9e');
  art.prism(p,base,4.04,stone,'#c8c4b9',[],'architectural');
  // The hotel drop-off is on the short northeast face. The long
  // southeast elevation follows the service lane alongside PACE.
  const faces=walls(art,p),front=edgeFacing(faces,.53,-.85);
  for(const [idx,face] of faces.entries()){
    const bays=Math.max(2,Math.round(face.length/.41));
    face.panel(.012,.988,base+.10,base+.84,'#375968','glass',.019);
    for(let bay=0;bay<bays;bay++){
      const a=(bay+.086)/bays,b=(bay+.914)/bays;
      face.panel(a,b,base+.14,base+.73,glazing,'glass',.027);
      if(face===front&&bay>=bays*.30&&bay<bays*.68)continue;
      for(let floor=0;floor<8;floor++){
        const h=base+.93+floor*.33;
        face.panel(a,b,h,h+.247,(bay+floor)%3?'#64818b':'#78939b','glass',.025);
        if((bay*5+floor*7+idx)%9===3)face.panel(a,b,h+.024,h+.217,warm,'window-light',.033);
      }
    }
    face.ledge(0,1,base+.83,base+.89,.075,stone);
    face.ledge(0,1,top-.07,top,.082,stone);
    yield;
  }
  // Stepped atrium overlooking the lobby. Balconies stay behind the gate.
  front.panel(.346,.701,base+.92,base+3.58,'#456472','glass',.044);
  for(const level of [1.00,1.65,2.30,2.95]){
    const h=base+level;
    front.ledge(.34,.707,h,h+.078,.175,stone);
    front.panel(.354,.696,h+.08,h+.18,'#819b99','glass',.164);
    for(const t of [.395,.66]){
      const [x,,z]=front.point(t,h,.113);
      art.rock(x,z,.078,.07,h+.13,'#617e50',level);
    }
  }
  // Glazed lobby and the dining directory on the outer lip of the portico.
  front.panel(.29,.71,base+.012,base+.66,'#293d40','glass',.045);
  for(const t of [.30,.398,.5,.602,.70])
    front.ledge(t-.005,t+.005,base+.012,base+.605,.068,'#b69762');
  for(const t of [.487,.513])
    front.ledge(t-.003,t+.003,base+.139,base+.257,.082,'#edcd8c');
  front.ledge(.22,.78,base+.612,base+.672,.40,stone);
  front.ledge(.305,.695,base+.465,base+.666,.407,'#392c27');
  front.panel(.31,.69,base+.47,base+.48,'#dbb067','metal',.414);
  facadeMark(front,'MEKONG',.5,base+.568,1.095,.144,.419,'#ffe3ac',true,null);
  facadeMark(front,'AVASA',.76,top-.207,.80,.197,.059,'#28475c',false);
  roofEdge(art,p,top+.024,'#eae3d9',.063);
  for(const [x,z] of [[-863.88,-466.95],[-863.49,-468.02],[-863.10,-469.09]]){
    art.box(x,z,.61,.82,.17,top,'#b2b0a6',-.342);
    art.cylinder(x,z,.237,.047,top+.17,'#6b7272',12);
  }
  const court=(t:number,depth:number):MapPoint=>{
    const [x,,z]=front.point(t,base,depth);
    return [x,z];
  };
  art.grade([court(0,.01),court(1,.01),court(1,1.26),court(.62,1.58),court(.23,1.21)],.047,'#c7bcab');
  art.path([court(.5,.04),court(.5,.84),[-860.96,-470.50],[-860.52,-470.68],[-859.85,-470.81]],.76,.06,'#aeaa9e');
  yield* buildFrontage(art,[
    [[-860.09,-470.08],[-859.78,-468.44],[-864.92,-464.21],[-865.78,-464.87],
      [-863.61,-470.81],[-862.77,-471.86],[-861.78,-472.29],[-860.87,-471.61]],
  ],{masonry:'#8c867d',cap:'#c9c2b1',iron:'#536664',base:.115,rail:.118,pitch:1.23,picketSpacing:.060});
  for(const t of [.244,.756]){
    const [x,,z]=front.point(t,base,.33);
    art.cylinder(x,z,.043,.612,base,'#dbd4c8',8);
    art.lamp(x,z,base+.542);
  }
  for(const [x,z] of [[-864.22,-465.06],[-864.75,-464.61],[-861.49,-467.23],[-860.45,-468.12]]){
    art.tree(x,z,.39,'#4a744a',true);
  }
}

function* raymond(art:SiteArt) {
  const [{p},{p:marker}]=survey.raymond.parts;
  const f=frame(p),q=yard(art,f.x,f.z,-f.angle),ground=q.grade(0,0),y=ground+.08;
  const stone='#b5a58e',cornice='#bbb39d';
  art.prism(p,ground-.20,.28,stone,'#c7bca5');
  for(const j of [-1,1])for(const i of [-.49,-.16,.16,.49])
    flutedColumn(art,...q.at(i,j*.36),y,.56,.045,stone,cornice);
  q.box(0,0,1.27,.95,.105,y+.54,'#a79b86');
  q.box(0,0,1.31,.984,.044,y+.65,cornice);
  q.box(0,0,1.19,.87,.086,y+.69,'#958a78');
  gable(art,q,0,0,1.29,.96,y+.72,.22,'#8e8373','#a3927d',.0);
  const [x,z]=middle(marker),base=art.floor(x,z),obelisk=yard(art,x,z,q.turn);
  obelisk.box(0,0,.42,.44,.115,base,'#a6987e');
  obelisk.box(0,0,.34,.35,.088,base+.113,'#8d806e');
  art.profile(x,z,base+.20,[[.19,0],[.13,.23],[.035,.76],[0,.83]],'#aca08b',4);
  obelisk.box(0,.133,.151,.023,.07,base+.40,'#454745');
  const path:Ring=[[f.x+.88,f.z+.88],[f.x+.48,f.z+.63],q.at(0,.50),[x+.17,z+.45]];
  art.path(path,.28,.028,'#b4a38c');
  art.uplight(...q.at(.69,.47),2.7,6);
  art.uplight(x-.11,z-.29,2.5,5);
  for(const [i,[u,v]] of [[.91,.64],[-.73,.45],[-.81,-.31],[.66,-.57]].entries()){
    const a=q.at(u,v);
    art.rock(...a,.09,.07,q.grade(u,v),'#949277',i);
  }
  yield;
}

function* haveli(art:SiteArt) {
  const [{p}]=survey.haveli.parts,f=frame(p),q=yard(art,f.x,f.z,-f.angle),floor=q.grade(0,0);
  const render='#b5a188',traces='#c8b296',moulding='#9d846d';
  art.prism(p,floor-.27,1.57,render,'#85796b');
  for(const face of walls(art,p)){
    const bays=Math.max(3,Math.round(face.length/.40));
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays;
      for(const storey of [.09,.43,.83]){
        doorOn(art,face,t,floor+storey,Math.min(.19,face.length/bays*.65),.26,traces,'#5c5043','pointed');
        face.ledge(t+.27/bays,t+.38/bays,floor+storey+.003,floor+storey+.29,.059,moulding);
      }
    }
    face.ledge(0,1,floor+.374,floor+.407,.079,moulding);
    face.ledge(0,1,floor+.765,floor+.795,.080,moulding);
    face.ledge(0,1,floor+1.23,floor+1.31,.106,traces);
    for(let i=0,n=Math.round(face.length/.16);i<n;i++){
      const [x,,z]=face.point((i+.5)/n,floor+1.31,.025);
      art.box(x,z,.06,.062,.095,floor+1.30,i%3===0?render:traces);
    }
  }
  for(const [i,[sx,sz]] of [[1,1],[-1,1],[1,-1],[-1,-1]].entries()){
    const [x,z]=q.at(sx*f.w*.435,sz*f.d*.417);
    art.cylinder(x,z,.101,1.47,floor,'#a98d75',10,.079);
    art.cylinder(x,z,.117,.074,floor+1.37,traces,10);
    art.cylinder(x,z,.065,.14,floor+1.44,render,10,.054);
    if(i===1||i===3)art.dome(x,z,.076,.137,floor+1.58,moulding);
  }
  const [x,z]=q.at(.53*f.w,-.11*f.d);
  art.tree(x,z,.72,'#748259');
  art.rock(...q.at(-.52*f.w,.42*f.d),.123,.14,q.grade(-.52*f.w,.42*f.d),'#a09573');
  yield;
}

function* mansion(art:SiteArt) {
  const [{p}]=survey.mehboob.parts,f=frame(p),q=yard(art,f.x,f.z,-f.angle),ground=q.grade(0,0),y=ground+.09;
  const wall='#9f9282',trim='#bcac96',roof='#887f70';
  art.prism(p,y-.34,.35,wall,'#988d7c');
  q.box(-f.w*.12,-f.d*.07,f.w*.55,f.d*.61,.89,y,wall);
  q.box(f.w*.28,-f.d*.06,f.w*.24,f.d*.43,.72,y,'#a49380');
  const colWidth=f.w*.66,front=f.d*.32;
  for(let i=0;i<6;i++){
    const u=colWidth*(i/5-.5);
    flutedColumn(art,...q.at(u,front),y,.59,.081,wall,trim);
    if(i===5)continue;
    const [x,z]=q.at(u+colWidth/10,front);
    art.beam(q.point(u,front,y+.49),[x,y+.70,z],.062,trim);
    art.beam([x,y+.70,z],q.point(u+colWidth/5,front,y+.49),.062,trim);
  }
  q.box(0,front,colWidth+.13,.18,.087,y+.67,trim);
  q.box(-f.w*.14,f.d*.056,f.w*.41,f.d*.58,.108,y+.83,roof);
  q.box(-f.w*.31,f.d*.045,.43,.43,1.13,y,wall);
  art.cylinder(...q.at(-f.w*.31,f.d*.045),.205,.081,y+1.07,trim,10);
  art.cylinder(...q.at(-f.w*.31,f.d*.045),.151,.142,y+1.15,roof,10,.100);
  for(const face of walls(art,q.rectangle(-f.w*.12,-f.d*.07,f.w*.55,f.d*.61))){
    for(const i of [.22,.50,.78])doorOn(art,face,i,y+.27,Math.min(.22,face.length*.19),.43,trim,'#5d594b','round');
    face.ledge(.04,.96,y+.78,y+.826,.048,trim);
  }
  for(const [i,v] of [[-.43,.32],[-.29,.49],[.41,.38],[.13,-.35],[.32,-.29]].entries()){
    const [x,z]=q.at(v[0]*f.w,v[1]*f.d);
    art.rock(x,z,.11+i*.014,.11,art.floor(x,z),'#7c805b',i*2.3);
  }
  yield;
}

type Builder=(art:SiteArt)=>Generator;
const storefrontBuilders=Object.fromEntries((Object.keys(store) as StorefrontKey[])
  .map(key=>[`saved:${key}`,(art:SiteArt)=>food(art,key)])) as Record<`saved:${StorefrontKey}`,Builder>;

export const savedPlaceBuilders={
  ...storefrontBuilders,
  'saved:uday':uday,'saved:kohler':kohler,
  'saved:mazuri':mazuri,
  'saved:lastHouse':lastHouse,'saved:aqeeq':aqeeq,'saved:mekong':avasa,
  'saved:league':league,'saved:raymond':raymond,'saved:haveli':haveli,'saved:mehboob':mansion,
} satisfies Record<`saved:${Key}`,Builder>;
