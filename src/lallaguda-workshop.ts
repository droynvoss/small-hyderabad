import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { boundaryPier, ironBoundary } from './landmark-boundary-kit';
import { doorOn, wideSteps, yard } from './heritage-district-kit';
import { buildLallagudaYard } from './lallaguda-yard';
import { frame, middle, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import data from './lallaguda-workshop-layout.json';

type Quad=[MapPoint,MapPoint,MapPoint,MapPoint];
type ShedKind='repair'|'metal'|'store';
type WorkshopLayout={
  sheds:[ShedKind,number,Quad,number[][]][];museum:Quad;roads:Ring[];paving:Ring[];parking:Ring;
  gate:[MapPoint,MapPoint];boundary:Ring[][];wheelsets:MapPoint[];lights:MapPoint[];exhibit:MapPoint;
  trees:MapPoint[];verges:Ring[];
};
const layout=data as unknown as WorkshopLayout;
const neutralGlass='#627679',warmGlass='#e2c18b';
const paint={
  repair:{wall:'#a1947d',trim:'#c6beaa',sills:'#8a7e6a',roof:['#c7c4b9','#b2b0a5']},
  metal:{wall:'#8b9c99',trim:'#b0b9b2',sills:'#627779',roof:['#a7b5b7','#8f9c9f']},
  store:{wall:'#b4a590',trim:'#c9bcaa',sills:'#867865',roof:['#b9b1a2','#a39e90']},
};
const masonry={wall:'#a89b84',cap:'#beb59d',metal:'#596961',plinth:.186,height:.36,post:'#a3957d',postPitch:.81,picketPitch:.090};
const yardFence={wall:'#9a9481',cap:'#ada895',metal:'#65736d',plinth:.062,height:.25,postPitch:.90,picketPitch:.122};

const mix=([x,z]:MapPoint,[u,v]:MapPoint,t:number):MapPoint=>[x+(u-x)*t,z+(v-z)*t];

function roof(art:SiteArt,outline:Quad,top:number,rise:number,colors:string[],monitors:boolean) {
  const [a,b,c,d]=outline;
  const [west,east]=[mix(a,d,.5),mix(b,c,.5)];
  const at=(p:MapPoint,y:number):Point3=>[p[0],y,p[1]];
  const ridge=[at(west,top+rise),at(east,top+rise)] as const;
  const span=Math.hypot(b[0]-a[0],b[1]-a[1]);
  for(const [s,e,color] of [[a,b,colors[0]],[d,c,colors[1]]] as const){
    const point=(u:number,v:number,offset=0)=>at(mix(mix(s,e,u),mix(west,east,u),v),top+rise*v+offset);
    art.surface([point(0,0),point(1,0),point(1,1),point(0,1)],color);
    art.beam(point(0,0),point(1,0),.031,'#948f83');
    const sections=Math.ceil(span/.43);
    for(let i=1;i<sections;i++){
      const u=i/sections;
      art.beam(point(u,.035,.007),point(u,.965,.007),.012,i%3===0?'#a4a69c':'#cfcdc1');
      if(!monitors||i%4!==2)continue;
      const w=.071/span;
      art.surface([point(u-w,.31,.016),point(u+w,.31,.016),point(u+w,.77,.016),point(u-w,.77,.016)],'#98aaa8','glass');
      art.beam(point(u-w,.31,.02),point(u-w,.77,.02),.012,'#d7d5ca');
    }
  }
  art.surface([at(a,top),at(d,top),ridge[0]],colors[1]);
  art.surface([at(b,top),ridge[1],at(c,top)],colors[0]);
  art.beam(ridge[0],ridge[1],.031,colors[0]);
}

function workshopShed(art:SiteArt,[kind,h,p,portals]:WorkshopLayout['sheds'][number],shedIndex:number) {
  const y=art.floor(...middle(p))+.037,style=paint[kind];
  const roofCut=kind==='store'?.105:kind==='metal'?.21:.16;
  art.grade(p,.070,kind==='metal'?'#aaa9a0':'#a6a294');
  roof(art,p,y+h,roofCut,style.roof,kind!=='store');
  const bays=walls(art,p);
  for(const [side,wall] of bays.entries()){
    const openings:{from:number;to:number}[]=[];
    for(const center of portals[side]){
      const width=.28/wall.length,from=Math.max(0,center-width),to=Math.min(1,center+width);
      const preceding=openings.at(-1);
      if(preceding&&preceding.to+.055/wall.length>from)preceding.to=to;
      else openings.push({from,to});
    }
    const bottom=Math.min(...p.map(([x,z])=>art.floor(x,z)))-.018;
    const lintel=y+h*.71,windowLow=lintel+.035,windowTop=y+h*.9;
    wall.panel(0,1,lintel,y+h,style.wall);
    wall.ledge(0,1,y+h-.039,y+h-.014,.033,style.trim);
    let start=0;
    for(const {from,to} of openings){
      wall.panel(start,from,bottom,lintel,style.wall);
      const rim=.024/wall.length;
      wall.ledge(Math.max(0,from-rim),from,bottom,lintel+.045,.045,style.trim);
      wall.ledge(to,Math.min(1,to+rim),bottom,lintel+.045,.045,style.trim);
      wall.ledge(from,to,lintel,lintel+.045,.046,style.trim);
      wall.panel(from,to,lintel-.032,lintel,style.sills,'metal',.023);
      start=to;
    }
    wall.panel(start,1,bottom,lintel,style.wall);

    const count=Math.max(1,Math.round(wall.length/.77));
    for(let i=0;i<count;i++){
      const center=(i+.52)/count,half=.31/count;
      const lit=(shedIndex+i+side)%5===0;
      wall.panel(center-half,center+half,windowLow,windowTop,lit?warmGlass:neutralGlass,lit?'lamp':'glass',.017);
      wall.ledge(center-half,center+half,windowLow-.014,windowLow,.027,style.trim);
      wall.panel(center-.010/wall.length,center+.010/wall.length,windowLow,windowTop,style.trim,'solid',.023);
      const pier=i/count;
      if(i>0&&!openings.some(({from,to})=>pier>from-.02&&pier<to+.02)){
        const halfPier=.028/wall.length;
        wall.ledge(pier-halfPier,pier+halfPier,bottom,y+h-.016,.035,style.trim);
      }
    }
    if(!openings.length&&wall.length<2.5&&side===1){
      const shutter=.29/wall.length;
      wall.ledge(.5-shutter,.5+shutter,y+.036,lintel,.024,style.sills);
      for(let i=1;i<=7;i++){
        const band=y+i*(lintel-y)/8;
        wall.panel(.5-shutter,.5+shutter,band,band+.011,style.trim,'metal',.029);
      }
    }
  }
}

function entrance(art:SiteArt) {
  const [a,b]=layout.gate,[x,z]=mix(a,b,.5),width=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const turn=Math.atan2(b[1]-a[1],b[0]-a[0]),s=yard(art,x,z,turn),y=art.floor(x,z);
  const pillar='#d2c3a5',green='#386755',steel='#657871';
  for(const [i,p] of [a,b].entries()){
    boundaryPier(art,p,turn,.49,pillar,'#a3977f');
    const signSide=i===0?-1:1;
    const leaf=yard(art,...p,turn+signSide*1.17);
    for(const height of [.058,.29])leaf.box(-signSide*.18,0,.36,.021,.017,y+height,steel,'metal');
    for(let j=0;j<7;j++)leaf.box(-signSide*(j+.5)*.052,0,.012,.016,.249,y+.058,steel,'metal');
    const [lx,lz]=s.at(signSide*width*.5,.04);
    art.box(lx,lz,.075,.07,.028,y+.49,'#f9d8a1',-turn,'lamp');
    art.glow(lx,lz,y+.53,2.1,3.8);
  }
  const arch=(t:number)=>s.point(t*width*.5,0,y+.48+.226*(1-t*t));
  let previous=arch(-1);
  for(let i=1;i<=12;i++){
    const next=arch(-1+2*i/12);
    art.beam(previous,next,.072,green);
    previous=next;
  }
  const sign=s.rectangle(0,.004,width*.82,.084);
  const face=edgeFacing(walls(art,sign),-Math.sin(turn),Math.cos(turn));
  face.ledge(0,1,y+.474,y+.612,.012,green);
  word(face,'CARRIAGE WORKSHOP',.5,y+.547,.017,'#ede4cd',false,.018);
}

function heritage(art:SiteArt) {
  const p=layout.museum,y=art.floor(...middle(p))+.052,h=.61;
  art.prism(p,y-.065,h+.065,'#c3b195','#b9b4a7');
  roof(art,p,y+h,.12,['#b6b5aa','#9ca49a'],false);
  const faces=walls(art,p),front=edgeFacing(faces,-.29,.96);
  for(const wall of faces){
    wall.ledge(0,1,y+.078,y+.112,.024,'#a58670');
    const units=Math.max(2,Math.round(wall.length/.58));
    for(let i=0;i<units;i++){
      const center=(i+.5)/units;
      if(wall===front&&Math.abs(center-.5)<.20)continue;
      doorOn(art,wall,center,y+.23,.20,.23,'#e0ceb0','#6a827d','round',i%3===1);
    }
  }
  front.ledge(.30,.70,y+.456,y+.558,.038,'#436960');
  word(front,'HERITAGE MUSEUM',.5,y+.507,.014,'#eee0bc',false,.041);
  doorOn(art,front,.5,y+.025,.29,.37,'#d4b094','#65594a','round',true);

  const s=yard(art,...layout.exhibit,.39),grade=s.grade(0,0),green='#376653';
  s.box(0,0,1.62,.65,.044,grade,'#bab29f');
  s.box(0,0,.29,1.21,.057,grade+.09,'#4a514c');
  s.box(0,0,.34,1.16,.255,grade+.148,green);
  s.box(0,0,.37,1.18,.060,grade+.40,'#5e6a5b');
  for(const side of [-1,1]){
    for(let i=0;i<5;i++)s.box(side*.174,(i-2)*.175,.012,.105,.096,grade+.271,'#8ca69a','glass');
    s.box(side*.177,0,.012,1.10,.014,grade+.238,'#cba96b');
    for(const end of [-1,1])s.box(side*.10,end*.37,.059,.23,.099,grade+.038,'#545a51','metal');
  }
  const steps=yard(art,...s.at(.31,0),.39+Math.PI/2);
  wideSteps(art,steps,0,-.068,.24,.183,.203,grade+.045,'#827c69',5);
}

function repairParts(art:SiteArt) {
  for(const [x,z] of layout.wheelsets){
    const s=yard(art,x,z,.412),y=s.grade(0,0);
    for(const offset of [-.20,.20])s.box(offset,0,.072,.63,.042,y+.005,'#816d58');
    for(let i=-2;i<=2;i++){
      const v=i*.117;
      art.beam(s.point(-.23,v,y+.095),s.point(.23,v,y+.095),.028,'#645e56');
      for(const side of [-1,1])art.ellipsoid(...s.at(side*.162,v),y+.088,.032,.071,.071,'#4b5855',s.angle);
    }
  }
  const park=layout.parking,frameOfPark=frame(park),s=yard(art,frameOfPark.x,frameOfPark.z,-frameOfPark.angle);
  art.grade(park,.031,'#aaa394');
  for(let i=-4;i<=4;i++){
    const line=[s.at(i*.21,-.22),s.at(i*.21,.06)];
    art.path(line,.013,.037,'#e5dbc2');
  }
}

export function* buildLallagudaWorkshop(art:SiteArt) {
  for(const pavement of layout.paving)art.grade(pavement,.037,'#aaa498');
  for(const verge of layout.verges)art.grade(verge,.016,'#818465');
  for(const road of layout.roads){
    art.path(road,.48,.027,'#aea99d');
    art.path(road,.36,.033,'#99958c');
  }
  for(const [index,section] of layout.boundary.entries()){
    yield* ironBoundary(art,section,index===0?yardFence:masonry);
  }
  entrance(art);
  heritage(art);
  const canopy=['#5a7453','#687c55','#70805a','#5d755b'];
  for(const [index,[x,z]] of layout.trees.entries()){
    art.tree(x,z,.56+(index*17%7)*.069,canopy[index%canopy.length]);
  }
  yield;
  for(const [index,shed] of layout.sheds.entries()){
    workshopShed(art,shed,index);
    yield;
  }
  yield* buildLallagudaYard(art);
  repairParts(art);
  for(const [x,z] of layout.lights)poleLight(art,x,z,.73);
}
