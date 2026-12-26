import { createServer } from 'vite';
import { readFileSync, writeFileSync } from 'node:fs';
import { roadSignature, trafficCircuits } from '../src/traffic-circuits.mjs';
import { lakefrontTrip } from '../src/lakefront-roads.mjs';
import { directionOf,roadKey } from '../src/hyderabad-flyovers.mjs';
import { isCharminarPlazaRoad } from '../src/charminar-pedestrian.mjs';

function priorityRoutes(roads,graph,covered,add){
  add(lakefrontTrip(graph.entries),72);
  const connections=new Map();
  for(const road of graph.entries.keys()){
    for(const endpoint of [road.p[0],road.p.at(-1)]){
      const key=roadKey(endpoint);
      if(!connections.has(key))connections.set(key,[]);
      connections.get(key).push(road);
    }
  }
  for(const [i,profile] of ['saidabad-up','saidabad-down'].entries()){
    const exit=roads.find(item=>item.profile===profile);
    if(!exit)continue;
    const junction=roadKey(exit.p[0]);
    const approach=connections.get(junction)?.find(road=>
      road.k==='primary'&&(road.y??0)===i&&directionOf(road)!==-1&&roadKey(road.p.at(-1))===junction);
    add(graph.trip(graph.entries.get(approach??exit)?.[0],exit),2);
  }
  // Preserve the extra junction feeds, including the market delivery circuit.
  for(const [point,kind,count] of [
    [[429.03,-399],'primary',18],[[336.63,-20.23],'primary',18],
    [[238.08,-425.28],'trunk',19],
    [[-222.63,-349.64],'trunk',55],[[-219.61,-353.68],'secondary',48],
    [[913.06,648.86],'tertiary',18],[[915.77,650.64],'primary',48],[[910.97,651.10],'primary',54],
    [[-896.24,-515.71],'primary',32],
    [[-134.95,-246.06],'trunk',32],[[-133.04,-240.48],'trunk',20],
    [[60.83,346.3],'tertiary',-16],
  ]){
    const key=roadKey(point);
    const road=connections.get(key)?.find(r=>!r.y&&roadKey(r.p.at(-1))===key&&r.k===kind);
    const first=graph.entries.get(road)?.find(edge=>!edge.reverse);
    if(first&&!covered.has(first))add(graph.trip(first,undefined,1450),count);
  }
}

// Some one-way flyovers have no legal cycle in the mapped network. Trace
// their approaches both ways using exactly the same turns as closed trips.
// Leave the endpoints on surface streets where cars can enter/leave view.
function throughTrips(graph,covered,add){
  const inbound=new Map(),length=new Map(),seeds=[];
  for(const list of graph.entries.values())for(const edge of list){
    const {road}=edge;
    let distance=0;
    for(let i=1;i<road.p.length;i++){
      const [x,z]=road.p[i-1],[u,v]=road.p[i];
      distance+=Math.hypot(u-x,v-z);
    }
    length.set(edge,distance);
    if(!covered.has(edge)&&(road.y||(distance>=45&&/^(primary|trunk|motorway)$/.test(road.k))))seeds.push(edge);
    for(const to of graph.next(edge)){
      if(!inbound.has(to))inbound.set(to,[]);
      inbound.get(to).push(edge);
    }
  }
  seeds.sort((a,b)=>Number(!!b.road.y)-Number(!!a.road.y)||length.get(b)-length.get(a));
  for(const seed of seeds){
    if(covered.has(seed)||seed.start===seed.end)continue;
    const seen=new Set([seed.start,seed.end]),edges=[seed];
    for(const forward of [true,false]){
      let current=seed,run=0;
      for(let i=0;i<32;i++){
        let best,score=-Infinity;
        for(const other of forward?graph.next(current):inbound.get(current)??[]){
          if(seen.has(forward?other.end:other.start))continue;
          const a=forward?current:other,b=forward?other:current;
          const straight=-(a.inward[0]*b.outward[0]+a.inward[1]*b.outward[1]);
          const value=straight+(a.road.k===b.road.k ? .3 : 0)+(a.road.y&&a.road.y===b.road.y?4:0);
          if(value>score){score=value;best=other;}
        }
        if(!best)break;
        seen.add(forward?best.end:best.start);
        if(forward)edges.push(best);else edges.unshift(best);
        current=best;
        run=best.road.y?0:run+length.get(best);
        if(run>=30)break;
      }
    }
    if(edges[0].road.y||edges.at(-1).road.y||edges.length<3)continue;
    let fresh=0,total=0;
    for(const edge of edges){
      total+=length.get(edge);
      if(!covered.has(edge)&&(seed.road.y?edge.road.y===seed.road.y:!edge.road.y))fresh+=length.get(edge);
    }
    if(fresh<(seed.road.y?4:45)||total<16)continue;
    add({edges,closed:false},fresh);
  }
}

const load=name=>JSON.parse(readFileSync('public/data/'+name+'.json','utf8'));
const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},
  server:{middlewareMode:true,hmr:false,ws:false,watch:null}});
try {
  const {trafficNetwork}=await server.ssrLoadModule('/src/traffic-network.ts');
  const roads=trafficNetwork([...load('road-centerlines'),...load('road-connectors')])
    .filter(road=>!isCharminarPlazaRoad(road));
  const gen=trafficCircuits(roads,priorityRoutes,throughTrips);
  let step;
  do{step=gen.next();}while(!step.done);
  const {routes,feeds,edges,coverage,deck}=step.value;
  if(deck!==2)throw Error('Both Durgam carriageways must have a continuous return route');
  const file='public/data/traffic-circuits.json';
  const data=JSON.stringify({count:roads.length,signature:roadSignature(roads),routes,feeds})+'\n';
  console.log({roads:roads.length,routes:routes.length,feeds:feeds.length,edges,coverage,deck,bytes:data.length});
  if(process.argv.includes('--check')){
    if(readFileSync(file,'utf8').trim()!==data.trim())throw Error('Run node scripts/bake-traffic.mjs to refresh the traffic index');
  }else writeFileSync(file,data);
}finally{await server.close();}
