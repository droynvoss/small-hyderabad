import test from 'node:test';
import assert from 'node:assert/strict';
import { hyderabadClock, hyderabadLight } from '../src/hyderabad-time.mjs';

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

