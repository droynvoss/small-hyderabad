import test from 'node:test';
import assert from 'node:assert/strict';
import { railPinPlacement, pickRailSegment } from '../src/rail-pin-layout.mjs';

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

test('moving trains keep their side of a crowded junction until there is room to recenter',()=>{
  for(const h of [24,44]){
    const obstacle={x:200,y:310,w:52,h};
    let last;
    for(let frame=0;frame<160;frame++){
      const anchor={x:200+Math.sin(frame)*.6,y:322+Math.cos(frame)*.5};
      const pin=railPinPlacement(anchor,390,760,h,[obstacle],[],last);
      assert.ok(Math.abs(pin.y-obstacle.y)>=h);
      if(last)assert.ok(Math.hypot(pin.x-last.x,pin.y-last.y)<2);
      if(pin!==last)last={...pin,anchorX:anchor.x,anchorY:anchor.y};
    }
    const freed=railPinPlacement({x:200,y:322},390,760,h,[],[],last);
    assert.equal(freed.y,310);
  }
});

test('small movements at a busy station keep desktop and mobile train numbers stable',()=>{
  for(const [width,h] of [[1366,24],[390,44]]){
    const previous=[],stations=[{x:width/2,y:392,w:89,h:28}];
    for(let frame=0;frame<120;frame++){
      const pins=[];
      for(let i=0;i<24;i++){
        const anchor={x:width/2+i%7+Math.sin(i*3+frame*.18)*2,y:400+i%6+Math.sin(i*5+frame*.22)*2};
        const old=previous[i];
        const pin=railPinPlacement(anchor,width,760,h,pins,stations,old);
        if(old)assert.ok(Math.hypot(pin.x-old.x,pin.y-old.y)<10);
        assert.ok(!pins.some(o=>Math.abs(o.x-pin.x)<pin.w&&Math.abs(o.y-pin.y)<h));
        pins.push(pin);
        if(pin!==old)previous[i]={...pin,anchorX:anchor.x,anchorY:anchor.y};
      }
    }
  }
});

test('train hit testing covers coach ends and follows bends without bridging gaps',()=>{
  const segments=[
    {index:0,x:-12,y:100,dx:92,dy:0},
    {index:0,x:80,y:100,dx:40,dy:40},
    {index:2,x:0,y:115,dx:80,dy:0},
  ];
  assert.equal(pickRailSegment(segments,3,2,100,10),0);
  assert.equal(pickRailSegment(segments,3,116,136,10),0);
  assert.equal(pickRailSegment(segments,3,40,110,19),2);
  assert.equal(pickRailSegment(segments,3,120,100,10),undefined);
  assert.equal(pickRailSegment(segments,2,40,115,10),undefined);
  assert.equal(pickRailSegment(segments,0,40,100,10),undefined);
});

test('a briefly clear gap during zoom does not pull a train number back and forth',()=>{
  for(const h of [24,44]){
    const anchor={x:300,y:340},station={x:300,y:328,w:54,h};
    const initial=railPinPlacement(anchor,720,660,h,[],[station]);
    const old={...initial,anchorX:300,anchorY:340};
    for(let t=0;t<2000;t+=50){
      const pin=railPinPlacement(anchor,720,660,h,[],t%300?[station]:[],old,t);
      assert.equal(pin.x,initial.x);
      assert.equal(pin.y,initial.y);
    }
    railPinPlacement(anchor,720,660,h,[],[],old,2000);
    const settled=railPinPlacement(anchor,720,660,h,[],[],old,2550);
    assert.equal(settled.x,anchor.x);
    assert.equal(settled.y,328);
  }
});

test('bounded transit labels yield to landmarks and stay near their own service',()=>{
  const a={x:280,y:240},hard=[{x:280,y:235,w:104,h:32}];
  const pin=railPinPlacement(a,600,500,24,hard,[],undefined,0,48,48);
  assert.ok(pin);
  assert.ok(pin.y<=199||pin.y-pin.h>=239||Math.abs(pin.x-280)>=80);
  assert.ok(Math.hypot(pin.x-a.x,pin.y-a.y-(pin.y>a.y?pin.h:0))<=48);
  const blocked=[{x:280,y:360,w:260,h:240}];
  const stale={...pin,x:120,anchorX:a.x,anchorY:a.y};
  assert.equal(railPinPlacement(a,600,500,24,blocked,[],stale,50,48,48),undefined);
});
