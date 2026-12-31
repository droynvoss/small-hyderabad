import {alignHyderabadFlyovers} from '../src/hyderabad-flyovers.mjs';
import {splitRoadJunctions} from '../src/road-traffic.mjs';
import {indexStreetEdges,streetMargins} from '../src/street-margins.mjs';
import {fitParallelRoads,uniqueRoadEdges} from '../src/road-layout.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {districtRailways,visibleDistrict} from './district-clearance.mjs';
import {busMargins,footprintReferences,tile} from './map-distribution.mjs';

import {gunzipSync} from 'node:zlib';
import {districtTerrain} from './terrain-clearance.mjs';

async function terrainReview(){
  const {createServer}=await import('vite');
  const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},
    server:{middlewareMode:true,hmr:false,ws:false,watch:null}});
  try{
    const {TerrainField}=await server.ssrLoadModule('/src/terrain.ts');
    const meta=JSON.parse(readFileSync('public/data/terrain.json'));
    const data=gunzipSync(readFileSync('public/data/'+meta.demUrl));
    return districtTerrain(new TerrainField(meta,data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)));
  }finally{await server.close();}
}
const review=process.argv.includes('--terrain')?await terrainReview():undefined;
const survey=JSON.parse(readFileSync('public/data/buildings/manifest.json'));
const region=JSON.parse(readFileSync('public/data/region.json'));
const references=footprintReferences();
const streets=new Set(region.meta.tiles);
const rail=districtRailways(region),bus=busMargins(region);
const stats={tiles:0,suppressed:0,changed:0,throughClips:0,throughResidual:0,rawEdges:0,uniqueEdges:0,buildings:0,protected:0,local:0,rail:0,duplicates:0,buried:0,recovered:0,shoulder:0,complex:0,deep:0,quads:0,areaLost:0};
// Replay the final street margin for the active road network. Local
// survey conflicts that reach this stage may already have been resolved.
const through=splitRoadJunctions(alignHyderabadFlyovers(['road-centerlines','road-connectors']
  .flatMap(file=>JSON.parse(readFileSync('public/data/'+file+'.json')))));
const active=indexStreetEdges(through,region.meta.tileSize),width=fitParallelRoads(through);
const surveys=new Set(survey.tiles);
for(const key of new Set([...streets,...surveys])){
  const {buildings}=surveys.has(key)?tile('buildings',key):tile('tiles',key);
  const roads=streets.has(key)?tile('tiles',key).roads:[];
  const drawn=uniqueRoadEdges(roads);
  const count=roads=>roads.reduce((sum,r)=>sum+r.p.length-1,0);
  stats.rawEdges+=count(roads);
  stats.uniqueEdges+=count(drawn);
  assert.equal(count(uniqueRoadEdges(drawn)),count(drawn),'Duplicate edge survived '+key);
  const after=visibleDistrict(buildings,roads,rail.get(key),references,stats,bus.get(key),key);
  const retained=new Set(after);
  const margin=streetMargins(active.get(key)??[],width);
  for(const b of after){
    review?.check(b);
    if(b.n||references.has(b.id)||b.k!=='yes'||b.holes?.length)continue;
    const rendered=margin(b);
    if(!rendered||rendered===b)continue;
    stats.throughClips++;
    if(margin(rendered)!==rendered)stats.throughResidual++;
  }
  stats.changed+=buildings.filter(b=>!retained.has(b)).length;
  for(const b of buildings){
    if(!b.n&&!references.has(b.id)&&b.k==='yes'&&!b.holes?.length)continue;
    stats.protected++;
    assert.ok(retained.has(b),'Loss of protected footprint '+b.id+' in '+key);
  }
  stats.tiles++;
  stats.buildings+=buildings.length;
}
stats.changed-=stats.duplicates+stats.suppressed;
assert.equal(stats.throughResidual,0,'Repeated street trims must not further cut anonymous building fronts');
console.log(stats);
if(review){
  console.log(review.stats);
  assert.equal(review.stats.belowGrade,0,'Footprint roofs must clear the displayed grade');
}
