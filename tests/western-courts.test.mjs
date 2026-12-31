import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { pointInPolygon } from '../src/geo.mjs';

const plans=JSON.parse(readFileSync('src/western-court-plans.json','utf8'));
const places=JSON.parse(readFileSync('src/western-court-index.json','utf8'));

test('western replacements own each base footprint once and have valid soft-loading heights',()=>{
  const owners=new Set();
  for(const site of places){
    const plan=plans[site.id];
    assert.ok(plan.blocks.length,site.id);
    assert.equal(site.footprintIds.length,site.footprintHeights.length,site.id);
    for(const [i,id] of site.footprintIds.entries()){
      assert.ok(!owners.has(id),site.id+' repeats '+id);
      owners.add(id);
      assert.ok(site.footprintHeights[i]>=0,site.id);
    }
  }
});

test('the SBI garden has one connected paved surface with clear planting pockets',()=>{
  const {walks,beds,trees,paths}=plans['state-bank-institute-of-rural-development'];
  assert.equal(walks.length,1);
  const [outer,...holes]=walks[0];
  assert.equal(holes.length,beds.length);
  for(const [x,z] of beds){
    assert.ok(pointInPolygon(x,z,outer));
    assert.equal(holes.filter(h=>pointInPolygon(x,z,h)).length,1);
  }
  for(const [x,z] of trees)
    assert.ok(!pointInPolygon(x,z,outer)||holes.some(h=>pointInPolygon(x,z,h)));
  // Standalone access ribbons must not cut back across the formal garden.
  for(const path of paths)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i];
    for(let j=1;j<20;j++)
      assert.ok(!pointInPolygon(x+(u-x)*j/20,z+(v-z)*j/20,outer));
  }
});
