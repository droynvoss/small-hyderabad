import {loadSource} from './load-source.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { metroGuideway } from '../src/metro-guideway.ts';
import { metroSetNumbers, metroTurnPlan } from '../src/metro-time.ts';
import { lowerGuideway, metroGrade, metroTrackLift } from '../src/metro-track-height.ts';

const load = async (name) => JSON.parse(await readFile(new URL(`../${name}`, import.meta.url), 'utf8'));
const transit = await load('public/data/transit.json');
const survey = await load('src/metro-station-survey.json');
const begumpet = await load('src/begumpet-airfield.json');
const stations = transit.stations.filter(station => station.kind === 'metro');

test('each metro stop has a close-up profile and nearby mapped street fronts', () => {
  assert.equal(stations.length, 57);
  assert.equal(Object.keys(survey.stations).length, stations.length);
  const stationIds = new Set(stations.map(station => station.id.slice(6)));
  const represented = new Set(Object.values(survey.frontages).map(([station]) => station));
  assert.deepEqual(represented, stationIds);
  for (const {id, lines} of stations) {
    assert.deepEqual(Object.keys(survey.stations[id]).sort(), [...lines].sort());
    for (const [length, width, offset, arms] of Object.values(survey.stations[id])) {
      assert.ok(length > 11 && length < 15 && width >= 2 && width <= 4.5 && Math.abs(offset) < 4, id);
      assert.ok(arms.every(([x, z, end]) => Math.abs(x) > width / 2 && Math.abs(z) < 10 && Math.abs(end) === 1), id);
    }
  }
  const roofs = new Set(survey.replace);
  assert.equal(roofs.size, survey.replace.length);
  assert.ok(Object.keys(survey.frontages).every(id => !roofs.has(id)));
});

test('Ameerpet, MGBS and JBS separate the upper and lower tracks through the station', () => {
  for (const [id, high, low, lift] of [
    ['metro-jbs', 'metro-green', 'metro-blue', .85],
    ['metro-ameerpet', 'metro-red', 'metro-blue', .85],
    ['metro-mahatma-gandhi-bus-station', 'metro-green', 'metro-red', .74],
  ]) {
    const station = stations.find(station => station.id === id);
    const [x,z] = station.platforms.find(platform => platform.line === high).p;
    assert.equal(metroTrackLift(high,x,z),lift);
    assert.equal(metroTrackLift(low,x,z),0);
    const ramp=metroTrackLift(high,x+30,z),outside=metroTrackLift(high,x+60,z);
    assert.ok(ramp>0&&ramp<lift);
    assert.equal(outside,0);
  }
});

test('Metro crossings keep the upper deck and supports clear of the lower tracks', () => {
  const lines = transit.routes.filter(route => route.kind === 'metro')
    .map(route => metroGuideway(route, stations, (id, line) => survey.stations[id][line]));
  for (const [upper, lower, x, z] of [
    ['metro-red', 'metro-blue', -206.58, -325.56],
    ['metro-green', 'metro-blue', 355.50, -424.405],
    ['metro-green', 'metro-red', 191.2, 261.6],
    ['metro-green', 'metro-red', 211.485, 268.615],
  ]) {
    assert.equal(lowerGuideway(lines, upper, x, z)?.line, lower);
    assert.ok(metroTrackLift(upper, x, z) >= .8);
    assert.equal(lowerGuideway(lines, lower, x, z), undefined);
  }
  // Sample the entire shared approach, including the bend away from Red.
  const green = lines.find(route => route.id === 'metro-green');
  let samples = 0;
  for (let i = 1; i < green.p.length; i++) {
    const [x,z] = green.p[i-1], [u,v] = green.p[i];
    if (z < 255 || z > 275) continue;
    const steps = Math.ceil(Math.hypot(u-x,v-z)*4);
    for (let j = 0; j < steps; j++) {
      const a = x+(u-x)*j/steps, b = z+(v-z)*j/steps;
      if (!lowerGuideway(lines, green.id, a, b)) continue;
      assert.ok(metroTrackLift(green.id, a, b) >= .74);
      samples++;
    }
  }
  assert.ok(samples > 110);
});

test('Begumpet retains its own 3,230-metre runway and displaced thresholds', () => {
  const [west,east] = begumpet.runway;
  const length = Math.hypot(east[0]-west[0],east[1]-west[1]);
  assert.ok(Math.abs(length*10-3230) < 2);
  assert.ok(west[0] < begumpet.thresholds[0][0] && begumpet.thresholds[0][0] < begumpet.thresholds[1][0]);
  assert.ok(begumpet.thresholds[1][0] < east[0]);
  assert.ok(begumpet.taxiways.length > 15 && begumpet.aprons.length > 3 && begumpet.terminals.length === 1);
});

