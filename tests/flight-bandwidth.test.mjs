import assert from 'node:assert/strict';
import {test} from 'node:test';
import {unproject} from '../src/geo.mjs';
import {flightBufferStart,flightPlaybackTime, flightPoseBetween, observeFlight} from '../src/flight-motion.ts';
import {flightPollSchedule,flightRefreshDelay} from '../src/flight-reader.ts';
import {GET as readFlight} from '../api/live-flights.mjs';
import {GET as readRoute} from '../api/flight-route.mjs';

function isolateProviders(t){
  for(const name of ['ADSB_FI_ENABLED','AIRLABS_API_KEY','FLYITALY_ADSB_API_KEY','FLIGHT_CACHE_CONVEX_SITE_URL']){
    const old=process.env[name];
    delete process.env[name];
    t.after(()=>{if(old===undefined)delete process.env[name];else process.env[name]=old;});
  }
}

test('City caps rapid refreshes and extends only fresh offscreen polling',()=>{
  assert.deepEqual(flightPollSchedule(100,1_500,0,0,40_000),
    {tracking:1_600,visible:6_100,offscreen:36_100});
  assert.deepEqual(flightPollSchedule(100,12_200,0,0,35_000),
    {tracking:12_300,visible:12_300,offscreen:24_100});
  assert.equal(flightPollSchedule(100,1_500,0,0,0).offscreen,24_100);
});

test('all polling modes respect the feed deadline and backoff',()=>{
  for(const schedule of [flightPollSchedule(0,90_000,0,0,42_000),flightPollSchedule(0,0,1,90_000,42_000)]){
    assert.deepEqual(schedule,{tracking:90_000,visible:90_000,offscreen:90_000});
  }
  assert.equal(flightPollSchedule(0,12_000,55,0,0).tracking,120_000);
  assert.equal(flightPollSchedule(0,0,2,0,42_000).offscreen,24_000);
});

test('browsers can reuse route and trail responses for the existing edge lifetime',async t=>{
  isolateProviders(t);
  process.env.AIRLABS_API_KEY='mock';
  t.mock.method(globalThis,'fetch',async()=>Response.json({response:{
    flight_icao:'TEST123',dep_iata:'HYD',arr_iata:'BOM',
  }}));
  const route=await readRoute(new Request('https://example.test/api/flight-route?callsign=TEST123'));
  const trace=await readFlight(new Request('https://example.test/api/live-flights?track=abcdef'));
  for(const [response,lifetime] of [[route,300],[trace,60]]){
    assert.equal(response.headers.get('Cache-Control'),`public, max-age=${lifetime}`);
    assert.equal(response.headers.get('Vercel-CDN-Cache-Control'),`public, s-maxage=${lifetime}`);
  }
  const bad=await readFlight(new Request('https://example.test/api/live-flights?track=invalid'));
  assert.equal(bad.headers.get('Cache-Control'),'no-store');
});

test('buffer builds while moving and does not rewind at a new fix',()=>{
  const start=100_000;
  assert.equal(flightPlaybackTime(start,start,start),start);
  assert.equal(flightPlaybackTime(start,start,start-30_000),start-14_000);
  let prior=start;
  for(let dt=100;dt<=80_000;dt+=100){
    const now=flightPlaybackTime(start+dt,start,start);
    assert.ok(now-prior>=75&&now-prior<=100);
    prior=now;
  }
  assert.equal(prior,start+80_000-14_000);
});

test('airborne interpolation passes through fixes and matches the turn at a report boundary',()=>{
  function track(x,z,heading,observedAt){
    const [lon,lat]=unproject(x,z);
    return observeFlight({lon,lat,observedAt,heading,ground:false,altitudeMeters:5000,speedKnots:240,
      id:'abcdef',callsign:'TEST123',aircraftType:'B738'},undefined,[],540);
  }
  const a=track(0,0,75,0),b=track(144,0,105,12000),c=track(268,72,135,24000);
  const left=flightPoseBetween(a,b,11999),right=flightPoseBetween(b,c,12000);
  assert.ok(Math.hypot(left.x-right.x,left.z-right.z)<.02);
  assert.ok(Math.hypot(left.dx-right.dx,left.dz-right.dz)<.001);
  assert.ok(flightPoseBetween(a,b,6000).z<0);
  assert.equal(flightPoseBetween(a,b,12000),undefined);
  assert.equal(flightBufferStart([a,b,c]),0);
  assert.equal(flightBufferStart([a,b,c,track(325,97,132,120000)]),120000);
  assert.equal(flightBufferStart([a,b,track(1850,97,132,24000)]),24000);
});

test('a short edge TTL does not trigger redundant requests before the provider deadline',()=>{
  const headers=new Headers({'X-Flight-Next-Check':'50','X-Flight-Refresh-In':'6'});
  assert.equal(flightRefreshDelay(headers,12_000,3000),47_200);
  assert.equal(flightRefreshDelay(headers,12_000,55_000),5000);
  headers.delete('X-Flight-Next-Check');
  assert.equal(flightRefreshDelay(headers,12_000,2000),4200);
  assert.equal(flightRefreshDelay(new Headers(),12_000,0),12_200);
});

test('a stalled provider body cannot lock concurrent live requests',async t=>{
  isolateProviders(t);
  process.env.ADSB_FI_ENABLED='false';
  const {GET}=await import('../api/live-flights.mjs?hung-body');
  t.mock.timers.enable({apis:['setTimeout']});
  const fetcher=t.mock.method(globalThis,'fetch',async()=>({ok:true,status:200,json:()=>new Promise(()=>{})}));
  const pending=Promise.all([GET(),GET()]);
  await new Promise(resolve=>setImmediate(resolve));
  t.mock.timers.tick(2301);
  const results=await pending;
  assert.equal(fetcher.mock.callCount(),1);
  assert.ok(fetcher.mock.calls[0].arguments[1].signal.aborted);
  for(const result of results){
    assert.ok(result.status>=500);
    assert.ok(Number(result.headers.get('Retry-After'))>0);
  }
});
