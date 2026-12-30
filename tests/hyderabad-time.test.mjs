import test from 'node:test';
import assert from 'node:assert/strict';
import { hyderabadClock, hyderabadLight, solarLighting } from '../src/hyderabad-time.mjs';

test('Hyderabad sunlight follows the local dawn, afternoon and evening', () => {
  assert.equal(hyderabadLight(new Date('2026-12-01T00:10:00Z')), 'night');
  assert.equal(hyderabadLight(new Date('2026-12-01T06:10:00Z')), 'day');
  assert.equal(hyderabadLight(new Date('2026-12-01T12:10:00Z')), 'sunset');
  assert.equal(hyderabadLight(new Date('2026-12-01T18:10:00Z')), 'night');
});

test('the local-time display uses Hyderabad time regardless of the viewer', () => {
  assert.match(hyderabadClock.resolvedOptions().timeZone, /^(Asia\/Kolkata|Asia\/Calcutta)$/);
  const parts = hyderabadClock.formatToParts(new Date('2026-12-01T12:34:00Z'));
  assert.equal(parts.find(p => p.type === 'hour')?.value, '06');
  assert.equal(parts.find(p => p.type === 'minute')?.value, '04');
});

test('solar events follow the Hyderabad calendar at the local midnight boundary', () => {
  const lastOfDay=solarLighting('auto',new Date('2026-12-01T18:29:59Z'));
  const nextDay=solarLighting('auto',Date.parse('2026-12-01T18:30:00Z'));
  assert.match(lastOfDay.sunrise.toISOString(),/^2026-12-01T00:59:/);
  assert.match(lastOfDay.sunset.toISOString(),/^2026-12-01T12:10:/);
  assert.match(nextDay.sunrise.toISOString(),/^2026-12-02T01:00:/);
});

test('the sun rises and sets in different directions by season', () => {
  const winter=solarLighting('auto',Date.parse('2026-12-21T06:00:00Z'));
  const summer=solarLighting('auto',Date.parse('2026-06-21T06:00:00Z'));
  const winterMorning=solarLighting('auto',winter.sunrise);
  const summerMorning=solarLighting('auto',summer.sunrise);
  const winterEvening=solarLighting('auto',winter.sunset);
  const summerEvening=solarLighting('auto',summer.sunset);
  assert.ok(winterMorning.azimuth>110&&winterMorning.azimuth<120);
  assert.ok(summerMorning.azimuth>60&&summerMorning.azimuth<70);
  assert.ok(winterEvening.azimuth>240&&winterEvening.azimuth<250);
  assert.ok(summerEvening.azimuth>290&&summerEvening.azimuth<300);
  assert.ok(winterMorning.dawn>.85&&winterMorning.dusk===0);
  assert.ok(winterEvening.dusk>.85&&winterEvening.dawn===0);
});

test('automatic sky weights change smoothly and presets represent the local solar day', () => {
  const date=Date.parse('2026-12-01T06:00:00Z');
  const auto=solarLighting('auto',date);
  const day=solarLighting('day',date);
  const evening=solarLighting('sunset',date);
  const dark=solarLighting('night',date);
  assert.equal(day.mode,'day');
  assert.ok(day.altitude<auto.altitude&&day.daylight===1);
  // Keep enough lateral light for the projected silhouettes in every season.
  for(let month=0;month<12;month++){
    const sample=solarLighting('day',Date.UTC(2026,month,15,6));
    assert.ok(sample.azimuth>180&&sample.altitude>35&&sample.altitude<62);
    assert.equal(sample.daylight,1);
  }
  assert.equal(evening.mode,'sunset');
  assert.ok(evening.altitude>0&&evening.altitude<5&&evening.warmth>.85);
  assert.equal(dark.mode,'night');
  assert.ok(dark.altitude<-30&&dark.daylight===0&&dark.warmth===0);
  const before=solarLighting('auto',+auto.sunrise-1000);
  const after=solarLighting('auto',+auto.sunrise+1000);
  assert.ok(after.daylight>before.daylight&&after.daylight-before.daylight<.002);
  assert.ok(Math.abs(after.warmth-before.warmth)<.002);
});


test('Lumbini hours use IST, while other boats follow the local sunrise and sunset',()=>{
  const hours=date=>solarLighting('auto',date).boats;
  const closed={lumbini:false,sunUp:false,lights:false};
  const early={...closed,sunUp:true};
  const day={...early,lumbini:true};
  const lit={lumbini:true,sunUp:false,lights:true};
  for(const month of ['06','12']){
    const at=time=>Date.parse('2026-'+month+'-21T'+time+'+05:30');
    const {sunrise,sunset}=solarLighting('auto',at('12:00'));
    assert.deepEqual(hours(+sunrise-1),closed);
    assert.deepEqual(hours(sunrise),early);
    assert.deepEqual(hours(at('08:59:59')),early);
    assert.deepEqual(hours(at('09:00')),day);
    assert.deepEqual(hours(+sunset-1),day);
    assert.deepEqual(hours(sunset),lit);
    assert.deepEqual(hours(at('20:59:59')),lit);
    assert.deepEqual(hours(at('21:00')),closed);
    assert.deepEqual(hours(at('00:00')),closed);
    assert.deepEqual(solarLighting('day',at('22:00')).boats,day);
    assert.deepEqual(solarLighting('sunset',at('22:00')).boats,day);
    assert.deepEqual(solarLighting('night',at('12:00')).boats,lit);
  }
});
