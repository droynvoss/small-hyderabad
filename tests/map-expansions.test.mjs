import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { pointInPolygon, project } from '../src/geo.mjs';
import { decodeView, encodeView } from '../src/view-state.mjs';

const data=name=>new URL('../public/data/'+name,import.meta.url);
const packed=name=>JSON.parse(gunzipSync(readFileSync(data(name))));
const manifest=id=>packed('extensions/'+id+'/manifest.json.gz');

test('the extension building inventories match the shipped tiles',()=>{
  for(const id of ['iit-hyderabad','ramoji','reservoirs']){
    const entry=manifest(id);
    const count=Object.keys(entry.tiles).reduce((sum,key)=>
      sum+packed('extensions/'+id+'/'+key+'.json.gz').buildings.length,0);
    assert.equal(entry.buildingCount,count,id);
  }
});

test('both reservoirs keep their entire surveyed shoreline and dry islands',()=>{
  const {water}=manifest('reservoirs');
  const osman=water.find(shape=>shape.n==='Osman Sagar'),himayat=water.find(shape=>shape.n==='Himayat Sagar'&&shape.holes?.length);
  assert.ok(osman&&himayat);
  for(const [shape,points] of [
    [osman,[[-2184.64,182.12],[-1754.03,338.2],[-1545.50,399.06]]],
    [himayat,[[-1330.33,1219.59],[-1144.76,1017.98],[-1114.57,1318.40]]],
  ]){
    assert.ok(shape.p.length>170);
    for(const point of points)assert.ok(pointInPolygon(...point,shape.p),shape.n+' loses a reservoir arm');
  }
  assert.equal(himayat.holes.length,2);
});

test('Pāta Cheruvu keeps its full shoreline inside the west cloud opening',()=>{
  const {water}=manifest('iit-hyderabad');
  const lake=water.find(shape=>shape.n==='Pāta Cheruvu');
  assert.ok(lake);
  const layout=JSON.parse(readFileSync(new URL('../src/west-map-layout.json',import.meta.url),'utf8'));
  const opening=layout.opening.map(point=>project(...point));
  assert.ok(lake.p.every(point=>pointInPolygon(...point,opening)));
  for(const point of [[78.109,17.593],[78.1085,17.591],[78.11335,17.5876]]){
    assert.deepEqual(water.filter(({p,line})=>!line&&pointInPolygon(...project(...point),p)),[lake]);
  }
});

test('the Ramoji roads join both NH65 carriageways at the ORR boundary',()=>{
  const city=JSON.parse(readFileSync(data('road-centerlines.json'),'utf8'));
  const {roads,water}=manifest('ramoji');
  const endpoints=(network,filter)=>network.filter(filter).flatMap(({p})=>[p[0],p.at(-1)]);
  const inside=endpoints(city,road=>road.k==='trunk');
  const outside=endpoints(roads,road=>road.n==='NH65'&&road.k==='trunk');
  const exitPoints=outside.filter(([x,z])=>x>2048&&x<2054&&z>968&&z<985);
  assert.ok(exitPoints.length>=2);
  assert.ok(exitPoints.every(([x,z])=>inside.some(([a,b])=>Math.hypot(a-x,b-z)<.26)));
  const approach=roads.filter(road=>road.n==='Ramoji Film City Main Road');
  assert.equal(approach.filter(road=>[road.p[0],road.p.at(-1)]
    .some(([x,z])=>x===2278.54&&z===1608.39)).length,2,'both carriageways reach the studio road');
  assert.ok(water.some(shape=>shape.n==='Indira Sagar'&&shape.p.length>=20));
});

