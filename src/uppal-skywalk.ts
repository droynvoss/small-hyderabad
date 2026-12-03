import { walls, word } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { uppalIsland, uppalIslandCenter } from './metro-station-data';
import { oval, type Point3, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import { uppalBranches as branches, uppalDeckRing as ring, uppalLandings, uppalPiers, uppalStationLinks as stationLinks } from './uppal-layout';
import { drawUppalApproaches } from './uppal-approaches';

const junctions=[...stationLinks,...branches];
const paving='#babbb4',charcoal='#899390',edge='#a78777',girder='#737d7b',railing='#a6b2ad';
const canvas=['#b4c1c0','#d9ded4','#a6b8b9'];
const amber='#f1d59d';
type Section={x:number;z:number;dx:number;dz:number;height:number;half:number};
type DeckOptions={end:number;width:number;loop?:boolean;sails?:boolean};

function sections(path:MapPoint[],height:number,{end,width,loop}:DeckOptions):Section[] {
  const marks=[0];
  for(let i=1;i<path.length;i++)marks.push(marks[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
  const length=marks.at(-1)!,count=Math.ceil(length/.32);
  const samples:{p:MapPoint;distance:number}[]=[];
  let leg=1;
  for(let n=0;n<=count;n++){
    const distance=n/count*length;
    while(leg<marks.length-1&&marks[leg]<distance)leg++;
    const a=path[leg-1],b=path[leg],mix=(distance-marks[leg-1])/(marks[leg]-marks[leg-1]);
    samples.push({p:[a[0]+(b[0]-a[0])*mix,a[1]+(b[1]-a[1])*mix],distance});
  }
  return samples.map(({p:[x,z],distance},i)=>{
    const [a,b]=samples[i===0&&loop?count-1:Math.max(0,i-1)].p;
    const [u,v]=samples[i===count&&loop?1:Math.min(count,i+1)].p;
    const magnitude=Math.hypot(u-a,v-b);
    const plaza=loop&&((z>45.9&&x>1009.2)||(x>1015.9&&z>37.5&&z<39.9));
    return {x,z,dx:(v-b)/magnitude,dz:(a-u)/magnitude,height:height+(end-height)*distance/length,half:plaza?.27:width/2};
  });
}

const point=(f:Section,u:number,y:number):Point3=>[f.x+u*f.dx,f.height+y,f.z+u*f.dz];
function ribbon(art:SiteArt,a:Section,b:Section,left:number,right:number,y:number,tint:string,finish:'solid'|'lamp'|'metal'='solid'){
  art.surface([point(a,a.half*left,y),point(b,b.half*left,y),point(b,b.half*right,y),point(a,a.half*right,y)],tint,finish);
}

function* deck(art:SiteArt,path:MapPoint[],height:number,options:DeckOptions) {
  const frames=sections(path,height,options);
  for(let i=1;i<frames.length;i++){
    const a=frames[i-1],b=frames[i];
    ribbon(art,a,b,-1,1,0,paving);
    if(i%5===2||i%5===3){
      for(const side of [-1,1])ribbon(art,a,b,side*.53,side*.76,.005,charcoal);
    }
    for(const side of [-1,1]){
      const au=a.half*side,bu=b.half*side;
      art.surface([point(a,au,-.10),point(b,bu,-.10),point(b,bu,.002),point(a,au,.002)],girder,'metal');
      art.surface([point(a,au,.002),point(b,bu,.002),point(b,bu,.028),point(a,au,.028)],edge);
      const entry=options.loop&&junctions.some(([origin,next])=>
        Math.hypot(b.x-origin[0],b.z-origin[1])<.26&&((next[0]-origin[0])*b.dx+(next[1]-origin[1])*b.dz)*side>0);
      if(entry)continue;
      art.beam(point(a,au,.127),point(b,bu,.127),.016,railing);
      art.beam(point(a,au,.067),point(b,bu,.067),.011,railing);
      if(i%2===1)art.beam(point(a,au,0),point(a,au,.131),.017,girder);
      if(i%3!==0){
        art.surface([point(a,au,.031),point(b,bu,.031),point(b,bu,.041),point(a,au,.041)],amber,'lamp');
        ribbon(art,a,b,side*.78,side*.98,.010,amber,'lamp');
      }
    }
    if(i%12===0)yield;
  }
  for(let i=2;i<frames.length-2;i+=3){
    const a=frames[i-1],b=frames[i+1],f=frames[i];
    if(!options.sails)continue;
    if(options.loop&&!((f.z<34.28)||(f.x<1007.2&&f.z>36.8)||(f.x>1014.4&&f.z>40.9)||(f.z>44.75&&f.x>1008.7)))continue;
    const high=point(f,f.half*.83,.31),low=point(f,-f.half*.8,.218);
    const sideA=point(a,-a.half*1.04,.205),sideB=point(b,-b.half*1.04,.204);
    art.surface([sideA,high,low],canvas[0]);
    art.surface([low,high,sideB],canvas[1]);
    const outer=point(f,f.half*1.07,.13);
    art.surface([high,sideB,outer],canvas[2]);
    art.beam(point(f,f.half,.025),high,.022,'#9aa5a0');
    if(i%4===2)art.glow(f.x,f.z,f.height+.23,1.35,2.5);
  }
}

function column(art:SiteArt,x:number,z:number,height:number) {
  const y=art.floor(x,z),h=height-y-.09;
  if(h<.20)return;
  art.cylinder(x,z,.052,h,y,girder,10);
  art.cylinder(x,z,.073,.064,y,'#a3a9a1',10);
  art.box(x,z,.32,.11,.043,y+h-.018,girder);
}

function access(art:SiteArt,top:MapPoint,street:MapPoint,level:number,escalator:boolean,liftSide:number) {
  const [x,z]=top,[u,v]=street,distance=Math.hypot(u-x,v-z);
  const s=yard(art,x,z,-Math.atan2(u-x,v-z));
  const ground=art.floor(u,v)+.106,steps=Math.ceil(distance/.125);
  const rise=level-ground,width=escalator?.66:.43;
  if(rise<.18)return;
  for(let i=0;i<steps;i++){
    const d=distance*(i+.5)/steps,y=level-rise*i/steps;
    s.box(0,d,width,distance/steps+.008,.049,y-.049,i%4===0?'#d6cbbb':paving);
    if(escalator)s.box(.167,d,.19,distance/steps+.008,.023,y+.009,girder,'metal');
  }
  for(const side of [-1,1]){
    const rail=side*(width/2+.016);
    art.beam(s.point(rail,0,level-.075),s.point(rail,distance,ground-.075),.067,girder);
    art.beam(s.point(rail,0,level+.14),s.point(rail,distance,ground+.14),.021,railing);
  }
  s.box(0,0,width+.13,.32,.05,level+.30,canvas[0]);
  const lift=liftSide*width*.72,base=s.grade(lift,.06),h=level+.36-base;
  s.box(lift,.06,.28,.29,h,base,'#617c7c','glass');
  for(const a of [-.13,.13])for(const b of [-.13,.13])s.box(lift+a,.06+b,.029,.029,h,base,girder);
  for(const a of [base+.24,level+.04])s.box(lift,.06,.303,.312,.042,a,'#a3aaa2','metal');
  s.box(lift,.206,.14,.021,.182,base+.043,'#9baca4','metal');
  s.box(lift,.213,.15,.017,.023,base+.24,amber,'lamp');
  s.box(lift,.06,.35,.35,.055,base+h,canvas[0]);
  s.box(0,.13,width*.87,.025,.016,level+.25,amber,'lamp');
  art.glow(x,z,level+.22,1.8,3.7);
}

function junctionIsland(art:SiteArt) {
  const [x,z]=uppalIslandCenter;
  art.grade(uppalIsland,.073,'#6c8158');
  art.path(uppalIsland,.065,.086,'#bcb9a9');
  art.path([[x-.51,z-.42],[x-.17,z-.04],[x+.23,z+.02],[x+.64,z+.28]],.15,.085,'#c6b39b');
  for(const [u,v] of [[x+.26,z-.44],[x-.23,z+.47]]){
    const y=art.floor(u,v);
    art.grade(oval(u,v,.27,.25,14),.089,'#72928b');
    const rim=oval(u,v,.28,.26,14);
    art.path([...rim,rim[0]],.052,.104,'#aaa98b');
    art.cylinder(u,v,.064,.11,y+.091,'#b4af9d',8,.034);
  }
  for(const [u,v] of [[x+.52,z-.08],[x-.52,z-.07],[x+.30,z+.48],[x-.33,z-.72]]){
    art.ellipsoid(u,v,art.floor(u,v)+.14,.115,.073,.082,'#869457');
  }
}

export function* drawUppalSkywalk(art:SiteArt,concourse:number) {
  const level=art.floor(...uppalIslandCenter)+.70;
  junctionIsland(art);
  yield* deck(art,ring,level,{end:level,width:.36,loop:true,sails:true});
  for(const path of stationLinks)yield* deck(art,path,level+.010,{end:concourse,width:.35});
  for(const path of branches)yield* deck(art,path,level+.010,{end:level+.010,width:.32,sails:path.length>3});
  for(const point of uppalPiers)column(art,...point,level);
  yield;
  for(const [i,landing] of uppalLandings.entries())
    access(art,landing.top,landing.street,i===uppalLandings.length-1?concourse:level+.01,landing.escalator,landing.liftSide??-1);
  const plaza=yard(art,1014.23,46.31,0);
  const face=walls(art,plaza.rectangle(0,0,.82,.07))[0];
  plaza.box(0,0,.82,.07,.14,level+.09,'#77898b');
  word(face,'UPPAL SKYWALK',.50,level+.155,.014,'#ece4d2',false,.011);
  art.glow(1014.23,46.31,level+.31,2.2,4);
  yield* drawUppalApproaches(art);
}

