import type { MapPoint } from './transit-data';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { yard, type Yard } from './heritage-district-kit';
import data from './venue-survey.json';

type Part={p:Ring;h:number};
const parts=data.hitex.parts as unknown as Part[];
const slate='#596a71',limestone='#c6bbab',metal='#aeb4af',nightBlue='#284568',gold='#dcb879';

const hallNumbers=[1,2,3,4];
const courtFacing:MapPoint[]=[[.30,-.95],[-.30,.95],[.30,-.95],[-.30,.95]];

function hallFront(art:SiteArt,faces:Wall[],direction:MapPoint) {
  const face=edgeFacing(faces,...direction);
  const [x,,z]=face.point(.50,0);
  return {face,entry:yard(art,x,z,Math.atan2(-face.nx,face.nz))};
}

function* exhibitionHall(art:SiteArt,part:Part,number:number) {
  const f=frame(part.p),q=yard(art,f.x,f.z,-f.angle),y=art.floor(f.x,f.z);
  const edge=y+part.h-.25;
  const hall4=number===4;
  art.prism(part.p,y-.22,part.h-.03,limestone,'#aeb0a3');
  const faces=walls(art,part.p),{face:front,entry}=hallFront(art,faces,courtFacing[number-1]);
  for(const [j,face] of faces.entries()){
    const count=Math.max(3,Math.round(face.length/.38));
    face.ledge(0,1,y+.10,y+.17,.067,'#a89986');
    face.ledge(0,1,edge-.045,edge+.018,.075,metal);
    for(let i=0;i<count;i++){
      const a=(i+.05)/count,b=(i+.92)/count;
      if(face===front||(hall4&&i%4!==0)){
        face.panel(a,b,y+.13,edge-.055,i%7===2?'#b9a18a':'#6b8c95',i%7===2?'lamp':'glass',.032);
        face.panel(a,b,y+.48,y+.509,'#b3b7ad','solid',.046);
      }else if(i%5===3){
        face.panel(a,b,y+.04,y+.66,'#777f79','metal',.028);
        for(let row=0;row<5;row++)face.panel(a,b,y+.11+row*.086,y+.123+row*.086,'#8f958c','solid',.034);
      }else{
        face.panel(a,b,y+.4,edge-.065,(j+i)%2?'#c0b4a5':'#c9bfad','solid',.024);
      }
      face.ledge(a-.012/count,a+.028/count,y+.095,edge,.049,'#9ca3a0');
    }
    yield;
  }
  if(!hall4){
    const crown=.29;
    const profile=(v:number)=>edge+.075+crown*Math.sqrt(Math.max(0,1-(2*v/f.d)**2));
    const vAt=(i:number)=>-f.d*.5+f.d*i/18;
    for(let i=0;i<18;i++){
      const v=vAt(i),b=vAt(i+1),h=profile(v),k=profile(b);
      art.surface([q.point(-f.w*.50,v,h),q.point(f.w*.50,v,h),q.point(f.w*.50,b,k),q.point(-f.w*.50,b,k)],
        ['#b9bbae','#c5c6b8','#aab3ad'][i%3],'metal');
      for(const side of [-1,1])art.surface([q.point(side*f.w*.50,v,edge),
        q.point(side*f.w*.50,b,edge),q.point(side*f.w*.50,b,k),q.point(side*f.w*.50,v,h)],limestone);
      if(i%3===0)art.beam(q.point(-f.w*.50,v,h+.009),q.point(f.w*.50,v,h+.009),.023,'#99a59f');
    }
    for(const a of [-.26,0,.28])q.box(f.w*a,-.34,.52,.28,.067,profile(-.34)+.014,'#8d9a9b','metal');
  }else{
    roofEdge(art,part.p,y+part.h-.17,'#c8c4b5',.108);
    for(const u of [-.30,-.14,.02,.18,.32]){
      equipment(art,f,u*f.w,-f.d*.19,.59,.36,y+part.h-.22,.10);
      q.box(u*f.w,f.d*.17,f.w*.116,.42,.036,y+part.h-.203,'#879d9f','glass');
    }
    for(const side of [-1,1])q.box(0,side*f.d*.34,f.w*.78,.042,.038,y+part.h-.19,'#969b90');
  }
  yield;

  const wide=front.length*.75;
  const canopyHigh=y+part.h-.08;
  const v=hall4?.88:.76;
  for(let i=0;i<16;i++){
    const a=wide*(i/16-.50),b=wide*((i+1)/16-.50);
    const curve=(u:number)=>canopyHigh+(.28-(u/wide)**2*.55)*(hall4?.17:1);
    art.surface([entry.point(a,.04,curve(a)),entry.point(b,.04,curve(b)),
      entry.point(b,v,curve(b)-.12),entry.point(a,v,curve(a)-.12)],i%2?'#9cacae':'#afbdb9','glass');
    if(i%2===0)art.beam(entry.point(a,.035,curve(a)-.03),entry.point(a,v+.03,curve(a)-.14),.055,slate);
  }
  for(const side of [-1,1]){
    const u=side*wide*.43,base=entry.grade(u,v);
    entry.box(u,v,.088,.092,canopyHigh-.04-base,base,slate);
    entry.box(u,v+.29,.28,.25,.16,entry.grade(u,v+.29),'#918d7d');
    art.rock(...entry.at(u,v+.29),.16,.20,entry.grade(u,v+.29)+.14,'#788960',u);
  }
  entry.box(0,v*.52,wide+.24,v+.26,.09,y-.06,'#bbb6a7');
  front.ledge(.04,.28,y+.73,y+1.035,.095,'#435b71');
  word(front,'HALL '+number,.162,y+.880,Math.min(.059,front.length*.21/28),'#eee3d0',false,.101);
  front.ledge(.72,.96,y+.73,y+1.035,.095,'#435b71');
  word(front,'HALL '+number,.842,y+.880,Math.min(.059,front.length*.21/28),'#eee3d0',false,.101);
  for(const a of [-.24,.23]){
    const [x,z]=entry.at(a*wide,v*.60);
    entry.box(a*wide,v*.60,.22,.063,.034,canopyHigh-.12,'#ead1a6','lamp');
    art.glow(x,z,y+.93,3.2,6.3);
  }
}

