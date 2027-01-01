import { indexStreetEdges, sangeethShelters, shelterOverlaps, streetMargins } from '../src/street-margins.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createRoadGrades, fitParallelRoads, pavementWidth, roadJunctions, smoothRoad, uniqueRoadEdges } from '../src/road-layout.mjs';
import { alignHyderabadFlyovers, flyoverWidthAt, indexRoadMarkings, laneOffset, rkPuramFlyoverLift, roadContinuation } from '../src/hyderabad-flyovers.mjs';
import { lbNagarRoadDepth } from '../src/lb-nagar-roads.mjs';
import { mindspaceUnderpassProfile } from '../src/mindspace-underpass.mjs';
import { RoadClearance } from '../src/road-clearance.ts';
import { isCharminarPlazaRoad } from '../src/charminar-pedestrian.mjs';
import { createRoadTrafficGraph, roadDistance, splitRoadJunctions, travelDistance } from '../src/road-traffic.mjs';
import { saidabadElevatedRoads, saidabadRoadLift } from '../src/saidabad-roads.mjs';

import { alignLakefrontRoads, lakefrontTrip } from '../src/lakefront-roads.mjs';

const readCenterlines=()=>JSON.parse(readFileSync(new URL('../public/data/road-centerlines.json',import.meta.url),'utf8'));

test('Saidabad carriageways share one deck elevation and ramps meet it at the join',()=>{
  const [south,, ,north,entry,exit]=saidabadElevatedRoads;
  for(const z of [413.06,422,485,585,621,630,637,643.58]){
    assert.equal(saidabadRoadLift(445,z,south),saidabadRoadLift(445,z,north));
  }
  for(const ramp of [entry,exit]){
    const join=ramp.mergeAt;
    const street=ramp===entry?ramp.p[0]:ramp.p.at(-1);
    assert.equal(saidabadRoadLift(...street,ramp),0);
    assert.equal(saidabadRoadLift(...join,ramp),saidabadRoadLift(...join,south));
  }
});

test('traffic uses exact same-level junctions and leaves overpasses separate',()=>{
  const through={k:'primary',p:[[0,0],[4,0],[8,0]]};
  const branch={k:'residential',p:[[4,0],[4,6]]};
  const deck={k:'primary',y:1,p:[[4,-4],[4,0],[4,4]]};
  const roads=splitRoadJunctions([through,branch,deck]);
  assert.deepEqual(roads.slice(0,2).map(road=>road.p),[[[0,0],[4,0]],[[4,0],[8,0]]]);
  assert.equal(roads.at(-1),deck);
});

test('lakefront traffic reaches each shore on one continuous directed trip',()=>{
  const connectors=JSON.parse(readFileSync(new URL('../public/data/road-connectors.json',import.meta.url),'utf8'));
  const roads=splitRoadJunctions(alignLakefrontRoads(alignHyderabadFlyovers([...readCenterlines(),...connectors])));
  const work=createRoadTrafficGraph(roads);
  let result=work.next();
  while(!result.done)result=work.next();
  const trip=lakefrontTrip(result.value.entries);
  assert.ok(trip?.closed);
  const starts=new Set(trip.edges.map(edge=>edge.start));
  for(const key of ['108.34,-44.08','226.85,-230.54','197.09,-313.64','-28.02,-238.32','12.95,-110.06'])
    assert.ok(starts.has(key),key);
  let length=0;
  for(let i=0;i<trip.edges.length;i++){
    const edge=trip.edges[i],next=trip.edges[(i+1)%trip.edges.length];
    assert.equal(edge.end,next.start);
    assert.ok(-(edge.inward[0]*next.outward[0]+edge.inward[1]*next.outward[1])>0,
      'Traffic reverses at '+edge.end);
    const {p}=edge.road;
    for(let j=1;j<p.length;j++)length+=Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]);
  }
  assert.ok(length>850&&length<1050,length);
  result.value.entries.delete(trip.edges[0].road);
  assert.equal(lakefrontTrip(result.value.entries),undefined);
});