test('the west terrain joins the city elevation grid and retains complete corridor tiles',()=>{
  const terrain=JSON.parse(readFileSync(data('extensions/iit-hyderabad/terrain.json'),'utf8'));
  const cityTerrain=JSON.parse(readFileSync(data('terrain.json'),'utf8'));
  assert.ok(Math.abs(terrain.xMax-cityTerrain.xMin)<.001);
  assert.ok(terrain.xMin<-3900&&terrain.width>400&&terrain.height>800);
  assert.equal(gunzipSync(readFileSync(data(terrain.demUrl))).length,terrain.width*terrain.height*2);
  const {tiles,buildingCount}=manifest('iit-hyderabad');
  const complete=Object.keys(tiles).map(key=>packed('extensions/iit-hyderabad/'+key+'.json.gz'));
  assert.ok(buildingCount>1000&&complete.flatMap(tile=>tile.roads).length>2000);
  const overview=manifest('iit-hyderabad').overviewBuildings;
  assert.ok(overview.length>=70&&overview.length<buildingCount*.15);
  const {academic}=JSON.parse(readFileSync(new URL('../src/gitam-survey.json',import.meta.url),'utf8'));
  assert.equal(academic.length,8);
  assert.ok(academic.every(block=>complete.some(tile=>tile.buildings.some(building=>
    block.some(point=>building.p.some(other=>Math.hypot(point[0]-other[0],point[1]-other[1])<.12))))));
});

test('NH 65 reaches the IIT approach from both ORR carriageways and keeps the Isnapur bypass',()=>{
  const city=JSON.parse(readFileSync(data('road-centerlines.json'),'utf8'));
  const extension=manifest('iit-hyderabad');
  const endpoints=roads=>roads.flatMap(({p})=>[p[0],p.at(-1)]);
  const cityTrunk=new Set(endpoints(city.filter(road=>road.k==='trunk')).map(String));
  const arrivals=endpoints(extension.roads.filter(road=>road.n==='NH65'&&road.k==='trunk'))
    .filter(([x,z])=>x>-2425&&x<-2418&&z>-1490&&z<-1480)
    .filter(point=>cityTrunk.has(String(point)));
  assert.equal(new Set(arrivals.map(String)).size,2);

  const graph=new Map();
  const add=(from,to)=>{
    const links=graph.get(String(from))??[];
    links.push(to);graph.set(String(from),links);
  };
  for(const {p,oneway} of extension.roads){
    for(let i=1;i<p.length;i++){
      add(p[i-1],p[i]);
      if(!oneway)add(p[i],p[i-1]);
    }
  }
  const travels=(from,to)=>{
    const queue=[from],seen=new Set();
    while(queue.length){
      const point=queue.pop(),key=String(point);
      if(seen.has(key))continue;
      if(to(point))return true;
      seen.add(key);
      queue.push(...graph.get(key)??[]);
    }
    return false;
  };
  const [westbound,eastbound]=arrivals.sort((a,b)=>a[1]-b[1]).reverse();
  assert.ok(travels(westbound,([x])=>x<-3670),'missing westbound route to Kandi');
  const westStarts=endpoints(extension.roads.filter(road=>road.n==='NH65'&&road.k==='trunk')).filter(([x])=>x<-3750);
  assert.ok(westStarts.some(point=>travels(point,([x,z])=>x===eastbound[0]&&z===eastbound[1])),'missing eastbound bypass');
  const land=[...extension.parks,...Object.keys(extension.tiles).flatMap(key=>
    packed('extensions/iit-hyderabad/'+key+'.json.gz').parks)];
  assert.ok(land.some(feature=>feature.k==='construction'));
});

