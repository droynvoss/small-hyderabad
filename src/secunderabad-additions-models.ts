import { apolloBoard } from './hospital-signs';
import { edgeFacing, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import type { SecunderabadContext } from './secunderabad-additions';
import type { MapPoint } from './transit-data';
import survey from './secunderabad-additions-survey.json';
import { patnyLandmarkBuilders } from './patny-landmark-models';

type Part = {p:Ring;h:number};
const parts=survey as unknown as Record<'apollo'|'apolloEntry'|'concu'|'deccan'|'chimalgi'|'shriJewels',Part>
  & {premraj:[Part,Part];indianOil:Ring;fields:Record<keyof typeof survey.fields,Ring>};

function nameplate(face:Wall,text:string,base:number,background:string,letters:string,depth=.09) {
  face.ledge(.06,.94,base-.071,base+.071,depth,background);
  word(face,text,.5,base,Math.min(.021,face.length*.84/(text.length*4)),letters,false,depth+.005,'solid');
}

function fuel(art:SiteArt,ring:Ring,brand:'INDIAN OIL'|'BHARAT PETROLEUM') {
  const f=frame(ring),s=yard(art,f.x,f.z,-f.angle),y=art.floor(f.x,f.z);
  const indian=brand==='INDIAN OIL',primary=indian?'#df752f':'#e7c23e',secondary=indian?'#2c5088':'#256396';
  const top=y+(indian?.47:.53);
  art.grade(ring,.111,'#b4b5a6');
  art.prism(ring,top,.10,primary,'#b5b6ae');
  for(const face of walls(art,ring)){
    face.panel(0,1,top-.015,top+.015,secondary,'solid',.013);
    if(face.length>f.w*.67){
      word(face,brand,.5,top+.047,Math.min(.010,face.length*.77/(brand.length*4)),'#f3f0db',false,.014);
    }
  }
  for(const u of [-f.w*.29,f.w*.29]){
    for(const v of [-f.d*.29,f.d*.29]){
      const pt=s.at(u,v),g=art.floor(...pt);
      s.box(u,v,.064,.064,top-g,g,'#d5d3c2');
    }
    s.box(u,0,.40,.155,.038,y+.112,'#868b83');
    s.box(u,0,.118,.10,.165,y+.149,'#d1d2bd');
    s.box(u,.051,.086,.013,.049,y+.238,secondary,'glass');
    s.box(u,-.045,.085,.018,.037,y+.290,primary);
    art.beam(s.point(u+.044,.06,y+.26),s.point(u+.085,.06,y+.151),.015,'#373c3b');
  }
  for(const u of [-f.w*.32,0,f.w*.32]){
    const [x,z]=s.at(u,0);
    s.box(u,0,.15,.068,.018,top-.017,'#ecdda0','lamp');
    art.glow(x,z,top-.04,1.7,3.9);
  }
}

function* apollo(art:SiteArt) {
  const p=parts.apollo, entry=parts.apolloEntry, c=middle(p.p), y=art.floor(...c)-.05;
  art.prism(p.p,y,p.h,'#d7d4c8','#b6b5ac');
  roofEdge(art,p.p,y+p.h,'#e0ded1',.076);
  for(const face of walls(art,p.p)){
    if(face.length<.24)continue;
    const floors=7,bays=Math.max(1,Math.round(face.length/.47));
    for(let row=0;row<floors;row++){
      const sill=y+.23+row*.381;
      face.ledge(0,1,sill-.073,sill-.009,.060,'#e1ded3');
      for(let bay=0;bay<bays;bay++){
        const a=(bay+.06)/bays,b=(bay+.91)/bays,lit=(bay*3+row*2)%13===0;
        face.panel(a,b,sill,sill+.23,lit?'#c5a67d':bay%3?'#608685':'#456871',lit?'lamp':'glass',.026);
        face.panel((a+b)*.50-.006,(a+b)*.50+.006,sill,sill+.23,'#98a7a2','solid',.034);
      }
    }
    yield;
  }
  art.prism(entry.p,y,.74,'#ddd8c9','#b7b8b0');
  const face=edgeFacing(walls(art,entry.p),.25,1);
  face.panel(.07,.93,y+.12,y+.51,'#497276','glass',.031);
  face.panel(.44,.56,y+.13,y+.46,'#c0a782','lamp',.043);
  face.ledge(.04,.96,y+.45,y+.51,.30,'#b3c8c3');
  apolloBoard(face,.5,y+.626,face.length*.78,.221,.067);
  const [x,,z]=face.point(.51,y,.18);
  art.uplight(x,z,3.1,8.4);
}

function* concu(art:SiteArt) {
  const p=parts.concu,c=middle(p.p),y=art.floor(...c)-.042;
  art.prism(p.p,y,p.h,'#b8ada0','#a8a49a');
  roofEdge(art,p.p,y+p.h,'#c2b7a6',.047);
  const face=edgeFacing(walls(art,p.p),.1,1);
  for(let bay=0;bay<4;bay++){
    const a=(bay+.05)/4,b=(bay+.95)/4;
    face.ledge(a,b,y+.058,y+.382,.081,'#59584f');
    face.panel(a+.02,b-.02,y+.095,y+.354,bay===1?'#ddac6e':'#63746d',bay===1?'lamp':'glass',.091);
    face.panel(a+.025,b-.025,y+.541,y+.837,bay%2?'#aa9475':'#536a61',bay%2?'lamp':'glass',.055);
    face.ledge(a,b,y+.843,y+.880,.103,'#8a7767');
  }
  nameplate(face,'CONCU',y+.967,'#444a43','#f2ddbb');
  const [x,,z]=face.point(.42,y,.26);
  art.glow(x,z,y+.55,1.9,4.9);
  yield;
}

function* deccan(art:SiteArt) {
  const p=parts.deccan,c=middle(p.p),y=art.floor(...c)-.036;
  art.prism(p.p,y,p.h,'#ceb587','#b3a993');
  for(const face of walls(art,p.p)){
    const bays=Math.max(1,Math.round(face.length/.55));
    for(let row=0;row<4;row++){
      const sill=y+.19+row*.453;
      face.ledge(0,1,sill-.049,sill+.015,.075,'#e1c899');
      for(let n=0;n<bays;n++)face.panel((n+.14)/bays,(n+.87)/bays,sill+.02,sill+.266,
        (n+row*2)%7===1?'#bb9b68':'#626f71',(n+row*2)%7===1?'lamp':'glass',.031);
    }
  }
  const face=edgeFacing(walls(art,p.p),-.14,1);
  face.ledge(.01,.99,y+.022,y+.34,.105,'#ded6c0');
  nameplate(face,'DECCAN CHRONICLE',y+.246,'#ddd5bc','#465267',.117);
  const [x,,z]=face.point(.52,y,.35);
  art.uplight(x,z,2.5,5);
  yield;
}

function* chimalgi(art:SiteArt) {
  const p=parts.chimalgi;
  const faces=walls(art,p.p),face=[...faces].filter(w=>w.nx>.45&&w.nz>.45).sort((a,b)=>b.length-a.length)[0]
    ??edgeFacing(faces,1,1);
  const y=shopGrade(art,p.p,face);
  const wall='#ccc8be';
  art.prism(p.p,y,p.h,wall,'#a5a39a');
  roofEdge(art,p.p,y+p.h,'#dbd4c6',.042);
  face.ledge(.025,.975,y+.023,y+.351,.04,'#956444');
  for(const [t,u] of [[.08,.31],[.34,.58],[.61,.91]]){
    face.panel(t,u,y+.072,y+.321,'#526366','glass',.048);
    for(let shelf=0;shelf<3;shelf++){
      const h=y+.096+shelf*.064;
      face.panel(t+.011,u-.011,h,h+.016,'#d3b794','lamp',.053);
      for(let j=1;j<4;j++){
        const a=t+(u-t)*j/4;
        face.panel(a-.018,a+.018,h+.016,h+.043,j%2?'#586266':'#a99577','solid',.056);
      }
    }
  }
  face.ledge(.04,.96,y+.339,y+.451,.039,'#b0aca0');
  for(let i=0;i<6;i++)face.panel(.046,.955,y+.346+i*.017,y+.351+i*.017,'#8f8c84','metal',.044);
  face.ledge(.014,.986,y+.447,y+.548,.056,'#e9e5d7');
  word(face,'V G CHIMALGI',.50,y+.500,face.length*.020,'#252c77',false,.062);
  face.ledge(.17,.95,y+.551,y+.628,.057,'#a84542');
  word(face,'CANON',.52,y+.590,face.length*.015,'#e9dfc6',false,.064);
  face.panel(.16,.95,y+.645,y+.897,'#a9a598','solid',.010);
  for(const t of [.27,.53,.79]){
    face.ledge(t-.095,t+.095,y+.657,y+.861,.026,'#a5a08f');
    face.panel(t-.075,t+.075,y+.683,y+.847,'#5a5752','glass',.033);
    face.panel(t-.075,t-.019,y+.683,y+.806,'#9e8868','lamp',.037);
  }
  for(const t of [.32,.69]){
    const [x,,z]=face.point(t,y,.056);
    art.glow(x,z,y+.291,1.25,4.2);
  }
  yield;
}

function* shriJewels(art:SiteArt) {
  const p=parts.shriJewels;
  const face=edgeFacing(walls(art,p.p),.65,.76);
  const y=shopGrade(art,p.p,face);
  art.prism(p.p,y,p.h,'#c8c5b9','#a6a49c');
  roofEdge(art,p.p,y+p.h,'#acaa9e',.075);
  face.ledge(.04,.96,y+.353,y+p.h-.065,.026,'#d6d5ce');
  face.ledge(.17,.86,y+.487,y+1.062,.053,'#dedbd2');
  for(let i=1;i<23;i++){
    const t=i/23,offset=t>.17&&t<.86?.058:.032;
    face.panel(t-.002,t+.002,y+.46,y+1.10,'#c9c7bf','solid',offset);
  }
  for(const t of [.109,.902])face.panel(t-.018,t+.018,y+.71,y+1.103,'#bfbbb0','solid',.033);
  face.ledge(.02,.97,y+1.105,y+1.181,.071,'#ad9f8a');
  word(face,'SHRI JEWELS',.53,y+.563,Math.min(.024,face.length*.016),'#95613b',false,.065);
  const gold='#a47247',t=.53;
  art.surface([face.point(t-.036,y+.682,.066),face.point(t,y+.743,.066),face.point(t+.036,y+.682,.066),
    face.point(t,y+.649,.066)],gold);
  face.ledge(.075,.939,y+.03,y+.371,.071,'#625d50');
  for(let i=0;i<5;i++){
    const a=.09+i*.167;
    face.panel(a,a+.151,y+.081,y+.344,i%2?'#8e7964':'#566266','glass',.078);
    face.panel(a+.02,a+.127,y+.111,y+.185,'#c19764','lamp',.083);
  }
  for(const t of [.24,.72]){
    const [x,,z]=face.point(t,y,.12);
    art.glow(x,z,y+.36,1.9,5.4);
  }
  yield;
}

function* premraj(art:SiteArt) {
  const [front,wing]=parts.premraj;
  const faces=walls(art,front.p),street=edgeFacing(faces,1,-.02);
  const side=edgeFacing(faces.filter(face=>face!==street),.12,1);
  const y=shopGrade(art,front.p,street);
  const wingBase=Math.min(...wing.p.map(p=>art.floor(...p)))-.04;
  const stone='#cbb998',trim='#ddd2b9',dark='#414b4e',gold='#d4ba89';
  art.prism(front.p,y,front.h,stone,'#aba594');
  art.prism(wing.p,wingBase,wing.h+.19,'#b8a583','#aba395');
  roofEdge(art,wing.p,wingBase+wing.h+.19,'#bcaf95',.043);
  roofEdge(art,front.p,y+front.h,'#ded1b7',.062);

  street.ledge(.012,.988,y+.091,y+1.24,.028,dark);
  for(const [row,sill] of [.10,.49,.87].entries()){
    street.ledge(.027,.973,y+sill+.227,y+sill+.287,.068,row===2?trim:gold);
    for(let i=0;i<5;i++){
      const t=(i+.5)/5;
      street.panel(t-.089,t+.089,y+sill+.024,y+sill+.204,'#625e52','glass',.036);
      street.panel(t-.081,t+.078,y+sill+.026,y+sill+.136,row===1?'#cbb487':'#aa956e','lamp',.042);
      street.panel(t-.009,t+.005,y+sill+.024,y+sill+.22,'#988b70','solid',.051);
    }
  }
  const banner=Math.min(.029,street.length*.021);
  word(street,'PREMRAJ',.50,y+1.204,banner,'#e1cda3',false,.048);
  street.ledge(.09,.91,y+.295,y+.343,.085,'#ad9470');
  const [entryX,,entryZ]=street.point(.56,0,.072);
  art.glow(entryX,entryZ,y+.26,1.85,6.4);

  // The return wall carries the tall framed display facing the side lane.
  side.ledge(.12,.89,y+.28,y+1.21,.058,trim);
  side.panel(.20,.81,y+.351,y+1.115,'#60605b','glass',.064);
  for(const t of [.37,.63]){
    for(let i=0;i<8;i++){
      const a=Math.PI*i/7;
      const u=t+Math.cos(a)*.11,h=y+.795-Math.sin(a)*.19;
      side.panel(u-.011,u+.011,h,h+.021,'#d6ccba','solid',.069);
    }
    side.panel(t-.012,t+.012,y+.571,y+.623,gold,'lamp',.072);
  }
  for(const h of [1.15,1.31])side.ledge(0,1,y+h,y+h+.050,.074,trim);
  const [x,,z]=side.point(.51,0,.08);
  art.glow(x,z,y+.51,1.4,3.7);
  yield;
}

function shopGrade(art:SiteArt,ring:Ring,face:Wall) {
  const [x,,z]=face.point(.5,0,.06);
  const base=art.floor(x,z)+.164,low=Math.min(...ring.map(p=>art.floor(...p)))-.045;
  art.prism(ring,low,base-low,'#a9a296');
  const sidewalk=[face.point(.02,0,.002),face.point(.98,0,.002),face.point(.98,0,.094),face.point(.02,0,.094)];
  art.grade(sidewalk.map(([x,,z])=>[x,z]),.143,'#b9b3a6');
  for(let i=1;i<9;i++){
    const t=i/9,[x,,z]=face.point(t,0,.021),[u,,v]=face.point(t,0,.09);
    art.path([[x,z],[u,v]],.009,.149,'#a6a096');
  }
  return base;
}

function markings(art:SiteArt,p:Ring,type:'court'|'football'|'hockey'|'basketball'|'kabaddi') {
  // The surveyed quadrilaterals taper. Fit the playing rectangle to the
  // inside edges so even the widest end markings stay on the surface.
  const f=frame(p),s=yard(art,f.x,f.z,-f.angle);
  let scale=1;
  for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z;
    const d=Math.abs(dx*(f.z-z)-dz*(f.x-x));
    const c=Math.cos(s.turn),t=Math.sin(s.turn);
    const extent=(Math.abs(dx*t-dz*c)*f.w+Math.abs(dx*c+dz*t)*f.d)/2;
    if(extent>0)scale=Math.min(scale,d/extent);
  }
  const w=f.w*scale*(type==='court'?.83:.91),d=f.d*scale*(type==='court'?.78:.91);
  const chalkWhite='#ece5cd';
  const stroke=(line:Ring)=>art.path(line,type==='hockey'||type==='football'?.027:.018,.174,'#f3ecd6');
  const outline=s.rectangle(0,0,w,d);
  stroke([...outline,outline[0]]);
  const across=(u:number)=>stroke([s.at(u,-d/2),s.at(u,d/2)]);
  across(0);
  if(type==='kabaddi'){
    for(const i of [-1,1]){
      across(i*w*.28);across(i*w*.36);
      stroke([s.at(-w/2,i*d*.41),s.at(w/2,i*d*.41)]);
    }
    return;
  }
  if(type==='court'){
    for(const side of [-1,1]){
      across(side*w*.265);
      stroke([s.at(-w/2,side*d*.376),s.at(w/2,side*d*.376)]);
    }
    stroke([s.at(-w*.265,0),s.at(w*.265,0)]);
    return;
  }
  if(type!=='hockey'){
    const ring=oval(f.x,f.z,d*.135,d*.135,28);
    stroke([...ring,ring[0]]);
  }
  for(const sign of [-1,1]){
    const end=sign*w/2;
    if(type==='hockey'){
      across(sign*w*.25);
      // Two quarter circles joined by the flat section in front of goal.
      const arc:Ring=[];
      for(const side of [-1,1])for(let i=0;i<=10;i++){
        const a=(side<0?10-i:i)*Math.PI/20;
        arc.push(s.at(end-sign*d*.265*Math.cos(a),side*d*(.034+.265*Math.sin(a))));
      }
      stroke(arc);
    }else{
      const box=s.rectangle(sign*w*.405,0,w*.19,d*.45);
      stroke([...box,box[0]]);
    }
    if(type==='basketball')continue;
    const reach=d*(type==='hockey'?.034:.064),h=type==='hockey'?.21:.25;
    const y=s.grade(end,0)+.174;
    for(const side of [-1,1]){
      const v=side*reach;
      art.beam(s.point(end,v,y),s.point(end,v,y+h),.021,chalkWhite);
      art.beam(s.point(end,v,y+h),s.point(end+sign*.126,v,y),.015,chalkWhite);
    }
    art.beam(s.point(end,-reach,y+h),s.point(end,reach,y+h),.021,chalkWhite);
  }
}

