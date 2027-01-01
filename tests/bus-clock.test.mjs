import assert from 'node:assert/strict';
import {test} from 'node:test';
import { BusSpace, movingBuses, advanceBus, reserveDriver } from '../src/bus-clearance.ts';
import {loadBusNetwork} from '../src/bus-routes.ts';
import {busDaySeconds,busProgress,busLivery,busStopTime} from '../src/bus-clock.ts';
import {rgiaDepartureLift} from '../src/rgia-airfield.ts';

const south=await loadBusNetwork(true);
const {busRoutes,busLegs}=await loadBusNetwork();
test('the southern download covers complete routes and reuses the same legs on expansion',()=>{
  assert.deepEqual(busRoutes.filter(route=>route.legs.some(leg=>leg.maxZ>=1600)),south.busRoutes);
  assert.ok(south.busLegs.length<busLegs.length/2);
  assert.ok(south.busLegs.every((leg,i)=>leg===busLegs[i]));
  assert.ok(busRoutes.every(route=>route.legs.every(Boolean)));
});

test('airport services keep the Pushpak livery and regular departures mix in electric buses',()=>{
  for(let route=0;route<5;route++){
    const slots=[0,1,2,3,4];
    const regular=slots.map(i=>busLivery(false,route,i));
    assert.deepEqual(regular.sort(),[0,0,1,1,3]);
    for(const slot of slots)assert.equal(busLivery(true,route,slot),2);
  }
});

test('bus services reuse continuous directed legs and honour each stop',()=>{
  assert.ok(new Set(busRoutes.map(r=>r.number)).size>=1000);
  for(const {points,path,roads,lengths} of busLegs){
    // The overview samples packed coordinates without constructing road
    // geometry. Focusing a bus must keep it on exactly the same path.
    assert.equal(points.length,path.length*2);
    assert.ok(path.every(([x,z],i)=>x===points[i*2]/100&&z===points[i*2+1]/100));
    assert.equal(roads.length,path.length-1);
    assert.ok(roads.every(road=>road.p.length>=2));
    assert.equal(lengths.length,path.length);
    assert.ok(lengths.every((s,i)=>!i||s>lengths[i-1]));
  }
  const ids=new Map(busLegs.map((leg,i)=>[leg,i]));
  const patterns=new Set();
  const trips=new Set();
  for(const {number,direction,legs,stops,departures} of busRoutes){
    const path=number+':'+legs.map(leg=>ids.get(leg)).join(',');
    for(const departure of departures){
      const trip=path+'@'+departure;
      assert.ok(!trips.has(trip),'Duplicate departure '+trip);
      trips.add(trip);
    }
    const key=JSON.stringify([path,direction,stops.map(stop=>stop.minutes)]);
    assert.ok(!patterns.has(key),'Duplicate '+number+' timed stop pattern');
    patterns.add(key);
    assert.equal(stops.length,legs.length+1);
    assert.ok(departures.length&&departures.every((d,i)=>d>=0&&d<1440&&(!i||d>departures[i-1])));
    assert.equal(stops[0].minutes,0);
    for(let i=1;i<stops.length;i++){
      const prev=stops[i-1],stop=stops[i];
      if(i>1)assert.deepEqual(legs[i-2].path.at(-1),legs[i-1].path[0]);
      const t=prev.minutes*60,dt=stop.minutes*60-t;
      assert.ok(dt>0);
      assert.deepEqual(busProgress(stops,t),{index:i-1,fraction:0,boarding:true});
      if(i>1)assert.ok(busProgress(stops,t+Math.min(5,dt/5)).boarding);
      const mid=busProgress(stops,t+dt/2);
      assert.ok(!mid.boarding&&mid.fraction>0&&mid.fraction<1);
    }
    const end=stops.at(-1).minutes*60;
    assert.equal(busProgress(stops,end+5).index,stops.length-1);
    assert.equal(busProgress(stops,end+21),undefined);
  }
});

test('16A links Secunderabad and ECIL via Sainikpuri in both directions',()=>{
  for(const [from,to] of [['Secunderabad','ECIL X Road'],['ECIL X Road','Secunderabad']]){
    const route=busRoutes.find(r=>r.number==='16A'&&r.stops[0].name===from&&r.stops.at(-1).name===to);
    assert.ok(route?.stops.some(stop=>stop.name==='Sainikpuri'));
    assert.ok(route.stops.some(stop=>stop.name==='Malkajgiri'));
  }
});