test('road trips close on the same directed lane or stop at a genuine network boundary',()=>{
  const first={k:'primary',oneway:1,p:[[0,0],[28,0]]};
  const turn={k:'residential',p:[[28,0],[28,26]]};
  const returnRoad={k:'residential',p:[[28,26],[0,26]]};
  const last={k:'residential',p:[[0,26],[0,0]]};
  const deadEnd={k:'primary',oneway:1,p:[[40,0],[50,0]]};
  const differentLevel={k:'secondary',y:1,p:[[28,0],[8,-6]]};
  const work=createRoadTrafficGraph([first,turn,returnRoad,last,deadEnd,differentLevel]);
  let result=work.next();
  while(!result.done)result=work.next();
  const graph=result.value;
  const trip=graph.trip(graph.entries.get(first)[0]);
  assert.equal(trip.closed,true);
  assert.deepEqual(trip.edges.map(edge=>edge.road),[first,turn,returnRoad,last]);
  assert.equal(trip.edges.at(-1).end,trip.edges[0].start);
  assert.equal(graph.trip(graph.entries.get(deadEnd)[0]).closed,false);
  assert.equal(travelDistance(80,10,3,0,false),10);
  assert.equal(travelDistance(19,28,2,0,true),10);
  assert.equal(roadDistance(-.25,28,true),27.75);
  assert.equal(roadDistance(-.25,28,false),0);
});

test('traffic takes a roundabout exit instead of repeating a compact circuit',()=>{
  const roads=Array.from({length:4},(_,i)=>{
    const point=j=>[Math.round(4*Math.cos(j*Math.PI/8)*100)/100,Math.round(4*Math.sin(j*Math.PI/8)*100)/100];
    return {k:'secondary',oneway:1,p:Array.from({length:5},(_,j)=>point(i*4+j))};
  });
  const exit={k:'secondary',oneway:1,p:[[0,4],[-4,25],[-22,25],[-22,-13],[-10,9],[-4,0]]};
  const closedRoad={k:'secondary',oneway:1,p:[[40,0],[44,0],[44,4],[40,4],[40,0]]};
  const finish=ways=>{
    const work=createRoadTrafficGraph(ways);
    let result=work.next();
    while(!result.done)result=work.next();
    return result.value;
  };
  const island=finish([...roads,closedRoad]);
  assert.equal(island.trip(island.entries.get(closedRoad)[0]).closed,false);
  assert.equal(island.trip(island.entries.get(roads[0])[0]).closed,false);
  const streets=finish([...roads,exit]);
  const trip=streets.trip(streets.entries.get(roads[0])[0]);
  assert.equal(trip.closed,true);
  assert.ok(trip.edges.some(edge=>edge.road===exit));
  assert.ok(trip.edges.length<=4);
});

test('RK Puram uses the mapped overbridge in both directions and joins smoothly at grade',()=>{
  const roads=splitRoadJunctions(alignHyderabadFlyovers(readCenterlines().filter(
    r=>r.p.some(([x,z])=>x>640&&x<725&&z>-840&&z<-779))));
  const deck=roads.find(road=>road.profile==='rk-puram-flyover');
  assert.ok(deck);
  assert.equal(rkPuramFlyoverLift(deck.p[0][0]),0);
  assert.equal(rkPuramFlyoverLift(deck.p.at(-1)[0]),0);
  assert.ok(rkPuramFlyoverLift(676.82)>.8);
  const work=createRoadTrafficGraph(roads);
  let state=work.next();
  while(!state.done)state=work.next();
  const graph=state.value;
  const approaches=graph.entries.get(deck);
  assert.equal(approaches.length,2);
  for(const direction of approaches){
    const trip=graph.trip(direction);
    assert.ok(trip.edges.length>=2);
    assert.equal(trip.edges[1].road.k,'secondary');
    assert.equal(trip.edges[1].road.y,undefined);
    assert.equal(trip.edges[1].start,direction.end);
  }
});

