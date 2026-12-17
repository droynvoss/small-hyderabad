import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {gunzipSync} from 'node:zlib';
import {pointInPolygon,project} from '../src/geo.mjs';
import {alignHyderabadFlyovers,directionOf,roadContinuation,roadKey} from '../src/hyderabad-flyovers.mjs';
import {gachibowliFlyoverLift,isGachibowliDeck} from '../src/gachibowli-junction.mjs';
import {createRoadTrafficGraph,splitRoadJunctions} from '../src/road-traffic.mjs';
import {fitParallelRoads,pavementWidth,smoothRoad} from '../src/road-layout.mjs';
import {decodeView} from '../src/view-state.mjs';
import {parkFrontages} from '../src/hotel-district-places.ts';
import {retiredZooAviaryFootprints,zooHabitats} from '../src/zoo-layout.ts';
import {caseView,mapRegressionCases,replayView} from './map-regression-cases.mjs';
import {inBoxFootprint,intersectingPaths,roadBetween,roadIndex} from './map-regression-geometry.mjs';

const dataFile=name=>new URL('../public/data/'+name,import.meta.url);
const data=name=>JSON.parse(readFileSync(dataFile(name),'utf8'));
const roads=alignHyderabadFlyovers(data('road-centerlines.json'));
const index=roadIndex(roads);
const region=data('region.json');

test('the Rock Garden keeps its lakes, bund and connecting trail separate',()=>{
  const {rockGarden}=JSON.parse(readFileSync(new URL('../src/jubilee-venue-corrections.json',import.meta.url),'utf8'));
  const {rock}=JSON.parse(readFileSync(new URL('../src/jubilee-venue-survey.json',import.meta.url),'utf8'));
  const [west,east]=rockGarden.water;
  const close=ring=>[...ring,ring[0]];
  assert.ok(pointInPolygon(-533,-54,west.p));
  assert.ok(pointInPolygon(-513.6,-60.8,east.p));
  assert.ok(!intersectingPaths(close(west.p),close(east.p)));
  const paths=rock.patches.filter(({kind})=>kind==='gravel');
  for(const p of [[-535.977,-52.124],[-528.961,-51.045],[-519.178,-59.815],[-517.89,-58.196]]){
    assert.ok(paths.some(({p:ring,holes})=>pointInPolygon(...p,ring)&&!holes.some(hole=>pointInPolygon(...p,hole))));
    assert.ok(!rockGarden.water.some(({p:ring})=>pointInPolygon(...p,ring)));
  }
  for(const lake of rockGarden.water){
    assert.ok(!paths.some(({p})=>intersectingPaths(close(p),close(lake.p))));
    assert.ok(!rock.trees.some(([x,z])=>pointInPolygon(x,z,lake.p)));
  }
});

test('the redeveloped ITPH plots suppress the old Orion and Mariner footprints',()=>{
  const {retired}=JSON.parse(readFileSync(new URL('../src/inorbit-footprint-index.json',import.meta.url),'utf8'));
  const {buildings}=JSON.parse(gunzipSync(readFileSync(dataFile('buildings/-5_-2.json.gz'))));
  for(const name of ['Orion','Mariner Building']){
    const footprint=buildings.find(building=>building.n===name);
    assert.ok(footprint?.id,'Missing survey record for '+name);
    assert.ok(retired.includes(footprint.id),'Old footprint would render over '+name+' redevelopment');
  }
});

