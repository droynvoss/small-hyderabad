import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'vite';
import {Frustum,Group} from 'three';

test('updated landmarks use the same overview while loading, zoomed out and after eviction',async t=>{
  const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},
    server:{middlewareMode:true,hmr:false,ws:false,watch:null}});
  t.after(()=>server.close());
  const load=name=>server.ssrLoadModule('/src/'+name+'.ts');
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
  const changes=sites.filter(s=>/^factory:|^estate:/.test(s.key)||regionalWorks.includes(s)||hitecOffices.includes(s));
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
