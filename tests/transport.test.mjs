import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseAirLabsRoute } from '../api/flight-route.mjs';
import { flightRefreshSeconds, parseAirLabsSnapshot, parseFlightSnapshot, parseFlightTrace } from '../api/live-flights.mjs';
import { flightOpacity, flightPose, flightPoseBetween, flightTrackArea, observeFlight } from '../src/flight-motion.ts';
import { unproject } from '../src/geo.mjs';
import { assignMetroSlots, getActiveMetro, metroKey, scheduledDistance } from '../src/metro-time.ts';

const metro = JSON.parse(readFileSync(new URL('../public/data/metro-timetable.json', import.meta.url), 'utf8'));

test('ADS-B observations retain position timestamps and remove stale or invalid rows', () => {
  const now = Date.parse('2026-11-30T04:30:00Z');
  const groundFlight = { hex: '800001', lat: 17.24, lon: 78.43, seen_pos: 7, alt_baro: 'ground', r: 'VT-XXX' };
  const airborne = { hex: '800002', lat: 17.34, lon: 78.45, seen_pos: 3, alt_baro: 3000, alt_geom: 3100, geom_rate: -640, flight: ' ABC116 ', t: 'A20N', track: 90, gs: 200 };
  const result = parseFlightSnapshot({ now: now / 1000, ac: [
    groundFlight, airborne, { ...airborne, seen_pos: 21 }, { ...airborne, hex: '800003', seen_pos: 61 },
    { ...airborne, hex: '800004', lat: null }, { ...airborne, hex: '800005', alt_baro: null, alt_geom: null },
  ] }, now);
  assert.equal(result.observedAt, now);
  assert.equal(result.flights.length, 2);
  assert.equal(result.flights[0].observedAt, now - 7000);
  assert.equal(result.flights[0].ground, true);
  assert.ok(!('registration' in result.flights[0]) && !('r' in result.flights[0]));
  assert.equal(result.flights[1].observedAt, now - 3000);
  assert.equal(result.flights[1].altitudeMeters, 945);
  assert.equal(result.flights[1].verticalRateFpm, -640);
  assert.equal(result.flights[1].callsign, 'ABC116');
  assert.throws(() => parseFlightSnapshot({ now: (now - 500_000) / 1000, ac: [] }, now), /out of date/);
});

test('ADS-B refresh cadence stays within the configured provider quota', () => {
  assert.equal(flightRefreshSeconds(undefined,7200),173);
  assert.equal(flightRefreshSeconds('configured',''),173);
  assert.equal(flightRefreshSeconds('configured',1000),87);
  assert.equal(flightRefreshSeconds('configured',7200),12);
});

test('flight tracks distinguish observed landing roll, taxi and parked phases', () => {
  const field=flightTrackArea({
    runways:[{p:[[0,0],[300,0]],width:4.5}],taxiways:[[[20,8],[50,8]]],
    aprons:[[[15,6],[55,6],[55,15],[15,15],[15,6]]],
  });
  const flight=(x,z,values={})=>{
    const [lon,lat]=unproject(x,z);
    return {id:'000001',lon,lat,ground:false,callsign:null,aircraftType:null,observedAt:10_000,
      speedKnots:125,heading:90,altitudeMeters:640,verticalRateFpm:-620,...values};
  };
  const final=flight(-62,.82),track=observeFlight(final,undefined,[field],530);
  assert.equal(track.phase,'Final approach');
  assert.ok(flightPose(track,18_000).agl<track.height);
  assert.ok(flightPose(track,80_000).agl>0);
  const landed=flight(8,.35,{ground:true,observedAt:24_000});
  assert.equal(observeFlight(landed,final,[field],530).phase,'Landing roll');
  assert.equal(observeFlight(landed,undefined,[field],530).phase,'Runway movement');
  const taxi=observeFlight(flight(49.1,8.2,{ground:true,speedKnots:14}),undefined,[field],530);
  assert.equal(taxi.phase,'Taxiing');
  const pose=flightPose(taxi,90_000);
  assert.equal(pose.agl,0);
  assert.ok(Math.abs(pose.z-8.2)<.001&&pose.x<50);
  assert.equal(observeFlight(flight(35,8.2,{ground:true,speedKnots:0}),undefined,[field],530).phase,'Parked');
});

