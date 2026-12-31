import type { MapPolygon } from './region';

const neighbours=new WeakMap<MapPolygon,MapPolygon[]>();
export const channelWidth=(f:MapPolygon)=>f.k==='river'?2.5:f.k==='canal'?1.25:.63;

// Only open water has a join. Never erase a bank because a road, park or
// decorative pond is nearby. Work on each dataset once, outside the frame loop.
export function linkWaterBodies(features:MapPolygon[]){
  const boxes=features.filter(f=>f.p.length>=2).map(f=>{
    let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
    for(let i=0;i<f.p.length;i++){
      const x=f.p[i][0],z=f.p[i][1];
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z);
    }
    return {f,l,r,t,b};
  }).sort((a,b)=>a.l-b.l);
  function collect(a:typeof boxes[number],b:typeof boxes[number]){
    if(a.f.line)return;
    // Keep references only. Inspect edges lazily when a bank is painted.
    const margin=b.f.line?channelWidth(b.f)/2+.17:.205;
    if(a.r+margin<b.l||b.r+margin<a.l||a.b+margin<b.t||b.b+margin<a.t)return;
    const list=neighbours.get(a.f);
    if(list)list.push(b.f);
    else neighbours.set(a.f,[b.f]);
  }
  for(const {f} of boxes)neighbours.delete(f);
  for(let i=0;i<boxes.length;i++){
    const a=boxes[i];
    for(let j=i+1;j<boxes.length&&boxes[j].l<=a.r+1.5;j++){
      const b=boxes[j];
      if(a.t>b.b+1.5||b.t>a.b+1.5)continue;
      collect(a,b);collect(b,a);
    }
  }
}

// G is the fraction of shore paint to remove. The moving, world-space
// surface shows through without tinting the stream or outlining the join.
// Restrict work to edge rectangles, not a lake × all channels scan.
export function mouthMask(f:MapPolygon,left:number,top:number,sx:number,sz:number,size:number,bank:Uint8Array){
  const bodies=neighbours.get(f);
  if(!bodies)return;
  let mask:Uint8Array|undefined;
  const pixel=Math.hypot(sx,sz);
  function stroke(x:number,z:number,u:number,v:number,r:number){
    if(x===u&&z===v)return;
    const inner=r+pixel*.85+.09,fade=Math.max(.95,1.8*r,pixel*2),reach=inner+fade;
    const dx=u-x,dz=v-z,d2=dx*dx+dz*dz;
    const c0=Math.max(0,Math.floor((Math.min(x,u)-reach-left)/sx)),c1=Math.min(size-1,Math.floor((Math.max(x,u)+reach-left)/sx));
    const j0=Math.max(0,Math.floor((Math.min(z,v)-reach-top)/sz)),j1=Math.min(size-1,Math.floor((Math.max(z,v)+reach-top)/sz));
    for(let row=j0;row<=j1;row++){
      const b=top+(row+.5)*sz-z;
      for(let col=c0;col<=c1;col++){
        const k=row*size+col;
        if(bank[k]===255)continue;
        const a=left+(col+.5)*sx-x;
        const t=Math.min(1,Math.max(0,(a*dx+b*dz)/d2));
        const dist=(a-t*dx)**2+(b-t*dz)**2;
        if(dist>=reach*reach)continue;
        const q=Math.max(0,(Math.sqrt(dist)-inner)/fade);
        mask??=new Uint8Array(bank.length);
        mask[k]=Math.max(mask[k],Math.round(255*(1-q*q*(3-2*q))));
      }
    }
  }
  for(const body of bodies){
    const r=body.line?channelWidth(body)/2:.035;
    // Paint across overlaps too, even when the far edge of the adjoining
    // lake is entirely outside this texture. Odd/even spans preserve holes.
    const rows:number[][]|undefined=body.line?undefined:new Array(size);
    for(const ring of body.line?[body.p]:[body.p,...body.holes??[]]){
      for(let i=body.line?1:0;i<ring.length;i++){
        const a=ring[i?i-1:ring.length-1],b=ring[i];
        const x=a[0],z=a[1],u=b[0],v=b[1];
        if(Math.min(z,v)>top+size*sz+r+.17||Math.max(z,v)<top-r-.17)continue;
        if(rows&&z!==v){
          const first=Math.max(0,Math.ceil((Math.min(z,v)-top)/sz-.5));
          const end=Math.min(size,Math.ceil((Math.max(z,v)-top)/sz-.5));
          for(let row=first;row<end;row++){
            const t=(top+(row+.5)*sz-z)/(v-z);
            (rows[row]??=[]).push(Math.ceil((x+(u-x)*t-left)/sx-.5));
          }
        }
        if(Math.min(x,u)<=left+size*sx+r+.17&&Math.max(x,u)>=left-r-.17)stroke(x,z,u,v,r);
      }
    }
    rows?.forEach((cuts,row)=>{
      cuts.sort((a,b)=>a-b);
      for(let i=1;i<cuts.length;i+=2){
        const start=Math.max(0,cuts[i-1]),end=Math.min(size,cuts[i]);
        if(start>=end)continue;
        mask??=new Uint8Array(bank.length);
        mask.fill(255,row*size+start,row*size+end);
      }
    });
  }
  return mask;
}
