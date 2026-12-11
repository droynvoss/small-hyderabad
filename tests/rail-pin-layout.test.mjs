import test from 'node:test';
import assert from 'node:assert/strict';
import { railPinPlacement } from '../src/rail-pin-layout.mjs';

test('crowded railway views keep a separate pin for each visible train',()=>{
  const occupied=[];
  const size={width:390,height:760};
  const stations=[{x:185,y:388,w:95,h:28},{x:166,y:450,w:121,h:29}];
  for(let i=0;i<24;i++){
    const next=railPinPlacement({x:188+i%8,y:397+i%6},size.width,size.height,44,occupied,stations);
    assert.ok(next.x-next.w/2>=0&&next.x+next.w/2<=size.width);
    assert.ok(next.y-next.h>=64&&next.y<=size.height-78);
    for(const old of occupied){
      const horizontal=Math.abs(next.x-old.x)>=(next.w+old.w)/2;
      const vertical=next.y<=old.y-old.h||next.y-next.h>=old.y;
      assert.ok(horizontal||vertical);
    }
    occupied.push(next);
  }
});

test('railway station clutter does not hide a train near the viewport edge',()=>{
  const station={x:160,y:520,w:312,h:460};
  const pin=railPinPlacement({x:2,y:9},320,600,44,[],[station]);
  assert.ok(pin.x-pin.w/2>=0&&pin.y-pin.h>=64);
});


test('dense station labels do not send a train label away from its anchor',()=>{
  const anchor={x:190,y:320};
  const station={x:190,y:500,w:280,h:380};
  const pin=railPinPlacement(anchor,390,760,44,[],[station]);
  assert.equal(pin.x,anchor.x);
  assert.equal(pin.y,anchor.y-12);
});
