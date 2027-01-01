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
  for(const stale of requests.slice(0,-1))stale.resolve([]);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(tiles.at(95,0).data,undefined);
  tiles.prefetch(95,0);
  assert.equal(requests.length,9);
  latest.resolve([{k:'street',p:[]}]);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(tiles.at(95,0).data.roads[0].k,'street');
});

async function stream(t,build,options={}){
  const {RegionTiles}=await load('region');
  const timers=[],requests=[];
  globalThis.window={setTimeout:fn=>timers.push(fn),clearTimeout:()=>{}};
  t.mock.method(globalThis,'fetch',(url,{priority,signal})=>new Promise(resolve=>{
    requests.push({url,priority,signal,finish:()=>resolve(Response.json({roads:[],buildings:[],parks:[]}))});
  }));
  const keys=['0_0','1_0','8_0'];
  const meta={tileSize:100,tiles:keys,packedTiles:Object.fromEntries(keys.map(k=>[k,k]))};
  const tiles=new RegionTiles({meta},build,()=>{},undefined,{geometryBudget:()=>0,...options});
  t.after(()=>{tiles.dispose();delete globalThis.window;});
  function view(x,span=20){
    const camera=new T.OrthographicCamera(-20,20,20,-20,.1,500);
    const target=new T.Vector3(x,0,50);
    camera.position.set(x,200,50);
    camera.lookAt(target);camera.updateMatrixWorld();
    tiles.update(camera,target,span);
  }
  function step(){
    assert.equal(timers.length,1);
    timers.shift()();
  }
  return {tiles,view,requests,step,timers};
}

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
  const {tiles,view,requests,step}=await stream(t,function*(){},{cacheSize:0});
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
