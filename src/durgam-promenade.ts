import type {SiteArt} from './site-model-kit';
import type {MapPoint} from './transit-data';
import {northEast,northWest,southShore,westShore} from './durgam-waterfront-paths';
import {graniteSlopes,relief} from './durgam-relief';
import planting from './durgam-planting.json';

type Vertex=[number,number,number];
const iron='#314e4d',cap='#829591';
export const pathY=.141;

// Vertical faces and a horizontal cap share the same mitred join at the
// bends. No per-post meshes or detached ends on steep sections.
export function rail(art:SiteArt,a:Vertex,b:Vertex,spacing=.28){
  const [x,y,z]=a,[u,v,w]=b,dx=u-x,dz=w-z,length=Math.hypot(dx,dz);
  if(length<.003)return;
  const steps=Math.ceil(length/spacing),nx=-dz/length*.011,nz=dx/length*.011;
  for(const h of [.047,.108]){
    art.surface([[x,y+h,z],[u,v+h,w],[u,v+h+.014,w],[x,y+h+.014,z]],iron);
  }
  art.surface([[x+nx,y+.122,z+nz],[u+nx,v+.122,w+nz],[u-nx,v+.122,w-nz],[x-nx,y+.122,z-nz]],cap);
  for(let i=0;i<=steps;i++){
    const t=i/steps,px=x+dx*t,py=y+(v-y)*t,pz=z+dz*t;
    const tx=dx/length*.009,tz=dz/length*.009;
    for(const [sx,sz] of [[tx,tz],[nx,nz]]){
      art.surface([[px-sx,py-.023,pz-sz],[px+sx,py-.023,pz+sz],
        [px+sx,py+.12,pz+sz],[px-sx,py+.12,pz-sz]],iron);
    }
  }
}

export function bench(art:SiteArt,x:number,z:number,angle:number,y=art.floor(x,z)+pathY){
  art.seatShade(x,z,angle,y,.25,.108);
  for(const side of [-1,1])art.box(x+.087*side*Math.cos(angle),z-.087*side*Math.sin(angle),.025,.066,.052,y,iron,angle);
  art.box(x,z,.246,.076,.016,y+.052,'#b48157',angle);
  art.box(x+.036*Math.sin(angle),z+.036*Math.cos(angle),.246,.014,.065,y+.065,'#956344',angle);
}

function light(art:SiteArt,x:number,z:number,angle:number){
  const y=art.floor(x,z)+.09;
  art.box(x,z,.026,.026,.49,y,'#627371');
  for(const side of [-1,1]){
    const u=x+Math.cos(angle)*side*.119,v=z-Math.sin(angle)*side*.119;
    art.beam([x,y+.457,z],[u,y+.507,v],.019,'#657775');
    art.box(u,v,.077,.038,.018,y+.487,'#ffe1ad',angle,'lamp');
  }
}

function normal([x,z]:MapPoint,[u,v]:MapPoint):MapPoint{
  const length=Math.hypot(u-x,v-z);
  return [(z-v)/length,(u-x)/length];
}

