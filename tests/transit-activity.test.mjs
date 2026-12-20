import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { LevelCrossings, crossingOffset } from '../src/level-crossings.ts';
import { StreetFlow } from '../src/street-flow.ts';
import { advanceBus, movingBuses } from '../src/bus-clearance.ts';
import { railBoard } from '../src/station-board.ts';
import { busCall, sameKerb } from '../src/bus-clock.ts';
import { arrivalPitch } from '../src/airport-arrival-motion.ts';
import { nearAirfield, observeFlight, flightTrackArea } from '../src/flight-motion.ts';
import { unproject } from '../src/geo.mjs';

const gate={center:[0,0],direction:[1,0],padHalf:.7,halfWidth:.55};
const path={points:[[.3,-45],[.3,55]],lengths:new Float32Array([0,100])};

test('a crossing waits for both trains and the rear coach before releasing road traffic',()=>{
  const crossing=new LevelCrossings([gate]);
  const target=new Vector3();
  assert.equal(crossingOffset(gate,path),45);
  assert.equal(crossingOffset(gate,{...path,points:[[2,-45],[2,55]]}),undefined);
  function draw(now,...trains){
    crossing.begin(target,18,1.8);
    for(const [center,sign] of trains)crossing.train(path,center,sign,6,10,now);
    crossing.finish(now,()=>0);
    return crossing.arms.instanceMatrix.array[10*16+13];
  }
  const open=draw(0,[20,1]);
  const halfway=draw(1400,[31,1]);
  assert.ok(open>halfway&&halfway>.32);
  assert.ok(draw(2800,[41,1])<.34);
  draw(7800,[51,1],[56,-1]);
  draw(12500,[39,-1]);
  assert.ok(crossing.blocks(-1.6,.2,1,0,.55,false));
  assert.ok(crossing.blocks(1.6,-.2,-1,0,.55,false));
  assert.ok(crossing.blocks(0,0,1,0,.55,true));
  assert.ok(!crossing.blocks(0,0,1,0,.55,false),'a vehicle inside can exit');
  draw(14500);
  assert.ok(crossing.blocks(-1.6,.2,1,0,.55,false));
  assert.equal(draw(17000),open);
  assert.equal(crossing.blocks(-1.6,.2,1,0,.55,false),false);
  assert.equal(crossing.begin(target,260,1),false);
  assert.equal(crossing.arms.count,0);
});

test('cars and buses stop short of a closed crossing and continue from the same pose',()=>{
  const crossing=new LevelCrossings([gate]);
  crossing.begin(new Vector3(),22,1.7);
  crossing.train(path,45,1,6,10,1000);
  crossing.finish(1000,()=>0);
  const flow=new StreetFlow();
  flow.hold=crossing.blocks;
  flow.begin();
  const driver={speed:1,shift:0,delay:0};
  const put=()=>flow.place(driver,-1.26,0,0,1,0,.23,.1,0,1,.1);
  assert.equal(put(),false);
  const read=t=>({x:-1.75+t,y:0,z:0,dx:1,dz:0,pitch:0});
  const bus={...read(0),time:0,rate:1,lane:0,half:.6};
  for(let i=0;i<12;i++)advanceBus(bus,.1,i+1,read,()=>1,undefined,crossing.blocks);
  assert.ok(bus.x< -1.56);
  const held=bus.x;
  crossing.begin(new Vector3(),22,1.7);
  crossing.finish(8000,()=>0);
  movingBuses.clear();
  assert.ok(put());
  advanceBus(bus,.1,15,read,()=>1,undefined,crossing.blocks);
  assert.ok(bus.x>held&&bus.x<held+.12);
  movingBuses.clear();
});

test('the rail board combines the two calendars and keeps midnight departures ordered',()=>{
  const data=name=>JSON.parse(readFileSync(new URL('../public/data/'+name+'.json',import.meta.url)));
  const timetable=data('mmts-timetable');
  const names=new Map(data('transit').stations.map(s=>[s.id.replace(/^rail-/,''),s.name]));
  const board=now=>railBoard('secunderabad-junction',now,timetable,names);
  const morning=board(Date.UTC(2026,11,21,3));
  assert.equal(morning[0].number,'47211');
  assert.ok(morning.some(c=>c.number==='17205'));
  const late=Date.UTC(2026,11,21,18,29);
  const calls=board(late);
  assert.equal(calls.length,4);
  assert.ok(calls.every((c,i)=>c.at>=late&&(!i||calls[i-1].at<=c.at)&&c.destination));
  assert.equal(new Set(calls.map(c=>c.number+':'+c.at)).size,4);
  assert.deepEqual(railBoard('absent',late,timetable,names),[]);
});

test('bus board respects carriageway, departure day and an overnight trip',()=>{
  const p=[10,20,90,20];
  assert.ok(sameKerb(p,[10,23,51,30]));
  assert.ok(!sameKerb(p,[10,23,-60,23]));
  assert.ok(!sameKerb(p,[10,251,80,251]));
  const midnight=Date.UTC(2026,11,21,18,30);
  assert.deepEqual(busCall(86340,4,midnight),{at:midnight+180000,running:true});
  assert.deepEqual(busCall(60,4,midnight),{at:midnight+300000,running:false});
});

test('airport boards reject overflights, parallel passes and reports heading away',()=>{
  const field=flightTrackArea({runways:[{p:[[0,0],[300,0]],width:5}],taxiways:[],aprons:[]});
  const track={report:{ground:false},course:Math.PI/2,phase:'Final approach',height:340,position:[-300,3]};
  assert.ok(nearAirfield(track,field));
  assert.ok(!nearAirfield({...track,course:-Math.PI/2},field));
  assert.ok(!nearAirfield({...track,position:[-300,96]},field));
  assert.ok(!nearAirfield({...track,phase:'Cruise'},field));
  assert.ok(!nearAirfield({...track,height:1500},field));
  assert.ok(nearAirfield({...track,report:{ground:true},position:[100,1]},field));
});

test('a measured jet turn banks through north without curving the predicted route',()=>{
  const [lon,lat]=unproject(0,0);
  const fix={lon,lat,observedAt:10000,ground:false,heading:6,aircraftType:'A320',speedKnots:225,altitudeMeters:2300};
  const prior={...fix,observedAt:0,heading:350};
  const track=observeFlight(fix,prior,[],500);
  assert.ok(track.bank>0&&track.bank<=.42);
  assert.equal(track.turnRate,0);
  assert.equal(observeFlight({...fix,ground:true},prior,[],500).bank,0);
  assert.ok(arrivalPitch(-2)>0&&arrivalPitch(0)>arrivalPitch(-2));
  assert.equal(arrivalPitch(3),0);
});
