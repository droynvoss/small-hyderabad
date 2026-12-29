import {test} from 'node:test';
import assert from 'node:assert/strict';
import {encodeView,decodeView} from '../src/view-state.mjs';
import {clampMapPolar,ISOMETRIC_POLAR,MIN_MAP_POLAR,MAX_MAP_POLAR} from '../src/map-camera.mjs';
test('shared links preserve camera range, lighting, layers and transport focus',()=>{
  for(const view of [
    {lon:78.475,lat:17.4156,span:110,angle:.5,polar:.8,time:'sunset',place:'buddha'},
    {lon:78.18,lat:17.53,span:5100,angle:0,polar:.94,place:'overview',time:'day'},
    {lon:78.38295,lat:17.43372,span:4.9,angle:-.115,polar:.955,time:'day',place:'hard-rock-cafe-hitec-city'},
    {lon:78.435,lat:17.45,span:11490,angle:0,polar:.97,time:'night',place:'airport',layers:{labels:true,traffic:true,boats:false,trees:true,trains:false,flights:true,stations:false}},
    {lon:78.475,lat:17.4156,span:110,angle:.5,polar:.8,time:'day',place:'buddha',layers:{labels:true,traffic:false,boats:true,trees:false}},
    {lon:78.467,lat:17.429,span:1550,angle:0,polar:.97,time:'day',place:'metro-network',focus:'metro',layers:{labels:true,traffic:false,boats:true,trees:true,trains:false,flights:true,stations:true}},
    {lon:78.52,lat:17.42,span:880,angle:0,polar:.955,time:'auto',place:'rail-network',focus:'rail'},
    {lon:78.5,lat:17.43,span:2500,angle:0,polar:.57,time:'day',place:'bus-network',focus:'bus'},
  ])assert.deepEqual(decodeView('#'+encodeView(view)),view);
});
test('malformed and out-of-city views are ignored',()=>{
  for(const hash of ['', '#v=NaN,17,120,0,1','#v=78.4,17.4,0,0,1','#v=78.4,17.4,1,0,1','#v=0,0,120,0,1','#v=78.4,17.4,120,0,99','#v=,,,,','#v=78.4,17.4,120,0,1,3'])assert.equal(decodeView(hash),null);
  const view=decodeView('#v=78.4,17.4,120,0,1&l=evil&focus=unknown');
  assert.equal(view.layers,undefined);
  assert.equal(view.focus,undefined);
});
test('legacy École Centrale links retain their camera with Mahindra University selected',()=>{
  const view={lon:78.435,lat:17.569,span:23,angle:-2.4,polar:.955,time:'day',place:'mahindra-ecole-centrale'};
  assert.deepEqual(decodeView(encodeView(view)),{...view,place:'mahindra-university'});
});
test('legacy overhead links respect the same camera limits for every landmark',()=>{
  const view={lon:78.475,lat:17.4156,span:110,angle:.5,polar:.25,time:'night',place:'buddha'};
  const restored=decodeView(encodeView(view));
  assert.deepEqual(restored,view);
  assert.equal(clampMapPolar(restored.polar),MIN_MAP_POLAR);
  assert.equal(clampMapPolar(1.35),MAX_MAP_POLAR);
  assert.equal(clampMapPolar(.8),.8);

  for(const place of ['knowledge-city-garden-court','rmz-nexity-garden','buddha']){
    assert.equal(decodeView(encodeView({...view,place,polar:.04})),null);
  }
  assert.equal(clampMapPolar(NaN),ISOMETRIC_POLAR);
});
