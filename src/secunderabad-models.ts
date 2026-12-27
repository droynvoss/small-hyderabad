import { districtGrounds } from './district-grounds';
import bhavanGrounds from './hyderabad-bhavan-grounds.json';
import { retainedBlock } from './secunderabad-blocks';
import { estateGate, estateWall } from './estate-boundary';
import { pointInPolygon } from './geo.mjs';
import { clock, cross, doorOn, flutedColumn, gable, motorbike, wideSteps, yard, type Yard } from './heritage-district-kit';
import { facadeMark, edgeFacing, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { exterior, frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { SecunderabadKey } from './secunderabad-sites';
import { secunderabadContextBuilders } from './secunderabad-additions-models';
import survey from './secunderabad-survey.json';
import {buildMondaMarket} from './monda-market-model';

type Part = {id:string;p:Ring;h:number};
type Block = Part & {f:MapPoint;k:'shop'|'office'|'house'};
type Crossing = {p:MapPoint;angle:number;w:number};
const sites=survey.sites as Record<keyof typeof survey.sites,Part[]>;
const grounds=survey.grounds as Record<keyof typeof survey.grounds,Ring>;
const zones=survey.zones as {buildings:Block[];paving:Ring[];crossings:Crossing[]}[];
const white='#e4ddcd';
const glass='#566e73';
const leaf='#657a50';
const awnings=['#a17857','#6f8580','#a66b60','#698093','#9f9464','#a17871'];
const wallsColor=['#c3b7a3','#c9c1af','#c5b4aa','#b9beb0','#b8b5a9','#c8bfa9'];

function gradeLamp(art:SiteArt,face:Wall,t:number,offset:number,range=3.2,power=9) {
  const [x,,z]=face.point(t,0,offset);
  art.uplight(x,z,range,power);
}

function gradePath(art:SiteArt,points:Ring,width:number,color='#b4aa96') {
  art.path(points,width,.138,color);
}

function sign(face:Wall,text:string,t:number,y:number,w:number,color:string,background:string,depth:number) {
  const width=Math.min(w,face.length*.45);
  face.ledge(t-width/face.length,t+width/face.length,y-.124,y+.124,depth,background);
  word(face,text,t,y,Math.min(.039,width*1.84/(text.length*4)),color,false,depth+.007,'lamp');
}

function shop(face:Wall,base:number,bays:number,seed:number) {
  for(let b=0;b<bays;b++){
    const a=(b+.05)/bays,end=(b+.94)/bays,mid=(a+end)*.5;
    const color=awnings[(b+seed)%awnings.length];
    const active=(b+seed)%4!==2;
    face.panel(a,end,base+.025,base+.25,active?'#595854':'#878879','solid',.018);
    face.panel(a+.025/bays,end-.04/bays,base+.084,base+.235,active?'#baa27e':'#8b887d',active?'lamp':'metal',.031);
    face.ledge(a,end,base+.256,base+.291,.13,color);
    face.panel(a,end,base+.303,base+.367,color,'solid',.029);
    face.panel(a,mid,base+.323,base+.333,'#dac7a6','solid',.036);
    if(active)face.ledge(a,end,base+.042,base+.062,.065,'#8b887b');
  }
}

function* streetBlock(art:SiteArt,index:number) {
  const {buildings,paving,crossings}=zones[index];
  for(const [i,[a,b]] of paving.entries()){
    gradePath(art,[a,b],.21,i%8===0?'#bfb6a4':'#b3ad9d');
    if(i%65===0)yield;
  }
  for(const {p,angle,w} of crossings){
    const s=yard(art,...p,angle);
    for(let i=-3;i<=3;i++)art.grade(s.rectangle(0,i*w*.119,.24,w*.067),.164,'#e1d9c2');
    for(const side of [-1,1]){
      const [x,z]=s.at(-.22,side*(w*.5+.15)),y=art.floor(x,z);
      art.cylinder(x,z,.016,.43,y,'#6d746c',5);
      art.box(x,z,.06,.059,.105,y+.40,'#505b55',s.angle);
      art.box(x,z-.032,.03,.016,.028,y+.474,'#bd8259',s.angle,'lamp');
    }
  }
  for(const [i,b] of buildings.entries()){
    if(!retainedBlock(index,i))continue;
    const f=frame(b.p), y=art.floor(f.x,f.z)-.044, h=b.h+.22, top=y+h, faces=walls(art,b.p);
    const front=edgeFacing(faces,b.f[0]-f.x,b.f[1]-f.z);
    const color=wallsColor[(i+index*3)%wallsColor.length], trim=i%4===0?'#a39b8a':'#d4cbb8';
    art.prism(b.p,y,h,color,i%4===0?'#a8a194':'#b5ac9b');
    if(f.w>.9&&f.d>.50&&pointInPolygon(f.x,f.z,b.p)){
      const tank=f.at(f.w*.14,f.d*.17);
      if(pointInPolygon(...tank,b.p))art.cylinder(...tank,.091,.116,top+.019,i%3===0?'#535a57':'#736f63',7);
      if(f.d>1.25&&f.w>2.1&&i%3!==1)equipment(art,f,0,0,.49,.32,top,.127);
    }
    for(const face of faces){
      if(face.length<.34)continue;
      face.ledge(0,1,top-.041,top+.035,.039,trim);
      const bays=Math.min(12,Math.max(1,Math.round(face.length/.43)));
      const tall=b.k==='office', levels=Math.min(10,Math.max(1,Math.round((h-.35)/.33)));
      if(b.k==='shop'&&face===front)shop(face,y+.12,bays,i);
      if(face!==front&&face.length<.68)continue;
      for(let floor=0;floor<levels;floor++){
        const bottom=y+.376+floor*(h-.39)/levels;
        const high=Math.min(top-.069,bottom+(tall?.23:.138));
        if(high<=bottom)continue;
        for(let bay=0;bay<bays;bay++){
          const a=(bay+.14)/bays,end=(bay+.84)/bays,lit=(i+floor*3+bay*5)%11===1;
          face.panel(a,end,bottom,high,lit?'#c8a379':glass,lit?'lamp':'glass',.021);
          if(face===front&&!tall&&(i+bay)%3===0){
            face.ledge(a-.04/bays,end+.04/bays,bottom-.053,bottom-.022,.112,trim);
            face.panel(a-.02/bays,end+.02/bays,bottom-.014,bottom+.019,'#7c8178','metal',.10);
          }else face.ledge(a-.03/bays,end+.03/bays,bottom-.028,bottom-.01,.035,trim);
        }
      }
    }
    if(i%5===0)yield;
  }
  if(index===2){
    const park=grounds.rathifile;
    for(const [x,z] of exterior(park).filter((_,i)=>i%2===0)){
      const [u,v]=middle(park);
      art.tree(x*.78+u*.22,z*.78+v*.22,.76,leaf);
    }
  }
  if(index===3){
    const circle=grounds.rotary;
    art.grade(circle,.112,'#7d875c');
    const [x,z]=middle(circle);
    for(const a of [0,2.1,4.3])art.tree(x+Math.cos(a)*.61,z+Math.sin(a)*.49,.39,'#8b915e');
  }
}

function fence(art:SiteArt,outline:Ring,gates:Set<number>,paint:string) {
  const perimeter=exterior(outline);
  for(const [i,a] of perimeter.entries()){
    const b=perimeter[(i+1)%perimeter.length];
    const n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.38));
    let last:MapPoint|undefined;
    for(let j=0;j<=n;j++){
      const t=j/n,p:MapPoint=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
      const skip=gates.has(i)&&Math.abs(t-.5)<.31;
      if(skip){last=undefined;continue;}
      const y=art.floor(...p);
      if(last){
        const y0=art.floor(...last);
        art.beam([p[0],y+.131,p[1]],[last[0],y0+.131,last[1]],.048,paint,.105);
        art.beam([p[0],y+.31,p[1]],[last[0],y0+.31,last[1]],.019,'#677563');
      }
      art.box(...p,.051,.051,j===0?.36:.30,y+.075,j===0?paint:'#677563');
      last=p;
    }
  }
}

