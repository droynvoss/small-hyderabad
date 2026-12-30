import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadSource as load} from './load-source.mjs';
import {Color} from 'three';
import {pointInPolygon} from '../src/geo.mjs';

test('district terraces stay on the host roof and share its draw batch',async()=>{
  const {addDistrictRoofDetails,districtRoofColor}=await load('district-roofs');
  const survey=JSON.parse(readFileSync(new URL('../src/safilguda-roof-colors.json',import.meta.url)));
  const top=9,paint=new Color('#ad9b8d');
  const rectangle=(w,d)=>[[-w,-d],[-w,d],[w,d],[w,-d]].map(([a,b])=>[1200+.4*a-.3*b,-600+.3*a+.4*b]);
  function draw(points,seed,options={},profile=1){
    const building={k:'yes',h:1.2,p:points,...options};
    const positions=[],colors=[],facades=[];
    addDistrictRoofDetails(positions,colors,facades,points,building.holes?.length??0,top,
      paint,seed,districtRoofColor(building),building,building.h,profile);
    assert.equal(positions.length%9,0);
    assert.equal(positions.length,colors.length);
    assert.equal(positions.length/3*4,facades.length);
    assert.ok(colors.every(Number.isFinite));
    assert.ok(facades.every(v=>v===0));
    for(let i=0;i<positions.length;i+=3){
      const x=positions[i],y=positions[i+1],z=positions[i+2];
      assert.ok(y>=top&&y<=top+.30&&Number.isFinite(y));
      assert.ok(pointInPolygon(x,z,points),'terrace detail protrudes beyond roof');
    }
    return positions;
  }
  const ring=rectangle(1.85,1.1);
  const shapes=new Set();
  for(const profile of [1,2,4]){
    for(const parcel of [ring,ring.slice().reverse(),rectangle(.85,.68),rectangle(6.5,3.6)]){
      for(let seed=0;seed<30;seed++){
        const n=draw(parcel,seed,{},profile).length/9;
        assert.ok(n>0&&n<=54,'unexpected rooftop triangle count');
        shapes.add(n);
      }
    }
  }
  for(const [x,z] of [[912,-883],[-582,-292],[160,193]]){
    const points=ring.map(([u,v])=>[u-1200+x,v+600+z]);
    for(let seed=0;seed<35;seed++){
      const roof=draw(points,seed);
      assert.ok(roof.length>0&&roof.length<=54*9);
      assert.deepEqual(roof,draw(points,seed));
    }
  }
  assert.ok(shapes.size>=6);
  assert.deepEqual(draw(ring,3),draw(ring,3));
  assert.notDeepEqual(draw(ring,2),draw(ring,2,{},2));
  for(const id of [survey.blue[0],survey.clay[0]])assert.equal(draw(ring,5,{id}).length,6*9);
  for(const special of [{holes:[rectangle(.2,.2)]},{roofShape:'dome'},{roofMaterial:'slate'},
    {k:'construction'},{k:'religious'}]){
    assert.deepEqual(draw(ring,5,special),[]);
  }
  // All four bounding-box corners fit, but a slot runs through the roof.
  const notch=[[0,0],[0,1],[.3,1],[.3,.2],[.5,.2],[.5,1],[2,1],[2,0]];
  assert.deepEqual(draw(notch,5),[]);
});
