import { pointInPolygon } from './geo.mjs';
import { roofEdge } from './hitec-facade';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

// Atrium and light courts registered to the existing footprint from the aerial view.
const courts:Ring[]=[
  oval(163.62,374.53,1.18,1.15,32),
  [[159.31,374.94],[161.09,374.64],[161.30,375.47],[159.71,376.38]],
  [[165.76,372.71],[167.13,371.58],[167.86,373.05],[166.05,373.62]],
  [[166.05,374.15],[167.86,373.51],[168.15,374.53],[167.86,375.62],[165.90,375.13]],
];

type ArrayBounds=[start:MapPoint,end:MapPoint,back:MapPoint];
const centralArrays:ArrayBounds[]=[
  [[158.81,373.62],[161.27,373.05],[159.13,374.72]],
  [[163.29,372.87],[164.82,372.45],[163.91,373.38]],
  [[165.18,371.73],[167.39,370.41],[165.65,372.30]],
  [[167.93,371.16],[168.69,372.52],[168.58,370.78]],
  [[168.40,372.67],[168.83,374.75],[169.19,372.52]],
  [[168.87,374.79],[168.65,375.96],[169.49,374.98]],
  [[157.86,374.87],[158.70,376.30],[158.44,374.64]],
  [[159.02,377.32],[161.16,378.95],[159.38,376.72]],
  [[163.29,376.91],[162.68,378.65],[164.05,377.06]],
  [[166.26,375.74],[168.25,376.30],[166.07,376.18]],
];

const parapet='#dedbd0',deck='#cac7bc',frames='#a0a8a7';

function atriumCanopy(art:SiteArt,y:number){
  const [x,z]=[163.51,374.61];
  art.prism(oval(x,z,.72,.70,12),y+.105,.022,'#b3a285','#d3bd98',[],'architectural');
  art.cylinder(x,z,.027,.354,y+.126,'#8c8171',8,.022,'architectural');
  const panels=oval(x,z,.60,.58,10);
  for(const [index,[a,b]] of panels.entries()){
    const [c,d]=panels[(index+1)%panels.length];
    art.surface([[a,y+.416,b],[c,y+.416,d],[x,y+.531,z]],index%2?'#c6b290':'#d9c5a1','architectural');
  }
}

function solarArray(art:SiteArt,[a,b,c]:ArrayBounds,y:number,roof:Ring,voids:Ring[]){
  const width=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const dx=(b[0]-a[0])/width,dz=(b[1]-a[1])/width;
  const back=(c[0]-a[0])*-dz+(c[1]-a[1])*dx;
  const side=Math.sign(back),depth=Math.abs(back);
  const columns=Math.max(1,Math.round(width/.165)),rows=Math.max(1,Math.round(depth/.112));
  const cellWidth=width/columns,cellDepth=depth/rows;
  const at=(u:number,v:number):MapPoint=>[a[0]+dx*u-dz*v*side,a[1]+dz*u+dx*v*side];
  const clear=([x,z]:MapPoint)=>pointInPolygon(x,z,roof)&&!voids.some(hole=>pointInPolygon(x,z,hole));
  for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
    const u=col*cellWidth,v=row*cellDepth;
    const corners=[at(u+.006,v+.012),at(u+cellWidth-.006,v+.012),
      at(u+cellWidth-.006,v+cellDepth-.011),at(u+.006,v+cellDepth-.011)];
    if(!corners.every(clear))continue;
    const [p,q,r,s]=corners;
    const bottom=y+.033,top=y+.057;
    art.surface([[p[0],bottom,p[1]],[q[0],bottom,q[1]],[r[0],top,r[1]],[s[0],top,s[1]]],
      ['#485d74','#4c637c','#51667c'][(col+row*2)%3],'architectural');
    art.surface([[p[0],bottom-.014,p[1]],[q[0],bottom-.014,q[1]],[q[0],bottom,q[1]],[p[0],bottom,p[1]]],frames,'architectural');
  }
}

export function museumCentralRoof(art:SiteArt,central:Ring,y:number){
  const deckHeight=y+1.58;
  art.prism(central,y-.12,1.70,'#e1dfd2',deck,courts,'architectural');
  roofEdge(art,central,deckHeight+.044,parapet,.103);
  for(const [index,court] of courts.entries()){
    const center=frame(court);
    art.prism(court,y-.03,.135,'#9d9889',index===0?'#b9aa91':'#9c9d82',[],'architectural');
    roofEdge(art,court,deckHeight+.022,index===0?'#c4baaa':parapet,index===0?.085:.065);
    if(index!==0)art.tree(center.x,center.z,.49,'#607d54');
  }
  atriumCanopy(art,y);
  // The two service canopies sit on the rear arc. Leave the circular atrium open.
  for(const [outline,color] of [
    [[[161.48,378.18],[162.17,376.67],[162.66,376.88],[161.99,378.60]],'#aabec2'],
    [[[165.72,375.87],[166.65,376.42],[166.31,376.91],[165.44,376.48]],'#6c8187'],
  ] as [Ring,string][]){
    art.prism(outline,deckHeight,.11,'#888d85',color,[],'architectural');
  }
  for(const area of centralArrays)solarArray(art,area,deckHeight,central,courts);
}

export function museumWingRoof(art:SiteArt,wing:Ring,y:number){
  const f=frame(wing),top=y+1.59;
  const at=(u:number,v:number)=>f.at(u*f.w,v*f.d);
  const rectangle=(u0:number,v0:number,u1:number,v1:number):Ring=>[at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)];
  roofEdge(art,wing,top+.047,parapet,.105);
  for(const [u0,v0,u1,v1] of [[-.40,-.40,.39,-.14],[-.39,.18,.39,.39],[-.40,-.09,-.17,.11],[.18,-.08,.38,.12]]){
    solarArray(art,[at(u0,v0),at(u1,v0),at(u0,v1)],top,wing,[]);
  }
  art.prism(rectangle(-.13,-.104,.14,.13),top,.143,'#d0cabb','#e0d9c9',[],'architectural');
  art.prism(rectangle(-.083,-.053,.082,.063),top+.143,.029,'#6b8682','#83a19b',[],'architectural');
  for(const [u,v] of [[-.43,-.375],[.43,-.375],[-.43,.385],[.43,.385]]){
    const [x,z]=at(u,v);
    art.cylinder(x,z,.216,.066,top,'#d7d4c8',12,.209,'architectural');
    art.dome(x,z,.213,.192,top+.066,'#e8e5d9');
  }
}
