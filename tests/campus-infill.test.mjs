import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'vite';
import {gunzipSync} from 'node:zlib';
import {pointInPolygon} from '../src/geo.mjs';

const load=file=>JSON.parse(readFileSync(new URL('../src/campus-infill-'+file+'.json',import.meta.url),'utf8'));
const index=load('index'),plans=load('layouts');

test('campus detail has one layout per site and unique base building ownership',()=>{
  assert.deepEqual(Object.keys(index).sort(),Object.keys(plans).sort());
  const owners=new Map();
  for(const [id,site] of Object.entries(index)){
    if(!site.existing)assert.ok(plans[id].blocks?.length,id);
    if(site.clear){
      const [x,z,right,bottom]=site.clear;
      assert.ok(x<right&&z<bottom,id);
    }
    for(const [key,height] of site.refs){
      assert.ok(Number.isFinite(height)&&height>=0,id);
      assert.ok(!owners.has(key),`${id} and ${owners.get(key)} share ${key}`);
      owners.set(key,id);
    }
  }
});

test('neighbouring Financial District complexes retain separate towers',()=>{
  for(const [id,count] of Object.entries({
    'prestige-high-fields':10,'prestige-skytech':2,'rajapushpa-eterna':3,'vajras-jasmine-county':5,
  })){
    const towers=plans[id].blocks.filter(([, ,levels])=>levels>=10);
    assert.equal(towers.length,count,id);
    assert.equal(new Set(towers.map(([, , ,center])=>center.slice(0,2).join())).size,count,id);
  }
});

function intersects(path,wall){
  const side=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x);
  for(let i=1;i<path.length;i++)for(let j=1;j<wall.length;j++){
    const a=path[i-1],b=path[i],c=wall[j-1],d=wall[j];
    if([0,1].some(k=>Math.max(a[k],b[k])<Math.min(c[k],d[k])||Math.max(c[k],d[k])<Math.min(a[k],b[k])))continue;
    if(side(a,b,c)*side(a,b,d)<=0&&side(c,d,a)*side(c,d,b)<=0)return true;
  }
  return false;
}

test('school drives and Boulder Hills entrances stay clear of perimeter walls',()=>{
  const precincts=JSON.parse(readFileSync(new URL('../src/boulder-precincts.json',import.meta.url),'utf8'));
  for(const [id,plan] of Object.entries({...plans,...precincts})){
    const paths=plan.entry?[plan.entry,...plan.walks]:plan.paths??[];
    for(const path of paths)for(const wall of plan.walls??[])assert.ok(!intersects(path,wall),id);
  }
});

test('club paths use the gates and avoid buildings, courts and pools',()=>{
  const survey=name=>JSON.parse(readFileSync(new URL('../src/'+name+'.json',import.meta.url),'utf8'));
  const {picket,deccan}=survey('club-grounds-survey');
  for(const site of [picket,deccan]){
    const ends=lines=>lines.flatMap(line=>[line[0],line.at(-1)]).map(String).sort();
    assert.deepEqual(ends(site.walls),ends(site.gates));
    for(const gate of site.gates)assert.equal(site.drives.filter(d=>intersects(d,gate)).length,1);
    const fields=site===picket?[...site.courts,...site.pools,site.cricket]:[site.court,site.pool];
    const buildings=site===picket?survey('cantonment-layout').club:site.buildings.map(b=>b.p);
    for(const line of [...site.walls,...site.drives]){
      for(const field of [...buildings,...fields]){
        assert.ok(!intersects(line,[...field,field[0]])&&!pointInPolygon(...line[0],field));
      }
    }
    for(const path of site.drives)for(const wall of site.walls)assert.ok(!intersects(path,wall));
  }
});

