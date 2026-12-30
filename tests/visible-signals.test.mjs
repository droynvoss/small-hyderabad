import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loadSource} from './load-source.mjs';

test('offscreen signal meshes compact without changing stop phases or losing their lens positions',async()=>{
  const {TrafficSignals}=await loadSource('traffic-signals');
  const signals=new TrafficSignals(()=>0);
  const [poles,heads,lenses,active]=signals.group.children;
  const n=poles.count;
  assert.ok(n>20);
  const original=active.instanceMatrix.array.slice();
  for(const slot of [7,n-1,1]){
    let i=0;
    signals.update(0,false,40,{intersectsSphere:()=>i++===slot});
    assert.equal(poles.count,1);
    assert.equal(heads.count,1);
    assert.equal(lenses.count,3);
    assert.equal(active.count,1);
    assert.deepEqual(active.instanceMatrix.array.slice(0,16),original.slice(slot*16,slot*16+16));
    assert.equal(signals.stops.length,n);
  }
  signals.update(0,false,40);
  assert.equal(active.count,n);
  assert.deepEqual(active.instanceMatrix.array,original);
});