import assert from 'node:assert/strict';
import test from 'node:test';
import {StreetFlow,planLane} from '../src/street-flow.ts';
import {SignalStops} from '../src/road-signals.mjs';

const driver=z=>({z,speed:1,shift:0,delay:0});
const road={k:'primary'};
const block={points:[[0,0],[0,60],[12,60]],lengths:[0,60,72],roads:[road,{k:'primary'}]};

test('a right turn uses the median lane and a left turn keeps to the kerb',()=>{
  const d=driver(0);
  planLane(d,block,1,10,true,1,0,.12);
  assert.ok(d.straight>=10&&d.desired>0);
  planLane(d,block,1,59,true,1,0,.12);
  assert.ok(d.straight<2&&d.desired>0);
  const right={...block,points:[[0,0],[0,60],[-12,60]]};
  planLane(d,right,1,59,true,1,0,.12);
  assert.ok(d.desired<0);
  planLane(d,right,1,59,false,1,.22,.12);
  assert.ok(d.desired<0&&.22+d.desired>.12&&d.straight===0);
  planLane(d,right,1,59,false,.54,.12,.12);
  assert.equal(.12+d.desired,.12);
});

function follow({width=1,oneWay=true,occupied=false,dt=.05}={}){
  const flow=new StreetFlow(),front=driver(2),back=driver(0);
  let passed=false;
  const lane=oneWay?0:.22;
  for(let frame=0;frame<15/dt;frame++){
    flow.begin();
    if(occupied)flow.occupied.add(-.17,.12,back.z-.8,0,1,.23,.12);
    for(const d of frame%2?[front,back]:[back,front]){
      const old=d.shift;
      d.z+=flow.advance(d,dt,dt);
      d.limit=d===front?.67:1;
      d.cruise=d.limit;
      planLane(d,block,1,d.z,oneWay,width,lane,.12);
      assert.ok(flow.place(d,lane,.12,d.z,0,1,.23,.12,lane,width,dt));
      if(frame>0)assert.ok(Math.abs(d.shift-old)<=dt*.37);
      assert.ok(Math.abs(d.slot.x)+.12<width/2);
    }
    if(Math.abs(front.z-back.z)<.46){
      assert.ok(front.slot.x-back.slot.x>=.24);
      passed=true;
    }
  }
  return {front,back,passed};
}

test('a faster car checks the right lane, passes and merges left at different frame rates',()=>{
  for(const dt of [.02,.05,.1]){
    const {front,back,passed}=follow({dt});
    assert.ok(passed&&back.z>front.z+1);
    assert.equal(back.passing,false);
    assert.equal(back.shift,.17);
  }
});

test('cars follow on narrow and two-way roads or when another vehicle is in the blind spot',()=>{
  for(const config of [{oneWay:false},{width:.72},{occupied:true}]){
    const {front,back,passed}=follow(config);
    assert.ok(!passed&&front.z>back.z+.51);
  }
});

test('even green signal approaches inhibit passing on the same level',()=>{
  const signals=new SignalStops([{x:0,z:5,approaches:[{x:0,z:4,dx:0,dz:-1,phase:0,halfWidth:.54}]}],()=>0);
  signals.setTime(0);
  assert.ok(signals.approach(0,2,0,1,.12));
  assert.equal(signals.approach(0,2,0,1,.75),undefined);
  assert.equal(signals.approach(0,2,0,-1,.12),undefined);
});

test('a green approach stays clear until a queued vehicle leaves the exit',()=>{
  const flow=new StreetFlow(),car=driver(1);
  flow.signals=new SignalStops([{x:0,z:6,approaches:[{x:0,z:5,dx:0,dz:-1,phase:0,halfWidth:.54}]}],()=>0);
  flow.signals.setTime(0);
  for(let i=0;i<270;i++){
    flow.begin();
    if(i<170)flow.occupied.add(0,.12,7,0,1,.23,.12);
    car.z+=flow.advance(car,.05,.05);
    assert.ok(flow.place(car,0,.12,car.z,0,1,.23,.12,0,1,.05));
    if(i<170)assert.ok(car.z+.23<5-.32);
    if(i===169)assert.ok(car.z>4.3&&car.speed<.01);
  }
  assert.ok(car.z>7);
});

test('nearest bumper wins across vehicle groups and grid insertion order',()=>{
  const flow=new StreetFlow(),d=driver(0);
  flow.begin();
  flow.place(d,0,.12,0,0,1,.23,.12,0,1,.05);
  flow.begin();
  flow.occupied.add(0,.12,.58,0,1,.23,.12);
  flow.occupied.add(0,.12,1.54,0,1,.23,.12);
  assert.ok(flow.advance(d,.05,.05)<.005);
});

test('competing approaches get the next opening even when the first driver stalls',()=>{
  for(const stuck of [false,true]){
    const flow=new StreetFlow(),east=driver(-1.35),north=driver(-1.35);
    let held=false,passed=false;
    for(let i=0;i<260;i++){
      flow.begin();
      for(const car of [east,north]){
        const crossing=car===north;
        car.turnX=0;car.turnZ=0;
        car.limit=stuck&&!crossing&&i<110?0:1;
        const move=flow.advance(car,.05,.05);
        car.z+=move;
        assert.ok(flow.place(car,crossing?0:car.z,.12,crossing?car.z:0,
          crossing?0:1,crossing?1:0,.21,.11,0,.44,.05));
        if(crossing&&car.z<0&&car.speed<.25)held=true;
        if(crossing&&i<110&&car.z>.35)passed=true;
      }
      assert.ok(Math.abs(north.z)>=.32||Math.abs(east.z)>=.32);
    }
    assert.ok(held&&north.z>1&&east.z>1);
    if(stuck)assert.ok(passed,'a stalled car cannot keep its turn indefinitely');
  }
});
