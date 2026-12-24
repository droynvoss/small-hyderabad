import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {publishMap, uploadConfig} from '../scripts/publish-map.mjs';

const env = {
  VERCEL_ENV:'production', MAP_ASSET_ORIGIN:'https://assets.example.org',
  R2_ACCOUNT_ID:'a'.repeat(32), R2_BUCKET:'test-map',
  R2_ACCESS_KEY_ID:'test-id', R2_SECRET_ACCESS_KEY:'test-secret',
};
const site = 'https://example.org';

test('R2 publishing is opt-in and restricted to production and the dev preview',()=>{
  assert.equal(uploadConfig({VERCEL_ENV:'production', MAP_ASSET_ORIGIN:env.MAP_ASSET_ORIGIN}),undefined);
  assert.equal(uploadConfig({...env,VERCEL_ENV:'development'}),undefined);
  const preview = {...env,VERCEL_ENV:'preview'};
  assert.equal(uploadConfig({...preview,VERCEL_GIT_COMMIT_REF:'feature'}),undefined);
  assert.deepEqual(uploadConfig({...preview,VERCEL_GIT_COMMIT_REF:'dev'}),uploadConfig(env));
  assert.throws(()=>uploadConfig({...env,R2_ACCESS_KEY_ID:''}),/R2_ACCESS_KEY_ID/);
  assert.throws(()=>uploadConfig({...env,MAP_ASSET_ORIGIN:''}),/MAP_ASSET_ORIGIN/);
  assert.throws(()=>uploadConfig({...env,R2_ACCOUNT_ID:'example.org'}),/R2_ACCOUNT_ID/);
});

test('the S3 client lists, conditionally uploads and verifies the built map',async t=>{
  const dir = mkdtempSync(join(tmpdir(),'smallhyd-r2-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  function asset(name,body){
    const key = 'assets/map/'+createHash('sha256').update(body).digest('hex').slice(0,16)+'-'+name;
    writeFileSync(join(dir,key.slice('assets/map/'.length)),body);
    return key;
  }
  const json = Buffer.from('{"tiles":[]}');
  const tile = gzipSync('{"roads":[]}');
  const regionKey = asset('region.json',json);
  const tileKey = asset('1_-2.json.gz',tile);
  const objects = new Map([[regionKey,json],['assets/map/old.json',json]]);
  const puts = [], reads = [];
  let race=false, deny=false, corrupt=false;
  const server = createServer(async(req,res)=>{
    const url = new URL(req.url,'http://localhost');
    if (url.pathname.startsWith('/assets/map/')) {
      reads.push(url.pathname);
      res.setHeader('Access-Control-Allow-Origin',site);
      res.setHeader('Cache-Control','public, max-age=31536000, immutable');
      return res.end(corrupt ? 'bad' : objects.get(url.pathname.slice(1)));
    }
    if (req.method==='GET' && url.searchParams.get('prefix')==='assets/map/') {
      res.setHeader('Content-Type','application/xml');
      const next = url.searchParams.get('continuation-token');
      const items = next==='two' ? [...objects] : [];
      res.end('<ListBucketResult><IsTruncated>'+!next+'</IsTruncated>'+
        (next ? '' : '<NextContinuationToken>two</NextContinuationToken>')+
        items.map(([key,b])=>'<Contents><Key>'+key+'</Key><Size>'+b.length+'</Size></Contents>').join('')+
        '</ListBucketResult>');
      return;
    }
    if (req.method==='PUT' && url.pathname.startsWith('/test-map/assets/map/')) {
      const key=url.pathname.slice('/test-map/'.length);
      const chunks=[];
      for await (const chunk of req) chunks.push(chunk);
      puts.push({key,headers:req.headers});
      if (deny) return res.writeHead(403).end();
      objects.set(key,Buffer.concat(chunks));
      return res.writeHead(race ? 412 : 200).end();
    }
    res.writeHead(400).end();
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  const endpoint='http://127.0.0.1:'+server.address().port;
  const publish=()=>publishMap({...uploadConfig(env),endpoint,origin:endpoint},site,dir);

  await publish();
  assert.deepEqual(puts.map(p=>p.key),[tileKey]);
  assert.deepEqual(objects.get(tileKey),tile);
  assert.equal(puts[0].headers['if-none-match'],'*');
  assert.equal(puts[0].headers['cache-control'],'public, max-age=31536000, immutable');
  assert.equal(puts[0].headers['content-type'],'application/gzip');
  assert.equal(puts[0].headers['content-encoding'],undefined);
  assert.ok(objects.has('assets/map/old.json'));
  await publish();
  assert.equal(puts.length,1);

  // A changed changelog gets its own immutable key while older open maps keep theirs.
  const old=Buffer.from('[{"slug":"old"}]');
  const prior='assets/map/'+createHash('sha256').update(old).digest('hex').slice(0,16)+'-changelog.json';
  objects.set(prior,old);
  const next=asset('changelog.json',Buffer.from('[{"slug":"new"},{"slug":"old"}]'));
  await publish();
  assert.deepEqual(puts.map(p=>p.key),[tileKey,next]);
  assert.ok(reads.includes('/'+next));
  assert.deepEqual(objects.get(prior),old);
  await publish();
  assert.equal(puts.length,2);

  const searchKey=asset('search.json',Buffer.from('[]'));
  race=true;
  await publish();
  assert.equal(puts[2].headers['content-type'],'application/json');
  assert.ok(reads.includes('/'+searchKey));
  corrupt=true;
  await assert.rejects(publish,/Unexpected bytes/);
  corrupt=false;
  objects.delete(searchKey);
  deny=true;
  await assert.rejects(publish,error=>error.$metadata?.httpStatusCode===403);
  objects.set(searchKey,Buffer.from('wrong size'));
  await assert.rejects(publish,/Conflicting immutable/);
  writeFileSync(join(dir,'.env'),'');
  await assert.rejects(publish,/Unexpected file/);
});