function* clockTower(art:SiteArt) {
  const groundsRing=grounds.clock, x=356.35,z=-399.65,s=yard(art,x,z,-.14),y=s.grade(0,0);
  art.grade(groundsRing,.117,'#7a8d5f');
  fence(art,groundsRing,new Set([4,10]),'#a1917f');
  const walk=oval(x,z,2.0,1.63,30,-.2);
  art.grade(walk,.125,'#bcb099');
  gradePath(art,[[356.7,-396.3],[356.37,-398.13],[356.35,-399.65]],.52,'#bdb29d');
  gradePath(art,[[350.42,-400.68],[352.42,-400.66],[355.0,-400.40]],.60,'#bdb29d');
  gradePath(art,[[356.93,-404.75],[356.7,-402.5],[356.4,-400.58]],.53,'#bdb29d');
  for(const [w,d,h,at,c] of [[1.46,1.46,.115,0,'#9c8d78'],[1.24,1.24,.155,.11,'#a99a86'],
    [1.01,1.01,.34,.22,'#8d8275'],[1.04,1.04,.10,.54,'#d5c5ae'],[.85,.85,2.28,.63,'#817d74'],
    [1.05,1.05,.086,2.82,'#d6c8b4'],[.97,.97,.53,2.9,'#c8bbab'],[1.13,1.12,.10,3.425,'#e0d4bd']] as const){
    s.box(0,0,w,d,h,y+at,c);
  }
  const shaft=s.rectangle(0,0,.853,.853), faceRing=s.rectangle(0,0,.975,.975);
  for(const face of walls(art,shaft)){
    for(let row=0;row<24;row++){
      const base=y+.66+row*.087;
      const n=4;
      for(let i=0;i<n;i++){
        const a=(i+(row%2?.11:.025))/n, end=Math.min(.983,(i+(row%2?1.075:.948))/n);
        face.panel(a,end,base,base+.076,['#8c8275','#928678','#827c74','#9c9081'][(i+row*3)%4],'solid',.008);
      }
    }
    for(const t of [.13,.87])face.ledge(t-.026,t+.026,y+.70,y+2.80,.024,'#9a9180');
    doorOn(art,face,.5,y+1.35,.12,.45,'#a49a86','#545853','round');
  }
  for(const face of walls(art,faceRing)){
    face.ledge(.09,.91,y+2.93,y+3.37,.028,white);
    clock(art,face,.5,y+3.16,.165,.053);
  }
  for(const u of [-.32,.32])for(const v of [-.32,.32])
    s.box(u,v,.154,.154,.35,y+3.48,'#d5cbbc');
  s.box(0,0,.24,.24,.24,y+3.51,'#776b58');
  gable(art,s,0,0,1.0,1.0,y+3.82,.20,'#9c9c8c','#93978b',.47);
  art.cylinder(x,z,.028,.128,y+4.014,'#716653',6,.012);
  for(const [u,v] of [[-.87,-.64],[.86,-.58],[.9,.66],[-.77,.70]])art.uplight(...s.at(u,v),4.7,8.5);
  for(const [u,v] of [[-2.0,-2.1],[-1.4,2.0],[1.14,2.7],[1.16,-3.9],[-3.0,-2.15],[-4.53,.46],[-4.2,-.99]]){
    const [a,b]=s.at(u,v);
    if(pointInPolygon(a,b,groundsRing))art.tree(a,b,1.07,leaf);
  }
  for(const [u,v] of [[-.75,1.22],[.89,1.19],[.83,-1.11],[-.81,-1.16]]){
    const [a,b]=s.at(u,v);
    art.cylinder(a,b,.115,.102,art.floor(a,b)+.10,'#a78469',8,.151);
    art.rock(a,b,.15,.14,art.floor(a,b)+.18,'#65764d');
  }
  yield;
}