test('road curves round bends within the mapped corridor and keep seam endpoints', () => {
  const points=[[0,0],[4,0],[4,4]];
  const shaped=smoothRoad(points,pavementWidth({k:'secondary'}));
  assert.deepEqual(shaped[0],points[0]);
  assert.deepEqual(shaped.at(-1),points.at(-1));
  assert.ok(shaped.length>4);
  assert.ok(shaped.every(([x,z])=>x>=0&&x<=4&&z>=0&&z<=4));
  const tightest=Math.min(...shaped.map(([x,z])=>Math.hypot(4-x,z)));
  assert.ok(tightest>0&&tightest<.4);
});

test('shared source segments are painted once and same-grade turns leave room in lane markings', () => {
  const through={k:'primary',p:[[0,0],[6,0],[12,0]]};
  const duplicate={k:'primary',p:[[12,0],[6,0],[6,1.5]]};
  const overpass={k:'primary',y:1,p:[[12,0],[6,0],[0,0]]};
  const edges=uniqueRoadEdges([through,duplicate,overpass]);
  assert.deepEqual(edges,[through,{...duplicate,p:[[6,0],[6,1.5]]},overpass]);
  const junction=roadJunctions(edges);
  assert.ok(junction(6,.2,through));
  assert.ok(!junction(6,.2,overpass));
  assert.ok(!junction(1,0,through));
});

test('closely paired carriageways leave a median without narrowing a grade-separated road', () => {
  const west={k:'primary',p:[[0,0],[12,0]]},east={k:'primary',p:[[12,.82],[0,.82]]};
  const bridge={...east,y:1},crossing={k:'primary',p:[[6,-5],[6,5]]};
  const width=fitParallelRoads([west,east,bridge,crossing]);
  assert.ok(width(west)<.82&&width(west)>.70);
  assert.equal(width(west),width(east));
  assert.equal(width(bridge),pavementWidth(bridge));
  assert.equal(width(crossing),pavementWidth(crossing));
  const ramp={k:'tertiary',p:[[12,.67],[0,.67]]};
  const paired=fitParallelRoads([west,ramp]);
  assert.ok((paired(ramp)+paired(west))/2<.67);
  assert.ok(paired(ramp)<paired(west));
  const slip={...ramp,k:'motorway_link'};
  const linked=fitParallelRoads([west,slip]);
  assert.ok((linked(slip)+linked(west))/2<.67);
  const fixed={...ramp,pavement:.94};
  assert.equal(fitParallelRoads([west,fixed])(fixed),.94);
});

test('One West ORR exits and entrances keep their running lanes through the taper',()=>{
  const roads=readCenterlines().filter(r=>r.k.startsWith('motorway')&&
    r.p.some(([x,z])=>x>-1174&&x<-1140&&z>-216&&z<-91));
  const width=fitParallelRoads(roads);
  for(const [x,z] of [[-1164.24,-99.22],[-1166.24,-99.58],[-1141.49,-203.15]]){
    const arms=roads.filter(r=>r.p.some(([u,v])=>u===x&&v===z));
    assert.ok(arms.some(r=>r.k==='motorway_link')&&arms.some(r=>r.k==='motorway'));
    for(const road of arms)assert.equal(width(road),pavementWidth(road));
  }
});

test('bridge grade tapers toward a connected ramp while parallel roads retain their height', () => {
  const raised={k:'secondary',y:1,p:[[0,0],[24,0]]};
  const ground={k:'secondary',p:[[-10,0],[0,0]]};
  const parallel={k:'secondary',y:1,p:[[0,1.1],[24,1.1]]};
  const gravity=createRoadGrades([raised,ground,parallel]);
  assert.equal(gravity(0,0,ground),0);
  assert.equal(gravity(0,0,raised),0);
  assert.ok(gravity(4,0,raised)>0&&gravity(4,0,raised)<.54);
  assert.equal(gravity(12,0,raised),.54);
  assert.equal(gravity(0,1.1,parallel),.54);
});

