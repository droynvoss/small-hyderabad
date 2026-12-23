import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createMapFetcher, mapOrigin} from '../src/map-delivery.mjs';

const origin = 'https://assets.example.org';
const tile = '/assets/map/1234-1_2.json.gz';

test('only allow bare HTTPS mirror origins without credentials or query strings', () => {
  assert.equal(mapOrigin(undefined), '');
  assert.equal(mapOrigin('  '), '');
  assert.equal(mapOrigin(origin+'/'), origin);
  for (const value of ['http://example.org', 'https://key@example.org', origin+'/map', origin+'?token=123', 'assets'])
    assert.throws(() => mapOrigin(value));
});

test('only hashed production resources use the mirror and retain their exact bytes', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async url => {
    calls.push(url);
    return new Response(new Uint8Array([31,139,8]));
  });
  const fetchMap = createMapFetcher(origin, '/');
  for (const path of ['/api/live-flights','/data/extensions/legacy.json',tile]) {
    const result = await fetchMap(path, {});
    assert.deepEqual(new Uint8Array(await result.arrayBuffer()), new Uint8Array([31,139,8]));
  }
  await createMapFetcher('', '/')(tile, {});
  assert.deepEqual(calls, ['/api/live-flights','/data/extensions/legacy.json',origin+tile,tile]);
});

test('outages, missing objects and HTML error pages fall back and pause the mirror', async t => {
  let failure;
  const calls = [];
  t.mock.method(globalThis, 'fetch', async url => {
    calls.push(url);
    if (url.startsWith(origin)) return failure();
    return new Response('local');
  });
  for (failure of [
    () => {throw new TypeError('network');},
    () => new Response(null,{status:404}),
    () => new Response('error',{headers:{'content-type':'text/html'}}),
    () => new Response(null),
  ]) {
    calls.length = 0;
    const fetchMap = createMapFetcher(origin, '/');
    for (let i=0;i<2;i++) assert.equal(await (await fetchMap(tile, {})).text(), 'local');
    assert.deepEqual(calls, [origin+tile,tile,tile]);
  }
});

test('cancelling an offscreen tile does not issue a second request or disable the mirror', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, {signal}) => {
    calls.push(url);
    signal?.throwIfAborted();
    return new Response('ok');
  });
  const fetchMap = createMapFetcher(origin, '/');
  await assert.rejects(fetchMap(tile, {signal:AbortSignal.abort()}), {name:'AbortError'});
  await fetchMap(tile, {});
  assert.deepEqual(calls, [origin+tile,origin+tile]);
});