test('all three guideways pass through their level platforms and clear both cabs at terminals', () => {
  const profile = (id, line) => survey.stations[id][line];
  const level = metroGrade(stations, (x, z) => x * .1 + z * .2);
  let platforms = 0;
  for (const route of transit.routes.filter(r => r.kind === 'metro')) {
    const {p, stops} = metroGuideway(route, stations, profile);
    const distances = [0];
    for (let i = 1; i < p.length; i++) {
      const [x,z] = p[i], [a,b] = p[i - 1];
      const step = Math.hypot(x - a, z - b);
      assert.ok(step > 0);
      distances.push(distances.at(-1) + step);
      if (i + 1 < p.length) {
        const [u,v] = p[i + 1];
        const turn = Math.atan2((x-a)*(v-z)-(z-b)*(u-x), (x-a)*(u-x)+(z-b)*(v-z));
        assert.ok(Math.abs(turn) < Math.PI / 15, route.id);
      }
    }
    for (const {id, at, surveyAt} of stops) {
      const {p:[x,z],heading} = stations.find(s => s.id === id).platforms.find(f => f.line === route.id);
      const [length,,offset] = profile(id, route.id);
      const [u,v] = p[distances.findIndex(d => Math.abs(d - at) < .0001)];
      assert.ok(Math.hypot(u-x-Math.sin(heading)*offset, v-z-Math.cos(heading)*offset) < .01, id);
      assert.equal(surveyAt, route.stops.find(s => s.id === id).at);
      assert.ok(Math.min(at, distances.at(-1)-at) > length/2, id);
      assert.equal(level(route.id, u, v), level(route.id, x, z), id);
      platforms++;
    }
  }
  assert.equal(platforms, 59);
});

test('train numbers stay unique in service and follow the same set through a turnback', async () => {
  const timetable = await load('public/data/metro-timetable.json');
  const turns = metroTurnPlan(timetable);
  const numbers = metroSetNumbers(timetable, turns);
  let paired = 0;
  for (const service of Object.keys(timetable.services)) {
    const busyUntil = new Map(), handoffs = new Map();
    const trips = Object.values(timetable.routes).flatMap(lines => lines.flatMap(d => d.byService[service] ?? []))
      .sort((a,b) => a.start - b.start);
    for (const trip of trips) {
      const plan = turns.get(trip), number = numbers.get(trip);
      assert.match(number, /^(0[1-9]|[1-4]\d|5[0-7])$/);
      assert.ok((busyUntil.get(number) ?? 0) <= trip.start, number);
      if (plan?.outbound) {
        assert.equal(number, handoffs.get(plan.outbound));
        paired++;
      }
      if (plan?.inbound) handoffs.set(plan.inbound, number);
      busyUntil.set(number, plan?.inbound?.departure ?? trip.start + trip.stops.at(-1)[0] + 8);
    }
  }
  assert.ok(paired > 0);
});

test('Srikara links resolve to RTC Cross Roads and the old station frontage has no hospital sign',async()=>{
  const sites=await load('src/metro-nearby-index.json');
  const models=await load('src/metro-nearby-survey.json');
  const site=sites.find(s=>s.id==='srikara-secunderabad');
  assert.match(site.name,/RTC Cross Roads/);
  assert.ok(Math.hypot(site.pin[0]-332.09,site.pin[1]+43.06)<.5);
  assert.ok(!Object.values(survey.frontages).some(([, ,name])=>/srikara/i.test(name)));
  const owned=new Set();
  for(const id of [site.id,'archana-arcade','amsri-central-court','railway-officers-rest-house','ranjit-residency']){
    const place=sites.find(s=>s.id===id),model=models.find(s=>s.id===id);
    assert.deepEqual(place.parts,model.parts.map(part=>[part.id,part.h]));
    for(const [key] of place.parts){
      assert.ok(!owned.has(key));
      owned.add(key);
    }
  }
});

