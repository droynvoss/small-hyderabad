import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadSource as load} from './load-source.mjs';
import {pointInPolygon,project} from '../src/geo.mjs';

const survey=JSON.parse(readFileSync(new URL('../src/anandbagh-survey.json',import.meta.url),'utf8'));
const plots=[survey.coke,survey.food,survey.ion];
const roofs=plots.flatMap(plot=>plot.buildings.map(([, , ,ring])=>ring));
const outside=([x,z])=>roofs.every(ring=>!pointInPolygon(x,z,ring));

test('NFC Road separates the bakery and exam halls, with trees clear of all roofs',()=>{
  const bakery=project(78.5566043,17.4550325);
  assert.ok(pointInPolygon(...bakery,survey.food.buildings[0][3]));
  assert.ok(!pointInPolygon(...bakery,survey.coke.ring));
  assert.ok(pointInPolygon(976.59,-565.12,survey.ion.ring));
  const ids=[...survey.retired];
  for(const plot of plots){
    ids.push(...plot.refs.map(([id])=>id));
    assert.ok(plot.trees.length&&plot.trees.every(outside));
    for(const [, , ,ring] of plot.buildings){
      for(const [x,z] of ring){
        assert.ok(pointInPolygon(x,z,plot.ring));
        for(const other of roofs)if(other!==ring)assert.ok(!pointInPolygon(x,z,other));
      }
    }
  }
  assert.equal(new Set(ids).size,ids.length);
});

test('Anandbagh models have finite geometry, branded signs and clear parking',async()=>{
  const {anandbaghSites}=await load('anandbagh-places');
  const {anandbaghBuilders}=await load('anandbagh-models');
  const {SiteArt}=await load('site-model-kit');
  const marks={'anandbagh:food':['DOMINOS PIZZA','JUBILANT FOODWORKS'],
    'anandbagh:coke':['COCA COLA'],'anandbagh:ion':['TCS','iON Digital Zone']};
  for(const site of anandbaghSites){
    const art=new SiteArt(site,{surfaceGrids:[],sampleSurface:(x,z)=>.004*x-.007*z});
    for(const _ of anandbaghBuilders[site.key](art)){}
    for(const caption of marks[site.key])assert.ok(art.signs.some(sign=>sign.caption===caption),caption);
    assert.ok(art.parkedVehicles.length&&art.parkedVehicles.every(({x,z})=>outside([x,z])));
    const model=art.finish({value:1});
    assert.ok(model.children.length);
    model.traverse(mesh=>{
      if(!mesh.isMesh)return;
      assert.ok(Number.isFinite(mesh.geometry.boundingSphere?.radius),site.id);
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
  }
});
