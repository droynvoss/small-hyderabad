import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,OrthographicCamera,InstancedMesh,BoxGeometry,MeshBasicMaterial,Matrix4} from 'three';
import {StreetLife,crossingStep} from '../src/street-life.ts';
import {cityJunctions,signalCycle,signalPhase} from '../src/road-signals.mjs';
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