test('Metro uses date-aware IST weekday and weekend schedules from all three lines', () => {
  assert.equal(metro.meta.source, 'Contains data provided by Hyderabad Metro Rail Ltd.');
  assert.equal(Object.keys(metro.routes).length, 3);
  const monday = getActiveMetro(metro, Date.parse('2026-11-30T08:30:00+05:30'));
  const sunday = getActiveMetro(metro, Date.parse('2026-11-29T08:30:00+05:30'));
  assert.equal(monday.size, 6);
  for (const route of Object.keys(metro.routes)) {
    assert.ok(monday.get(metroKey(route, 1))?.length);
    assert.ok(monday.get(metroKey(route, -1))?.length);
  }
  assert.notDeepEqual(monday.get('metro-blue:1').map(({ trip }) => trip.start), sunday.get('metro-blue:1').map(({ trip }) => trip.start));
  const closed = getActiveMetro(metro, Date.parse('2026-11-30T03:30:00+05:30'));
  assert.ok([...closed.values()].every(group => group.length === 0));
  assert.equal(getActiveMetro(metro, Date.parse('2031-11-30T08:30:00+05:30')), undefined);
});

test('Metro interpolation observes platform dwell and supports post-midnight trips', () => {
  const now = Date.parse('2026-11-30T00:03:00+05:30');
  const friday = { start: '20261129', end: '20261129', days: [1, 0, 0, 0, 0, 0, 0] };
  const trip = { start: 86400, stops: [[0, 0, 15], [120, 240, 60], [360, 360, 120]] };
  const overnight = { meta: metro.meta, services: { late: friday }, routes: { test: [{ direction: 1, byService: { late: [trip] } }] } };
  const active = getActiveMetro(overnight, now).get('test:1');
  assert.equal(active.length, 1);
  assert.equal(scheduledDistance(active[0], now - 120_000), 37.5);
  assert.equal(scheduledDistance(active[0], now), 60);
  assert.equal(scheduledDistance(active[0], now + 120_000), 90);
});

test('a departing or arriving Metro trip does not move existing trips to other render slots', () => {
  const first = { trip: { start: 10, stops: [[0, 0, 0]] }, epochSeconds: 0 };
  const second = { trip: { start: 20, stops: [[0, 0, 0]] }, epochSeconds: 0 };
  const third = { trip: { start: 30, stops: [[0, 0, 0]] }, epochSeconds: 0 };
  const slots = [undefined, undefined, undefined];
  assignMetroSlots(slots, [first, second]);
  assert.deepEqual(slots, [first, second, undefined]);
  assignMetroSlots(slots, [{ ...second }, third]);
  assert.deepEqual(slots, [third, second, undefined]);
  assignMetroSlots(slots, [{ ...second, epochSeconds: 86400 }, third]);
  assert.equal(slots[0], third);
  assert.equal(slots[1].epochSeconds, 86400);
});

test('concurrent clients share one request per feed and receive one marker per aircraft', async context => {
  const saved = Object.fromEntries(['ADSB_FI_ENABLED','ADSB_LOL_API_KEY'].map(key=>[key,process.env[key]]));
  delete process.env.ADSB_LOL_API_KEY;
  process.env.ADSB_FI_ENABLED='true';
  context.after(()=>{
    for(const [key,value] of Object.entries(saved)){
      if(value===undefined)delete process.env[key];
      else process.env[key]=value;
    }
  });
  let fastHasFix = true;
  const fetch = context.mock.method(globalThis,'fetch',async url => Response.json({
    now:Date.now(),ac:fastHasFix||new URL(url).hostname==='api.adsb.lol'?
      [{hex:'a00000',lat:17.42,lon:78.46,seen_pos:1,alt_baro:4200}]:[],
  }));
  const fast = await import('../api/live-flights.mjs?test=fast');
  const [first, second] = await Promise.all([fast.GET(), fast.GET()]);
  assert.equal((await first.json()).flights.length,1);
  assert.equal((await second.json()).refreshSeconds,12);
  assert.equal(fetch.mock.callCount(),2);
  fastHasFix=false;
  const fallback = await import('../api/live-flights.mjs?test=fallback');
  const result=await (await fallback.GET()).json();
  assert.equal(result.source,'adsb.lol');
  assert.equal(result.flights.length,1);
  assert.equal(fetch.mock.callCount(),4);
});

