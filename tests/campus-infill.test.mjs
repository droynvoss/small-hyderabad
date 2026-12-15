import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'vite';

const load=file=>JSON.parse(readFileSync(new URL('../src/campus-infill-'+file+'.json',import.meta.url),'utf8'));
const index=load('index'),plans=load('layouts');

test('campus detail has one layout per site and unique base building ownership',()=>{
  assert.deepEqual(Object.keys(index).sort(),Object.keys(plans).sort());
  const owners=new Map();
  for(const [id,site] of Object.entries(index)){
    if(!site.existing)assert.ok(plans[id].blocks?.length,id);
    if(site.clear){
      const [x,z,right,bottom]=site.clear;
      assert.ok(x<right&&z<bottom,id);
    }
    for(const [key,height] of site.refs){
      assert.ok(Number.isFinite(height)&&height>=0,id);
      assert.ok(!owners.has(key),`${id} and ${owners.get(key)} share ${key}`);
      owners.set(key,id);
    }
  }
});

test('neighbouring Financial District complexes retain separate towers',()=>{
  for(const [id,count] of Object.entries({
    'prestige-high-fields':10,'prestige-skytech':2,'rajapushpa-eterna':3,'vajras-jasmine-county':5,
  })){
    const towers=plans[id].blocks.filter(([, ,levels])=>levels>=10);
    assert.equal(towers.length,count,id);
    assert.equal(new Set(towers.map(([, , ,center])=>center.slice(0,2).join())).size,count,id);
  }
});

test('school drives and Boulder Hills entrances stay clear of perimeter walls',()=>{
  const precincts=JSON.parse(readFileSync(new URL('../src/boulder-precincts.json',import.meta.url),'utf8'));
  const side=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x);
  const crosses=(a,b,c,d)=>side(a,b,c)*side(a,b,d)<=0&&side(c,d,a)*side(c,d,b)<=0;
  for(const [id,plan] of Object.entries({...plans,...precincts})){
    const paths=plan.entry?[plan.entry,...plan.walks]:plan.paths??[];
    for(const path of paths)for(const wall of plan.walls??[]){
      for(let i=1;i<path.length;i++)for(let j=1;j<wall.length;j++){
        const a=path[i-1],b=path[i],c=wall[j-1],d=wall[j];
        if([0,1].some(k=>Math.max(a[k],b[k])<Math.min(c[k],d[k])||Math.max(c[k],d[k])<Math.min(a[k],b[k])))continue;
        assert.ok(!crosses(a,b,c,d),id);
      }
    }
  }
});

test('each mapped building belongs to one place and shared artwork resolves',async t=>{
  const server=await createServer({
    configFile:false,optimizeDeps:{noDiscovery:true},
    server:{middlewareMode:true,hmr:false,ws:false,watch:null},
  });
  t.after(()=>server.close());
  const {citySites,citySiteById}=await server.ssrLoadModule('/src/city-site-places.ts');
  assert.equal(citySiteById.size,citySites.length);
  const owners=new Map();
  for(const site of citySites){
    if(site.artworkSiteId){
      const source=citySiteById.get(site.artworkSiteId);
      assert.ok(source&&!source.artworkSiteId,site.id);
      assert.equal(site.footprintIds.length,0,site.id);
    }
    if(site.footprintHeights)assert.equal(site.footprintHeights.length,site.footprintIds.length,site.id);
    for(const id of site.footprintIds){
      assert.ok(!owners.has(id),site.id+' and '+owners.get(id)+' both claim '+id);
      owners.set(id,site.id);
    }
  }
});