function plantedStrip(art:SiteArt,q:Yard,u:number,v:number,w:number,d:number) {
  const low=q.grade(u,v);
  q.box(u,v,w,d,.085,low,'#9c947d');
  q.box(u,v,w-.09,d-.06,.032,low+.079,'#76875e');
  const count=Math.max(1,Math.floor(w/.50));
  for(let i=0;i<count;i++){
    const a=u+w*((i+.48)/count-.50);
    art.rock(...q.at(a,v),Math.min(.23,d*.40),.19,low+.11,i%3===0?'#83986d':'#617950',i);
  }
}

function* venueParking(art:SiteArt) {
  const q=yard(art,-968.13,-733.16,.30);
  const bands=[[-2.8,-2.86],[0,-3.02],[2.58,-3.02]];
  for(const [row,[u,v]] of bands.entries()){
    const w=1.16,d=13.38;
    art.grade(q.rectangle(u,v,w,d),.035,'#a7aa9a');
    for(let i=0;i<25;i++){
      const z=v-d*.48+i*.532;
      for(const direction of [-1,1]){
        const a=q.at(u+.12*direction,z),b=q.at(u+.52*direction,z);
        art.path([a,b],.026,.045,'#dcd3bc');
      }
      if((i*7+row*4)%8>=3)continue;
      const side=i%2===0?1:-1,cx=u+.32*side,cz=z+.218;
      const y=q.grade(cx,cz)+.047;
      const color=['#c3c2b6','#6a7c83','#a7937e','#bda974','#6e7e6f'][(i+row)%5];
      q.box(cx,cz,.38,.163,.092,y,color);
      q.box(cx+.028,cz,.186,.142,.079,y+.048,'#607375','glass');
      for(const t of [-.058,.058])q.box(cx+.16,cz+t,.030,.031,.025,y+.04,'#b16554');
    }
    poleLight(art,...q.at(u,v-6.9),.96);
    poleLight(art,...q.at(u,v+6.9),.96);
    yield;
  }
}