test('traffic clearance respects building walls, courtyards and elevated roadways', () => {
  const p=[[0,0],[4,0],[4,4],[0,4],[0,0]];
  const courtyard=[[1.5,1.5],[2.5,1.5],[2.5,2.5],[1.5,2.5],[1.5,1.5]];
  const blockers=new RoadClearance([{p,holes:[courtyard],h:.6}],()=>0);
  assert.equal(blockers.nearbyDistance(.1,.1,.12,1.5),0);
  assert.equal(blockers.nearbyDistance(2,2,.12,1.5),.5);
  assert.equal(blockers.nearbyDistance(4.5,1,.12,1.5),.5);
  assert.equal(blockers.nearbyDistance(.1,.1,.95,1.5),1.5);
});

test('the shipped traffic network retains more mapped segments than the regional overview', () => {
  const load=file=>JSON.parse(readFileSync(new URL('../public/data/'+file,import.meta.url),'utf8'));
  const detailed=load('road-centerlines.json');
  const overview=load('region.json').roads.filter(({k})=>!['runway','taxiway'].includes(k));
  const count=roads=>roads.reduce((sum,{p})=>sum+p.length-1,0);
  assert.ok(count(detailed)>count(overview)*1.8);
  assert.ok(detailed.every(({p})=>p.length>=2&&p.every(point=>point.every(Number.isFinite))));
  assert.ok(detailed.some(({y})=>y>0));
});

test('Charminar plaza excludes the restricted loop from traffic and keeps the approach streets', () => {
  const roads=JSON.parse(readFileSync(new URL('../public/data/road-centerlines.json',import.meta.url),'utf8'));
  const plaza=roads.filter(isCharminarPlazaRoad);
  assert.equal(plaza.length,6);
  assert.ok(plaza.some(road=>road.p.some(([x,z])=>x===105.72&&z===482.55)));
  const approach=roads.find(road=>road.p[0][0]===103.39&&road.p.at(-1)[1]===500.48);
  assert.ok(approach);
  assert.equal(isCharminarPlazaRoad(approach),false);
});

test('the Greenlands entry ramp joins the correct direction of the flyover', () => {
  const roads=alignHyderabadFlyovers(readCenterlines());
  const ramp=roads.find(road=>road.mergeAt);
  assert.ok(ramp);
  const nose=ramp.p.at(-1),prior=ramp.p.at(-2);
  const raised=roads.filter(road=>road.y===1&&road.k==='primary'&&road.p.some(point=>point.join()===nose.join()));
  assert.equal(raised.length,2);
  const join=roadContinuation(ramp,prior,nose,raised);
  assert.ok(join&&!join.reverse);
  assert.deepEqual(join.road.p[0],nose);
  assert.deepEqual(join.road.p.at(-1),[-76,-407.14]);
  assert.equal(laneOffset(ramp),0);
  assert.ok(flyoverWidthAt(ramp,...nose)<.25);
  assert.equal(flyoverWidthAt(ramp,...prior),1);
  const grade=createRoadGrades(roads);
  assert.equal(grade(...ramp.p[0],ramp),0);
  assert.equal(grade(...nose,ramp),grade(...nose,join.road));
});

test('short HITEC ramp pieces preserve direction and connect beside the underpass', () => {
  const roads=alignHyderabadFlyovers(readCenterlines());
  const seam=[-865.37,-555.24];
  const before=roads.find(road=>road.y&&road.p.at(-1).join()===seam.join());
  const candidates=roads.filter(road=>[road.p[0],road.p.at(-1)].some(point=>point.join()===seam.join()));
  const join=roadContinuation(before,before.p.at(-2),seam,candidates);
  assert.ok(join);
  assert.equal(join.road.p.length,2);
  assert.equal(join.road.oneway,1);
  assert.deepEqual(join.road.p.at(-1),[-862.02,-566.31]);
  assert.ok(pavementWidth(before)<=.70);
  assert.ok(pavementWidth(join.road)<=.70);
});

test('close road markings keep their connection to the rendered centerline on both sides of a tile', () => {
  const line={k:'primary',y:1,p:[[-4,1],[0,2],[6,3]],oneway:1,pavement:.68};
  const tiles=indexRoadMarkings([line],200);
  assert.equal(tiles.get('-1_0')[0].centerline,line);
  assert.equal(tiles.get('0_0')[0].centerline,line);
  assert.deepEqual(tiles.get('-1_0')[0].p,[[-4,1],[0,2]]);
  assert.deepEqual(tiles.get('0_0')[0].p,[[0,2],[6,3]]);
});


