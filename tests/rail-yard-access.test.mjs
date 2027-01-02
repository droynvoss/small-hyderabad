import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {gunzipSync} from 'node:zlib';
import {loadSource} from './load-source.mjs';

const {alignRailYardAccess}=await loadSource('rail-yard-access');
const {alignLallagudaWorkshopRoad}=await loadSource('lallaguda-workshop-roads');
const roads=tile=>JSON.parse(gunzipSync(readFileSync('public/data/tiles/'+tile+'.json.gz'))).roads;
const tracks=JSON.parse(readFileSync('public/data/region.json')).rail;
const side=([x,y],[s,t],[u,v])=>(s-x)*(v-y)-(t-y)*(u-x);

function crossings(segments){
  const hits=[];
  for(const {p} of segments)for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i];
    tracks.forEach(({p:line,k},id)=>{
      if(k!=='rail')return;
      for(let j=1;j<line.length;j++){
        const c=line[j-1],d=line[j];
        if(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0)hits.push(id);
      }
    });
  }
  return hits.sort((a,b)=>a-b);
}

test('rail cutting and turnaround retain their approaches without a link over the tracks',()=>{
  const road=roads('3_-3')[641],parts=alignRailYardAccess(road);
  assert.equal(parts.length,2);
  assert.deepEqual(parts[0].p[0],road.p[0]);
  assert.deepEqual(parts[1].p.at(-1),road.p.at(-1));
  const near=roads('3_-5');
  assert.deepEqual(alignRailYardAccess(near[581]),[]);
  for(const approach of [near[641],near[642]])assert.equal(alignRailYardAccess(approach)[0],approach);
  const [turn]=alignRailYardAccess(roads('8_-3')[212]);
  assert.equal(turn.p.length,4);
  assert.deepEqual(crossings([...parts,turn]),[]);
  const bridge={...road,y:1};
  assert.equal(alignRailYardAccess(bridge)[0],bridge);
});

test('service lanes retain the yard crossings but avoid false diagonal cuts across sidings',()=>{
  const moula=roads('4_-3')[368];
  assert.deepEqual(crossings(alignRailYardAccess(moula)),[68]);
  const workshop=roads('3_-2');
  const fixed=[122,150,217,383,384].flatMap(i=>alignLallagudaWorkshopRoad(workshop[i]));
  assert.deepEqual(crossings(fixed),[177,518,547,548,549,555,558]);
});
