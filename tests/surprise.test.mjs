import test from 'node:test';
import assert from 'node:assert/strict';
import { detailedScenes, highlights, landmarkDeck, surpriseCategory } from '../src/surprise.mjs';
import { overviewLandmarks } from '../src/site-prominence.mjs';

test('Surprise me weights categories independently of fleet size',()=>{
  const counts={};
  for(let i=0;i<10000;i++){
    const kind=surpriseCategory((i+.5)/10000);
    counts[kind]=(counts[kind]??0)+1;
  }
  assert.deepEqual(counts,{landmark:7400,aircraft:1100,rail:700,metro:500,bus:300});
});

test('landmarks start with five highlights and exhaust the curated list without repeats',()=>{
  const deck=landmarkDeck(()=>.2);
  assert.ok(deck.length>60);
  assert.equal(new Set(deck).size,deck.length);
  assert.deepEqual(new Set(deck),new Set([...highlights,...detailedScenes]));
  assert.ok(deck.slice(0,5).every(id=>highlights.includes(id)));
  assert.notDeepEqual(deck,landmarkDeck(()=>.8));
  assert.ok(!deck.includes('naya-qila'));
  assert.ok(overviewLandmarks.get('wonderla-hyderabad')>=3500);
});
