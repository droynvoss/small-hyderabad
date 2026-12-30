import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from 'three';
import {pavementCoverage,streetPropsReady} from '../src/pavement-coverage.ts';

test('traffic follows the local street fade across a district seam and mobile overview swap',()=>{
  const root=new Group(),a=new Group(),b=new Group();
  root.add(a,b);
  for(const tile of [a,b])tile.userData.style={streets:new Group(),roads:{streets:{value:1}}};
  const style=b.userData.style;
  style.roads.streets.value=.55;
  assert.equal(pavementCoverage(a),1);
  assert.equal(pavementCoverage(b),0);
  style.roads.streets.value=.84;
  assert.ok(Math.abs(pavementCoverage(b)-.5)<1e-6);
  assert.equal(streetPropsReady(b),false);
  style.streets.visible=false;
  assert.equal(pavementCoverage(b),0);
  style.streetOverview=new Group();
  style.roads.streets.value=1;
  assert.equal(pavementCoverage(b),1);
  assert.equal(streetPropsReady(b),true);
  b.visible=false;
  assert.equal(pavementCoverage(b),0);
  root.remove(a);
  assert.equal(pavementCoverage(a),0);
  assert.equal(pavementCoverage(undefined),0);
});
