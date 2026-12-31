import { pointInPolygon } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { equipment, facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { frame, rectangularPad, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { WorkBuilding } from './workyard-layout';
import type { Workyard } from './workyard-places';
import plots from './industrial-belt-layout.json';

// Hall outlines follow the building tiles, trimmed at tight service roads.
// Site selection around Sanathnagar, Balanagar and Bollaram was checked
// against Esri World Imagery and OpenStreetMap industrial land use, including
// ways 122444388, 696785364 and 320003278. The groups are map labels only.
// Yard limits, access, planting, roof profiles and vehicle positions are
// illustrative. Each approach connects a clear wall bay to a mapped lane.
type Lot={
  ring:Ring;holes:Ring[];
  // Reuse perimeter vertices. Only gate cuts and setback points need coordinates.
  walls:(number|MapPoint)[][];drive:[MapPoint,MapPoint];gate:MapPoint;
  side:number;t:number;width?:number;trees:Ring;parking:[number,number,number][];
};
export const factoryLots=plots as unknown as Partial<Record<Workyard,(Lot|null)[]>>;
const finishes=[
  ['#e5dcc4','#6c969b','#38616d'],['#c8cdc8','#8599aa','#345278'],
  ['#e7d4b7','#b48972','#944e3a'],['#d7d3c6','#a4afb0','#547368'],
  ['#d6dbd0','#779ba9','#295f80'],['#d8cfb9','#a59f91','#726554'],
];
function sign(w:Wall,name:string,t:number,y:number,width:number,ink:string) {
  const size=Math.min(width,2*Math.min(t,1-t)*w.length*.94),r=size*.5/w.length;
  const h=size/(name==='VOITH'?3.65:3.25);
  w.ledge(t-r,t+r,y-h*.5,y+h*.5,.079,'#f9f9ef');
  facadeMark(w,name,t,y,size*.89,h*.79,.086,ink,false);
}

function shedRoof(art:SiteArt,block:WorkBuilding,y:number,roof:string,seed:number) {
  const f=frame(block.p),inside=([x,z]:MapPoint)=>pointInPolygon(x,z,block.p)&&
    !block.holes?.some(hole=>pointInPolygon(x,z,hole));
  if(f.d<1.1||block.p.length>5||block.holes?.length||
    !rectangularPad(f.x,f.z,f.w*.98,f.d*.98,f.angle).every(inside)){
    roofEdge(art,block.p,y+.015,'#e0dbc9',.04);
    const n=Math.min(5,Math.floor(f.w/1.24));
    for(let j=0;j<n;j++){
      const u=f.w*((j+.5)/n-.5);
      if(!rectangularPad(...f.at(u,0),.68,.53,f.angle).every(inside))continue;
      equipment(art,f,u,0,.6,.408,y,.115);
    }
    return;
  }
  const strips=Math.max(1,Math.round(f.d/(seed%2?2.2:2.8)));
  const pitch=f.d*.98/strips,run=f.w*.49;
  const rise=Math.min(.27,pitch*.113);
  const at=(u:number,v:number,h:number):Point3=>{
    const [x,z]=f.at(u,v);
    return [x,y+h+.005,z];
  };
  // Parallel ridges with either a central peak or a steeper north-light face.
  for(let j=0;j<strips;j++){
    const left=pitch*(j-strips*.5),ridge=left+pitch*(seed%3?.5:.74);
    for(const edge of [left,left+pitch]){
      const steep=edge>ridge&&seed%3===0;
      art.surface([at(-run,edge,0),at(run,edge,0),at(run,ridge,rise),at(-run,ridge,rise)],
        steep?'#658c9a':edge<ridge?roof:'#adc0c1',steep?'glass':'metal');
      for(const u of [-run,run])art.surface([at(u,edge,0),at(u,ridge,rise),at(u,ridge,0)],roof);
      const bays=Math.min(14,Math.ceil(run*2/.83));
      for(let i=1;i<bays;i++){
        const u=run*(2*i/bays-1),b=u+(i%3===1&&!steep?.186:.017);
        art.surface([at(u,edge,.006),at(b,edge,.006),at(b,ridge,rise+.006),at(u,ridge,rise+.006)],
          i%3===1?'#e2ede8':'#c6cfca','metal');
      }
    }
    art.beam(at(-run,ridge,rise),at(run,ridge,rise),.029,'#e0e4d7');
  }
}

function shutter(w:Wall,t:number,y:number,h:number,trim:string) {
  const r=Math.min(.29/w.length,t*.83,(1-t)*.83),height=Math.min(.48,h*.58);
  w.panel(t-r,t+r,y,y+height,'#273a40','metal',.026);
  for(let j=0;j<6;j++){
    const a=y+height*(.34+j*.11);
    w.panel(t-r,t+r,a,a+.10*height,'#7b9197','metal',.031);
  }
  for(const u of [t-r,t+r]){
    const r=.021/w.length;
    w.ledge(u-r,u+r,y,y+height,.055,'#495051');
    for(const v of [.05,.13])w.panel(u-r,u+r,y+v,y+v+.041,'#e9bb48','solid',.06);
  }
  w.ledge(t-r*1.17,t+r*1.17,y+height,y+height+.04,.109,trim);
}

function entrance(art:SiteArt,p:Lot,trim:string,name?:string) {
  const [[x,z],[a,b]]=p.drive;
  const q=yard(art,...p.gate,Math.atan2(x-a,b-z));
  const width=p.width??.65,r=width/2+.095;
  art.path(p.drive,width,.041,'#969991');
  const high=Math.max(q.grade(-r,0),q.grade(r,0))+.5;
  for(const u of [-r,r]){
    const base=q.grade(u,0);
    q.box(u,0,.085,.101,high-base,base,'#d7ceb7');
    q.box(u,0,.099,.113,.037,high,trim);
    q.box(u,.058,.064,.021,.035,high-.085,'#f8e5ad','lamp');
  }
  if(name){
    const board=q.rectangle(0,0,1.0,.118);
    art.prism(board,high,.276,trim);
    for(const w of walls(art,board))if(w.length>.8)sign(w,name,.5,high+.14,.88,trim);
    art.glow(...p.gate,high,1.6,2.3);
  }
}

export function* buildFactoryLot(art:SiteArt,key:Workyard,block:WorkBuilding,lot:Lot,i:number){
  const name=key==='laser'?'LASER':key==='voith'||key==='voith2'?'VOITH':key==='elmot'?'ELMOT':undefined;
  const [paint,roof,trim]=name==='LASER'?['#eee9dc','#a0b5c7','#264a79']:
    name==='VOITH'?['#e8e8df','#7794af','#2d4275']:
    name==='ELMOT'?['#eee4ce','#96acb6','#a33632']:finishes[(i+key.length)%finishes.length];
  art.grade(lot.ring,.023,i%3?'#bbb7a7':'#b2b5a3',lot.holes);
  const runs=lot.walls.map(run=>run.map(point=>typeof point==='number'?lot.ring[point]:point));
  yield* buildFrontage(art,runs,{masonry:'#b8b3a1',cap:'#d8d1bf',iron:trim,base:.179,rail:0,pitch:2.3});
  entrance(art,lot,trim,name);
  const {p,h,holes}=block,levels=p.map(v=>art.floor(...v));
  const low=Math.min(...levels)-.05,y=Math.max(...levels)+.042,top=y+h;
  art.prism(p,low,y-low,'#8f9187','#8f9187',holes);
  art.prism(p,y,h,paint,roof,holes);
  const faces=walls(art,p);
  for(const [j,w] of faces.entries()){
    if(w.length<.25)continue;
    w.panel(0,1,y,y+.067,'#888e88');
    w.panel(0,1,top-.063,top,trim,'metal');
    // The Narsapur Road works have a long street-facing wall. Keep its
    // office glazing and coloured fins clear of the delivery entrance.
    const office=name==='LASER'&&j===lot.side;
    const bays=Math.max(1,Math.min(18,Math.round(w.length/.75)));
    for(let k=0;k<bays;k++){
      const u=(k+.5)/bays;
      if(j===lot.side&&Math.abs(u-lot.t)*w.length<(office?1.43:.78))continue;
      if(office){
        for(const level of [.21,.75]){
          w.panel(u-.43/bays,u+.43/bays,y+level,y+level+.342,'#456573','glass',.018);
          w.ledge(u-.45/bays,u+.45/bays,y+level-.042,y+level,.07,'#f5f0de');
        }
        w.ledge(u-.49/bays,u-.43/bays,y+.069,top-.065,.078,trim);
        continue;
      }
      w.panel(u-.39/bays,u+.39/bays,top-Math.min(.315,h*.33),top-.086,'#526f7c','glass',.013);
      if(k)w.panel(k/bays-.016/w.length,k/bays+.016/w.length,y+.067,top-.062,'#aab1ac','metal',.016);
    }
  }
  const front=faces[lot.side];
  if(front){
    shutter(front,lot.t,y,h,trim);
    if(name==='LASER'){
      const half=1.04/front.length;
      front.ledge(lot.t-half,lot.t+half,y+.575,y+.652,.144,'#aa4035');
      sign(front,name,lot.t,top-.474,1.88,trim);
    }else if(name)sign(front,name,lot.t,top-.215,1.45,trim);
  }
  yield;
  shedRoof(art,block,top,roof,i);
  for(const [j,[x,z,turn]] of lot.parking.entries()){
    const q=yard(art,x,z,turn);
    art.grade(q.rectangle(0,0,1.19,.44),.045,'#989a92');
    for(const v of [-.206,.206])art.path([q.at(-.584,v),q.at(.584,v)],.017,.057,'#f8e9b9');
    const truck=j===0&&i%3!==1;
    art.parkVehicle(truck?'truck':'car',x,z,turn,truck?.78:.404,.059,truck?'#e1dac7':trim);
  }
  for(const [x,z] of lot.trees)art.tree(x,z,.51,i%2?'#628150':'#487652');
}
