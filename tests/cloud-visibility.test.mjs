import assert from 'node:assert/strict';
import {test} from 'node:test';
import {cloudViewportClear} from '../src/cloud-visibility.mjs';

const boundary=[[0,0],[100,0],[100,100],[0,100]];
test('interior views can skip the cloud shader while the shore and fringe keep it',()=>{
  assert.equal(cloudViewportClear([30,25,71,74],boundary,15),true);
  assert.equal(cloudViewportClear([10,25,71,74],boundary,15),false);
  assert.equal(cloudViewportClear([-5,25,71,74],boundary,0),false);
  assert.equal(cloudViewportClear([110,25,171,74],boundary,0),false);
});
test('a concave edge crossing the viewport keeps the cloud pass enabled',()=>{
  const inlet=[[0,0],[100,0],[100,100],[60,100],[60,45],[40,45],[40,100],[0,100]];
  assert.equal(cloudViewportClear([22,32,77,66],inlet,0),false);
  assert.equal(cloudViewportClear([18,12,83,39],inlet,1),true);
});
