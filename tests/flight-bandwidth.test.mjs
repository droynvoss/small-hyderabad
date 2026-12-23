import assert from 'node:assert/strict';
import {test} from 'node:test';
import {flightPollSchedule} from '../src/flight-reader.ts';
import {GET as readFlight} from '../api/live-flights.mjs';
import {GET as readRoute} from '../api/flight-route.mjs';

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
  assert.equal(flightPollSchedule(0,0,2,0,42_000).offscreen,24_000);
});

test('browsers can reuse route and trail responses for the existing edge lifetime',async t=>{
  for(const name of ['AIRLABS_API_KEY','FLYITALY_ADSB_API_KEY','FLIGHT_CACHE_CONVEX_SITE_URL']){
    const old=process.env[name];
    delete process.env[name];
    t.after(()=>{if(old===undefined)delete process.env[name];else process.env[name]=old;});
  }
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