test('metro street frontages own their footprints and open towards the selected facade',async()=>{
  const sites=await load('src/metro-nearby-index.json');
  const models=await load('src/metro-nearby-survey.json');
  const {SiteArt}=await loadSource('site-model-kit');
  const {metroNearbyBuilders}=await loadSource('metro-nearby-models');
  const {citySites}=await loadSource('city-site-places');
  const {pointInPolygon}=await import('../src/geo.mjs');
  const blocks=models.filter(m=>m.parts.some(p=>p.street));
  // Both Prakash Nagar frontages now have their own identity.
  const {places}=await loadSource('places');
  const {metroNearbyLinks}=await loadSource('metro-nearby-places');
  for(const [id,prefix] of [['the-manohar-begumpet','106095f4'],['venus-plaza-begumpet','bc8082de']]){
    assert.deepEqual(citySites.filter(s=>s.footprintIds.some(f=>f.startsWith(prefix))).map(s=>s.id),[id]);
    assert.equal(places.filter(p=>p.id===id).length,1);
    assert.ok(metroNearbyLinks['prakash-nagar'].includes(id));
  }
  for(const {id,parts} of blocks){
    const site=sites.find(s=>s.id===id);
    assert.deepEqual(site.parts,parts.map(p=>[p.id,p.h]),id);
    for(const part of parts){
      assert.equal(sites.filter(s=>s.parts.some(([key])=>key===part.id)).length,1,id);
    }
    const {p,street:{face}}=parts[0];
    const a=p[face],b=p[(face+1)%p.length];
    assert.ok(site.front.every((v,i)=>Math.abs(v-(a[i]+b[i])/2)<.001),id);
    const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]},14);
    for(const _ of metroNearbyBuilders['metro-nearby:'+id](art)){}
    if(parts[0].street.design){
      assert.equal(places.filter(p=>p.id===id).length,1,id);
      for(const ref of [...parts.map(p=>p.id),...site.replaces??[]]){
        assert.deepEqual(citySites.filter(s=>s.footprintIds.includes(ref)).map(s=>s.id),[id],ref);
      }
      assert.ok(art.pedestrianRoutes?.length>=parts.length,id);
      for(const [i,part] of parts.entries()){
        const route=art.pedestrianRoutes[i];
        assert.ok(route.speed>0&&route.count>0,id);
        const [a,b]=route.path;
        for(let step=0;step<=10;step++){
          const [x,z]=a.map((v,k)=>v+(b[k]-v)*step/10);
          assert.ok(pointInPolygon(x,z,part.p),id+' pedestrian outside the lot');
        }
      }
    }
    const group=art.finish({value:1});
    let vertices=0;
    group.traverse(child=>{
      if(!child.isMesh)return;
      const pos=child.geometry.attributes.position;
      assert.ok(pos.array.every(Number.isFinite),id);
      vertices+=pos.count;
      child.geometry.dispose();
      child.material.dispose();
    });
    assert.ok(vertices>0,id);
  }
});

test('metro neighbourhoods have one label, one footprint owner and a street-facing focus',async()=>{
  const {citySites}=await loadSource('city-site-places');
  const {places,nearbyStationLandmarks}=await loadSource('places');
  const {walls}=await loadSource('hitec-facade');
  const {siteModules}=await loadSource('city-site-models');
  const stationIds=new Set(stations.map(s=>s.id));
  const plans={};
  for(const prefix of ['metro-street','east-metro','west-metro','blue-metro']){
    plans[prefix]=await load('src/'+prefix+(prefix==='blue-metro'?'-plan':'-plans')+'.json');
  }
  const ids=new Map();
  for(const site of citySites)for(const ref of site.footprintIds)ids.set(ref,(ids.get(ref)??0)+1);
  for(const site of citySites){
    const [prefix,key]=site.key.split(':');
    if(!Object.hasOwn(plans,prefix))continue;
    const {shell,front,site:lot,gate}=plans[prefix][key];
    const face=walls(null,shell)[front];
    const {id,angle}=site;
    assert.ok(Math.sin(angle)*face.nx+Math.cos(angle)*face.nz>.45,id+' focus behind facade');
    assert.equal(places.filter(p=>p.id===id).length,1,id);
    const links=nearbyStationLandmarks[id]??[];
    assert.ok(links.some(s=>stationIds.has(s)&&nearbyStationLandmarks[s].includes(id)),id);
    for(const ref of site.footprintIds){
      assert.equal(ids.get(ref),1,id);
      assert.ok(!survey.frontages[ref],id);
    }
    const [models]=await siteModules(site);
    assert.equal(typeof models.builders[site.key],'function',id);
    if(id==='canara-bank-narayanaguda'){
      assert.ok(face.nz<-.9);
      assert.ok(lot[gate][1]<site.center[1]&&lot[(gate+1)%lot.length][1]<site.center[1]);
    }
  }
});

