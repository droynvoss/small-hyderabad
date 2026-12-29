import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { pointInPolygon } from '../src/geo.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../src/'+name+'.json',import.meta.url),'utf8'));
const sites=load('compound-grounds');
const contexts=load('compound-infill');

function distance([x,z],run){
  let closest=Infinity;
  for(let i=1;i<run.length;i++){
    const [a,b]=run[i-1],dx=run[i][0]-a,dz=run[i][1]-b;
    const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    closest=Math.min(closest,Math.hypot(x-a-t*dx,z-b-t*dz));
  }
  return closest;
}

test('western compounds have a clear gate, walls, planting and unique infill ownership',()=>{
  const owners=new Set();
  for(const key of [...Object.keys(load('lakes-survey').towers),'rajapushpa-provincia','my-home-avatar',
    'my-home-jewel','honer-vivantis','aparna-sarovar-zenith','bhooja','zenon','kukatpally:township']){
    assert.ok(contexts[key],key);
  }
  for(const [key,{ids,ring}] of Object.entries(contexts)){
    for(const id of ids){
      assert.ok(!owners.has(id),key+' duplicate '+id);
      owners.add(id);
    }
    const {walls,gate,trees}=sites[key];
    assert.ok(walls.length&&trees.length,key);
    assert.equal(gate.length,2,key);
    const mid=gate[0].map((x,i)=>(x+gate[1][i])/2);
    assert.ok(walls.every(run=>distance(mid,run)>.19),key);
    for(const [x,z] of trees)assert.ok(pointInPolygon(x,z,ring),key);
  }
});

test('compound trees leave room for crowns, footpaths and entrances',()=>{
  for(const [key,{small,trees,walls,walk,entry,gate}] of Object.entries(sites)){
    const crown=small?.23:.415;
    for(const run of [...walls,...walk,...entry]){
      assert.ok(run.length>1,key);
      for(let i=1;i<run.length;i++)assert.notDeepEqual(run[i],run[i-1],key);
    }
    for(const [i,tree] of trees.entries()){
      for(const [x,z] of trees.slice(i+1))assert.ok(Math.hypot(x-tree[0],z-tree[1])>crown*2,key);
      for(const run of walls)assert.ok(distance(tree,run)>crown+.085,key);
      for(const run of walk)assert.ok(distance(tree,run)>crown+.09,key);
      for(const run of entry)assert.ok(distance(tree,run)>crown+.3,key);
      if(gate.length)assert.ok(distance(tree,gate)>crown+.14,key);
    }
  }
});

test('club and temple grounds clear the detailed walls, including recessed corners',()=>{
  const club='jubilee-hills-international-centre';
  const temples=load('metro-nearby-survey').filter(s=>sites[s.id]&&(s.style==='temple'||s.style==='church'));
  const outlines=[[club,load('west-discovery-survey').jubilee],...temples.map(s=>[s.id,s.parts[0].p])];
  for(const [id,outline] of outlines){
    const {trees,walk,entry,small}=sites[id];
    const ring=outline.at(-1).every((v,i)=>v===outline[0][i])?outline:[...outline,outline[0]];
    for(const [x,z] of trees){
      assert.ok(!pointInPolygon(x,z,outline),id+' tree inside building');
      assert.ok(distance([x,z],ring)>(small?.23:.415),id+' crown touches wall');
    }
    for(const run of [...walk,...entry])for(let i=1;i<run.length;i++){
      const [a,b]=run[i-1],dx=run[i][0]-a,dz=run[i][1]-b;
      const n=Math.ceil(Math.hypot(dx,dz)/.025);
      for(let j=0;j<=n;j++)assert.ok(!pointInPolygon(a+dx*j/n,b+dz*j/n,outline),id+' path inside building');
    }
  }
});

test('township plans match the directory and leave the gate openings clear',()=>{
  const catalog=load('township-index');
  const owners=new Set();
  for(const group of ['courts','east','south']){
    const plans=load('township-'+group);
    const entries=catalog.filter(row=>row.group===group);
    assert.deepEqual(Object.keys(plans).sort(),entries.map(row=>row.id).sort());
    for(const {id,ids,heights} of entries){
      assert.equal(ids.length,heights.length,id);
      for(const footprint of ids){
        assert.ok(!owners.has(footprint),id+' shares '+footprint);
        owners.add(footprint);
      }
      const {walls,gates,trees,villas,blocks}=plans[id];
      assert.ok(walls.length&&trees.length&&(villas.length||blocks.length),id);
      for(const run of walls){
        assert.ok(run.length>=2,id);
        for(let i=1;i<run.length;i++){
          const [x,z]=run[i],[a,b]=run[i-1];
          assert.ok(Math.hypot(a-x,b-z)>=.127,id+' wall segment shorter than a post');
        }
      }
      for(const [[x,z],[a,b]] of gates){
        const middle=[(x+a)/2,(z+b)/2];
        const half=Math.hypot(x-a,z-b)/2;
        assert.ok(walls.every(run=>distance(middle,run)>=half-.01),id+' blocked entrance');
      }
    }
  }
});
