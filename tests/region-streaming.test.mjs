import assert from 'node:assert/strict';
import {test} from 'node:test';
import {loadSource as load} from './load-source.mjs';
import * as T from 'three';

test('fast destination changes keep nearby requests and ignore late district responses',async t=>{
  const {RegionTiles}=await load('region');
  const keys=['0_0','1_0','6_0','7_0','8_0','10_0','12_0','14_0'];
  const meta={tileSize:100,tiles:keys,packedTiles:Object.fromEntries(keys.map(k=>[k,k]))};
  const requests=[];
  // Allow even a cancelled response to arrive, as it could during decompression.
  t.mock.method(globalThis,'fetch',(url,{priority,signal})=>new Promise(resolve=>{
    requests.push({url,priority,signal,resolve:roads=>resolve(Response.json({roads,buildings:[],parks:[]}))});
  }));
  const tiles=new RegionTiles({meta},function*(){},()=>{});
  tiles.prefetch(95,0);
  tiles.prefetch(105,0);
  tiles.prefetch(95,0);
  assert.equal(requests.length,2);
  assert.ok(requests.every(r=>r.priority==='high'&&!r.signal.aborted));
  for(const x of [600,700,800,1000,1200,1400,95])tiles.prefetch(x,0);
  const latest=requests.at(-1);
  assert.equal(requests.length,9);
  assert.ok(requests.slice(0,-1).every(r=>r.signal.aborted));
  assert.ok(!latest.signal.aborted&&latest.url.endsWith('0_0'));
  const bodies=t.mock.method(Response.prototype,'arrayBuffer');
  for(const stale of requests.slice(0,-1))stale.resolve([]);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(bodies.mock.callCount(),0);
  assert.equal(tiles.at(95,0).data,undefined);
  tiles.prefetch(95,0);
  assert.equal(requests.length,9);
  latest.resolve([{k:'street',p:[]}]);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(tiles.at(95,0).data.roads[0].k,'street');
});

async function stream(t,build,options={},surveyOnly=false){
  const {RegionTiles}=await load('region');
  const timers=[],requests=[];
  globalThis.window={setTimeout:fn=>timers.push(fn),clearTimeout:()=>{}};
  t.mock.method(globalThis,'fetch',(url,{priority,signal})=>new Promise(resolve=>{
    requests.push({url,priority,signal,finish:(status=200)=>resolve(Response.json({roads:[],buildings:[],parks:[]},{status}))});
  }));
  const keys=['0_0','1_0','8_0'];
  const meta={tileSize:100,tiles:keys,packedTiles:Object.fromEntries(keys.map(k=>[k,k]))};
  const tiles=new RegionTiles({meta:surveyOnly?{tileSize:100,tiles:[]}:meta},build,()=>{},
    surveyOnly?{tileSize:100,tiles:keys}:undefined,{geometryBudget:()=>0,...options});
  t.after(()=>{tiles.dispose();delete globalThis.window;});
  function view(x,span=20,destination){
    const camera=new T.OrthographicCamera(-20,20,20,-20,.1,500);
    const target=new T.Vector3(x,0,50);
    camera.position.set(x,200,50);
    camera.lookAt(target);camera.updateMatrixWorld();
    tiles.update(camera,target,span,destination===undefined?undefined:{to:new T.Vector3(destination,0,50),toZoom:2});
  }
  function step(){
    assert.equal(timers.length,1);
    timers.shift()();
  }
  return {tiles,view,requests,step,timers};
}

test('a stationary view recovers after two failures without duplicate fetches',async t=>{
  const {tiles,requests,view,step,timers}=await stream(t,function*(){},{detailDistance:0});
  view(50);
  for(let i=0;i<2;i++){
    requests[i].finish(503);
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(tiles.root.children.length,0);
    assert.ok(tiles.at(50,50).retryAt);
    view(50);
    assert.equal(requests.length,i+1);
    step();
  }
  requests[2].finish();
  await new Promise(resolve=>setImmediate(resolve));
  step();
  assert.equal(tiles.root.children.length,1);
  assert.equal(tiles.at(50,50).retryAt,undefined);
  assert.equal(timers.length,0);
});

test('retries follow the selected destination, cancel on departure and stop during an outage',async t=>{
  const {tiles,requests,view,step,timers}=await stream(t,function*(){});
  tiles.prefetch(850,50);
  view(50,20,850);
  requests[0].finish(502);
  await new Promise(resolve=>setImmediate(resolve));
  step();
  assert.equal(requests[1].url,'/8_0');
  requests[1].finish(502);
  await new Promise(resolve=>setImmediate(resolve));
  const stale=timers.shift();
  view(50);
  view(850);
  stale();
  assert.equal(requests.length,4);
  for(let i=3;i<6;i++){
    requests[i].finish(503);
    await new Promise(resolve=>setImmediate(resolve));
    if(i<5)step();
  }
  assert.equal(timers.length,0);
  assert.equal(requests.length,6);
  assert.equal(tiles.root.children.length,0);
});

