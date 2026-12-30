import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,OrthographicCamera,InstancedMesh,BoxGeometry,MeshBasicMaterial,Matrix4} from 'three';
import {StreetLife,crossingStep} from '../src/street-life.ts';
import {cityJunctions,signalCycle,signalPhase} from '../src/road-signals.mjs';
import {marketPitches} from '../src/street-markets.ts';
import {BusSpace} from '../src/bus-clearance.ts';

test('walkers clear the junction before green and wait on the same kerb across cycle boundaries',()=>{
  for(const {x,z,approaches} of cityJunctions)for(const {phase} of approaches){
    for(let lane=0;lane<2;lane++){
      let last,active=0;
      for(let frame=0;frame<=80*16;frame++){
        const seconds=frame/16;
        const p=crossingStep(signalCycle(x,z,phase,seconds,80),lane);
        if(last!==undefined)assert.ok(Math.abs(p.across-last)<.012);
        last=p.across;
        if(!p.walking){assert.equal(Math.abs(last),1);continue;}
        active++;
        assert.equal(signalPhase(x,z,phase,seconds),0);
        const clock=signalCycle(x,z,phase,seconds);
        assert.ok(clock>=23&&clock<36);
      }
      assert.ok(active>320);
    }
  }
});

function scene(){
  const camera=new OrthographicCamera(-18,18,18,-18,.1,100);
  camera.position.set(0,40,0);
  camera.lookAt(0,0,0);
  camera.updateMatrixWorld();
  const tile=new Group(),mass=new Group(),lights=new Group(),trees=new Group();
  lights.userData.poles=[{x:4,z:0}];
  trees.userData.trunks=[{x:6,z:0}];
  tile.add(mass);
  tile.userData={style:{mass,trees,lights},streetBounds:[-18,-18,18,18],
    roadClearance:{nearbyDistance:(x)=>x===2?0:1},kerb:(x,z,dx,dz)=>x===12?undefined:{x,z,dx,dz}};
  mass.userData.shopEdges=[0,.1,2,4,6,8,10,12,14,30].map(x=>({x,z:0,dx:2,dz:0,seed:x===10?4:1,area:'abids'}));
  return {camera,tile,mass};
}

test('market pitches reject adjacent stalls, buildings, lamps, trees, shelters, steep slopes and unverified kerbs',()=>{
  const {camera,tile}=scene(),life=new StreetLife(),autos=[];
  const shelters=new InstancedMesh(new BoxGeometry(),new MeshBasicMaterial(),1);
  shelters.setMatrixAt(0,new Matrix4().makeTranslation(8,0,0));
  const ground=x=>x>13?x-13:0;
  life.prepare([tile],camera,ground,autos,false,shelters);
  const carts=life.group.children[0];
  assert.equal(carts.count,1);
  assert.equal(carts.instanceMatrix.array[12],0);
  assert.deepEqual(autos.map(s=>s.x),[10]);
  shelters.visible=false;
  life.prepare([tile],camera,ground,autos,false,shelters);
  assert.equal(carts.count,2);
  tile.visible=false;
  life.prepare([tile],camera,ground,autos,false);
  assert.equal(carts.count,0);
  assert.equal(autos.length,0);
});

test('street props stay bounded and never displace vehicles or passengers at a crossing',()=>{
  const {camera,tile,mass}=scene(),life=new StreetLife(),autos=[];
  mass.userData.shopEdges=Array.from({length:150},(_,i)=>({
    x:i%15*2-14,z:Math.floor(i/15)*2-10,dx:1,dz:0,area:'abids',seed:i%2===0?4:1,
  }));
  for(const mobile of [false,true]){
    const cap=mobile?8:16;
    life.prepare([tile],camera,()=>0,autos,mobile);
    assert.equal(autos.length,cap);
    assert.equal(life.group.children[0].count,cap);
  }
  const {x,z}=cityJunctions[0];
  camera.position.set(x,40,z);
  camera.lookAt(x,0,z);
  camera.updateMatrixWorld();
  life.prepare([],camera,()=>0,autos,false);
  const positions=[],people={pedestrian:(...args)=>positions.push(args)};
  const street=new BusSpace();
  life.animate(people,27,()=>0,()=>1,street);
  assert.ok(positions.length>0);
  const [u,y,v]=positions[0],count=positions.length;
  street.add(u,y,v,1,0,.25,.15);
  positions.length=0;
  life.animate(people,27,()=>0,()=>1,street);
  assert.ok(positions.length<count);
  assert.equal(positions.some(([a,,b])=>a===u&&b===v),false);
});

