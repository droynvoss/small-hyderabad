import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { loadSource } from './load-source.mjs';

const pond={p:[[0,0],[10,0],[10,10],[0,10]],holes:[[[4,4],[4,6],[6,6],[6,4]]]};

test('the plain wash and the shoreline use the same pigment, solar clock and wave time',async()=>{
  const {applyWaterWash,createSiteWater}=await loadSource('district-water');
  const base=new T.MeshBasicMaterial(),time={value:93},solar=new T.Vector4(0,0,.3,.78);
  const water=createSiteWater(pond,time);
  applyWaterWash(base,time).value=solar;
  water.setSolar(solar);
  const compile=material=>{
    const shader={uniforms:{},vertexShader:T.ShaderLib.basic.vertexShader,fragmentShader:T.ShaderLib.basic.fragmentShader};
    material.onBeforeCompile(shader);
    return shader.uniforms;
  };
  const plain=compile(base),bank=compile(water.material);
  for(const key of ['waterPigment','safTime','safSolar'])assert.equal(plain[key].value,bank[key].value);
  const {width,height,data}=bank.safBank.value.image;
  assert.equal(data.length,width*height);
  assert.ok(data[width*32+25]<data[width*32+12],'a dry island also has a bank');
  water.dispose();water.material.dispose();base.dispose();
});

test('streaming a cached shoreline fades it back in, even after a long frame',async t=>{
  const {RegionalWater}=await loadSource('regional-water');
  const timers=[];
  const previous=globalThis.window;
  globalThis.window={setTimeout:fn=>timers.push(fn),clearTimeout(){}};
  let ready;
  const built=new Promise(resolve=>{ready=resolve;});
  const region=new RegionalWater([pond],()=>new T.BufferGeometry(),()=>0,()=>true,()=>{},ready);
  t.after(()=>{
    region.dispose();
    if(previous===undefined)delete globalThis.window;else globalThis.window=previous;
  });
  const frame=(now,span=30,visible=true)=>region.update(5,5,span,12,'day',{intersectsBox:()=>visible},true,now);
  frame(100);
  timers.shift()();
  await built;
  const [surface]=region.group.children;
  assert.equal(surface.visible,false);
  frame(2100);
  assert.ok(surface.visible&&surface.material.opacity>0&&surface.material.opacity<.15);
  for(let t=2160;t<2600;t+=60)frame(t);
  assert.equal(surface.material.opacity,1);
  frame(2550,130);
  const {waterPaint}=surface.material.userData;
  assert.ok(waterPaint.value>.02&&waterPaint.value<.2);
  assert.equal(surface.material.opacity,1);
  frame(2600,30,false);
  assert.ok(surface.material.opacity>0&&surface.material.opacity<1);
  frame(2650,300);
  frame(2700);
  assert.ok(surface.visible&&surface.material.opacity<.15);
  assert.equal(timers.length,0);
});

test('channel mouths lose the painted rim without removing adjacent banks',async()=>{
  const {linkWaterBodies,mouthMask}=await loadSource('water-joins');
  const lake={...pond},canal={line:true,k:'canal',p:[[-2,5],[.4,5]]};
  const bank=new Uint8Array(100*100);
  linkWaterBodies([lake,canal]);
  const mask=mouthMask(lake,0,0,.1,.1,100,bank);
  assert.equal(mask[5000],255);
  assert.equal(mask[0],0);
  assert.ok(mask[6100]>0&&mask[6100]<255);
  const adjoining={p:[[-8,-8],[5,-8],[5,18],[-8,18]]};
  linkWaterBodies([lake,adjoining]);
  const shared=mouthMask(lake,0,0,.1,.1,100,bank);
  assert.equal(shared[5000],255,'inside the adjoining polygon, far from its perimeter');
  assert.equal(shared[5099],0,'independent bank');
  linkWaterBodies([lake]);
  assert.equal(mouthMask(lake,0,0,.1,.1,100,bank),undefined);
});

test('Mir Alam shoreline follows every arch and matches all four dry islands',async()=>{
  const {readFile}=await import('node:fs/promises');
  const read=async file=>JSON.parse(await readFile(new URL('../'+file,import.meta.url),'utf8'));
  const {islandBank,reservoirBank,springing,arch,archSteps}=await loadSource('mir-alam-shore');
  const raw=(await read('public/data/region.json')).water.find(f=>f.n==='Mir Alam Tank');
  const {p,holes}=reservoirBank(raw);
  assert.deepEqual(p[0],p.at(-1));
  assert.equal(springing.length,22);
  for(let i=0;i<21;i++){
    const mid=p[i*(archSteps+1)+archSteps/2];
    const crest=arch(springing[20-i],springing[21-i],0,Math.PI/2);
    assert.ok(Math.abs(Math.hypot(mid[0]-crest[0],mid[1]-crest[1])-.12)<1e-6);
  }
  const {islands}=await read('src/mir-alam-verges.json');
  assert.equal(holes.length,4);
  assert.deepEqual(holes.map(h=>h.slice(0,-1)),islands.map(islandBank));
});
