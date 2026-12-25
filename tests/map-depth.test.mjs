import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Fog,MathUtils} from 'three';
import {updateMapDepth,ISOMETRIC_POLAR,MIN_MAP_POLAR,MAX_MAP_POLAR} from '../src/map-camera.mjs';

test('haze keeps the camera target clear and scales with orthographic depth',()=>{
  const fog=new Fog(0);
  for(const polar of [MIN_MAP_POLAR,ISOMETRIC_POLAR,MAX_MAP_POLAR]){
    for(const distance of [1350,2000]){
      const span=220,edge=distance+span*.5*Math.tan(polar);
      updateMapDepth(fog,span,distance,polar,0);
      const haze=MathUtils.smoothstep(edge,fog.near,fog.far);
      assert.ok(haze>.11&&haze<.12);
      assert.ok(fog.near>distance);
      updateMapDepth(fog,span,distance,polar,1);
      assert.ok(MathUtils.smoothstep(edge,fog.near,fog.far)<haze);
    }
  }
});

test('focus rolls off outside neighbourhood views, with both effects clear for tracked flights',()=>{
  const fog=new Fog(0);
  const focus=(span,tracked=false)=>updateMapDepth(fog,span,1350,ISOMETRIC_POLAR,0,tracked);
  assert.equal(focus(10),0);
  assert.ok(focus(16)>0&&focus(16)<1);
  assert.equal(focus(40),1);
  assert.ok(focus(220)>0&&focus(220)<1);
  assert.equal(focus(330),0);
  assert.equal(focus(40,true),0);
  assert.ok(fog.near>=25000);
  assert.equal(focus(6500),0);
  assert.ok(fog.near>=25000&&fog.far>fog.near);
});