test('the Musi crossings share continuous deck heights across their roadway and approach ends', async () => {
  const {bridgeDeck,bridgePoint,musiRoadDeck,puranaCrossings,nayaCrossings}=await import('../src/musi-bridges.ts');
  const ground=(x,z)=>.014*x-.006*z;
  for(const span of [...puranaCrossings,...nayaCrossings]){
    let last=bridgeDeck(span,0,ground);
    for(let i=1;i<=50;i++){
      const t=i/50, [x,z]=bridgePoint(span,t,0),height=musiRoadDeck(x,z,span.kind,1,ground);
      assert.ok(Math.abs(height-bridgeDeck(span,t,ground))<.001);
      assert.ok(Math.abs(height-last)<.026);
      last=height;
    }
    assert.ok(Math.abs(last-ground(...span.path.at(-1))-.137)<.0001);
  }
  assert.equal(musiRoadDeck(-74.4,408,'secondary',0,ground),undefined);
  assert.equal(musiRoadDeck(20,391,'trunk',1,ground),undefined);
});

test('the IKEA Circle underpass preserves both driving directions and leaves the surface roundabout alone',()=>{
  const roads=alignHyderabadFlyovers(readCenterlines());
  const underpass=roads.filter(road=>road.profile===mindspaceUnderpassProfile);
  assert.equal(underpass.length,4);
  assert.ok(underpass.every(road=>road.y===-1&&road.oneway===1));
  const north=underpass.find(road=>road.p[0][0]===-944.64);
  const south=underpass.find(road=>road.p[0][0]===-931.77);
  assert.ok(north&&south);
  for(const road of [north,south]){
    const next=roadContinuation(road,road.p.at(-2),road.p.at(-1),roads)?.road;
    assert.ok(next);
    assert.ok(next.profile===mindspaceUnderpassProfile||!next.y);
  }
  const circle=roads.find(road=>road.p[0][0]===-935.04&&road.p.at(-1)[0]===-929.09);
  assert.ok(circle&&!circle.profile&&!circle.y);
});

test('LB Nagar underpasses stay below the flyover and meet both approach lanes without a height step', () => {
  const roads=alignHyderabadFlyovers(readCenterlines());
  const approaches=roads.filter(road=>road.profile==='lb-nagar-underpass');
  const tunnels=approaches.filter(road=>road.y===-1);
  assert.equal(tunnels.length,2);
  assert.equal(approaches.length,6);
  for(const road of tunnels){
    assert.equal(road.oneway,1);
    const entry=approaches.find(candidate=>candidate.y===0&&candidate.p.at(-1).join()===road.p[0].join());
    const exit=approaches.find(candidate=>candidate.y===0&&candidate.p[0].join()===road.p.at(-1).join());
    assert.ok(entry&&exit);
    assert.equal(roadContinuation(entry,entry.p.at(-2),entry.p.at(-1),approaches)?.road,road);
    assert.equal(roadContinuation(road,road.p.at(-2),road.p.at(-1),approaches)?.road,exit);
    assert.ok(lbNagarRoadDepth(...road.p[0])<-.33);
    assert.ok(lbNagarRoadDepth(...road.p.at(-1))<-.33);
    assert.ok(Math.abs(lbNagarRoadDepth(...entry.p[0]))<.001);
    assert.ok(Math.abs(lbNagarRoadDepth(...exit.p.at(-1)))<.001);
  }
  const dividedFlyover=roads.filter(road=>road.y===1&&road.k==='trunk'&&road.pavement&&road.p[0][0]>890);
  assert.ok(dividedFlyover.length>=3);
  assert.ok(dividedFlyover.every(road=>road.pavement<=.85&&road.oneway));
});

