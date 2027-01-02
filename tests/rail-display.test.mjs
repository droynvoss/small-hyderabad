import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,Mesh,Vector3,OrthographicCamera,Raycaster} from 'three';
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
test('rail crossings keep the approaches, gates and elevated decks on distinct levels',async()=>{
  const {gates,railwayUnderpassLift:below,railwayOverpassLift:above,railwayUnderpassOpenings}=await load('rail-crossing-models');
  const roads=JSON.parse(readFileSync('public/data/road-centerlines.json'));
  const portal=railwayUnderpassOpenings().find(({center:[x,z]})=>Math.hypot(x+58.29,z+652.52)<.1);
  assert.ok(portal);
  // Parallel return lanes beside Ferozguda are linked by a short passage,
  // not a gate. Aerial imagery shows the rail deck over both portals.
  assert.ok(below(-12.18,-709.54,{k:'residential',p:[[-12.89,-710.51],[-11.39,-708.45]]})<-.4);
  assert.ok(!gates.some(g=>Math.hypot(g.center[0]+12,g.center[1]+709)<2));
  for(const [x,z] of [[-57.83,-652.69],[-58.32,-652.86],[-58.27,-652.18],[-58.75,-652.36]]){
    const road=roads.find(r=>r.k==='primary'&&r.p.some(([a,b])=>a===(z< -652.5?-62.76:-59.99)&&b< -652));
    assert.ok(below(x,z,road)<-.65);
    assert.equal(above(x,z,road),0);
    assert.equal(below(x,z,{...road,y:1}),undefined);
  }
  assert.equal(below(-62.76,-654.45,{k:'primary',p:[[-62.76,-654.45],[-22.99,-640.24]]}),undefined);
  const bridge=roads.find(r=>r.y===1&&r.p[0][0]===661.38&&r.p[0][1]===-892.71);
  assert.ok(above(659.14,-892.64,bridge)>.8);
  assert.equal(above(659.14,-892.64,{k:'tertiary',p:[[659,-894],[659,-891]]}),0);
  for(const {center:[x,z],direction:[dx,dz],rails,padHalf} of gates){
    for(const [[a,b]] of rails)assert.ok(Math.abs(dx*(a-x)+dz*(b-z))<padHalf+.1);
    assert.equal(above(x,z,{k:'tertiary',p:[[x-dx,z-dz],[x+dx,z+dz]]}),0);
  }
});

test('retaining walls close at both mouths and the railway bridge remains clear underneath',async()=>{
  const {railCrossingBatches,railwayOverpassLift:above}=await load('rail-crossing-models');
  const road={k:'secondary',p:[[-2293.45,-723.07],[-2292.71,-710.37],[-2291.58,-703.3],[-2290.38,-698.52],[-2289.41,-695.33]]};
  const terrain={sampleSurface:()=>0,elevationRange:[0,0]};
  const {details,underpasses}=railCrossingBatches(terrain,[road],(x,z,r)=>.12+above(x,z,r),()=>.87);
  const modelAt=(batches,x,z)=>{
    const batch=batches.find(b=>b.bounds.getCenter(new Vector3()).setY(0).distanceTo(new Vector3(x,0,z))<.01);
    const model=batch.features[0]();
    model.updateMatrixWorld(true);
    return model;
  };
  const hit=(model,origin,direction)=>new Raycaster(origin,direction.normalize()).intersectObject(model)[0]?.distance;
  for(const [x,z,dx,dz,a,b] of [[-12.01,-709.3,.58864,.8084,-1.49,1.49],[-58.29,-652.52,.93928,.34316,-3.61,5.46]]){
    const model=modelAt(underpasses,x,z);
    for(const end of [a,b]){
      const u=end+Math.sign(end)*.4;
      const origin=new Vector3(x+u*dx,-.24,z+u*dz);
      const distance=hit(model,origin,new Vector3(-Math.sign(end)*dx,0,-Math.sign(end)*dz));
      assert.ok(Math.abs(distance-.4)<.01,model.name+' open mouth at '+end);
    }
  }
  const bridge=modelAt(details,-2292,-705.95);
  const center=new Vector3(-2292,.25,-705.95);
  for(const sign of [-1,1]){
    const distance=hit(bridge,center,new Vector3(sign*.15783,0,sign*.98747));
    assert.ok(Math.abs(distance-1.23)<.01);
  }
  assert.ok(hit(bridge,center,new Vector3(0,1,0))>.6);
});

test('turning off the approach does not put a cross street on the deck',async()=>{
  const {railwayOverpassLift:above}=await load('rail-crossing-models');
  const arm={k:'tertiary',p:[[656,-892.64],[659.14,-892.64],[659.14,-890]]};
  assert.equal(above(659.14,-891.98,arm),0);
  assert.equal(above(659.14,-891.98,{...arm,y:1}),0);
  assert.equal(above(658.52,-892.64,arm),.9);
});