test('successive fresh fixes provide a course for a moving aircraft with missing heading', () => {
  const observation=(x,time)=>{
    const [lon,lat]=unproject(x,0);
    return {id:'a00000',lon,lat,ground:false,callsign:null,aircraftType:'A20N',observedAt:time,
      speedKnots:null,heading:null,altitudeMeters:4100};
  };
  const report=observation(100,20_000),prior=observation(0,10_000);
  const track=observeFlight(report,prior,[],530);
  const predicted=flightPose(track,25_000);
  assert.ok(predicted.moving && predicted.estimated);
  assert.ok(predicted.x>149.9 && Math.abs(predicted.z)<.001);
  assert.ok(flightPose(track,300_000).held);
});

test('the renderer interpolates a landing only after an airborne and ground fix',()=>{
  const field=flightTrackArea({runways:[{p:[[0,0],[300,0]],width:4.5}],taxiways:[],aprons:[]});
  for(const [x,heading,sign] of [[-40,90,1],[340,270,-1]]){
    const report=(at,across,ground,observedAt)=> {
      const [lon,lat]=unproject(at,across);
      return {id:'000057',lon,lat,ground,callsign:null,aircraftType:null,observedAt,
        speedKnots:130,heading,altitudeMeters:ground?530:568,verticalRateFpm:ground?null:-650};
    };
    const first=report(x,.63,false,10_000);
    const final=observeFlight(first,undefined,[field],530);
    assert.equal(final.phase,'Final approach');
    assert.equal(flightPose(final,85_000).ground,false);
    assert.ok(flightPose(final,85_000).agl>0);
    const confirmed=observeFlight(report(sign>0?40:260,.18,true,22_000),first,[field],530);
    const justBefore=flightPoseBetween(final,confirmed,21_999);
    const atTouchdown=flightPose(confirmed,22_000);
    assert.ok(justBefore.interpolated&&!justBefore.ground&&justBefore.agl>0);
    assert.ok(atTouchdown.ground&&atTouchdown.agl===0&&atTouchdown.dx*sign>.99);
    assert.ok(Math.abs(justBefore.x-atTouchdown.x)<.02);
  }
});

test('a surface report never triggers takeoff until an airborne observation arrives',()=>{
  const field=flightTrackArea({runways:[{p:[[0,0],[300,0]],width:4.5}],taxiways:[],aprons:[]});
  const [lon,lat]=unproject(30,.08);
  const runway={id:'a00000',lon,lat,ground:true,callsign:null,aircraftType:'A20N',
    altitudeMeters:null,speedKnots:136,heading:90,observedAt:10_000};
  const first=observeFlight(runway,undefined,[field],530);
  assert.equal(first.phase,'Runway movement');
  assert.equal(flightPose(first,40_000).agl,0);
  assert.equal(flightPose(first,40_000).ground,true);
  const flight=observeFlight({...runway,lon:unproject(95,0)[0],ground:false,altitudeMeters:565,
    speedKnots:152,verticalRateFpm:1100,observedAt:20_000},runway,[field],530);
  const halfway=flightPoseBetween(first,flight,15_000);
  assert.equal(flight.phase,'Taking off');
  assert.ok(halfway.interpolated&&halfway.agl>0&&halfway.agl<35);
});

test('stale positions stop extrapolating and then fade out',()=>{
  const observation=100_000, [lon,lat]=unproject(320,40);
  const track=observeFlight({id:'000001',lat,lon,ground:false,callsign:null,aircraftType:null,
    altitudeMeters:920,heading:80,speedKnots:160,observedAt:observation},undefined,[],540);
  const recent=flightPose(track,observation+6000);
  assert.ok(recent.moving&&recent.x>320);
  const held=flightPose(track,observation+40_000);
  assert.equal(held.x,flightPose(track,observation+30_000).x);
  assert.ok(held.held);
  assert.equal(flightOpacity(track,observation+42_000),1);
  assert.ok(flightOpacity(track,observation+57_000)<flightOpacity(track,observation+50_000));
  assert.equal(flightOpacity(track,observation+60_000),0);
  assert.ok(flightOpacity(track,observation+95_000,true)>0);
  assert.equal(flightOpacity(track,observation+210_000,true),0);
  const parked=observeFlight({...track.report,ground:true,speedKnots:0},undefined,[],540);
  assert.equal(flightOpacity(parked,observation+30_000),1);
  assert.equal(flightOpacity(parked,observation+95_000),0);
});