test('street edges clear the same building on either side of a tile seam',()=>{
  const road={k:'primary',p:[[8,-1],[8,4]],pavement:1};
  const index=indexStreetEdges([road],200);
  const b={id:'shop',p:[[7,0],[8.23,0],[8.23,1],[7,1],[7,0]]};
  for(const tile of ['0_-1','0_0']){
    const clip=streetMargins(index.get(tile));
    const retained=clip(b);
    assert.equal(retained.id,b.id);
    assert.ok(retained.p.every(([x])=>x<7.5));
    assert.deepEqual(retained.p[0],retained.p.at(-1));
    assert.equal(clip(retained),retained);
    assert.equal(clip({p:[[7.8,1],[8.1,1],[8.1,2],[7.8,2]]}),undefined);
  }
  assert.deepEqual(streetMargins([{...road,y:1}])(b),streetMargins([road])(b));
  assert.equal(streetMargins([{...road,y:-1}])(b),b);
  assert.equal(b.p[1][0],8.23);
});

test('bus shelters use the left kerb, avoid junctions and keep the opposite direction separate',()=>{
  const road={k:'primary',p:[[0,0],[10,0]],pavement:1};
  const {kerb}=streetMargins([road,{k:'secondary',p:[[5,-5],[5,5]]}]);
  assert.ok(kerb(3,0,1,0).z<-.63);
  assert.ok(kerb(3,0,-1,0).z>.63);
  assert.equal(kerb(5,0,1,0),undefined);
  assert.equal(kerb(3,2,1,0),undefined);
  assert.equal(streetMargins([{...road,k:'motorway'}]).kerb(3,0,1,0),undefined);
});

test('the 92A/49M feeder has room for a bus along the south shopfront',()=>{
  const feeder={k:'residential',p:[[408.97,-334.91],[403.2,-335.59],[400.27,-336.21]]};
  const shop={p:[[406.49,-335.01],[405.37,-335.11],[405.29,-333.31],[404.93,-333.35],
    [404.92,-333.06],[405.72,-332.98],[405.85,-334.57],[406.32,-334.47],[406.49,-335.01]]};
  const clip=streetMargins([feeder]);
  const clearance=new RoadClearance([clip(shop)],()=>0);
  for(let i=0;i<=60;i++){
    const t=i/60;
    assert.equal(clearance.nearbyDistance(409.1-5.92*t,-334.84-.60*t,.1,.15),.15);
  }
});

test('Tank Bund traffic runs in opposite directions on separate carriageways',()=>{
  const roads=readCenterlines().filter(({p})=>
    p[0][0]===108.34&&p.at(-1)[0]===206.24||p[0][0]===207.11&&p.at(-1)[0]===111.8);
  assert.equal(roads.length,2);
  const work=createRoadTrafficGraph(roads);
  let state=work.next();
  while(!state.done)state=work.next();
  for(const road of roads)assert.deepEqual(state.value.entries.get(road).map(edge=>edge.reverse),[false]);
});

test('a service road can displace or veto an entire shelter at a junction',()=>{
  const main={k:'primary',p:[[0,0],[10,0]],pavement:1};
  const lane={k:'service',p:[[5,-4],[5,0]]};
  const shifted=streetMargins([main],pavementWidth,[lane]).kerb(5,0,1,0);
  assert.ok(shifted&&Math.abs(shifted.x-5)>.6&&shifted.z<-.72);
  assert.equal(streetMargins([main],pavementWidth,[{...lane,pavement:1.4}]).kerb(5,0,1,0),undefined);
});

test('shelters respect corrected footpaths when the local roads become available',()=>{
  const main={k:'primary',p:[[0,0],[10,0]],pavement:1};
  const margin=streetMargins([main],pavementWidth,()=>localRoads);
  const localRoads=[{k:'path',p:[[3,-.81],[7,-.81]]}];
  assert.equal(margin.kerb(5,0,1,0),undefined);
  assert.ok(margin.kerb(1,0,1,0));
});

