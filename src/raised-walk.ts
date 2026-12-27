import * as T from 'three';

// Add a solid steel deck and open rails to the survey's elevated walks.
// All spans in a tile share one batch. Coordinates are in map units (10 m).
export const filmNagarStairs=[[-570.99,-139.55,-570.22,-140.68],[-573.6,-141.63,-572.49,-143.06]] as const;

type Batch={points:number[];indices:number[];colors:number[]};
type Point=number[];
const steel=new T.Color('#485d69'),rail=new T.Color('#9fb4ba'),concrete=new T.Color('#d3c9b3');

export function raisedWalk({points,indices,colors}:Batch){
  const up=(p:Point,y:number)=>[p[0],p[1]+y,p[2]];
  function face(a:Point,b:Point,c:Point,d:Point,color:T.Color){
    const i=points.length/3;
    points.push(...a,...b,...c,...d);
    indices.push(i,i+1,i+2,i,i+2,i+3);
    for(let j=0;j<4;j++)colors.push(color.r,color.g,color.b);
  }
  function edge(a:Point,b:Point,stairs=false){
    const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
    if(length<.001)return;
    face(a,b,up(b,-.056),up(a,-.056),steel);
    for(const h of [.05,.104]){
      face(up(a,h),up(b,h),up(b,h+.012),up(a,h+.012),rail);
    }
    const count=Math.ceil(length/(stairs?.18:.235));
    for(let i=0;i<=count;i++){
      const t=i/count;
      const p=[a[0]+dx*t,a[1]+(b[1]-a[1])*t,a[2]+dz*t];
      const q=[p[0]+dx*.011/length,p[1],p[2]+dz*.011/length];
      face(p,q,up(q,.106),up(p,.106),steel);
    }
  }
  function deck(a:Point,b:Point,c:Point,d:Point,openEnds=false){
    face(a,b,d,c,concrete);
    face(up(a,-.056),up(c,-.056),up(d,-.056),up(b,-.056),steel);
    if(!openEnds){edge(a,c);edge(b,d);return;}
    // Open the north side at the landings for the two stair flights.
    const inset=(p:Point,q:Point)=>{
      const t=Math.min(.21,.112/Math.hypot(p[0]-q[0],p[2]-q[2]));
      return p.map((v,i)=>v+(q[i]-v)*t);
    };
    edge(inset(a,c),inset(c,a));edge(b,d);
  }
  // OSM ways 477873098 and 477873099 are missing from the packed street
  // classes. They descend along the kerbs of Film Nagar Main Road.
  function stair(x:number,z:number,u:number,v:number,height:number,floor:number){
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;
    const at=(t:number,y:number,r:number)=>[x+dx*t+nx*r,y,z+dz*t+nz*r];
    const end=.13,n=Math.max(1,Math.round((height-floor)/.018));
    const left=at(-.055,height,-.105),right=at(-.055,height,.105);
    face(left,right,at(end,height,.105),at(end,height,-.105),concrete);
    edge(left,right);
    for(const s of [-1,1]){
      const r=s*.104;
      const a=at(end,height,r),b=at(1,floor,r);
      edge(a,b,true);
      face(a,b,up(b,-.043),up(a,-.043),rail);
      const p=at(0,height,s*.078),q=at(.048,height,s*.078);
      face(p,q,up(q,floor-height),up(p,floor-height),steel);
      face(p,at(0,height,0),at(0,floor,0),up(p,floor-height),steel);
    }
    for(let j=0;j<n;j++){
      const a=end+(1-end)*j/n,b=end+(1-end)*(j+1)/n;
      const y=height+(floor-height)*j/n,next=height+(floor-height)*(j+1)/n;
      face(at(a,y,-.104),at(a,y,.104),at(b,y,.104),at(b,y,-.104),concrete);
      face(at(b,y,-.104),at(b,y,.104),at(b,next,.104),at(b,next,-.104),steel);
    }
  }
  return {deck,stair};
}
