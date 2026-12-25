import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createCanvas} from '@napi-rs/canvas';
import {loadSource as load} from './load-source.mjs';

async function scene(){
  const {SiteArt,setModelNight}=await load('site-model-kit');
  const make=site=>new SiteArt(site??{id:'test',center:[0,0]},{sampleSurface:()=>0,surfaceGrids:[]});
  return {make,setModelNight};
}

test('window occupancy survives rebuilds and mixed glass batches',async()=>{
  const {make,setModelNight}=await scene();
  const sample=()=>{
    const art=make();
    for(let x=0;x<32;x++)art.surface([[x,0,0],[x,.32,0],[x+.32,.32,0],[x+.32,0,0]],'#557789','glass');
    art.box(34,0,1,.3,.3,0,'#557789',0,'glass');
    const model=art.finish({value:1});
    const [{geometry,material}]=model.children;
    assert.equal(model.children.length,1);
    const a=geometry.getAttribute('roomLight');
    assert.equal(a.count,geometry.getAttribute('position').count);
    assert.ok(a.normalized);
    assert.ok(a.array.some(v=>v>70)&&a.array.some(v=>v<30));
    for(let i=0;i<a.count;i+=6)assert.ok(a.array.slice(i,i+6).every(v=>v===a.array[i]));
    setModelNight(model,true);
    assert.ok(material.emissiveIntensity>0);
    setModelNight(model,false);
    assert.equal(material.emissiveIntensity,0);
    geometry.dispose();
    material.dispose();
    return a.array;
  };
  assert.deepEqual(sample(),sample());
});

test('painted signs share one atlas with lit signs without inheriting their brightness',async()=>{
  const {make}=await scene();
  const art=make();
  art.signs=[true,false].map((lit,x)=>({lit,caption:'TEST',color:'#ffffff',
    a:[x,0,0],b:[x+1,0,0],c:[x,.2,0]}));
  const original=globalThis.document;
  globalThis.document={createElement:()=>createCanvas(1,1)};
  try{
    const model=art.finish({value:1});
    assert.equal(model.children.length,1);
    const [{geometry,material}]=model.children;
    const a=geometry.getAttribute('signLight');
    assert.ok(a.normalized);
    assert.ok(a.getX(0)>.9&&a.getX(4)<.1);
    assert.equal(a.count,geometry.getAttribute('position').count);
    geometry.dispose();
    material.dispose();
  }finally{
    if(original===undefined)delete globalThis.document;
    else globalThis.document=original;
  }
});

test('market parking clears walking routes and adjacent bikes',async()=>{
  const {make}=await scene();
  const {buildDistrict}=await load('commercial-models');
  const walks=JSON.parse(readFileSync('src/commercial-walks.json'));
  for(const key of ['CTC','Sultan']){
    const site={id:key,key:'trading:'+key,center:walks[key][0][0]};
    const art=make(site);
    const bays=[];
    const rod=art.taperedRod.bind(art);
    art.taperedRod=(a,b,r,...rest)=>{
      if(r===.026)bays.push({x:(a[0]+b[0])/2,z:(a[2]+b[2])/2});
      rod(a,b,r,...rest);
    };
    for(const _ of buildDistrict(art,{},site)){}
    assert.equal(bays.length,key==='CTC'?30:12);
    for(const [index,{x,z}] of bays.entries()){
      for(const next of bays.slice(index+1))assert.ok(Math.hypot(next.x-x,next.z-z)>.13);
      for(const path of walks[key])for(let i=1;i<path.length;i++){
        const [a,b]=path[i-1],u=path[i][0]-a,v=path[i][1]-b;
        const dx=x-a,dz=z-b;
        const f=Math.max(0,Math.min(1,(dx*u+dz*v)/(u*u+v*v||1)));
        assert.ok(Math.hypot(dx-u*f,dz-v*f)>.12,key+' wheel '+index);
      }
    }
    art.dispose();
  }
});

test('architectural lighting shares batches and switches off in daylight',async()=>{
  const {make,setModelNight}=await scene();
  const samples=new Map();
  for(const category of ['Hospital','IT campus','Heritage palace','Cricket','Coffee shop']){
    const art=make({id:'site',center:[0,0],category});
    for(let i=0;i<60;i++)
      art.surface([[i,0,0],[i,.4,0],[i+.4,.4,0],[i+.4,0,0]],'#29414d','glass');
    const model=art.finish({value:1});
    assert.equal(model.children.length,1);
    const [{geometry,material}]=model.children;
    const occupied=geometry.getAttribute('roomLight').array.filter(v=>v>70).length;
    samples.set(category,{occupied,wash:material.userData.siteWash,glass:material.emissive.getHex()});
    setModelNight(model,true);
    assert.ok(material.emissiveIntensity>0);
    setModelNight(model,false);
    assert.equal(material.emissiveIntensity,0);
    geometry.dispose();
    material.dispose();
  }
  assert.equal(new Set([...samples.values()].map(s=>s.glass)).size,5);
  assert.ok(samples.get('Hospital').occupied>samples.get('IT campus').occupied);
  assert.ok(samples.get('Heritage palace').wash[0]>samples.get('Cricket').wash[0]);
});

test('the backing behind a sign survives trim and late fascia construction',async()=>{
  const {make}=await scene();
  const {walls,facadeMark}=await load('hitec-facade');
  const art=make();
  const [face]=walls(art,[[0,0],[6,0],[6,3],[0,3]]);
  face.ledge(.04,.48,.7,1.3,.081,'#25334e');
  facadeMark(face,'CINEPOLIS',.25,1,1.52,.3,.10,'#fff9ed');
  facadeMark(face,'CINEPOLIS',.75,1,1.52,.3,.10,'#fff9ed');
  face.ledge(.52,.96,.7,1.3,.081,'#f8f6eb');
  face.ledge(.24,.26,.3,1.4,.125,'#ded5bc');
  assert.deepEqual(art.signs.map(s=>s.backing),['#25334e','#f8f6eb']);
  assert.ok(Math.abs(art.signs[0].a[2])>.125);
});

test('Elixir leaves the shared facade to its tenants on separate floors',async()=>{
  const {make}=await scene();
  const {hitecOffices,officeSurfaces}=await load('hitec-offices');
  const {raidurgVenueBuilders}=await load('raidurg-venue-models');
  const office=hitecOffices.find(site=>site.id==='knowledge-city-elixir');
  assert.equal(officeSurfaces(office).signs.length,0);
  const art=make();
  for(const _ of raidurgVenueBuilders['raidurg-venue:quorum'](art)){}
  assert.deepEqual(art.signs.map(s=>s.caption),['DISTRICT 150','THE QUORUM']);
  const [lower,upper]=art.signs;
  assert.ok(lower.c[1]<upper.a[1]);
  art.dispose();
});

test('Inorbit and Centro occupy separate bays at the mall entrance',async()=>{
  const {make}=await scene();
  const {inorbitBuilders}=await load('inorbit-models');
  const art=make();
  for(const _ of inorbitBuilders['inorbit:mall'](art)){}
  const sign=caption=>art.signs.find(s=>s.caption===caption);
  assert.ok(sign('INORBIT').b[0]<sign('CENTRO').a[0]);
  art.dispose();
});
