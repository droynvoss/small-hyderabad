import type { MapPoint } from './transit-data';
import type { MapPolygon } from './region';
import { roundBank } from './lake-banks';

// Spring points of the 21 bays, in order from the north abutment.
export const springing:MapPoint[]=[[-278.19,599.68],[-277,604.87],[-275.74,607.95],[-273.07,612.45],
  [-270.96,616.5],[-268.22,620.32],[-265.2,623.79],[-262.58,627.21],[-259.56,630.92],[-256.49,634.28],
  [-252.67,637.24],[-248.97,639.52],[-245.15,642.26],[-241.11,644.83],[-237.12,646.76],[-232.67,648.53],
  [-227.77,650.64],[-223.45,651.55],[-220.14,652.46],[-215.81,652.41],[-212.11,652.52],[-209.54,652.58]];
export const archSteps=16;

// Concentric offsets keep the crest equally wide at the spring and apex.
export function arch(a:MapPoint,b:MapPoint,depth:number,angle:number):MapPoint {
  const dx=b[0]-a[0],dz=b[1]-a[1],r=.5-depth/Math.hypot(dx,dz);
  const along=.5-r*Math.cos(angle),across=r*Math.sin(angle);
  return [a[0]+dx*along-dz*across,a[1]+dz*along+dx*across];
}

export function islandBank(ring:number[][]):MapPoint[]{
  return roundBank(ring,2.65,true);
}

export function reservoirBank(area:MapPolygon):MapPolygon{
  const at=(p:MapPoint)=>area.p.findIndex(([x,z])=>x===p[0]&&z===p[1]);
  const start=at(springing.at(-1)!),end=at(springing[0]);
  if(start<0||end<=start)return area;
  const p:MapPoint[]=[];
  for(let i=springing.length-1;i>0;i--){
    for(let k=archSteps;k>=0;k--){
      // End beneath solid stone. Even with the bund culled this is
      // exactly the same shoreline, including the little returns.
      p.push(arch(springing[i-1],springing[i],.12,k*Math.PI/archSteps));
    }
  }
  const outer=area.p.slice(end+1).concat(area.p.slice(1,start));
  // This is an open run: never round the two abutments toward a
  // phantom chord across the reservoir.
  const bank=roundBank(roundBank(outer,3.6,false,true),1.25,false,true);
  p.push(...bank,p[0]);
  return {...area,p,holes:area.holes?.map(islandBank)};
}