test('the IIT to Osman Sagar clearing covers the intervening land and mapped scenery',()=>{
  const layout=JSON.parse(readFileSync(new URL('../src/west-map-layout.json',import.meta.url),'utf8'));
  const outline=layout.opening.map(([lon,lat])=>project(lon,lat));
  const iit=[78.1233,17.5922],lake=[78.28776,17.3747];
  const corridor=[.10,.24,.38,.52,.66,.80,.92].map(t=>iit.map((v,i)=>v+(lake[i]-v)*t));
  const inner=[[78.216,17.525],[78.24,17.489],[78.249,17.451],[78.268,17.424],[78.266,17.391]];
  for(const point of [...corridor,...inner]){
    assert.ok(pointInPolygon(...project(...point),outline),point.join(', ')+' is still behind the clouds');
  }
  const extension=manifest('iit-hyderabad');
  const middle=Object.entries(extension.tiles).filter(([,bounds])=>{
    const [,north,,south]=bounds;
    return north<project(78.22,17.44)[1]&&south>project(78.22,17.51)[1];
  });
  assert.ok(middle.length>25);
  const details=middle.map(([key])=>packed('extensions/iit-hyderabad/'+key+'.json.gz'));
  assert.ok(details.flatMap(tile=>tile.buildings).length>1500);
  assert.ok(details.flatMap(tile=>tile.roads).length>650);
  assert.ok(extension.water.some(({p,line})=>!line&&p.some(([,z])=>z>-1150&&z<-300)));
  assert.ok(extension.roads.some(({n,p})=>n==='Shankarpalli Road'&&p.some(([,z])=>z>-300)));
});

test('the regional camera can share views between the city and campus',()=>{
  const view={lon:78.18,lat:17.53,span:5100,angle:0,polar:.94,place:'overview',time:'day'};
  assert.deepEqual(decodeView(encodeView(view)),view);
});

test('Mrugavani park pin lies inside the woodland survey and the crest road stays connected',()=>{
  const {parks,roads,water}=manifest('reservoirs');
  const cover=parks.find(area=>area.n?.includes('Mrugavani National Park'));
  assert.ok(cover&&pointInPolygon(...project(78.341606,17.358383),cover.p));
  const crest=roads.find(road=>road.y===1&&road.p.some(([x,z])=>x===-1073.5&&z===814.42));
  assert.equal(crest?.k,'tertiary');
  assert.ok(roads.some(road=>road!==crest&&road.k==='tertiary'&&road.p.some(([x,z])=>x===-1064.53&&z===828.62)));
  const survey=JSON.parse(readFileSync(new URL('../src/mrugavani-survey.json',import.meta.url),'utf8'));
  const [x,z]=survey.pond[0];
  assert.ok(water.some(shape=>!shape.line&&shape.p.length>=24&&
    shape.p.some(([a,b])=>Math.hypot(a-x,b-z)<.02)));
});

test('the Esi outlet uses one continuous water polygon across the ORR',()=>{
  const city=JSON.parse(readFileSync(data('region.json'),'utf8'));
  const extension=manifest('reservoirs').water;
  const channel=city.water.find(feature=>feature.k==='river'&&feature.n==='Esi River'&&!feature.line);
  assert.ok(channel);
  const upstream=extension.find(feature=>feature.n==='Esi River'&&feature.line).p;
  const downstream=city.water.find(feature=>feature.n==='Esi River'&&feature.line).p;
  assert.deepEqual(upstream.at(-1),downstream[0]);
  for(const point of [upstream.at(-3),upstream.at(-1),downstream[3]])
    assert.ok(pointInPolygon(...point,channel.p));
});

test('Gandipet roads stop short of the amphitheatre',()=>{
  const center=project(78.316848,17.381878);
  const roads=packed('extensions/reservoirs/-10_1.json.gz').roads;
  for(const {p} of roads.filter(road=>['tertiary','service'].includes(road.k))){
    for(let i=1;i<p.length;i++){
      const [a,b]=p[i-1],[x,z]=p[i];
      const distance=(x-a)**2+(z-b)**2;
      if(!distance)continue;
      const t=Math.max(0,Math.min(1,((center[0]-a)*(x-a)+(center[1]-b)*(z-b))/distance));
      assert.ok(Math.hypot(a+t*(x-a)-center[0],b+t*(z-b)-center[1])>3.75);
    }
  }
});
