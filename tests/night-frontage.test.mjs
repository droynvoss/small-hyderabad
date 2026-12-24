import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createCanvas} from '@napi-rs/canvas';
import {createServer} from 'vite';

async function scene(t){
  const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},
    server:{middlewareMode:true,hmr:false,ws:false,watch:null}});
  t.after(()=>server.close());
  const load=name=>server.ssrLoadModule('/src/'+name+'.ts');
  const {SiteArt,setModelNight}=await load('site-model-kit');
  const make=site=>new SiteArt(site??{id:'test',center:[0,0]},{sampleSurface:()=>0,surfaceGrids:[]});
  return {load,make,setModelNight};
}

test('window occupancy survives rebuilds and mixed glass batches',async t=>{
  const {make,setModelNight}=await scene(t);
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

test('painted signs share one atlas with lit signs without inheriting their brightness',async t=>{
  const {make}=await scene(t);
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

test('market parking clears walking routes and adjacent bikes',async t=>{
  const {make,load}=await scene(t);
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
