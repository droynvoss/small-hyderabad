import type { MapPoint } from './transit-data';
import { frame, middle, type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { doorOn, flutedColumn, gable, yard, type Yard } from './heritage-district-kit';
import index from './saved-place-index.json';
import data from './saved-place-survey.json';

type Key=keyof typeof index;
type Part={p:Ring;h:number};
const survey=data as unknown as Record<Key,{parts:Part[];street?:MapPoint}>;
const warm='#d5b07c',darkGlass='#536a6c',cream='#e9d9bf';

type StorefrontKey='golmorich'|'gopal'|'milk'|'mama'|'haiku'|'uday'|'roys'|'ice'|'sama'|'alWadi'|'moya'|'paasa'|'southIndiaMall'|'korea';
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
  uday:{title:'UDAY CAFE',wall:'#cfbd9d',trim:'#866349',sign:'#f0dcb1',roof:'#a69a81',style:'counter'},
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
  const front=edgeFacing(faces,...(street??[0,1]));
  for(const face of faces){
    if(face.length<.38)continue;
    const n=Math.max(1,Math.round(face.length/.48));
    for(let l=0;l<floors;l++){
      if(l===level&&face===front&&e.style!=='shutter')continue;
      const step=part.h/floors,low=y+l*step;
      face.ledge(0,1,low+.059,low+.083,.032,e.wall);
      shopWindows(face,.02,.98,low,step,n,e.wall);
    }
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
  const {parts:[part],street}=survey.mekong;
  const f=frame(part.p),q=yard(art,f.x,f.z,-f.angle),base=q.grade(0,0);
  const shell='#dfdcd2', glazing='#728b91';
  const w=f.w,d=f.d,opening=w*.34;
  art.prism(part.p,base-.24,1.10,shell,glazing);
  q.box(0,0,w*.94,d*.91,.55,base+.84,glazing,'glass');
  for(const s of [-1,1]){
    q.box(s*w*.355,0,w*.23,d*.89,2.89,base+.84,shell);
    q.box(s*w*.355,d*.446,w*.212,.029,2.12,base+1.17,glazing,'glass');
    q.box(s*w*.355,-d*.446,w*.212,.029,2.12,base+1.17,'#73888a','glass');
    for(let f=0;f<7;f++){
      const high=base+1.21+f*.325;
      q.box(s*w*.355,d*.449,w*.213,.034,.104,high,f%3?warmedGlazing(f):warm,f%3?'glass':'lamp');
      q.box(s*w*.355,d*.455,w*.22,.05,.029,high+.13,shell);
    }
  }
  q.box(0,0,w*.94,d*.89,.43,base+3.62,shell);
  q.box(0,-d*.332,opening,d*.16,2.36,base+1.31,'#93a39c','glass');
  const depth=d*.69;
  for(const level of [1.20,1.86,2.60,3.27]){
    q.box(0,d*.316,opening,depth*.23,.10,base+level,'#cfcbb9');
    q.box(0,d*.392,opening*.93,.056,.046,base+level+.10,'#7a8c66');
    for(const u of [-opening*.28,opening*.26]){
      const [x,z]=q.at(u,d*.358);
      art.rock(x,z,.15,.11,base+level+.13,'#71895b',level);
    }
  }
  const front=edgeFacing(walls(art,q.rectangle(0,0,w*.94,d*.89)),...(street??[0,1]));
  fascia(front,'AVASA',.72,base+3.81,.30,.93,'#656c68');
  front.ledge(.28,.73,base+.37,base+.56,.30,shell);
  fascia(front,'MEKONG',.505,base+.492,.28,.73,'#e5d4b3');
  for(const t of [.36,.64]){
    const [x,,z]=front.point(t,base,.42);
    art.glow(x,z,base+.53,3.6,8.3);
  }
  yield;
}
function warmedGlazing(level:number) {
  return ['#7a9296','#88a2a3','#68828a'][level%3];
}

function* sarath(art:SiteArt) {
  const {parts:[part],street}=survey.sarath;
  const f=frame(part.p),y=art.floor(f.x,f.z);
  const faces=walls(art,part.p),main=edgeFacing(faces,...(street??[1,.5]));
  art.prism(part.p,y-.37,part.h+.37,'#748082','#a9a9a0');
  roofEdge(art,part.p,y+part.h+.038,'#aaa99f',.101);
  const grey=['#788285','#a8afaa','#585f63','#919b98','#b8bcb2','#687578'];
  for(const [k,face] of faces.entries()){
    if(face.length<.34)continue;
    const mosaic=face===main||face.nx*main.nx+face.nz*main.nz>.35;
    const n=Math.max(1,Math.round(face.length/(mosaic?.37:.74)));
    for(let i=0;i<n;i++)for(let h=0;h<9;h++){
      const a=(i+.04)/n,b=(i+.96)/n,low=y+1.17+h*.302;
      face.panel(a,b,low,low+.293,grey[(i*13+h*17+i*h*3+k)%grey.length],'solid',.020);
    }
    face.ledge(0,1,y+.73,y+.85,.112,'#c8c7b9');
    face.ledge(0,1,y+1.14,y+1.21,.079,'#89928e');
    shopWindows(face,.025,.975,y+.035,.79,Math.max(2,Math.round(face.length/.46)),'#8b9691');
    face.ledge(0,1,y+3.97,y+4.03,.047,'#a7aaa0');
    yield;
  }
  const entryWidth=Math.min(.83,6.2/main.length);
  main.ledge(.50-entryWidth/2,.50+entryWidth/2,y+.72,y+.86,.50,'#c0bfaf');
  main.panel(.12,.88,y+2.11,y+3.33,'#747580','solid',.044);
  main.panel(.14,.86,y+2.16,y+3.29,'#617e82','glass',.049);
  fascia(main,'SARATH CITY',.5,y+2.79,.14,.86,'#ebe2cb',true);
  fascia(main,'CAPITAL MALL',.5,y+2.56,.14,.86,'#d9c7aa');
  fascia(main,'AMB CINEMAS',.5,y+1.55,.15,.85,'#e0c7a9');
  for(const [i,t] of [.19,.34,.51,.68,.82].entries()){
    const [a,,b]=main.point(t,y,.61);
    art.glow(a,b,y+.75,3.3,7.4);
    if(i%2===0)art.tree(a,b,.83,'#6c8a64',true);
  }
  for(const u of [-.26,.0,.26])equipment(art,f,f.w*u,-f.d*.13,f.w*.17,f.d*.15,y+part.h,.22);
}

function courtAt(art:SiteArt,x:number,z:number,turn:number) {
  const q=yard(art,x,z,turn),width=2.8,length=1.8;
  art.grade(q.rectangle(0,0,width+.17,length+.16),.025,'#797b73');
  art.grade(q.rectangle(0,0,width,length),.034,'#658d9b');
  for(const s of [-1,1]){
    art.grade(q.rectangle(s*.99,0,.68,1.22),.041,'#9f685f');
    art.path([q.at(s*.99,-length*.45),q.at(s*.99,length*.45)],.020,.048,cream);
  }
  art.path([q.at(-width*.47,0),q.at(width*.47,0)],.022,.048,cream);
  for(const s of [-1,1])for(const t of [-1,1]){
    const u=s*width/2,v=t*length/2;
    q.box(u,v,.04,.05,.48,q.grade(u,v),'#555e58');
  }
  for(const s of [-1,1]){
    const y=q.grade(s*1.23,0);
    q.box(s*1.23,0,.032,.032,.42,y,'#666c66');
    q.box(s*1.17,0,.024,.18,.11,y+.29,'#c2beb2');
  }
  return q;
}

function* league(art:SiteArt) {
  const part=survey.league.parts[0];
  const f=frame(part.p),y=art.floor(f.x,f.z);
  art.prism(part.p,y-.25,part.h+.25,'#736e63','#aa9480');
  const front=edgeFacing(walls(art,part.p),-1,-1);
  front.ledge(.05,.95,y+.47,y+.57,.29,'#625d58');
  fascia(front,'THE LEAGUE',.5,y+.53,.08,.92,cream);
  shopWindows(front,.06,.94,y+.04,.43,3,'#786957');
  const q=courtAt(art,-1359.19,-117.55,-.435);
  for(const s of [-1,1]){
    const [x,z]=q.at(s*1.52,-1.01);
    poleLight(art,x,z,.76);
  }
  for(const [i,color] of ['#a65b59','#5f8694','#d5b584','#7f8274'].entries()){
    front.panel(.06+i*.22,.28+i*.22,y+.57,y+.66,color,'solid',.019);
  }
  yield;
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
  'saved:mazuri':mazuri,
  'saved:lastHouse':lastHouse,'saved:aqeeq':aqeeq,'saved:mekong':avasa,'saved:sarath':sarath,
  'saved:league':league,'saved:raymond':raymond,'saved:haveli':haveli,'saved:mehboob':mansion,
} satisfies Record<`saved:${Key}`,Builder>;
