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

const load=name=>JSON.parse(readFileSync('public/data/'+name+'.json','utf8'));
const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},
  server:{middlewareMode:true,hmr:false,ws:false,watch:null}});
try {
  const {trafficNetwork}=await server.ssrLoadModule('/src/traffic-network.ts');
  const roads=trafficNetwork([...load('road-centerlines'),...load('road-connectors')])
    .filter(road=>!isCharminarPlazaRoad(road));
  const gen=trafficCircuits(roads,priorityRoutes);
  let step;
  do{step=gen.next();}while(!step.done);
  const {routes,edges,coverage,deck}=step.value;
  if(deck!==2)throw Error('Both Durgam carriageways must have a continuous return route');
  const file='public/data/traffic-circuits.json';
  const data=JSON.stringify({count:roads.length,signature:roadSignature(roads),routes})+'\n';
  console.log({roads:roads.length,routes:routes.length,edges,coverage,deck,bytes:data.length});
  if(process.argv.includes('--check')){
    if(readFileSync(file,'utf8').trim()!==data.trim())throw Error('Run node scripts/bake-traffic.mjs to refresh the traffic index');
  }else writeFileSync(file,data);
}finally{await server.close();}
