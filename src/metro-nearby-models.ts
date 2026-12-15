import { stationContextBuilders } from './station-context-models';
import { doorOn, flutedColumn, gable, yard } from './heritage-district-kit';
import { equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { ContextSpec, MetroNearbyKey } from './metro-nearby-places';
import survey from './metro-nearby-survey.json';

const metroNearbySurveys=survey as unknown as ContextSpec[];

const gardens=['#7d9067','#879574','#71875f'];
const warm='#dbc49c',mullion='#b6b7aa';
type Finish='solid'|'glass'|'lamp';
type Profile={wall:string;trim:string;roof:string;glass:string;spacing:number;floor:number};
const profiles:Partial<Record<ContextSpec['style'],Profile>>={
  mall:{wall:'#b3aea3',trim:'#938a7b',roof:'#b1b6aa',glass:'#58757d',spacing:.69,floor:.42},
  office:{wall:'#839394',trim:'#b3b9ae',roof:'#aeb4ae',glass:'#4b6973',spacing:.51,floor:.36},
  cinema:{wall:'#a3988d',trim:'#8f665f',roof:'#adaca3',glass:'#617079',spacing:.56,floor:.42},
  theatre:{wall:'#b59d80',trim:'#8b8272',roof:'#acaa9c',glass:'#5f746f',spacing:.75,floor:.44},
  hotel:{wall:'#bdab96',trim:'#a6a393',roof:'#afafa3',glass:'#5d7980',spacing:.64,floor:.33},
  station:{wall:'#b1aa98',trim:'#738477',roof:'#a7aea6',glass:'#547175',spacing:.48,floor:.40},
  mehfil:{wall:'#b9a087',trim:'#934c45',roof:'#b4ad9e',glass:'#577071',spacing:.45,floor:.37},
  restaurant:{wall:'#a89e8c',trim:'#7f5c4b',roof:'#aaada1',glass:'#526e69',spacing:.48,floor:.33},
  campus:{wall:'#c5bb9e',trim:'#9e9b84',roof:'#aeab9d',glass:'#5e7878',spacing:.62,floor:.38},
  dps:{wall:'#c8b994',trim:'#7f916f',roof:'#b7b7a1',glass:'#5a7677',spacing:.54,floor:.38},
  heritage:{wall:'#dfcbac',trim:'#d0af83',roof:'#b3a68f',glass:'#746753',spacing:.61,floor:.46},
  civic:{wall:'#c1b8a4',trim:'#949e94',roof:'#b2b2a3',glass:'#5c7579',spacing:.50,floor:.35},
  club:{wall:'#b6ab94',trim:'#7d8a71',roof:'#b0ac9b',glass:'#63776e',spacing:.57,floor:.36},
  hospital:{wall:'#c1bbab',trim:'#a4ada3',roof:'#b4b8b0',glass:'#56727e',spacing:.56,floor:.35},
  esi:{wall:'#d1d0c2',trim:'#858b95',roof:'#adafa7',glass:'#4f6a76',spacing:.56,floor:.39},
  gandhi:{wall:'#d1bc9f',trim:'#ae7758',roof:'#aeb1a4',glass:'#637a78',spacing:.71,floor:.38},
};

function frontWall(art:SiteArt,p:Ring,spec:ContextSpec,faces=walls(art,p),shape=frame(p)) {
  if(spec.front){
    const dx=spec.front[0]-shape.x,dz=spec.front[1]-shape.z;
    return faces.reduce((best,face)=>face.nx*dx+face.nz*dz+face.length*.052>
      best.nx*dx+best.nz*dz+best.length*.052?face:best);
  }
  return faces.reduce((best,face)=>face.length>best.length?face:best);
}

function facadeWall(face:Wall,index:number,base:number,height:number,profile:Profile,kind:ContextSpec['style']){
  const bays=Math.max(1,Math.round(face.length/profile.spacing));
  const levels=Math.max(1,Math.round(height/profile.floor));
  const story=(height-.12)/levels;
  for(let floor=0;floor<levels;floor++){
    const y=base+.064+floor*story;
    face.ledge(.014,.986,y+story*.82,y+story*.92,kind==='dps'?.057:.031,profile.trim);
    if((kind==='cinema'||kind==='theatre')&&floor>0)continue;
    for(let bay=0;bay<bays;bay++){
      const a=(bay+.15)/bays,b=(bay+.83)/bays;
      const lit=(bay*13+floor*7+index*3)%13<3;
      const finish:Finish=lit?'lamp':'glass', color=lit?warm:profile.glass;
      face.panel(a,b,y+story*.18,y+story*.74,color,finish,.016);
      if(story>.17&&kind!=='mall')face.panel((a+b)*.5,(a+b)*.5+.026/bays,y+story*.16,y+story*.76,mullion,'solid',.023);
      if((kind==='gandhi'&&bay%3===0)||(kind==='esi'&&bay%4===0))face.ledge(a-.05/bays,a+.13/bays,y,y+story*.97,.067,profile.trim);
    }
  }
}

function lettering(art:SiteArt,front:Wall,spec:ContextSpec,y:number,height:number,profile:Profile){
  const sign=spec.style==='dps'?'DELHI PUBLIC SCHOOL':spec.style==='gandhi'?'GANDHI HOSPITAL':
    spec.style==='esi'?'ESIC MEDICAL COLLEGE':spec.style==='mehfil'?'MEHFIL':
    spec.id==='nift-hyderabad'?'NIFT':spec.id==='musarambagh-tv-tower'?'DOORDARSHAN':
    spec.name.split(',')[0].replace(/[^ A-Za-z0-9]/g,'').toUpperCase();
  const top=Math.min(height-.06,Math.max(.30,height*.76));
  front.ledge(.08,.92,y+top-.14,y+top+.064,.036,profile.trim);
  word(front,sign,.50,y+top-.039,Math.min(.063,front.length*.77/(sign.length*5.7)),'#eee0bd',false,.044,'lamp');
  for(const t of [.20,.78]){
    const [x,,z]=front.point(t,0,.26);
    art.uplight(x,z,Math.min(4.6,front.length),4.1);
  }
}

function entrance(art:SiteArt,front:Wall,floor:number,height:number,profile:Profile,kind:ContextSpec['style']) {
  const [x,,z]=front.point(.50,0,.20);
  const q=yard(art,x,z,Math.atan2(-front.nx,front.nz));
  const w=Math.min(front.length*.67,kind==='gandhi'||kind==='esi'?3.0:1.65);
  const y=floor+.09,h=Math.min(.39,height*.55);
  q.box(0,.17,w,.61,.086,y+h,profile.trim);
  q.box(0,.44,w*.92,.047,.029,y+h+.063,'#efddb8','lamp');
  for(const side of [-1,1]){
    q.box(w*.41*side,.37,.058,.058,h,y,profile.wall);
    q.box(w*.37*side,.36,.12,.16,.038,y-.017,'#ada894');
  }
  q.box(0,.28,w*.81,.66,.054,y-.058,'#b8b1a1');
}

function renderBlock(art:SiteArt,spec:ContextSpec,index:number) {
  const {p,h}=spec.parts[index],f=frame(p),y=art.floor(f.x,f.z);
  const faces=walls(art,p),front=frontWall(art,p,spec,faces,f);
  const base=y-.042,height=Math.max(.36,h);
  const bawarchi=spec.id==='bawarchi-rtc-cross-roads';
  const profile={...profiles[spec.style]??profiles.civic!};
  if(spec.palette&&(!bawarchi||index===0)){[profile.wall,profile.trim]=spec.palette;}
  art.prism(p,base,height,profile.wall,profile.roof);
  roofEdge(art,p,base+height,profile.trim,.063);
  for(const [side,face] of faces.entries()){
    if(bawarchi&&index===0&&face===front)continue;
    facadeWall(face,side,base,height,profile,spec.style);
  }
  if(index===0){
    if(!bawarchi)lettering(art,front,spec,y,height,profile);
    entrance(art,front,y,height,profile,spec.style);
  }
  if(bawarchi&&index===0){
    front.panel(.05,.95,y+.52,y+.735,profile.glass,'glass',.024);
    front.panel(.05,.95,y+1.06,y+1.19,profile.glass,'glass',.024);
    for(let i=1;i<8;i++)front.ledge(i/8-.005,i/8+.005,y+.52,y+1.19,.033,profile.trim);
    front.ledge(.02,.98,y+.744,y+1.024,.116,'#712923');
    front.panel(.035,.965,y+.989,y+1.005,'#eac989','lamp',.12);
    word(front,'BAWARCHI',.50,y+.865,.042,'#ffdf91',false,.123,'lamp');
    for(let i=0;i<8;i++){
      const a=i/8;
      front.panel(a+.009,a+.116,y+.073,y+.428,'#233439','glass',.053);
      front.panel(a+.015,a+.11,y+.304,y+.39,'#f3cb80','window-light',.057);
      front.ledge(a,a+.012,y+.05,y+.47,.08,'#d3b392');
    }
  }
  if(spec.style==='mehfil'&&index===0){
    front.panel(.084,.914,y+.15,y+.53,'#533d36','glass',.021);
    front.ledge(.045,.955,y+.535,y+.69,.078,profile.trim);
    word(front,'MEHFIL',.5,y+.617,Math.min(.060,front.length*.13/5),'#edcf85',false,.090,'lamp');
    for(const t of [.16,.31,.70,.85])front.panel(t-.048,t+.067,y+.18,y+.36,'#d0ad7c','lamp',.034);
  }
  if(spec.style==='gandhi'&&index>0){
    const wordMark=index===1?'OP BLOCK':'GANDHI MEDICAL COLLEGE';
    word(front,wordMark,.50,y+.66,Math.min(.051,front.length/(wordMark.length*6.3)),'#e4dbc8',false,.032,'lamp');
  }
  if(spec.style==='mall'&&index===0){
    const [x,,z]=front.point(.73,y,.041);
    const q=yard(art,x,z,Math.atan2(-front.nx,front.nz));
    q.box(0,0,Math.min(.68,front.length*.22),.12,.33,y+.34,'#a17d6c');
    q.box(0,.07,Math.min(.59,front.length*.19),.028,.21,y+.397,'#d0b18a','lamp');
  }
  if(f.w>1.46&&f.d>.83&&spec.style!=='heritage'){
    equipment(art,f,f.w*.12,-f.d*.15,Math.min(1.31,f.w*.33),Math.min(.61,f.d*.37),y+height-.020,.136);
  }
}

function archResearch(art:SiteArt,spec:ContextSpec,index:number){
  const {p,h}=spec.parts[index],f=frame(p),y=art.floor(f.x,f.z)-.025;
  art.prism(p,y,h,'#d4d4c4','#b4b9aa');
  roofEdge(art,p,y+h,'#e0e0cf',.073);
  for(const face of walls(art,p)){
    if(face.length<.75)continue;
    const n=Math.max(2,Math.round(face.length/.62));
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,[x,,z]=face.point((i+.13)/n,y,.085),w=Math.min(.36,face.length/n*.69);
      flutedColumn(art,x,z,y+.051,h*.77,.038,'#dedecf');
      for(const floor of [.12,.53])doorOn(art,face,t,y+h*floor,w,h*.28,'#e1dfcd','#597377','round',i%3===0);
    }
    face.ledge(.018,.982,y+h*.47,y+h*.49,.090,'#deded1');
  }
  if(index===0){
    const front=frontWall(art,p,spec);
    const [x,,z]=front.point(.50,y,.50);
    const q=yard(art,x,z,Math.atan2(-front.nx,front.nz));
    q.box(0,.21,.92,.065,.34,y+.29,'#7b896b');
    word(walls(art,q.rectangle(0,.21,.92,.066))[2],'CSIR NGRI',.50,y+.51,.020,'#eee4c8',false,.020,'lamp');
    for(const side of [-1,1]){
      art.tree(...q.at(side*.86,.53),.69,'#839073');
      art.uplight(...q.at(side*.52,.37),3.0,5);
    }
  }
}