test('each mapped building belongs to one place and shared artwork resolves',async t=>{
  const server=await createServer({
    configFile:false,optimizeDeps:{noDiscovery:true},
    server:{middlewareMode:true,hmr:false,ws:false,watch:null},
  });
  t.after(()=>server.close());
  const {citySites,citySiteById}=await server.ssrLoadModule('/src/city-site-places.ts');
  assert.equal(citySiteById.size,citySites.length);
  await t.test('Club Emporio resolves the former café link and builds its full shopfront',async()=>{
    const mall=citySiteById.get('coffee-cup-secunderabad');
    assert.equal(mall.name,'Club Emporio Mall');
    assert.ok(mall.aliases.includes('Club Emporio'));
    const {diningBuilders}=await server.ssrLoadModule('/src/dining-models.ts');
    const {SiteArt}=await server.ssrLoadModule('/src/site-model-kit.ts');
    const art=new SiteArt(mall,{sampleSurface:()=>0,surfaceGrids:[]});
    try{assert.ok([...diningBuilders[mall.key](art)].length);}
    finally{art.dispose();}
  });
  await t.test('outer campuses, venues and lake shores build with clear approaches',async()=>{
    const {fringeSites}=await server.ssrLoadModule('/src/fringe-places.ts');
    const {fringeBuilders}=await server.ssrLoadModule('/src/fringe-models.ts');
    const {lakeBuilders}=await server.ssrLoadModule('/src/fringe-lakes.ts');
    const {SiteArt}=await server.ssrLoadModule('/src/site-model-kit.ts');
    const {neighbourhoodSites}=await server.ssrLoadModule('/src/neighbourhood-places.ts');
    const {neighbourhoodBuilders,neighbourhoodActivity}=await server.ssrLoadModule('/src/neighbourhood-models.ts');
    const {additionalCivicBuilders}=await server.ssrLoadModule('/src/additional-civic-models.ts');
    const {trimulgherryJail}=await server.ssrLoadModule('/src/cantonment-heritage.ts');
    const builders={...fringeBuilders,...lakeBuilders,...neighbourhoodBuilders,...additionalCivicBuilders,'cantonment:jail':trimulgherryJail};
    const vehicles={
      'sudha-cars-museum':['showroom-vw-beetle','showroom-baleno','cab'],
      'trimulgherry-head-post-office':['truck','scooter'],
      'bhramaramba-mallikarjuna':['scooter','showroom-baleno','car'],
      'laxmi-kala-mandir':['scooter','showroom-baleno'],
    };
    const local=JSON.parse(readFileSync(new URL('../src/neighbourhood-layouts.json',import.meta.url),'utf8'));
    const layouts=JSON.parse(readFileSync(new URL('../src/fringe-layouts.json',import.meta.url),'utf8'));
    assert.equal(fringeSites.length,10);
    assert.equal(neighbourhoodSites.length,9);
    for(const site of [...fringeSites,...neighbourhoodSites,citySiteById.get('trimulgherry-jail'),citySiteById.get('sudha-cars-museum')]){
      assert.equal(citySiteById.get(site.id)?.key,site.key);
      const [family,key]=site.key.split(':');
      const layout=family==='local'?local[key]:layouts[key];
      if(layout){
        for(const path of layout.paths)for(const wall of layout.wall)assert.ok(!intersects(path,wall),site.id);
        for(const block of layout.blocks){
          const [u,v,w,d]=block,angle=block[family==='local'?4:5];
          const c=Math.cos(angle),s=Math.sin(angle);
          const inside=([x,z])=>Math.abs((x-u)*c+(z-v)*s)<w/2&&Math.abs((z-v)*c-(x-u)*s)<d/2;
          if(family==='local'){
            const corners=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>
              [u+(a*w*c-b*d*s)/2,v+(a*w*s+b*d*c)/2]);
            for(const line of [...layout.paths,...layout.wall]){
              assert.ok(!intersects(line,corners)&&!inside(line[0]),site.id+' entrance or wall crosses a block');
            }
          }
          assert.ok(!layout.trees.some(inside),site.id+' tree inside building');
          assert.ok(!layout.wall.flat().some(inside),site.id+' wall inside building');
        }
      }
      const art=new SiteArt(site,{sampleSurface:(x,z)=>.008*x+.005*z,surfaceGrids:[]},16,true);
      try{
        assert.ok([...builders[site.key](art)].length);
        if(site.key==='local:post'){
          const walk=neighbourhoodActivity(site,art,{value:1});
          const heads=walk.group.getObjectByName('pedestrian-heads');
          assert.equal(heads.count,12);
          const initial=heads.instanceMatrix.array.slice();
          walk.update(1);
          const current=heads.instanceMatrix.array;
          for(let i=12;i<initial.length;i+=32){
            assert.ok(Math.hypot(current[i]-initial[i],current[i+2]-initial[i+2])>.04,'stationary postal visitor');
          }
          // Replay longer than a full lap of both paths. Include shoulder
          // clearance on all sides, even at the two turns beside the gate.
          const {origin,pads,blocks}=local.post;
          const obstacles=[...blocks,[.12,.057,.806,.615,1.496],[-.866,.948,.087,.087,0],[2.782,1.058,.087,.087,0]];
          for(let frame=0;frame<720;frame++){
            walk.update(frame/10);
            for(let i=12;i<current.length;i+=32){
              const x=current[i]+site.center[0]-origin[0],z=current[i+2]+site.center[1]-origin[1];
              assert.ok(x> -1.04,'visitor beyond the gate');
              for(const dx of [-.15,.15])for(const dz of [-.15,.15]){
                assert.ok(pointInPolygon(x+dx,z+dz,pads[0]),'visitor near the boundary');
              }
              for(const [u,v,w,d,turn] of obstacles){
                const c=Math.cos(turn),s=Math.sin(turn);
                assert.ok(Math.abs((x-u)*c+(z-v)*s)>w/2+.082||Math.abs((z-v)*c-(x-u)*s)>d/2+.082,
                  'visitor intersects post office, steps or lamp');
              }
            }
          }
          for(const mesh of walk.group.children){mesh.geometry.dispose();mesh.material.dispose();}
        }
        const parked=art.parkedVehicles??[];
        for(const kind of vehicles[site.id]??[])assert.ok(parked.some(p=>p.kind===kind),site.id+' missing '+kind);
        for(const p of parked)assert.ok([p.x,p.y,p.z,p.turn,p.length].every(Number.isFinite)&&p.length>0,site.id);
        const model=art.finish({value:1});
        assert.ok(model.children.length,site.id);
        model.traverse(mesh=>{
          if(!mesh.isMesh)return;
          assert.ok(Number.isFinite(mesh.geometry.boundingSphere?.radius),site.id);
          mesh.geometry.dispose();
          mesh.material.dispose();
        });
      }finally{art.dispose();}
    }
  });
  await t.test('outer landmarks leave their entrances open and render alongside Healthway',async()=>{
    const {SiteArt}=await server.ssrLoadModule('/src/site-model-kit.ts');
    const {outerBuilders}=await server.ssrLoadModule('/src/outer-landmark-models.ts');
    const {infrastructureBuilders}=await server.ssrLoadModule('/src/infrastructure-models.ts');
    const {cycleFrame}=await server.ssrLoadModule('/src/healthway-bike.ts');
    const {inExpansion}=await server.ssrLoadModule('/src/map-expansions.ts');
    const survey=JSON.parse(readFileSync(new URL('../src/outer-landmark-survey.json',import.meta.url),'utf8'));
    const check=(site,build,wall)=>{
      const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]},16,true);
      const path=art.path.bind(art);
      art.path=(line,...rest)=>{
        if(wall)assert.ok(!intersects(line,wall),site.name+' path crosses enclosure '+JSON.stringify(line));
        path(line,...rest);
      };
      try{
        assert.ok([...build(art,undefined,site)].length);
        const model=art.finish({value:1});
        assert.ok(model.children.length,site.id);
        model.traverse(mesh=>{
          if(!mesh.isMesh)return;
          assert.ok(Number.isFinite(mesh.geometry.boundingSphere?.radius),site.id);
          mesh.geometry.dispose();
          mesh.material.dispose();
        });
      }finally{art.dispose();}
    };
    for(const {id,origin:[x,z],turn,wall} of survey){
      const site=citySiteById.get(id);
      const ring=wall.map(([u,v])=>[x+u*Math.cos(turn)-v*Math.sin(turn),z+u*Math.sin(turn)+v*Math.cos(turn)]);
      const [a,b]=ring.at(-1);
      assert.ok(Math.hypot(ring[0][0]-a,ring[0][1]-b)>.8,id);
      assert.ok(pointInPolygon(...site.pin,ring),id);
      if(site.key==='outer:escape'){
        assert.ok(ring.every(p=>inExpansion(...p)),id);
        const {fortGrandRoads}=await server.ssrLoadModule('/src/fort-grand-roads.ts');
        assert.ok(fortGrandRoads.every(road=>!intersects(road.p,ring)),id);
      }
      check(site,outerBuilders[site.key],ring);
    }
    const frame=cycleFrame('teal');
    const before=frame.getAttribute('position').array.slice();
    check(citySiteById.get('healthway-solar-cycle-track'),infrastructureBuilders['infra:cycle']);
    assert.equal(cycleFrame('teal'),frame);
    assert.deepEqual(frame.getAttribute('position').array,before,'dock transforms must leave rider geometry intact');
  });
  await t.test('Wonderla has a single terrain-fitted preview independent of ride loading',async()=>{
    const {wonderlaOverview}=await server.ssrLoadModule('/src/wonderla-overview.ts');
    const sampleSurface=(x,z)=>Math.max(0,1-Math.abs(x-680)*.25);
    const mesh=wonderlaOverview({bounds:[640,2060,704,2124],surfaceSegments:16,sampleSurface});
    try{
      assert.ok(citySiteById.has(mesh.name));
      assert.equal(mesh.children.length,0);
      const pos=mesh.geometry.getAttribute('position');
      assert.ok(pos.count<12000&&pos.array.every(Number.isFinite));
      mesh.geometry.computeBoundingBox();
      const {min,max}=mesh.geometry.boundingBox;
      assert.ok(min.x<650&&max.x>694&&max.y>8);
      assert.ok(min.z<2077&&max.z>2113);
      // No long triangle should cut through the ridge in the entrance lawn.
      for(let i=0;i<pos.count;i+=3){
        const xs=[0,1,2].map(k=>pos.getX(i+k));
        if(Math.min(...xs)<679&&Math.max(...xs)>681){
          assert.ok(Math.max(...xs)-Math.min(...xs)<10);
        }
      }
    }finally{mesh.geometry.dispose();mesh.material.dispose();}
  });
  await t.test('Escape keeps a continuous reservoir, bridge approaches and independent site previews',async()=>{
    const {joinFortGrandInlet,fortGrandPoint,fortGrandLanes,isInletApproach}=await server.ssrLoadModule('/src/fort-grand-roads.ts');
    const {fortGrandOverview,inletVerge}=await server.ssrLoadModule('/src/fort-grand-overview.ts');
    const read=name=>JSON.parse(gunzipSync(readFileSync(new URL('../public/data/extensions/reservoirs/'+name+'.json.gz',import.meta.url))));
    const {water}=read('manifest');
    const edges=joinFortGrandInlet(water);
    assert.equal(edges.length,2);
    const [channel,pond]=edges;
    assert.ok(!intersects(channel,pond));
    for(let i=1;i<channel.length-2;i++)assert.ok(!intersects(channel.slice(i-1,i+1),channel.slice(i+1)),'bank crosses itself at '+i);
    const lake=water.find(w=>w.n==='Himayat Sagar');
    for(const [u,v] of [[-53.4,-82.7],[-28.66,-58.15],[-20.94,-53.54],[11.33,-3.74],[9.07,25.31],[-6.24,124.39]]){
      assert.ok(pointInPolygon(...fortGrandPoint(u,v),lake.p),[u,v].join());
    }
    const approaches=read('-7_8').roads.filter(isInletApproach);
    assert.ok(approaches.some(r=>intersects(r.p,channel)));
    assert.ok(approaches.every(r=>!intersects(r.p,pond)));
    assert.ok(fortGrandLanes.length>15&&fortGrandLanes.every(r=>!intersects(r.p,channel)));
    const previews=[...fortGrandOverview(()=>0)];
    assert.deepEqual(previews.map(m=>m.name),['escape-water-park','fort-grand','panchavati-park']);
    for(const mesh of previews)assert.ok(citySiteById.has(mesh.name));
    for(const mesh of [...previews,inletVerge(edges,()=>0)]){
      const positions=mesh.geometry.getAttribute('position');
      assert.ok(positions.count>0&&positions.count<3000&&positions.array.every(Number.isFinite));
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  });
  await t.test('Escape has a regional pin, connected approaches and bounded pool activity',async()=>{
    const site=citySiteById.get('escape-water-park');
    const {overviewLandmarks,siteDetailSpans}=await server.ssrLoadModule('/src/site-prominence.mjs');
    const {fortGrandRoads}=await server.ssrLoadModule('/src/fort-grand-roads.ts');
    const {escapeActivity}=await server.ssrLoadModule('/src/escape-activity.ts');
    assert.ok(overviewLandmarks.get(site.id)>1000);
    assert.ok(siteDetailSpans(site)[0]>200);
    const {roads}=JSON.parse(gunzipSync(readFileSync(new URL('../public/data/extensions/reservoirs/manifest.json.gz',import.meta.url))));
    const existing=new Set(roads.flatMap(({p})=>[String(p[0]),String(p.at(-1))]));
    assert.ok(existing.has(String(fortGrandRoads[0].p[0])));
    assert.ok(existing.has(String(fortGrandRoads[2].p[0])));
    assert.deepEqual(fortGrandRoads[0].p.at(-1),fortGrandRoads[2].p.at(-1));
    assert.ok(fortGrandRoads[0].p.some(p=>String(p)===String(fortGrandRoads[1].p[0])));
    const activity=escapeActivity(site,{floor:()=>0},{value:1});
    const [batch]=activity.group.children;
    assert.equal(activity.group.children.length,1);
    const first=batch.instanceMatrix.array.slice();
    try{
      for(let frame=1;frame<=180;frame++){
        activity.update(frame/30);
        assert.ok(batch.count>0&&batch.count<=batch.instanceMatrix.count);
        assert.ok(batch.instanceMatrix.array.every(Number.isFinite));
      }
      assert.notDeepEqual(first,batch.instanceMatrix.array);
      const version=batch.instanceMatrix.version;
      activity.update(6.01);
      assert.equal(batch.instanceMatrix.version,version);
    }finally{
      batch.geometry.dispose();
      batch.material.dispose();
      batch.dispose();
    }
  });
  const owners=new Map();
  for(const site of citySites){
    if(site.artworkSiteId){
      const source=citySiteById.get(site.artworkSiteId);
      assert.ok(source&&!source.artworkSiteId,site.id);
      assert.equal(site.footprintIds.length,0,site.id);
    }
    if(site.footprintHeights)assert.equal(site.footprintHeights.length,site.footprintIds.length,site.id);
    for(const id of site.footprintIds){
      assert.ok(!owners.has(id),site.id+' and '+owners.get(id)+' both claim '+id);
      owners.set(id,site.id);
    }
  }
});
