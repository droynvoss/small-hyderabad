import type { MapPolygon } from './region';
import type { MapPoint } from './transit-data';

// Round abrupt turns in simplified shoreline surveys. Keep straight stretches,
// narrow bends, engineered corners and the original islands intact.
export function roundBank(ring:number[][],reach=1.65,organic=false,open=false):MapPoint[]{
  const closed=ring[0][0]===ring.at(-1)![0]&&ring[0][1]===ring.at(-1)![1];
  const n=ring.length-Number(closed),out:MapPoint[]=[];
  for(let i=0;i<n;i++){
    if(open&&(i===0||i===n-1)){out.push([ring[i][0],ring[i][1]]);continue;}
    const [x,z]=ring[i],[a,b]=ring[(i+n-1)%n],[c,d]=ring[(i+1)%n];
    const u=a-x,v=b-z,s=c-x,t=d-z,len=Math.hypot(u,v),next=Math.hypot(s,t);
    const cut=Math.min(reach,len*.29,next*.29);
    const dot=(u*s+v*t)/(len*next);
    if(cut<.045||dot<-.995||(!organic&&dot>.86)){out.push([x,z]);continue;}
    const steps=organic?6:cut>.8?5:3;
    for(let k=0;k<=steps;k++){
      const f=k/steps,left=(1-f)**2*cut/len,right=f*f*cut/next;
      out.push([x+u*left+s*right,z+v*left+t*right]);
    }
  }
  if(closed)out.push(out[0]);
  return out;
}

export function smoothLake(area:MapPolygon):MapPolygon{
  if(area.line||area.p.length<8||!area.n||!/(lake|cheru[vw]u|kunta|sagar|tank|reservoir)/i.test(area.n))return area;
  return {...area,p:roundBank(area.p,area.n==='Kapra lake'?3.2:1.65)};
}
