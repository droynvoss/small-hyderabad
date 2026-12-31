import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { alignTrainTrack, indexRailTracks, RailTraffic } from '../src/rail-traffic.mjs';
import { PlatformDispatch } from '../src/rail-platforms.mjs';
import platformSurvey from '../src/rail-platform-survey.json' with {type:'json'};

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

test('Secunderabad can use west-connected terminal platforms and an available opposite bank',()=>{
  const station='secunderabad-junction';
  const survey=platformSurvey[station];
  const stop=corridors.through.at[station];
  for(const [platform,direction,halfLength,destination,expected] of [
    [1,-1,10,stop,1],[6,-1,10,stop,6],[6,-1,19,stop,undefined],
    [1,-1,10,undefined,undefined],[4,1,18,undefined,4],
  ]){
    const dispatch=new PlatformDispatch();
    for(const [number,track] of survey.platforms)if(number!==platform)dispatch.bookings.set(String(track),{track});
    const move=express('through',station,direction,'test',halfLength,destination);
    const arranged=dispatch.arrange(move,undefined,new Map());
    assert.equal(dispatch.bookings.get(move.key)?.platform,expected);
    if(expected!==undefined)assert.notEqual(arranged.path,move.path);
  }
});

test('Lingampalli can use each of its mapped platforms for arrivals from the east',()=>{
  const station='lingampalli';
  const survey=platformSurvey[station];
  for(const platform of [1,2,3,4,5]){
    const dispatch=new PlatformDispatch();
    for(const [number,track] of survey.platforms)if(number!==platform)dispatch.bookings.set(String(track),{track});
    const move=express('through',station,1,'test',10,corridors.through.at[station]);
    dispatch.arrange(move,undefined,new Map());
    assert.equal(dispatch.bookings.get(move.key)?.platform,platform);
  }
});

test('Lingampalli departures use the short berth when they fit and the separate east lead otherwise',()=>{
  const station='lingampalli',origin=corridors.through.at[station];
  for(const [halfLength,platform] of [[10,5],[22,3]]){
    const dispatch=new PlatformDispatch();
    const move={...express('through',station,-1,'test',halfLength),origin};
    dispatch.arrange(move,undefined,new Map());
    assert.equal(dispatch.bookings.get(move.key)?.platform,platform);
  }
});