test('Keshav Memorial shares its artwork, owns its grounds and retains the east driveway',async()=>{
  const {gunzipSync}=await import('node:zlib');
  const {pointInPolygon}=await import('../src/geo.mjs');
  const {requestedLandmarks}=await loadSource('requested-landmark-places');
  const {citySites}=await loadSource('city-site-places');
  const {kmitAccess}=await loadSource('kmit-grounds');
  const campus=requestedLandmarks.find(s=>s.id==='kmit-narayanaguda');
  const {parts,grounds}=(await load('src/requested-landmark-footprints.json')).kmit;
  const tile=async folder=>JSON.parse(gunzipSync(await readFile(new URL(
    '../public/data/'+folder+'/1_0.json.gz',import.meta.url))).toString());
  const {buildings}=await tile('buildings');
  for(const {p} of parts)assert.ok(p.every(([x,z])=>pointInPolygon(x,z,grounds)));
  for(const b of buildings){
    if(!b.p.some(([x,z])=>x>261&&x<285&&z>69&&z<95&&pointInPolygon(x,z,grounds)))continue;
    assert.ok(campus.footprintIds.includes(b.id),'unclaimed campus building '+b.id);
  }
  for(const id of ['kmics-narayanaguda','keshav-memorial-law-college','sardar-patel-auditorium']){
    const spot=citySites.find(s=>s.id===id);
    assert.equal(spot.artworkSiteId,campus.id);
    assert.ok(pointInPolygon(...spot.center,grounds));
  }
  const {roads}=await tile('tiles');
  const kept=roads.flatMap(kmitAccess);
  assert.equal(kept.length,roads.length-6);
  const east=kept.find(r=>r.p.at(-1)[0]===284.23&&r.p.at(-1)[1]===89.52);
  assert.deepEqual(east.p[0],[280.12,84.3]);
  for(const r of roads)if(r.k!=='service')assert.equal(kmitAccess(r),r);
});

test('KMEC and NGIT replace only their own infill, lanes and sports grounds',async()=>{
  const {gunzipSync}=await import('node:zlib');
  const {pointInPolygon}=await import('../src/geo.mjs');
  const {citySites}=await loadSource('city-site-places');
  const {engineeringGrounds, collegeLane, collegePitch}=await loadSource('kmit-grounds');
  const campus=citySites.find(s=>s.id==='keshav-memorial-engineering-college');
  const ngit=citySites.find(s=>s.id==='neil-gogte-institute-of-technology');
  assert.equal(ngit.artworkSiteId,campus.id);
  assert.ok(Math.cos(ngit.angle)<-.95&&Math.cos(campus.angle)>.95);
  const readTile=async folder=>JSON.parse(gunzipSync(await readFile(new URL(
    '../public/data/'+folder+'/8_0.json.gz',import.meta.url))).toString());
  const {buildings}=await readTile('buildings');
  const within=buildings.filter(b=>b.p.some(([x,z])=>pointInPolygon(x,z,engineeringGrounds)));
  assert.deepEqual(new Set(campus.footprintIds),new Set(within.map(b=>b.id)));
  const {roads,parks}=await readTile('tiles');
  assert.equal(roads.filter(collegeLane).length,13);
  assert.equal(parks.filter(collegePitch).length,3);
  const approach=roads.find(r=>r.k==='residential'&&r.p.some(([x,z])=>x===1672.3&&z===108.24));
  assert.ok(approach&&!collegeLane(approach));
});

test('Begumpet entrances face the approach shown on selection',async()=>{
  const {greenlandsPlaces}=await loadSource('greenlands-places');
  const {greenlandsBlock}=await loadSource('greenlands-models');
  const {SiteArt}=await loadSource('site-model-kit');
  for(const [key,caption] of Object.entries({
    manohar:'THE MANOHAR',fernHotel:'THE FERN',meridianPlaza:'Bank of Baroda',
    lalBungalowCorner:'ASHOKA JEWELLERS',lakshmiNivas:'Country Oven',
    shantibagh:'SHANTIBAGH',begumpetCghs:'CGHS',
  })){
    const site=greenlandsPlaces[key];
    const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]},14);
    for(const _ of greenlandsBlock(art,key,site.footprintHeights[0])){}
    const sign=art.signs.find(s=>s.caption===caption);
    assert.ok(sign,caption);
    const {a,b}=sign,dx=b[0]-a[0],dz=b[2]-a[2];
    const alignment=(dx*Math.cos(site.angle)-dz*Math.sin(site.angle))/Math.hypot(dx,dz);
    assert.ok(alignment>.35,caption+' faces away from the camera');
    if(key==='manohar'){
      assert.ok(dx>0&&dz>0&&a[1]>1,'raised southwest porch');
      assert.equal(art.signs.filter(s=>s.caption===caption).length,2,'separate boundary sign');
    }
    art.dispose();
  }
});
