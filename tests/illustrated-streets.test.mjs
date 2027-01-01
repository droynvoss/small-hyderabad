import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSource } from './load-source.mjs';

test('projecting balconies follow the front wall and leave occupied gaps clear',async()=>{
  const {addStreetBays}=await loadSource('street-bays');
  const {RoadClearance}=await loadSource('road-clearance');
  const render=(x,z,blocked=false,custom=false)=>{
    const p=[[x-1,z-1],[x-1,z+1],[x+1,z+1],[x+1,z-1]];
    const house={p,k:'house',h:1,facadeColor:custom?'#ffffff':undefined};
    const buildings=[house];
    if(blocked)buildings.push({p:p.map(([u,v])=>[u-2.08,v]),h:1});
    const pos=[],rgb=[];
    addStreetBays(pos,rgb,p,house,1,1,4,4,p[0],new RoadClearance(buildings,()=>0));
    assert.equal(pos.length,rgb.length);
    assert.equal(pos.length%9,0);
    assert.ok(pos.every(Number.isFinite)&&rgb.every(Number.isFinite));
    return pos.filter((_,i)=>i%3===0).map(u=>u-x);
  };
  for(const [x,z] of [[912,-883],[-582,-292],[670,-262],[160,193],[335,-387],
    [191,-306],[49,-354],[-46,-233],[85,-48],[241,-161],[130,520],[-900,-430],[-719,-974],[-294,-155]]){
    assert.ok(render(x,z).some(u=>u< -1.1));
    assert.ok(render(x,z,true).every(u=>u>=-1));
    assert.equal(render(x,z,false,true).length,0);
  }
  assert.equal(render(0,0).length,0);
});