function* john(art:SiteArt) {
  const p=sites.john[0].p;
  const s=yard(art,439.89,-419.77,.166), y=s.grade(0,0);
  const building='#d8d0bd', cornice='#e4dcca', roof='#8c6557';
  art.grade(s.rectangle(.07,.03,3.69,4.61),.106,'#c1b49e');
  art.prism(p,y-.067,1.116,building,'#a2846d');
  gable(art,s,0,-.01,1.53,3.68,y+1.052,.31,roof,'#7d5e53');
  gable(art,s,0,.045,3.25,1.48,y+1.052,.30,roof,'#816055');
  for(const face of walls(art,p)){
    const n=Math.max(1,Math.round(face.length/.54));
    face.ledge(0,1,y+.875,y+.92,.054,'#c6bba6');
    face.ledge(0,1,y+.972,y+1.074,.09,cornice);
    face.ledge(0,1,y+.006,y+.096,.057,'#b8aa94');
    if(face.length<.39)continue;
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      const w=Math.min(.31,.61*face.length/n);
      doorOn(art,face,t,y+.17,w,.569,'#cbc0ac','#59625a','round',(i+n)%3===2);
      const [x,,z]=face.point((i+.084)/n,y,.045);
      art.box(x,z,.063,.063,.73,y+.12,cornice);
    }
  }
  const column=s.rectangle(0,-1.92,.49,.48);
  art.prism(column,y-.043,1.62,building,cornice);
  for(const face of walls(art,column)){
    face.ledge(0,1,y+1.13,y+1.23,.044,cornice);
    doorOn(art,face,.5,y+1.28,.17,.31,cornice,'#58635d','round');
    face.ledge(0,1,y+1.63,y+1.68,.055,cornice);
  }
  const [tx,tz]=s.at(0,-1.92);
  art.dome(tx,tz,.285,.20,y+1.68,'#82857b',false);
  art.cylinder(tx,tz,.046,.083,y+1.865,'#77766a',7,.024);
  cross(art,s,0,-1.92,y+1.946,.17,'#625d50');
  for(const u of [-.73,-.17,.42,.94]){
    const v=2.05;
    flutedColumn(art,...s.at(u,v),y+.025,.72,.071,cornice);
  }
  s.box(.10,1.86,2.05,.58,.14,y+.754,cornice);
  wideSteps(art,s,.05,2.55,1.23,.104,.25,y-.027,'#a69a87',4);
  const front=[s.at(-.62,2.72),s.at(.8,2.72)];
  const side=[s.at(-3.63,.65),s.at(-3.34,-.45)];
  const north=[side[1],s.at(-2.8,-1.93),s.at(-2.2,-2.46),s.at(4,-2.46),s.at(4,2.72),front[1]];
  const south=[front[0],s.at(-4.12,2.72),side[0]];
  art.grade([...north,...south],.068,'#839268');
  estateWall(art,north,true);
  estateWall(art,south,true);
  estateGate(art,front,'ST JOHN THE BAPTIST');
  estateGate(art,side);
  yield;
  gradePath(art,[s.at(.08,2.967),s.at(.08,2.3)],.87);
  gradePath(art,[s.at(-3.76,.01),s.at(-2.41,.05),s.at(-1.53,.05)],.46);
  gradePath(art,[s.at(-2.41,.05),s.at(-2.41,1.39),s.at(-1.47,2.25),s.at(2.84,2.25),s.at(2.84,1.27)],.29);
  const hall=s.rectangle(2.84,-.19,1.42,2.98),base=s.grade(2.84,-.19)+.074;
  art.prism(hall,base-.12,.605,building,cornice);
  gable(art,yard(art,...s.at(2.84,-.19),s.turn+Math.PI/2),0,0,3.11,1.54,base+.49,.22,roof,'#81594a');
  for(const face of walls(art,hall)){
    const count=face.length>2?6:3;
    face.ledge(0,1,base+.431,base+.495,.057,cornice);
    for(let i=0;i<count;i++)doorOn(art,face,(i+.5)/count,base+.066,.213,.307,cornice,'#546464','round',i%3===1);
  }
  for(const u of [2.28,2.61,3.06,3.4])flutedColumn(art,...s.at(u,1.55),base,.386,.034,cornice);
  s.box(2.84,1.46,1.54,.39,.056,base+.385,cornice);
  for(const [u,v] of [[-2.02,-1.52],[-1.27,-1.94],[-3.25,1.51],[-3.54,2.18],[-2.53,2.08],
    [-1.9,1.19],[1.45,-1.88],[1.57,1.41],[3.58,2.02]]){
    art.tree(...s.at(u,v),1.09+Math.abs(u)*.084,leaf,v<0&&u>-2);
  }
  for(const [u,v] of [[-2.99,-.38],[-2.07,1.67],[-1.13,2.03],[1.2,2.02],[3.41,1.79]])
    poleLight(art,...s.at(u,v),.48);
  art.uplight(...s.at(.80,-2.29),4.55,14);
  art.uplight(...s.at(-1.85,.51),3.4,8.5);
  yield;
}

