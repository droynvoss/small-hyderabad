import { buildFrontage } from './landmark-boundaries';
import { walls, type Wall } from './hitec-facade';
import { frame, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { KattedanKey, Precinct } from './kattedan-places';
import data from './kattedan-plans.json';
import yards from './kattedan-grounds.json';

type Block=[outline:Ring,height:number,roof:'solar'|'gable'|'monitor'|'office'|'utility',palette:number,front:number];
type Yard={boundary:Ring[];drives:Ring[];trees:Ring;parking:[number,number,number][]};
const plans=data as unknown as Record<Precinct,Block[]>;
const finishes=[
  ['#d6d2c3','#b1bdbb','#557170'],['#e7dfcd','#d2cec0','#865d49'],
  ['#d2d8d7','#90a9b5','#385f70'],['#d7c6b1','#b5a393','#87503e'],['#c7c2af','#9c9d92','#52645a'],
];

// Derived from the local Katedan industrial polygon, road and building tiles.
// The current Esri World Imagery layer was checked at z18 for roof extent,
// panel banks and yard layout. Two west halls have no underlying survey ID.
// The vertical profile, fenestration, boundary details and vehicles are estimates.
function roof(art:SiteArt,[p,,kind]:Block,y:number,paint:string){
  const f=frame(p),half=f.w/2;
  const at=(u:number,v:number,h:number):Point3=>{
    const [x,z]=f.at(u,v);
    return [x,y+h,z];
  };
  if(kind==='office'||kind==='utility'||p.length!==4){
    for(const w of walls(art,p))w.ledge(0,1,y-.016,y+.058,.025,paint);
    if(f.d>.78&&kind==='office'){
      art.box(...f.at(-f.w*.21,0),.56,.48,.22,y,'#cebfaa',f.angle);
      art.cylinder(...f.at(f.w*.22,0),.151,.22,y,'#485659',12);
      art.cylinder(...f.at(f.w*.22,0),.133,.031,y+.22,'#818783',12);
    }
    return;
  }
  // Interpolate directly along the four eaves so skewed lots retain their
  // surveyed corners. Keep the monitor and panel rows inside the roof edges.
  const axis=[Math.cos(f.angle),-Math.sin(f.angle)];
  const order=p.map(([x,z])=>({x,z,u:(x-f.x)*axis[0]+(z-f.z)*axis[1],
    v:(z-f.z)*axis[0]-(x-f.x)*axis[1]})).sort((a,b)=>a.u-b.u);
  const [a,b]=order.slice(0,2).sort((a,b)=>a.v-b.v);
  const [c,d]=order.slice(2).sort((a,b)=>a.v-b.v);
  const rise=Math.min(.22,f.d*.083);
  function point(u:number,v:number,offset=0):Point3{
    const l=(1-v)*(1-u),r=(1-v)*u,s=v*(1-u),t=v*u;
    return [a.x*l+c.x*r+b.x*s+d.x*t,y+rise*(1-Math.abs(2*v-1))+offset,a.z*l+c.z*r+b.z*s+d.z*t];
  }
  function strip(l:number,r:number,v:number,w:number,lift:number,tint:string){
    art.surface([point(l,v,lift),point(l,w,lift),point(r,w,lift),point(r,v,lift)],tint,'metal');
  }
  for(const u of [0,1])art.surface([point(u,0),point(u,.5),point(u,1)],'#c3bca9');
  art.beam(point(0,.5),point(1,.5),.032,'#e6e1d2');
  const n=Math.max(3,Math.round(f.w/.51));
  for(const end of [0,1]){
    strip(0,1,end,.5,0,paint);
    for(let i=1;i<n;i++)strip(i/n,(i+.029)/n,end,.5,.006,'#e0ddd1');
    if(kind==='solar'){
      for(let j=0;j<3;j++){
        const v=.04+j*.142;
        for(let i=0;i<n;i++){
          if((i+1)%9===0&&j===2)continue;
          strip((i+.05)/n,(i+.96)/n,Math.abs(end-v),Math.abs(end-v-.13),.019,
            (i+j)%5?'#405968':'#526f81');
        }
      }
    }else if(kind==='gable'){
      for(let i=1;i<n-1;i+=3)strip(i/n,(i+.46)/n,Math.abs(end-.11),Math.abs(end-.39),.01,'#e5e6db');
    }
  }
  if(kind==='monitor'){
    art.box(f.x,f.z,f.w*.81,.23,.112,y+rise-.02,'#52666b',f.angle,'glass');
    art.box(f.x,f.z,f.w*.83,.34,.033,y+rise+.09,'#d9d6c9',f.angle);
  }else if(kind==='gable'&&f.w>3){
    const count=Math.floor(f.w/1.3);
    for(let i=0;i<count;i++){
      const [x,h,z]=at(half*((2*i+1)/count-1),0,rise);
      art.cylinder(x,z,.058,.113,h-.024,'#707571',8,.075,'metal');
      art.cylinder(x,z,.089,.057,h+.083,'#dbe0db',8,.046,'metal');
    }
  }
}

function shutter(w:Wall,t:number,y:number,h:number,trim:string){
  const half=Math.min(.27,h*.51,w.length*.26)/w.length,l=t-half,r=t+half;
  const high=y+Math.min(.45,h*.69);
  w.panel(l,r,y,high,'#32434a','solid',.022);
  for(let i=0;i<5;i++){
    const edge=high-(high-y)*.107*i;
    w.panel(l,r,edge-(high-y)*.097,edge,'#97a6a7','metal',.026);
  }
  for(const a of [l,r]){
    const v=.017/w.length;
    w.ledge(a-v,a+v,y,high,.036,trim);
    for(const low of [.048,.108])w.panel(a-v,a+v,y+low,y+low+.027,'#ffca56','solid',.04);
  }
  w.ledge(l-.028/w.length,r+.028/w.length,high,high+.035,.106,trim);
  w.panel(t-half*.2,t+half*.2,high+.005,high+.023,'#ffedc0','lamp',.108);
}

function building(art:SiteArt,block:Block){
  const [p,h,kind,palette,front]=block,[plaster,paint,trim]=finishes[palette];
  const levels=p.map(q=>art.floor(...q)),base=Math.min(...levels)-.04;
  const y=Math.max(...levels)+.045,top=y+h;
  art.prism(p,base,y-base,'#928d80');
  art.prism(p,y,h,plaster,paint);
  const faces=walls(art,p),dx=-Math.sin(front*Math.PI/2),dz=Math.cos(front*Math.PI/2);
  const score=(w:Wall)=>(w.nx*dx+w.nz*dz)*Math.min(w.length,1);
  const door=faces.reduce((a,b)=>score(a)>score(b)?a:b);
  for(const w of faces){
    if(w.length<.26)continue;
    w.panel(0,1,y,y+.067,trim);
    w.panel(0,1,top-.058,top,trim,'metal');
    const office=kind==='office',floors=office?Math.max(1,Math.round(h/.39)):1;
    const bays=Math.min(18,Math.max(1,Math.round(w.length/(office?.42:.86))));
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays;
      if(i>0)w.panel(i/bays-.013/w.length,i/bays+.013/w.length,y+.068,top-.06,'#a89f8a');
      for(let j=0;j<floors;j++){
        if(w===door&&j===floors-1&&i===Math.floor(bays/2)&&w.length>.72&&h>.47){
          shutter(w,t,y,h/floors,trim);
          continue;
        }
        const low=top-h*(j+(office?.72:.33))/floors;
        const high=top-h*(j+(office?.24:.16))/floors;
        w.panel(t-.33/bays,t+.33/bays,low,high,'#577077','glass');
        w.panel(t-.01/bays,t+.01/bays,low,high,'#d8d4c5','metal',.016);
      }
    }
  }
  roof(art,block,top,paint);
}

