import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { alignHyderabadFlyovers } from '../src/hyderabad-flyovers.mjs';
import { fitParallelRoads, smoothRoad } from '../src/road-layout.mjs';
import { uppalBusShelters, uppalLandings, uppalPiers } from '../src/uppal-layout.ts';

const roads=alignHyderabadFlyovers(JSON.parse(readFileSync(new URL('../public/data/road-centerlines.json',import.meta.url),'utf8')));
const width=fitParallelRoads(roads);
const footways=new Set(['footway','cycleway','path','pedestrian','crossing']);
const approaches=roads.filter(road=>!road.y&&!footways.has(road.k)&&
  road.p.some(([x,z])=>x>989&&x<1040&&z>22&&z<73))
  .map(road=>({points:smoothRoad(road.p,width(road)),halfWidth:width(road)*.5}));

function clearance([x,z]) {
  let closest=Infinity;
  for(const {points,halfWidth} of approaches)for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i],u=c-a,v=d-b,length=u*u+v*v;
    if(!length)continue;
    const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/length));
    closest=Math.min(closest,Math.hypot(x-a-u*t,z-b-v*t)-halfWidth);
  }
  return closest;
}

test('Uppal skywalk piers and access landings clear the routed carriageways',()=>{
  for(const position of uppalPiers)assert.ok(clearance(position)>.075,position.join(', ')+' pier footing');
  for(const {name,street} of uppalLandings)assert.ok(clearance(street)>.26,name+' street landing');
  for(const [center,,,name] of uppalBusShelters)assert.ok(clearance(center)>.43,name+' bus shelter');
});