test('bus day changes at IST midnight',()=>{
  const midnight=Date.parse('2026-12-21T00:00:00+05:30');
  assert.equal(busDaySeconds(midnight-1000),86399);
  assert.equal(busDaySeconds(midnight),0);
});

test('Pushpak liners serve RGIA both ways and exclude ordinary airport and depot services',()=>{
  for(const code of ['AA','AC','AJ','AK','AL','AM']){
    const liners=busRoutes.filter(r=>r.number===code&&r.pushpak);
    for(const end of [0,-1])assert.ok(liners.some(r=>r.stops.at(end).name==='RGIA Aero Plaza'),code);
  }
  assert.ok(busRoutes.some(r=>r.number==='AK'&&!r.name.includes('RGIA')&&!r.pushpak));
  assert.ok(busRoutes.some(r=>r.number==='300/251'&&r.name.includes('RGIA Airport Road')&&!r.pushpak));
  for(const route of busRoutes){
    const loops=route.legs.some(leg=>leg.path.some(([x,z])=>x>-412&&x<-342&&z>1840&&z<1870));
    assert.equal(loops,route.pushpak,route.number+' passenger pickup access');
    if(['AA','AM'].includes(route.number))assert.ok(route.pushpak,route.name);
  }
});

test('Pushpak serves the upper kerb in both directions with a separate Aero Plaza layover',()=>{
  for(const route of busRoutes.filter(r=>r.pushpak)){
    const {stops,legs,parkAfterArrival:inbound}=route;
    const i=inbound?stops.length-2:1;
    assert.equal(stops[i].name,inbound?'RGIA Departures (drop-off)':'RGIA Departures (pickup)');
    assert.equal(route.name.endsWith('RGIA Departures (drop-off)'),inbound);
    const t=stops[i].minutes*60;
    assert.equal(busProgress(stops,t+5).boarding,true);
    assert.equal(busProgress(stops,t+10).boarding,false);
    if(!inbound)assert.equal(busProgress(stops,4).boarding,true);
    const up=legs[i-1],down=legs[i];
    const berth=up.path.at(-1);
    assert.equal(rgiaDepartureLift(berth[0],up.roads.at(-1)),.9);
    assert.equal(rgiaDepartureLift(berth[0],down.roads[0]),.9);
    assert.ok(up.path.some(([x],j)=>x>-352&&up.roads[j]?.profile==='rgia-departures'));
    assert.ok(down.path.some(([x],j)=>x<-410&&down.roads[j-1]?.profile==='rgia-departures'));
    assert.deepEqual(inbound?down.path.at(-1):up.path[0],inbound?[-366.15,1858.33]:[-362.77,1858.33]);
  }
});

test('both buses stay on the road while a faster follower catches a stopping leader',()=>{
  const free=(_x,_z,_y,r)=>r;
  const pose=x=>({x,y:0,z:0,dx:1,dz:0,pitch:0});
  const leader={...pose(5),time:0,lane:0,rate:1,half:.56};
  const follower={...pose(0),time:0,lane:0,rate:1,half:.6};
  const queue=[leader,follower];
  let braked=false;
  for(let frame=1;frame<=600;frame++){
    movingBuses.clear();
    // Changing pin priority must not let the follower replace its leader.
    queue.reverse();
    for(const d of queue)reserveDriver(d);
    for(const d of queue){
      const before=d.x;
      assert.ok(advanceBus(d,.05,frame*.05,t=>pose(d===leader?5+.65*(Math.min(t,6)+Math.max(0,t-16)):t*1.45),free));
      assert.ok(d.x>=before&&d.x-before<.1);
    }
    assert.ok(leader.x-follower.x>=1.33);
    if(follower.rate<.3)braked=true;
  }
  assert.ok(braked&&follower.x>12&&leader.x>17);
  movingBuses.clear();
});