export function* promenade(art:SiteArt){
  // Clockwise in map space. Keep a continuous track even when the four
  // walkers' routes change direction. Put the guardrail on the water side.
  const loop=[...westShore,...northWest.slice(1),...northEast.slice(1),...southShore.slice(1,-1).reverse()];
  const edge=loop.map((point,i):MapPoint=>{
    const [a,b]=normal(loop[(i+loop.length-1)%loop.length],point);
    const [c,d]=normal(point,loop[(i+1)%loop.length]);
    const m=.251/Math.max(.75,1+a*c+b*d);
    return [point[0]+(a+c)*m,point[1]+(b+d)*m];
  });
  loop.push(loop[0]);edge.push(edge[0]);
  art.path(loop,.555,.115,'#a58c70');
  art.path(loop,.46,pathY,'#dcc3a0');
  yield;
  const openings=[[-777.18,-315.31,.33],[-776.73,-318.87,.43],[-778.24,-321.12,.36],
    [-778.22,-325.55,.36]];
  let distance=0,nextLight=1.4,nextBench=4;
  for(let i=1;i<loop.length;i++){
    const [x,z]=loop[i-1],[u,w]=loop[i],length=Math.hypot(u-x,w-z);
    const [nx,nz]=normal(loop[i-1],loop[i]),angle=Math.atan2(-nz,nx);
    const point=(t:number):Vertex=>{
      const px=edge[i-1][0]+(edge[i][0]-edge[i-1][0])*t,pz=edge[i-1][1]+(edge[i][1]-edge[i-1][1])*t;
      return [px,art.floor(px,pz)+pathY,pz];
    };
    const steps=Math.ceil(length/.77);
    for(let j=0;j<steps;j++){
      let start=j/steps,end=(j+1)/steps;
      for(const [gx,gz,r] of openings){
        if(Math.hypot(x-gx,z-gz)<.01)start=Math.max(start,r/length);
        if(Math.hypot(u-gx,w-gz)<.01)end=Math.min(end,1-r/length);
      }
      if(start<end)rail(art,point(start),point(end));
    }
    // Lights on the inner kerb, with the bridge underpasses left clear.
    const furnish=(at:number,isSeat:boolean)=>{
      const t=(at-distance)/length,px=x+(u-x)*t-nx*.181,pz=z+(w-z)*t-nz*.181;
      if(Math.abs(pz+297.9+.264*(px+795.5))<3.2||openings.some(([a,b])=>Math.hypot(px-a,pz-b)<1.1))return;
      if(isSeat)bench(art,px,pz,angle+Math.PI/2);
      else light(art,px,pz,angle);
    };
    while(nextLight<=distance+length){furnish(nextLight,false);nextLight+=3.6;}
    while(nextBench<=distance+length){furnish(nextBench,true);nextBench+=10.8;}
    distance+=length;
    if(i%9===0)yield;
  }
  // Narrow bands of shade between the lakeshore and the boundary wall.
  for(let i=0;i<13;i++){
    const z=-342.05+i*1.14;
    art.tree(-779.04,z,.76+.19*Math.sin(1.7*i),'#326344');
  }
  for(const [x,z] of [[-777.8,-341.7],[-777.7,-340.4],[-776.65,-341.27],
    [-777.43,-344.56],[-779.6,-345.62],[-780.4,-345.87],[-781.22,-345.79]]){
    art.tree(x,z,.91,'#396c4b');
  }
  const canopy=['#286348','#336846','#49794b','#2d7357','#598246'];
  yield* graniteSlopes(art);
  // Tree and rock centres are spaced against the road tile, both paths,
  // the water outline and nearby footprints before baking the layout.
  for(const [i,[x,z,r]] of planting.rocks.entries()){
    const y=art.floor(x,z)+relief(x,z);
    art.rock(x,z,r,r*(.7+.25*Math.sin(i*1.48)),y,['#978879','#a69787','#b6a592','#8f8173'][i%4],x);
    if(i%3===0)art.rock(x+r*.25,z-r*.12,r*.68,r*.69,y+r*.46,'#b8aa96',z);
    if(i%26===25)yield;
  }
  for(const [i,[x,z,h]] of planting.trees.entries()){
    art.tree(x,z,h,canopy[i%canopy.length],i%31===0&&h>.77&&h<1.22,'solid',relief(x,z));
    if(h>1.29){
      // Lower, offset crowns fill the understory without pushing trunks
      // out to the edge of the clear strip beside the path.
      const a=x+.24*h*Math.cos(i),b=z+.24*h*Math.sin(i);
      art.tree(a,b,h*.49,canopy[(i+3)%canopy.length],false,'solid',relief(a,b));
    }
    if(i%35===34)yield;
  }
}