function* hitex(art:SiteArt) {
  const q=yard(art,-950.55,-731.06,.31);
  art.grade(q.rectangle(-5.9,0,18.3,4.05),.023,'#b7b3a5');
  art.grade(q.rectangle(1.0,-.25,8.38,3.8),.028,'#bcb7a8');
  for(let i=0;i<15;i++){
    const a=q.at(-14+i*1.14,-1.75),b=q.at(-14+i*1.14,1.88);
    art.path([a,b],.025,.036,i%4===0?'#a49f92':'#b0ac9d');
  }
  for(const v of [-1.65,-.74,.25,1.17,1.75])art.path([q.at(-14.2,v),q.at(5.33,v)],.019,.035,'#a6a295');
  for(const [i,number] of hallNumbers.entries())yield* exhibitionHall(art,parts[i],number);
  const office=yard(art,-939.57,-733.67,.31),officeY=office.grade(0,0);
  office.box(0,0,3.03,3.78,1.01,officeY-.10,'#b9b4a8');
  office.box(0,0,3.21,3.96,.115,officeY+.92,'#d1cabe');
  const officeFaces=walls(art,office.rectangle(0,0,3.03,3.78));
  for(const face of officeFaces){
    const bays=Math.round(face.length/.36);
    for(let i=0;i<bays;i++)for(const level of [.21,.62]){
      face.panel((i+.12)/bays,(i+.88)/bays,officeY+level,officeY+level+.233,
        i%4===2?'#b5a182':'#729197',i%4===2?'lamp':'glass',.028);
    }
  }
  const plaza=yard(art,-941.34,-729.29,.31);
  art.grade(plaza.rectangle(0,0,4.65,4.75),.030,'#b7aa9d');
  const decks=[[-1.19,-.26],[1.13,-.26]];
  for(const [u,v] of decks){
    const y=plaza.grade(u,v);
    plaza.box(u,v,1.5,.85,.115,y+.72,'#9fa8a1');
    for(const s of [-1,1])plaza.box(u+s*.65,v,.078,.083,.72,y,'#747e77');
    plaza.box(u,v,1.29,.61,.56,y,'#b4afb0','glass');
    poleLight(art,...plaza.at(u,v+1.46),.68);
  }
  const lawn=yard(art,-943.73,-723.45,.31);
  art.grade(lawn.rectangle(0,0,4.53,6.32),.024,'#b4ad93');
  art.grade(lawn.rectangle(0,0,4.12,5.91),.032,'#82906c');
  for(const u of [-1.73,1.73]){
    for(const v of [-2.23,0,2.16])art.tree(...lawn.at(u,v),.67,'#718859',v!==0);
    plantedStrip(art,lawn,u,2.65,.51,.53);
  }
  for(const part of parts.slice(5)){
    const {x,z}=frame(part.p),y=art.floor(x,z);
    art.prism(part.p,y-.21,part.h+.30,'#a69d8e','#b4b4a7');
    const face=edgeFacing(walls(art,part.p),.5,1);
    face.panel(.22,.77,y+.09,y+.30,'#b8aa83','lamp',.021);
  }
  yield* venueParking(art);

  const gate=yard(art,-939.83,-720.58,.32),y=gate.grade(0,0);
  for(const side of [-1,1]){
    gate.box(side*1.97,0,.43,.39,1.25,y,'#c4bdad');
    gate.box(side*1.97,0,.47,.43,.09,y+1.25,'#a6a396');
    art.uplight(...gate.at(side*1.98,.38),3.6,7.6);
  }
  gate.box(0,0,4.35,.48,.42,y+1.27,'#aab1a8');
  const sign=walls(art,gate.rectangle(0,0,4.35,.48))[2];
  word(sign,'HITEX',.5,y+1.48,.051,'#9c534a',false,.027);
  for(const x of [-4.15,-2.85,2.86,4.13]){
    const [a,b]=gate.at(x,-1.64),y=art.floor(a,b);
    art.cylinder(a,b,.028,1.39,y,'#787e78',7);
    gate.box(x+.16,-1.64,.31,.034,.18,y+1.16,'#a15348');
  }
}

