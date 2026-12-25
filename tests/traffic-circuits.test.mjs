import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {loadSource} from './load-source.mjs';
import { districtTraffic } from '../scripts/district-traffic.mjs';
import { packPath } from '../scripts/map-distribution.mjs';
import { unpackPaths } from '../src/map-data.mjs';
import { isCharminarPlazaRoad } from '../src/charminar-pedestrian.mjs';
import { roadKey,directionOf } from '../src/hyderabad-flyovers.mjs';
import { roadSignature,trafficCircuits } from '../src/traffic-circuits.mjs';

test('precomputed trips close on production roads and cover both Durgam carriageways',async()=>{
  const load=name=>JSON.parse(readFileSync(new URL('../public/data/'+name+'.json',import.meta.url),'utf8'));
  const {trafficNetwork}=await loadSource('traffic-network');
  const source=[...load('road-centerlines'),...load('road-connectors')];
  source.forEach(packPath);
  const roads=trafficNetwork(unpackPaths(source)).filter(r=>!isCharminarPlazaRoad(r));
  const {count,signature,routes}=load('traffic-circuits');
  assert.equal(count,roads.length);
  assert.equal(signature,roadSignature(roads));
  assert.notEqual(signature,roadSignature(roads.slice().reverse()));
  const deck=new Set(),used=new Set();
  for(const [w,n,e,s,,, ...ids] of routes){
    let start,previous;
    for(const id of ids){
      const r=roads[Math.abs(id)-1];
      assert.ok(r&&directionOf(r)!==-Math.sign(id));
      const from=roadKey(id<0?r.p.at(-1):r.p[0]);
      if(previous)assert.equal(from,previous);
      start??=from;
      previous=roadKey(id<0?r.p[0]:r.p.at(-1));
      for(const [x,z] of r.p)assert.ok(x>=w&&x<=e&&z>=n&&z<=s);
      if(r.y===1&&r.k==='secondary'&&r.p.some(([x,z])=>Math.abs(x+795)<20&&Math.abs(z+298)<12))deck.add(from);
      used.add(id);
    }
    assert.equal(previous,start);
  }
  assert.equal(deck.size,2);
  assert.ok(used.size>15000);
});

test('neighbourhood routes snap only inside the shoulder and stay in their tile',()=>{
  const street=p=>({k:'residential',p});
  const roads=[street([[1,4],[32,4]]),street([[4,4.08],[4,17]]),
    street([[4,17],[20,17]]),street([[20,17],[20,4]])];
  const run=()=>districtTraffic(roads,'0_0',40);
  const result=run();
  assert.equal(result.length,1);
  assert.deepEqual(result,run());
  assert.equal(districtTraffic(roads,'1_0',40),undefined);
  roads[1].y=1;
  assert.equal(run(),undefined);
  roads[1].y=0;
  roads[1].p[0][1]=4.4;
  assert.equal(run(),undefined);
});

test('the unbaked regional generator can close a two-way loop',()=>{
  const corners=[[0,0],[40,0],[40,40],[0,40]];
  const gen=trafficCircuits(corners.map((p,i)=>({p:[p,corners[(i+1)%4]],k:'primary'})));
  let step;
  do{step=gen.next();}while(!step.done);
  assert.equal(step.value.routes.length,2);
});
