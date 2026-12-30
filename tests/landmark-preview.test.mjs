import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadSource as load} from './load-source.mjs';
import {Color,Frustum,Group} from 'three';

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

test('sunlit lawns stay green in both site geometry and previews without tinting paving',async()=>{
  const {SiteArt}=await load('site-model-kit');
  const {LandmarkPreviews}=await load('landmark-preview');
  const terrain={sampleSurface:()=>0,surfaceGrids:[{bounds:[-10,-10,10,10],segments:2}]};
  const site={id:'lawn',center:[0,0]},ring=[[1,1],[2,1],[2,2],[1,2]];
  const land=[],art=new SiteArt(site,terrain);
  const grass=['#b6cd93','#aac887','#a9c78a','#99b877','#9eae74'];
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
  }
  for(const m of [mesh,outline]){m.geometry.dispose();m.material.dispose();}
});