test('changing destinations releases unused payloads even when no tile mounted',async t=>{
  const {tiles,requests}=await stream(t,function*(){},{cacheSize:0});
  for(const x of [50,850,50,850]){
    tiles.prefetch(x,50);
    requests.at(-1).finish();
    await new Promise(resolve=>setImmediate(resolve));
    assert.ok(tiles.at(x,50).data);
    assert.equal(tiles.at(900-x,50).data,undefined);
  }
  assert.equal(tiles.root.children.length,0);
});

test('a promoted neighbour respects backoff when pan downloads resume',async t=>{
  let waiting=true;
  const {tiles,requests,view,step}=await stream(t,function*(){},{allowFetch:()=>!waiting});
  view(95);
  tiles.prefetch(110,50);
  assert.equal(requests.length,2);
  waiting=false;
  requests[1].finish(503);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(requests.length,2);
  step();
  assert.equal(requests.length,3);
  assert.equal(requests[2].url,'/1_0');
});

test('a survey-only district does not mount a permanent empty tile after failure',async t=>{
  const {tiles,requests,view,step}=await stream(t,function*(){},{detailDistance:0},true);
  view(50);
  assert.equal(requests[0].url,'/data/buildings/0_0.json.gz');
  requests[0].finish(503);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(tiles.at(50,50).data,undefined);
  step();
  requests[1].finish();
  await new Promise(resolve=>setImmediate(resolve));
  step();
  assert.ok(tiles.at(50,50).object);
});

test('a moving close view loads only the focus, cancels stale work and delays geometry',async t=>{
  let waiting=true;
  const {tiles,view,requests,timers,step}=await stream(t,function*(){},{
    allowFetch:()=>!waiting,allowBuild:()=>!waiting,
  });
  view(95);
  assert.deepEqual(requests.map(r=>r.url),['/0_0']);
  view(850);
  assert.ok(requests[0].signal.aborted);
  assert.equal(requests[1].priority,'high');
  requests.forEach(r=>r.finish());
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(tiles.at(95,50).data,undefined);
  assert.ok(tiles.at(850,50).data);
  assert.equal(timers.length,0);
  waiting=false;
  tiles.resumeGeometry();step();
  assert.ok(tiles.at(850,50).object);
});

test('a district view builds the focused tile and its detail before a neighbouring base',async t=>{
  const order=[];
  const {requests,view,step}=await stream(t,function*(_,key,_group,detail){
    order.push([key,detail]);
  });
  view(95,421);
  assert.equal(requests.find(r=>r.url==='/0_0').priority,'high');
  for(const request of requests)request.finish();
  await new Promise(resolve=>setImmediate(resolve));
  step();step();step();
  assert.deepEqual(order,[['0_0',false],['0_0',true],['1_0',false]]);
});

test('a late centre response interrupts and then resumes a visible neighbour',async t=>{
  const order=[];
  const {requests,view,step}=await stream(t,function*(_,key){
    order.push('start '+key);yield;
    order.push('end '+key);
  },{detailDistance:0});
  view(95);
  requests[1].finish();
  await new Promise(resolve=>setImmediate(resolve));
  step();
  requests[0].finish();
  await new Promise(resolve=>setImmediate(resolve));
  step();step();step();
  assert.deepEqual(order,['start 1_0','start 0_0','end 0_0','end 1_0']);
});

test('the first cell survives a zoom reversal and is removed once if its tile is abandoned',async t=>{
  let disposed=0;
  const {tiles,view,requests,step,timers}=await stream(t,function*(_,key,group,detail){
    if(!detail)return;
    const cell=new T.Group(),geometry=new T.BoxGeometry();
    geometry.addEventListener('dispose',()=>disposed++);
    cell.add(new T.Mesh(geometry));cell.name='centre';group.name='rest';
    yield cell;
    yield;
  });
  view(50);
  requests[0].finish();
  await new Promise(resolve=>setImmediate(resolve));
  step();step();
  const entry=tiles.at(50,50);
  assert.deepEqual(entry.object.children.map(c=>c.name),['centre']);
  view(50,700);step();
  assert.equal(timers.length,0);
  view(50);step();
  assert.equal(disposed,0);
  view(850);
  assert.equal(disposed,1);
  assert.equal(entry.object.children.length,0);
  view(50);step();step();step();
  assert.deepEqual(entry.object.children.map(c=>c.name),['centre','rest']);
  assert.equal(entry.data,undefined);
  assert.equal(requests.length,2);
});

