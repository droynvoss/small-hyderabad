import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Color} from 'three';
import {RoadClearance} from '../src/road-clearance.ts';
import {PlotClearance} from '../src/plot-clearance.ts';
import {neighbourhoodStyle} from '../src/neighbourhood-facades.ts';
import {pavementWidth} from '../src/road-layout.mjs';
import {loadSource} from './load-source.mjs';

const plot={cx:0,cz:0,nx:0,nz:1,half:1,depth:1};
const host={p:[[-2,0],[2,0],[2,-1],[-2,-1]],h:1};
function tile({buildings=[host],trunks=[],excluded=()=>false,road=(_x,_z,r)=>r,bounds=[-4,-4,4,4]}={}){
  return {userData:{streetBounds:bounds,roadClearance:new RoadClearance(buildings,()=>0),
    style:{trees:{userData:{trunks}}},sidewalks:{distanceToRoad:road,exclusions:()=>excluded}}};
}

test('a yard may touch its host wall but not cut through an adjacent wing or an unloaded shed',()=>{
  const site=tile();
  const plots=new PlotClearance([site]);
  assert.equal(plots.clear(plot),true);
  assert.equal(plots.clear({...plot,nz:-1}),false);
  assert.equal(plots.clear({...plot,cz:-.1}),false);
  assert.equal(plots.clear({...plot,cz:-.7,depth:.3}),false);
  for(const p of [
    [[.22,.21],[.25,.21],[.25,.24],[.22,.24]],
    [[-2,.18],[2,.21],[2,.2],[-2,.17]],
    [[-1,0],[1,0],[1,-1],[-2,-1],[-2,.8],[-.84,.8],[-.84,.25],[-1,.25]],
  ])assert.equal(new PlotClearance([tile({buildings:[{p,h:1}]})]).clear(plot),false);
});

test('a full perimeter excludes only its host and protects the rear and both returns',()=>{
  const house={p:[[-.82,0],[.82,0],[.82,-1],[-.82,-1]],h:1};
  const entrance={...plot,half:.75};
  const fit=(opts={})=>new PlotClearance([tile({buildings:[house],...opts})]);
  const plots=fit();
  const lot=plots.enclose(entrance,house.p,()=>0);
  assert.ok(lot&&lot.back>1&&lot.half>.82);
  assert.equal(plots.claim(entrance),false);
  assert.equal(plots.blocksWalk({x:0,z:-1,dx:1,dz:0,half:4},.086),true);
  assert.equal(plots.blocksWalk({x:0,z:1.1,dx:1,dz:0,half:4},.086),false);
  assert.equal(plots.blocksWalk({x:2,z:2,dx:.6,dz:.8,half:2.8},.086),true);
  assert.ok(plots.occupied(0,-1.07,0)&&plots.occupied(-.87,-.5,0)&&plots.occupied(.87,-.5,0));
  assert.equal(plots.occupied(.87,-1.5,.1),false);
  for(const opts of [
    {buildings:[house,{...house,p:structuredClone(house.p)}]},
    {excluded:(_x,z)=>z< -1.06},
    {road:(x,_z,r)=>Math.min(r,.88-x)},
    {trunks:[{x:-.88,z:-.5,s:.3}]},
  ]){
    const conflict=fit(opts);
    assert.equal(conflict.enclose(entrance,house.p,()=>0),undefined);
    assert.equal(conflict.claim(entrance),true);
  }
});

test('a single pass protects assigned plots, tree wells, water and the entire road edge',()=>{
  const plots=new PlotClearance([tile()]);
  assert.equal(plots.claim(plot),true);
  assert.equal(plots.claim(plot),false);
  assert.equal(plots.claim({...plot,cx:1.5,cz:.9,nz:0,nx:-1,half:.25}),false);
  assert.equal(plots.claim({...plot,cx:2.04}),true);
  assert.equal(plots.claim({...plot,cx:3.9}),false);
  assert.equal(new PlotClearance([tile({trunks:[{x:-1.08,z:.4,s:.5}]})]).clear(plot),false);
  assert.equal(new PlotClearance([tile({excluded:(x,z)=>x>.2&&x<.65&&z>.3&&z<.8})]).clear(plot),false);
  const kerb=(x,z,r)=>Math.min(r,1.12-z);
  assert.equal(new PlotClearance([tile({road:kerb})]).clear(plot),true);
  const bend=(x,z,r)=>Math.min(kerb(x,z,r),Math.max(0,Math.hypot(x-.61,z-1.17)-.20));
  assert.equal(new PlotClearance([tile({road:bend})]).clear(plot),false);
});

test('oblique wings and geometry in a neighbouring tile still block a claim',()=>{
  const c=Math.SQRT1_2;
  const rotated={...plot,nx:c,nz:c};
  const point=(x,z)=>[(x+z)*c,(z-x)*c];
  const lot=tile({buildings:[{p:host.p.map(([x,z])=>point(x,z)),h:1}]});
  const edge=tile({bounds:[1.6,-4,5,4],buildings:[{p:[point(.5,.9),point(.55,.7),[2.01,0]],h:1}]});
  assert.equal(new PlotClearance([lot]).clear(rotated),true);
  assert.equal(new PlotClearance([lot,edge]).clear(rotated),false);
  assert.equal(new PlotClearance([]).clear(rotated),false);
});

test('real residential and shopping frontages retain usable entries after checking fitted streets',async()=>{
  const {fitCanopiesNearRoads}=await loadSource('map-road-canopies');
  const source=(dir,key)=>JSON.parse(gunzipSync(readFileSync('public/data/'+dir+'/'+key+'.json.gz')));
  for(const [name,u,v] of [['sainikpuri',896,-883],['jubilee',-546,-249],['abids',119,135],['himayatnagar',277,64]]){
    const i=Math.floor(u/200),j=Math.floor(v/200),key=i+'_'+j;
    const {roads}=source('tiles',key),{buildings}=source('buildings',key);
    const road=fitCanopiesNearRoads(roads,pavementWidth);
    const plots=new PlotClearance([tile({buildings,road,bounds:[200*i,200*j,200*i+200,200*j+200]})]);
    let clear=0;
    for(const building of buildings){
      const p=building.p;
      if(Math.abs(p[0][0]-u)>26||Math.abs(p[0][1]-v)>26)continue;
      const [x,z]=[0,1].map(k=>p.slice(1).reduce((s,pt)=>s+pt[k],0)/(p.length-1));
      const style=neighbourhoodStyle(building,x,z,building.h||building.estimatedHeight||.6,1,new Color(),new Color(),roads);
      if(style?.id!==name)continue;
      const a=style.face,b=p[(p.indexOf(a)+1)%p.length];
      const cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2,d=road(cx,cz,1.45);
      const len=Math.hypot(a[0]-b[0],a[1]-b[1]);
      if(d<.31||d>=1.45)continue;
      const yard={cx,cz,nx:(a[1]-b[1])/len,nz:(b[0]-a[0])/len,half:Math.min(len*.4,.65),depth:d-.13};
      if(plots.claim(yard)){
        assert.equal(plots.claim(yard),false);
        clear++;
      }
    }
    assert.ok(clear>0,name);
  }
});
