import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {gunzipSync} from 'node:zlib';
import {pointInPolygon} from '../src/geo.mjs';

const load=file=>JSON.parse(readFileSync(new URL('../src/'+file+'.json',import.meta.url),'utf8'));
const plan=load('western-and-station-survey');
const grounds=load('road-two-grounds');
const index=load('city-site-footprint-index').westernAndStation;
const tile=dir=>JSON.parse(gunzipSync(readFileSync(new URL('../public/data/'+dir+'/-7_-1.json.gz',import.meta.url))));
const keys=['aquilaA','aquilaB','continental','paradigm','cyientIT'];

test('Road No. 2 anchors stay in the original building footprints, east to west',()=>{
  const {buildings}=tile('buildings');
  const ids=new Set();
  let east=Infinity;
  for(const key of keys){
    const {center}=index[key];
    assert.ok(center[0]<east,key);
    east=center[0];
    for(const {id,p} of plan[key]){
      assert.ok(!ids.has(id),key+' reuses a neighbouring block');
      ids.add(id);
      const source=buildings.find(b=>b.id===id);
      const midpoint=p.reduce(([x,z],[u,v])=>[x+u/p.length,z+v/p.length],[0,0]);
      assert.ok(source&&pointInPolygon(...midpoint,source.p),key+' has the wrong backing geometry');
    }
  }
  // The two Aquila roofs have different widths. An east-west ordering alone
  // would miss shifting the entire row west by one building.
  assert.ok(pointInPolygon(-1314.14,-131.93,plan.aquilaA[0].p));
  assert.ok(pointInPolygon(-1321.94,-135.45,plan.aquilaB[0].p));
  assert.ok(pointInPolygon(-1333.18,-139.35,plan.continental[0].p));
});

function distance([x,z],[a,b],[c,d]){
  const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
  return Math.hypot(x-a-u*t,z-b-v*t);
}
function edges(p){return p.slice(1).map((v,i)=>[p[i],v]);}

test('Road No. 2 boundaries and buildings clear the pavement and leave room for planting',()=>{
  const half={service:.205,tertiary:.36,secondary:.435,residential:.27,footway:.09};
  const streets=tile('tiles').roads.flatMap(({p,k})=>edges(p).filter(([[x,z],[u,v]])=>
    Math.min(x,u)<-1305&&Math.max(x,u)>-1371&&Math.min(z,v)<-125&&Math.max(z,v)>-165
  ).map(([a,b])=>[a,b,half[k]??.2]));
  const blocks=keys.flatMap(k=>plan[k].map(b=>b.p));
  const fences=keys.flatMap(k=>grounds[k].walls.flatMap(edges));
  const outlines=blocks.flatMap(p=>edges([...p,p[0]]));
  for(const [a,b] of [...fences,...outlines]){
    const steps=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.04);
    for(let i=0;i<=steps;i++){
      const p=a.map((v,j)=>v+(b[j]-v)*i/steps);
      assert.ok(streets.every(([s,t,w])=>distance(p,s,t)>w+.052),'pavement conflict at '+p);
    }
  }
  for(const key of keys)for(const p of grounds[key].trees){
    assert.ok(!blocks.some(r=>pointInPolygon(p[0],p[1],r)),key+' tree inside a building');
    assert.ok([...outlines,...fences].every(([a,b])=>distance(p,a,b)>.24),key+' tree too close to a wall at '+p);
  }
});
