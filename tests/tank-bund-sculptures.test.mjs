import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {loadSource as load} from './load-source.mjs';

test('Tank Bund sculpture walk follows the promenade and leaves the path clear',async()=>{
  const {waterfrontSites}=await load('waterfront-places');
  const row=waterfrontSites.filter(s=>s.id.endsWith('-statue-tank-bund'));
  assert.equal(new Set(row.map(s=>s.id)).size,34);
  const group=waterfrontSites.find(s=>s.id==='tank-bund-statues');
  assert.deepEqual(row.find(s=>s.id===group.artworkSiteId).center,group.center);
  const roads=['0_-1','1_-1','1_-2'].flatMap(tile=>
    JSON.parse(gunzipSync(readFileSync('public/data/tiles/'+tile+'.json.gz'))).roads);
  for(const [i,{center:[x,z],id}] of row.entries()){
    if(i)assert.ok(row[i-1].center[1]<z,id);
    let walk=Infinity,street=Infinity;
    for(const {p,y,k} of roads){
      if(y)continue;
      for(let j=1;j<p.length;j++){
        const [a,b]=p[j-1],dx=p[j][0]-a,dz=p[j][1]-b;
        if(!dx&&!dz)continue;
        const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
        const d=Math.hypot(x-a-t*dx,z-b-t*dz);
        if(k==='footway'||k==='path')walk=Math.min(walk,d);
        else street=Math.min(street,d);
      }
    }
    // The carriageway curves away at the garden bays. Follow the footway
    // for proximity, and use the road only for minimum clearance.
    assert.ok(walk>.4&&walk<.8&&street>.9,id);
  }
});

test('the plaza reaches both junctions and meets across the streaming split',async()=>{
  const {sculptureWalk}=await load('bund-gardens');
  const {SiteArt}=await load('site-model-kit');
  const {pointInPolygon}=await load('geo.mjs');
  const sections=[];
  for(const key of ['tank-bund-north','tank-bund-south']){
    const art=new SiteArt({id:key+'-promenade',center:[170,-140]},{sampleSurface:()=>0,surfaceGrids:[]});
    const surfaces=[];
    art.grade=ring=>surfaces.push(ring);
    for(const _ of sculptureWalk(art,key)){ /* drain the incremental builder */ }
    sections.push(surfaces);
  }
  const [north,south]=sections;
  for(const [x,z] of [[227.32,-225.89],[225.8,-219.09],[207.05,-180.74],[201.96,-174.14],[198.97,-170.51]]){
    assert.ok(north.some(r=>pointInPolygon(x,z,r)),`approach gap at ${x},${z}`);
  }
  for(const [x,z] of [[114.37,-49.57],[113.5,-47.83],[112.89,-46.25],[112.79,-45.26],[113.94,-46.01]]){
    assert.ok(south.some(r=>pointInPolygon(x,z,r)),`southern return gap at ${x},${z}`);
  }
  // At the seam the two models must share the kerb, paving and grass edges.
  const vertices=new Set(north.flat().map(p=>p.join(',')));
  const shared=new Set(south.flat().map(p=>p.join(',')).filter(p=>vertices.has(p)));
  assert.ok(shared.size>=3);
});

test('each sculpture is a finite casting seated on its own plinth',async()=>{
  const {bundSculpture}=await load('bund-sculptures');
  const {bronzes}=await load('tank-bund-bronzes');
  for(const pose of new Set(['vivekananda',...bronzes.map(b=>b[1])])){
    let mesh;
    bundSculpture({coloredGeometry:g=>{mesh=g}},0,1,0,.75,pose);
    for(const attr of Object.values(mesh.attributes))assert.ok(attr.array.every(Number.isFinite),pose);
    mesh.computeBoundingBox();
    const {min,max}=mesh.boundingBox;
    assert.ok(Math.abs(min.y-1)<.015&&max.y>1.2&&max.y<1.7,pose);
    mesh.dispose();
  }
});
