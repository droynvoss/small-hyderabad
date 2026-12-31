import { pointInPolygon } from './geo.mjs';
import type { Ring } from './site-model-kit';

// Corner-only tests miss courtyards and re-entrant roof edges. Test every
// outline segment in the local axes of the proposed roof attachment.
export function onRoof(outline:Ring,x:number,z:number,w:number,d:number,turn:number,holes:Ring[]=[]){
  const c=Math.cos(turn),s=Math.sin(turn),u=w/2,v=d/2;
  if(!pointInPolygon(x,z,outline))return false;
  for(const ring of [outline,...holes]){
    if(ring!==outline&&pointInPolygon(x,z,ring))return false;
    for(let j=0;j<ring.length;j++){
      const [a,b]=ring[j],[e,f]=ring[(j+1)%ring.length];
      const px=(a-x)*c-(b-z)*s,pz=(a-x)*s+(b-z)*c;
      const dx=(e-a)*c-(f-b)*s,dz=(e-a)*s+(f-b)*c;
      if(Math.min(px,px+dx)>u||Math.max(px,px+dx)<-u||
        Math.min(pz,pz+dz)>v||Math.max(pz,pz+dz)<-v)continue;
      if(Math.abs(px*dz-pz*dx)<=u*Math.abs(dz)+v*Math.abs(dx))return false;
    }
  }
  return true;
}