function religious(art:SiteArt,spec:ContextSpec) {
  const {p,h}=spec.parts[0],f=frame(p),y=art.floor(f.x,f.z)-.032,q=yard(art,f.x,f.z,-f.angle);
  const church=spec.style==='church',mosque=spec.style==='mosque';
  const body=church?'#b4a287':mosque?'#d2c7ac':'#c3a378';
  art.prism(p,y,h,body,church?'#826d61':'#b9ab92');
  roofEdge(art,p,y+h,'#d8c4a0',.048);
  if(church)gable(art,q,0,0,f.w*.89,f.d*.88,y+h,.27,'#836d69','#77645e');
  if(mosque)art.dome(f.x,f.z,Math.min(f.w,f.d)*.24,.38,y+h,'#b7c0a6');
  if(!mosque&&!church){
    for(let i=0;i<6;i++){
      const w=Math.min(f.w*.79,1.65)*(1-i*.123),d=Math.min(f.d*.72,1.07)*(1-i*.115);
      q.box(0,0,w,d,.115,y+h+i*.121,i%2?'#b59371':'#d0b795');
      q.box(0,0,w+.037,d+.029,.028,y+h+i*.121+.090,'#977b66');
      for(let j=0;j<3;j++)art.ellipsoid(...q.at((j-1)*w*.30,d*.51),y+h+i*.121+.051,.041,.057,.025,'#b8a58b');
    }
  }
  for(const face of walls(art,p).filter(face=>face.length>.53)){
    doorOn(art,face,.50,y+.072,Math.min(face.length*.47,.52),Math.min(h*.71,.42),'#d8c5a4','#685b50',mosque?'pointed':'round',true);
  }
  const front=frontWall(art,p,spec);
  for(const t of [.25,.75]){
    const [x,,z]=front.point(t,y,.30);
    art.uplight(x,z,2.1,4.4);
  }
}

