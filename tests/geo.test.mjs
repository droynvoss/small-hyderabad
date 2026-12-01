import {test} from 'node:test';
import assert from 'node:assert/strict';
import {project,unproject,simplify,pointInPolygon,seededRandom} from '../src/geo.mjs';
test('Hyderabad geographic projection round trips and preserves north',()=>{
  for(const p of [[78.475,17.4156],[78.47467,17.36163],[78.4011,17.3831]]){
    const actual=unproject(...project(...p));assert.ok(Math.abs(actual[0]-p[0])<1e-10);assert.ok(Math.abs(actual[1]-p[1])<1e-10);
  }
  assert.ok(project(78.465,17.43)[1]<0);
});
test('shoreline simplification keeps corners and closure',()=>{
  const p=[[0,0],[1,.01],[2,0],[2,2],[0,2],[0,0]];
  const result=simplify(p,.1);assert.equal(result.length,5);assert.deepEqual(result[0],result.at(-1));assert.ok(pointInPolygon(1,1,result));assert.equal(pointInPolygon(3,1,result),false);
});
test('procedural details are deterministic across visits',()=>{
  const a=seededRandom(91),b=seededRandom(91);for(let i=0;i<100;i++){const n=a();assert.equal(n,b());assert.ok(n>=0&&n<1);}
});
