import { gardenTree, shrub } from './alwal-scenery';
import { pointInPolygon } from './geo.mjs';
import { roofEdge, walls } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import data from './ap-gems-park-survey.json';
import { siteExcavator, workFloodlights } from './tower-crane';

const survey=data as {base:Ring;block:Ring;transition:Ring;round:MapPoint;openings:Ring[];front:Ring;rear:Ring;scrub:Ring};

function* hoarding(art:SiteArt,points:Ring,street:boolean) {
  for(const [i,b] of points.slice(1).entries()){
    const a=points[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    if(len<.04)continue;
    const across=Math.atan2(dz,dx),grid=Math.ceil(len/.29),width=len/grid;
    const q=yard(art,(a[0]+b[0])/2,(a[1]+b[1])/2,across);
    const height=street?.326:.223;
    for(let j=0;j<grid;j++){
      const u=width*(j+.5)-len/2,x=q.at(u,0),y=art.floor(...x);
      q.box(u,0,width+.014,.036,height,y-.035,street?(i+j)%5?'#c8cac0':'#b8bdb1':'#999f91','metal');
      q.box(u,.022,width,.018,.048,y-.021,street?'#9b9a87':'#868a78');
      if(street)for(const offset of [-.08,0,.083])q.box(u+offset,.021,.012,.012,height-.069,y+.013,'#b0b9ad');
      if(j%3===0)q.box(u,0,.043,.060,height+.036,y-.033,'#8f9788');
    }
    art.beam(q.point(-len/2,0,q.grade(-len/2,0)+height-.032),q.point(len/2,0,q.grade(len/2,0)+height-.032),.025,'#aeb6a7');
    yield;
  }
}

export function* apGemsPark(art:SiteArt) {
  const base=survey.base;
  const f=frame(base),ground=art.floor(f.x,f.z);
  const low=Math.min(...base.map(p=>art.floor(...p)))-.16;
  const podium=ground+.88,wing=ground+1.26,rotunda=ground+1.53;
  const stone='#9b9a8b',edge='#bab5a3',cap='#b8b2a1';
  art.prism(base,low,podium-low,'#a19f90','#a39e8e');
  roofEdge(art,base,podium+.016,'#b4af9c',.076);
  art.prism(survey.transition,podium-.023,wing-podium-.071,stone,'#aba595');
  art.prism(survey.block,podium-.019,wing-podium+.019,'#a5a192',cap);
  roofEdge(art,survey.block,wing+.015,edge,.067);
  const drum=oval(...survey.round,2.31,2.02,40),inner=oval(...survey.round,1.90,1.63,40);
  art.prism(drum,podium-.019,rotunda-podium-.126,'#a8a492','#aaa594');
  art.prism(inner,rotunda-.152,.152,'#a8a493','#b6af9d');
  roofEdge(art,drum,rotunda-.126,'#c1bbaa',.062);
  roofEdge(art,inner,rotunda+.016,'#a6a290',.056);
  for(const [i,shaft] of survey.openings.entries()){
    art.prism(shaft,rotunda+.001,.031,i%2?'#404741':'#3d433d');
    roofEdge(art,shaft,rotunda+.035,'#a4a08d',.041);
  }
  for(const [i,face] of walls(art,base).entries()){
    if(face.length<.29)continue;
    const count=Math.max(1,Math.round(face.length/.53));
    for(let n=0;n<count;n++){
      const t=(n+.5)/count;
      const width=.37/count;
      for(const lift of [.31,.63]){
        const base=podium-lift;
        face.panel(t-width,t+width,base,base+.18,'#60665b','solid',.022);
        face.ledge(t-width,t+width,base-.027,base+.013,.034,'#b9b4a1');
        face.ledge(t-width-.006,t-width+.009,base-.017,base+.238,.041,'#aaa795');
      }
    }
    if(i%5===4)yield;
  }
  // Use the open east yard between the rotunda and the roadside hoarding.
  const pad:Ring=[[-266.66,-129.13],[-264.19,-129.07],[-264.45,-126.13],[-266.92,-126.07]];
  art.grade(pad,.042,'#ae997e');
  siteExcavator(art,-265.62,-127.65,.26,.051);
  workFloodlights(art,-266.42,-128.69,art.floor(-266.42,-128.69)+.05);
  yield* hoarding(art,survey.front,true);
  yield* hoarding(art,survey.rear,false);
  for(const [i,[x,z]] of survey.scrub.entries()){
    if(pointInPolygon(x,z,base))continue;
    if(i%4===3)shrub(art,x,z,.27,i+24);
    else gardenTree(art,x,z,.86+i%5*.15,i+388);
    if(i%8===7)yield;
  }
}

