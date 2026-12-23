import { pointInPolygon } from './geo.mjs';
import survey from './compound-infill.json';

type Context={ring:number[][];ids:string[]};
const plans:Record<string,Context|undefined>=survey;

export function compoundContext(id:string,key?:string){
  if(key?.startsWith('khajaguda-building:')||key?.startsWith('nanakramguda:'))return plans[key.split(':')[1]];
  if(key?.startsWith('kukatpally:')||key==='bhooja')return plans[key];
  return plans[id];
}

const plots=Object.values(survey).map(({ring})=>{
  const x=ring.map(p=>p[0]),z=ring.map(p=>p[1]);
  return {ring,left:Math.min(...x),right:Math.max(...x),top:Math.min(...z),bottom:Math.max(...z)};
});

// Filter once per tree tile. Keep the generic scatter outside the planted gardens.
export function compoundTreeClearance(west:number,north:number,east:number,south:number){
  const near=plots.filter(p=>p.left<east&&p.right>west&&p.top<south&&p.bottom>north);
  if(!near.length)return;
  return (x:number,z:number)=>near.some(p=>x>=p.left&&x<=p.right&&z>=p.top&&z<=p.bottom&&pointInPolygon(x,z,p.ring));
}