test('verge walkers turn back on the same side, clear obstructions and respect the mobile budget',()=>{
  const {camera,tile,mass}=scene(),life=new StreetLife();
  mass.userData.shopEdges=[];
  const roads=Array.from({length:15},(_,i)=>({k:'residential',p:[[-1.42,i*2-14],[1.42,i*2-14]]}));
  tile.userData.sidewalks={edges:[],localRoads:roads,width:()=>.54,cut:()=>false,
    distanceToRoad:()=>1,exclusions:()=>()=>false};
  tile.userData.roadClearance.nearbyDistance=()=>1;
  life.prepare([tile],camera,()=>0,[],true);
  const positions=t=>{
    const list=[];
    life.animate({pedestrian:(x,y,z)=>list.push([x,z])},t,()=>0,()=>1);
    return list;
  };
  const first=positions(0);
  assert.equal(first.length,12);
  assert.ok(positions(2).some(([x],i)=>Math.abs(x-first[i][0])>.18));
  for(let t=0;t<70;t+=.25)for(const [x,z] of positions(t)){
    assert.ok(Math.abs(x)<=.851);
    assert.ok(Math.abs(z-Math.round(z/2)*2)>.55);
  }
  life.prepare([tile],camera,()=>0,[],false);
  assert.equal(positions(0).length,15);
  const street=new BusSpace();
  for(const [x,z] of positions(0))street.add(x,0,z,1,0,.3,.15);
  life.animate({pedestrian:()=>assert.fail('walked into traffic')},0,()=>0,()=>1,street);
});

test('the whole walk must clear buildings, side roads, water, trees, lamps, stops and steep grades',()=>{
  for(const obstacle of ['building','road','water','tree','lamp','shelter','grade','bridge','cut']){
    const {camera,tile,mass}=scene(),life=new StreetLife();
    mass.userData.shopEdges=[];
    tile.userData.kerb=()=>undefined; // Isolate walkers from independent vendor pitches.
    const hit=x=>Math.abs(x-.8)<.08;
    const road={k:'secondary',p:[[-2,0],[2,0]],y:obstacle==='bridge'?1:0};
    tile.userData.sidewalks={edges:[road],localRoads:[],width:()=>.54,cut:()=>obstacle==='cut',
      distanceToRoad:x=>obstacle==='road'&&hit(x)?0:1,exclusions:()=>x=>obstacle==='water'&&hit(x)};
    tile.userData.roadClearance.nearbyDistance=x=>obstacle==='building'&&hit(x)?0:1;
    const stops=new InstancedMesh(new BoxGeometry(),new MeshBasicMaterial(),2);
    stops.visible=obstacle==='shelter';
    for(const [i,z] of [-.56,.56].entries()){
      if(obstacle==='tree')tile.userData.style.trees.userData.trunks.push({x:.8,z});
      if(obstacle==='lamp')tile.userData.style.lights.userData.poles.push({x:.8,z});
      stops.setMatrixAt(i,new Matrix4().makeTranslation(.8,0,z));
    }
    const ground=x=>obstacle==='grade'&&hit(x)?1:0;
    life.prepare([tile],camera,ground,[],false,stops);
    life.animate({pedestrian:()=>assert.fail(obstacle)},0,ground,()=>1);
  }
});

test('custom grounds and water veto roadside pitches as well as walks',()=>{
  const {camera,tile,mass}=scene(),life=new StreetLife(),autos=[];
  mass.userData.shopEdges=[{x:0,z:0,dx:1,dz:0,seed:1,area:'abids'}];
  tile.userData.sidewalks={edges:[{k:'secondary',p:[[-2,0],[2,0]]}],localRoads:[],
    width:()=>.54,cut:()=>false,distanceToRoad:()=>1,exclusions:()=>()=>true};
  life.prepare([tile],camera,()=>0,autos,false);
  assert.deepEqual(autos,[]);
  assert.equal(life.group.children.length,0);
  life.animate({pedestrian:()=>assert.fail('entered a managed site')},0,()=>0,()=>1);
});

test('street markets follow the outer kerb, leave flyovers clear and light up extra evening counters',()=>{
  const {camera,tile,mass}=scene(),life=new StreetLife();
  const road={k:'secondary',p:[[150,-395.7],[181,-395.7]],oneway:1};
  const layout={edges:[road],localRoads:[],width:()=>.9,cut:()=>false,distanceToRoad:()=>1,exclusions:()=>()=>false};
  const bounds=[141,-420,190,-366];
  for(const oneway of [1,-1]){
    const pitches=marketPitches({...layout,edges:[{...road,oneway}]},bounds);
    assert.ok(pitches.length>0&&pitches.every(p=>(p.z+395.7)*oneway<0));
  }
  assert.equal(marketPitches({...layout,edges:[{...road,y:1}]},bounds).length,0);
  assert.equal(marketPitches({...layout,cut:()=>true},bounds).length,0);
  mass.userData.shopEdges=[];
  Object.assign(tile.userData,{sidewalks:layout,streetBounds:bounds});
  camera.position.set(165,40,-395.7);
  camera.lookAt(165,0,-395.7);
  camera.updateMatrixWorld();
  function counters(evening){
    for(let i=0;i<8;i++)life.prepare([tile],camera,()=>0,[],false,undefined,evening);
    const count=prefix=>life.group.children.reduce((n,m)=>n+(m.visible&&m.name.startsWith(prefix)?m.count:0),0);
    const total=count('Street vendors');
    assert.equal(count('Counter lights'),evening?total:0);
    return total;
  }
  const day=counters(false),night=counters(true);
  assert.ok(day>0&&night>day&&night<=24);
  assert.equal(counters(false),day);
});

