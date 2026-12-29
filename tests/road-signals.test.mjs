import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {additionalJunctions,cityJunctions,signalPhase,SignalStops} from '../src/road-signals.mjs';
import {cornerLimit,junctionDemand,localVehicle} from '../src/road-demand.mjs';
import {StreetFlow} from '../src/street-flow.ts';
import {parkedBuses,advanceBus,movingBuses} from '../src/bus-clearance.ts';
import {alignHyderabadFlyovers,directionOf} from '../src/hyderabad-flyovers.mjs';
import {fitParallelRoads} from '../src/road-layout.mjs';
import {splitRoadJunctions} from '../src/road-traffic.mjs';

const driver=z=>({z,speed:1,shift:0,delay:0});
const signals=()=>new SignalStops([{x:0,z:0,approaches:[
  {x:0,z:5,dx:0,dz:-1,halfWidth:.54,phase:0,twoWay:true},
]}],()=>0);

test('new crossings follow incoming surface carriageways and use their fitted widths',()=>{
  const read=name=>JSON.parse(readFileSync(new URL('../public/data/road-'+name+'.json',import.meta.url)));
  const roads=splitRoadJunctions(alignHyderabadFlyovers([...read('centerlines'),...read('connectors')]));
  const width=fitParallelRoads(roads);
  for(const junction of [...cityJunctions,...additionalJunctions]){
    assert.equal(new Set(junction.approaches.map(a=>a.phase)).size,2);
    for(const {x,z,dx,dz,halfWidth,twoWay} of junction.approaches){
      const road=roads.find(r=>!r.y&&r.p.some(([u,v],i)=>{
        if(!i)return false;
        const [a,b]=r.p[i-1],length=Math.hypot(a-u,b-v);
        const sign=directionOf(r)||Math.sign((a-u)*dx+(b-v)*dz);
        const along=sign===1?(x-u)*dx+(z-v)*dz:(x-a)*dx+(z-b)*dz;
        return along>0&&along<length&&Math.abs((x-u)*dz-(z-v)*dx)<.001&&
          sign*((a-u)*dx+(b-v)*dz)>.999*length;
      }));
      assert.ok(road,`${junction.x},${junction.z} approach ${x},${z}`);
      assert.equal(!!twoWay,directionOf(road)===0);
      assert.ok(Math.abs(width(road)/2-halfWidth)<.005);
    }
  }
});

test('opposing phases, surface signals, committed traffic and pedestrian clearance',()=>{
  for(let t=0;t<80;t++){
    const a=signalPhase(0,0,0,t),b=signalPhase(0,0,1,t);
    assert.ok(!a||!b);
    assert.equal(a,signalPhase(0,0,0,t+40));
  }
  const s=signals();
  s.setTime(28);
  assert.ok(s.blocks(0,4.5,0,1,.23,false,.12));
  assert.ok(s.blocks(0,5.5,0,-1,.23,false,.12));
  assert.ok(!s.blocks(0,4.5,0,1,.23,false,-.26));
  assert.ok(!s.blocks(0,4.5,0,1,.23,false,.77));
  assert.ok(!s.blocks(0,5,0,1,.23,false,.12));
  assert.ok(s.blocks(0,5,0,1,.23,true,.12));
  assert.ok(!s.blocks(.9,4.5,0,1,.23,false,.12));
  s.setTime(38);
  assert.ok(!s.blocks(0,5.5,0,-1,.23,false,.12));
  assert.ok(s.blocks(0,4.5,0,1,.23,false,.12));
  s.setTime(0);
  assert.ok(!s.blocks(0,4.5,0,1,.23,false,.12));
});

test('red queues retain headway and release in order without catching up lost time',()=>{
  const cars=[driver(2),driver(1),driver(0)],dt=.05;
  const flow=new StreetFlow();
  flow.signals=signals();
  for(let i=0;i<240;i++){
    flow.begin();
    flow.signals.setTime(i<160?28:0);
    for(const d of cars){
      d.z+=flow.advance(d,dt,dt);
      assert.ok(flow.place(d,0,.12,d.z,0,1,.23,.12,0,1,dt));
    }
    for(let n=1;n<cars.length;n++)assert.ok(cars[n-1].z-cars[n].z>.51);
    if(i<160)assert.ok(cars[0].z+.23<5-.32);
    if(i===159)assert.ok(cars.every(d=>d.speed<.01));
    if(i===161)assert.ok(cars[0].speed>cars[1].speed&&cars[1].speed>cars[2].speed);
  }
  assert.ok(cars[2].z>5&&cars.every(d=>d.delay>3));
});

test('a bus holds before the same crossing, then restarts from its retained trip time',()=>{
  const s=signals(),dt=.05;
  const read=z=>({x:0,z,y:.12,dx:0,dz:1,pitch:0});
  const bus={...read(0),time:0,rate:1,lane:0,half:.56};
  try{
    for(let i=1;i<=190;i++){
      s.setTime(i<=120?28:0);
      movingBuses.clear();
      assert.ok(advanceBus(bus,dt,i*dt,read,(_x,_z,_y,r)=>r,undefined,s.blocks));
      if(i<=120)assert.ok(bus.z+.56<=5-.32);
      if(i===120)assert.equal(bus.rate,0);
    }
    assert.ok(bus.z>5);
  }finally{movingBuses.clear();}
});

test('bikes filter only on wide streets and return to lane after a queue',()=>{
  const dt=.05;
  for(const width of [1,.54]){
    const d=driver(0),flow=new StreetFlow();
    parkedBuses.add(0,.12,2,0,1,.60,.16);
    try{
      for(let i=0;i<140;i++){
        flow.begin();
        d.z+=flow.advance(d,dt,dt);
        assert.ok(flow.place(d,0,.12,d.z,0,1,.195,.07,0,width,dt));
        assert.ok(Math.abs(d.shift)+.07<width/2);
        if(Math.abs(d.z-2)<.795)assert.ok(Math.abs(d.shift)>=.23);
      }
      assert.equal(d.shift,0);
      assert.ok(width===1?d.z>4:d.z<1.21);
    }finally{parkedBuses.clear();}
  }
});

test('commute periods have denser feeders and a lower share of market delivery trucks',()=>{
  const evening=junctionDemand(Date.parse('2026-12-07T18:00:00+05:30'));
  const quiet=junctionDemand(Date.parse('2026-12-07T02:00:00+05:30'));
  assert.ok(evening.volume>quiet.volume);
  assert.ok(evening.deliveryInterval>quiet.deliveryInterval);
});

test('drivers slow before corners, and local roads favour smaller vehicles',()=>{
  const path={points:[[0,0],[1,0],[1,2]],lengths:[0,1,3]};
  assert.ok(cornerLimit(path,1,.95)<cornerLimit(path,1,.5));
  assert.ok(cornerLimit(path,1,.95)<.5);
  assert.equal(localVehicle({k:'primary',p:[[-143,-1125]]},1,false),5);
  assert.equal(localVehicle({k:'residential',p:[[-143,-1125]]},0,false),3);
});
