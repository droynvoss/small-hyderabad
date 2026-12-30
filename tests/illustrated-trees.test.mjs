import test from 'node:test';
import assert from 'node:assert/strict';
import {loadSource as load} from './load-source.mjs';

test('painted sprays stay within the street clearance and the canopy budgets',async()=>{
  const {groveShape}=await load('tree-crown');
  for(const street of [false,true])for(const [near,campus,budget] of [[false,false,21],[true,false,111],[false,true,39]]){
    for(const form of street&&!campus?['standard','rain','flower']:['standard']){
      const shape=groveShape(near,street,campus,form);
      const {position:p,normal:n,color:c}=shape.attributes;
      assert.equal(p.count,c.count);
      assert.equal(p.count,n.count);
      assert.ok(p.count<=budget*3);
      let maxHeight=0;
      for(let i=0;i<p.count;i++){
        assert.ok(Math.hypot(p.getX(i),p.getZ(i))<=1);
        assert.ok(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<1e-5);
        maxHeight=Math.max(maxHeight,p.getY(i));
      }
      assert.equal(maxHeight,1);
      shape.dispose();
    }
  }
});

test('garden suggestions are local, deterministic and leave the bazaar and surveyed canopy clear',async()=>{
  const {neighbourhoodGardens,sainikpuriGardens}=await load('map-road-canopies');
  const {inKbrPilot}=await load('kbr-pilot-area');
  assert.deepEqual([...neighbourhoodGardens(400,400,200)],[]);
  for(const [scatter,x,z,limit] of [
    [neighbourhoodGardens,0,0,800],
    [neighbourhoodGardens,-600,-400,1600],
    [sainikpuriGardens,800,-1000,15000],
  ]){
    const trees=[...scatter(x,z,200)];
    assert.deepEqual(trees,[...scatter(x,z,200)]);
    assert.ok(trees.length>100&&trees.length<limit);
    for(const t of trees){
      assert.ok(t.x-t.s>=x&&t.z-t.s>=z&&t.x+t.s<=x+200&&t.z+t.s<=z+200);
      assert.ok(!inKbrPilot(t.x,t.z));
      assert.ok(t.x<=117||t.x>=124||t.z<=127||t.z>=142);
    }
  }
});
