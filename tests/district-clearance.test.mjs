import assert from 'node:assert/strict';
import {test} from 'node:test';
import {districtBusPaths,districtRailways,repairDistrict,visibleDistrict} from '../scripts/district-clearance.mjs';
import {surveyDevPlugin,tile} from '../scripts/map-distribution.mjs';
import {streetMargins} from '../src/street-margins.mjs';
import {uniqueRoadEdges} from '../src/road-layout.mjs';
import {gunzipSync} from 'node:zlib';

const house=(id,x,z)=>({k:'yes',id,p:[[x,z],[x+1,z],[x+1,z+1],[x,z+1],[x,z]]});
const street={k:'residential',p:[[-5,0],[20,0]]};
const repair=(buildings,roads=[street],tracks=[],refs=new Set())=>repairDistrict(buildings,roads,tracks,refs);

test('local streets clear anonymous roofs without moving authored or named buildings',()=>{
  const shop={...house('shop',3,.1),n:'Shop'};
  const temple=house('reserved',5,.1);
  const courtyard={...house('compound',7,.1),holes:[[[7.2,.3],[7.4,.3],[7.4,.4],[7.2,.3]]]};
  const home=house('home',0,.1);
  const fixed=repair([home,shop,temple,courtyard],[street],[],new Set(['reserved']));
  assert.deepEqual(fixed[0].p,[[1,.28],[1,1.1],[0,1.1],[0,.28],[1,.28]]);
  assert.equal(home.p[0][1],.1);
  assert.deepEqual(fixed.slice(1),[shop,temple,courtyard]);
  assert.deepEqual(repair(fixed,[street],[],new Set(['reserved'])),fixed);
});

test('clearance respects explicit narrow pavement, lower and upper levels and small contacts',()=>{
  const home=house('home',0,.2);
  for(const change of [{pavement:.36},{k:'service'},{k:'path'},{y:-1},{y:1}]){
    assert.equal(repair([home],[{...street,...change}])[0],home);
  }
  const shallow=house('shallow',5,.25),deep=house('deep',7,-.5);
  assert.deepEqual(repair([shallow,deep]),[shallow,deep]);
});

test('surface rail clearance crosses tile seams without trimming under a viaduct',()=>{
  const line={k:'rail',p:[[0,-2],[0,1]]};
  const rail=districtRailways({meta:{tileSize:200},rail:[line,{...line,y:1,p:[[2,-2],[2,2]]}]});
  for(const key of ['0_0','0_-1']){
    const z=key==='0_0'?0:-1;
    const below=house('below',2.1,z);
    const [platform,untouched]=repair([house('platform',.1,z),below],[],rail.get(key));
    assert.ok(platform.p.every(([x])=>x>=.20));
    assert.equal(untouched,below);
  }
});

test('duplicate survey shells give way to the matching custom building in either order',()=>{
  const old=house('old',0,1),authored={...house('authored',0,1),p:old.p.toReversed()};
  const nextDoor=house('neighbour',1,1);
  for(const pair of [[old,authored],[authored,old]]){
    assert.deepEqual(repair([...pair,nextDoor],[],[],new Set(['authored'])),[authored,nextDoor]);
  }
});

test('district 3_0 draws the residential / service overlap once and retains grade separation',()=>{
  const copies=tile('tiles','3_0').roads.filter(r=>r.p[0][0]===729.45&&r.p[0][1]===76.5);
  const street=copies.find(r=>r.k==='residential');
  assert.equal(copies.length,2);
  const over={...street,y:1},under={...street,y:-1};
  assert.deepEqual(uniqueRoadEdges([...copies,over,under]),[street,over,under]);
});

