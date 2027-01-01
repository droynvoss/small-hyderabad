import test from 'node:test';
import assert from 'node:assert/strict';
import {Color} from 'three';
import {neighbourhoodStyle,streetFace,streetPlate} from '../src/neighbourhood-facades.ts';

function block(x,z,floors,width=2,extra={},road='secondary'){
  const a=width/2,p=[[x-a,z-a],[x-a,z+a],[x+a,z+a],[x+a,z-a],[x-a,z-a]];
  const b={p,k:'yes',h:floors*.32,...extra};
  const source=structuredClone(b);
  const facade={profile:1,finish:0,floors,bayWidth:.27,materialKey:8*floors+.25};
  const wall=new Color(0xaaaaaa),roof=new Color(0x999999);
  const roads=[{k:road,p:[[x-a-1,z-8],[x-a-1,z+8]]}];
  const style=neighbourhoodStyle(b,x,z,b.h,1,wall,roof,roads,facade);
  assert.deepEqual(b,source);
  assert.equal(facade.materialKey,8*floors+facade.finish+.25);
  return {p,facade,style,wall,roof};
}

test('generic building detail respects footprint scale, district and verified uses',()=>{
  assert.equal(block(835,-917,2).facade.finish,5);
  assert.equal(block(221,-1387,6).facade.finish,6);
  assert.equal(block(-927,-338,7,4).facade.finish,7);
  assert.equal(block(-927,-338,7,2).facade.finish,6);
  assert.equal(block(-927,-338,7,4,{k:'apartments'}).facade.finish,6);
  assert.equal(block(-340,-805,2,4).facade.profile,4);
  assert.equal(block(-340,-805,2,4,{k:'house'}).facade.profile,1);
  assert.equal(block(-340,-805,2,4,{levels:2}).facade.profile,1);
  assert.equal(block(110,455,2).facade.finish,0);
  for(const extra of [{k:'school'},{facadeColor:'#aaaaaa'},{facadeMaterial:'stone'},{holes:[[]]}]){
    const {facade,style,wall}=block(835,-917,2,2,extra);
    assert.equal(style,undefined);
    assert.equal(facade.finish,0);
    assert.equal(wall.getHex(),0xaaaaaa);
  }
});

test('uncatalogued street elevation stays flat and anonymous on one accessible wall',()=>{
  const {p,style}=block(1119,-755,3);
  assert.equal(style.awning,false);
  assert.deepEqual(p.slice(0,-1).map((a,i)=>streetFace(style,a,p[i+1],1)),[3,1,1,1]);
  assert.equal(streetPlate.value,null);
  assert.equal(block(1119,-755,3,2,{k:'residential'}).style,undefined);
  assert.equal(block(1119,-755,3,2,{},'residential').style,undefined);
  assert.equal(block(1119,-755,3,2,{},'rail').style,undefined);
});

test('ordinary streets receive local finishes while authored elevations stay intact',()=>{
  for(const [x,z,floors,width,code] of [
    [130,520,3,2,40],[330,-370,3,2,41],[-515,-222,3,2,42],
    [-900,-430,7,4,43],[930,-830,3,2,44],
  ]){
    assert.equal(block(x,z,floors,width).facade.elevation,code);
    assert.equal(block(x,z,floors,width,{facadeColor:'#cc9966'}).facade.elevation,undefined);
  }
  assert.equal(block(110,455,2).facade.elevation,undefined);
});
