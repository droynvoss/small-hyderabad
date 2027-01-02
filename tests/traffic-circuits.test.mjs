import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {Box3,Color,Frustum,Matrix4,OrthographicCamera,Vector3} from 'three';
import {loadSource} from './load-source.mjs';
import { districtTraffic } from '../scripts/district-traffic.mjs';
import { packPath } from '../scripts/map-distribution.mjs';
import { unpackPaths } from '../src/map-data.mjs';
import { isCharminarPlazaRoad } from '../src/charminar-pedestrian.mjs';
import { roadKey,directionOf } from '../src/hyderabad-flyovers.mjs';
import { createRoadTrafficGraph } from '../src/road-traffic.mjs';
import { roadSignature,trafficCircuits } from '../src/traffic-circuits.mjs';

test('traffic loops close and through trips use connected ramps on production roads',async()=>{
  const load=name=>JSON.parse(readFileSync(new URL('../public/data/'+name+'.json',import.meta.url),'utf8'));
  const {trafficNetwork}=await loadSource('traffic-network');
  const source=[...load('road-centerlines'),...load('road-connectors')];
  source.forEach(packPath);
  const roads=trafficNetwork(unpackPaths(source)).filter(r=>!isCharminarPlazaRoad(r));
  const {count,signature,routes,feeds}=load('traffic-circuits');
  assert.equal(count,roads.length);
  assert.equal(signature,roadSignature(roads));
  assert.notEqual(signature,roadSignature(roads.slice().reverse()));
  const deck=new Set(),used=new Set();
  for(const [w,n,e,s,,, ...ids] of routes){
    let start,previous;
    for(const id of ids){
      const r=roads[Math.abs(id)-1];
      assert.ok(r&&directionOf(r)!==-Math.sign(id));
      const from=roadKey(id<0?r.p.at(-1):r.p[0]);
      if(previous)assert.equal(from,previous);
      start??=from;
      previous=roadKey(id<0?r.p[0]:r.p.at(-1));
      for(const [x,z] of r.p)assert.ok(x>=w&&x<=e&&z>=n&&z<=s);
      if(r.y===1&&r.k==='secondary'&&r.p.some(([x,z])=>Math.abs(x+795)<20&&Math.abs(z+298)<12))deck.add(from);
      used.add(id);
    }
    assert.equal(previous,start);
  }
  assert.equal(deck.size,2);
  assert.ok(used.size>15000);

  // Through trips may have no return route. They still need a valid mapped
  // transition at each join and a surface street at either end.
  const graph=createRoadTrafficGraph(roads.filter(r=>/^(motorway|trunk|primary|secondary|tertiary|residential|unclassified)(?:_link)?$/.test(r.k)));
  let state;
  do{state=graph.next();}while(!state.done);
  const {entries,next}=state.value;
  for(const [,,,,,fresh,...ids] of feeds){
    assert.ok(fresh>0&&ids.some(id=>!used.has(id)));
    let previous;
    const seen=new Set();
    for(const id of ids){
      const edge=entries.get(roads[Math.abs(id)-1])?.find(e=>e.reverse===(id<0));
      assert.ok(edge&&!seen.has(edge.start));
      if(previous)assert.ok(next(previous).includes(edge));
      else assert.ok(!edge.road.y);
      seen.add(edge.start);
      used.add(id);
      previous=edge;
    }
    assert.ok(!previous.road.y&&!seen.has(previous.end));
  }
  for(const [road,edges] of entries){
    if(!road.y||!road.profile)continue;
    const id=roads.indexOf(road)+1;
    for(const edge of edges)assert.ok(used.has(edge.reverse?-id:id),road.profile);
  }
});

test('neighbourhood routes snap only inside the shoulder and stay in their tile',()=>{
  const street=p=>({k:'residential',p});
  const roads=[street([[1,4],[32,4]]),street([[4,4.08],[4,17]]),
    street([[4,17],[20,17]]),street([[20,17],[20,4]])];
  const run=()=>districtTraffic(roads,'0_0',40);
  const result=run();
  assert.equal(result.length,1);
  assert.deepEqual(result,run());
  assert.equal(districtTraffic(roads,'1_0',40),undefined);
  roads[1].y=1;
  assert.equal(run(),undefined);
  roads[1].y=0;
  roads[1].p[0][1]=4.4;
  assert.equal(run(),undefined);
});

