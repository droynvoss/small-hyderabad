import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { alignTrainTrack, indexRailTracks, RailTraffic } from '../src/rail-traffic.mjs';

const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));
const corridors=read('../src/express-rail-corridors.json');
const tracks=indexRailTracks(read('../public/data/region.json').rail);

function express(corridor,station,direction,key,halfLength=18,destination){
  const {p,at}=corridors[corridor],lengths=[0];
  for(let i=1;i<p.length;i++)lengths.push(lengths.at(-1)+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  const length=lengths.at(-1);
  const path=alignTrainTrack({points:p,lengths:Float32Array.from(lengths),length},tracks,direction);
  return {key,path,desired:at[station],direction,width:.36,halfLength,
    origin:direction===1?0:length,destination:destination??(direction===1?length:0)};
}

test('Secunderabad assigns simultaneous trains to distinct compatible platform rails by direction',()=>{
  const station='secunderabad-junction';
  const moves=[1,1,-1,-1].map((direction,i)=>express('through',station,direction,'train'+i));
  const dispatch=new RailTraffic();
  const positions=dispatch.update(moves,1000);
  assert.equal(positions.size,moves.length);
  const bookings=moves.map(({key})=>dispatch.platforms.bookings.get(key));
  assert.equal(new Set(bookings.map(b=>b.track)).size,moves.length);
  assert.ok(bookings.every(b=>b.station===station));
  assert.ok(bookings.slice(0,2).every(b=>[7,8,9,10].includes(b.platform)));
  assert.ok(bookings.slice(2).every(b=>[2,4,5,7].includes(b.platform)));
  for(const {key,desired} of moves){
    const position=positions.get(key);
    assert.equal(position.distance,desired);
    assert.ok(!dispatch.blocked(key,position));
  }
  dispatch.update(moves,2000);
  assert.deepEqual(moves.map(({key})=>dispatch.platforms.bookings.get(key)),bookings);
  dispatch.update(moves.slice(1),2200);
  assert.ok(!dispatch.platforms.bookings.has('train0'));
});

test('Nampally takes simultaneous departures on separate full-length terminus tracks',()=>{
  const station='hyderabad-deccan-nampally';
  const moves=['express-a','express-b'].map(key=>express('nampally',station,1,key,21));
  const dispatch=new RailTraffic(),positions=dispatch.update(moves,1000);
  const reserved=moves.map(({key})=>dispatch.platforms.bookings.get(key));
  assert.notEqual(reserved[0].track,reserved[1].track);
  for(const {key,halfLength,desired} of moves){
    const {path,distance}=positions.get(key);
    assert.equal(distance,desired);
    assert.ok(path.lengths[0]<=distance-halfLength);
  }
});

test('Kacheguda, Charlapalli and Lingampalli can use alternate surveyed platform rails',()=>{
  for(const [station,corridor,direction] of [
    ['kacheguda','south',1],['charlapalli','through',1],['lingampalli','through',-1],
  ]){
    const moves=['a','b'].map(key=>express(corridor,station,direction,key));
    const dispatch=new RailTraffic();
    dispatch.update(moves,1000);
    const booked=moves.map(({key})=>dispatch.platforms.bookings.get(key));
    assert.ok(booked.every(b=>b?.station===station),station);
    assert.notEqual(booked[0].track,booked[1].track,station);
    for(const [key,p] of dispatch.positions)assert.ok(!dispatch.blocked(key,p));
  }
});

test('a train with an available platform waits outside a conflicting turnout and resumes',()=>{
  const path=(a,b)=>({points:[a,b],lengths:Float32Array.of(0,80),length:80});
  const east={key:'east',path:path([0,0],[80,0]),desired:23,direction:1,halfLength:4,width:.36};
  const inbound={key:'inbound',path:path([40,-40],[40,40]),desired:29,direction:1,halfLength:4,width:.40};
  const dispatch=new RailTraffic();
  dispatch.update([],900);
  // The two through routes share the turnout at x=40, z=0. Their platform
  // tracks are separate, and their geometric directions across the yard differ.
  for(const [move,index,travel,sections] of [[east,1,1,[[24,55]]],[inbound,2,-1,[[32,47]]]]){
    dispatch.platforms.bookings.set(move.key,{path:move.path,direction:1,travel,station:'test-station',
      track:index,platform:index,sections,clear:75,leave:80});
  }
  const positions=dispatch.update([east,inbound],1000);
  const held=positions.get(inbound.key).distance;
  assert.ok(held+inbound.halfLength<32);
  east.desired=74;inbound.desired=63;
  for(let now=2000;now<=18000;now+=1000){
    dispatch.update([east,inbound],now);
    for(const [key,placed] of positions)assert.ok(!dispatch.blocked(key,placed));
  }
  assert.ok(positions.get(inbound.key).distance>47);
});

function lineMove(key,desired,direction){
  const path={points:[[0,0],[200,0]],lengths:Float32Array.of(0,200),length:200};
  return {key,path,direction,desired,halfLength:4,width:.36};
}

test('a blocked movement advances up to safe clearance during a coarse timetable step',()=>{
  const dispatch=new RailTraffic();
  const leader=lineMove('leader',45,1),following=lineMove('following',20,1);
  dispatch.update([leader,following],1000);
  following.desired=60;
  dispatch.update([leader,following],9000);
  const position=dispatch.positions.get(following.key);
  assert.ok(position.distance>34&&position.distance<37);
  assert.ok(!dispatch.blocked(following.key,position));
});

test('opposing trains clear a deadlock and retain their trip identities',()=>{
  const dispatch=new RailTraffic();
  const east=lineMove('east',55,1),west=lineMove('west',80,-1);
  dispatch.update([east,west],1000);
  east.desired=145;west.desired=30;
  let recovered=false;
  for(let now=2000;now<=90_000;now+=1000){
    dispatch.update([east,west],now);
    for(const [key,position] of dispatch.positions)assert.ok(!dispatch.blocked(key,position));
    recovered||=dispatch.awaiting.size>0;
  }
  assert.ok(recovered);
  assert.equal(dispatch.awaiting.size,0);
  assert.equal(dispatch.positions.get(east.key).distance,east.desired);
  assert.equal(dispatch.positions.get(west.key).distance,west.desired);
});

test('a scheduled dwell keeps its position and clears without a recovery',()=>{
  const dispatch=new RailTraffic();
  const train=lineMove('dwelling',90,1);
  for(let now=0;now<=180_000;now+=1000){
    assert.equal(dispatch.update([train],now).get(train.key).distance,90);
    assert.equal(dispatch.awaiting.size,0);
  }
  train.desired=130;
  for(let now=181_000;now<=195_000;now+=1000)dispatch.update([train],now);
  assert.equal(dispatch.positions.get(train.key).distance,130);
});
