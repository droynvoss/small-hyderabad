import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {loadSource} from './load-source.mjs';

test('northern sites retire real nearby buildings and never claim each other’s shell',async()=>{
  const {citySites}=await loadSource('city-site-places');
  const tiles=new Map(),owner=new Map();
  function tile(x,z){
    const k=Math.floor(x/200)+'_'+Math.floor(z/200);
    if(!tiles.has(k)){
      const input=readFileSync('public/data/buildings/'+k+'.json.gz');
      tiles.set(k,new Map(JSON.parse(gunzipSync(input)).buildings.map(b=>[b.id,b.p])));
    }
    return tiles.get(k);
  }
  for(const site of citySites.filter(s=>/^(raam|kompally-more|suchitra|trimulgherry):/.test(s.key))){
    const [x,z]=site.center,r=site.radius+6;
    for(const id of site.footprintIds){
      assert.ok(!owner.has(id),site.id+' and '+owner.get(id)+' both claim '+id);
      owner.set(id,site.id);
      const p=tile(x,z).get(id)??[-r,r].flatMap(dx=>[-r,r].map(dz=>tile(x+dx,z+dz).get(id))).find(Boolean);
      assert.ok(p,site.id+' has no local footprint '+id);
      assert.ok(p.some(([u,v])=>Math.hypot(x-u,z-v)<r),site.id+' has a distant footprint '+id);
    }
  }
  assert.ok(owner.size>0);
});

test('motorcycle silhouettes have two wheels, fit the plinth and stay upright on rotated frontages',async()=>{
  const {displayBike}=await loadSource('motorcycle-gallery');
  for(const type of ['r15','mt15','commuter']){
    const points=[],wheels=[];
    const art={
      surface:p=>points.push(...p),
      surfaces:faces=>{points.push(...faces.flat());if(faces.length===56)wheels.push(faces);},
      beam:(a,b)=>points.push(a,b),
    };
    displayBike(art,2,5,1,Math.PI/2,type,'#195ad0');
    assert.equal(wheels.length,2);
    for(const [x,y,z] of points){
      assert.ok(Math.abs(x-2)<.034&&Math.abs(z-5)<.106);
      assert.ok(y>=1&&y<1.122);
    }
    assert.ok(Math.min(...points.map(p=>p[1]))<1.002);
  }
});