function sirAlec(art:SiteArt,s:Yard,u:number,v:number) {
  const f=yard(art,...s.at(u,v),s.turn),y=f.grade(0,0)+.107;
  const size=1, loco='#514b40', black='#383c38', piping='#bb9a59';
  f.box(0,0,1.77,.72,.064,y,'#a89e8b');
  for(let i=-7;i<=7;i++)f.box(i*.107,0,.033,.44,.018,y+.064,'#837462');
  for(const a of [-.145,.145])f.box(0,a,1.56,.028,.036,y+.082,'#565950');
  f.box(0,0,1.20*size,.37*size,.14,y+.15,'#6d403b');
  f.box(-.40*size,0,.37*size,.31*size,.38,y+.22,black);
  f.box(-.40*size,0,.41*size,.40*size,.043,y+.57,black);
  for(const side of [-1,1]){
    f.box(-.402*size,side*.159*size,.144,.020,.132,y+.428,'#9a9279');
    for(let i=0;i<5;i++){
      const x=(i-2)*.222*size,r=i===0||i===4?.083:.109;
      art.taperedRod(f.point(x,side*.184*size,y+.166),f.point(x,side*.221*size,y+.166),r,r,black,12);
      art.taperedRod(f.point(x,side*.218*size,y+.166),f.point(x,side*.232*size,y+.166),r*.65,r*.65,piping,9);
    }
    art.beam(f.point(-.37*size,side*.244*size,y+.144),f.point(.38*size,side*.244*size,y+.182),.021,'#b9ab91');
    f.box(.04,side*.187*size,.37,.025,.091,y+.33,'#7b403a');
  }
  art.taperedRod(f.point(-.27,0,y+.39),f.point(.55*size,0,y+.39),.132*size,.123*size,loco,16);
  art.taperedRod(f.point(.54*size,0,y+.39),f.point(.565*size,0,y+.39),.123*size,.117*size,'#69726c',14);
  const [sx,sz]=f.at(.375*size,0);
  art.cylinder(sx,sz,.053,.165,y+.47,black,12,.043);
  art.cylinder(sx,sz,.065,.025,y+.63,'#58574d',12,.066);
  f.box(.57*size,0,.033,.102,.094,y+.468,'#e1c18a','lamp');
  art.glow(...f.at(.54*size,-.40),y+.54,2.2,8.6);
  for(const [a,b] of [[-.46,.31],[.41,.29],[-.35,-.34],[.38,-.33]]){
    const [x,z]=f.at(a,b);
    art.box(x,z,.060,.058,.032,y+.08,'#deb77f',f.angle,'lamp');
    art.glow(x,z,y+.17,1.7,2.1);
  }
}