function starRibbon(art:SiteArt,q:Yard,y:number,u:number,v:number,w:number,phase:number) {
  const stripes=['#456f9c','#538bb0','#84b5bf','#98aca3','#4e77a0'];
  for(let band=0;band<stripes.length;band++){
    const radius=(1+band*.33)*w;
    for(let i=0;i<19;i++){
      const a=phase+i*.181,b=a+.17;
      const point=(r:number,t:number)=>q.point(u+Math.cos(t)*r,v+Math.sin(t)*r*.59,y+.001*band);
      art.surface([point(radius,a),point(radius,b),point(radius+.076,b),point(radius+.076,a)],stripes[band],'accent-lamp');
    }
  }
}
function sunflower(art:SiteArt,q:Yard,u:number,v:number,y:number,height:number) {
  art.beam(q.point(u,v,y),q.point(u+.035,v,y+height),.042,'#748153');
  const p=q.at(u+.035,v),r=height*.24;
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9,dx=Math.cos(a)*r,dz=Math.sin(a)*r;
    art.rock(p[0]+dx,p[1]+dz,r*.54,.057,y+height,'#d5ab58',a);
  }
  art.cylinder(...p,r*.63,.06,y+height-.006,'#876748',9);
}

function smallCouple(art:SiteArt,entry:ReturnType<typeof yard>) {
  const q=yard(art,...entry.at(1.15,2.07),entry.turn),base=q.grade(0,0)+.037;
  for(const [i,u] of [-.081,.076].entries()){
    const skin=i?'#b9826b':'#9d6e57',top=i?'#e6c257':'#357b7b',legs=i?'#5c4656':'#434858';
    q.box(u,0,.067,.041,.085,base+.089,top);
    art.ellipsoid(...q.at(u+(i?-.005:.006),0),base+.191,.029,.033,.026,skin,q.angle);
    art.ellipsoid(...q.at(u+(i?-.006:.006),-.004),base+.205,.030,.022,.028,'#493d3c',q.angle);
    for(const side of [-1,1]){
      q.box(u+side*.020,-.008,.033,.033,.079,base+.018,legs);
      q.box(u+side*.019,.001,.037,.060,.019,base+.001,'#45474e');
    }
    const outside=i?1:-1;
    art.beam(q.point(u+outside*.042,0,base+.158),q.point(u+outside*.052,.011,base+.096),.018,top);
    art.beam(q.point(u-outside*.036,.003,base+.151),q.point(0,.026,base+.105),.020,top);
  }
  art.ellipsoid(...q.at(0,.029),base+.105,.017,.017,.015,'#ba8771',q.angle);
  const heart='#d45d75',y=base+.326;
  for(const offset of [-.028,.028])art.ellipsoid(...q.at(offset,0),y+.021,.041,.036,.019,heart,q.angle);
  for(const side of [-1,1])art.surface([
    q.point(-.065,side*.009,y+.019),q.point(.065,side*.009,y+.019),q.point(0,side*.012,y-.065)
  ],heart,'accent-lamp');
}

