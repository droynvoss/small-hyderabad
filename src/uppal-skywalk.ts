import { walls, word } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { uppalIsland, uppalIslandCenter } from './metro-station-data';
import { oval, type Point3, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

// The deck follows the mapped Uppal Skywalk loop (OpenStreetMap way 1350815290).
const ring:MapPoint[]=[
  [1009.55,46.28],[1009.30,46.16],[1009.11,46.07],[1008.78,43.58],[1008.55,41.84],
  [1008.35,40.99],[1007.58,40.31],[1006.65,40.10],[1005.89,38.63],[1005.72,37.82],
  [1005.79,37.17],[1005.83,36.76],[1006.09,35.78],[1006.48,35.09],[1007.02,34.46],
  [1007.60,33.94],[1008.34,33.50],[1009.15,33.23],[1010.01,33.12],[1011.23,33.10],
  [1011.93,33.41],[1012.42,33.75],[1012.92,34.09],[1013.97,34.96],[1014.54,35.32],
  [1015.91,36.64],[1016.41,37.23],[1016.63,37.74],[1016.81,38.59],[1016.58,39.80],
  [1016.24,40.27],[1015.69,41.15],[1015.39,41.51],[1014.94,42.07],[1014.69,42.38],
  [1014.56,42.85],[1014.47,43.19],[1014.57,43.60],[1014.46,44.05],[1014.33,44.94],
  [1014.26,46.20],[1013.86,46.31],[1013.68,46.49],[1013.21,46.40],[1010.04,46.37],
  [1009.55,46.28],
];
const stationLinks:MapPoint[][]=[
  [[1009.30,46.16],[1009.13,47.89],[1008.99,49.92],[1008.93,51.81],[1010.02,51.88]],
  [[1013.21,46.40],[1013.18,47.14],[1013.08,49.76],[1013.05,51.29],[1012.24,51.35]],
];
const branches:MapPoint[][]=[
  [[1005.79,37.17],[1005.26,37.09],[1005.70,34.32],[1005.23,33.92]],
  [[1011.23,33.10],[1009.04,31.49],[1006.81,29.81]],
  [[1016.81,38.59],[1020.39,38.88],[1024,39.17],[1024.03,40.60],[1025.28,40.57]],
  [[1012.42,33.75],[1013,32.94],[1012.61,32.78]],
  [[1014.94,42.07],[1015.05,42.56]],
];
const junctions=[...stationLinks,...branches];
const paving='#babbb4',charcoal='#899390',edge='#a78777',girder='#737d7b',railing='#a6b2ad';
const canvas=['#e9e7db','#f4efe1','#d9ddd2'];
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

function access(art:SiteArt,top:MapPoint,street:MapPoint,level:number,lift:boolean,escalator:boolean) {
  const [x,z]=top,[u,v]=street,distance=Math.hypot(u-x,v-z);
  const s=yard(art,x,z,-Math.atan2(u-x,v-z));
  const ground=art.floor(u,v)+.045,steps=Math.ceil(distance/.125);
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
  const [lx,lz]=s.at(-width*.74,.06);
  if(lift){
    const base=art.floor(lx,lz),h=level+.36-base;
    s.box(-width*.74,.06,.28,.29,h,base,'#617c7c','glass');
    for(const a of [-.13,.13])for(const b of [-.13,.13])s.box(-width*.74+a,.06+b,.029,.029,h,base,girder);
    s.box(-width*.74,.06,.35,.35,.055,base+h,'#b7bdb5');
  }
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
  for(const i of [0,3,7,10,13,17,19,21,24,27,29,33,36,40,43])column(art,...ring[i],level);
  for(const path of branches)column(art,...path.at(-1)!,level);
  yield;
  access(art,[1005.23,33.92],[1004.84,32.36],level,true,false);
  access(art,[1006.81,29.81],[1005.79,28.93],level,true,false);
  access(art,[1025.28,40.57],[1026.72,40.53],level,true,true);
  access(art,[1012.61,32.78],[1011.20,32.24],level,true,true);
  access(art,[1015.05,42.56],[1014.80,43.79],level,true,true);
  access(art,[1008.93,51.81],[1008.46,48.14],concourse,true,true);
  const plaza=yard(art,1014.23,46.31,0);
  const face=walls(art,plaza.rectangle(0,0,.82,.07))[0];
  plaza.box(0,0,.82,.07,.14,level+.09,'#77898b');
  word(face,'UPPAL SKYWALK',.50,level+.155,.014,'#ece4d2',false,.011);
  art.glow(1014.23,46.31,level+.31,2.2,4);
}