test('the development server serves corrected gzip surveys and passes unknown tiles through',()=>{
  let use,request;
  surveyDevPlugin().configureServer({middlewares:{use:(path,fn)=>{use=path;request=fn;}}});
  assert.equal(use,'/data/buildings');
  let passed=false;
  request({method:'GET',url:'/999_999.json.gz'},{},()=>{passed=true;});
  assert.ok(passed);
  let decoded;
  request({method:'GET',url:'/0_0.json.gz?v=1'},{
    setHeader(){},end(bytes){decoded=JSON.parse(gunzipSync(bytes));},
  },()=>assert.fail());
  const before=tile('buildings','0_0').buildings;
  assert.ok(decoded.buildings.length>0);
  assert.ok(decoded.buildings.some((b,i)=>b.id===before[i].id&&JSON.stringify(b.p)!==JSON.stringify(before[i].p)));
});

test('deeper cuts keep a usable concave building and preserve its winding',()=>{
  const home={k:'yes',p:[[0,.1],[1,.1],[1,.5],[.5,.5],[.5,1],[0,1],[0,.1]]};
  const deep=house('deep',2,-.18);
  const [corner,front]=repair([home,deep]);
  assert.deepEqual(corner.p,[[1,.26],[1,.5],[.5,.5],[.5,1],[0,1],[0,.26],[1,.26]]);
  assert.ok(front.p.every(([,z])=>z>=.25));
  assert.equal(front.p.length,5);
});

test('lane clearance rejects split rings and unusable slivers',()=>{
  const split={k:'yes',p:[[0,0],[1,0],[1,1],[.7,1],[.7,.2],[.3,.2],[.3,1],[0,1],[0,0]]};
  const sliver={k:'yes',p:[[0,-.2],[1,-.2],[1,.3],[0,.3],[0,-.2]]};
  const [a,b]=repair([split,sliver]);
  assert.equal(a,split);
  assert.equal(b,sliver);
});

test('the district 2_2 corner cut is stable on a second pass',()=>{
  const road={p:[[397.18,479.16],[400,478.55],[409.29,476.53],[413.41,475.93]],k:'tertiary'};
  const retained={p:[[412.93508984609184,476.46372510912056],[412.64,476.45],[412.58,477.75],
    [413.21980663964524,477.7794163972251],[412.93508984609184,476.46372510912056]]};
  assert.equal(streetMargins([road])(retained),retained);
});

test('unsafe anonymous infill stays in the survey but is absent from both rendered tiers',()=>{
  const deep=house('obsolete',7,-.5),site=house('authored',3,-.5),shallow=house('edge',5,.25);
  const input=[deep,site,shallow],original=structuredClone(input);
  assert.deepEqual(visibleDistrict(input,[street],[],new Set(['authored'])),[site,shallow]);
  assert.deepEqual(input,original);
});

test('16C clears the swept corner without trimming protected or grade-separated buildings',()=>{
  const turn=[0,0,[92332,-80308,321,-1753,463,162],[0,0]];
  const blocks=level=>districtBusPaths([turn,turn],[['tertiary',level,'']],200);
  const lanes=blocks(0).get('4_-5');
  assert.equal(lanes.length,3);
  assert.equal(blocks(-1).size,0);
  assert.equal(blocks(1).size,0);
  const b=house('proxy',925.26,-820.4);
  const protectedHome=house('survey',926.6,-820.7);
  const result=visibleDistrict([b,protectedHome],[],[],new Set(['survey']),undefined,lanes);
  assert.ok(result.includes(protectedHome));
  assert.ok(!result.includes(b));
  const crossing=[0,0,[19960,300,100,0],[0,0]];
  assert.deepEqual([...districtBusPaths([crossing],[['residential',0,'']],200).keys()],['0_0','1_0']);
});

test('driveway clearance uses the corrected route and protects named sites',()=>{
  const spill=house('porch',1,.08),shop={...house('store',3,.08),n:'Store'};
  const drive={...street,k:'service'};
  const [trimmed,named]=repair([spill,shop],[drive]);
  assert.ok(trimmed.p[0][1]>=.21);
  assert.equal(named,shop);
  const obsolete={k:'service',p:[[-338.02,-229.29],[-338.33,-229.19]]};
  const infill=house('infill',-338.6,-229.4);
  assert.equal(visibleDistrict([infill],[obsolete],[],new Set(),undefined,[],'-2_-2')[0],infill);
});