test('a completed block cannot evict the next clicked destination during a flight',async t=>{
  const {tiles,view,requests,step,timers}=await stream(t,function*(){},{cacheSize:0});
  view(95);
  for(const r of requests)r.finish();
  await new Promise(resolve=>setImmediate(resolve));
  tiles.prefetch(850,50);
  requests.at(-1).finish();
  await new Promise(resolve=>setImmediate(resolve));
  step();
  assert.ok(tiles.at(850,50).data);
  view(850);
  step();
  assert.ok(tiles.at(850,50).object);
  while(timers.length)timers.shift()(); // Detail mount and deferred eviction.
  assert.equal(tiles.at(95,50).object,undefined);
  assert.equal(requests.filter(r=>r.url.endsWith('8_0')).length,1);
});

test('a parked model skips matrix work and resumes in the correct place on reveal',async()=>{
  const {VisibleLayer}=await load('visible-layer');
  const layer=new VisibleLayer(),child=new T.Object3D();
  layer.add(child);
  layer.updateMatrixWorld(true);
  child.visible=false;
  child.position.x=4;
  layer.updateMatrixWorld();
  assert.equal(child.matrixWorld.elements[12],0);
  child.visible=true;
  layer.updateMatrixWorld();
  assert.equal(child.matrixWorld.elements[12],4);
  child.visible=false;
  layer.position.x=3;
  layer.updateMatrix();
  layer.updateMatrixWorld();
  assert.equal(child.matrixWorld.elements[12],7);
});

test('leaving overview retries a starved idle slot without publishing the destination early',async t=>{
  const idle=[],built=[];
  const {tiles,view,requests,step}=await stream(t,function*(_,key){built.push(key);},{warmDestination:()=>true});
  window.requestIdleCallback=fn=>idle.push(fn);
  window.cancelIdleCallback=()=>{};
  tiles.prefetch(850,50);
  view(50,2000,850);
  requests[0].finish();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(idle.length,1);
  idle.shift()({timeRemaining:()=>0});
  assert.deepEqual(built,[]);
  assert.equal(idle.length,1);
  idle.shift()({timeRemaining:()=>10});
  assert.deepEqual(built,['8_0']);
  assert.equal(tiles.root.children.length,0);
  view(850);
  step();
  assert.equal(tiles.root.children.length,1);
  assert.deepEqual(built,['8_0']);
});

test('a flight spends only spare time on its destination and publishes once on arrival',async t=>{
  const started=[],idle=[];
  const {tiles,view,requests,step}=await stream(t,function*(_,key){
    started.push(key);yield;
  },{warmDestination:()=>true});
  window.requestIdleCallback=run=>idle.push(run);
  window.cancelIdleCallback=()=>{};
  tiles.prefetch(850,50);
  requests[0].finish();
  await new Promise(resolve=>setImmediate(resolve));
  view(50,20,850);
  idle.shift()({timeRemaining:()=>1});
  assert.deepEqual(started,[]);
  view(100,20,850);
  idle.shift()({timeRemaining:()=>10});
  assert.deepEqual(started,['8_0']);
  assert.equal(tiles.at(850,50).object,undefined);
  view(850);step();
  assert.deepEqual(started,['8_0']);
  assert.equal(tiles.root.children.length,1);
});

test('reversing a flight drops the offscreen destination without mounting it',async t=>{
  const idle=[];
  let released=0;
  const {tiles,view,requests}=await stream(t,function*(_,key,group){
    const geometry=new T.BoxGeometry();
    geometry.addEventListener('dispose',()=>released++);
    group.add(new T.Mesh(geometry));
    yield;
  },{warmDestination:()=>true});
  window.requestIdleCallback=run=>idle.push(run);
  window.cancelIdleCallback=()=>{};
  tiles.prefetch(850,50);
  requests[0].finish();
  await new Promise(resolve=>setImmediate(resolve));
  view(50,20,850);
  idle.shift()({timeRemaining:()=>10});
  tiles.prefetch(50,50);
  assert.equal(released,1);
  assert.equal(tiles.at(850,50).object,undefined);
  assert.equal(tiles.root.children.length,0);
});