function yp2508(art:SiteArt,s:Yard,u:number,v:number) {
  const f=yard(art,...s.at(u,v),s.turn),y=f.grade(0,0)+.115;
  const iron='#353b36',green='#487251',red='#953e44',gold='#c3a462',steel='#aaa69a';
  f.box(-.18,0,2.40,.67,.064,y,'#b1a996');
  for(let j=-11;j<=11;j++)f.box(-.16+j*.099,0,.027,.445,.023,y+.064,'#7a6e60');
  for(const z of [-.137,.137])f.box(-.16,z,2.28,.023,.026,y+.082,'#5a6059');
  f.box(.25,0,1.42,.34,.105,y+.17,iron);
  f.box(-.935,0,.69,.36,.302,y+.223,green);
  f.box(-.935,0,.70,.375,.09,y+.223,red);
  f.box(-.935,0,.66,.325,.039,y+.516,iron);
  f.box(-.490,0,.275,.38,.374,y+.217,green);
  f.box(-.490,0,.32,.425,.054,y+.578,iron);
  art.taperedRod(f.point(-.37,0,y+.405),f.point(.83,0,y+.405),.155,.122,iron,18);
  for(let i=0;i<6;i++){
    const x=-.29+i*.178,r=.162-i*.004;
    art.taperedRod(f.point(x,0,y+.405),f.point(x+.016,0,y+.405),r,r,gold,16);
  }
  for(const z of [-.198,.198]){
    f.box(-.501,z,.139,.025,.109,y+.42,'#79877d','glass');
    f.box(-.932,z,.64,.012,.018,y+.316,gold);
    f.box(.772,z*.8,.29,.038,.18,y+.365,red);
    f.box(.772,z*.90,.26,.015,.013,y+.456,gold);
    const side=Math.sign(z);
    for(const [x,r] of [[-.37,.081],[-.20,.142],[.09,.142],[.38,.142],[.665,.064],[.798,.064],[-1.14,.077],[-.96,.077],[-.79,.077]]){
      art.taperedRod(f.point(x,z*.94,y+.099+r),f.point(x,z*1.24,y+.099+r),r,r,iron,14);
      art.taperedRod(f.point(x,z*1.2,y+.099+r),f.point(x,z*1.29,y+.099+r),r*.69,r*.69,steel,11);
    }
    art.beam(f.point(-.206,side*.262,y+.211),f.point(.66,side*.262,y+.17),.031,steel);
    art.beam(f.point(-.27,side*.163,y+.309),f.point(.66,side*.133,y+.331),.013,gold);
  }
  const [x,z]=f.at(.62,0);
  art.cylinder(x,z,.058,.107,y+.506,iron,12,.042);
  art.cylinder(x,z,.074,.031,y+.602,iron,12,.067);
  f.box(.94,0,.054,.163,.038,y+.491,'#e1c591','lamp');
  for(const a of [-.88,.095,.73]){
    f.box(a,-.305,.07,.07,.035,y+.111,'#c47497','lamp');
    art.glow(...f.at(a,-.305),y+.17,1.46,4.2);
  }
}