function* build(art:SiteArt,key:Precinct){
  const g=yards[key] as Yard;
  for(const path of g.drives)art.path(path,.39,.038,'#9d998d');
  yield* buildFrontage(art,g.boundary,{masonry:'#c1b49e',cap:'#e5d6bc',iron:'#465957',
    base:.165,rail:.093,pitch:1.32,picketSpacing:.13});
  for(const run of g.boundary){
    const [x,z]=run[0],y=art.floor(x,z);
    art.box(x,z,.117,.117,.315,y-.014,'#a69881');
    art.box(x,z,.096,.096,.057,y+.301,'#ffe5ad',0,'lamp');
    art.box(x,z,.129,.129,.018,y+.358,'#4e5e5d');
    art.glow(x,z,y+.36,1.07,.71);
  }
  for(const part of plans[key]){
    building(art,part);
    yield;
  }
  for(const [i,[x,z]] of g.trees.entries())
    art.tree(x,z,.46+(i*13%23)*.014,['#627e46','#476b43','#79894d'][i%3]);
  for(const [i,[x,z,angle]] of g.parking.entries()){
    art.parkVehicle(i%2?'truck':'car',x,z,angle,i%2?.74:.39,.06,['#d7dace','#b7784f','#678797'][i%3]);
  }
}

export const kattedanBuilders=Object.fromEntries((Object.keys(plans) as Precinct[])
  .map(key=>[`kattedan:${key}`,(art:SiteArt)=>build(art,key)])) as Record<KattedanKey,(art:SiteArt)=>Generator<void>>;