test('a pending centre build rechecks the active view after yielding to input',async t=>{
  const builds=[],tasks=[];
  const {tiles,view,requests,timers}=await stream(t,function*(_,key){builds.push(key);},{geometryBudget:()=>4});
  window.scheduler={yield:()=>new Promise(resolve=>tasks.push(resolve))};
  view(50);
  requests[0].finish();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(tasks.length,1);
  assert.equal(timers.length,0);
  tiles.resumeGeometry();
  assert.equal(tasks.length,1);
  view(850);
  tasks.shift()();
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(builds,[]);
  requests[1].finish();
  await new Promise(resolve=>setImmediate(resolve));
  tasks.shift()();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(builds[0],'8_0');
  assert.ok(tiles.at(850,50).object);
});

test('regional surfaces yield at the destination and ignore stale resumes and links',async t=>{
  const {RegionalSurfacePreparation}=await load('regional-surface-preparation');
  const saved=globalThis.window,resumes=[],timers=[],links=[];
  globalThis.window={scheduler:{yield:()=>new Promise(resolve=>resumes.push(resolve))},
    setTimeout:f=>timers.push(f),clearTimeout(){}};
  t.after(()=>{if(saved===undefined)delete globalThis.window;else globalThis.window=saved;});
  const batch=(x,y)=>({features:[x],bounds:new T.Box3(new T.Vector3(x,y,0),new T.Vector3(x+1,y+1,1))});
  const built=[],parent=new T.Group();
  let calls=0;
  const queue=new RegionalSurfacePreparation([batch(2,0),batch(0,9)],parent,
    function*([x]){built.push(x);},()=>calls++,()=>3,undefined,
    ()=>new Promise(resolve=>links.push(resolve)));
  const update=()=>queue.update(new T.Frustum(),new T.Vector3(.5,0,.5),20);
  update();
  queue.pause();
  update();
  update();
  assert.equal(resumes.length,2);
  resumes.shift()();
  await Promise.resolve();
  assert.equal(built.length,0);
  resumes.shift()();
  await Promise.resolve();
  assert.equal(built[0],0,'centre beats a nearer box at a different elevation');
  assert.equal(parent.children[0].visible,false);
  assert.equal(queue.waitingAt(.5,.5),true);
  while(timers.length)timers.shift()();
  links.shift()();
  await Promise.resolve();
  assert.equal(queue.waitingAt(.5,.5),false);
  assert.equal(parent.children[0].visible,true);
  const before=calls;
  queue.dispose();
  links.shift()();
  await Promise.resolve();
  assert.equal(calls,before);
  assert.equal(queue.waitingAt(2,.5),false);
});

test('surface batches sharing bounds reveal independently and only release readiness together',async t=>{
  const {RegionalSurfacePreparation}=await load('regional-surface-preparation');
  const saved=globalThis.window,timers=[],links=[];
  globalThis.window={setTimeout:f=>timers.push(f),clearTimeout(){}};
  t.after(()=>{if(saved===undefined)delete globalThis.window;else globalThis.window=saved;});
  const bounds=new T.Box3(new T.Vector3(),new T.Vector3(2,2,2)),parent=new T.Group();
  const queue=new RegionalSurfacePreparation([{features:[1],bounds},{features:[2],bounds}],parent,
    function*(){},()=>{},()=>3,undefined,()=>new Promise(resolve=>links.push(resolve)));
  assert.equal(queue.waitingAt(20,20),false);
  queue.update(new T.Frustum(),new T.Vector3(),20);
  while(timers.length)timers.shift()();
  assert.equal(links.length,2);
  links[1]();
  await Promise.resolve();
  assert.equal(queue.waitingAt(1,1),true);
  assert.deepEqual(parent.children.map(g=>g.visible),[false,true]);
  links[0]();
  await Promise.resolve();
  assert.equal(queue.waitingAt(1,1),false);
  assert.equal(queue.waitingAt(1,1),false);
  assert.ok(parent.children.every(g=>g.visible));
  queue.dispose();
});

test('narrowing a fully cached view releases stale tiles even when nothing new mounts',async t=>{
  const {tiles,view,requests,timers,step}=await stream(t,function*(){},{cacheSize:0,detailDistance:0});
  view(95);
  for(const request of requests)request.finish();
  await new Promise(resolve=>setImmediate(resolve));
  while(timers.length)step();
  assert.ok(tiles.at(50,50).object&&tiles.at(150,50).object);
  view(50);
  assert.equal(tiles.root.children.length,1);
  step();
  assert.equal(tiles.at(150,50).object,undefined);
  assert.ok(tiles.at(50,50).object);
  assert.equal(requests.length,2);
});