function* railNilayam(art:SiteArt) {
  const {p}=sites.nilayam[0],f=frame(p),s=yard(art,f.x,f.z,-f.angle),y=art.floor(f.x,f.z)-.06;
  const faces=walls(art,p), face=edgeFacing(faces,-1,-.15);
  art.prism(p,y,2.96,'#b4ac97','#9b9b8e');
  for(const edge of faces){
    const bays=Math.max(4,Math.round(edge.length/.41));
    for(let row=0;row<7;row++){
      const floor=y+.233+row*.381;
      edge.ledge(0,1,floor-.037,floor+.016,.097,'#c0b8a6');
      for(let i=0;i<bays;i++){
        const on=(i*5+row*3)%17===4;
        edge.panel((i+.22)/bays,(i+.84)/bays,floor+.09,floor+.292,on?'#c3a073':glass,on?'lamp':'glass',.033);
        edge.ledge((i+.09)/bays,(i+.195)/bays,floor,floor+.36,.055,'#b0a995');
      }
    }
    yield;
  }
  for(const part of sites.nilayam.slice(1)){
    const g=frame(part.p),base=art.floor(g.x,g.z);
    art.prism(part.p,base-.035,part===sites.nilayam[1]?2.8:.90,'#aca792','#9ba195');
    roofEdge(art,part.p,base+(part===sites.nilayam[1]?2.78:.89),'#bfb8a5',.049);
  }
  const core=.55;
  face.ledge(core-.075,core+.075,y-.028,y+3.23,.31,'#9eabac');
  for(let i=0;i<8;i++){
    const h=y+.105+i*.359;
    face.panel(core-.061,core+.061,h,h+.30,i%3===0?'#9eb0ac':'#587278','glass',.321);
    face.ledge(core-.068,core+.068,h-.027,h+.028,.363,'#bbb9a7');
    for(const t of [core-.056,core,core+.056])face.panel(t-.004,t+.004,h,h+.33,'#bcc1b2','solid',.344);
  }
  sign(face,'RAIL NILAYAM',core,y+3.147,1.18,'#e1d9bc','#667a7b',.383);
  const [ax,,az]=face.point(core,y,-.14);
  art.cylinder(ax,az,.033,.82,y+3.11,'#7a7463',8,.013);
  art.box(ax,az,.064,.064,.061,y+3.90,'#d89573',0,'lamp');
  const [px,,pz]=face.point(.48,y,3.11);
  const garden=yard(art,px,pz,s.turn);
  const patio=oval(px,pz,1.7,1.14,24,s.angle);
  art.grade(patio,.123,'#788956');
  sirAlec(art,garden,0,0);
  gradePath(art,[[px-1.4,pz-1.0],[px,pz-.82],[px+1.30,pz-.69]],.27);
  for(const t of [.13,.31,.6,.84]){
    gradeLamp(art,face,t,1.03,4.5,11);
    const [x,,z]=face.point(t,y,1.77);
    art.tree(x,z,.93,'#76835a',t>.7);
  }
  for(const t of [.19,.64,.76,.88]){
    const [x,,z]=face.point(t,y,2.78);
    poleLight(art,x,z,.51);
  }
  yield;
}