test('both Sangeeth shelters clear the carriageways and curved slip road',()=>{
  const streets=readCenterlines().filter(r=>r.p.some(([x,z])=>x>405&&x<450&&z>-440&&z< -380));
  for(const [x,z,angle] of sangeethShelters){
    const pose={x,z,dx:Math.cos(angle),dz:Math.sin(angle)};
    let checked=0;
    for(const road of streets){
      const width=pavementWidth(road),path=smoothRoad(road.p,width);
      for(let i=1;i<path.length;i++){
        const [u,v]=path[i-1],dx=path[i][0]-u,dz=path[i][1]-v,len=Math.hypot(dx,dz);
        if(!len||Math.hypot(u-x,v-z)>len+2)continue;
        checked++;
        assert.ok(!shelterOverlaps(pose,{x:u,z:v,dx:dx/len,dz:dz/len,len,r:width/2+.045},.755,.21),road.k);
      }
    }
    assert.ok(checked>0);
  }
});

test('Healthway canopy clears the service roads and crossing lanes, including Narsingi Hub',()=>{
  const {healthway}=JSON.parse(readFileSync(new URL('../src/infrastructure-survey.json',import.meta.url),'utf8'));
  const roads=readCenterlines().filter(r=>r.p.some(([x,z])=>x>-1250&&x< -1080&&z>-160&&z<630));
  const lanes=roads.flatMap(road=>road.p.slice(1).map(([x,z],i)=>{
    const [a,b]=road.p[i],dx=x-a,dz=z-b;
    return {x,z,a,b,dx,dz,len:dx*dx+dz*dz,clear:pavementWidth(road)/2+.342};
  }));
  assert.ok(lanes.length>0);
  assert.ok(healthway.flat().some(([x,z])=>Math.hypot(x+1194.93,z-110.14)<.05));
  for(const path of healthway)for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[x,z]=path[i],n=Math.ceil(Math.hypot(x-a,z-b)/.05);
    const nearby=lanes.filter(l=>Math.max(l.a,l.x)+l.clear>=Math.min(a,x)&&Math.min(l.a,l.x)-l.clear<=Math.max(a,x)
      && Math.max(l.b,l.z)+l.clear>=Math.min(b,z)&&Math.min(l.b,l.z)-l.clear<=Math.max(b,z));
    for(let j=0;j<=n;j++)for(const l of nearby){
      const u=a+(x-a)*j/n-l.a,v=b+(z-b)*j/n-l.b;
      const t=Math.max(0,Math.min(1,(u*l.dx+v*l.dz)/(l.len||1)));
      if(Math.hypot(u-l.dx*t,v-l.dz*t)<l.clear)assert.fail('Cycleway overlaps road near '+[u+l.a,v+l.b]);
    }
  }
});

test('side streets meet the kerb without cutting along parallel lanes or under bridges',()=>{
  const p=[[0,0],[8,0]];
  const {mouth}=streetMargins([{k:'primary',p}]);
  assert.equal(mouth([4,0],[4,3],.27,false)[4],.536);
  assert.equal(mouth([4,0],[4,-3],.27,false)[4],.536);
  assert.equal(mouth([4,0],[7,.1],.27,false),undefined);
  assert.equal(mouth([4,0],[4,.4],.27,false),undefined);
  assert.equal(streetMargins([{k:'primary',p,y:1}]).mouth([4,0],[4,3],.27,false),undefined);
});

test('vehicle broad phase preserves the centre and both bumper checks across cells and courtyards',()=>{
  const index=new RoadClearance([{p:[[7,5],[10,5],[10,10],[7,10]],h:1,
    holes:[[[7.4,6],[8.6,6],[8.6,9],[7.4,9]]]}],()=>0);
  for(const [dx,dz] of [[.48,0],[0,.45],[-.32,.28],[.24,-.23]])for(const y of [.1,2]){
    for(let i=0;i<45;i++)for(let j=0;j<45;j++){
      const x=6+i*.11,z=4+j*.15,w=.12;
      const expected=[0,-1,1].every(t=>index.nearbyDistance(x+dx*t,z+dz*t,y,w)>=w);
      assert.equal(index.vehicleFits(x,z,y,w,dx,dz),expected);
    }
  }
});