test('an empty primary feed does not replace a usable cached fallback fix', async context=>{
  let now=1_800_000_000_000;
  let reported=true;
  context.mock.method(Date,'now',()=>now);
  context.mock.method(globalThis,'fetch',async url=>Response.json({
    now,
    ac:reported&&new URL(url).hostname==='api.adsb.lol'
      ? [{hex:'a00022',lat:17.31,lon:78.457,alt_baro:5500,gs:210,track:90,seen_pos:2}]
      : [],
  }));
  const saved={...process.env};
  process.env.FLYITALY_ADSB_API_KEY='test-key';
  process.env.ADSB_FI_ENABLED='false';
  delete process.env.ADSB_LOL_API_KEY;
  context.after(()=>restoreFlightEnv(saved));
  const endpoint=await import('../api/live-flights.mjs?test=retained-fallback');
  const first=await (await endpoint.GET()).json();
  assert.equal(first.source,'adsb.lol');
  now+=36_000;
  const retained=await (await endpoint.GET()).json();
  assert.equal(retained.source,'adsb.lol');
  assert.equal(retained.flights[0].observedAt,first.flights[0].observedAt);
  now+=25_000;
  const aged=await (await endpoint.GET()).json();
  assert.equal(aged.state,'waiting');
  assert.equal(aged.flights[0].observedAt,first.flights[0].observedAt);
  reported=false;
  now+=153_000;
  const empty=await (await endpoint.GET()).json();
  assert.equal(empty.state,'quiet');
  assert.deepEqual(empty.flights,[]);
});

function restoreFlightEnv(saved) {
  for(const key of ['FLYITALY_ADSB_API_KEY','ADSB_FI_ENABLED','ADSB_LOL_API_KEY']){
    if(saved[key]===undefined)delete process.env[key];else process.env[key]=saved[key];
  }
}

test('adsb.lol refreshes faster with quota available and slows when it reaches the reserve', async context=>{
  const saved={...process.env};
  delete process.env.FLYITALY_ADSB_API_KEY;
  process.env.ADSB_FI_ENABLED='false';
  delete process.env.ADSB_LOL_API_KEY;
  context.after(()=>restoreFlightEnv(saved));
  let now=1_800_000_000_000,remaining=450,requests=0;
  context.mock.method(Date,'now',()=>now);
  context.mock.method(globalThis,'fetch',async ()=>{
    requests++;
    return Response.json({
      now, ac:[{hex:'a00022',lat:17.31,lon:78.457+requests*.001,alt_baro:5500,gs:210,track:90,seen_pos:2}],
    },{headers:{'X-RateLimit-Remaining':String(remaining),'X-RateLimit-Reset':'5000'}});
  });
  const endpoint=await import('../api/live-flights.mjs?test=active-refresh');
  const first=await endpoint.GET();
  assert.equal(first.headers.get('X-Flight-Refresh-In'),'12');
  const snapshot=await first.json();
  now+=11_000;
  await endpoint.GET();
  assert.equal(requests,1);
  now+=1000;
  remaining=100;
  const next=await endpoint.GET();
  assert.equal(requests,2);
  assert.equal(next.headers.get('X-Flight-Refresh-In'),'12');
  const {flights,sourceInterval}=await next.json();
  assert.equal(sourceInterval,50);
  assert.ok(flights[0].observedAt>snapshot.flights[0].observedAt);
  assert.equal(flights[0].history[0][4],snapshot.flights[0].observedAt);
  now+=13_000;
  await endpoint.GET();
  assert.equal(requests,2);
});

test('the live endpoint passes over stale fast-feed positions', async context=>{
  const saved=new Map(['ADSB_FI_ENABLED','ADSB_LOL_API_KEY'].map(k=>[k,process.env[k]]));
  process.env.ADSB_FI_ENABLED='true';
  delete process.env.ADSB_LOL_API_KEY;
  context.after(()=>{
    for(const [k,v] of saved)if(v===undefined)delete process.env[k];else process.env[k]=v;
  });
  context.mock.method(globalThis,'fetch',async url=>Response.json({
    now:Date.now(),ac:[{hex:'a00022',lat:17.31,lon:78.457,alt_baro:5500,gs:210,track:90,
      seen_pos:new URL(url).hostname==='opendata.adsb.fi'?38:2}],
  }));
  const endpoint=await import('../api/live-flights.mjs?test=stale-fast');
  const body=await (await endpoint.GET()).json();
  assert.equal(body.source,'adsb.lol');
  assert.ok(Date.now()-body.flights[0].observedAt<5000);
});