test('the Secunderabad drive aisle clears both parked ranks and every platform',()=>{
  const c=Math.cos(1.8281),s=Math.sin(1.8281);
  const local=([x,z])=>[c*(x-403.087)-s*(z+311.442),s*(x-403.087)+c*(z+311.442)];
  const parked=new BusSpace();
  for(const u of [17.02,18.01])for(let i=0;i<5;i++)parked.add(u,0,-12.19+i*1.24,0,1,.59,.16);
  let samples=0;
  for(const leg of busLegs){
    if(leg.maxX<367||leg.minX>438||leg.maxZ< -354||leg.minZ> -297)continue;
    for(let i=1;i<leg.path.length;i++){
      const [x,z]=local(leg.path[i-1]),[a,b]=local(leg.path[i]);
      const d=Math.hypot(a-x,b-z),dx=(a-x)/d,dz=(b-z)/d;
      for(let t=0;t<=d;t+=.05){
        const u=x+dx*t,v=z+dz*t;
        assert.ok(!(u>-1.5&&u<10.48&&v>-27&&v<12));
        assert.ok(!parked.blocked(u,0,v,dx,dz,.6,.15));
        if(u>15&&u<20&&v<-5&&v>-14)samples++;
      }
    }
  }
  assert.ok(samples>100);
  assert.ok(busRoutes.some(r=>r.number==='16A/250X'&&r.name==='Cherlapally Railway Station → Secunderabad'));
  assert.ok(busRoutes.some(r=>r.number==='92A/49M'&&r.name==='Aramghar X Roads → Secunderabad'));
});

test('bus stop times round and wrap at midnight',()=>{
  assert.equal(busStopTime(1439.6),'00:00');
  assert.equal(busStopTime(1447),'00:07');
});

test('Neredmet services use both sides of the through-road under the railway',()=>{
  const directions=new Set();
  for(const leg of busLegs){
    if(leg.minZ> -801.5||leg.maxZ< -799||leg.minX>772||leg.maxX<771.5)continue;
    const i=leg.path.findIndex(([x,z])=>Math.abs(x-771.76)<.4&&Math.abs(z+800.52)<.2);
    if(i<0)continue;
    const direction=Math.sign(leg.path[i+1][1]-leg.path[i-1][1]);
    assert.equal(leg.roads[i].k,'secondary');
    assert.ok(Math.abs(leg.path[i][0]-771.76-.15*direction)<.03);
    directions.add(direction);
  }
  assert.deepEqual(directions,new Set([-1,1]));
});

test('8A uses the lake side of Tank Bund northbound and the inland side southbound',()=>{
  const sides=new Set();
  for(const {number,legs} of busRoutes){
    if(number!=='8A')continue;
    for(const {path} of legs)for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i];
      if(x<140||x>185||(z< -120)===(v< -120))continue;
      const crossing=x+(u-x)*(-120-z)/(v-z);
      sides.add(v<z?'north':'south');
      assert.ok(Math.abs(crossing-(v<z?157.5:158.76))<.32,String(crossing));
    }
  }
  assert.equal(sides.size,2);
});

test('a bus leaving a recessed stop can rejoin its lane before the next corner',()=>{
  const driver={x:0,y:0,z:-.26,dx:1,dz:0,pitch:0,time:0,rate:1,half:.6,lane:.26};
  const pose=x=>({x,y:0,z:0,dx:1,dz:0,pitch:0,pull:.26});
  const clearance=(x,z,y,r)=>x>.45&&z<-.06?0:r;
  for(let i=1;i<80;i++){
    movingBuses.clear();
    reserveDriver(driver);
    const z=driver.z;
    advanceBus(driver,.05,i*.05,pose,clearance);
    assert.ok(Math.abs(z-driver.z)<=.0111);
    assert.ok(driver.x===0||driver.z>=-.06);
  }
  assert.ok(driver.x>2);
  movingBuses.clear();
});

test('street occupancy keeps colliding buckets separate and drops old slots on reuse',()=>{
  const space=new BusSpace();
  const at=(x,z)=>space.first(x,0,z,1,0,.35,.12);
  const a=space.add(0,0,0,1,0,.34,.15);
  const b=space.add(0,0,8192,1,0,.32,.12);
  assert.equal(at(-.1,-.1),a);
  assert.equal(at(0,8192),b);
  a.active=false;
  assert.equal(at(0,0),undefined);
  space.clear();
  space.add(-2.02,0,-2.01,.6,.8,.6,.12);
  assert.equal(at(-1.99,-1.98),a);
  assert.equal(at(0,0),undefined);
  assert.equal(at(0,8192),undefined);
});
