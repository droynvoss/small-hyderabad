import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createServer} from 'vite';
import {tile} from '../scripts/map-distribution.mjs';
import {pointInPolygon} from '../src/geo.mjs';

const plans=JSON.parse(readFileSync('src/factory-plans.json','utf8'));
const previews=JSON.parse(readFileSync('src/landmark-previews.json','utf8'));
const readTile=(dir,key)=>{
  try{return tile(dir,key);}
  catch(error){if(error.code!=='ENOENT')throw error;}
};

function sample(line,fn){
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],n=Math.ceil(Math.hypot(x-u,z-v)/.085);
    for(let k=0;k<=n;k++)fn(x+(u-x)*k/n,z+(v-z)*k/n);
  }
}

test('industrial campuses replace old buildings and keep the grounds clear',async t=>{
  const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},
    server:{middlewareMode:true,hmr:false,ws:false,watch:null}});
  t.after(()=>server.close());
  const load=name=>server.ssrLoadModule('/src/'+name+'.ts');
  const {SiteArt}=await load('site-model-kit');
  const {citySites}=await load('city-site-places');
  const {regionalFactories,regionalPlace}=await load('factory-places');
  const {regionalWorks}=await load('factory-west');
  const {factoryBuilders}=await load('factory-models');
  const owners=new Map();
  for(const site of citySites)for(const id of site.footprintIds){
    if(!owners.has(id))owners.set(id,[]);
    owners.get(id).push(site.id);
  }
  for(const [key,plan] of Object.entries(plans))await t.test(key,()=>{
    const idx=regionalFactories.indexOf(key),regional=idx>=0;
    const site=regional?regionalWorks[idx]:citySites.find(s=>s.key==='factory:'+key);
    if(regional)assert.equal(site.id,regionalPlace(key).id);
    const [x,z]=site.center,r=site.radius,size=regional?160:200,obstacles=[];
    const inside=(u,v,p)=>pointInPolygon(u,v,p);
    for(let i=Math.floor((x-r)/size);i<=Math.floor((x+r)/size);i++)
      for(let j=Math.floor((z-r)/size);j<=Math.floor((z+r)/size);j++){
        const data=readTile(regional?(key==='sgm'?'extensions/ramoji':'extensions/iit-hyderabad'):'buildings',i+'_'+j);
        for(const b of data?.buildings??[]){
          if(!b.p.some(([u,v])=>Math.hypot(u-x,v-z)<r+2))continue;
          if(regional){
            const [a,c]=b.p.reduce(([u,v],[s,t])=>[u+s/b.p.length,v+t/b.p.length],[0,0]);
            if(site.masks.some(mask=>inside(a,c,mask)))continue;
          }else if(site.footprintIds.includes(b.id)){
            assert.deepEqual(owners.get(b.id),[site.id]);continue;
          }
          obstacles.push(b.p);
        }
      }
    const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]});
    const build=regional?site.build:factoryBuilders[site.key];
    for(const _ of build(art)){}
    assert.ok(art.parkedVehicles?.length&&art.pedestrianRoutes?.length);
    assert.equal(plan.gates.length,1);
    const [[gx,gz,,width]]=plan.gates;
    let entrances=0;
    for(const [i,wall] of plan.walls.entries()){
      const [a,b]=wall.at(-1),[c,d]=plan.walls[(i+1)%plan.walls.length][0];
      const gap=Math.hypot(a-c,b-d);
      if(Math.hypot((a+c)/2-gx,(b+d)/2-gz)<.04){
        assert.ok(Math.abs(gap-width)<.02,'gate does not meet perimeter');
        entrances++;
      }else assert.ok(gap<1.5,'oversized service road gap');
    }
    assert.equal(entrances,1);
    assert.ok(plan.trees.length>0);
    const overview=previews[site.id];
    assert.ok(overview,site.id);
    for(const [p,levels,style] of plan.blocks){
      if(style!=='tank'&&style!=='rotunda'){
        const outline=p.flatMap(([u,v])=>[Math.round((u-x)*100),Math.round((v-z)*100)]);
        const match=overview.blocks.find(([[ring]])=>ring.join(',')===outline.join(','));
        assert.ok(match,'missing '+style+' in overview');
        assert.equal(match[5],style==='main'||style==='lab'?levels:-1);
      }
      sample([...p,p[0]],(u,v)=>{
        assert.ok(inside(u,v,plan.ring),'block outside lot');
        assert.ok(!obstacles.some(q=>inside(u,v,q)),'old building at '+[u,v]);
      });
      obstacles.push(p);
    }
    const clear=(u,v)=>assert.ok(!obstacles.some(p=>inside(u,v,p)),'obstruction at '+[u,v]);
    for(const path of [...plan.walls,...plan.walks,...plan.drives])sample(path,clear);
    for(const [u,v] of [...plan.trees,...plan.details])clear(u,v);
    for(const {x:u,z:v} of art.parkedVehicles)clear(u,v);
    for(const [u,v,a,width] of plan.gates)for(const d of [-width/2,width/2])
      clear(u+d*Math.cos(a),v+d*Math.sin(a));
    art.dispose();
  });
});