test('a free station route beats the preferred platform when its approach conflicts',()=>{
  const station='secunderabad-junction';
  const move=express('through',station,1,'test');
  const baseline=new PlatformDispatch();
  const preferred=baseline.arrange(move,undefined,new Map()).path;
  const dispatch=new PlatformDispatch();
  const result=dispatch.arrange(move,undefined,new Map(),undefined,
    (id,travel,path)=>id===station&&path===preferred?1:0);
  assert.notEqual(dispatch.bookings.get(move.key).platform,baseline.bookings.get(move.key).platform);
  assert.notEqual(result.path,preferred);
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

test('an opposing platform movement uses the part of a turnout already cleared by the last coach',()=>{
  const path=(a,b)=>({points:[a,b],lengths:Float32Array.of(0,100),length:100});
  const east={key:'east',path:path([0,0],[100,0]),desired:27,direction:1,halfLength:4,width:.36};
  const branch={key:'branch',path:path([40,-40],[40,60]),desired:15,direction:1,halfLength:4,width:.36};
  const dispatch=new RailTraffic();
  dispatch.update([],0);
  dispatch.platforms.bookings.set(east.key,{path:east.path,direction:1,travel:1,station:'junction',
    track:1,sections:[[24,90]],clear:98,leave:100});
  dispatch.update([east],1000);
  east.desired=64;
  for(let now=2000;now<=11_000;now+=1000)dispatch.update([east],now);
  assert.equal(dispatch.positions.get(east.key).distance,64);
  assert.equal(dispatch.throatLocks.size,1);
  dispatch.platforms.bookings.set(branch.key,{path:branch.path,direction:1,travel:-1,station:'junction',
    track:2,sections:[[32,54]],clear:85,leave:100});
  dispatch.update([east,branch],12_000);
  branch.desired=65;
  for(let now=13_000;now<=26_000;now+=1000){
    const positions=dispatch.update([east,branch],now);
    for(const [key,placed] of positions)assert.ok(!dispatch.blocked(key,placed));
  }
  assert.equal(dispatch.positions.get(branch.key).distance,65);
  assert.equal(dispatch.positions.get(east.key).distance,64);
});

test('a platform dwell releases unused turnout track and checks it again on departure',()=>{
  const path=(a,b)=>({points:[a,b],lengths:Float32Array.of(0,100),length:100});
  const east={key:'east',path:path([0,0],[100,0]),desired:20.5,direction:1,halfLength:4,width:.30,
    forecast:at=>at<15_000?20.5:64};
  const branch={key:'branch',path:path([40,-40],[40,60]),desired:15,direction:1,halfLength:4,width:.30};
  const dispatch=new RailTraffic();
  dispatch.update([],0);
  dispatch.platforms.bookings.set(east.key,{path:east.path,direction:1,travel:1,station:'junction',
    track:1,at:20.5,sections:[[24,90]],clear:98,leave:100});
  dispatch.update([east],1000);
  dispatch.platforms.bookings.set(branch.key,{path:branch.path,direction:1,travel:-1,station:'junction',
    track:2,at:60,sections:[[32,54]],clear:85,leave:100});
  dispatch.update([east,branch],2000);
  branch.desired=38;
  for(let now=3000;now<=14_000;now+=1000)dispatch.update([east,branch],now);
  assert.equal(dispatch.positions.get(branch.key).distance,38);
  east.desired=64;
  dispatch.update([east,branch],15_000);
  assert.equal(dispatch.positions.get(east.key).distance,20.5);
  branch.desired=75;
  for(let now=16_000;now<=32_000;now+=1000){
    const positions=dispatch.update([east,branch],now);
    for(const [key,placed] of positions)assert.ok(!dispatch.blocked(key,placed));
  }
  assert.equal(dispatch.positions.get(east.key).distance,64);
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

test('a train stays visible when an occupied single track has no way around it',()=>{
  const dispatch=new RailTraffic();
  const east=lineMove('east',55,1),west=lineMove('west',80,-1);
  dispatch.update([east,west],1000);
  east.desired=145;west.desired=30;
  let prior;
  for(let now=2000;now<=90_000;now+=1000){
    const positions=dispatch.update([east,west],now);
    assert.equal(positions.size,2);
    assert.equal(dispatch.awaiting.size,0);
    for(const [key,position] of positions)assert.ok(!dispatch.blocked(key,position));
    const distance=positions.get(east.key).distance;
    if(prior!==undefined)assert.ok(Math.abs(distance-prior)<4.21);
    prior=distance;
  }
  assert.ok(prior<east.desired);
  for(let now=91_000;now<=125_000;now+=1000)dispatch.update([east],now);
  assert.equal(dispatch.positions.get(east.key).distance,east.desired);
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

test('a following train may enter the same platform approach with a clear block ahead',()=>{
  const station='secunderabad-junction';
  const route=express('through',station,1,'following');
  for(const [sameDirection,nearby,canFollow] of [[true,false,true],[false,false,false],[true,true,false]]){
    const dispatch=new PlatformDispatch();
    const path=dispatch.arrange({...route,key:'leading'},undefined,new Map()).path;
    const pair=dispatch.bookings.get('leading');
    const reference=pair.sections[0][0]-route.halfLength-3;
    const prior={distance:reference,path:route.path};
    const involved=new Map([['leading',{distance:nearby?reference+8:pair.at-35,path}]]);
    for(const [number,track] of platformSurvey[station].platforms){
      if(track!==pair.track)dispatch.bookings.set(String(number)+':'+track,{track});
    }
    if(!sameDirection)pair.travel*=-1;
    const next=dispatch.arrange(route,prior,involved);
    assert.equal(dispatch.bookings.get(route.key)?.track,canFollow?pair.track:undefined);
    if(!canFollow)assert.ok(next.desired<route.desired);
  }
});

test('a booked opposing movement clears the turnout before a platform departure',()=>{
  const path=(a,b)=>({points:[a,b],lengths:Float32Array.of(0,100),length:100});
  const east={key:'east',path:path([0,0],[100,0]),desired:25,direction:1,halfLength:4,width:.32,
    stops:[[0,2,25]],forecast:at=>Math.min(100,25+Math.max(0,at-2000)*.0016)};
  const inbound={key:'inbound',path:path([40,-45],[40,55]),desired:18,direction:1,halfLength:4,width:.32,
    forecast:at=>Math.min(100,18+at*.0016)};
  const dispatch=new RailTraffic();
  dispatch.update([],0);
  for(const [move,index,travel,sections] of [[east,1,1,[[34,74]]],[inbound,2,-1,[[23,60]]]]){
    dispatch.platforms.bookings.set(move.key,{path:move.path,direction:1,travel,station:'junction',
      track:index,platform:index,sections,clear:90,leave:100});
  }
  let held=false;
  for(let now=1000;now<=65_000;now+=1000){
    const moves=[east,inbound].map(train=>({...train,desired:train.forecast(now-1000)}));
    const positions=dispatch.update(moves,now);
    for(const [key,position] of positions)assert.ok(!dispatch.blocked(key,position));
    if(dispatch.approaches.get(east.key)?.berth!==undefined){
      assert.equal(positions.get(east.key).distance,25);
      held=true;
    }
  }
  assert.ok(held);
  assert.ok(dispatch.positions.get(inbound.key).distance>60);
  assert.ok(dispatch.positions.get(east.key).distance>45);
  assert.equal(dispatch.awaiting.size,0);
});

test('a locked turnout leaves the independent rail before it usable',()=>{
  const path=(a,b)=>({points:[a,b],lengths:Float32Array.of(0,100),length:100});
  const main={key:'main',path:path([0,0],[100,0]),desired:28,direction:1,halfLength:4,width:.32};
  const branch={key:'branch',path:path([60,-55],[60,45]),desired:13,direction:1,halfLength:4,width:.32};
  const dispatch=new RailTraffic();
  dispatch.update([],0);
  for(const [move,travel,sections] of [[main,1,[[20,74]]],[branch,-1,[[20,85]]]]){
    dispatch.platforms.bookings.set(move.key,{path:move.path,direction:1,travel,station:'junction',
      track:move.key,sections,clear:96,leave:100});
  }
  const moves=[main,branch],positions=dispatch.update(moves,1000);
  branch.desired=36;
  for(let now=2000;now<=8000;now+=1000)dispatch.update(moves,now);
  assert.equal(positions.get(branch.key).distance,36);
  assert.ok(!dispatch.throatLocks.has(branch.key+':0'));
  branch.desired=85;
  for(let now=9000;now<=14000;now+=1000)dispatch.update(moves,now);
  assert.ok(positions.get(branch.key).distance>36&&positions.get(branch.key).distance<51);
  main.desired=92;
  for(let now=15000;now<=40000;now+=1000)dispatch.update(moves,now);
  assert.equal(positions.get(branch.key).distance,85);
});

test('Malkajgiri recovery leaves the running line clear for a through train',()=>{
  const station='malkajgiri';
  const waiting={...express('east-south-via-malkajgiri',station,1,'17608'),recoveryStation:station};
  const through=express('north-south',station,1,'through');
  const traffic=new RailTraffic();
  const positions=traffic.update([waiting,through],1000);
  assert.equal(traffic.platforms.bookings.get(waiting.key)?.track,'malkajgiri-loop');
  assert.equal(positions.get(through.key)?.path,through.path);
  for(const {key,desired} of [waiting,through]){
    const position=positions.get(key);
    assert.equal(position.distance,desired);
    assert.ok(!traffic.blocked(key,position));
  }
});

// Check the actual scene, including switches, instead of the simplified
// clearance envelopes used to suppress vegetation and stale geometry.
test('platforms have closed ends and clear the mapped running rails',async()=>{
  const {loadSource}=await import('./load-source.mjs');
  const {localRailSites}=await loadSource('rail-station-sites');
  const {createRailStation}=await loadSource('rail-station-models');
  const rail=read('../public/data/region.json').rail;
  const decks=read('../src/rail-halt-clearance.json');
  const segments=rail.flatMap(({p})=>p.slice(1).map((b,i)=>[p[i],b]));
  const distance=([x,y],[u,v],[a,b])=>{
    const dx=u-x,dy=v-y;
    const t=Math.max(0,Math.min(1,((a-x)*dx+(b-y)*dy)/(dx*dx+dy*dy||1)));
    return Math.hypot(a-x-t*dx,b-y-t*dy);
  };
  const side=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x);
  for(const site of localRailSites(read('../public/data/transit.json'))){
    const model=createRailStation(site,()=>0,rail);
    const edges=model.userData.platformEdges;
    const [ox,oz]=site.origin,s=Math.sin(site.heading),c=Math.cos(site.heading);
    const nearby=segments.filter(([[x,y],[u,v]])=>Math.max(x,u)>ox-65&&Math.min(x,u)<ox+65&&Math.max(y,v)>oz-65&&Math.min(y,v)<oz+65);
    assert.equal(edges.filter((e,i)=>i%2===0&&edges[i-2]?.b!==e.a).length,decks[site.id].length,site.id);
    const clear=([x,,z],[u,,v])=>{
      const a=[x,z],b=[u,v];
      for(const [p,q] of nearby){
        if(Math.max(p[0],q[0])<Math.min(x,u)-.2||Math.min(p[0],q[0])>Math.max(x,u)+.2||
           Math.max(p[1],q[1])<Math.min(z,v)-.2||Math.min(p[1],q[1])>Math.max(z,v)+.2)continue;
        assert.ok(side(p,q,a)*side(p,q,b)>=0||side(a,b,p)*side(a,b,q)>=0,site.id+' crosses a rail');
        assert.ok(Math.min(distance(a,b,p),distance(a,b,q),distance(p,q,a),distance(p,q,b))>=.18,site.id+' coach clearance');
      }
    };
    const pos=model.children[0].geometry.attributes.position;
    const checkEnd=(a,b)=>{
      clear(a,b);
      const u=(a[0]-ox)*c-(a[2]-oz)*s,v=(a[0]-ox)*s+(a[2]-oz)*c;
      const w=(b[0]-ox)*c-(b[2]-oz)*s;
      // A closing panel joins both tactile edges and reaches below grade.
      for(let i=0;i<pos.count-5;i++){
        if(Math.abs(pos.getX(i)-u)<1e-4&&Math.abs(pos.getZ(i)-v)<1e-4&&
           Math.abs(pos.getX(i+1)-w)<1e-4&&Math.abs(pos.getZ(i+1)-v)<1e-4&&
           pos.getY(i)>.25&&pos.getY(i+2)<0&&pos.getY(i+5)<0)return;
      }
      assert.fail(site.id+' open platform end');
    };
    for(let i=0;i<edges.length;i+=2){
      const a=edges[i],b=edges[i+1];
      clear(a.a,a.b);
      clear(b.a,b.b);
      if(edges[i-2]?.b!==a.a)checkEnd(a.a,b.a);
      if(edges[i+2]?.a!==a.b)checkEnd(b.b,a.b);
    }
  }
});