function grounds(art:SiteArt,spec:ContextSpec) {
  const p=spec.grounds!,f=frame(spec.pitch??p),q=yard(art,f.x,f.z,-f.angle),y=q.grade(0,0);
  if(spec.style==='dps'||spec.style==='hockey'){
    art.grade(p,.06,'#929d75');
    const w=f.w*(spec.pitch?1:.78),d=f.d*(spec.pitch?1:.69);
    art.grade(spec.pitch??q.rectangle(0,0,w,d),.072,spec.style==='hockey'?'#6f9b9e':'#81956a');
    for(const side of [-1,1]){
      art.path([q.at(-w*.5,side*d*.5),q.at(w*.5,side*d*.5)],.032,.087,'#d9d6c0');
      art.path([q.at(side*w*.5,-d*.5),q.at(side*w*.5,d*.5)],.030,.087,'#d9d6c0');
      art.path([q.at(side*w*.30,-d*.49),q.at(side*w*.30,d*.49)],.027,.087,'#d9d6c0');
      poleLight(art,...q.at(side*w*.56,d*.48),.84);
    }
    art.path([q.at(0,-d*.5),q.at(0,d*.5)],.032,.087,'#d9d6c0');
    return;
  }
  art.grade(p,.078,'#88956d');
  const path=oval(f.x,f.z,f.w*.35,f.d*.32,20,f.angle);
  path.push(path[0]);
  art.path(path,.29,.096,'#c0b398');
  for(const [index,[x,z]] of path.entries()){
    if(index%2===0)art.tree(x,z,.62+(index%5)*.10,gardens[index%gardens.length]);
    if(index%6===2)poleLight(art,x,z,.58);
  }
  q.box(.1,0,.62,.33,.044,y+.062,'#b1a789');
}