function* bhavan(art:SiteArt) {
  districtGrounds(art,bhavanGrounds);
  yield;
  // The long southwest elevation adjoins the covered parking. The projecting
  // centre of the northeast side is an open drop-off, not a full-height wing.
  const outline=sites.bhavan[0].p;
  const p=[outline[1],outline[2],outline[3],outline[4]];
  const f=frame(p),y=art.floor(f.x,f.z)-.049;
  const faces=walls(art,p),front=edgeFacing(faces,.811,-.585);
  const q=yard(art,(p[1][0]+p[2][0])/2,(p[1][1]+p[2][1])/2,-f.angle);
  const ivory='#f0e6d4',mint='#b2d0b9',blue='#253758',trim='#d69360';
  art.prism(p,y,1.43,ivory,'#dbd7ca');
  for(const face of faces){
    const bays=face===front?20:Math.max(1,Math.round(face.length/.56));
    for(let row=0;row<3;row++){
      const at=y+.133+row*.409;
      for(let i=0;i<bays;i++){
        if(face===front&&i>=8&&i<12)continue;
        const lit=(i+row*2)%5===1;
        face.panel((i+.075)/bays,(i+.925)/bays,at,at+.184,lit?'#c5a478':'#435563',lit?'lamp':'glass',.024);
        face.panel((i+.47)/bays,(i+.50)/bays,at,at+.184,ivory,'metal',.028);
      }
      face.ledge(0,1,at+.194,at+.221,.043,'#c9bfb2');
    }
    face.ledge(0,1,y+1.287,y+1.319,.068,trim);
    face.ledge(0,1,y+1.412,y+1.47,.077,ivory);
    for(let j=1;j<6;j++)if(face.length>3)face.ledge(j/6-.009,j/6+.009,y+.042,y+1.285,.063,mint);
  }
  // The solar arrays run the length of the roof in three pairs.
  for(const u of [-3.68,0,3.68])for(const v of [-1.53,-.77]){
    q.box(u,v,3.39,.62,.028,y+1.444,'#566777','roof-glazing');
    for(let i=-4;i<=4;i++)q.box(u+i*.353,v,.014,.62,.009,y+1.473,'#97a3a6');
    q.box(u,v,3.39,.012,.009,y+1.473,'#acb1ac');
  }
  yield;
  const hub=yard(art,...q.at(-.17,-2.06),q.turn);
  hub.box(0,-.042,2.48,.176,1.27,y,ivory);
  hub.box(0,-.139,1.78,.062,.98,y+.403,'#849eaa','glass');
  for(let j=-4;j<=4;j++)hub.box(j*.216,-.18,.018,.03,.79,y+.52,'#50667b');
  for(const h of [.656,.851,1.046,1.238])hub.box(0,-.18,1.76,.024,.017,y+h,'#526878');
  for(const side of [-1,1]){
    hub.box(side*1.055,-.137,.298,.087,1.247,y+.032,mint);
    hub.box(side*.68,-.733,.107,.13,.48,y+.043,ivory);
    hub.box(side*.68,-.733,.147,.164,.041,y+.47,trim);
  }
  hub.box(0,-.144,1.37,.038,.414,y+.037,'#354751','glass');
  hub.box(0,-.169,.48,.03,.333,y+.107,'#987854','lamp');
  hub.box(0,-.437,1.748,.878,.067,y+.5,ivory);
  hub.box(0,-.446,1.77,.896,.015,y+.565,trim);
  hub.box(0,-.445,1.79,.90,.039,y+.58,ivory);
  hub.box(0,-.39,1.48,.57,.071,y+.048,'#6895a5');
  for(let i=-8;i<=8;i++)hub.box(i*.095,-.9,.045,.015,.019,y+.594,mint);
  const board=(u:number,v:number,h:number,w:number,d:number,paint:string,caption:string,ink:string)=>{
    hub.box(u,-v,w,.039,d,y+h,paint);
    const panel=edgeFacing(walls(art,hub.rectangle(u,-v,w,.039)),.811,-.585);
    facadeMark(panel,caption,.5,y+h+d/2,w*.93,d*.72,.008,ink,false,null);
  };
  board(0,.224,1.239,1.33,.189,ivory,'हैदराबाद भवन',blue);
  board(.535,.795,.626,.598,.136,blue,'డివిజనల్ రైల్వే మేనేజర్',ivory);
  board(-.535,.795,.626,.598,.136,blue,'मंडल रेल प्रबंधक',ivory);
  // Keep the island inside the curve of the mapped service road.
  art.grade(hub.rectangle(0,-.59,1.94,1.18),.049,'#cfac90');
  const [x,z]=hub.at(0,-.973),baseY=art.floor(x,z);
  for(const [r,d,h,c] of [[.747,.181,.077,ivory],[.707,.145,.089,'#76934d']] as const){
    art.grade(oval(x,z,r,d,24,f.angle),h,c);
  }
  art.cylinder(x,z,.014,1.44,baseY+.09,'#d9d5c4',8,.008);
  for(const u of [-.61,-.40,-.213,.213,.40,.61]){
    const [a,b]=hub.at(u,-.962);
    art.rock(a,b,.093,Math.abs(u)>.55?.202:.127,art.floor(a,b)+.113,Math.abs(u)>.3?'#547744':'#9aaa43',u);
  }
  for(const side of [-1,1])art.glow(...hub.at(side*.67,-.64),y+.4,2.3,3.5);
  // YP 2508 sits in the garden across the drive. Its plinth is continuous
  // down to ground level so the chassis never floats over the lawn.
  q.box(-.18,-5.02,2.43,.69,.133,q.grade(-.18,-5.02)-.017,'#948370');
  yp2508(art,q,0,-5.02);
  for(const v of [-5.45,-4.6])q.box(-.18,v,2.55,.118,.142,q.grade(-.18,v)+.025,'#53763d');
  // The shorter rear doorway feeds the motorcycle parking, with a turning
  // head at the blind end of the service lane.
  const turn=q.at(-5.48,1.02);
  art.grade(oval(...turn,.51,.47,18),.047,'#908f83');
  art.grade(q.rectangle(-.08,.354,11.02,.694),.041,'#bdbaa9');
  for(let i=0;i<18;i++){
    const u=-3.81+i*.174;
    motorbike(art,q.at(u,.39),q.turn+.17,[blue,'#a14135','#495764','#ded2ac'][i%4],.045);
  }
  q.box(0,.265,1.14,.538,.061,y+.391,'#c4c2b5');
  q.box(0,.122,.56,.077,.334,y+.041,'#445762','glass');
  art.grade(q.rectangle(0,.31,1.22,.61),.048,'#c7bba7');
  yield;
  // Use the narrow auxiliary footprint for a low, open-sided parking shade.
  const shed=sites.bhavan[1],sf=frame(shed.p),base=art.floor(sf.x,sf.z);
  art.prism(shed.p,base+.24,.043,'#aaa99a','#a1a397');
  for(let i=0;i<10;i++){
    const u=sf.w*((i+.5)/10-.5);
    for(const v of [-sf.d*.39,sf.d*.39]){
      const at=sf.at(u,v);
      art.box(...at,.038,.041,base+.25-art.floor(...at),art.floor(...at),'#858f82',sf.angle);
    }
  }
  yield;
}

