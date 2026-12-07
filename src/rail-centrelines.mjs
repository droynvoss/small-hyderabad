import {smoothRoad} from './road-layout.mjs';

const key=([x,z])=>x.toFixed(2)+','+z.toFixed(2);
const turn=(a,b,c)=>{
  const x=b[0]-a[0],z=b[1]-a[1],dx=c[0]-b[0],dz=c[1]-b[1];
  return (x*dx+z*dz)/(Math.hypot(x,z)*Math.hypot(dx,dz)||1);
};

/** Join ways at genuine two-way rail vertices without building links across switches or buffer stops. */
export function continuousRailways(ways){
  const endpoints=new Map(),inside=new Set();
  const pieces=ways.map(way=>{
    const p=way.p.filter((point,i)=>!i||key(point)!==key(way.p[i-1]));
    return {...way,p};
  }).filter(({p})=>p.length>1);
  for(const [i,{p}] of pieces.entries()){
    for(const at of p.slice(1,-1))inside.add(key(at));
    for(const at of [p[0],p.at(-1)]){
      const id=key(at),list=endpoints.get(id);
      if(list)list.push(i);else endpoints.set(id,[i]);
    }
  }
  const used=new Set(),result=[];
  for(const [i,way] of pieces.entries()){
    if(used.has(i))continue;
    used.add(i);
    const chain=[...way.p];
    const extend=()=>{
      for(let joining=true;joining;){
        const end=chain.at(-1),id=key(end),links=endpoints.get(id);
        joining=false;
        if(inside.has(id)||links?.length!==2)break;
        const other=links.find(index=>!used.has(index));
        if(other===undefined)break;
        const item=pieces[other];
        if(item.k!==way.k||item.y!==way.y)break;
        const p=key(item.p[0])===id?item.p:item.p.slice().reverse();
        if(turn(chain.at(-2),end,p[1])<.48)break;
        chain.push(...p.slice(1));
        used.add(other);
        joining=true;
      }
    };
    extend();
    chain.reverse();
    extend();
    chain.reverse();
    if(key(chain[0])===key(chain.at(-1))&&chain.length>4){
      // Start inside a segment to fillet the closed track's last corner too.
      const a=chain[0],b=chain[1],seam=[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
      chain.shift();
      chain.unshift(seam);
      chain.push(seam);
    }
    result.push({...way,p:smoothRoad(chain,.66)});
  }
  return result;
}
