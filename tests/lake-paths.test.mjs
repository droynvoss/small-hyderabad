import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'vite';
import {pointInPolygon} from '../src/geo.mjs';
import {tile} from '../scripts/map-distribution.mjs';

test('Safilguda shore and active lake paths',async t=>{
  const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},
    server:{middlewareMode:true,hmr:false,ws:false,watch:null}});
  t.after(()=>server.close());
  const load=name=>server.ssrLoadModule('/src/'+name+'.ts');
  const {SiteArt}=await load('site-model-kit');
  const {createPedestrians}=await load('site-pedestrians');
  const {alignSafilgudaShore,retiredBundBuildings}=await load('safilguda-shore');
  const {bundWalk,playWalk}=await load('safilguda-park');
  const {neredmetBuilders}=await load('neredmet-models');
  const {lakeBuilders}=await load('fringe-lakes');
  const water=JSON.parse(readFileSync('public/data/region.json')).water.find(area=>area.n==='Safilguda Lake Park');
  const {p,holes}=alignSafilgudaShore(water);
  assert.equal(holes,water.holes);
  assert.equal(pointInPolygon(758.8,-644,p),true);
  const obstacles=tile('buildings','3_-4').buildings.filter(b=>!retiredBundBuildings.includes(b.id)
    &&b.p.some(([x,z])=>x>=745&&x<=781&&z>=-668&&z<=-625));
  for(const path of [bundWalk,playWalk])for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,b]=path[i],length=Math.hypot(a-x,b-z);
    for(const u of [0,.25,.5,.75])for(const offset of [-.12,0,.12]){
      const h=x+(a-x)*u+(z-b)*offset/length,k=z+(b-z)*u+(a-x)*offset/length;
      assert.ok(!pointInPolygon(h,k,p),'submerged path at '+[h,k]);
      assert.ok(!obstacles.some(o=>pointInPolygon(h,k,o.p)),'obstructed path at '+[h,k]);
    }
  }
  const lakes=[
    [neredmetBuilders,['neredmet:park','neredmet:lake','neredmet:banda']],
    [lakeBuilders,Object.keys(lakeBuilders)],
    [(await load('east-corridor-models')).eastBuilders,['uppal-east:peer','uppal-east:chintal']],
    [(await load('ecil-area-models')).ecilAreaBuilders,['ecil-area:lake']],
    [(await load('district-garden-models')).gardenDistrictBuilders,['garden-district:kudi']],
    [(await load('banjara-landmark-models')).banjaraLandmarkBuilders,['banjara-landmark:lotus']],
    [(await load('west-landscape-models')).westLandscapeBuilders,['west-landscape:talab','west-landscape:rukn','west-landscape:malkam']],
    [(await load('kukatpally-landmark-models')).kukatpallyLandmarkBuilders,['kukatpally-landmark:idl','kukatpally-landmark:amber']],
    [(await load('neighborhood-landmark-models')).neighborhoodLandmarkBuilders,['neighborhood-landmark:ram','neighborhood-landmark:masab']],
  ];
  for(const [models,keys] of lakes)for(const key of keys){
    await t.test(key,()=>{
      const center=[750,-630];
      const art=new SiteArt({id:key,center},{sampleSurface:()=>0,surfaceGrids:[]},12);
      for(const _ of models[key](art)){}
      assert.ok(art.pedestrianRoutes?.length>0&&art.pedestrianRoutes.length<=4);
      const crowd=createPedestrians(art,center,{value:1},art.pedestrianRoutes);
      const body=crowd.group.getObjectByName('pedestrian-bodies');
      const initial=body.instanceMatrix.array.slice();
      crowd.update(3);
      assert.ok(body.instanceMatrix.array.every(Number.isFinite));
      assert.notDeepEqual(initial,body.instanceMatrix.array);
      art.dispose();
    });
  }
});
