import test from 'node:test';
import assert from 'node:assert/strict';
import {loadSource} from './load-source.mjs';
import {GardenWalls} from '../src/plot-art.ts';

test('rotated walls, coping, gates and planting fit inside each claim and leave a walk through',()=>{
  const batch=new GardenWalls();
  for(const [half,depth,angle] of [[.42,.21,0],[.78,.6,.68],[1.2,1.28,2.73]]){
    const nx=Math.cos(angle),nz=Math.sin(angle),cx=895,cz=-883;
    batch.reset();
    batch.add({cx,cz,nx,nz,half,depth},()=>0);
    batch.finish();
    const g=batch.mesh.geometry;
    assert.ok(batch.mesh.visible&&g.drawRange.count>0);
    const a=g.attributes.position;
    for(let i=0;i<g.drawRange.count;i++){
      const j=g.index.getX(i),x=a.getX(j)-cx,z=a.getZ(j)-cz;
      const u=z*nx-x*nz,v=x*nx+z*nz;
      assert.ok(Math.abs(u)<=half+.0001);
      if(Math.abs(u)<=.12)assert.ok(a.getY(j)>.25&&v<.291);
      assert.ok(v>=-.0001&&v<=depth+.0001);
    }
  }
  batch.reset();
  batch.finish();
  assert.equal(batch.mesh.visible,false);
  assert.equal(batch.mesh.geometry.drawRange.count,0);
});

test('side walls meet the back, the entry stays open below the veranda and scooter bays stay inside',()=>{
  const batch=new GardenWalls();
  let rides=0;
  for(const area of ['sainikpuri','jubilee','himayatnagar'])for(let cx=0;cx<12;cx++){
    batch.reset();
    const plot={cx,cz:0,nx:0,nz:1,half:1.2,depth:1};
    batch.add(plot,()=>0,area,{half:1.5,back:2},(x,z)=>{
      assert.ok(x-cx>.23&&x-cx<1&&z>.4&&z<.8); rides++;
    });
    batch.finish();
    const {index,attributes:{position:a},drawRange:{count}}=batch.mesh.geometry;
    const sides=new Set();
    for(let i=0;i<count;i+=3){
      const ids=[0,1,2].map(k=>index.getX(i+k));
      const xs=ids.map(j=>a.getX(j)-cx),zs=ids.map(j=>a.getZ(j));
      if(Math.min(...zs)<=-1.999&&Math.max(...zs)>.9)sides.add(Math.sign(xs[0]));
      if(Math.max(...zs)<=0||Math.min(...ids.map(j=>a.getY(j)))>.25)continue;
      assert.ok(Math.max(...xs)<-.12||Math.min(...xs)>.12);
    }
    assert.equal(sides.size,2);
    batch.light(0);batch.light(1);
    assert.equal(batch.mesh.geometry.drawRange.count,count);
  }
  assert.ok(rides>0&&rides<36);
});

test('Abids shops point at signed elevations and share a single bazaar builder',async()=>{
  const {cityLifeSites,abidsShopSites}=await loadSource('city-life-places');
  const {SiteArt}=await loadSource('site-model-kit');
  const {buildNeighbourhood}=await loadSource('city-life-models');
  const bazaar=cityLifeSites.find(s=>s.id==='abids-sunday-book-bazaar');
  assert.equal(cityLifeSites.filter(s=>s.key===bazaar.key).length,1);
  const art=new SiteArt(bazaar,{sampleSurface:()=>0,surfaceGrids:[]});
  for(const _ of buildNeighbourhood(art,bazaar)){}
  const {facadeLogos}=await loadSource('facade-logos');
  for(const caption of ['VAN HEUSEN','Allen Solly','Bata','J&K Bank','Swiss Castle','Clovia','essensuals','BARBEQUE NATION']){
    const mark=art.signs.find(s=>s.caption===caption);
    assert.ok(mark&&!mark.paintMark&&mark.logo!==null,caption);
    assert.ok(facadeLogos.has((mark.logo??caption).toUpperCase()),caption);
  }
  for(const shop of abidsShopSites){
    assert.equal(shop.artworkSiteId,bazaar.id);
    const [x,z]=shop.center;
    const word=shop.name.split(/[, ]/)[0].toUpperCase();
    const sign=art.signs.find(s=>s.caption.toUpperCase().includes(word));
    assert.ok(sign,shop.name);
    const {a,b}=sign,dx=b[0]-a[0],dz=b[2]-a[2];
    assert.ok(Math.hypot((a[0]+b[0])/2-x,(a[2]+b[2])/2-z)<.55,shop.name);
    assert.ok((dx*Math.cos(shop.angle)-dz*Math.sin(shop.angle))/Math.hypot(dx,dz)>.77,shop.name);
  }
});

