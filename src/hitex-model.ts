import type { MapPoint } from './transit-data';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing, facadeMark, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { yard, type Yard } from './heritage-district-kit';
import data from './venue-survey.json';

type Part={p:Ring;h:number};
const parts=data.hitex.parts as unknown as Part[];
const slate='#596a71',limestone='#c6bbab',metal='#aeb4af';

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
  facadeMark(sign,'HITEX',.5,y+1.48,1.42,.355,.027,'#9c534a');
  for(const x of [-4.15,-2.85,2.86,4.13]){
    const [a,b]=gate.at(x,-1.64),y=art.floor(a,b);
    art.cylinder(a,b,.028,1.39,y,'#787e78',7);
    gate.box(x+.16,-1.64,.31,.034,.18,y+1.16,'#a15348');
  }
}

export function hallThreeCourt(art:SiteArt) {
  return hallFront(art,walls(art,parts[2].p),courtFacing[2]).entry;
}

export const hitexBuilders={'venue:hitex':hitex};
