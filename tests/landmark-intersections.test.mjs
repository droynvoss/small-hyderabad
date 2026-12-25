import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkIntersections} from '../scripts/landmark-intersections.mjs';

const ring=(x,z,w,d)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]];
const solid=(x,z,w,d,holes=[])=>({l:x,r:x+w,a:z,b:z+d,p:ring(x,z,w,d),holes,base:0,top:2});
function audit(extra){
  const site={id:'hall',center:[10,0],footprintIds:['main'],points:[],boundaries:[],drives:[],
    blocks:[solid(8,-3,4,6,[ring(9,-1,2,2)])]};
  const errors=[],stats={};
  const inside=(x,z,[[l,a],,[r,b]],m)=>x>l+m&&x<r-m&&z>a+m&&z<b-m;
  checkIntersections([site,{...site,id:'annex',footprintIds:[],blocks:[],...extra}],inside,
    (_,kind)=>errors.push(kind),stats);
  return errors.sort();
}

test('a neighbouring site cannot reuse a footprint or run through the hall across grid seams',()=>{
  assert.deepEqual(audit({footprintIds:['main'],blocks:[solid(6,-2.5,8,1)],
    points:[[11.5,1.4,'tree'],[8.5,-2,'parking']],
    drives:[[[4,2],[14,2]]],boundaries:[[[11.5,4],[11.5,-4]]]}),[
    // This wall passes through both its own annex and the neighbouring hall.
    'boundaries in solid','boundaries in solid','drives in solid','duplicate footprint','overlap',
    'parking in neighbouring solid','tree in neighbouring solid']);
});

test('courtyard planting, attached walls and separated storeys stay clear',()=>{
  assert.deepEqual(audit({blocks:[solid(12,-3,2,6),solid(9.2,-.8,1.6,1.6),
    {...solid(8,-3,4,6),base:2.1,top:4}],points:[[10,0,'tree']],
    boundaries:[[[8,-3],[8,3]]]}),[]);
});

test('a drive may traverse an open court but cannot continue through its own wall',()=>{
  const blocks=[solid(14,-3,5,6,[ring(15,-1,3,2)])];
  assert.deepEqual(audit({blocks,drives:[[[15.2,0],[17.8,0]]]}),[]);
  assert.deepEqual(audit({blocks,drives:[[[15.2,0],[19.8,0]]]}),['drives in solid']);
});