function* sports(art:SiteArt) {
  const f=parts.fields;
  const turf: Record<string,string>={
    hockey:'#64897b',football:'#7f8e5e',kabaddi:'#b78260',cricket:'#7b905a',cricketEast:'#8f9a65',
    basketball:'#678480',basketballWest:'#7d8e79',tennis:'#a27e64',tennisNorth:'#a68166',tennisAnnex:'#a68166',
    track:'#a67c66',volleyball:'#ae8f6c',badminton:'#78917c',khoKho:'#b18f69',
  };
  art.grade(f.track,.143,turf.track);
  art.grade(f.cricket,.158,turf.cricket);
  for(const [name,p] of Object.entries(f)){
    if(name==='cricket'||name==='track'||name==='pool'||name==='badminton')continue;
    art.grade(p,.153,turf[name]);
    if(name==='hockey'||name==='basketball'||name==='football'||name==='kabaddi')markings(art,p,name);
    if(name==='basketballWest')markings(art,p,'basketball');
    if(name==='tennis'||name==='tennisNorth'||name==='tennisAnnex')markings(art,p,'court');
    yield;
  }
  for(const [p,offset] of [[f.cricket,.185],[f.track,.17]] as [Ring,number][]){
    const center=middle(p),ring=p.map(([x,z]):MapPoint=>[x+(center[0]-x)*.023,z+(center[1]-z)*.023]);
    art.path(ring,.034,offset,'#e1d7c3');
  }
  for(const [x,z,a] of [[517.96,-394.1,.15],[542.02,-392.55,-.21]]){
    const pitch=yard(art,x,z,a);
    art.grade(pitch.rectangle(0,0,.62,2.39),.176,'#bc9b70');
    for(const i of [-1,1])art.path([pitch.at(-.245,i*.92),pitch.at(.245,i*.92)],.022,.195,'#faf1de');
  }
  // Keep the indoor hall separate from the open-air courts.
  const hall=frame(f.badminton),floor=art.floor(hall.x,hall.z);
  art.prism(f.badminton,floor-.12,1.01,'#c0b299','#8f9c9b');
  roofEdge(art,f.badminton,floor+.89,'#d7d2bc',.055);
  for(const wall of walls(art,f.badminton)){
    if(wall.length<1.8)continue;
    for(let i=0;i<6;i++)wall.panel((i+.12)/6,(i+.88)/6,floor+.44,floor+.73,'#58737a','glass',.018);
  }
  yield;
  art.grade(f.pool,.165,'#5c9ead');
  art.path(f.pool,.12,.182,'#d1d9cc');
  const pool=frame(f.pool);
  for(const lane of [-.28,-.14,0,.14,.28])
    art.path([pool.at(-pool.w*.39,pool.d*lane),pool.at(pool.w*.39,pool.d*lane)],.018,.181,'#83b9c1');
  const hockey=frame(f.hockey);
  for(const i of [-1,1])for(const j of [-1,1]){
    const p=hockey.at(i*hockey.w*.42,j*hockey.d*.565);
    poleLight(art,...p,1.48);
  }
}

export const secunderabadContextBuilders:Record<`secunderabad:${SecunderabadContext}`,(art:SiteArt)=>Generator>={
  'secunderabad:apollo':apollo,'secunderabad:concu':concu,'secunderabad:deccan':deccan,
  'secunderabad:chimalgi':chimalgi,'secunderabad:shriJewels':shriJewels,'secunderabad:premraj':premraj,
  ...patnyLandmarkBuilders,
  'secunderabad:rrc':sports,
  'secunderabad:indianoil':function*(art){fuel(art,parts.indianOil,'INDIAN OIL');yield;},
};
