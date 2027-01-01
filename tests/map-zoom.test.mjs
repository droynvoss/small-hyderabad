import assert from 'node:assert/strict';
import { test } from 'node:test';
import {OrthographicCamera} from 'three';
import {MapControls} from 'three/addons/controls/MapControls.js';
import {cachePanViewport,easedZoom,panDamping,wheelZoomDelta} from '../src/map-zoom.mjs';

test('wheel steps are bounded and consistent across units',()=>{
  const step=Math.exp(wheelZoomDelta(-100,0))-1;
  assert.ok(step>.17&&step<.19);
  assert.equal(wheelZoomDelta(-16,0),wheelZoomDelta(-1,1));
  assert.equal(wheelZoomDelta(100,0),wheelZoomDelta(1,2));
  assert.ok(Math.abs(wheelZoomDelta(-3,0,true)+.72*Math.log(.95))<1e-10);
  assert.equal(wheelZoomDelta(120,0,true),wheelZoomDelta(120,0));
  assert.equal(wheelZoomDelta(-100_000,0),.55);
});

test('zoom eases at the same rate across refresh rates',()=>{
  const zoom=(steps)=>Array.from({length:steps}).reduce(value=>easedZoom(value,8,.08/steps),2);
  assert.ok(Math.abs(zoom(5)-zoom(10))<1e-12);
  assert.ok(zoom(5)>2&&zoom(5)<8);
  assert.ok(easedZoom(8,2,.016)<8);
  assert.equal(easedZoom(2,8,.016,true),8);
  assert.equal(easedZoom(7.999,8,.016),8);
});

test('drag responds immediately and the release distance is independent of refresh rate',()=>{
  const remaining=hz=>(1-panDamping(1/hz,false))**(hz/10);
  assert.ok(panDamping(1/60,true)>panDamping(1/60,false));
  assert.ok(Math.abs(remaining(60)-remaining(120))<1e-10);
  assert.ok(panDamping(.2,false)<.7);
});

test('cached map pan matches native drag after resizing and zooming without a layout read',()=>{
  const size={x:1200,y:720};
  const build=()=>{
    const camera=new OrthographicCamera(-250,250,150,-150);
    camera.position.set(350,400,500);
    const map=new MapControls(camera);
    map.enableDamping=true;
    map.update();
    return map;
  };
  const native=build(),cached=build();
  native.domElement={get clientWidth(){return size.x;},get clientHeight(){return size.y;}};
  cachePanViewport(cached,size);
  for(const [width,height,zoom] of [[1200,720,1],[704,1000,4],[704,1000,.3]]){
    size.x=width;size.y=height;
    for(const map of [native,cached]){
      map.object.zoom=zoom;
      map._pan(17,-21);
      map.update();
    }
    assert.ok(cached.target.distanceTo(native.target)<1e-8);
  }
});
