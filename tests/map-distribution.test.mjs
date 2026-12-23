import test from 'node:test';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {mapGzip,mapJson,packFootprint,packPath} from '../scripts/map-distribution.mjs';
import {unpackDistrict,unpackRegion} from '../src/map-data.mjs';
import {flightPollDelay} from '../src/flight-reader.ts';

test('compact districts retain exact rings, courtyards and referenced footprint ids',()=>{
  const id='77a5a314-fba3-400c-a301-b6e2ab6fe1de';
  const references=new Set([id]);
  const building={id,p:[[-4.31,3.53],[-3.83,4.77],[-4.01,4.5],[-4.31,3.53]],h:1.3,
    holes:[[[-4.21,3.8],[-4.1,4],[-4.11,3.88]]],roofMaterial:'roof_tiles'};
  const packed=structuredClone(building);
  packFootprint(packed,references);
  assert.deepEqual(packed.p,[-431,353,48,124,-18,-27,-30,-97]);
  const tile={buildings:[packed],roads:[],parks:[]};
  assert.deepEqual(unpackDistrict(tile).buildings,[building]);
  const precise={...building,p:[[1.125,3],[2,2],[3,4]]};
  packFootprint(precise,new Set());
  assert.ok(!('id' in precise));
  assert.deepEqual(precise.p,[[1.125,3],[2,2],[3,4]]);
  const named={...building,id:'named-structure'};
  packFootprint(named,new Set());
  assert.equal(named.id,'named-structure');
});

test('only idle City flight polls slow down and errors respect Retry-After',()=>{
  assert.equal(flightPollDelay(true,6200,0),6200);
  assert.equal(flightPollDelay(false,6200,0),24000);
  assert.equal(flightPollDelay(false,60000,0),60000);
  assert.equal(flightPollDelay(true,12000,1,90000),90000);
  assert.equal(flightPollDelay(false,12000,2),24000);
  assert.equal(flightPollDelay(true,12000,55),120000);
});

test('regional and district paths round-trip without rounding or losing layer metadata',()=>{
  const roads=[{k:'primary',y:1,p:[[12,-3],[12.01,-2.97],[11.98,-2.95]]}];
  const region={roads,rail:[],water:[{p:[[3.375,2],[0,1]]}],parks:[{p:[]}]};
  const packed=structuredClone(region);
  for(const layer of Object.values(packed))layer.forEach(packPath);
  assert.deepEqual(packed.roads[0].p,[1200,-300,1,3,-3,2]);
  assert.deepEqual(unpackDistrict({roads:structuredClone(packed.roads),parks:[],buildings:[]}).roads,roads);
  assert.deepEqual(unpackRegion(packed),region);
  assert.deepEqual(unpackRegion(region),region);
});

test('map keys keep the original archive header and line endings across build platforms',()=>{
  const body=Buffer.from('{"id":1}\n');
  const windows=Buffer.from('{"id":1}\r\n');
  const archive=mapGzip(body);
  assert.equal(archive[9],10);
  assert.deepEqual(gunzipSync(archive),body);
  for(const name of ['terrain','metro-timetable','mmts-timetable','kbr-canopy/-3_-1','transit','buildings/manifest','changelog']){
    const path='data/'+name+'.json';
    const expected=['transit','buildings/manifest','changelog'].includes(name)?body:windows;
    assert.deepEqual(mapJson(path,body),expected);
    assert.deepEqual(mapJson(path,windows),expected);
  }
});
