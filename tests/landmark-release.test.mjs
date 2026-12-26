import {createHash} from 'node:crypto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {landmarkId,landmarkPath,nearbyDestinations} from '../src/landmark-links.mjs';
import {releaseIsLive,digest} from '../src/release-publication.mjs';
import {encodeView,decodeView} from '../src/view-state.mjs';

test('landmark URLs also preserve the independent camera and lighting hash',()=>{
  const view={place:'ramkote-bike-market',lon:78.4859,lat:17.39,angle:.54,polar:.955,span:15,time:'night'};
  const url=new URL(landmarkPath(view.place)+'#'+encodeView(view),'https://smallhyd.com');
  assert.equal(landmarkId(url.pathname),view.place);
  assert.equal(landmarkId('/place/ramkote-bike-market'),view.place);
  assert.deepEqual(decodeView(url.hash),view);
  for(const name of ['../foo','a/b','x?redirect','%2e%2e','']){
    assert.equal(landmarkPath(name),'/');
    assert.equal(landmarkId('/place/'+name+'/'),undefined);
  }
});

test('nearby links select distinct destinations within walking distance',()=>{
  const origin={id:'a',name:'Market',category:'Shops',lat:17.39,lon:78.48};
  const place=(id,offset)=>({...origin,id,name:id,lon:origin.lon+offset});
  assert.deepEqual(nearbyDestinations(origin,[origin,place('b',.004),place('c',.023),
    place('d',.002),place('e',.003),place('f',.005),place('g',0)]),['d','e','b']);
});

test('each featured landmark ships with a preview',()=>{
  const collections=JSON.parse(readFileSync('src/featured-landmarks.json'));
  for(const [name,ids] of Object.entries(collections)){
    assert.ok(ids.length>0,name);
    assert.equal(new Set(ids).size,ids.length,name);
  }
  const featured=[...new Set(Object.values(collections).flat())];
  const files=readdirSync('public/place-previews').filter(f=>f.endsWith('.webp'));
  assert.deepEqual(files.sort(),featured.map(id=>id+'.webp').sort());
  const images=new Set();
  for(const file of files){
    const bytes=readFileSync('public/place-previews/'+file);
    assert.equal(bytes.toString('ascii',8,12),'WEBP',file);
    const hash=createHash('sha256').update(bytes).digest('hex');
    assert.ok(!images.has(hash),'duplicate preview '+file);
    images.add(hash);
  }
});

test('production publication requires the exact live build and release data',async()=>{
  const build='2ac7f309-82e1-4527-b62c-c104a6e6b08c.';
  const token=build+await digest([['release'],['place'],[]]);
  const reply=text=>async url=>{
    assert.equal(new URL(url).origin,'https://smallhyd.com');
    return new Response(text);
  };
  assert.equal(await releaseIsLive(token,1,reply(token)),true);
  assert.equal(await releaseIsLive(token,2,reply('a'+token.slice(1))),false);
  assert.equal(await releaseIsLive(token,3,reply(build+await digest([[],[],[]]))),false);
  assert.equal(await releaseIsLive(token,4,async()=>new Response(token,{status:503})),false);
  assert.equal(await releaseIsLive(token,5,async()=>{throw Error('offline');}),false);
});