test('FlyItaly routes retain observed-history provenance rather than an active flight claim',()=>{
  const now=Date.now();
  const route={from:'VOBL',from_iata:'BLR',to:'VOHS',to_iata:'HYD',count:4,source:'observed'};
  const record={hex:'800010',lat:17.237,lon:78.43,seen_pos:2,alt_baro:'ground',flight:'IGO112 ',route};
  const payload={now:now/1000,ac:[record]};
  const result=parseFlightSnapshot(payload,now,'flyitalyadsb');
  assert.equal(result.flights[0].ground,true);
  assert.deepEqual(result.flights[0].route,{source:'FlyItalyADSB',kind:'usual',number:'IGO112',
    origin:{code:'BLR'},destination:{code:'HYD'}});
  assert.equal(parseFlightSnapshot(payload,now,'adsb.lol').flights[0].route,undefined);
  assert.equal(parseFlightSnapshot({now:now/1000,ac:[{...record,route:{...route,count:0}}]},now,'flyitalyadsb').flights[0].route,undefined);
});

test('current route lookups match the flight and withhold stale or cancelled results',()=>{
  const now=Date.now();
  const flight={flight_iata:'6E112',flight_icao:'IGO112',dep_iata:'BLR',arr_iata:'HYD',
    dep_time_ts:(now-3600_000)/1000,arr_time_ts:(now+1200_000)/1000,status:'en-route'};
  const route=parseAirLabsRoute({response:flight},'IGO112',now);
  assert.deepEqual(route,{source:'AirLabs',kind:'current',number:'6E112',origin:{code:'BLR'},destination:{code:'HYD'}});
  assert.equal(parseAirLabsRoute({response:flight},'IGO111',now),undefined);
  assert.equal(parseAirLabsRoute({response:{...flight,status:'cancelled'}},'IGO112',now),undefined);
  assert.equal(parseAirLabsRoute({response:flight},'IGO112',now+10*3600_000),undefined);
});

test('keyed FlyItaly adds private callsign data and validated selected-aircraft traces',async context=>{
  const saved=new Map(['VERCEL','ADSB_FI_ENABLED','ADSB_LOL_API_KEY','FLYITALY_ADSB_API_KEY'].map(k=>[k,process.env[k]]));
  process.env.VERCEL='1';
  delete process.env.ADSB_FI_ENABLED;
  delete process.env.ADSB_LOL_API_KEY;
  delete process.env.FLYITALY_ADSB_API_KEY;
  context.after(()=>{
    for(const [key,value] of saved)if(value===undefined)delete process.env[key];else process.env[key]=value;
  });
  const now=Date.now();
  const fetch=context.mock.method(globalThis,'fetch',async url=>new URL(url).pathname.includes('/history/')
    ? Response.json({timestamp:Math.floor(Date.now()/1000)-20,trace:[[0,17.43,78.44,3800]]})
    : Response.json({now,ac:[{hex:'800020',lat:17.43,lon:78.46,seen_pos:1,alt_baro:4100}]}));
  const keyless=await import('../api/live-flights.mjs?test=public');
  assert.equal((await (await keyless.GET()).json()).source,'adsb.lol');
  process.env.FLYITALY_ADSB_API_KEY='test-key';
  const supported=await import('../api/live-flights.mjs?test=flyitaly');
  const response=await supported.GET();
  const body=await response.json();
  assert.equal(body.source,'flyitalyadsb');
  assert.equal(body.sourceInterval,12);
  assert.equal(fetch.mock.calls[1].arguments[1].headers['x-api-key'],'test-key');
  assert.equal(new URL(fetch.mock.calls[1].arguments[0]).searchParams.get('with'),'route');
  assert.ok(!JSON.stringify(body).includes('test-key'));
  const trace=hex=>supported.GET(new Request('http://localhost/api/live-flights?track='+hex));
  assert.deepEqual((await (await trace('800021')).json()).history,[]);
  assert.equal(fetch.mock.callCount(),3);
  const [left,right]=await Promise.all([trace('800020'),trace('800020')]);
  assert.equal((await left.json()).history.length,1);
  assert.equal((await right.json()).history[0][0],78.44);
  assert.equal(fetch.mock.callCount(),4);
});

