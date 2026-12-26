import { createRoadTrafficGraph } from './road-traffic.mjs';
import { directionOf } from './hyderabad-flyovers.mjs';

// A changed order can point into an unrelated street even when the count is identical.
export function roadSignature(roads) {
  let sum=0;
  for(const road of roads){
    sum=Math.imul(sum^directionOf(road),16777619);
    for(const [x,z] of road.p){
      sum=Math.imul(sum^Math.round(x*100),16777619);
      sum=Math.imul(sum^Math.round(z*100),16777619);
    }
  }
  return sum>>>0;
}

// Use the same generator for the offline bake and time-sliced regional fallbacks.
export function* trafficCircuits(roads,priorityRoutes,throughTrips) {
  const ids=new Map(roads.map((r,i)=>[r,i+1]));
  const graph=yield* createRoadTrafficGraph(roads.filter(r=>/^(motorway|trunk|primary|secondary|tertiary|residential|unclassified)(?:_link)?$/.test(r.k)));
  const covered=new Set(),routes=[],feeds=[];
  // Signed, one-based references reuse the exact geometry used to draw each road.
  function add(trip,minimum=0,fresh=0){
    if(!trip?.closed)return;
    record(trip,routes,minimum,fresh);
  }
  function record(trip,target,minimum,fresh){
    let w=Infinity,n=Infinity,e=-Infinity,s=-Infinity;
    const path=trip.edges.map(edge=>{
      covered.add(edge);
      const [x,z,u,v]=edge.extent;
      w=Math.min(w,x);n=Math.min(n,z);e=Math.max(e,u);s=Math.max(s,v);
      return ids.get(edge.road)*(edge.reverse?-1:1);
    });
    target.push([Math.floor(w),Math.floor(n),Math.ceil(e),Math.ceil(s),minimum,Math.round(fresh*10),...path]);
  }
  priorityRoutes?.(roads,graph,covered,add);
  // Seed viaducts and divided roads first. Charge only the newly served
  // distance to a circuit, so shared return streets do not fill up twice.
  const edges=[...graph.entries.values()].flat();
  const decks=new Set(edges.filter(({road})=>road.k==='secondary'&&road.y===1&&
    road.p.some(([x,z])=>Math.abs(x+795)<20&&Math.abs(z+298)<12)));
  const rank=({road:r})=>r.y?0:/motorway|trunk|primary/.test(r.k)?1:/secondary/.test(r.k)?2:3;
  edges.sort((a,b)=>Number(decks.has(b))-Number(decks.has(a))||rank(a)-rank(b));
  for(const first of edges){
    if(covered.has(first))continue;
    yield;
    const limit=priorityRoutes?(decks.has(first)?60000:rank(first)===0?1900:480):380;
    const trip=graph.trip(first,undefined,limit);
    if(!trip?.closed)continue;
    let fresh=0;
    for(const edge of trip.edges){
      if(covered.has(edge))continue;
      const p=edge.road.p;
      for(let i=1;i<p.length;i++)fresh+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
    }
    if(fresh>=5)add(trip,0,fresh);
  }
  throughTrips?.(graph,covered,(trip,fresh)=>record(trip,feeds,0,fresh));
  const deck=[...decks];
  return {routes,feeds,edges:edges.length,coverage:covered.size,deck:deck.filter(edge=>covered.has(edge)).length};
}