test('the unbaked regional generator can close a two-way loop',()=>{
  const corners=[[0,0],[40,0],[40,40],[0,40]];
  const gen=trafficCircuits(corners.map((p,i)=>({p:[p,corners[(i+1)%4]],k:'primary'})));
  let step;
  do{step=gen.next();}while(!step.done);
  assert.equal(step.value.routes.length,2);
});

test('district traffic shares work across draws, keeps its heading and refreshes on a camera cut',async()=>{
  const {CityMotion}=await loadSource('motion');
  const motion=new CityMotion({roads:[]});
  motion.prepareRoadTraffic(560,Infinity);
  const camera=new OrthographicCamera(-280,280,280,-280,.1,1500);
  camera.position.set(0,350,350);
  camera.lookAt(0,0,0);
  const points=[[-30,-40],[30,40]],road={p:points,k:'primary'};
  const path={points,roads:[road],length:100,lengths:[0,100],pacing:[0,100],highwayShare:0};
  const cars=motion.fleet.filter(f=>f.type===0);
  assert.ok(cars.length>4);
  motion.circuits={update(_fleets,changed){
    if(changed)for(const fleet of cars)fleet.candidates.push({path,rate:1,phase:.5,color:new Color()});
  }};
  const draw=()=>motion.update(0,560,camera,'day',0,true);
  draw();
  const matrix=new Matrix4();
  for(const car of cars){
    assert.equal(car.overview.count,1);
    assert.ok(car.overview.visible&&!car.bodies.visible&&!car.details.visible);
    car.overview.getMatrixAt(0,matrix);
    const forward=new Vector3(0,0,1).transformDirection(matrix);
    assert.ok(forward.distanceTo(new Vector3(.6,0,.8))<1e-6);
    assert.ok(matrix.determinant()>0);
  }
  const first=cars.map(f=>f.lastFrame);
  const versions=cars.map(f=>f.overview.instanceColor.version);
  for(const f of cars)f.overview.instanceColor.clearUpdateRanges();
  // Crossing the padded route list still reuses recent world-space poses.
  camera.position.x+=40;
  draw();
  assert.ok(cars.some((f,i)=>f.lastFrame===first[i]));
  for(let i=0;i<3;i++)draw();
  assert.ok(cars.every((f,i)=>f.lastFrame>first[i]));
  assert.deepEqual(cars.map(f=>f.overview.instanceColor.version),versions);
  cars[0].candidates[0].color.set('#ac973c');
  for(let i=0;i<4;i++)draw();
  assert.equal(cars[0].overview.instanceColor.version,versions[0]+1);
  assert.deepEqual(cars[0].overview.instanceColor.updateRanges,[{start:0,count:3}]);
  camera.position.x+=800;
  draw();
  assert.ok(cars.every(f=>!f.overview.count&&!f.overview.visible));
});

test('road height band agrees with Three box culling across camera tilts and rotations',async()=>{
  const {StreetViewBounds}=await loadSource('motion');
  const band=new StreetViewBounds(),box=new Box3(),view=new Frustum();
  const camera=new OrthographicCamera(-42,42,30,-30,.1,1700);
  for(const [x,y,z] of [[120,200,250],[-250,90,130],[0,350,-5],[-65,230,-270]]){
    camera.position.set(x,y,z);
    camera.lookAt(-30,3,-20);
    camera.updateMatrixWorld();
    view.setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    band.set(view,-9,23);
    for(let i=-119;i<65;i+=4)for(let j=-120;j<94;j+=5)for(const r of [.7,3.5]){
      box.min.set(i-r,-9,j-r);box.max.set(i+r,23,j+r);
      assert.equal(band.intersects(i,j,r),view.intersectsBox(box));
    }
  }
});

