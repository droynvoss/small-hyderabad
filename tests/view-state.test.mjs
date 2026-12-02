import {test} from 'node:test';
import assert from 'node:assert/strict';
import {encodeView,decodeView} from '../src/view-state.mjs';
import {clampMapPolar,ISOMETRIC_POLAR,MIN_MAP_POLAR,MAX_MAP_POLAR} from '../src/map-camera.mjs';
test('shared links preserve the view, rotation, lighting, and place',()=>{
  const view={lon:78.475,lat:17.4156,span:110,angle:.5,polar:.8,time:'sunset',place:'buddha'};
  assert.deepEqual(decodeView('#'+encodeView(view)),view);
});
test('malformed and out-of-city views are ignored',()=>{
  for(const hash of ['', '#v=NaN,17,120,0,1','#v=78.4,17.4,0,0,1','#v=0,0,120,0,1','#v=78.4,17.4,120,0,99','#v=,,,,','#v=78.4,17.4,120,0,1,3'])assert.equal(decodeView(hash),null);
});
test('legacy École Centrale links retain their camera with Mahindra University selected',()=>{
  const view={lon:78.435,lat:17.569,span:23,angle:-2.4,polar:.955,time:'day',place:'mahindra-ecole-centrale'};
  assert.deepEqual(decodeView(encodeView(view)),{...view,place:'mahindra-university'});
});
test('shared layers restore without accepting unknown configuration',()=>{
  const view={lon:78.475,lat:17.4156,span:110,angle:.5,polar:.8,time:'day',place:'buddha',layers:{labels:true,traffic:false,boats:true,trees:false}};
  assert.deepEqual(decodeView(encodeView(view)),view);
  assert.equal(decodeView(encodeView(view).replace('l=1010','l=evil')).layers,undefined);
});
test('the widest supported phone view can still be shared',()=>{
  const view={lon:78.3511,lat:17.4813,span:2166.7,angle:-2.9,polar:1.3,time:'night',place:'hussain-sagar'};
  assert.deepEqual(decodeView(encodeView(view)),view);
});
test('a link restores an ORR-wide camera and newer simulation layers',()=>{
  const view={lon:78.435,lat:17.45,span:11490,angle:0,polar:.97,time:'night',place:'airport',layers:{labels:true,traffic:true,boats:false,trees:true,trains:false,flights:true,stations:false}};
  assert.deepEqual(decodeView(encodeView(view)),view);
});
test('transport focus restores without overriding individual city layers',()=>{
  const view={lon:78.467,lat:17.429,span:1550,angle:0,polar:.97,time:'day',place:'metro-network',focus:'metro',layers:{labels:true,traffic:false,boats:true,trees:true,trains:false,flights:true,stations:true}};
  assert.deepEqual(decodeView(encodeView(view)),view);
  assert.equal(decodeView(encodeView(view).replace('focus=metro','focus=unknown')).focus,undefined);
});
test('railway focus and local-clock lighting round-trip',()=>{
  const view={lon:78.52,lat:17.42,span:880,angle:0,polar:.955,time:'auto',place:'rail-network',focus:'rail'};
  assert.deepEqual(decodeView(encodeView(view)),view);
});
test('legacy overhead links retain their other settings and restore at an oblique angle',()=>{
  const view={lon:78.475,lat:17.4156,span:110,angle:.5,polar:.25,time:'night',place:'buddha'};
  const restored=decodeView(encodeView(view));
  assert.deepEqual(restored,view);
  assert.equal(clampMapPolar(restored.polar),MIN_MAP_POLAR);
  assert.equal(clampMapPolar(1.35),MAX_MAP_POLAR);
  assert.equal(clampMapPolar(.8),.8);
  assert.equal(clampMapPolar(NaN),ISOMETRIC_POLAR);
});
