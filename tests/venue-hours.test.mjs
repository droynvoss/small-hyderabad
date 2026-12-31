import test from 'node:test';
import assert from 'node:assert/strict';
import {solarLighting} from '../src/hyderabad-time.mjs';
import {venuePhase} from '../src/venue-hours.mjs';

const local=(clock,mode='auto')=>solarLighting(mode,new Date('2026-05-13T'+clock+':00+05:30')).venueMinutes;

test('water attractions shut independently from land rides and neighbouring venues',()=>{
  const wonderla=clock=>venuePhase('wonderla-hyderabad',local(clock));
  assert.deepEqual(['10:59','11:00','12:29','12:30','17:29','17:30','18:00'].map(wonderla),
    ['closed','dry','dry','open','open','dry','closed']);
  for(const id of ['escape-water-park','ocean-park-gandipet']){
    assert.equal(venuePhase(id,local('17:59')),'open');
    assert.equal(venuePhase(id,local('18:00')),'closed');
  }
  assert.equal(venuePhase('jalavihar',local('18:59')),'open');
  assert.equal(venuePhase('jalavihar',local('19:00')),'closed');
  assert.equal(venuePhase('fort-grand',local('22:00')),undefined);
});

test('late sports hours wrap midnight and previews follow the selected scene',()=>{
  const phase=t=>venuePhase('fnf-arena-janwada',local(t));
  assert.deepEqual(['23:59','00:00','00:59','01:00','10:59','11:00'].map(phase),
    ['open','open','open','closed','closed','open']);
  assert.equal(venuePhase('gachibowli-stadium',local('20:30')),'closed');
  assert.equal(venuePhase('gachibowli-stadium',local('05:30')),'open');
  assert.equal(venuePhase('wonderla-hyderabad',local('23:30','day')),'open');
  const night=local('12:15','night');
  assert.equal(venuePhase('wonderla-hyderabad',night),'closed');
  assert.equal(venuePhase('fnf-arena-janwada',night),'open');
  assert.equal(venuePhase('kartainment-rgia',local('04:00')),'closed');
});
