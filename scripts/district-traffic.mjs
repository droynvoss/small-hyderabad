import { createRoadTrafficGraph, splitRoadJunctions } from '../src/road-traffic.mjs';

// A simplified long street often loses the vertex where a side street ends.
// Restore only near-coincident endpoints, never infer a turn at a line crossing.
function restoreJunctions(roads) {
  const cells=new Map(),key=(x,z)=>Math.floor(x/6)*65536+Math.floor(z/6);
  for(const road of roads)for(const point of [road.p[0],road.p.at(-1)]){
    const id=key(...point);
    if(!cells.has(id))cells.set(id,new Map());
    cells.get(id).set(point.join(','),point);
  }
  return roads.map(road=>{
    const p=[road.p[0]];
    for(const b of road.p.slice(1)){
      const [x,z]=p.at(-1),dx=b[0]-x,dz=b[1]-z,len=dx*dx+dz*dz;
      const hits=[];
      for(let i=Math.floor((Math.min(x,b[0])-.14)/6);i<=Math.floor((Math.max(x,b[0])+.14)/6);i++)
        for(let j=Math.floor((Math.min(z,b[1])-.14)/6);j<=Math.floor((Math.max(z,b[1])+.14)/6);j++){
          const points=cells.get(i*65536+j);
          if(!points)continue;
          for(const point of points.values()){
            const ax=point[0]-x,az=point[1]-z,t=(ax*dx+az*dz)/len;
            if(t>0&&t<1&&Math.min(t,1-t)**2*len>.04&&(ax-t*dx)**2+(az-t*dz)**2<.14**2)hits.push({point,t});
          }
        }
      hits.sort((a,b)=>a.t-b.t);
      for(const hit of hits)p.push(hit.point);
      p.push(b);
    }
    return {...road,p};
  });
}

// Only complete residential loops inside one tile. Store source road indices
// as well as the exact split points so the renderer can veto replaced lanes.
export function districtTraffic(roads,key,size) {
  const [col,row]=key.split('_').map(Number);
  const lanes=[];
  roads.forEach((r,id)=>{
    if(!r.y&&r.k==='residential'&&r.p.length>=2&&r.p.every(([x,z])=>
      Math.floor(x/size)===col&&Math.floor(z/size)===row))lanes.push({...r,id});
  });
  if(lanes.length<3)return;
  const gen=createRoadTrafficGraph(splitRoadJunctions(restoreJunctions(lanes)),10);
  let step;
  do{step=gen.next();}while(!step.done);
  const graph=step.value,used=new Set(),routes=[];
  for(const entries of graph.entries.values())for(const edge of entries){
    if(used.has(edge.road))continue;
    const trip=graph.trip(edge,undefined,90);
    if(!trip.closed)continue;
    const ids=new Set(),points=[];
    let shared=0;
    for(const {road,reverse} of trip.edges){
      ids.add(road.id);
      if(used.has(road))shared++;
      const p=reverse?road.p.slice().reverse():road.p;
      for(const [x,z] of p.slice(1))points.push(Math.round(x*100),Math.round(z*100));
    }
    if(shared*2>trip.edges.length)continue;
    for(const {road} of trip.edges)used.add(road);
    routes.push([[...ids],points]);
  }
  return routes.length?routes:undefined;
}
