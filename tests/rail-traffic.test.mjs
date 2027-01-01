import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { activeExpressRun, expressRuns, lallagudaChord } from '../src/express-time.ts';
import { getActiveMetro, metroKey, scheduledDistance } from '../src/metro-time.ts';
import { continuousRailways } from '../src/rail-centrelines.mjs';
import { alignTrainTrack, indexRailTracks, measuredRail, reserve, RailTraffic } from '../src/rail-traffic.mjs';

const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
const {rail}=read('../public/data/region.json');
const {routes}=read('../public/data/transit.json');
const timetable=read('../public/data/mmts-timetable.json');

test('Secunderabad MMTS stays on the surveyed rail through both ends of the platforms',()=>{
  const route=routes.find(({id})=>id==='mmts-ramachandrapuram');
  const track=rail.find(({p})=>p.some(([x,z])=>x===367.22&&z===-306.97));
  assert.ok(route&&track);
  const [,a,b]=track.p,dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const path=line(route.p),index=indexRailTracks(rail);
  for(const direction of [1,-1]){
    const result=alignTrainTrack(path,index,direction,route.id);
    const points=result.points.filter(([x,z])=>x>=379&&x<=427&&z>=-327&&z<-304);
    assert.ok(points.length>30);
    for(const [x,z] of points){
      const gap=Math.abs((x-a[0])*dz-(z-a[1])*dx)/length;
      assert.ok(gap<.022,'Train leaves platform rail at '+x+','+z+' (offset '+gap+')');
    }
    assert.equal(result.length,path.length);
    assert.ok(Math.abs(result.lengths.at(-1)-path.length)<.002);
  }
});