function tower(art:SiteArt,spec:ContextSpec){
  const f=frame(spec.parts[0].p),q=yard(art,f.x,f.z,-f.angle),base=art.floor(f.x,f.z);
  const levels=Array.from({length:13},(_,i)=>({y:base+i*.92,r:1.05*(1-i*.056)}));
  const shade='#93746c',steel='#a6a7a0';
  for(let i=0;i<levels.length-1;i++){
    const a=levels[i],b=levels[i+1],color=i%3===1?steel:shade;
    const ends=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(let n=0;n<4;n++){
      const [x,z]=ends[n],[u,v]=ends[(n+1)%4];
      const start=q.point(x*a.r,z*a.r,a.y);
      art.beam(start,q.point(x*b.r,z*b.r,b.y),.056,color);
      art.beam(start,q.point(u*b.r,v*b.r,b.y),.034,color);
      art.beam(start,q.point(u*a.r,v*a.r,a.y),.039,color);
    }
  }
  const tip=levels.at(-1)!.y;
  q.box(0,0,.93,.93,.086,tip,steel);
  art.cylinder(f.x,f.z,.043,2.36,tip,steel,9,.024);
  art.box(f.x,f.z,.08,.08,.069,tip+2.35,'#b36f58',0,'accent-lamp');
  art.uplight(f.x+1.09,f.z+.22,3.7,4.2);
}

function arena(art:SiteArt,spec:ContextSpec){
  const p=spec.parts[0]?.p??spec.grounds!,f=frame(p),q=yard(art,f.x,f.z,-f.angle),base=art.floor(f.x,f.z);
  const w=f.w*.92,d=f.d*.88;
  art.prism(p,base-.02,1.50,'#b6afa0','#b0b8b1');
  gable(art,q,0,0,w,d,base+1.48,.48,'#a9b6af','#9ba8a0');
  const front=frontWall(art,p,spec);
  for(let i=0;i<9;i++){
    const t=(i+.5)/9;
    front.panel(t-.031,t+.035,base+.38,base+.82,'#879a98',i%3===0?'lamp':'glass',.031);
  }
  word(front,'KOTLA INDOOR STADIUM',.50,base+1.03,.043,'#ddd2b9',false,.036,'lamp');
  entrance(art,front,base,1.50,profiles.civic!,'arena');
  art.uplight(...q.at(w*.3,d*.51),3.2,4.7);
}

function* render(art:SiteArt,spec:ContextSpec) {
  if(spec.style==='tower'){tower(art,spec);return;}
  if(spec.style==='arena'){arena(art,spec);return;}
  if(spec.grounds){grounds(art,spec);yield;}
  if(spec.style==='temple'||spec.style==='mosque'||spec.style==='church'){religious(art,spec);return;}
  for(let i=0;i<spec.parts.length;i++){
    if(spec.style==='ngri')archResearch(art,spec,i);
    else renderBlock(art,spec,i);
    yield;
  }
}

export const metroNearbyBuilders={...stationContextBuilders,...Object.fromEntries(metroNearbySurveys.map(spec=>[
  `metro-nearby:${spec.id}`,(art:SiteArt)=>render(art,spec),
]))} as Record<MetroNearbyKey,(art:SiteArt)=>Generator>;