test('Chirag Ali Lane and the Tilak Road shops each have one mesh owner and finite geometry',async()=>{
  const {cityLifeSites,southTenants}=await loadSource('city-life-places');
  const {SiteArt}=await loadSource('site-model-kit');
  const {buildNeighbourhood}=await loadSource('city-life-models');
  const blocks=new Set(southTenants.map(s=>s.artworkSiteId));
  const footprints=new Set();
  for(const id of blocks){
    const site=cityLifeSites.find(s=>s.id===id);
    const art=new SiteArt(site,{sampleSurface:(x,z)=>.002*x-.003*z,surfaceGrids:[]},18);
    for(const _ of buildNeighbourhood(art,site)){}
    for(const key of site.footprintIds){
      assert.ok(!footprints.has(key));
      footprints.add(key);
    }
    for(const t of southTenants.filter(t=>t.artworkSiteId===id)){
      assert.equal(t.key,site.key);
      assert.equal(t.footprintIds.length,0);
    }
    if(site.key==='city-life:karimabad')assert.ok(art.parkedVehicles.length>10);
    if(site.key==='city-life:hollywood'){
      assert.ok(art.signs.find(s=>s.caption==='Hollywood Footwear').paintMark);
      assert.ok(art.signs.find(s=>s.caption==='KAMAL WATCH CO.'));
    }
    if(site.key==='city-life:orient-estate'){
      const {facadeLogos}=await loadSource('facade-logos');
      for(const name of ['Samsonite','VIP','LUMOS']){
        const sign=art.signs.find(s=>s.caption===name);
        assert.ok(sign&&!sign.paintMark&&sign.logo!==null&&facadeLogos.has(name.toUpperCase()),name);
      }
      assert.ok(art.signs.find(s=>s.caption==='UCO BANK').paintMark);
    }
    const model=art.finish({value:1});
    model.traverse(mesh=>{
      if(!mesh.isMesh)return;
      assert.ok(Number.isFinite(mesh.geometry.boundingSphere?.radius),id);
      mesh.geometry.dispose();mesh.material.dispose();
    });
  }
  assert.equal(blocks.size,3);
  assert.equal(footprints.size,17);
  assert.ok(!footprints.has('b09e2b4c-9682-4b9c-8b11-b47e5daa1968'));
});

test('Abids and Nampally replacement parcels have exclusive footprints with a clear gate and planted perimeter',async()=>{
  const {kotiAbidsContext,kotiAbidsSites}=await loadSource('koti-abids-places');
  const {readFileSync}=await import('node:fs');
  const plans=JSON.parse(readFileSync(new URL('../src/abids-parcels.json',import.meta.url),'utf8'));
  const ids=new Set();
  function inside([x,z],ring){
    let hit=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[c,d]=ring[j];
      if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
    }
    return hit;
  }
  for(const [key,p] of Object.entries(plans)){
    const host=[...kotiAbidsSites,...kotiAbidsContext].filter(s=>s.key==='koti-abids:'+key);
    assert.equal(host.length,1,key);
    assert.ok(host[0].footprintIds.length,key);
    for(const id of host[0].footprintIds){
      assert.ok(!ids.has(id),key);
      ids.add(id);
    }
    assert.ok(p.shell.every(point=>inside(point,p.site)),key);
    assert.ok(inside(p.core,p.shell),key);
    assert.ok(!inside(p.approach,p.site),key);
    assert.ok(p.trees.length&&p.trees.every(t=>inside(t,p.site)&&!inside(t,p.shell)),key);
    assert.ok(p.gate<p.site.length&&p.front<p.shell.length,key);
  }
  assert.equal(ids.size,24);
  const {nampallyContext}=await loadSource('nampally-places');
  for(const street of nampallyContext)for(const id of street.footprintIds){
    assert.ok(!ids.has(id),street.id+' still owns '+id);
  }
  for(const name of ['Prathibha Bhavan','Commercial Taxes Complex','Manoranjan Complex','Nampally Warehouses','Gruhakalpa Complex']){
    assert.equal(kotiAbidsSites.filter(s=>s.name===name).length,1,name);
  }
});
