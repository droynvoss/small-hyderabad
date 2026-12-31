import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {loadSource} from './load-source.mjs';

test('the roadside plot at Saidani clears the planted verge even as a fallback shell',async()=>{
  const {TerrainField}=await loadSource('terrain');
  const meta=JSON.parse(readFileSync('public/data/terrain.json'));
  const raw=gunzipSync(readFileSync('public/data/'+meta.demUrl));
  const field=new TerrainField(meta,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
  const p=[[232.7,-237.97],[231.78,-238.09],[231.66,-237.16],[232.58,-237.04]];
  const floors=[];
  const roof=field.buildingRoof(p,field.sampleSurface(232.18,-237.565),.34,floors);
  p.forEach(([x,z],i)=>{
    const grade=field.sampleSurface(x,z);
    assert.ok(roof>grade+.34);
    assert.ok(floors[i]<grade&&floors[i]>=grade-.051);
  });
});

test('a ridge between corners clears a low roof without lifting an already tall one',async()=>{
  const {TerrainField}=await loadSource('terrain');
  const field=new TerrainField();
  field.sampleSurface=(x,z)=>x===2&&z===0?1:0;
  const points=[[0,0],[4,0],[4,2],[0,2]];
  const floors=[];
  assert.ok(field.buildingRoof(points,0,.34,floors)>1.34);
  assert.equal(field.buildingRoof(points,0,4,floors),4.21);
  assert.deepEqual(floors,[-.05,-.05,-.05,-.05]);
});
