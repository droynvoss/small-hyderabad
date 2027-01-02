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
  for(const key of ['waterPigment','safWaves','safTime','safSolar'])assert.equal(plain[key].value,bank[key].value);
  const slopes=plain.safWaves.value;
  assert.equal(slopes.format,T.RGFormat);
  assert.equal(slopes.image.data.byteLength,32768);
  assert.equal(slopes.wrapS,T.RepeatWrapping);
  assert.equal(slopes.wrapT,T.RepeatWrapping);
  assert.equal(slopes.generateMipmaps,true);
  assert.equal(slopes.minFilter,T.LinearMipmapLinearFilter);
  for(const channel of [0,1]){
    const values=slopes.image.data.filter((_,i)=>i%2===channel);
    assert.ok(Math.max(...values)-Math.min(...values)>80);
    assert.ok(Math.abs(values.reduce((a,b)=>a+b,0)/values.length-127.5)<1);
  }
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

test('a local mirror tracks the real mesh, reuses pans and zooms, and restores render state',async()=>{
  const {WaterReflection}=await loadSource('water-reflection');
  const origin=new T.Vector3(13,4,27);
  const mirror=new WaterReflection(origin,6,128);
  const camera=new T.OrthographicCamera();
  camera.position.copy(origin).add(new T.Vector3(0,10,10));
  camera.lookAt(origin);
  const object=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());
  object.position.copy(origin);
  const previous={},sky=new T.Color('#87cce3');
  let passes=0,current=previous,alpha=1,clear=sky.clone();
  const renderer={
    getRenderTarget:()=>current,setRenderTarget:t=>{current=t;},
    getClearAlpha:()=>alpha,getClearColor:c=>c.copy(clear),
    setClearColor:(c,a)=>{clear.set(c);alpha=a;},
    render(scene){
      passes++;
      assert.equal(scene.children.length,1);
      assert.equal(scene.children[0].geometry,object.geometry);
      assert.deepEqual(scene.children[0].matrixWorld,object.matrixWorld);
      assert.equal(current.width,128);
      assert.equal(alpha,0);
    },
  };
  mirror.update(renderer,camera,object,false,0);
  assert.equal(mirror.strength.value,0);
  // A point above the water reflects towards the viewer by its height
  // at a 45° view. Their projections must meet on the same texel.
  const high=origin.clone().add(new T.Vector3(0,2,0)).applyMatrix4(mirror.projection.value);
  const wet=origin.clone().add(new T.Vector3(0,0,2)).applyMatrix4(mirror.projection.value);
  assert.ok(Math.hypot(high.x-wet.x,high.y-wet.y)<1e-6);
  camera.position.x+=8;
  camera.zoom=2;
  camera.updateProjectionMatrix();
  assert.equal(mirror.update(renderer,camera,object,true,450),false);
  assert.equal(mirror.strength.value,1);
  assert.equal(passes,1);
  camera.lookAt(origin);
  mirror.update(renderer,camera,object,true,500);
  assert.equal(passes,1);
  assert.equal(mirror.strength.value,0);
  mirror.update(renderer,camera,object,false,620);
  assert.equal(passes,2);
  assert.equal(current,previous);
  assert.equal(alpha,1);
  assert.ok(clear.equals(sky));
  mirror.invalidate();
  mirror.update(renderer,camera,object,false,890);
  assert.equal(passes,3,'a restored GL context needs a fresh texture');
  object.visible=false;
  mirror.update(renderer,camera,object,false,1000);
  assert.equal(mirror.strength.value,0);
  mirror.dispose();
  object.geometry.dispose();
  object.material.dispose();
});

test('reflected ripples keep the same displacement across different lake capture sizes',async()=>{
  const {WaterReflection}=await loadSource('water-reflection');
  const {createDistrictWater}=await loadSource('district-water');
  const {lakeColors}=await loadSource('district-water-palettes');
  for(const radius of [6,32,51]){
    const mirror=new WaterReflection(new T.Vector3(),radius,192);
    const water=createDistrictWater(pond,{bankRange:3,colors:lakeColors},{value:0},32,mirror);
    const shader={uniforms:{},vertexShader:T.ShaderLib.basic.vertexShader,fragmentShader:T.ShaderLib.basic.fragmentShader};
    water.material.onBeforeCompile(shader);
    const ripple=shader.uniforms.mirrorRipple.value.clone().multiplyScalar(2*radius);
    assert.ok(ripple.distanceTo(new T.Vector2(.108,.204))<1e-6);
    assert.equal(shader.fragmentShader.match(/texture2D\(safMirror/g)?.length,1);
    water.dispose();
    water.material.dispose();
  }
});

test('Sagar boats carry contact shade, bow crests and berth-limited wakes in the original budget',async()=>{
  const {boatWake,wakeReach}=await loadSource('sagar-boats');
  for(const kind of ['launch','bhagmati','cruiser','speedboat']){
    const {material,geometry}=boatWake(kind);
    assert.ok(material.forceSinglePass&&material.transparent&&!material.depthWrite);
    assert.ok(geometry.index.count<=52*3);
    const {position:p,edgeAlpha:a}=geometry.attributes;
    assert.equal(p.count,a.count);
    assert.ok(p.count*16+geometry.index.array.byteLength<=156*16);
    let contact=0,bow=0,trail=0;
    for(let i=0;i<p.count;i++){
      assert.equal(p.getY(i),0);
      if(a.getX(i)<0){contact++;assert.ok(Math.abs(p.getZ(i))<1.6);}
      if(a.getX(i)>0&&p.getZ(i)>0)bow++;
      if(a.getX(i)>0&&p.getZ(i)<-2)trail++;
    }
    assert.ok(contact&&bow===2&&trail>=2);
    geometry.dispose();material.dispose();
  }
  for(const scale of [.49,.735]){
    assert.equal(wakeReach(0,scale),0);
    assert.equal(wakeReach(Infinity,scale),1);
    for(const clearance of [1,2,3,4]){
      const rear=(1.23+7.77*wakeReach(clearance,scale))*scale;
      assert.ok(rear<=clearance+1e-6);
    }
  }
});

test('a first reflection links away from a gesture and restores the active target before yielding',async()=>{
  const {WaterReflection}=await loadSource('water-reflection');
  const mirror=new WaterReflection(new T.Vector3(),6,128),camera=new T.OrthographicCamera();
  const source=new T.Group(),mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());
  source.add(mesh,mesh.clone());
  const previous={};
  let current=previous,links=0,passes=0,finish;
  const renderer={
    getRenderTarget:()=>current,setRenderTarget:t=>{current=t;},
    getActiveCubeFace:()=>0,getActiveMipmapLevel:()=>0,
    getClearAlpha:()=>1,getClearColor:()=>{},setClearColor:()=>{},
    render(scene){passes++;assert.equal(scene.children.length,2);},
  };
  const prepare=scene=>{
    assert.notEqual(current,previous);
    assert.equal(scene.children.length,1);
    links++;
    return new Promise(resolve=>{finish=resolve;});
  };
  const update=moving=>mirror.update(renderer,camera,source,moving,10,prepare);
  update(true);
  assert.equal(links,0);
  update(false);
  assert.equal(current,previous);
  update(false);
  assert.equal(passes,0);
  finish();
  await Promise.resolve();
  update(true);
  assert.equal(passes,0);
  update(false);
  assert.equal(passes,1);
  assert.equal(links,1);
  mirror.dispose();mesh.geometry.dispose();mesh.material.dispose();
});