test('Orion worksite hoarding clears both Inorbit Mall Road carriageways',()=>{
  const {clearing}=JSON.parse(readFileSync(new URL('../src/inorbit-survey.json',import.meta.url),'utf8'));
  const crossingSegments=[
    [[-868.34,-334.25],[-842.6,-313.82]],
    [[-854.69,-321.54],[-841.97,-311.64]],
  ];
  const carriageways=data('road-centerlines.json').filter(road=>road.p.some((point,i)=>{
    if(!i)return false;
    const keys=[roadKey(point),roadKey(road.p[i-1])];
    return crossingSegments.some(segment=>segment.every(end=>keys.includes(roadKey(end))));
  }));
  assert.equal(carriageways.length,2);
  for(const road of carriageways){
    for(let j=1;j<road.p.length;j++){
      const [ax,az]=road.p[j-1],[bx,bz]=road.p[j];
      const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
      if(!len)continue;
      for(let t=0;t<=1;t+=.25/len){
        const x=ax+dx*t,z=az+dz*t,width=pavementWidth(road)/2+.30;
        if(x< -855||x> -840||z< -332||z> -312)continue;
        for(const side of [-1,0,1]){
          assert.equal(pointInPolygon(x-side*dz/len*width,z+side*dx/len*width,clearing),false);
        }
      }
    }
  }
});

test('Laad Bazaar pilot awnings face the surveyed passage and clear adjacent buildings',()=>{
  const readSource=name=>JSON.parse(readFileSync(new URL('../src/'+name,import.meta.url),'utf8'));
  const {zones,farasha}=readSource('old-city-survey.json');
  const {bazaar}=readSource('old-city-paths.json');
  const neighboring=[...zones.slice(0,3).flat(),farasha];
  const corridor=bazaar.slice(bazaar.findIndex(([x])=>x===88.94));
  for(const [id,{edge,reach,style}] of Object.entries(readSource('laad-bazaar-frontages.json'))){
    const building=neighboring.find(part=>part.id===id);
    assert.ok(building,style+' matches a surveyed footprint');
    const {p}=building;
    const [x,z]=p[edge],[u,v]=p[edge+1];
    const length=Math.hypot(v-z,u-x);
    const sign=Math.sign(p.slice(1).reduce((area,[bx,bz],i)=>area+p[i][0]*bz-p[i][1]*bx,0));
    const point=(t,d)=>[x+(u-x)*t+(v-z)*sign*d/length,z+(v-z)*t+(x-u)*sign*d/length];
    const outside=point(.5,.025),inside=point(.5,-.025);
    assert.ok(pointInPolygon(...inside,p)&&!pointInPolygon(...outside,p),style+' faces outward');
    const lip=[point(.02,reach+.005),point(.98,reach+.005)];
    const apron=[point(.02,.002),lip[0],lip[1],point(.98,.002),point(.02,.002)];
    assert.ok(!intersectingPaths(apron,corridor),style+' keeps its awning outside the surveyed center');
    for(const other of neighboring){
      if(other===building)continue;
      assert.ok(!intersectingPaths(apron,other.p)&&!lip.some(point=>pointInPolygon(...point,other.p)),
        style+' clears neighboring '+other.id);
    }
  }
});

test('regression replay links restore the surveyed camera, lighting, and layers',()=>{
  for(const fixture of mapRegressionCases){
    assert.equal(mapRegressionCases.filter(other=>other.id===fixture.id).length,1);
    for(const span of fixture.spans){
      const url=replayView('http://127.0.0.1:5173/',fixture,span);
      const view=decodeView(new URL(url).hash);
      assert.ok(view,fixture.name);
      const expected=caseView(fixture,span),[x,z]=project(view.lon,view.lat);
      assert.ok(Math.hypot(x-fixture.at[0],z-fixture.at[1])<.08,fixture.name);
      assert.equal(view.span,span);
      assert.equal(view.angle,fixture.angle);
      assert.equal(view.polar,fixture.polar);
      assert.equal(view.place,expected.place);
      assert.equal(view.time,fixture.time);
      assert.deepEqual(view.layers,expected.layers);
    }
  }
});

