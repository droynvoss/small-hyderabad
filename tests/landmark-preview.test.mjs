import test from 'node:test';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadSource as load} from './load-source.mjs';
import {Color,Frustum,Group} from 'three';
import {pointInPolygon} from '../src/geo.mjs';

test('new districts preview the actual glazing and lamps through the detail transition',async()=>{
  const {citySites}=await load('city-site-places');
  const {siteModules}=await load('city-site-models');
  const {SiteArt,surveyedRooms,roomStrength,setModelNight}=await load('site-model-kit');
  const {LandmarkPreviews}=await load('landmark-preview');
  const plans=JSON.parse(readFileSync('src/landmark-previews.json','utf8'));
  const sites=citySites.filter(s=>!s.artworkSiteId&&surveyedRooms(s.key));
  for(const {id} of sites){
    const plan=plans[id];
    assert.ok(plan?.blocks.every(b=>b[5]===0),id+' inherited a generic window grid');
    if(!['forum-mall-rajendra-nagar','aloft-rajendra-nagar'].includes(id))assert.ok(plan.windows?.[1].length,id);
  }

  const {TerrainField}=await load('terrain');
  const meta=JSON.parse(readFileSync('public/data/terrain.json','utf8'));
  const bytes=gunzipSync(readFileSync('public/data/'+meta.demUrl));
  const terrain=new TerrainField(meta,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),8,64);
  const site=sites.find(s=>s.id==='auro-the-regent');
  const [models]=await siteModules(site);
  const art=new SiteArt(site,terrain);
  for(const _ of models.builders[site.key](art,models.survey?.[site.key]??{},site)){}
  const live=art.finish({value:1});
  setModelNight(live,true);
  const root=new Group(),coverage={value:0},view=new Frustum();
  for(const plane of view.planes)plane.constant=10000;
  const previews=new LandmarkPreviews(root,terrain,{value:1},plans);
  previews.register(site,coverage);
  previews.update(view,true);
  const lamps=previews.lamps.get(coverage).anchors;
  assert.ok(lamps.length>0);
  assert.equal(lamps.length,live.userData.nightLights.length);
  for(const [i,{position,range,power}] of lamps.entries()){
    const light=live.userData.nightLights[i];
    assert.ok(position.every((v,j)=>Math.abs(v-light.position[j])<.0051));
    assert.equal(range,light.range);
    assert.equal(power,light.power);
  }
  // Compare the sill elevations for each light level in the actual GPU buffers.
  // Allow for the preview's millimetre rounding instead of snapping across storeys.
  const near=roomStrength.map(()=>[]),far=roomStrength.map(()=>[]);
  live.traverse(mesh=>{
    if(mesh.name!=='glass')return;
    assert.ok(mesh.material.emissiveIntensity>0);
    const {position,roomLight}=mesh.geometry.attributes;
    for(let i=0;i<position.count;i+=6){
      near[roomStrength.indexOf(roomLight.array[i])].push(Math.min(position.getY(i),position.getY(i+2)));
    }
  });
  const {position,facade}=root.getObjectByName('landmark-outline').geometry.attributes;
  for(let i=0;i<facade.count;){
    if(facade.getW(i)>=0){i++;continue;}
    const mask=-1-facade.getW(i),rows=facade.getX(i+2);
    const y=position.getY(i),pitch=(position.getY(i+2)-y)/rows;
    for(let j=0;j<Math.ceil(rows);j++)far[(mask>>>(2*j))&3].push(y+j*pitch);
    i+=6;
  }
  for(let i=0;i<near.length;i++){
    assert.ok(near[i].length>100);
    assert.equal(far[i].length,near[i].length);
    near[i].sort((a,b)=>a-b);
    far[i].sort((a,b)=>a-b);
    assert.ok(near[i].every((y,j)=>Math.abs(y-far[i][j])<.002));
  }
  for(const group of [root,live])group.traverse(mesh=>{
    mesh.geometry?.dispose();
    mesh.material?.dispose();
  });
});

