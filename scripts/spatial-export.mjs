// Adapter for the city-independent scripts/spatial-review.py. Coordinates
// and lengths are converted once to local metres, without a geographic CRS.
import {readFileSync,mkdirSync,openSync,closeSync,writeSync} from 'node:fs';
import {pavementWidth} from '../src/road-layout.mjs';
import {tile} from './map-distribution.mjs';

const pair=([x,z])=>`${10*x} ${10*z}`;
const line=p=>'LINESTRING('+p.map(pair).join(',')+')';
function polygon(p,holes=[]){
  const rings=[p,...holes].filter(r=>r.length>=3).map(r=>{
    const points=r.map(pair);
    if(points.at(-1)!==points[0])points.push(points[0]);
    return '('+points.join(',')+')';
  });
  return 'POLYGON('+rings.join(',')+')';
}

export function exportSpatial(sites,tenants,streets,surveyTiles,align,regionalRoads){
  mkdirSync('.cache',{recursive:true});
  const fd=openSync('.cache/spatial-review.jsonl','w');
  let pending='';
  const row=(kind,site,ref,wkt,height,source,radius)=>{
    pending+=JSON.stringify({kind,site,ref,wkt,height,source,radius})+'\n';
    if(pending.length>=65536){writeSync(fd,pending);pending='';}
  };
  const claimed=new Set(),districts=new Set();
  try{
    // The workshop's open-sided gables are drawn from a separate plan.
    const {sheds}=JSON.parse(readFileSync('src/lallaguda-workshop-layout.json'));
    // Western courts build from a stepped plinth. On a steep slope the
    // replay can select the retaining wall and reject the upper storeys.
    // Every block in this plan is rendered, with its height above the pad.
    const courts=JSON.parse(readFileSync('src/western-court-plans.json'));
    for(const {id,blocks,supplementary,footprintIds,drives,boundaries} of sites){
      row('site',id);
      for(const ref of footprintIds??[]){
        row('claim',id,ref);
        claimed.add(ref);
      }
      if(courts[id]){
        for(const {shape:[p,...holes],h} of courts[id].blocks)row('model',id,null,polygon(p,holes),10*h,'court plan');
      }else{
        for(const {p,holes,base,top} of blocks)row('model',id,null,polygon(p,holes),10*(top-base),'ground prism');
      }
      for(const {p,holes,height,source} of supplementary)
        row('model',id,null,polygon(p,holes),height===undefined?null:height*10,source);
      if(id==='lallaguda-carriage-workshop')for(const [,h,p] of sheds)
        row('model',id,null,polygon(p),h*10,'workshop shed');
      for(const run of boundaries)if(run.length>1)row('wall',id,null,line(run));
      for(const run of drives)if(run.length>1){
        row('drive',id,null,line(run));
        for(const [x,z] of run){
          // Include adjacent tiles at boundaries when matching access.
          for(const dx of [-5,5])for(const dz of [-5,5])
            districts.add(Math.floor((x+dx)/200)+'_'+Math.floor((z+dz)/200));
        }
      }
    }
    for(const [id,{artworkSiteId}] of tenants)row('tenant',id,artworkSiteId);
    // Local streets and the regional network can share centre lines.
    const seen=new Set();
    function addRoad(raw){
      const road=align(raw);
      if(!road||road.y||road.bridge||road.tunnel||road.p.length<2)return;
      if(!/^(primary|secondary|tertiary|residential|trunk|unclassified|service|living_street)$/.test(road.k))return;
      const shape=line(road.p),radius=pavementWidth(road)*5;
      const key=shape+':'+radius;
      if(seen.has(key))return;
      seen.add(key);
      row('road',null,null,shape,null,road.k,radius);
    }
    for(const road of regionalRoads)addRoad(road);
    for(const key of new Set([...surveyTiles,...streets])){
      const {buildings}=tile(surveyTiles.has(key)?'buildings':'tiles',key);
      for(const b of buildings??[])if(claimed.has(b.id)){
        const h=b.h||b.estimatedHeight||b.levels*.32;
        row('reference',null,b.id,polygon(b.p,b.holes),h>0?h*10:null,
          b.h?'tile':b.estimatedHeight?'estimated':b.levels?'levels':'unknown');
      }
      if(!districts.has(key)||!streets.has(key))continue;
      for(const road of tile('tiles',key).roads)addRoad(road);
    }
    writeSync(fd,pending);
  }finally{closeSync(fd);}
}