function line(points){
  const distances=[0];
  for(let i=1;i<points.length;i++){
    distances.push(distances.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  }
  return {points,lengths:Float32Array.from(distances),length:distances.at(-1)};
}

test('coaches and reserved track span the same distance through a compressed berth',()=>{
  const path={points:[[0,0],[10,0],[20,0]],lengths:new Float32Array([-5,5,25]),length:25};
  const rail=measuredRail(path);
  assert.equal(rail.at(5),10);
  assert.equal(rail.at(15),15);
  assert.equal(rail.length,20);
  const move={path,width:.36,halfLength:4};
  assert.deepEqual(reserve(move,5,5).points,[[6,0],[10,0],[14,0]]);
  assert.deepEqual(reserve(move,15,5).points,[[6,0],[10,0],[19,0]]);
});

test('12026 takes the Necklace Road branch without jumping to the through line',()=>{
  const {path,direction,service}=expressRuns.find(({service})=>service.number==='12026');
  const tracks=indexRailTracks(continuousRailways([...rail,lallagudaChord]));
  const route=alignTrainTrack(line(path),tracks,direction,service.corridor);
  const {points,lengths}=measuredRail(route);
  let checked=0;
  for(let i=1;i<points.length-1;i++){
    const [x,z]=points[i];
    if(Math.abs(x+17)>10||Math.abs(z+354)>10)continue;
    const rate=(lengths[i]-lengths[i-1])/(route.lengths[i]-route.lengths[i-1]);
    assert.ok(rate>.9&&rate<1.1,'Unexpected change in speed at '+points[i]);
    const [a,b]=points[i-1],[c,d]=points[i+1];
    const dot=(x-a)*(c-x)+(z-b)*(d-z);
    assert.ok(dot>Math.cos(Math.PI/18)*Math.hypot(x-a,z-b)*Math.hypot(c-x,d-z));
    checked++;
  }
  assert.ok(checked>10);
});

test('opposing trains use the actual parallel rails without changing scheduled distances',()=>{
  const source=line([[0,0],[30,0],[90,0]]);
  const tracks=indexRailTracks([{p:[[0,-.44],[90,-.44]]},{p:source.points}]);
  const west=alignTrainTrack(source,tracks,-1),east=alignTrainTrack(source,tracks,1);
  assert.equal(west.length,source.length);
  assert.equal(east.length,source.length);
  assert.equal(west.points[10][1],0);
  assert.ok(Math.abs(east.points[10][1]+.44)<.005);
  const reversed=alignTrainTrack(line([...source.points].reverse()),tracks,-1);
  assert.ok(Math.abs(reversed.points[10][1]+.44)<.005);
  const dispatch=new RailTraffic();
  const moves=[{key:'east',path:east,desired:45,direction:1,halfLength:8,width:.36},
    {key:'west',path:west,desired:45,direction:-1,halfLength:8,width:.40}];
  const positions=dispatch.update(moves,1000);
  assert.equal(positions.get('east').distance,45);
  assert.equal(positions.get('west').distance,45);
});

test('closely mapped parallel rails give two train bodies clearance',()=>{
  const center=line([[0,0],[90,0]]);
  const tracks=indexRailTracks([{p:center.points},{p:[[0,-.21],[90,-.21]]}]);
  const paths=[alignTrainTrack(center,tracks,1),alignTrainTrack(center,tracks,-1)];
  assert.ok(paths[1].points[15][1]-paths[0].points[15][1]>.425);
  const singleTrack=indexRailTracks([{p:center.points}]);
  assert.deepEqual(alignTrainTrack(center,singleTrack,1),alignTrainTrack(center,singleTrack,-1));
});

test('the mapped HITEC City main line gives opposite services room to pass',()=>{
  const {through}=read('../src/express-rail-corridors.json');
  const source=line(through.p),tracks=indexRailTracks(rail);
  const paths=[alignTrainTrack(source,tracks,1),alignTrainTrack(source,tracks,-1)];
  const station=paths[0].lengths.findIndex(value=>value>=through.at['hitec-city']);
  assert.ok(Math.hypot(paths[0].points[station][0]-paths[1].points[station][0],
    paths[0].points[station][1]-paths[1].points[station][1])>.38);
  assert.equal(paths[0].length,paths[1].length);
});

test('the Devagiri Express pair passes on the Bolarum–Medchal double track',()=>{
  const tracks=indexRailTracks(continuousRailways(rail));
  const start=Date.parse('2026-12-08T13:51:30+05:30');
  const trains=['17057','17058'].map(key=>{
    const run=expressRuns.find(({service})=>service.number===key);
    const trip=activeExpressRun(run,start);
    const path=alignTrainTrack(line(run.path),tracks,run.direction);
    return {key,trip,path,direction:run.direction,halfLength:23.085,width:.36};
  });
  const traffic=new RailTraffic();
  let passed=false;
  for(let now=start;now<=start+110_000;now+=1000){
    const moves=trains.map(({trip,...train})=>({...train,desired:scheduledDistance(trip,now)}));
    const positions=traffic.update(moves,now);
    for(const {key,desired} of moves){
      const position=positions.get(key);
      assert.ok(position,`Train ${key} disappeared at ${new Date(now).toISOString()}`);
      assert.equal(position.distance,desired,`Train ${key} was held at ${new Date(now).toISOString()}`);
    }
    passed||=moves[0].desired>moves[1].desired;
  }
  assert.ok(passed);
});

test('a pair of through rails stays separate alongside sidings and turnouts',()=>{
  const source=line([[0,0],[32.2,0],[32.39,0],[64,0],[100,0]]);
  const tracks=indexRailTracks([{p:source.points},{p:[[0,-.46],[100,-.46]]},
    {p:[[28,.55],[65,.55]]},{p:[[31,-.98],[60,-.98]]},{p:[[33,1.03],[58,1.03]]}]);
  for(const direction of [1,-1]){
    const aligned=alignTrainTrack(source,tracks,direction);
    assert.equal(aligned.length,source.length);
    for(let i=1;i<aligned.points.length;i++){
      const [x,z]=aligned.points[i];
      assert.ok(Math.abs(z-(direction===1?-.46:0))<.01);
      assert.ok(Math.abs(z-aligned.points[i-1][1])<=(x-aligned.points[i-1][0])*.14+.001);
    }
  }
});

test('Fatehnagar keeps the Falaknuma MMTS and Vijayapura express on separate running rails',()=>{
  const index=indexRailTracks(continuousRailways([...rail,lallagudaChord]));
  const route=routes.find(({id})=>id==='mmts-ramachandrapuram');
  const express=expressRuns.find(({service})=>service.number==='17030');
  const east=alignTrainTrack(line(route.p),index,-1,route.id);
  const west=alignTrainTrack(line(express.path),index,express.direction);
  const atX=({points,lengths},x)=>{
    const i=points.findIndex(([u,z],i)=>i&&z> -655&&z< -590&&(u-x)*(points[i-1][0]-x)<=0);
    assert.ok(i>0,`Missing track near ${x}`);
    const fraction=(x-points[i-1][0])/(points[i][0]-points[i-1][0]);
    return {at:lengths[i-1]+fraction*(lengths[i]-lengths[i-1]),
      z:points[i-1][1]+fraction*(points[i][1]-points[i-1][1])};
  };
  for(const x of [-400,-365,-310,-256,-235,-205]){
    const moves=[{key:'east',path:east,desired:atX(east,x).at,direction:-1,halfLength:10,width:.40},
      {key:'west',path:west,desired:atX(west,x).at,direction:express.direction,halfLength:24,width:.30}];
    const positions=new RailTraffic().update(moves,0);
    for(const {key,desired} of moves)assert.equal(positions.get(key)?.distance,desired,`${key} train is obstructed near ${x}`);
  }
  const local=routes.find(({id})=>id==='mmts-nampally');
  const intercity=expressRuns.find(({service})=>service.number==='12795');
  const localTrack=alignTrainTrack(line(local.p),index,-1,local.id);
  const intercityTrack=alignTrainTrack(line(intercity.path),index,intercity.direction);
  for(const x of [-560,-450,-425,-415,-400,-390,-350])
    assert.ok(Math.abs(atX(localTrack,x).z-atX(intercityTrack,x).z)<.05,`Westbound services swap rails near ${x}`);
});

test('a follower matches the pace of a slower train on the same eastern running rail',()=>{
  const dispatch=new RailTraffic();
  const path=line([[670,-305],[970,-305]]);
  const leader={key:'lead',path,direction:1,halfLength:5,width:.32,forecast:time=>75+time*.001};
  const follower={key:'follow',path,direction:1,halfLength:5,width:.32,forecast:time=>52+time*.004};
  for(let now=0;now<=35_000;now+=1000){
    const moves=[leader,follower].map(move=>({...move,desired:move.forecast(now)}));
    const positions=dispatch.update(moves,now);
    const ahead=positions.get(leader.key),behind=positions.get(follower.key);
    assert.equal(ahead.distance,leader.forecast(now));
    assert.ok(ahead.distance-behind.distance>=13);
    if(now>=2000)assert.ok(behind.speed>=.001&&behind.speed<.002,`Unsteady following speed at ${now}`);
  }
});

test('through services at Necklace Road follow the same westbound rail at the branch',()=>{
  const {paths}=timetable;
  const index=indexRailTracks(continuousRailways([...rail,lallagudaChord]));
  const local=paths.find(({id})=>id==='mmts-through-medchal');
  const express=expressRuns.find(({service})=>service.number==='17208');
  const route=alignTrainTrack(line(local.p),index,1,local.id);
  const through=alignTrainTrack(line(express.path),index,express.direction,express.service.corridor);
  const northingAt=({points},x)=>{
    const i=points.findIndex(([u,z],i)=>i&&u!==points[i-1][0]&&Math.abs(z+354)<24&&(u-x)*(points[i-1][0]-x)<=0);
    assert.ok(i>0,`Missing running rail near ${x}`);
    const [a,b]=points[i-1],[c,d]=points[i];
    return b+(d-b)*(x-a)/(c-a);
  };
  for(let x=-36;x<=44;x+=2)
    assert.ok(Math.abs(northingAt(route,x)-northingAt(through,x))<.08,`Through services swap rails near ${x}`);
});

test('junction signals protect crossings until the train clears',()=>{
  for(const [dx,dz] of [[0,0],[-548,-44],[-720,-310]]){
    const dispatch=new RailTraffic();
    const offset=points=>line(points.map(([x,z])=>[x+dx,z+dz]));
    const main=offset([[470,-314],[500,-314],[530,-314],[552,-316],[595,-316]]);
    const branch=offset([[470,-337],[496,-337],[513,-314],[530,-314],[557,-298],[595,-298]]);
    const east={key:'east',path:main,direction:1,halfLength:5,width:.32,forecast:time=>Math.min(110,20+time*.001)};
    const west={key:'west',path:branch,direction:-1,halfLength:5,width:.32,forecast:time=>Math.max(18,105-time*.0014)};
    let signal=false;
    for(let now=0;now<=125_000;now+=1000){
      const moves=[east,west].map(move=>({...move,desired:move.forecast(now)}));
      const positions=dispatch.update(moves,now);
      assert.equal(positions.size,2);
      for(const [key,position] of positions)assert.equal(dispatch.blocked(key,position),false);
      signal||=[...dispatch.approaches.values()].some(plan=>plan.signal!==undefined);
    }
    assert.ok(signal);
    assert.equal(dispatch.positions.get(east.key).distance,110);
    assert.equal(dispatch.positions.get(west.key).distance,18);
  }
});

test('an existing junction signal survives a missing approach forecast',()=>{
  const dispatch=new RailTraffic();
  const path=line([[0,0],[100,0]]);
  const branch=line([[0,1],[100,1]]);
  const waiter={key:'waiter',path,direction:1,halfLength:4,width:.32,desired:24,forecast:()=>45};
  const owner={key:'owner',path:branch,direction:1,halfLength:4,width:.32,desired:58};
  dispatch.update([waiter,owner],0);
  dispatch.approaches.set(waiter.key,{signal:25,signalBlocker:owner.key,signalClear:64});
  dispatch.update([{...waiter,desired:45},{...owner,desired:80}],2000);
  assert.equal(dispatch.positions.get(waiter.key).distance,25);
  dispatch.update([{...waiter,desired:45},{...owner,desired:80}],4000);
  assert.ok(dispatch.positions.get(waiter.key).distance>25);
});

test('Charlapalli’s west approach keeps MMTS and express trains on separate running lines',()=>{
  const {paths}=timetable;
  const index=indexRailTracks(continuousRailways([...rail,lallagudaChord]));
  const route=paths.find(({id})=>id==='mmts-through-ghatkesar');
  const express=expressRuns.find(({service})=>service.number==='12806');
  const west=alignTrainTrack(line(route.p),index,1,route.id);
  const east=alignTrainTrack(line(express.path),index,express.direction);
  const atX=({points,lengths},x)=>{
    const i=points.findIndex(([u,z],i)=>i&&z> -525&&z< -440&&(u-x)*(points[i-1][0]-x)<=0);
    assert.ok(i>0,`Missing track near ${x}`);
    const t=(x-points[i-1][0])/(points[i][0]-points[i-1][0]);
    return lengths[i-1]+t*(lengths[i]-lengths[i-1]);
  };
  for(const x of [1242,1260,1280,1300,1330,1350]){
    const moves=[{key:'west',path:west,desired:atX(west,x),direction:1,halfLength:10,width:.40},
      {key:'east',path:east,desired:atX(east,x),direction:express.direction,halfLength:24,width:.30}];
    const phases=new RailTraffic().update(moves,0);
    for(const {key,desired} of moves)assert.equal(phases.get(key)?.distance,desired,`${key} train is obstructed near ${x}`);
  }
});

test('opposing express trains keep moving on the western and eastern main lines',()=>{
  const tracks=indexRailTracks(continuousRailways(rail));
  for(const [first,second,localTime] of [
    ['17009','17647','09:22:00'],
    ['12025','18519','13:37:32'],
    ['12724','17233','15:49:12'],
    ['18045','17016','17:08:40'],
  ]){
    const at=Date.parse('2026-12-07T'+localTime+'+05:30');
    const trains=[first,second].map(key=>{
      const run=expressRuns.find(({service})=>service.number===key);
      const path=alignTrainTrack(line(run.path),tracks,run.direction);
      return {key,path,trip:activeExpressRun(run,at),direction:run.direction,
        halfLength:(run.service.coaches+1)*.995+.2,width:.36};
    });
    const traffic=new RailTraffic();
    for(let now=at-120_000;now<=at+120_000;now+=1000){
      const moves=trains.map(({trip,...train})=>({...train,desired:scheduledDistance(trip,now)}));
      const positions=traffic.update(moves,now);
      for(const {key,desired} of moves)assert.equal(positions.get(key)?.distance,desired,key+' was held');
    }
  }
});

test('MMTS trains pass on the separate rails at Budvel and north of Gowdavalli',()=>{
  const tracks=indexRailTracks(continuousRailways(rail));
  for(const [routeId,time,numbers] of [
    ['mmts-umdanagar','17:54:12',['47164','47210']],
    ['mmts-through-south-medchal','13:43:40',['47156','47241']],
  ]){
    const middle=Date.parse('2026-12-07T'+time+'+05:30');
    const active=getActiveMetro(timetable,middle,true);
    const route=[...routes,...timetable.paths].find(({id})=>id===routeId);
    const source=line(route.p);
    const trains=[1,-1].map(direction=>{
      const trip=active.get(metroKey(routeId,direction)).find(({trip})=>numbers.includes(trip.id));
      const path=alignTrainTrack(source,tracks,direction,routeId);
      return {key:trip.trip.id,trip,path,direction,halfLength:9.9704,width:.40};
    });
    const traffic=new RailTraffic();
    for(let now=middle-60_000;now<=middle+60_000;now+=1000){
      const moves=trains.map(({trip,...train})=>({...train,desired:scheduledDistance(trip,now)}));
      const positions=traffic.update(moves,now);
      for(const {key,desired} of moves)assert.equal(positions.get(key)?.distance,desired,key+' was held');
    }
  }
});

test('an MMTS train follows an express on a shared track without overtaking it',()=>{
  const path=line([[0,0],[55,0],[110,0]]),sameTrack=line([[0,0],[32,0],[65,0],[110,0]]);
  const dispatch=new RailTraffic();
  const express={key:'express',path,desired:40,direction:1,halfLength:8,width:.36};
  const mmts={key:'mmts',path:sameTrack,desired:21,direction:1,halfLength:7,width:.4};
  dispatch.update([express,mmts],1000);
  mmts.desired=50;
  let previous=21;
  for(let now=1100;now<=3000;now+=100){
    express.desired+=.29;
    const positions=dispatch.update([express,mmts],now);
    const following=positions.get('mmts').distance;
    assert.ok(positions.get('express').distance-following>15.39);
    assert.ok(following>=previous);
    previous=following;
  }
  const clear=dispatch.update([mmts],3800);
  assert.ok(clear.get('mmts').distance>previous);
});

test('a crossing route waits for the entire train to clear the junction',()=>{
  const dispatch=new RailTraffic();
  const first={key:'main',path:line([[0,0],[100,0]]),desired:50,direction:1,halfLength:8,width:.36};
  const branch={key:'branch',path:line([[50,-50],[50,50]]),desired:39,direction:1,halfLength:6,width:.4};
  dispatch.update([first,branch],1000);
  branch.desired=65;
  for(let now=1100;now<=5000;now+=100){
    const positions=dispatch.update([first,branch],now);
    assert.ok(positions.get('branch').distance<43.61);
  }
  first.desired=70;
  for(let now=5100;now<=10000;now+=100)dispatch.update([first,branch],now);
  assert.ok(dispatch.positions.get('branch').distance>50);
});

test('opposing trains keep rolling while taking turns through a shared turnout',()=>{
  const tracks=[line([[0,-.65],[72,-.65],[96,0],[128,0],[148,-.65],[225,-.65]]),
    line([[0,.65],[72,.65],[96,0],[128,0],[148,.65],[225,.65]])];
  const trains=tracks.map((path,i)=>{
    const direction=i===0?1:-1;
    const start=i===0?25:path.length-22;
    const forecast=ms=>Math.max(0,Math.min(path.length,start+direction*ms*.00155));
    return {key:String(i),path,direction,halfLength:6,width:.36,forecast};
  });
  const dispatch=new RailTraffic();
  let prior,passed=false;
  for(let now=0;now<=109_000;now+=1000){
    const moves=trains.map(train=>({...train,desired:train.forecast(now)}));
    const positions=dispatch.update(moves,now);
    const distances=moves.map(({key})=>positions.get(key)?.distance);
    assert.ok(distances.every(Number.isFinite),'both trains stay visible');
    if(prior)for(const [i,{direction,desired}] of moves.entries()){
      if((desired-prior[i])*direction>.01)assert.ok((distances[i]-prior[i])*direction>.002);
    }
    // At most one complete formation may occupy the shared centreline.
    assert.ok(distances.filter(at=>at>89&&at<135).length<=1);
    passed||=distances[0]>148&&distances[1]<72;
    prior=distances;
  }
  assert.ok(passed);
});

test('longitudinal braking clearance does not block trains on adjacent platform tracks',()=>{
  const east={key:'east',path:line([[0,0],[100,0]]),direction:1,halfLength:8,width:.30,
    forecast:at=>25+at*.001};
  const west={key:'west',path:line([[0,.326],[100,.326]]),direction:-1,halfLength:8,width:.33,
    forecast:at=>75-at*.001};
  const dispatch=new RailTraffic();
  for(let at=0;at<=50_000;at+=1000){
    const moves=[east,west].map(train=>({...train,desired:train.forecast(at)}));
    const positions=dispatch.update(moves,at);
    for(const {key,desired} of moves)assert.equal(positions.get(key)?.distance,desired);
  }
});

test('an approaching train cannot slow the opposing train that already owns the turnout',()=>{
  const east={key:'east',path:line([[0,-.65],[40,-.65],[50,0],[64,0],[75,-.65],[150,-.65]]),
    direction:1,halfLength:4,width:.30,forecast:at=>31+at*.0011};
  const west={key:'west',path:line([[0,.65],[40,.65],[50,0],[64,0],[75,.65],[150,.65]]),
    direction:-1,halfLength:4,width:.30,forecast:at=>100-at*.0022};
  const dispatch=new RailTraffic();
  dispatch.update([],0);
  for(const [train,sections] of [[east,[[24,70]]],[west,[[40,75]]]]){
    const {key,path,direction}=train;
    dispatch.platforms.bookings.set(key,{path,direction,travel:direction,station:'junction',
      track:key,sections,clear:direction===1?95:30,leave:direction===1?110:20});
  }
  let priorWest=101;
  for(let at=0;at<=42_000;at+=1000){
    const moves=[east,west].map(train=>({...train,desired:train.forecast(at)}));
    const positions=dispatch.update(moves,at);
    assert.equal(positions.get(east.key).distance,moves[0].desired);
    const westDistance=positions.get(west.key).distance;
    assert.ok(westDistance<priorWest);
    priorWest=westDistance;
  }
});

test('a long wait for an opposing movement extends the scheduled platform stop',()=>{
  const path=line([[0,0],[280,0]]);
  const dispatch=new RailTraffic();
  const east={key:'east',path,direction:1,halfLength:4,width:.32,
    forecast:at=>Math.min(220,100+at*.0003)};
  const westPath=line([[0,.65],[80,.65],[96,0],[116,0],[128,.65],[280,.65]]);
  // Hold the westbound departure just outside the shared section.
  const berth=131;
  const west={key:'west',path:westPath,direction:-1,halfLength:4,width:.32,
    stops:[[0,10,berth]],forecast:at=>Math.max(0,berth-Math.max(0,at-5000)*.001)};
  let held=false;
  for(let now=0;now<=20_000;now+=1000){
    const moves=[east,west].map(train=>({...train,desired:train.forecast(now)}));
    const positions=dispatch.update(moves,now);
    assert.equal(positions.size,2);
    for(const [key,position] of positions)assert.ok(!dispatch.blocked(key,position));
    if(now>5000&&dispatch.approaches.get(west.key)?.berth===berth){
      assert.equal(positions.get(west.key).distance,berth);
      held=true;
    }
  }
  assert.ok(held);
  for(let now=21_000;now<=80_000;now+=1000){
    dispatch.update([{...west,desired:west.forecast(now)}],now);
    assert.ok(!dispatch.awaiting.has(west.key));
  }
  assert.ok(dispatch.positions.get(west.key).distance<berth-30);
});

test('a train rolling on a short approach keeps progressing at browser frame intervals',()=>{
  const dispatch=new RailTraffic();
  const path=line([[0,0],[100,0]]);
  const train={key:'rolling',path,direction:1,halfLength:4,width:.32,desired:10};
  dispatch.update([train],0);
  dispatch.approachCheckAt=Infinity;
  dispatch.approaches.set(train.key,{speed:.0001});
  train.desired=40;
  for(let now=16;now<=60_000;now+=16){
    dispatch.update([train],now);
    assert.ok(!dispatch.holds.has(train.key));
    assert.ok(!dispatch.awaiting.has(train.key));
  }
  const progress=dispatch.positions.get(train.key).distance-train.desired;
  assert.ok(progress>-25&&progress<0);
});

test('platform routing checks a through train without a platform booking',()=>{
  const dispatch=new RailTraffic();
  const adjacent=line([[0,1],[120,1]]);
  const path=line([[0,0],[120,0]]);
  const west={key:'west',path,direction:-1,halfLength:5,width:.30,desired:86,
    forecast:at=>Math.max(0,86-at*.0015)};
  const east={key:'east',path,direction:1,halfLength:4,width:.32,desired:50,
    forecast:at=>Math.min(120,50+at*.0015)};
  dispatch.update([west],0);
  assert.equal(dispatch.platforms.bookings.size,0);
  const requests=new Map([[west.key,west],[east.key,east]]);
  assert.ok(dispatch.stationRouteCost('junction',1,east,50,50,0,requests)>0);
  assert.equal(dispatch.stationRouteCost('junction',1,{...east,path:adjacent},50,50,0,requests),0);
});

test('eastbound trains clear the Necklace Road merge without blocking each other',()=>{
  const dispatch=new RailTraffic();
  const main=line([[-100,-374],[-37,-364],[-9,-354],[0,-351],[55,-350]]);
  const branch=line([[-100,-384],[-37,-370],[-9,-354],[0,-351],[55,-350]]);
  const trains=[
    {key:'through',path:main,direction:1,halfLength:9,width:.30,start:30},
    {key:'local',path:branch,direction:1,halfLength:6,width:.32,start:24},
  ];
  let queued=false;
  for(let now=0;now<=120_000;now+=1000){
    const positions=dispatch.update(trains.map(train=>({...train,
      desired:Math.min(train.path.length,train.start+now*.002)})),now);
    assert.equal(positions.size,2);
    assert.equal(dispatch.awaiting.size,0);
    for(const [key,position] of positions)assert.ok(!dispatch.blocked(key,position));
    queued||=dispatch.mergeStops.size>0;
  }
  assert.ok(queued);
  for(const train of trains)assert.ok(dispatch.positions.get(train.key).distance>train.path.length-20);
  const local=trains[1];
  for(let now=121_000;now<=135_000;now+=1000)
    dispatch.update([{...local,desired:local.path.length}],now);
  assert.equal(dispatch.positions.get(local.key).distance,local.path.length);
});

test('a long dwell ahead is anticipated beyond the old 720 m horizon',()=>{
  const traffic=new RailTraffic(),path=line([[670,-305],[970,-305]]);
  const leader={key:'lead',path,direction:1,halfLength:5,width:.32,
    stops:[[0,160,150]],forecast:t=>150+Math.max(0,t-160_000)*.001};
  const follower={key:'follow',path,direction:1,halfLength:5,width:.32,forecast:t=>42+t*.004};
  for(let now=0;now<170_000;now+=1000){
    const moves=[leader,follower].map(move=>({...move,desired:move.forecast(now)}));
    const positions=traffic.update(moves,now);
    const behind=positions.get(follower.key);
    assert.ok(positions.get(leader.key).distance-behind.distance>10);
    if(now===2000)assert.ok(behind.speed<.001);
    if(now>=2000)assert.ok(behind.speed>=.000239);
  }
});

test('simultaneous Secunderabad departures wait at the berth only for a shared exit',()=>{
  const exit=line([[0,0],[20,0],[45,1],[150,1]]);
  const converging=line([[0,2],[20,2],[45,1],[150,1]]);
  const parallel=line([[0,2],[150,2]]);
  for(const second of [converging,parallel]){
    const dispatch=new RailTraffic();
    const moves=[exit,second].map((path,i)=>{
      const key=String(i);
      dispatch.platforms.bookings.set(key,{station:'secunderabad-junction',travel:1,
        direction:1,at:12,sections:[[24,70]],path});
      dispatch.positions.set(key,{distance:12});
      return {key,path,direction:1,halfLength:4,width:.30,stops:[[0,0,12]],forecast:t=>12+t*.001};
    });
    dispatch.holdPlatformDepartures(moves,new Map(),0);
    assert.equal(dispatch.approaches.size,second===converging?1:0);
    if(second===converging)assert.equal(dispatch.approaches.get('1').berth,12);
    dispatch.positions.get('0').distance=80;
    const previous=dispatch.approaches;
    dispatch.approaches=new Map();
    dispatch.holdPlatformDepartures(moves,previous,68_000);
    assert.equal(dispatch.approaches.size,0);
  }
});

test('a following service paces before converging tracks but leaves parallel tracks alone',()=>{
  const main=line([[420,-340],[600,-340]]);
  const branch=line([[420,-346],[490,-340],[600,-340]]);
  const parallel=line([[420,-346],[600,-346]]);
  for(const path of [branch,parallel]){
    const traffic=new RailTraffic();
    const services=[main,path].map((route,i)=>({
      key:i,path:route,direction:1,halfLength:5,width:.3,
      forecast:t=>40-i*20+t*.001,
    }));
    for(let now=0;now<=2000;now+=1000){
      traffic.update(services.map(m=>({...m,desired:m.forecast(now)})),now);
    }
    assert.equal(traffic.mergeLimits.has(1),path===branch);
    assert.equal(traffic.mergeLimits.has(0),false);
    assert.ok(traffic.positions.get(1).speed>0);
    assert.equal(traffic.holds.size,0);
  }
});
