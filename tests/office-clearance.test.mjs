import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createServer} from 'vite';
import {pavementWidth} from '../src/road-layout.mjs';
import {pointInPolygon} from '../src/geo.mjs';

const campuses={
  'deloitte-towers':'DELOITTE','amazon-hyd13':'AMAZON','icici-bank-towers':'ICICI BANK',
  'tcs-deccan-park':'TATA','prestige-skytech':'PRESTIGE',
};
const signs={
  ...campuses,
  'star-hospitals-banjara-hills':'STAR HOSPITALS','omega-hospitals-banjara-hills':'OMEGA HOSPITALS',
  'sindhu-hospitals':'SINDHU HOSPITALS','aparna-technopolis':'APARNA',
  'de-shaw-india':'D E SHAW & CO','radisson-blu-plaza-banjara-hills':'RADISSON BLU',
  'hyatt-place-banjara-hills':'HYATT PLACE','ibis-hyderabad-hitec-city':'IBIS HOTEL',
};

function gap([x,z],[a,b],[c,d]){
  const u=c-a,v=d-b;
  const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
  return Math.hypot(x-a-u*t,z-b-v*t);
}
function edges(p){
  return p.map((a,i)=>[a,p[(i+1)%p.length]]);
}
function border(p,ring){
  return Math.min(...edges(ring).map(([a,b])=>gap(p,a,b)));
}
function crossing([x,z],[u,v],[a,b],[c,d]){
  const det=(u-x)*(d-b)-(v-z)*(c-a);
  if(Math.abs(det)<1e-10)return;
  const t=((a-x)*(d-b)-(b-z)*(c-a))/det;
  const s=((a-x)*(v-z)-(b-z)*(u-x))/det;
  if(t>=0&&t<=1&&s>=0&&s<=1)return t;
}
function intersects({a,b,r},ring){
  return pointInPolygon(...a,ring)||pointInPolygon(...b,ring)||edges(ring).some(([p,q])=>
    crossing(a,b,p,q)!==undefined||Math.min(gap(a,p,q),gap(b,p,q),gap(p,a,b),gap(q,a,b))<r);
}
function visible([x,y,z],{angle,polar=1.05},blocks){
  const from=[x,z],to=[x+50*Math.sin(angle),z+50*Math.cos(angle)];
  return !blocks.some(({p,base,top})=>top>y&&edges(p).some(([a,b])=>{
    const t=crossing(from,to,a,b);
    if(t===undefined)return false;
    const h=y+t*50/Math.tan(polar);
    return h>=base&&h<=top;
  }));
}
function attached([x,y,z],blocks){
  return blocks.some(({p,base,top})=>base<=y&&y<=top+.30&&border([x,z],p)<.31);
}

test('clearance detects through-roads, grazing edges, unsupported logos and blocked sightlines',()=>{
  const p=[[0,1],[1,1],[1,2],[0,2]],blocks=[{p,base:0,top:3}];
  assert.ok(intersects({a:[-2,1.5],b:[3,1.5],r:.1},p));
  assert.ok(intersects({a:[-2,.94],b:[3,.94],r:.1},p));
  assert.ok(!intersects({a:[-2,.78],b:[3,.78],r:.1},p));
  assert.ok(!attached([.5,4,1],blocks));
  assert.ok(!attached([.5,2,0],blocks));
  assert.ok(attached([.5,2,.96],blocks));
  assert.ok(!visible([.5,1,0],{angle:0},blocks));
  assert.ok(visible([.5,2.9,0],{angle:0},blocks));
});

// Replay the same compressed city tiles used by the map. The detail
// builder alone cannot reveal a stale shed in a new drop-off or parking bay.
function surroundings([x,z],radius,replaced,allRoads=false){
  const roads=[],infill=[];
  for(let i=Math.floor((x-radius)/200);i<=Math.floor((x+radius)/200);i++)
    for(let j=Math.floor((z-radius)/200);j<=Math.floor((z+radius)/200);j++){
      const tile=JSON.parse(gunzipSync(readFileSync('public/data/tiles/'+i+'_'+j+'.json.gz')));
      const {buildings}=JSON.parse(gunzipSync(readFileSync('public/data/buildings/'+i+'_'+j+'.json.gz')));
      for(const {id,p} of buildings)if(!replaced.has(id)&&p.some(([u,v])=>Math.hypot(x-u,z-v)<radius))infill.push(p);
      for(const {p,k} of tile.roads)if(allRoads||k==='service')for(let n=1;n<p.length;n++)
        if(gap([x,z],p[n-1],p[n])<=radius)roads.push({a:p[n-1],b:p[n],r:pavementWidth({k})/2});
    }
  return {roads,infill};
}

