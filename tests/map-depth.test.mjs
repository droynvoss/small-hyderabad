import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Fog,MathUtils} from 'three';
import {landmarkLabelGap,roofLabelRise,updateMapDepth,ISOMETRIC_POLAR,MIN_MAP_POLAR,MAX_MAP_POLAR} from '../src/map-camera.mjs';

test('landmark clearance follows the camera at distance and caps at ten CSS pixels up close',()=>{
  for(const h of [360,720,1440])for(const polar of [MIN_MAP_POLAR,ISOMETRIC_POLAR,MAX_MAP_POLAR]){
    for(const gap of [.42,1,1.1]){
      const scale=span=>2*Math.sin(polar)/span;
      assert.equal(landmarkLabelGap(scale(4.7),h,gap)*h/2,10);
      assert.equal(landmarkLabelGap(scale(450),h,gap),scale(450)*gap);
    }
  }
});

test('rotating a close view keeps the label above every corner without lowering a taller pin',()=>{
  const p={x:73,y:.48,z:-57},ring=[[72.74,-57.57],[73.01,-57.63],[73.26,-56.43],[72.99,-56.37]];
  for(const angle of [0,.37,1.57,3.54,5.2]){
    const m={1:Math.sin(angle),5:1,9:Math.cos(angle)};
    const rise=roofLabelRise(p,ring,.48,m);
    assert.ok(rise>0&&rise<.67);
    for(const [x,z] of ring)assert.ok(rise>=m[1]*(x-p.x)+m[9]*(z-p.z));
    assert.equal(roofLabelRise(p,ring,-.25,m),0);
  }
});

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
