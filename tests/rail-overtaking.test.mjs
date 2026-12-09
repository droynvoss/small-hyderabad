import test from 'node:test';
import assert from 'node:assert/strict';
import { RailTraffic, railServicePriority } from '../src/rail-traffic.mjs';

test('rail priority follows the service class across shared stock types',()=>{
  const samples=[
    {name:'Yesvantpur–Kacheguda Vande Bharat Express',consist:'vande-bharat'},
    {name:'Bangalore Rajdhani Express',kind:'Rajdhani',consist:'lhb'},
    {name:'Hyderabad Shatabdi Express',consist:'lhb'},
    {name:'Falaknuma Express',kind:'SuperFast',consist:'lhb'},
    {name:'Konark Express',kind:'Express',consist:'lhb'},
    {name:'Kazipet MEMU',consist:'memu'},undefined,
  ];
  assert.deepEqual(samples.map(railServicePriority),[6,5,4,3,2,1,0]);
});

function path(z){
  return {points:[[0,z],[30,z],[57,z],[67,0],[105,0]],lengths:Float32Array.of(0,30,57,67,105),length:105};
}
function fixture({opposing=false,track=2,bank=1,priority=6}={}){
  const slowPath=path(.64),fastPath=path(0);
  const moves=[
    {key:'local',path:slowPath,desired:30,direction:1,halfLength:2,width:.29,stops:[[0,0,30]],
      priority:0,forecast:time=>30+Math.max(0,time-2600)*.0016},
    {key:'fast',path:fastPath,desired:12,direction:1,halfLength:2,width:.29,
      priority,forecast:time=>Math.min(104,12+(time-1000)*.004)},
  ];
  if(opposing)moves.push({key:'opposing',path:fastPath,desired:102,direction:-1,halfLength:2,width:.29,
    forecast:time=>Math.max(0,102-(time-1000)*.0035)});
  const dispatch=new RailTraffic();
  dispatch.update(moves,1000);
  const book={direction:1,travel:1,station:'station',through:true,halfLength:2,at:30,clear:69,leave:81,sections:[[57,79]]};
  dispatch.platforms.bookings.set('local',{...book,path:slowPath,bank:1,track:1});
  dispatch.platforms.bookings.set('fast',{...book,path:fastPath,bank,track});
  return {dispatch,moves};
}

test('a following express passes a waiting local over a separate turnout and releases it after clearing',()=>{
  const {dispatch,moves}=fixture();
  for(let time=2000;time<=22_000;time+=1000){
    dispatch.update(moves.map(move=>({...move,desired:move.forecast(time)})),time);
    if(time===4000){
      assert.equal(dispatch.passing.get('local')?.train,'fast');
      assert.equal(dispatch.positions.get('local').distance,30);
    }
    for(const move of moves)assert.equal(dispatch.blocked(move.key,dispatch.positions.get(move.key)),false);
  }
  assert.ok(dispatch.positions.get('fast').distance>81);
  assert.ok(dispatch.positions.get('local').distance>30);
});

test('passing is rejected for an occupied opposing route, the same track, wrong bank or equal priority',()=>{
  for(const data of [{opposing:true},{track:1},{bank:-1},{priority:0}]){
    const {dispatch,moves}=fixture(data);
    dispatch.planPlatformPasses(moves,3000);
    assert.equal(dispatch.passing.size,0,JSON.stringify(data));
  }
});

