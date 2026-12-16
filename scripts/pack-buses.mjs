import { gzipSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

// Store every leg exactly once. Include whole trips so a passenger can
// track a Pushpak all the way back into town while the rest loads.
export function writeBusPacks({legs,routes}){
  const south=legs.map(([,,points])=>{
    let z=0;
    for(let i=1;i<points.length;i+=2)if((z+=points[i])>=160000)return true;
    return false;
  });
  const local=[],other=[];
  for(const route of routes){
    (route[3].some((id,i)=>i%2===0&&south[id])?local:other).push(route);
  }
  // Separate stop IDs can resolve to identical labels and road geometry.
  // Share those legs, but preserve distinct travel times along the same path.
  const signatures=legs.map(leg=>JSON.stringify(leg));
  const index=new Map();
  let trips=0,patterns=0;
  function write(path,services){
    const subset=[],bySchedule=new Map();
    for(const [number,direction,times,sequence] of services){
      const steps=sequence.map((id,i)=>{
        if(i%2)return id;
        const key=signatures[id];
        if(!index.has(key)){
          index.set(key,index.size);
          subset.push(legs[id]);
        }
        return index.get(key);
      });
      const key=JSON.stringify([number,direction,steps]);
      const existing=bySchedule.get(key);
      if(existing)existing[2]=[...new Set([...existing[2],...times])].sort((a,b)=>a-b);
      else bySchedule.set(key,[number,direction,times,steps]);
    }
    const routes=[...bySchedule.values()];
    patterns+=routes.length;
    for(const route of routes)trips+=route[2].length;
    const data=gzipSync(JSON.stringify({legs:subset,routes}),{level:9});
    writeFileSync(path,data);
    return data.length;
  }
  const bytes=write('src/bus-south.gz',local)+write('src/bus-routes.gz',other);
  return {bytes,patterns,trips,legs:index.size};
}
