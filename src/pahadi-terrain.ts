import {MathUtils} from 'three';
import survey from './pahadi-elevation.json';

type Bounds=[number,number,number,number];
const bounds=survey.bounds as Bounds;
type Sample=(x:number,z:number)=>number;
const segments=survey.segments;

export function pahadiTerrain(base:Sample,relief:number) {
  const [west,north,east,south]=bounds;
  const stride=segments+1,dx=(east-west)/segments,dz=(south-north)/segments;
  const heights=new Float32Array(stride*stride);
  for(let row=0;row<stride;row++)for(let col=0;col<stride;col++){
    const measured=survey.elevationDecimetres[row][col]*relief/100;
    const inset=Math.min(row,col,segments-row,segments-col);
    const original=base(west+col*dx,north+row*dz);
    heights[row*stride+col]=MathUtils.lerp(original,measured,MathUtils.smoothstep(inset,0,6));
  }
  return {
    bounds,segments,heights,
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