for(const fixture of mapRegressionCases.filter(scene=>scene.kind==='road')){
  test(fixture.name+' follows the surveyed directions and segment joins',()=>{
    for(const route of fixture.routes){
      let previous,points;
      for(let i=1;i<route.way.length;i++){
        const from=route.way[i-1],to=route.way[i],road=roadBetween(index,from,to);
        assert.ok(road,route.name+' missing segment at '+from.join(', '));
        assert.equal(road.y??0,route.grades[i-1],route.name+' segment '+i);
        if(route.profile)assert.equal(road.profile,route.profile);
        const reverse=roadKey(road.p[0])!==roadKey(from);
        const direction=directionOf(road);
        assert.ok(!direction||direction===(reverse?-1:1),route.name+' faces against travel');
        if(previous&&(!route.exit||roadKey(route.exit[0])!==roadKey(from))){
          const connection=roadContinuation(previous,points.at(-2),from,index.get(roadKey(from)));
          assert.equal(connection?.road,road,route.name+' incorrectly merges at '+from.join(', '));
          assert.equal(connection.reverse,reverse);
        }
        points=smoothRoad(road.p,pavementWidth(road));
        if(reverse)points.reverse();
        assert.deepEqual(points[0],from);
        assert.deepEqual(points.at(-1),to);
        previous=road;
      }
    }
  });
}

test('roadside walls leave openings at mapped streets and paths',()=>{
  const {frontage}=JSON.parse(readFileSync(new URL('../src/mceme-survey.json',import.meta.url),'utf8'));
  const math=JSON.parse(readFileSync(new URL('../src/city-life-survey.json',import.meta.url),'utf8'))['ramakrishna-math'];
  for(const [name,key,walls] of [
    ['MCEME','2_-5',frontage.flatMap(({p})=>p)],
    ['The Park','-1_-2',parkFrontages],
    ['Ramakrishna Math','0_-1',math.walls],
  ]){
    const tile=JSON.parse(gunzipSync(readFileSync(dataFile('tiles/'+key+'.json.gz'))));
    assert.ok(walls.length&&tile.roads.length,name+' has no geometry to check');
    for(const wall of walls){
      assert.ok(!tile.roads.some(road=>intersectingPaths(wall,road.p)),name+' wall at '+wall[0].join(', ')+' crosses a mapped road');
    }
  }
});

test('the HITEC opposing carriageways leave clear pavement between their lanes',()=>{
  const fixture=mapRegressionCases.find(({id})=>id==='hitec-ramp');
  const a=roadBetween(index,...fixture.routes[0].way.slice(0,2));
  const b=roadBetween(index,...fixture.routes[1].way.slice(1,3));
  assert.ok(a&&b);
  const width=fitParallelRoads(roads);
  const coverage=(width(a)+width(b))/2;
  const [[x,z],[u,v]]=b.p,dx=u-x,dz=v-z;
  const from=a.p[0],to=a.p.at(-1);
  for(const ratio of [.25,.5,.75]){
    const px=from[0]+(to[0]-from[0])*ratio-x,pz=from[1]+(to[1]-from[1])*ratio-z;
    const t=Math.min(1,Math.max(0,(px*dx+pz*dz)/(dx*dx+dz*dz)));
    assert.ok(Math.hypot(px-dx*t,pz-dz*t)>coverage,'The HITEC lanes overlap at '+ratio);
  }
});

test('the LB Nagar flyover and underpass cross on separate mapped decks',()=>{
  const {crossing}=mapRegressionCases.find(({id})=>id==='lb-nagar-underpass');
  const raised=roadBetween(index,...crossing.raised),lower=roadBetween(index,...crossing.lower);
  assert.equal(raised?.y,1);
  assert.equal(lower?.y,-1);
  assert.ok(intersectingPaths(raised.p,lower.p));
});

test('rendered water probes sample wet ground and a known dry island',()=>{
  const western=JSON.parse(readFileSync(new URL('../src/west-landscape-survey.json',import.meta.url),'utf8'));
  for(const fixture of mapRegressionCases.filter(({kind})=>kind==='water')){
    const name=fixture.water??(fixture.id==='singos-tank'?'Singos Tank':undefined);
    const water=name?region.water.find(feature=>feature.n===name):western.ruknLake;
    assert.ok(water,fixture.name+' has no mapped water feature');
    const inside=point=>pointInPolygon(...point,water.p)&&!water.holes?.some(hole=>pointInPolygon(...point,hole));
    for(const point of fixture.wet)assert.ok(inside(point),fixture.name+' should contain '+point.join(', '));
    for(const point of fixture.dry??[]){
      assert.ok(pointInPolygon(...point,water.p)&&!inside(point),fixture.name+' island must remain inside the lake’s dry ring');
    }
  }
});

