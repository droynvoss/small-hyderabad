import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {loadSource as load} from './load-source.mjs';
import {tile} from '../scripts/map-distribution.mjs';
import {pointInPolygon} from '../src/geo.mjs';

const json=file=>JSON.parse(readFileSync(file,'utf8'));
const plans=json('src/estate-plans.json');
const water=json('public/data/region.json').water;

function sample(line,check){
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],n=Math.ceil(Math.hypot(x-u,z-v)/.07);
    for(let k=0;k<=n;k++)check(x+(u-x)*k/n,z+(v-z)*k/n);
  }
}

test('campus and shore geometry clears the local map and uses one owner per footprint',async t=>{
  const {SiteArt}=await load('site-model-kit');
  const {citySites}=await load('city-site-places');
  const {estateAdditions,estateSites}=await load('estate-places');
  const {buildEstate}=await load('estate-models');
  const owners=new Map();
  for(const site of citySites)for(const id of site.footprintIds){
    if(!owners.has(id))owners.set(id,[]);
    owners.get(id).push(site.id);
  }
  for(const [key,plan] of Object.entries(plans)){
    await t.test(key,()=>{
      const site=estateSites.find(s=>s.key==='estate:'+key)??citySites.find(s=>estateAdditions[s.key]===key);
      assert.ok(site,key);
      const {center:[x,z],radius:r}=site;
      const buildings=[...plan.blocks];
      const lake=water.find(o=>o.n===site.name);
      if(lake)buildings.push(lake);
      for(let i=Math.floor((x-r)/200);i<=Math.floor((x+r)/200);i++)
        for(let j=Math.floor((z-r)/200);j<=Math.floor((z+r)/200);j++){
          for(const b of tile('buildings',i+'_'+j).buildings){
            if(!b.p.some(([u,v])=>Math.hypot(u-x,v-z)<r+5))continue;
            const index=site.footprintIds.indexOf(b.id);
            if(index>=0){
              assert.deepEqual(owners.get(b.id),[site.id]);
              if(site.footprintHeights?.[index]===0)continue;
            }
            buildings.push(b);
          }
        }
      const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]},14);
      const trees=[],drawTree=art.tree.bind(art);
      art.tree=(u,v,...rest)=>{trees.push([u,v]);drawTree(u,v,...rest);};
      for(const _ of buildEstate(art,key)){}
      assert.ok(trees.length&&art.pedestrianRoutes?.length);
      if(!lake)assert.ok(art.parkedVehicles?.length);
      if(key==='infosys'||key==='jntu'||key==='manage')assert.ok(art.parkedBuses?.length);
      const clear=(u,v)=>{
        const hit=buildings.find(b=>pointInPolygon(u,v,b.p)&&!b.holes?.some(h=>pointInPolygon(u,v,h)));
        assert.ok(!hit,'obstruction at '+[u,v]+' in '+(hit?.id??site.name));
      };
      for(const [u,v] of trees)clear(u,v);
      for(const path of [...plan.walls,...plan.rail,...plan.bank])sample(path,clear);
      for(const path of plan.walks)sample(path,(u,v)=>{
        clear(u,v);
        assert.ok(trees.every(([a,b])=>(a-u)**2+(b-v)**2>.2**2),'tree in walk at '+[u,v]);
      });
      for(const [u,v,a,n,k] of plan.bays){
        const w=n*[.29,.146,.49][k]/2,d=[.27,.155,.82][k];
        const corners=[[-w,-d],[w,-d],[w,d],[-w,d],[-w,-d]];
        sample(corners.map(([i,j])=>[u+i*Math.cos(a)-j*Math.sin(a),v+i*Math.sin(a)+j*Math.cos(a)]),clear);
      }
      art.dispose();
    });
  }
});

test('Rajendranagar walls and planting stay clear of buildings, both tracks and the NAARM pond',()=>{
  const campuses=Object.values(json('src/raj-plan.json'));
  const pond=water.find(w=>pointInPolygon(-543,1017,w.p));
  assert.ok(pond,'NAARM pond must remain mapped');
  const forbidden=[pond,...campuses.flatMap(p=>p.blocks)].map(({p,holes})=>{
    const x=p.map(a=>a[0]),z=p.map(a=>a[1]);
    const left=Math.min(...x),right=Math.max(...x),north=Math.min(...z),south=Math.max(...z);
    return (u,v)=>u>=left&&u<=right&&v>=north&&v<=south&&pointInPolygon(u,v,p)&&
      !holes?.some(hole=>pointInPolygon(u,v,hole));
  });
  for(const plan of campuses){
    if(!plan.track)continue;
    const [x,z,w,d,degrees]=plan.track,theta=degrees*Math.PI/180;
    const c=Math.cos(theta),s=Math.sin(theta);
    forbidden.push((u,v)=>{
      const across=(u-x)*c+(v-z)*s,along=(v-z)*c-(u-x)*s;
      return Math.hypot(across,Math.max(0,Math.abs(along)-(d-w)/2))<w/2;
    });
  }
  const clear=(x,z)=>{
    if(forbidden.some(inside=>inside(x,z)))assert.fail('Campus obstruction at '+[x,z]);
  };
  for(const plan of campuses){
    for(const [x,z] of plan.trees)clear(x,z);
    for(const wall of plan.walls)sample(wall,clear);
    for(const [x,z,turn] of plan.gates){
      for(const u of [-.56,.56])clear(x+u*Math.cos(turn),z+u*Math.sin(turn));
    }
  }
});
