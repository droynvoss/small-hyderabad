import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { pavementWidth } from '../src/road-layout.mjs';
import { pointInPolygon } from '../src/geo.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../src/'+name+'.json',import.meta.url),'utf8'));
const sites=load('compound-grounds');
const contexts=load('compound-infill');

const read=name=>JSON.parse(gunzipSync(readFileSync(new URL('../public/data/extensions/reservoirs/'+name+'.json.gz',import.meta.url))));

test('The Trilight keeps its three tower previews and entrance on Golden Mile Plot 1',()=>{
  const {overviewBuildings,parks,roads}=read('manifest');
  const {buildings}=read('-9_0');
  const key='the-trilight-kokapet',plot=parks.find(p=>p.n==='Golden Mile Plot 1').p;
  const {blocks}=load('west-campus-survey')[key];
  const {walls,gate,entry}=sites[key];
  assert.equal(blocks.length,3);
  for(const [i,{p}] of blocks.entries()){
    for(const previews of [buildings,overviewBuildings]){
      assert.deepEqual(previews.find(b=>b.id===key+':'+i)?.p,p);
    }
    for(const pt of p){
      assert.ok(pointInPolygon(...pt,plot));
      assert.ok(pointInPolygon(...pt,contexts[key].ring));
    }
  }
  assert.equal(walls.length,1);
  assert.deepEqual([walls[0][0],walls[0].at(-1)],gate);
  assert.ok(distance(gate[0].map((x,i)=>(x+gate[1][i])/2),entry[0])<.01);
  assert.ok(roads.some(r=>distance(entry[0][0],r.p)<=pavementWidth(r)/2));
});

test('Kokapet walls clear the extension road grid, including local streets',()=>{
  const {roads,tiles}=read('manifest');
  for(const [tile,[west,north,east,south]] of Object.entries(tiles)){
    if(east>=-1720&&west<=-1270&&south>=-40&&north<=202)roads.push(...read(tile).roads);
  }
  for(const [id,{walls,gate}] of Object.entries(sites)){
    if(!gate.length)continue;
    const [x,z]=gate[0];
    if(x< -1720||x> -1270||z< -40||z>202)continue;
    const nearby=roads.filter(r=>!r.bridge&&!r.tunnel&&!r.y&&distance([x,z],r.p)<70);
    for(const run of walls)for(let i=1;i<run.length;i++){
      const [u,v]=run[i-1],dx=run[i][0]-u,dz=run[i][1]-v;
      const length=Math.hypot(dx,dz),steps=Math.ceil(length/.1);
      const mid=[u+dx/2,v+dz/2];
      for(const r of nearby){
        const radius=pavementWidth(r)/2;
        if(distance(mid,r.p)>radius+length/2)continue;
        for(let j=0;j<=steps;j++){
          const pt=[u+dx*j/steps,v+dz*j/steps];
          if(distance(pt,r.p)<=radius)assert.fail(id+' wall near '+pt);
        }
      }
    }
  }
});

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

test('Gandipet campus walks, planting and walls clear the academic blocks and roads',()=>{
  const survey=load('west-campus-survey'),grounds=load('gandipet-layout');
  const sites=['chaitanya-bharathi-gandipet','mahatma-gandhi-institute-gandipet'];
  const blocks=sites.flatMap(id=>survey[id].blocks.map(b=>b.p));
  const tiles=['-10_0','-10_1'].map(read);
  const neighbours=tiles.flatMap(tile=>tile.buildings).map(b=>b.p)
    .filter(p=>p.some(([x,z])=>x>-1570&&x<-1499&&z>116&&z<177));
  const roads=tiles.flatMap(tile=>tile.roads)
    .filter(r=>distance([-1537,150],r.p)<48);
  for(const [i,p] of blocks.entries()){
    for(const q of blocks.slice(i+1)){
      // Detect reversed and rounded copies as well as exact duplicates.
      assert.ok(p.some(pt=>distance(pt,q)>.02),'Duplicate footprint near '+p[0]);
    }
  }
  for(const [name,plan] of Object.entries(grounds)){
    for(const [x,z] of plan.trees)for(const p of blocks)
      assert.ok(!pointInPolygon(x,z,p)&&distance([x,z],p)>.23,name+' tree at '+[x,z]);
    for(const run of [...plan.walks,...plan.aisles,...plan.walls]){
      const wall=plan.walls.includes(run);
      for(let i=1;i<run.length;i++){
        const [x,z]=run[i-1],dx=run[i][0]-x,dz=run[i][1]-z;
        const count=Math.ceil(Math.hypot(dx,dz)/.08);
        for(let j=0;j<=count;j++){
          const pt=[x+dx*j/count,z+dz*j/count];
          for(const p of blocks)assert.ok(!pointInPolygon(...pt,p),name+' crosses a building at '+pt);
          if(wall)for(const p of neighbours)assert.ok(!pointInPolygon(...pt,p),name+' wall intersects tile building at '+pt);
          if(wall)for(const r of roads)
            assert.ok(distance(pt,r.p)>pavementWidth(r)/2,name+' wall crosses a road at '+pt);
        }
      }
    }
  }
});
