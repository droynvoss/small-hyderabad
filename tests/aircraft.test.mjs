import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createCanvas, Path2D } from '@napi-rs/canvas';
import { loadAirframeMeshes } from '../src/airframe-mesh.ts';
import { airlineLivery, paintAircraft } from '../src/aircraft-livery.ts';
import { createObservedAircraft } from '../src/observed-aircraft.ts';

const flights=[
  ['A20N','IGO','6E','IndiGo'],['A21N','AIC','AI','Air India'],['B738','AXB','IX','Air India Express'],
  ['B38M','AKJ','QP','Akasa Air'],['B77W','UAE','EK','Emirates'],['B789','ETD','EY','Etihad Airways'],
  ['A359','QTR','QR','Qatar Airways'],['A35K','SIA','SQ','Singapore Airlines'],['E145','SDG','S5','Star Air'],
  ['AT76','IGO','6E','IndiGo'],['E75L','SDG','S5','Star Air'],['A388','UAE','EK','Emirates'],
];

test('RGIA fleet keeps both sets of recessed panes and one fin through repaint and gear changes',async t=>{
  t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync(url)));
  await loadAirframeMeshes();
  globalThis.document={createElement:()=>createCanvas(1,1)};
  globalThis.Path2D=Path2D;
  t.after(()=>{delete globalThis.document;delete globalThis.Path2D;});
  for(const [type,icao,iata,name] of flights){
    assert.equal(airlineLivery(icao+'123').airline,name);
    assert.equal(airlineLivery(iata+' 123').airline,name);
    const cruise=createObservedAircraft(type),parked=createObservedAircraft(type,true);
    assert.ok(parked.geometry.boundingBox.min.y<cruise.geometry.boundingBox.min.y,type);
    for(const model of [cruise,parked]){
      const {geometry,material}=model;
      const {position,color}=geometry.attributes;
      const {sections,airframe}=geometry.userData;
      const original=color.array.slice();
      paintAircraft(geometry,icao,material);
      const {uv}=geometry.attributes;
      assert.equal(uv.count,position.count,type);
      assert.ok(uv.array.every(n=>n>=0&&n<=1),type);
      assert.deepEqual(sections.filter(s=>s.part==='fin').map(s=>s.side),[1,-1]);
      for(const {part,start,count,side} of sections){
        if(part==='glass'){
          const z=new Set();
          for(let i=start;i<start+count;i++){
            assert.equal(color.getX(i),original[i*3],`${type} painted over glass`);
            if(position.getX(i)*side>airframe.radius*.7)z.add(Math.round(position.getZ(i)/airframe.half*30));
          }
          assert.ok(z.size>15,`${type} missing cabin windows on side ${side}`);
        }
        if(part==='fin')for(let i=start;i<start+count;i++){
          assert.ok(Math.abs(position.getX(i))<airframe.radius*.16,`${type} off-center fin`);
          assert.ok(side===1?uv.getY(i)>.5:uv.getY(i)<.5,`${type} wrong atlas side`);
        }
      }
    }
    assert.ok(cruise.material.map);
    assert.equal(cruise.material.map,parked.material.map);
    let releases=0;
    cruise.material.map.addEventListener('dispose',()=>releases++);
    cruise.material.dispose();
    assert.equal(releases,0);
    parked.material.dispose();
    assert.equal(releases,1);
  }
});
