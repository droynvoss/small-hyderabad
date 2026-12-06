import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { roadKey } from '../src/hyderabad-flyovers.mjs';

const data=new URL('../public/data/',import.meta.url);
const read=name=>JSON.parse(readFileSync(new URL(name,data),'utf8'));
const {meta}=read('region.json');
const anchors=new Set(read('road-centerlines.json').filter(road=>!road.y).flatMap(road=>road.p.map(roadKey)));
const streets=new Map();

// Use only public street classes and the actual street-tile vertices. A crossing
// without a shared vertex, or at a different level, contributes no connection.
for(const tile of meta.tiles){
  const {roads}=JSON.parse(gunzipSync(readFileSync(new URL(`tiles/${tile}.json.gz`,data))));
  for(const road of roads){
    if(road.y||!['residential','unclassified'].includes(road.k))continue;
    for(let i=1;i<road.p.length;i++){
      const a=road.p[i-1],b=road.p[i],first=roadKey(a),second=roadKey(b);
      const length=Math.hypot(a[0]-b[0],a[1]-b[1]);
      if(length<.02)continue;
      const add=(key,point,other)=>{
        let node=streets.get(key);
        if(!node){node={point,neighbours:new Map()};streets.set(key,node);}
        if(!node.neighbours.has(other))node.neighbours.set(other,length);
      };
      add(first,a,second);
      add(second,b,first);
    }
  }
}

const connectors=[],seen=new Set();
for(const start of anchors){
  if(!streets.has(start))continue;
  const previous=new Map([[start,{distance:0,parent:null}]]);
  const queue=[start];
  let count=0;
  for(let i=0;i<queue.length&&i<96&&count<2;i++){
    const here=queue[i],record=previous.get(here);
    if(here!==start&&anchors.has(here)){
      const key=[start,here].sort().join('|');
      if(record.distance>=3&&!seen.has(key)){
        const points=[];
        for(let next=here;next;next=previous.get(next).parent)points.push(streets.get(next).point);
        connectors.push({k:'residential',p:points.reverse()});
        seen.add(key);
        count++;
      }
      continue;
    }
    for(const [next,length] of streets.get(here).neighbours){
      const distance=record.distance+length;
      if(previous.has(next)||distance>45)continue;
      previous.set(next,{distance,parent:here});
      queue.push(next);
    }
  }
}

writeFileSync(new URL('road-connectors.json',data),`${JSON.stringify(connectors)}\n`);
console.log(`${connectors.length} public street connectors, bounded by two exact major-road vertices.`);
