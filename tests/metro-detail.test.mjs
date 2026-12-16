import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { metroGuideway } from '../src/metro-guideway.ts';
import { metroSetNumbers, metroTurnPlan } from '../src/metro-time.ts';
import { metroGrade, metroTrackLift } from '../src/metro-track-height.ts';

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

test('Ameerpet and MGBS separate the upper and lower tracks through the station', () => {
  for (const [id, high, low, lift] of [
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
