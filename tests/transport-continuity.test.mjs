import test from 'node:test';
import assert from 'node:assert/strict';
import {continuousRailways} from '../src/rail-centrelines.mjs';
import {splitRoadJunctions} from '../src/road-traffic.mjs';

test('an at-grade junction connects through roads even when both cross at an interior node',()=>{
  const crossing=[2,2];
  const main={p:[[0,2],crossing,[4,2]],k:'primary'};
  const street={p:[[2,0],crossing,[2,4]],k:'secondary'};
  assert.equal(splitRoadJunctions([main,street]).length,4);
  const flyover={...main,y:1};
  assert.deepEqual(splitRoadJunctions([flyover,street]),[flyover,street]);
});

test('touching rail ways join at a straight seam while mapped branches remain independent',()=>{
  const a={p:[[0,0],[4,0]],k:'rail'},b={p:[[4,0],[8,1]],k:'rail'};
  const [continuous]=continuousRailways([a,b]);
  assert.equal(continuousRailways([a,b]).length,1);
  assert.deepEqual(continuous.p[0],[0,0]);
  assert.deepEqual(continuous.p.at(-1),[8,1]);
  const branch={p:[[4,0],[3,2]],k:'rail'};
  assert.equal(continuousRailways([a,b,branch]).length,3);
});

test('existing rail circuits close on a smooth centreline without closing a branch end',()=>{
  const ring={p:[[0,0],[0,4],[4,4],[4,0],[0,0]],k:'rail'};
  const [formed]=continuousRailways([ring]);
  assert.deepEqual(formed.p[0],formed.p.at(-1));
  assert.notDeepEqual(formed.p[0],[0,0]);
  const open={p:[[4,5],[6,5],[8,6]],k:'rail'};
  const [line]=continuousRailways([open]);
  assert.deepEqual(line.p[0],open.p[0]);
  assert.deepEqual(line.p.at(-1),open.p.at(-1));
});
