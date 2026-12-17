import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createServer} from 'vite';

test('fast destination changes keep nearby requests and ignore late district responses',async t=>{
  const server=await createServer({
    configFile:false,optimizeDeps:{noDiscovery:true},
    server:{middlewareMode:true,hmr:false,ws:false,watch:null},
  });
  t.after(()=>server.close());
  const {RegionTiles}=await server.ssrLoadModule('/src/region.ts');
  const keys=['0_0','1_0','6_0','7_0','8_0','10_0','12_0','14_0'];
  const meta={tileSize:100,tiles:keys,packedTiles:Object.fromEntries(keys.map(k=>[k,k]))};
  const requests=[];
  // Allow even a cancelled response to arrive, as it could during decompression.
  t.mock.method(globalThis,'fetch',(url,{priority,signal})=>new Promise(resolve=>{
    requests.push({url,priority,signal,resolve:roads=>resolve(Response.json({roads,buildings:[],parks:[]}))});
  }));
  const tiles=new RegionTiles({meta},function*(){},()=>{});
  tiles.prefetch(95,0);
  tiles.prefetch(105,0);
  tiles.prefetch(95,0);
  assert.equal(requests.length,2);
  assert.ok(requests.every(r=>r.priority==='high'&&!r.signal.aborted));
  for(const x of [600,700,800,1000,1200,1400,95])tiles.prefetch(x,0);
  const latest=requests.at(-1);
  assert.equal(requests.length,9);
  assert.ok(requests.slice(0,-1).every(r=>r.signal.aborted));
  assert.ok(!latest.signal.aborted&&latest.url.endsWith('0_0'));
  for(const stale of requests.slice(0,-1))stale.resolve([]);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(tiles.at(95,0).data,undefined);
  tiles.prefetch(95,0);
  assert.equal(requests.length,9);
  latest.resolve([{k:'street',p:[]}]);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(tiles.at(95,0).data.roads[0].k,'street');
});
