import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { metroTrackLift } from '../src/metro-track-height.ts';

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
