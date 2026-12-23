import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createServer} from 'vite';
import * as T from 'three';
import {tile} from '../scripts/map-distribution.mjs';
import decks from '../src/rail-halt-clearance.json' with {type:'json'};

const transit=JSON.parse(readFileSync('public/data/transit.json'));

test('MMTS platform clearance and passenger activity',async t=>{
  const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},
    server:{middlewareMode:true,hmr:false,ws:false,watch:null}});
  t.after(()=>server.close());
  const load=name=>server.ssrLoadModule('/src/'+name+'.ts');
  const {localRailSites}=await load('rail-station-sites');
  const {createRailStation}=await load('rail-station-models');
  const {railHaltMargins,overRailPlatform}=await load('rail-halt-margins');
  const {PassengerActivity}=await load('passenger-activity');
  const sites=localRailSites(transit),margins=railHaltMargins(200);

  await t.test('every in-bounds station gets continuous platform faces, clear walking lanes and usable heights',()=>{
    const visible=transit.stations.filter(s=>s.kind==='rail'&&!s.offMap);
    assert.deepEqual(visible.filter(s=>!sites.some(site=>site.id===s.id)),[]);
    for(const site of sites){
      const model=createRailStation(site,(x,z)=>.05*x+.025*z,[]);
      const {platformEdges,passengerWalks}=model.userData;
      assert.ok(platformEdges.length&&passengerWalks.length,site.id);
      const rows=decks[site.id];
      assert.ok(rows,site.id);
      const withinDeck=([x,,z],margin)=>rows.some(([width,...line])=>line.slice(1).some(([u,v],i)=>{
        const [a,b]=line[i],dx=u-a,dz=v-b;
        const f=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
        return Math.hypot(a+dx*f-x,b+dz*f-z)<=width/2-margin;
      }));
      for(const e of platformEdges)assert.ok(withinDeck(e.a,-.015)&&withinDeck(e.b,-.015),site.id);
      if(!site.stoppingLine)continue;
      for(const walk of passengerWalks.filter(w=>w.path)){
        for(const p of walk.path.points){
          assert.ok(withinDeck(p,.10),site.id);
          assert.ok(overRailPlatform(p[0],p[2]));
          assert.ok(Math.abs(p[1]-(.05*p[0]+.025*p[2]+.266))<.0001);
        }
      }
    }
  });
  for(const [id,key,stale] of [
    ['rail-malkajgiri','3_-3',['aa145','f7c02','d41af','6a854','b78cf','485cb']],
    ['rail-lalaguda-gate','3_-2',['5b2a2','ca3f2','d344d']]
  ])await t.test(id+' replaces old roofs and aerial path with a bridge, stairs and moving passengers',()=>{
    const site=sites.find(s=>s.id===id),[x,z]=site.origin;
    const model=createRailStation(site,()=>0,[]);
    assert.equal(model.userData.passengerWalks.filter(w=>w.kind==='stairs').length,2);
    const people=new PassengerActivity(),camera=new T.OrthographicCamera(-12,12,12,-12,.01,80);
    camera.position.set(x,20,z+6);
    camera.lookAt(x,0,z);
    camera.updateMatrixWorld();
    function positions(time){
      assert.ok(people.begin(time,camera,true,24,true));
      people.walks(model,.8);
      people.finish();
      const mesh=people.group.children[0];
      assert.ok(mesh.count>=12);
      const points=Array.from(mesh.instanceMatrix.array.slice(0,mesh.count*16));
      assert.ok(points.every(Number.isFinite));
      return points;
    }
    assert.notDeepEqual(positions(10),positions(12));

    const {building,pathCut}=margins(key);
    const {buildings}=tile('buildings',key);
    for(const prefix of stale){
      const roof=buildings.find(b=>b.id?.startsWith(prefix));
      assert.ok(roof,prefix);
      assert.equal(building(roof),undefined,prefix);
    }
    const bridges=tile('tiles',key).roads.filter(r=>r.y===1&&r.k==='footway'&&
      r.p.some(([a,b])=>Math.hypot(x-a,z-b)<2.9));
    assert.ok(bridges.length);
    assert.ok(bridges.some(r=>pathCut(r)?.(x,z)));
    if(id==='rail-lalaguda-gate'){
      const west=tile('tiles','3_-3').roads.find(r=>r.k==='footway'&&r.p[0][0]===634.61&&r.p[0][1]===-400.35);
      assert.ok(margins('3_-3').pathCut(west)?.(634.85,-400));
    }
    assert.equal(pathCut({k:'footway',y:-1,p:bridges[0].p}),undefined);
    assert.equal(pathCut({k:'primary',p:bridges[0].p}),undefined);
  });
});
