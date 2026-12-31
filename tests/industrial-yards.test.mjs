import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { pointInPolygon } from '../src/geo.mjs';

const survey=name=>JSON.parse(readFileSync('src/'+name+'.json','utf8'));

test('factory wall runs resolve to real perimeter points or measured gate cuts',()=>{
  for(const lots of Object.values(survey('industrial-belt-layout'))){
    for(const lot of lots){
      if(!lot)continue;
      for(const run of lot.walls){
        let previous;
        for(const anchor of run){
          const p=typeof anchor==='number'?lot.ring[anchor]:anchor;
          assert.ok(p?.length===2&&p.every(Number.isFinite));
          assert.notDeepEqual(p,previous);
          previous=p;
        }
      }
    }
  }
});

test('freight yards keep parking, trees and parked rigs clear of buildings and playing fields',()=>{
  const index=survey('freight-index'),claimed=new Set();
  for(const [key,site] of Object.entries(survey('freight-plan'))){
    assert.equal(index[key].ids.length,index[key].heights.length);
    for(const id of index[key].ids){
      assert.ok(!claimed.has(id),'Duplicate footprint '+id);
      claimed.add(id);
    }
    for(const [x,z] of [...site.trees,...site.parking,...site.racks]){
      const inside=p=>pointInPolygon(x,z,p);
      const hit=site.blocks.some(b=>inside(b.p)&&!b.holes.some(inside));
      assert.ok(!hit,key+' obstruction at '+[x,z]);
      for(const [cx,cz,w,d,degrees] of site.courts??[]){
        const a=degrees*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
        const u=(x-cx)*c+(z-cz)*s,v=(z-cz)*c-(x-cx)*s;
        assert.ok(Math.abs(u)>w/2||Math.abs(v)>d/2,'Obstruction on CMR ground');
      }
    }
  }
});
