import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {loadSource as load} from './load-source.mjs';
import {pointInPolygon} from '../src/geo.mjs';

const survey=JSON.parse(readFileSync('src/kompally-survey.json'));
const roads=['1_-7','1_-8'].flatMap(key=>JSON.parse(gunzipSync(readFileSync('public/data/tiles/'+key+'.json.gz'))).roads);
const loadSites=async t=>{
  const {SiteArt}=await load('site-model-kit');
  const {kompallyBuilders}=await load('kompally-models');
  const {kompallySites}=await load('kompally-places');
  return {SiteArt,kompallyBuilders,kompallySites};
};
function crosses([x,z],[u,v],[a,b],[c,d]){
  const side=(p,q)=>(u-x)*(q-z)-(v-z)*(p-x);
  const across=(p,q)=>(c-a)*(q-b)-(d-b)*(p-a);
  return side(a,b)*side(c,d)<0&&across(x,z)*across(u,v)<0;
}

test('Kompally venue walls leave the existing street approaches open',async t=>{
  const {SiteArt,kompallyBuilders,kompallySites}=await loadSites(t);
  const venues=kompallySites.filter(s=>Object.hasOwn(survey,s.key.slice(9)));
  assert.equal(venues.length,4);
  for(const site of venues){
    const {lot}=survey[site.key.slice(9)];
    const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]});
    art.audit={boundaries:[],drives:[]};
    const original=art.prism.bind(art);
    art.prism=(p,y,h,...rest)=>{
      if(h>.8)for(const [x,z] of p)assert.ok(pointInPolygon(x,z,lot),site.id+' wall at '+[x,z]);
      original(p,y,h,...rest);
    };
    const trees=[];
    art.drawTree=(x,z)=>trees.push([x,z]);
    for(const step of kompallyBuilders[site.key](art))void step;
    assert.ok(site.footprintIds.length&&art.signs.length&&trees.length);
    for(const [x,z] of [...trees,...art.parkedVehicles.map(v=>[v.x,v.z])])
      assert.ok(pointInPolygon(x,z,lot),site.id+' planting or parking at '+[x,z]);
    for(const run of art.audit.boundaries)for(let i=1;i<run.length;i++){
      for(const {p} of roads)for(let j=1;j<p.length;j++)
        assert.ok(!crosses(run[i-1],run[i],p[j-1],p[j]),site.id+' fence crossing '+p[j-1]);
    }
    art.dispose();
  }
});

test('corridor sites claim separate footprints and keep their planting inside their plots',async t=>{
  const {SiteArt,kompallyBuilders,kompallySites}=await loadSites(t);
  const {bowenpallyBuilders}=await load('bowenpally-models');
  const {bowenpallySites}=await load('bowenpally-places');
  const plans=Object.assign({},...['kompally-streets','kompally-grounds','bowenpally-plans'].map(
    name=>JSON.parse(readFileSync('src/'+name+'.json','utf8'))));
  const ids=new Set(),claims=new Set();
  const builders={...kompallyBuilders,...bowenpallyBuilders};
  for(const site of [...kompallySites,...bowenpallySites]){
    assert.ok(!ids.has(site.id),site.id);
    ids.add(site.id);
    for(const id of site.footprintIds){
      assert.ok(!claims.has(id),site.id+' shares '+id);
      claims.add(id);
    }
    const key=site.key.split(':')[1];
    if(Object.hasOwn(survey,key))continue;
    const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]});
    const trees=[];
    art.drawTree=(x,z)=>trees.push([x,z]);
    for(const step of builders[site.key](art))void step;
    if(key!=='tennis'){
      const lot=plans[key].lot??plans[key].site;
      for(const [x,z] of trees)assert.ok(pointInPolygon(x,z,lot),site.id+' tree at '+[x,z]);
    }
    art.dispose();
  }
  assert.equal(ids.size,Object.keys(builders).length);
});
