import { MathUtils } from 'three';
import { pointInPolygon } from './geo.mjs';
import { classicHall, crownCorner, crownEastHall, crownNorthHall, nilouferHall, palaceHall } from './gudimalkapur-hall-layout';
import type { Ring } from './site-model-kit';

type Bounds=[number,number,number,number];
type Sample=(x:number,z:number)=>number;

// Align all four edges with the coarse city grid. The local pad interpolates the
// original mesh at those edges and leaves the through roads at their original grade.
const bounds:Bounds=[-381.5625,177.1875,-340.3125,216.5625];
const segments=96;
const backLane:Ring=[[-372.48,186.6],[-362.67,187.95],[-361.63,187.76],[-356.24,185.17]];
const hillLane:Ring=[[-361.93,183.43],[-360.87,187.4]];
const sideLane:Ring=[[-362.28,207.10],[-356.73,200],[-355.87,198.90]];
const terraces:{parts:Ring[];height:number;edge:number;blend:number}[]=[
  {parts:[nilouferHall],height:-3.97,edge:.35,blend:.96},
  {parts:[crownNorthHall,crownCorner,crownEastHall],height:-2.94,edge:.27,blend:1.47},
  {parts:[classicHall],height:-2.97,edge:.32,blend:1.51},
  {parts:[palaceHall],height:-3.22,edge:.36,blend:1.60},
];
const padBounds=terraces.map(({parts,blend})=>{
  const points=parts.flat();
  return [Math.min(...points.map(([x])=>x))-blend,Math.min(...points.map(([,z])=>z))-blend,
    Math.max(...points.map(([x])=>x))+blend,Math.max(...points.map(([,z])=>z))+blend];
});

function distanceToEdges(x:number,z:number,path:Ring,closed:boolean) {
  let closest=Infinity;
  const edges=path.length-Number(!closed);
  for(let i=0;i<edges;i++){
    const [ax,az]=path[i],[bx,bz]=path[(i+1)%path.length];
    const dx=bx-ax,dz=bz-az;
    const t=MathUtils.clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);
    const rx=x-ax-t*dx,rz=z-az-t*dz;
    closest=Math.min(closest,rx*rx+rz*rz);
  }
  return Math.sqrt(closest);
}

export function gudimalkapurTerrain(base:Sample) {
  const [west,north,east,south]=bounds;
  const stride=segments+1,dx=(east-west)/segments,dz=(south-north)/segments;
  const heights=new Float32Array(stride*stride);
  for(let row=0;row<stride;row++)for(let col=0;col<stride;col++){
    const x=west+col*dx,z=north+row*dz;
    const original=base(x,z);
    let strength=0,level=original;
    for(let i=0;i<terraces.length;i++){
      const [left,top,right,bottom]=padBounds[i];
      if(x<left||x>right||z<top||z>bottom)continue;
      const terrace=terraces[i];
      let distance=Infinity;
      for(const ring of terrace.parts)
        distance=Math.min(distance,pointInPolygon(x,z,ring)?0:distanceToEdges(x,z,ring,true));
      const baseWeight=1-MathUtils.smoothstep(distance,terrace.edge,terrace.blend);
      const street=Math.min(distanceToEdges(x,z,backLane,false),distanceToEdges(x,z,hillLane,false),
        distanceToEdges(x,z,sideLane,false));
      const weight=baseWeight*MathUtils.smoothstep(street,.49,1.01);
      if(weight>strength){
        level=MathUtils.lerp(original,terrace.height,weight);
        strength=weight;
      }
    }
    heights[row*stride+col]=level;
  }
  return {
    name:'Gudimalkapur venue terraces',bounds,segments,heights,
    contains:(x:number,z:number)=>x>=west&&x<=east&&z>=north&&z<=south,
    sample(x:number,z:number){
      const u=MathUtils.clamp((x-west)/dx,0,segments),v=MathUtils.clamp((z-north)/dz,0,segments);
      const col=Math.min(segments-1,Math.floor(u)),row=Math.min(segments-1,Math.floor(v));
      const s=u-col,t=v-row,at=row*stride+col;
      const a=heights[at],b=heights[at+1],c=heights[at+stride],d=heights[at+stride+1];
      return s+t<=1?a+(b-a)*s+(c-a)*t:d+(c-d)*(1-s)+(b-d)*(1-t);
    },
  };
}
