import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync,gunzipSync} from 'node:zlib';
import {packBuildings,packFootprint} from '../scripts/map-distribution.mjs';
import {unpackDistrict} from '../src/map-data.mjs';

const footprint=(x,z,properties={})=>({
  s:0,p:[[x,z],[x+1,z],[x+1,z+2],[x,z+2],[x,z]],h:0,k:'yes',...properties,
});
const decode=buildings=>unpackDistrict({buildings,roads:[],parks:[]}).buildings;

test('district-local building deltas skip detailed objects and restore exact closed rings',()=>{
  const id='77a5a314-fba3-400c-a301-b6e2ab6fe1de';
  const source=[
    footprint(-14,10),
    footprint(6,7,{id}),
    footprint(-12,7,{s:1,estimatedHeight:3.17}),
    footprint(-25,9,{holes:[[[0,0],[1,2],[0,1],[0,0]]]}),
    footprint(10,-3,{p:[[.02,.03],[.51,.16],[.5,.98],[.02,.03]]}),
  ];
  const packed=structuredClone(source);
  packBuildings(packed,new Set([id]));
  assert.deepEqual(packed[0],[0,0,-1400,1000,100,0,0,200,-100,0]);
  assert.equal(packed[1].id,id);
  assert.deepEqual(packed[2].slice(0,4),[1,3.17,200,-300]);
  assert.deepEqual(packed[4].slice(0,4),[0,0,1202,-697]);
  const rows=decode(JSON.parse(JSON.stringify(packed)));
  assert.deepEqual(rows,source);
  assert.notEqual(rows[0].p[0],rows[0].p.at(-1));
  assert.deepEqual(decode(rows),source);
  const other=[structuredClone(source[2])];
  packBuildings(other,new Set());
  assert.deepEqual(decode(other),[source[2]]);
});

test('unclosed, precise, nonstandard and legacy features preserve their original shape',()=>{
  const full=[
    {p:[[0,1],[1,2],[1,3],[2,5]],s:0,k:'yes',h:0},
    footprint(1.125,1),footprint(3,4,{estimatedHeight:0}),footprint(1,2,{h:2}),
    footprint(1,3,{k:'church'}),footprint(5,6,{n:'Hall'}),footprint(1,4,{facadeColor:'#aca'}),
    {p:[],s:0,k:'yes',h:0},
  ];
  const encoded=structuredClone(full);
  packBuildings(encoded,new Set());
  assert.ok(encoded.every(b=>!Array.isArray(b)));
  assert.deepEqual(decode(encoded),full);
  const old=footprint(2,3);
  packFootprint(old,new Set());
  assert.deepEqual(decode([old]),[footprint(2,3)]);
});

test('compact ordinary blocks improve gzip size without changing the rendered data',()=>{
  const source=Array.from({length:400},(_,i)=>footprint(730+i%20,96+Math.floor(i/20),{s:i%2}));
  const old=structuredClone(source),packed=structuredClone(source);
  const refs=new Set();
  for(const b of old)packFootprint(b,refs);
  packBuildings(packed,refs);
  const before=gzipSync(JSON.stringify(old)),after=gzipSync(JSON.stringify(packed));
  assert.ok(after.length<before.length);
  assert.deepEqual(decode(JSON.parse(gunzipSync(after))),source);
});
