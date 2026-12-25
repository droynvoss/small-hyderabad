import test from 'node:test';
import assert from 'node:assert/strict';
import {fillBlockHeights,focusBlock,districtOverview} from '../src/block-context.ts';

function run(generator){
  let step;
  do step=generator.next();while(!step.done);
  return step.value;
}
const house=(x,z,h=0,side=1.3)=>({
  k:'yes',p:[[x,z],[x,z+side],[x+side,z+side],[x+side,z],[x,z]],h
});

test('Block height estimates use nearby peers without moving, mutating or biasing the survey',()=>{
  const peers=[.32,.96,.96,.96,1.8,5].map((h,i)=>house(i*1.5,2,h));
  const empty=house(1,5);
  const locked=[{...house(4,5),id:'school'},{...house(6,5),levels:2},{...house(8,5),estimatedHeight:.64},
    house(2,8,0,.4),house(2,9,0,2.4),house(15,5),{...house(7,7),k:'shed'}];
  const buildings=[empty,...peers,...locked];
  run(fillBlockHeights(buildings,id=>id==='school'));
  assert.equal(buildings[0].estimatedHeight,.96);
  assert.equal(buildings[0].p,empty.p);
  assert.equal(empty.estimatedHeight,undefined);
  for(const [i,plot] of [...peers,...locked].entries())assert.equal(buildings[i+1],plot);
});
test('Insufficient local evidence never produces extra storeys',()=>{
  const buildings=[...Array.from({length:4},(_,i)=>house(i*1.5,2,1.9)),
    ...Array.from({length:6},(_,i)=>house(i*1.5,6))];
  run(fillBlockHeights(buildings,()=>false));
  assert.ok(buildings.every(b=>!b.estimatedHeight));
});
test('Close initial block contains all seam footprints exactly once, open or closed',()=>{
  const rows=Array.from({length:1200},(_,i)=>house(i-600,0,0,2));
  rows[619].p.pop();
  const {first,rest}=run(focusBlock(rows,0,1,20));
  assert.equal(first.length,41);
  assert.equal(first.length+rest.length,rows.length);
  assert.deepEqual(new Set([...first,...rest]),new Set(rows));
});
test('Zoom reversal keeps district geometry in the transition band',()=>{
  for(const [mobile,span,height] of [[false,250,720],[true,540,780]]){
    assert.equal(districtOverview(span,height,mobile,false),false);
    assert.equal(districtOverview(span,height,mobile,true),true);
    assert.equal(districtOverview(span*.8,height,mobile,true),false);
    assert.equal(districtOverview(span*1.15,height,mobile,false),true);
    assert.equal(districtOverview(span,height*1.6,mobile,true),false);
  }
});