test('every mapped building that intersects the Exotic Aviary is retired',()=>{
  const aviary=zooHabitats.find(({key})=>key==='aviary');
  const tile=aviary.at.map(at=>Math.floor(at/region.meta.tileSize)).join('_');
  const sources=['tiles','buildings'].flatMap(kind=>JSON.parse(gunzipSync(readFileSync(dataFile(kind+'/'+tile+'.json.gz')))).buildings);
  const overlaps=sources.filter(({p})=>inBoxFootprint(p,aviary.at,aviary.angle,aviary.rx,aviary.rz));
  assert.deepEqual([...new Set(overlaps.map(({id})=>id))].sort(),[...retiredZooAviaryFootprints].sort());
});

test('Gachibowli flyovers preserve both ramp connections and their crossing levels',()=>{
  const graph=createRoadTrafficGraph(splitRoadJunctions(roads));
  let step=graph.next();
  while(!step.done)step=graph.next();
  const {entries,trip}=step.value;
  const decks=roads.filter(isGachibowliDeck);
  assert.equal(decks.length,6);
  for(const deck of decks){
    const lane=entries.get(deck)?.[0];
    assert.ok(lane&&directionOf(deck)===1);
    const [start,end]=[deck.p[0],deck.p.at(-1)];
    const approach=roads.find(road=>!road.y&&road.profile===deck.profile&&roadKey(road.p.at(-1))===roadKey(start));
    const exit=roads.find(road=>!road.y&&road.profile===deck.profile&&roadKey(road.p[0])===roadKey(end));
    assert.ok(approach&&exit,deck.n+' has both ground connections');
    assert.equal(trip(entries.get(approach)[0],deck).edges[1]?.road,deck);
    assert.equal(trip(lane,exit).edges[1]?.road,exit);
    for(const at of [start,end])assert.equal(gachibowliFlyoverLift(deck.profile,...at),0,deck.n+' meets the approach without a step');
  }
  for(const [high,low] of [['gachibowli-pjr','gachibowli-shilpa'],['gachibowli-pjr','gachibowli-flyover'],['gachibowli-shilpa','gachibowli-flyover']]){
    let crossings=0;
    for(const a of decks.filter(deck=>deck.profile===high))for(const b of decks.filter(deck=>deck.profile===low)){
      const at=intersectingPaths(a.p,b.p);
      if(!at)continue;
      crossings++;
      assert.ok(gachibowliFlyoverLift(high,...at)-gachibowliFlyoverLift(low,...at)>.50,high+' clears '+low);
    }
    assert.ok(crossings>0,high+' crosses '+low);
  }
});

test('the tourism institute walls and entrance clear the campus and neighbouring roofs',()=>{
  const read=name=>JSON.parse(readFileSync(new URL('../src/'+name,import.meta.url),'utf8'));
  const site=read('manuu-neighbourhood-survey.json').nithm;
  const corrections=read('manuu-map-corrections.json');
  const custom=new Set(site.blocks.map(block=>block.source));
  const park=JSON.parse(gunzipSync(readFileSync(dataFile('buildings/-6_-2.json.gz'))));
  const roofs=[...site.blocks,...park.buildings.filter(({id})=>!custom.has(id)&&!corrections.retired.includes(id))];
  for(const run of site.fences){
    for(const point of run)assert.ok(!pointInPolygon(...point,corrections.nithmPond));
    for(const building of roofs){
      const ring=[...building.p,building.p[0]];
      assert.ok(!run.some(point=>pointInPolygon(...point,building.p))&&!intersectingPaths(run,ring),building.id??building.source);
    }
  }
  const [gate]=site.gates;
  assert.ok(!roofs.some(({p})=>pointInPolygon(gate[0],gate[1],p)));
});
