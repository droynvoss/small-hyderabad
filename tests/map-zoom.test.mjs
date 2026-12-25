import assert from 'node:assert/strict';
import { test } from 'node:test';
import { easedZoom,wheelZoomDelta } from '../src/map-zoom.mjs';

test('wheel steps are bounded and consistent across units',()=>{
  const step=Math.exp(wheelZoomDelta(-100,0))-1;
  assert.ok(step>.12&&step<.15);
  assert.equal(wheelZoomDelta(-16,0),wheelZoomDelta(-1,1));
  assert.equal(wheelZoomDelta(100,0),wheelZoomDelta(1,2));
  assert.equal(wheelZoomDelta(-3,0,true),wheelZoomDelta(-30,0));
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
