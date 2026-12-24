import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'vite';
import {tile} from '../scripts/map-distribution.mjs';
import {pointInPolygon} from '../src/geo.mjs';
import {hitecOffices} from '../src/hitec-office-data.ts';

const json=path=>JSON.parse(readFileSync(path,'utf8'));

test('campus landscaping keeps parking, trees and pedestrian routes clear of buildings and water',async t=>{
  const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},
    server:{middlewareMode:true,hmr:false,ws:false,watch:null}});
  t.after(()=>server.close());
  const load=name=>server.ssrLoadModule('/src/'+name+'.ts');
  const {copingWidth}=await load('landmark-boundaries');
  const {SiteArt}=await load('site-model-kit');
  const {stadiumGrounds,genpactCampus}=await load('uppal-grounds');
  const {buildShilpa}=await load('hitec-fill-civic');
  const {hitecBuildingSites}=await load('hitec-fill-places');
  const {hitecCampusBuilders:offices}=await load('hitec-campus-models');
  const {westLandscapeBuilders:landscape}=await load('west-landscape-models');
  const {parts}=json('src/metro-nearby-survey.json').find(s=>s.id==='genpact-uppal');
  const towers=hitecOffices.map(({center:[x,z],rotation:r,plan})=>plan.map(([u,v])=>
    [x+u*Math.cos(r)+v*Math.sin(r),z+v*Math.cos(r)-u*Math.sin(r)]));
  const {hitecCampusSites,supersededHitecCampusFootprints}=await load('hitec-campus-places');
  const {metroNearbySites}=await load('metro-nearby-places');
  const nearby=(tileId,x,z,ids=[])=>tile('buildings',tileId).buildings
    .filter(b=>!ids.includes(b.id)&&b.p.some(([a,b])=>Math.hypot(a-x,b-z)<48)).map(o=>o.p);
  const campus=(key,x,z)=>nearby('-5_-2',x,z,[
    ...supersededHitecCampusFootprints,...hitecCampusSites.find(s=>s.key==='hitec-campus:'+key).footprintIds,
  ]);
  const {campusBuilders}=await load('campus-site-models');
  const {campusAndAvenueSites}=await load('campus-site-places');
  const {inorbitBuilders}=await load('inorbit-models');
  const {ascendasAnnexOutline}=await load('inorbit-places');
  const {hitecWorksites}=await load('hitec-campus-places');
  await t.test('Mindspace Building 8 keeps its work strip clear of survey buildings and the crane off the roof',()=>{
    const site=hitecWorksites.find(s=>s.id==='mindspace-building-8');
    const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]});
    const box=art.box.bind(art),footings=[];
    art.box=(x,z,w,d,...args)=>{
      if(w===.54&&d===.54)footings.push([x,z,w,d]);
      return box(x,z,w,d,...args);
    };
    for(const _ of offices[site.key](art)){}
    assert.equal(footings.length,1);
    for(const [x,z,w,d] of footings)for(const u of [-.5,.5])for(const v of [-.5,.5]){
      assert.ok(pointInPolygon(x+u*w,z+v*d,site.parcel));
      assert.ok(!pointInPolygon(x+u*w,z+v*d,site.outline));
    }
    for(const key of ['-5_-2','-5_-3'])for(const b of tile('buildings',key).buildings){
      if(supersededHitecCampusFootprints.includes(b.id))continue;
      assert.ok(!b.p.some(([x,z])=>pointInPolygon(x,z,site.parcel)),b.id);
      assert.ok(!site.parcel.some(([x,z])=>pointInPolygon(x,z,b.p)),b.id);
    }
  });
  const {correctFoxSagarShoreline}=await load('heritage-addition-places');
  const schools=json('src/campus-survey.json');
  const {water}=json('public/data/region.json');
  const buildings=new Map();
  function surroundings(x,z,r,ids=[]){
    const plans=[];
    for(let i=Math.floor((x-r)/200);i<=Math.floor((x+r)/200);i++)
      for(let j=Math.floor((z-r)/200);j<=Math.floor((z+r)/200);j++){
        const key=i+'_'+j;
        if(!buildings.has(key))buildings.set(key,tile('buildings',key).buildings);
        for(const {id,p} of buildings.get(key)){
          if(!ids.includes(id)&&p.some(([a,b])=>Math.hypot(a-x,b-z)<r))plans.push(p);
        }
      }
    return plans;
  }
  const campuses=['anurag','malla'].map(id=>{
    const {center,footprintIds}=campusAndAvenueSites.find(s=>s.key===id);
    const geo=schools[id];
    return [id,center,art=>campusBuilders[id](art,geo),[
      ...surroundings(...center,38,footprintIds),...geo.structures,
    ]];
  });
  const lakes=[['fox','Fox Sagar',36,-1346,114],['gangaram','Gangaram Cheruvu',-1424,-1059,66],
    ['nallagandla','Nallagandla Chervu',-1584,-711,55]].map(([id,name,x,z,r])=>[
    name,[x,z],landscape['west-landscape:'+id],[
      correctFoxSagarShoreline(water.find(o=>o.n===name)).p,...surroundings(x,z,r),
    ],
  ]);
  const parks=['mindspace-grounds','avance-grounds','twitza-grounds','knowledge-park-grounds'].map(key=>{
    const {center,radius}=hitecCampusSites.find(s=>s.key==='hitec-campus:'+key);
    return [key,center,offices['hitec-campus:'+key],[...towers,...surroundings(...center,radius+2,[...supersededHitecCampusFootprints,...hitecBuildingSites.avance5.superseded]),
      ...hitecWorksites.map(s=>s.outline),hitecBuildingSites.avance5.parts[0].outline]];
  });
  const ascendas=json('src/inorbit-survey.json');
  const bowl=Array.from({length:80},(_,i)=>[907.45+11.8*Math.cos(i*Math.PI/40),-17.125+11.805*Math.sin(i*Math.PI/40)]);
  for(const [id,center,build,obstacles] of [
    ...campuses,...parks,...lakes,
    ['Ascendas',[-849,-337.7],inorbitBuilders['inorbit:west'],[ascendasAnnexOutline,ascendas.clearing,
      ...ascendas.campus.map(s=>s.p),...surroundings(-849,-337.7,30)]],
    ['Genpact',[884,-66],art=>genpactCampus(art,parts),[...parts.map(p=>p.p),...nearby('4_-1',884,-66,metroNearbySites.find(s=>s.id==='genpact-uppal').footprintIds)]],
    ['Uppal Stadium',[907,-17],stadiumGrounds,[bowl]],
    ['Shilpakala Vedika',[-905,-518],buildShilpa,hitecBuildingSites.shilpa.parts.map(p=>p.outline)],
    ['Knowledge City',[-885,-319],offices['hitec-campus:knowledge'],[...towers,...campus('knowledge',-885,-319)]],
    ['Skyview',[-950,-298],offices['hitec-campus:skyview'],[...towers,...campus('skyview',-950,-298)]],
    ['Khajaguda Talab',[-980,-226],landscape['west-landscape:talab'],[json('src/west-landscape-survey.json').talab,...nearby('-5_-2',-980,-226)]],
    ['Khajaguda Hills',[-1067,-56],landscape['west-landscape:hills'],nearby('-6_-1',-1067,-56)],
  ]){
    await t.test(id,()=>{
      const art=new SiteArt({id,center},{sampleSurface:()=>0,surfaceGrids:[]},14);
      const trees=[];
      const tree=art.tree.bind(art);
      art.tree=(x,z,...rest)=>{trees.push([x,z]);tree(x,z,...rest);};
      // Sample the continuous coping beams emitted by buildFrontage, including the
      // ground between fence posts where a shallow intersection can be missed.
      const coping=[],beam=art.beam.bind(art);
      art.beam=(a,b,width,...rest)=>{
        if(width===copingWidth)coping.push([a,b]);
        beam(a,b,width,...rest);
      };
      for(const _ of build(art)){}
      const clear=(x,z,kind)=>assert.ok(!obstacles.some(o=>
        pointInPolygon(x,z,o.p??o)&&!o.holes?.some(h=>pointInPolygon(x,z,h))),kind+' at '+[x,z]);
      for(const [[x,,z],[a,,b]] of coping){
        const n=Math.ceil(Math.hypot(a-x,b-z)/.075);
        for(let i=0;i<=n;i++)clear(x+(a-x)*i/n,z+(b-z)*i/n,'boundary');
      }
      assert.ok(trees.length>0);
      for(const [x,z] of trees)clear(x,z,'tree');
      const vehicles=art.parkedVehicles??[];
      if(!id.startsWith('Khajaguda')&&!lakes.some(([name])=>id===name))assert.ok(vehicles.length>0);
      if(['anurag','malla','mindspace-grounds','knowledge-park-grounds'].includes(id))
        assert.ok(art.parkedBuses?.length);
      for(const {x,z,length,turn} of [...vehicles,...(art.parkedBuses??[]).map(b=>({...b,length:1.16*b.scale}))]){
        for(const u of [-.5,0,.5])for(const v of [-.22,.22])
          clear(x+length*(u*Math.cos(turn)-v*Math.sin(turn)),z+length*(u*Math.sin(turn)+v*Math.cos(turn)),'vehicle');
      }
      assert.ok(art.pedestrianRoutes?.length);
      for(const {path} of art.pedestrianRoutes)for(let i=1;i<path.length;i++){
        const [x,z]=path[i-1],[a,b]=path[i],n=Math.ceil(Math.hypot(a-x,b-z)/.08);
        for(const [u,v] of trees){
          const dx=a-x,dz=b-z;
          const f=Math.min(1,Math.max(0,((u-x)*dx+(v-z)*dz)/(dx*dx+dz*dz||1)));
          assert.ok(Math.hypot(u-x-f*dx,v-z-f*dz)>.18,'tree on pedestrian route at '+[u,v]);
        }
        for(let j=0;j<=n;j++)clear(x+(a-x)*j/n,z+(b-z)*j/n,'walk');
      }
      art.dispose();
    });
  }
});