test('a partial coverage outage is waiting, even if another provider reports an empty sky',async context=>{
  const saved={...process.env};
  process.env.FLYITALY_ADSB_API_KEY='test-key';
  process.env.ADSB_FI_ENABLED='false';
  delete process.env.AIRLABS_POSITION_INTERVAL_SECONDS;
  context.after(()=>{
    restoreFlightEnv(saved);
    if(saved.AIRLABS_POSITION_INTERVAL_SECONDS!==undefined)process.env.AIRLABS_POSITION_INTERVAL_SECONDS=saved.AIRLABS_POSITION_INTERVAL_SECONDS;
  });
  context.mock.method(globalThis,'fetch',async url=>new URL(url).hostname==='api.adsb.lol'
    ? new Response(null,{status:429,headers:{'Retry-After':'600'}})
    : Response.json({now:Date.now(),ac:[]}));
  const endpoint=await import('../api/live-flights.mjs?test=partial-outage');
  const response=await endpoint.GET();
  const snapshot=await response.json();
  assert.equal(snapshot.state,'waiting');
  assert.equal(snapshot.flights.length,0);
  assert.ok(snapshot.refreshSeconds<=12);
  assert.ok(snapshot.serverTime>=snapshot.observedAt);
});

test('AirLabs backup uses position timestamps and units and ignores scheduled or landed rows',()=>{
  const now=1_800_000_000_000;
  const flight={hex:'800022',lat:17.35,lng:78.44,alt:3700,dir:180,speed:370.4,updated:(now-3200)/1000,
    status:'en-route',flight_icao:'IGO202',flight_iata:'6E202',dep_iata:'BLR',arr_iata:'HYD',aircraft_icao:'A20N'};
  const snapshot=parseAirLabsSnapshot({response:[
    flight,{...flight,hex:'800023',status:'landed'},{...flight,hex:'800024',updated:(now-65_000)/1000},
  ]},now);
  assert.equal(snapshot.flights.length,1);
  assert.equal(snapshot.flights[0].observedAt,now-3200);
  assert.equal(snapshot.flights[0].altitudeMeters,3700);
  assert.ok(Math.abs(snapshot.flights[0].speedKnots-200)<.001);
  assert.equal(snapshot.flights[0].route.destination.code,'HYD');
});

test('historical breadcrumbs retain only recent observed points near Hyderabad',()=>{
  const now=Date.now(),timestamp=Math.floor(now/1000)-480;
  const trace=[
    [10,17.3,78.45,9000],[230,17.3,78.6,4000],[285,17.3,78.45,null],
    [330,15.7,78.6,3800],[450,17.27,78.45,2600],[460,17.24,78.43,'ground'],
    [510,17.24,78.43,1800],
  ];
  const fixes=parseFlightTrace({timestamp,trace},now);
  assert.deepEqual(fixes,[
    [78.6,17.3,1219,false,(timestamp+230)*1000],
    [78.45,17.27,792,false,(timestamp+450)*1000],
    [78.43,17.24,null,true,(timestamp+460)*1000],
  ]);
});

test('AirLabs lookup is optional and shares concurrent requests by callsign',async context=>{
  const saved=process.env.AIRLABS_API_KEY;
  delete process.env.AIRLABS_API_KEY;
  context.after(()=>{
    if(saved===undefined)delete process.env.AIRLABS_API_KEY;
    else process.env.AIRLABS_API_KEY=saved;
  });
  const fetch=context.mock.method(globalThis,'fetch',async()=>Response.json({response:{
    flight_iata:'6E112',flight_icao:'IGO112',dep_iata:'BLR',arr_iata:'HYD',status:'en-route',
  }}));
  const {GET}=await import('../api/flight-route.mjs?test=optional');
  const request=callsign=>new Request('http://localhost/api/flight-route?'+new URLSearchParams({callsign}));
  assert.deepEqual(await (await GET(request('IGO112'))).json(),{route:null});
  assert.equal(fetch.mock.callCount(),0);
  process.env.AIRLABS_API_KEY='test-key';
  const [a,b]=await Promise.all([GET(request('IGO112')),GET(request('IGO112'))]);
  assert.equal((await a.json()).route.destination.code,'HYD');
  assert.equal((await b.json()).route.origin.code,'BLR');
  assert.equal(fetch.mock.callCount(),1);
  assert.equal(new URL(fetch.mock.calls[0].arguments[0]).searchParams.get('flight_icao'),'IGO112');
  assert.equal((await GET(request('Z'))).status,400);
});