test('medium zoom contact shade follows the car matrix on both sides of a turn',async()=>{
  const {CityMotion}=await loadSource('motion');
  const motion=new CityMotion({roads:[]});
  motion.prepareRoadTraffic(68,Infinity);
  const camera=new OrthographicCamera(-34,34,34,-34,.1,1500);
  camera.position.set(0,350,350);
  camera.lookAt(0,0,0);
  const points=[[-10,0],[0,0],[0,10]],road={p:points,k:'primary'};
  const path={points,roads:[road,road],length:20,lengths:[0,10,20],pacing:[0,10,20],highwayShare:0};
  const fleet=motion.fleet[0];
  motion.circuits={update(_fleets,changed){
    if(changed)for(const phase of [.25,.75])fleet.candidates.push({path,rate:1,phase,color:new Color()});
  }};
  motion.update(0,68,camera,'day');
  assert.equal(fleet.bodies.count,2);
  assert.equal(motion.roadShades.mesh.count,2);
  const vehicle=new Matrix4(),shade=new Matrix4();
  for(let i=0;i<2;i++){
    fleet.bodies.getMatrixAt(i,vehicle);
    motion.roadShades.mesh.getMatrixAt(i,shade);
    const heading=m=>new Vector3(0,0,1).transformDirection(m);
    assert.ok(heading(vehicle).dot(heading(shade))>.9999);
  }
});

test('a slow street frame leaves room for the camera but camera cuts bypass the hold',async()=>{
  const {CityMotion}=await loadSource('motion');
  const motion=new CityMotion({roads:[]});
  const camera=new OrthographicCamera(-34,34,34,-34,.1,1500);
  camera.position.set(0,350,350);
  camera.lookAt(0,0,0);
  const times=[];
  motion.updateRoads=(_span,_mode,_overview,dt)=>{
    times.push(dt);
    motion.trafficChanged=false;
  };
  const draw=t=>{
    motion.streetCost=14;
    motion.update(t,68,camera,'day',t,false,true);
  };
  draw(1);
  camera.position.x+=.7;
  draw(1.072);
  assert.equal(times.length,1);
  draw(1.10);
  assert.equal(times.length,2);
  assert.ok(Math.abs(times[1]-.1)<1e-6);
  camera.position.x+=160;
  draw(1.12);
  assert.equal(times.length,3);
  // Close panning may also reuse a padded frame, but the hold must end
  // promptly and a change of lighting must refresh even a stationary view.
  camera.zoom=4;
  camera.updateProjectionMatrix();
  const close=(t,mode='day')=>{
    motion.streetCost=8;
    motion.update(t,17,camera,mode,t,false,true);
  };
  camera.position.x+=100;
  close(2);
  camera.position.x+=.12;
  close(2.016);
  assert.equal(times.length,4);
  close(2.045);
  assert.equal(times.length,5);
  close(2.060,'night');
  assert.equal(times.length,6);
});

test('a close car and its contact shadow follow a pitched, banked street',async()=>{
  const {CityMotion}=await loadSource('motion');
  const motion=new CityMotion({roads:[]});
  motion.prepareRoadTraffic(31,Infinity);
  const camera=new OrthographicCamera(-20,20,20,-20,.1,1500);
  camera.position.set(0,350,350);
  camera.lookAt(0,0,0);
  const points=[[-6,-8],[6,8]],road={p:points,k:'primary'};
  const path={points,roads:[road],length:20,lengths:[0,20],pacing:[0,20],highwayShare:0};
  const fleet=motion.fleet[0];
  motion.circuits={update(_fleets,changed){
    if(changed)fleet.candidates.push({path,phase:.5,rate:1,color:new Color()});
  }};
  motion.setRoadSamplers((x,z)=>x*.15+z*.05,(_x,_z,_y,w)=>w,()=>1);
  motion.update(0,31,camera,'day');
  assert.equal(motion.roadShades.mesh.count,1);
  const car=new Matrix4(),shade=new Matrix4();
  fleet.bodies.getMatrixAt(0,car);
  motion.roadShades.mesh.getMatrixAt(0,shade);
  const pitch=Math.atan(.6*.15+.8*.05),bank=Math.atan(.8*.15-.6*.05);
  const expected=new Matrix4().makeRotationY(Math.atan2(.6,.8))
    .multiply(new Matrix4().makeRotationX(-pitch)).multiply(new Matrix4().makeRotationZ(bank));
  for(const axis of [new Vector3(1,0,0),new Vector3(0,1,0),new Vector3(0,0,1)]){
    assert.ok(axis.clone().transformDirection(car).distanceTo(axis.transformDirection(expected))<1e-5);
  }
  const e=shade.elements;
  assert.ok(Math.abs(e[9]/Math.hypot(e[8],e[10])-Math.sin(pitch))<1e-5);
});