test('updated landmarks use the same overview while loading, zoomed out and after eviction',async()=>{
  const {citySites}=await load('city-site-places');
  const {regionalWorks}=await load('factory-west');
  const {hitecOffices}=await load('hitec-office-data');
  const {LandmarkPreviews}=await load('landmark-preview');
  const data=JSON.parse(readFileSync('src/landmark-previews.json','utf8'));
  const parent=new Group(),view=new Frustum();
  // Use an orthogonal view large enough to include both map regions.
  for(const plane of view.planes)plane.constant=10000;
  const terrain={sampleSurface:()=>0,surfaceGrids:[{bounds:[-4000,-2800,2800,2800],segments:512}]};
  const previews=new LandmarkPreviews(parent,terrain,{value:0});
  const {freightPreviews}=await load('rgia-layout');
  const sites=[...freightPreviews,...citySites.filter(s=>!s.artworkSiteId),...regionalWorks,...hitecOffices];
  const fade={value:0};
  previews.register({id:'unrelated',center:[0,0]},fade);
  assert.equal(previews.replaces(fade),false);
  const changes=sites.filter(s=>s.key==='alwal:loyola'||/^(factory|estate|kompally|bowenpally|raam|suchitra|trimulgherry|kompally-more|anandbagh):/.test(s.key)||regionalWorks.includes(s)||hitecOffices.includes(s));
  for(const site of changes)assert.ok(data[site.id],site.id);
  for(const id of ['deloitte-towers','tcs-deccan-park','icici-bank-towers','amazon-hyd13','prestige-skytech'])
    assert.ok(data[id]?.blocks.length,id);
  for(const {id,building} of freightPreviews)
    assert.equal(data[id]?.blocks.length,building.solar?6:1,id);
  const uniforms=[];
  for(const id of Object.keys(data)){
    const site=sites.find(s=>s.id===id);
    assert.ok(site,id);
    const coverage={value:0};
    previews.register(site,coverage);
    assert.ok(previews.replaces(coverage),id);
    uniforms.push(coverage);
  }
  previews.update(view,true);
  assert.equal(parent.children.length,uniforms.length);
  const count=parent.children.length;
  for(const group of parent.children){
    assert.ok(group.visible);
    assert.ok(group.children.length>=1&&group.children.length<=2);
    for(const mesh of group.children){
      const {position,color,facade}=mesh.geometry.attributes;
      assert.ok(position.count>0&&position.count%3===0,group.name);
      assert.ok(position.array.every(Number.isFinite),group.name);
      assert.equal(position.count,color.count);
      if(mesh.name!=='canopy')assert.equal(position.count,facade.count);
    }
  }
  for(const u of uniforms)u.value=1;
  previews.update(view,true);
  assert.ok(parent.children.every(g=>!g.visible));
  for(const u of uniforms)u.value=.5;
  previews.update(view,false);
  assert.ok(parent.children.every(g=>g.visible&&!g.children[1]?.visible));
  for(const u of uniforms)u.value=0;
  previews.update(view,true);
  assert.equal(parent.children.length,count);
  assert.ok(parent.children.every(g=>g.visible&&g.children.every(m=>m.visible)));
  const bowl=data['rajiv-gandhi-cricket-stadium'];
  assert.ok(bowl.blocks.some(([rings])=>rings.length===2));
  assert.ok(bowl.faces.length);
  for(const group of parent.children)for(const mesh of group.children){
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
});

test('lakefront and campus previews keep the actual buildings and share tenant coverage',async()=>{
  const {citySites}=await load('city-site-places');
  const plans=JSON.parse(readFileSync('src/landmark-previews.json','utf8'));
  const workshops=JSON.parse(readFileSync('src/industrial-belt-index.json','utf8'));
  for(const {key,id,artworkSiteId} of citySites){
    if(!/^(sagar|ranigunj|west-campus|madhapur-campus|raj-campus|gundla|freight|kattedan):/.test(key)&&
        !(key.startsWith('workyard:')&&Object.hasOwn(workshops,key.slice(9))))continue;
    assert.ok(plans[artworkSiteId??id]?.blocks.length,id);
    if(artworkSiteId)assert.ok(!plans[id],id+' must share the host preview');
  }
  for(const id of ['lok-bhavan-telangana','tcs-synergy-park','indian-immunologicals-gachibowli',
      'malla-reddy-health-city','bhel-ramachandrapuram-works']){
    const plan=plans[id];
    assert.ok(plan.blocks.length>10&&plan.trees.length&&plan.land.length,id);
  }
  for(const site of citySites){
    if(site.key.startsWith('waterfront:')&&site.footprintIds.length)
      assert.ok(plans[site.id]?.blocks.length,site.id);
  }
  assert.ok(plans['ntr-ghat'].faces.length);
  const rotary=plans['swami-vivekananda-statue'];
  assert.ok(rotary.land.length&&rotary.faces.length);
  // Screen panels must remain behind the figure, including the curved ends.
  for(const [points] of rotary.faces){
    for(let i=0;i<points.length;i+=3){
      const depth=points[i]*Math.sin(.96)+points[i+1]*Math.cos(.96);
      assert.ok(depth<-8,'Rotary Park screen crosses the statue');
    }
  }
  const lanes=citySites.find(s=>s.id==='james-street-back-lanes');
  assert.equal(plans[lanes.id].blocks.length,lanes.footprintIds.length);
  const [plinth,showroom,tower]=plans['shapoorji-towers'].blocks;
  assert.deepEqual(plinth[0],tower[0]);
  assert.deepEqual(showroom[0],tower[0]);
  assert.equal(plinth[2],showroom[1]);
  assert.equal(showroom[2],tower[1]);
  const [canopy,,...legs]=plans['bharat-petroleum-ranigunj'].blocks;
  assert.equal(legs.filter(b=>b[1]<canopy[1]&&b[2]>=canopy[1]).length,2);
  assert.ok(plans['saidani-ma-tomb'].faces.length>0);
});

test('MGBS roof and preview leave the full metro transfer gallery clear',async()=>{
  const {mgbsSkywalks}=await load('mgbs-layout');
  const {busOutlines}=await load('bus-places');
  const plan=JSON.parse(readFileSync('src/landmark-previews.json','utf8'))['mahatma-gandhi-bus-station'];
  const roof=busOutlines.mgbs;
  const packed=roof.flatMap(([x,z])=>[Math.round((x-208)*100),Math.round((z-300)*100)]);
  assert.ok(plan.blocks.some(([[ring]])=>ring.length===packed.length&&ring.every((n,i)=>n===packed[i])));
  const {terminal}=mgbsSkywalks(()=>0);
  for(let i=1;i<terminal.length;i++){
    const [x,,z]=terminal[i-1],[a,,b]=terminal[i],dx=a-x,dz=b-z,len=Math.hypot(dx,dz);
    for(let j=0;j<=12;j++)for(const offset of [-.46,0,.46]){
      assert.ok(!pointInPolygon(x+dx*j/12+dz*offset/len,z+dz*j/12-dx*offset/len,roof));
    }
  }
});

test('Financial District campuses share a zoom band and keep their surveyed grounds before detail arrives',async()=>{
  const {financialPrecinctSites}=await load('financial-precinct-places');
  const {LandmarkPreviews}=await load('landmark-preview');
  const plans=JSON.parse(readFileSync('src/landmark-previews.json','utf8'));
  const view=new Frustum(),root=new Group(),terrain={
    sampleSurface:()=>0,surfaceGrids:[{bounds:[-1600,-400,-1000,200],segments:64}],
  };
  for(const plane of view.planes)plane.constant=2000;
  const previews=new LandmarkPreviews(root,terrain,{value:0},plans);
  for(const site of financialPrecinctSites){
    assert.ok(plans[site.id]?.blocks.length&&plans[site.id].land.length,site.id);
    assert.deepEqual(site.detailSpan,financialPrecinctSites[0].detailSpan);
    previews.register(site,{value:0});
  }
  for(const [span,tier] of [[350,'Silhouette'],[220,'Preview'],[108,'Preview'],[350,'Silhouette']]){
    previews.update(view,true,span);
    const visible=root.children.filter(child=>child.visible);
    assert.deepEqual(visible.map(child=>child.name),financialPrecinctSites.map(site=>tier+' '+site.id));
  }
  const slabs=plans['google-nanakramguda-campus'].blocks.filter(([rings])=>rings.length>1);
  assert.equal(slabs.length,1);
  assert.equal(slabs[0][5],10);
  root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
});

test('sunlit lawns stay green in both site geometry and previews without tinting paving',async()=>{
  const {SiteArt}=await load('site-model-kit');
  const {LandmarkPreviews}=await load('landmark-preview');
  const terrain={sampleSurface:()=>0,surfaceGrids:[{bounds:[-10,-10,10,10],segments:2}]};
  const site={id:'lawn',center:[0,0]},ring=[[1,1],[2,1],[2,2],[1,2]];
  const land=[],art=new SiteArt(site,terrain);
  const grass=['#829563','#929f79','#b6cd93','#aac887','#a9c78a','#99b877','#9eae74'];
  const other=['#baa789','#e6cd9e','#a49b8e','#fff5cf','#53a1b1','#416f48','#d2d7b9','#dfe4d7','#d4d5bc','#bfc0ad','#b3b7a0'];
  for(const [i,color] of [...grass,...other].entries()){
    const p=ring.map(([x,z])=>[x+(i%4)*2,z+Math.floor(i/4)*2]);
    art.grade(p,.01,color);
    land.push([[p.flat().map(v=>v*100)],10,color]);
  }
  const root=new Group(),plans={lawn:{land,roads:[],faces:[],blocks:[],trees:[]}};
  const preview=new LandmarkPreviews(root,terrain,{value:0},plans);
  preview.register(site,{value:0});
  const view=new Frustum();
  for(const plane of view.planes)plane.constant=100;
  preview.update(view,true);
  const mesh=art.finish({value:1}).getObjectByName('ground');
  const outline=root.getObjectByName('landmark-outline');
  const colors=mesh.geometry.attributes.color;
  assert.deepEqual(colors.array,outline.geometry.attributes.color.array);
  const swatches=new Set();
  for(let i=0;i<colors.count;i++)swatches.add(new Color().fromBufferAttribute(colors,i).getHexString());
  for(const color of other)assert.ok(swatches.delete(color.slice(1)),color);
  assert.equal(swatches.size,grass.length);
  for(const hex of swatches){
    const {r,g,b}=new Color('#'+hex);
    assert.ok(g>r*1.6&&g>b*1.5&&g<.4,hex);
    assert.ok(Math.abs(r-b)<.12*g,hex+' drifted away from the terrain green');
  }
  for(const m of [mesh,outline]){m.geometry.dispose();m.material.dispose();}
});

test('distant landmarks retain their surveyed form without mounting detail during a flyover',async()=>{
  const {LandmarkPreviews}=await load('landmark-preview');
  const plans=JSON.parse(readFileSync('src/landmark-previews.json','utf8'));
  const view=new Frustum(),root=new Group(),terrain={
    sampleSurface:()=>0,surfaceGrids:[{bounds:[-100,-100,100,100],segments:32}],
  };
  for(const plane of view.planes)plane.constant=100;
  const previews=new LandmarkPreviews(root,terrain,{value:0},plans);
  const ids=['rajiv-gandhi-cricket-stadium','dr-mcr-tims-sanathnagar'];
  const coverage=ids.map(()=>({value:0}));
  ids.forEach((id,i)=>previews.register({id,radius:25,center:[0,0]},coverage[i]));
  assert.equal(previews.update(view,true,1250),false);
  assert.equal(previews.update(view,true,540,0),true);
  assert.equal(root.children.length,0);
  assert.equal(previews.update(view,true,540,Number.MIN_VALUE),true);
  assert.equal(root.children.length,1);
  assert.equal(previews.update(view,true,540),false);
  assert.equal(root.children.length,2);
  const shells=ids.map(id=>root.getObjectByName('Silhouette '+id));
  for(const shell of shells){
    assert.equal(shell.children.length,1);
    const geometry=shell.children[0].geometry;
    assert.ok(!geometry.hasAttribute('facade'));
    assert.ok(geometry.attributes.position.count>100);
    assert.ok(geometry.attributes.position.array.every(Number.isFinite));
  }
  assert.equal(shells[0].children[0].material,shells[1].children[0].material);
  previews.update(view,true,268);
  assert.ok(shells.every(shell=>shell.visible));
  previews.update(view,true,100,0);
  assert.ok(shells.every(shell=>shell.visible));
  previews.update(view,true,100);
  assert.ok(shells.every(shell=>!shell.visible));
  for(const id of ids)assert.ok(root.getObjectByName('Preview '+id).visible);
  coverage[0].value=.5;
  previews.update(view,true,500);
  assert.ok(!shells[0].visible&&shells[1].visible);
  coverage[0].value=0;
  previews.update(view,true,1200);
  assert.ok(root.children.every(g=>!g.visible));
  root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
});

test('a slow frame fills the nearest hole before upgrading an existing silhouette',async()=>{
  const {LandmarkPreviews}=await load('landmark-preview');
  const root=new Group(),view=new Frustum(),target={x:16,z:0};
  for(const plane of view.planes)plane.constant=100;
  const plan={land:[],faces:[],trees:[],roads:[],
    blocks:[[[[0,0,100,0,100,100,0,100]],0,900,'#eee','#aaa',2]]};
  const previews=new LandmarkPreviews(root,{surfaceGrids:[],sampleSurface:()=>0},{value:0},{west:plan,east:plan});
  previews.register({id:'west',center:[-16,0],radius:1},{value:0});
  previews.register({id:'east',center:[16,0],radius:1},{value:0});
  assert.ok(previews.update(view,true,500,Number.MIN_VALUE,target));
  assert.equal(root.children[0].name,'Silhouette east');
  assert.ok(previews.update(view,true,70,Number.MIN_VALUE,target));
  assert.deepEqual(root.children.filter(g=>g.visible).map(g=>g.name),['Silhouette east','Preview west']);
  assert.equal(previews.update(view,true,70,1,target),false);
  assert.deepEqual(root.children.filter(g=>g.visible).map(g=>g.name),['Preview west','Preview east']);
  previews.update(view,true,500,0,target);
  assert.deepEqual(root.children.filter(g=>g.visible).map(g=>g.name),['Silhouette east','Preview west']);
  root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
});