function* alpha(art:SiteArt) {
  const p=sites.alpha[0].p, f=frame(p),s=yard(art,f.x,f.z,-f.angle),y=art.floor(f.x,f.z)-.06;
  const face=walls(art,p);
  const radius=.56,w=f.w/2,d=f.d/2;
  const arc:Ring=Array.from({length:9},(_,i)=>{
    const a=(8-i)*Math.PI/16;
    return s.at(w-radius+radius*Math.cos(a),d-radius+radius*Math.sin(a));
  });
  const outline:Ring=[s.at(w,-d),s.at(-w,-d),s.at(-w,d),...arc];
  const facade=walls(art,outline);
  art.prism(outline,y,1.34,'#c3b7a9','#b7a998');
  for(const part of facade){
    const n=Math.max(1,Math.round(part.length/.37));
    shop(part,y+.13,n,1);
    part.ledge(0,1,y+.42,y+.553,.154,'#c2afa4');
    part.ledge(0,1,y+.554,y+.583,.158,'#9b625f');
    part.panel(0,1,y+.651,y+.906,'#565f5c','glass',.049);
    for(let i=0;i<n;i++)part.panel((i+.08)/n,(i+.18)/n,y+.632,y+.9,'#b3a9a2','solid',.059);
    part.ledge(0,1,y+.938,y+1.192,.111,'#d5c8bd');
    part.ledge(0,1,y+1.194,y+1.25,.128,'#a47171');
    part.ledge(0,1,y+1.28,y+1.36,.065,'#9c9588');
  }
  for(const part of [edgeFacing(facade,1,.18),edgeFacing(facade,.12,1)]){
    word(part,'ALPHA HOTEL',.51,y+1.106,Math.min(.043,part.length*.87/43),'#584c41',false,.124);
    word(part,'STORES',.51,y+.991,Math.min(.020,part.length*.72/23),'#74594b',false,.124);
    gradeLamp(art,part,.48,.26,2.7,7.2);
  }
  const front=edgeFacing(face,.25,1);
  const [x,,z]=front.point(.35,y,.25);
  poleLight(art,x,z,.48);
  equipment(art,f,-.31,-.36,.45,.29,y+1.34,.13);
  yield;
}

export const secunderabadBuilders:Record<SecunderabadKey|'alfa',(art:SiteArt)=>Generator>={
  ...secunderabadContextBuilders,
  'secunderabad:0':art=>streetBlock(art,0),'secunderabad:1':art=>streetBlock(art,1),
  'secunderabad:2':art=>streetBlock(art,2),'secunderabad:3':art=>streetBlock(art,3),
  'secunderabad:nilayam':railNilayam,'secunderabad:bhavan':bhavan,
  'secunderabad:john':john,'secunderabad:clock':clockTower,'secunderabad:monda':buildMondaMarket,alfa:alpha,
};