function* vanGogh(art:SiteArt) {
  const {entry}=hallFront(art,walls(art,parts[2].p),courtFacing[2]);
  const y=entry.grade(0,.98);
  const margin=1.91;
  for(const s of [-1,1]){
    entry.box(s*margin,1.18,.34,.28,1.36,y,nightBlue);
    entry.box(s*margin,1.33,.23,.026,1.23,y+.070,'#557997','accent-lamp');
    for(let i=0;i<7;i++){
      const x=s*margin+Math.sin(i*3.1)*.079;
      entry.box(x,1.35,.065,.022,.055,y+.15+i*.15,gold,i%3===0?'lamp':'solid');
    }
    art.uplight(...entry.at(s*margin,1.46),2.8,4.9);
  }
  entry.box(0,1.18,4.18,.30,.53,y+1.30,nightBlue);
  entry.box(0,1.343,4.16,.041,.051,y+1.74,'#7692aa','accent-lamp');
  const sign=walls(art,entry.rectangle(0,1.18,4.18,.30))[2];
  word(sign,'THE REAL VAN GOGH',.50,y+1.60,.041,'#f0d192',false,.035,'lamp');
  word(sign,'IMMERSIVE EXPERIENCE',.50,y+1.41,.022,'#e2ca9e',false,.038,'lamp');
  for(const v of [2.05,2.72,3.49]){
    for(const side of [-1,1]){
      const a=entry.at(side*.71,v);
      art.cylinder(...a,.032,.27,entry.grade(side*.71,v),'#6b716e',7);
      art.cylinder(...a,.065,.028,entry.grade(side*.71,v),'#7f827d',8);
    }
  }
  const walk=[entry.at(0,1.27),entry.at(0,4.46)];
  art.path(walk,1.30,.048,'#254873');
  smallCouple(art,entry);
  for(let t=0;t<5;t++){
    const v=1.68+t*.56,base=entry.grade(0,v);
    starRibbon(art,entry,base+.059,(t%2===0?1:-1)*.12,v,.196,t*.98);
  }
  for(const [u,v] of [[-5.84,2.42],[3.46,2.38],[6.1,2.32],[9.06,2.37]]){
    const ground=entry.grade(u,v);
    entry.box(u,v,.052,.052,1.48,ground,'#727d79');
    entry.box(u+.20,v,.44,.034,.90,ground+.49,nightBlue);
    const banner=edgeFacing(walls(art,entry.rectangle(u+.20,v,.44,.034)),-Math.sin(entry.turn),Math.cos(entry.turn));
    word(banner,'VAN',.50,ground+1.01,.026,gold,false,.011);
    word(banner,'GOGH',.50,ground+.79,.021,gold,false,.011);
    banner.panel(.16,.84,ground+.55,ground+.61,'#678aab','glass',.014);
  }
  yield;

  const q=yard(art,...entry.at(-3.02,2.26),entry.turn);
  const floor=q.grade(0,0);
  q.box(0,0,2.14,1.56,.081,floor+.01,'#203b5e');
  q.box(0,-.71,2.14,.13,1.18,floor+.072,'#263d62');
  q.box(-1.02,0,.13,1.44,.88,floor+.072,'#2d496d');
  q.box(0,-.634,1.99,.027,.98,floor+.16,'#345574','glass');
  const canvas=edgeFacing(walls(art,q.rectangle(0,-.634,1.99,.027)),-Math.sin(q.turn),Math.cos(q.turn));
  for(let i=0;i<27;i++){
    const t=(i+.5)/27,lo=floor+.357+.125*Math.sin(i*.35)+.060*Math.sin(i*.88);
    canvas.panel(t-.020,t+.020,floor+.161,lo,['#294463','#456979','#567878'][i%3],'solid',.014);
  }
  for(const [t,v,turn] of [[.39,.76,-.65],[.61,.63,.86]]){
    const point=(r:number,a:number)=>canvas.point(t+Math.cos(a)*r/canvas.length,floor+v+Math.sin(a)*r*.51,.028);
    for(let band=0;band<3;band++){
      const hue=['#82a9b3','#6498ad','#537d9c'][band];
      for(let i=0;i<20;i++){
        const a=turn+i*.19,b=a+.19,r=.10+i*.009+band*.057;
        art.surface([point(r,a),point(r+.021,a),point(r+.030,b),point(r+.009,b)],hue,'accent-lamp');
      }
    }
  }
  for(const [j,[t,v,r]] of [[.14,.80,.077],[.27,.93,.074],[.56,1.01,.067],[.74,.82,.082],[.90,.95,.111]].entries()){
    for(let i=0;i<17;i++){
      const a=i*Math.PI*2/17,b=a+.34;
      const p=(radius:number,theta:number)=>canvas.point(t+Math.cos(theta)*radius/canvas.length,floor+v+Math.sin(theta)*radius,.036);
      art.surface([p(r,a),p(r,b),p(r*.52,b),p(r*.52,a)],j%2?'#dcb978':'#c1c29a','accent-lamp');
    }
    canvas.panel(t-.013,t+.013,floor+v-.022,floor+v+.022,'#e3bd6f','lamp',.039);
  }
  for(let i=0;i<5;i++)starRibbon(art,q,floor+.10,-.51+i*.247,.16+i*.071,.20,i*.85);
  for(const s of [-1,1]){
    q.box(s*.45,.39,.61,.091,.12,floor+.09,'#8b7658');
    const [x,z]=q.at(s*.57,-.46);
    art.glow(x,z,floor+.36,1.25,2.05);
  }
  for(let i=0;i<6;i++)sunflower(art,entry,2.39+i*.118,2.54+(i%2)*.19,y,.31+(i%3)*.079);
}

export const hitexBuilders={'venue:hitex':hitex,'venue:vanGogh':vanGogh};