test('the arrival frame publishes the destination before releasing detached geometry',async t=>{
  let released=0;
  const {tiles,view,requests,timers,step}=await stream(t,function*(_,key,group){
    const geometry=new T.BoxGeometry();
    geometry.addEventListener('dispose',()=>released++);
    group.add(new T.Mesh(geometry));
  },{cacheSize:0,detailDistance:0});
  view(95);
  for(const request of requests)request.finish();
  await new Promise(resolve=>setImmediate(resolve));
  while(timers.length)step();
  tiles.prefetch(850,50);
  requests.at(-1).finish();
  await new Promise(resolve=>setImmediate(resolve));
  view(850);
  step();
  assert.deepEqual(tiles.root.children,[tiles.at(850,50).object]);
  assert.equal(released,0);
  step();
  assert.equal(released,1);
  // Reverse to the remaining district while the next cleanup is queued.
  const remaining=tiles.at(50,50).object?50:150;
  view(remaining);
  step();
  assert.equal(released,2);
  assert.deepEqual(tiles.root.children,[tiles.at(remaining,50).object]);
  assert.equal(timers.length,0);
  assert.equal(requests.length,3);
});

test('a recent close destination outlasts a newer peripheral tile on eviction',async t=>{
  const {tiles,view,requests,timers,step}=await stream(t,function*(){},{cacheSize:1,detailDistance:100});
  view(105);
  for(const request of requests)request.finish();
  await new Promise(resolve=>setImmediate(resolve));
  while(timers.length)step();
  assert.ok(tiles.at(50,50).object&&tiles.at(150,50).object);
  view(50,200);
  assert.ok(tiles.at(50,50).used>tiles.at(150,50).used);
  tiles.suspend();
  step();
  assert.ok(tiles.at(150,50).object);
  assert.equal(tiles.at(50,50).object,undefined);
  assert.equal(timers.length,0);
});

test('a destination arriving between flyover frames uses idle slices and drops stale work',async t=>{
  const idle=[],steps=[];
  const {tiles,view,requests}=await stream(t,function*(_,key){
    steps.push(key);
    yield;
    steps.push(key);
  },{warmDestination:()=>true});
  window.requestIdleCallback=fn=>idle.push(fn);
  window.cancelIdleCallback=()=>{};
  tiles.prefetch(850,50);
  view(50,20,850);
  requests[0].finish();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(idle.length,1);
  let now=0;
  t.mock.method(performance,'now',()=>now+=5);
  idle.shift()({timeRemaining:()=>10});
  assert.deepEqual(steps,['8_0']);
  assert.equal(idle.length,1);
  tiles.prefetch(50,50);
  idle.shift()({timeRemaining:()=>10});
  assert.deepEqual(steps,['8_0']);
  assert.equal(tiles.root.children.length,0);
});

test('a queued idle slot follows the latest click without another camera update',async t=>{
  const idle=[],built=[];
  const {tiles,view,requests}=await stream(t,function*(_,key){built.push(key);},{warmDestination:()=>true});
  window.requestIdleCallback=fn=>idle.push(fn);
  window.cancelIdleCallback=()=>{};
  tiles.prefetch(850,50);
  view(50,20,850);
  requests[0].finish();
  await new Promise(resolve=>setImmediate(resolve));
  tiles.prefetch(150,50);
  requests.at(-1).finish();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(idle.length,1);
  idle.shift()({timeRemaining:()=>10});
  assert.deepEqual(built,['1_0']);
  assert.equal(tiles.root.children.length,0);
});

test('a previous shader link does not block idle work for the next destination',async t=>{
  const idle=[],built=[];
  let finish;
  const linking=new Promise(resolve=>{finish=resolve;});
  const {tiles,view,requests,step}=await stream(t,function*(_,key){
    built.push(key);
  },{warmDestination:()=>true,prepare:()=>built.length===1?linking:undefined,detailDistance:0});
  window.requestIdleCallback=fn=>idle.push(fn);
  window.cancelIdleCallback=()=>{};
  view(50);
  requests[0].finish();
  await new Promise(resolve=>setImmediate(resolve));
  step();
  tiles.prefetch(850,50);
  view(50,20,850);
  requests.at(-1).finish();
  await new Promise(resolve=>setImmediate(resolve));
  idle.shift()({timeRemaining:()=>10});
  assert.deepEqual(built,['0_0','8_0']);
  assert.equal(tiles.root.children.length,0);
  view(850);
  finish();
  await new Promise(resolve=>setImmediate(resolve));
  step();
  assert.deepEqual(built,['0_0','8_0']);
  assert.deepEqual(tiles.root.children,[tiles.at(850,50).object]);
});