function parade(x,z){
  const {camera,tile,mass}=scene();
  camera.position.set(x,40,z);
  camera.lookAt(x,0,z);
  camera.updateMatrixWorld();
  mass.userData.shopEdges=[];
  tile.userData.kerb=()=>undefined;
  tile.userData.roadClearance.nearbyDistance=()=>1;
  tile.userData.streetBounds=[x-22,z-22,x+22,z+22];
  tile.userData.sidewalks={edges:[{k:'secondary',p:[[x-15,z],[x+15,z]]}],localRoads:[],
    width:()=>.87,cut:()=>false,distanceToRoad:()=>1,exclusions:()=>()=>false};
  return {camera,tile};
}

test('illustrated shopping strips fit scooter clusters between stalls and spare the fixed book walk',()=>{
  for(const [x,z] of [[820.8,-938],[-549.4,-251.7],[119.97,134.51]]){
    const {camera,tile}=parade(x,z),life=new StreetLife();
    const pitches=marketPitches(tile.userData.sidewalks,tile.userData.streetBounds);
    const bays=pitches.filter(p=>p.kind==='scooters');
    assert.ok(bays.length&&bays.every(b=>!b.evening));
    if(x===119.97){
      assert.ok(pitches.some(p=>p.kind==='books'));
      assert.ok(pitches.every(p=>p.x<=119.15||p.x>=120.85));
    }
    for(let i=0;i<9;i++)life.prepare([tile],camera,()=>0,[],true);
    const mesh=life.group.getObjectByName('Kerbside scooters');
    assert.ok(mesh.visible&&mesh.count>=2&&mesh.count<=15);
    const first=mesh.instanceMatrix.array.slice(0,mesh.count*16);
    mesh.geometry.computeBoundingBox();
    const box=mesh.geometry.boundingBox;
    assert.ok(box.max.z-box.min.z>.16&&box.max.z-box.min.z<.2);
    for(let i=0;i<mesh.count;i++){
      const u=first[i*16+12],v=first[i*16+14];
      assert.ok(bays.some(b=>Math.hypot(u-b.x,v-b.z)<.15));
      for(let j=0;j<i;j++)assert.ok(Math.hypot(u-first[j*16+12],v-first[j*16+14])>.12);
    }
    life.prepare([tile],camera,()=>0,[],true,undefined,true);
    assert.deepEqual(mesh.instanceMatrix.array.slice(0,mesh.count*16),first);
    tile.visible=false;
    life.prepare([tile],camera,()=>0,[],true);
    assert.equal(mesh.visible,false);
  }
});

test('companions on a wide retail verge keep pace and yield to obstructions in their own lane',()=>{
  const x=-549.4,z=-251.7;
  for(const narrow of [false,true]){
    const {camera,tile}=parade(x,z),life=new StreetLife();
    // Leave only enough space for walking, eliminating independent stalls.
    tile.userData.sidewalks.distanceToRoad=()=>.16;
    tile.userData.sidewalks.exclusions=()=>((_u,v)=>narrow&&Math.abs(v-z)>.74);
    life.prepare([tile],camera,()=>0,[],false);
    for(const t of [0,3,16]){
      const walkers=[];
      life.animate({pedestrian:(u,y,v)=>walkers.push([u,v])},t,()=>0,()=>1);
      assert.ok(walkers.length>0&&walkers.length<=24);
      const friends=walkers.filter(([,v])=>Math.abs(v-z)>.74);
      assert.equal(friends.length>0,!narrow);
      for(const [u,v] of friends)assert.ok(walkers.some(([a,b])=>Math.abs(a-u)<.001&&Math.abs(Math.abs(v-b)-.128)<.001));
    }
  }
});

test('metro exits use clear pavement and ranks respect the direction of the approach',()=>{
  const {camera,tile,mass}=scene(),life=new StreetLife(),model=new Group();
  const road={k:'primary',p:[[-15,0],[15,0]],oneway:1};
  const walk={kind:'stairs',from:[-2,1,6],to:[0,.05,6],count:3};
  model.userData.passengerWalks=[walk];
  const stop={station:{p:[0,0]},model,coverage:{value:1}};
  const stations=new Map([['metro-test',stop]]);
  mass.userData.shopEdges=[];
  tile.userData.sidewalks={edges:[road],localRoads:[],width:()=>1,cut:()=>false,
    distanceToRoad:()=>1,exclusions:()=>x=>x>1&&x<2};
  const autos=[];
  life.prepare([tile],camera,()=>0,autos,false,undefined,true,undefined,stations);
  assert.equal(life.exitRun(walk),.92);
  const ranks=mass.userData.shopEdges.filter(p=>p.area==='rank');
  assert.ok(ranks.length&&ranks.every(p=>p.dx===1&&Math.abs(p.x)>7));
  model.visible=false;
  life.prepare([tile],camera,()=>0,autos,false,undefined,true,undefined,stations);
  assert.equal(life.exitRun(walk),0);
});