test('office arrivals and selected facade views stay clear',async t=>{
  const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},
    server:{middlewareMode:true,hmr:false,ws:false,watch:null}});
  t.after(()=>server.close());
  const load=name=>server.ssrLoadModule('/src/'+name+'.ts');
  const {citySites}=await load('city-site-places');
  const {siteModules}=await load('city-site-models');
  const {SiteArt}=await load('site-model-kit');
  const {deloitteBoundary}=await load('office-courts');
  const {yard}=await load('heritage-district-kit');
  const {visitStrip}=await load('map-geometry');
  // The edge of the angled driveway should meet the curb along its whole width.
  const ends=[];
  visitStrip([[-1011.49,-414.74],[-1008.16,-420.19]],.41,0,{service:true},(_,__,a,b)=>{
    ends.push([a[0],a[2]],[b[0],b[2]]);
  });
  assert.equal(ends.length,2);
  for(const p of ends)assert.ok(Math.abs(gap(p,[-1005.11,-419.23],[-1009.44,-420.69])-.435)<.001);
  const {facadeViews}=await load('facade-views');
  const {supersededHitecFootprints}=await load('hitec-fill-places');
  const replaced=new Set([...supersededHitecFootprints,...citySites.flatMap(s=>s.footprintIds??[])]);
  const {fuelPlots}=await load('fuel-places');
  const {microsoftBoundary}=await load('requested-landmark-models');
  const failures=[];
  for(const [id,brand,x,z,turn,w,d] of fuelPlots){
    const sites=citySites.filter(s=>s.footprintIds.includes(id));
    assert.equal(sites.length,1,id);
    const site=sites[0],art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]});
    const [models]=await siteModules(site);
    for(const _ of models.builders[site.key](art,{},site)){}
    const emblem={bp:'BHARAT PETROLEUM EMBLEM',ioc:'INDIAN OIL',hp:'HP',shell:'SHELL'}[brand];
    assert.ok(art.signs.filter(s=>s.logo===emblem).length>=6,site.id);
    const pad=yard(art,x,z,turn).rectangle(0,0,w,d);
    const {roads,infill}=surroundings(site.center,8,replaced,true);
    if(roads.some(r=>intersects(r,pad)))failures.push(site.id+' pad in road');
    if(infill.some(poly=>edges(pad).some(([a,b])=>intersects({a,b,r:.02},poly))))failures.push(site.id+' pad in building');
  }
  const campus=surroundings([-1307,-287],64,new Set(),true);
  const lake=JSON.parse(readFileSync('public/data/region.json')).water.find(area=>area.n==='Microsoft Lake').p;
  const microsoft=citySites.find(s=>s.id==='microsoft-nanakramguda');
  const msArt=new SiteArt(microsoft,{sampleSurface:()=>0,surfaceGrids:[]});
  msArt.tree=(x,z)=>{if(pointInPolygon(x,z,lake)||border([x,z],lake)<.12)failures.push('Tree in lake '+[x,z]);};
  msArt.path=(p,w)=>{
    for(let i=1;i<p.length;i++)if(intersects({a:p[i-1],b:p[i],r:w/2},lake))failures.push('Path in lake '+p[i]);
  };
  const [ms]=await siteModules(microsoft);
  for(const _ of ms.builders[microsoft.key](msArt,{},microsoft)){}
  for(const run of microsoftBoundary)for(let j=1;j<run.length;j++){
    const a=run[j-1],b=run[j];
    if(intersects({a,b,r:.065},lake))failures.push('Wall in lake '+a);
    if(campus.roads.some(r=>crossing(a,b,r.a,r.b)!=null||
      Math.min(gap(a,r.a,r.b),gap(b,r.a,r.b),gap(r.a,a,b),gap(r.b,a,b))<r.r+.065))failures.push('Microsoft wall in road '+a);
    if(campus.infill.some(p=>intersects({a,b,r:.065},p)))failures.push('Microsoft wall in building '+a);
  }
  for(const [id,caption] of Object.entries(signs)){
    const site=citySites.find(s=>s.id===id);
    const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]});
    const blocks=[],trees=[],drives=[];
    const prism=art.prism.bind(art);
    art.prism=(p,base,h,...args)=>{
      if(h>.39)blocks.push({p,base,top:base+h});
      prism(p,base,h,...args);
    };
    art.tree=(x,z,h)=>trees.push({p:[x,z],r:Math.min(.19,h*.24)});
    art.path=(p,w)=>{
      if(w>=.4)for(let i=1;i<p.length;i++)drives.push({a:p[i-1],b:p[i],r:w/2});
    };
    const [models,,,,,campus]=await siteModules(site);
    for(const _ of models.builders[site.key](art,models.survey?.[site.key]??{},site)){}
    if(campus)for(const _ of campus.campusDetails(art,site)){}
    const view=facadeViews[id],marks=(art.signs??[]).filter(s=>s.caption===caption);
    const describe=(issue,p)=>failures.push(id+' '+issue+' '+p.map(v=>v.toFixed(2)).join(','));
    if(!marks.length)failures.push(id+' missing logo');
    for(const {b,c} of marks){
      const center=b.map((v,i)=>(v+c[i])/2);
      if(!attached(center,blocks))describe('unsupported sign',center);
    }
    if(!marks.some(({a,b,c})=>{
      const center=b.map((v,i)=>(v+c[i])/2);
      const front=Math.cos(view.angle-Math.atan2(a[2]-b[2],b[0]-a[0]));
      return front>.52&&visible(center,view,blocks);
    }))failures.push(id+' no attached, visible mark facing viewer');
    if(id in campuses){
      const {roads:lanes,infill}=surroundings(site.center,site.radius,replaced);
      assert.ok(lanes.length&&trees.length&&art.parkedVehicles?.length,id);
      const roads=[...drives,...lanes];
      if(id==='deloitte-towers'){
        const frame=yard(art,-1014,-408,-1.014);
        for(const run of deloitteBoundary)for(let j=1;j<run.length;j++){
          const a=frame.at(...run[j-1]),b=frame.at(...run[j]);
          if(roads.some(r=>crossing(a,b,r.a,r.b)!=null||
            Math.min(gap(a,r.a,r.b),gap(b,r.a,r.b),gap(r.a,a,b),gap(r.b,a,b))<r.r+.06))describe('wall in drive',a);
          if(infill.some(p=>intersects({a,b,r:.065},p)))describe('wall in old footprint',a);
        }
      }
      const ground=blocks.filter(b=>b.base<.3);
      for(const road of roads)for(const {p} of ground)
        if(intersects(road,p))describe('building over road',road.a);
      for(const road of drives)for(const p of infill)
        if(intersects(road,p))describe('old footprint in drive',p[0]);
      for(const {p,r} of trees){
        if(infill.some(b=>pointInPolygon(...p,b)||border(p,b)<r))describe('tree in old footprint',p);
        if(roads.some(({a,b,r:w})=>gap(p,a,b)<w+r))describe('tree in lane',p);
        if(ground.some(b=>pointInPolygon(...p,b.p)||border(p,b.p)<r))describe('tree in building',p);
      }
      for(const {x,z,length} of art.parkedVehicles){
        if(infill.some(b=>pointInPolygon(x,z,b)||border([x,z],b)<length/2))describe('parking in old footprint',[x,z]);
        if(roads.some(({a,b,r})=>gap([x,z],a,b)<r+length/2))describe('parking in drive',[x,z]);
        if(trees.some(t=>Math.hypot(t.p[0]-x,t.p[1]-z)<t.r+length/2))describe('parking in planting',[x,z]);
      }
    }
    art.dispose();
  }
  assert.deepEqual(failures,[]);
});
