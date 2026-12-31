import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,Mesh,Vector3,OrthographicCamera} from 'three';
import {loadSource as load} from './load-source.mjs';
import {RailDisplay} from '../src/rail-display.ts';
import {LevelCrossings} from '../src/level-crossings.ts';

test('tracks must be built, linked and visible in the current zoom before a gate can appear',async()=>{
  const {buildRailwaySurfaces,batchRailways}=await load('rail-surfaces');
  const field={sampleSurface:()=>0,surfaceGrids:[{bounds:[-100,-100,100,100],segments:4}]};
  const line={p:[[0,-40],[0,40]]};
  const display=new RailDisplay(),layer=new Group(),batch=new Group();
  const gate={center:[0,0],direction:[1,0],padHalf:.7,halfWidth:.55};
  const crossings=new LevelCrossings([gate],display.visibleAt);
  const detail=new Group(),link=new Group(),model=new Group();
  const target=new Vector3();
  const draw=()=>{
    if(crossings.begin(target,18,1.8))crossings.finish(0,()=>0);
    return [model.visible,crossings.arms.count];
  };
  detail.add(link);
  link.add(model);
  crossings.attach(gate,model);
  const tasks=buildRailwaySurfaces(batchRailways([line],[],[0,0])[0].features,batch,field,undefined,display);
  for(const _ of tasks)assert.deepEqual(draw(),[false,0]);
  assert.deepEqual(draw(),[false,0]);
  batch.visible=false;
  layer.add(batch);
  assert.deepEqual(draw(),[false,0]);
  link.visible=false;
  batch.visible=true;
  assert.deepEqual(draw(),[false,0]);
  link.visible=true;
  assert.deepEqual(draw(),[true,22]);
  assert.equal(display.visibleAt(8,0),false,'empty ground in the same batch');
  batch.children[0].visible=false;
  assert.deepEqual(draw(),[false,0]);
  batch.children[0].visible=true;
  layer.visible=false;
  assert.deepEqual(draw(),[false,0]);
  // Zoom out from the base layer to a separately streamed highlight.
  const far=new Group(),farBatch=new Group();
  far.add(farBatch);
  const overlay=batchRailways([line],[],[0,0])[0];
  for(const _ of buildRailwaySurfaces(overlay.features,farBatch,field,
    [{width:5.6,lift:.3,color:'#775478'}],display)){}
  assert.deepEqual(draw(),[true,22]);
  far.visible=false;
  assert.deepEqual(draw(),[false,0]);
  layer.visible=true;
  assert.deepEqual(draw(),[true,22]);
});

test('rail coverage includes every mapped level crossing',async()=>{
  const {gates}=await load('rail-crossing-models');
  const {rail}=JSON.parse(readFileSync('public/data/region.json'));
  const display=new RailDisplay(),batch=new Group(),track=new Mesh();
  new Group().add(batch);
  batch.add(track);
  for(const {p} of rail)display.add(track,p);
  assert.deepEqual(gates.filter(g=>!display.visibleAt(...g.center)).map(g=>g.id),[]);
});

test('a train cannot emit coaches, lights, targets or overview markers before its local track',async()=>{
  const {CityMotion}=await load('motion');
  const line={kind:'rail',color:'#954461',p:[[-100,0],[100,0]],stops:[{at:0},{at:200}]};
  const motion=new CityMotion({roads:[],routes:[line],railTracks:[line]});
  const display=new RailDisplay(),batch=new Group(),mesh=new Mesh();
  new Group().add(batch);
  batch.add(mesh);
  display.add(mesh,line.p);
  motion.railVisibleAt=display.visibleAt;
  const camera=new OrthographicCamera(-150,150,150,-150,.1,300);
  camera.position.set(0,100,50);
  camera.lookAt(0,0,0);
  motion.trains=motion.trains.filter(train=>!train.express);
  const train=motion.trains[0];
  motion.dispatchRail=()=>motion.railCenters.set(train,100);
  function render(span){
    motion.update(0,span,camera,'night',0);
    const coaches=train.parts.some(part=>part.body.visible);
    assert.equal(motion.trainLights.group.children.some(light=>light.count>0),coaches);
    return [coaches,train.railTargets.count>0,train.overview.count>0];
  }
  batch.visible=false;
  assert.deepEqual(render(45),[false,false,false]);
  assert.deepEqual(render(500),[false,false,false]);
  batch.visible=true;
  assert.deepEqual(render(45),[true,true,false]);
  assert.deepEqual(render(500),[false,true,true]);
  batch.visible=false;
  assert.deepEqual(render(45),[false,false,false]);
});