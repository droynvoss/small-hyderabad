import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {createServer} from 'vite';
import {pointInPolygon} from '../src/geo.mjs';

const data=name=>JSON.parse(readFileSync(new URL('../src/'+name+'.json',import.meta.url),'utf8'));

test('the stadium, clock tower and tennis complex own separate footprints',()=>{
  const plans=data('requested-landmark-footprint-index');
  const legacy=data('city-life-footprints')['lal-bahadur-shastri-stadium'];
  const ids=[...plans.tennis,...plans.clock,...plans.stadium].map(([id])=>id);
  assert.equal(new Set(ids).size,ids.length);
  assert.ok(legacy);
  for(const [id] of [...plans.clock,...plans.tennis])assert.ok(!legacy.some(([other])=>other===id));
});

test('the stadium apron stays below all seven courts on rising ground',async t=>{
  const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},
    server:{middlewareMode:true,hmr:false,ws:false,watch:null}});
  t.after(()=>server.close());
  const {SiteArt}=await server.ssrLoadModule('/src/site-model-kit.ts');
  const {tennisComplex}=await server.ssrLoadModule('/src/fateh-maidan.ts');
  const art=new SiteArt({id:'telangana-state-tennis-association',center:[73.37,57.14]},
    {sampleSurface:x=>(x-70)*.065,surfaceGrids:[]});
  t.after(()=>art.dispose());
  const courts=[];
  const box=art.box.bind(art);
  art.box=(x,z,w,d,h,y,color,angle,...rest)=>{
    if(w===1.098&&d===2.377)courts.push({x,z,y,angle});
    box(x,z,w,d,h,y,color,angle,...rest);
  };
  for(const _ of tennisComplex(art,data('requested-landmark-footprints').tennis.parts[0])){}
  assert.equal(courts.length,7);
  assert.equal(new Set(courts.map(c=>[c.x,c.z].join(','))).size,7);
  const {trees}=data('city-life-survey')['lal-bahadur-shastri-stadium'];
  for(const {x,z,y,angle} of courts){
    const east=x+.549*Math.abs(Math.cos(angle))+1.189*Math.abs(Math.sin(angle));
    assert.ok(y>art.floor(east,z)+.069,'buried court');
    assert.ok(!trees.some(([a,b])=>Math.hypot(a-x,b-z)<1.5),'tree in court');
  }
});

test('both KIMS Sunshine gates open onto the drop-off lane',()=>{
  const {walls,apron:[drive],trees,beds}=data('hospital-grounds')['kims-sunshine-begumpet'];
  for(const [x,z] of [[77.05,-433.55],[77.05,-430],[77.05,-428.55],[78.27,-428.45]])
    assert.ok(pointInPolygon(x,z,drive));
  for(const line of walls)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i];
    for(let j=0;j<=100;j++)assert.ok(!pointInPolygon(x+(a-x)*j/100,z+(b-z)*j/100,drive));
  }
  for(const [x,z] of [...trees,...beds])assert.ok(!pointInPolygon(x,z,drive));
});
