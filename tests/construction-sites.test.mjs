import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Box3,Group,Line3,Vector3} from 'three';
import {loadSource as load} from './load-source.mjs';
import {pointInPolygon} from '../src/geo.mjs';

test('worksite decks and moving machinery stay clear',async t=>{
  const {SiteArt}=await load('site-model-kit');
  const {hitecCampusBuilders}=await load('hitec-campus-models');
  const {hitecWorksites}=await load('hitec-campus-places');
  const {nimsExpansion}=await load('nims-construction');
  const {lakeExpansionModels}=await load('lakes-models');
  const {drawWestSite}=await load('west-campus-models');
  const {excavatorCab}=await load('tower-crane');
  const survey=name=>JSON.parse(readFileSync('src/'+name+'-survey.json','utf8'));
  const {kbrPerimeterBuilders}=await load('kbr-perimeter-models');
  const {raidurgDevelopmentBuilders}=await load('raidurg-development-models');
  const {requestedLandmarkBuilders}=await load('requested-landmark-models');
  const {createJunctionCraneMotion}=await load('junction-cranes');
  const google=JSON.parse(readFileSync('src/requested-landmark-footprints.json','utf8')).google;
  t.mock.method(globalThis,'fetch',async url=>{
    assert.match(url,/^\/models\/painted\/(excavator|mobile-crane|nimajjanam)\.glb$/);
    return new Response(readFileSync('public'+url));
  });
  const sites=hitecWorksites.filter(s=>['image-tower','mindspace-building-8'].includes(s.id))
    .map(s=>({...s,build:hitecCampusBuilders[s.key],count:s.id==='image-tower'?3:1}));
  sites.push({id:'nims',center:[-136,-164],build:nimsExpansion,count:3});
  sites.push({id:'mantri-a',center:[-523,-232],build:kbrPerimeterBuilders['kbr-perimeter:mantri'],
    parcel:survey('kbr-perimeter').mantri.boundary.flat(),count:2});
  sites.push({id:'brookfield-k-raheja-mall-raidurg',center:[-928.72,-363.55],
    build:raidurgDevelopmentBuilders['raidurg-development:mall'],count:2});
  sites.push({id:'google-nanakramguda-campus',center:[-1289,-137],parcel:google.grounds,
    build:requestedLandmarkBuilders['requested-landmark:google'],count:2});
  for(const [id,plan] of Object.entries(survey('lakes').towers)){
    const towers=plan.towers.filter(tower=>tower.exposed);
    if(towers.length)sites.push({...lakeExpansionModels.find(s=>s.id===id),parcel:plan.parcel,count:1,decks:towers.length*8});
  }
  for(const [id,s] of Object.entries(survey('west-campus'))){
    if(s.construction)sites.push({id,center:s.blocks[0].p[0],build:art=>drawWestSite(art,id),count:1,
      decks:s.blocks.reduce((sum,_,i)=>sum+3+i%3,0)});
  }
  for(const site of sites)await t.test(site.id,async()=>{
    const terrain={sampleSurface:(x,z)=>.02*(x-site.center[0])-.01*(z-site.center[1]),surfaceGrids:[]};
    const art=new SiteArt(site,terrain),slabs=[],footings=[];
    const box=art.box.bind(art),prism=art.prism.bind(art);
    art.box=(x,z,w,d,...args)=>{
      if((w===.54&&d===.54)||(w===.61&&d===.63))footings.push([x,z,w,d]);
      box(x,z,w,d,...args);
    };
    art.prism=(ring,y,h,wall,roof,holes,finish)=>{
      slabs.push({ring,h,top:y+h,holes:holes??[]});
      prism(ring,y,h,wall,roof,holes,finish);
    };
    for(const _ of await site.build(art)){}
    assert.equal(footings.length,site.count);
    if(site.decks)assert.equal(slabs.filter(s=>s.h>.06&&s.h<.09).length,site.decks);
    for(const [x,z,w,d] of footings)for(const a of [-.5,0,.5])for(const b of [-.5,0,.5]){
      const inside=ring=>pointInPolygon(x+a*w,z+b*d,ring);
      if(site.parcel)assert.ok(inside(site.parcel),'footing outside work fence');
      assert.ok(!slabs.some(s=>inside(s.ring)&&!s.holes.some(inside)),'mast intersects a deck');
    }
    const group=art.finish({value:1});
    const jibs=group.children.filter(o=>o.name==='tower-jib');
    assert.equal(jibs.length,site.count);
    const roof=Math.max(...slabs.map(s=>s.top)),point=new Vector3();
    for(const jib of jibs){
      const hook=jib.getObjectByName('crane-hook'),lights=jib.getObjectByName('crane-lights');
      const angles=[],drops=[],load=new Box3();
      for(let i=0;i<=200;i++){
        group.userData.updateMachines(i*.25,i>=100);
        assert.equal(lights.visible,i>=100);
        hook.updateWorldMatrix(true,true);
        assert.ok(load.setFromObject(hook).min.y>roof+.06,'lowered hook or payload reaches a slab');
        angles.push(jib.rotation.y);
        drops.push(hook.position.y);
      }
      assert.ok(Math.max(...angles)-Math.min(...angles)>.7);
      assert.ok(Math.max(...drops)-Math.min(...drops)>.45);
    }
    if(jibs.length>1){
      // Test the whole travel of the jibs, including counterweight ends.
      const axes=jibs.map(jib=>{
        const truss=jib.children[0];
        truss.computeBoundingBox();
        const {min,max}=truss.boundingBox;
        return new Line3(new Vector3(min.x,0,0),new Vector3(max.x,0,0));
      });
      const closest=new Vector3();
      for(let i=0;i<=200;i++){
        group.userData.updateMachines(i*.25,false);
        group.updateMatrixWorld();
        const lines=axes.map((axis,k)=>{
          const line=axis.clone().applyMatrix4(jibs[k].matrixWorld);
          line.start.y=line.end.y=0;
          return line;
        });
        for(let a=0;a<lines.length;a++)for(let b=a+1;b<lines.length;b++){
          for(let n=0;n<=80;n++){
            lines[a].at(n/80,point);
            lines[b].closestPointToPoint(point,true,closest);
            assert.ok(closest.distanceTo(point)>.19,'crane sweeps overlap');
          }
        }
      }
    }
  });
  await t.test('Secunderabad Junction hoist clears the north works',()=>{
    const noop=()=>{};
    const {group,update}=createJunctionCraneMotion({box:noop,beam:noop,lightCourt:noop,lamp:noop,ground:()=>0});
    const hook=group.getObjectByName('crane-hook'),p=new Vector3();
    for(let i=0;i<=240;i++){
      update(i*.25,true);
      assert.ok(hook.getWorldPosition(p).y>2.5);
    }
  });
  await t.test('Uppal corridor and Tank Bund mobile cranes slew and light up',async()=>{
    const {eastCorridorSites,eastCorridorContext}=await load('east-corridor-places');
    const {highwayWorks}=await load('east-street-models');
    const {tankBundBuilders}=await load('tank-bund-models');
    const ghats={id:'nimajjanam',center:[14.15,-156.53]};
    const roads=[...eastCorridorSites,...eastCorridorContext].filter(s=>s.key==='uppal-east:work');
    const counts={'mobile-crane':0,'immersion-crane':0};
    for(const site of [...roads,ghats]){
      const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]});
      const build=site===ghats?tankBundBuilders['waterfront:nimajjanam']:highwayWorks;
      for(const _ of build(art,site)){}
      const group=art.finish({value:1});
      for(const crane of group.children.filter(o=>Object.hasOwn(counts,o.name))){
        counts[crane.name]++;
        const angles=[];
        for(let i=0;i<=70;i++){
          group.userData.updateMachines(i,i>=35);
          assert.equal(crane.getObjectByName('crane-lights').visible,i>=35);
          angles.push(crane.rotation.y);
        }
        assert.ok(Math.max(...angles)-Math.min(...angles)>.85);
      }
    }
    assert.deepEqual(counts,{'mobile-crane':3,'immersion-crane':3});
  });
  await t.test('offline excavator swings with its bucket above grade',()=>{
    const {cab,update}=excavatorCab(0,0,0,0);
    const bounds=new Box3(),angles=[];
    for(let i=0;i<=120;i++){
      update(i*.1);
      angles.push(cab.rotation.y);
      assert.ok(bounds.setFromObject(cab).min.y>=0);
    }
    assert.ok(Math.max(...angles)-Math.min(...angles)>1);
  });
  await t.test('painted excavator teeth stay above the working pad',{timeout:5000},async()=>{
    const {cab,update}=excavatorCab(0,0,0,0);
    new Group().add(cab);
    const ready=new Promise(resolve=>cab.addEventListener('childadded',resolve));
    update(0);
    await ready;
    const boom=cab.getObjectByName('Boom'),bounds=new Box3();
    assert.ok(boom);
    for(let i=0;i<=120;i++){
      update(i*.1);
      cab.updateMatrixWorld();
      assert.ok(bounds.setFromObject(boom,true).min.y>=0);
    }
  });
});
