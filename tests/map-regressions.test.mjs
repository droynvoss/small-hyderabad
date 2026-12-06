import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {gunzipSync} from 'node:zlib';
import {pointInPolygon,project} from '../src/geo.mjs';
import {alignHyderabadFlyovers,directionOf,roadContinuation,roadKey} from '../src/hyderabad-flyovers.mjs';
import {fitParallelRoads,pavementWidth,smoothRoad} from '../src/road-layout.mjs';
import {decodeView} from '../src/view-state.mjs';
import {retiredZooAviaryFootprints,zooHabitats} from '../src/zoo-layout.ts';
import {caseView,mapRegressionCases,replayView} from './map-regression-cases.mjs';
import {inBoxFootprint,intersectingPaths,roadBetween,roadIndex} from './map-regression-geometry.mjs';

const dataFile=name=>new URL('../public/data/'+name,import.meta.url);
const data=name=>JSON.parse(readFileSync(dataFile(name),'utf8'));
const roads=alignHyderabadFlyovers(data('road-centerlines.json'));
const index=roadIndex(roads);
const region=data('region.json');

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

test('MCEME roadside walls leave openings at mapped streets and paths',()=>{
  const {frontage}=JSON.parse(readFileSync(new URL('../src/mceme-survey.json',import.meta.url),'utf8'));
  const tile=JSON.parse(gunzipSync(readFileSync(dataFile('tiles/2_-5.json.gz'))));
  for(const {p} of frontage){
    for(const wall of p){
      assert.ok(!tile.roads.some(road=>intersectingPaths(wall,road.p)),wall[0].join(', ')+' crosses a mapped road');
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
