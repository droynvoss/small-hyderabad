import test from 'node:test';
import assert from 'node:assert/strict';
import { pointInPolygon } from '../src/geo.mjs';
import { airfield, begumpetCoversBuilding, glidePath, holdingPoints, localizer, papi, parking, vor, windIndicators } from '../src/begumpet-layout.ts';

const distance=([x,z],[a,b],[c,d])=>{
  const u=c-a,v=d-b,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
  return Math.hypot(x-a-u*t,z-b-v*t);
};

function taxiClearance(p,parkingSpur=-1) {
  let gap=Infinity;
  for(const [i,[width,path]] of airfield.taxiways.entries()){
    if(i===parkingSpur)continue;
    for(let j=1;j<path.length;j++)gap=Math.min(gap,distance(p,path[j-1],path[j])-width/2);
  }
  return gap;
}

test('Begumpet trainers sit on apron bays, clear of buildings, through taxiways and adjacent aircraft',()=>{
  const radii={C152:.56,C172:.61,DA42:.74,E35L:1.65};
  assert.equal(parking.filter(p=>p.at[1]<-540).length,6);
  for(const [i,{type,at}] of parking.entries()){
    assert.ok(airfield.aprons.some(r=>pointInPolygon(...at,r)));
    assert.ok(begumpetCoversBuilding(...at));
    assert.ok(taxiClearance(at,[46,48,50,52][i])>radii[type],type+' taxi clearance');
    for(const {at:p,type:other} of parking.slice(0,i))
      assert.ok(Math.hypot(p[0]-at[0],p[1]-at[1])>radii[type]+radii[other]);
    for(const ring of [...airfield.terminals,...airfield.hangars]){
      assert.ok(!pointInPolygon(...at,ring));
      for(let j=1;j<ring.length;j++)assert.ok(distance(at,ring[j-1],ring[j])>radii[type]);
    }
  }
});

test('Begumpet instruments and signs are off the runway and taxi surfaces',()=>{
  assert.deepEqual(papi.map(row=>row.length),[4,4]);
  for(const p of [...papi.flat(),...windIndicators,vor,glidePath,localizer]){
    assert.ok(distance(p,...airfield.runway)>2.5);
    assert.ok(taxiClearance(p)>1);
  }
  for(const p of windIndicators)assert.ok(Math.hypot(p[0]-vor[0],p[1]-vor[1])>3.2);
  for(const [id,x,z,angle,width] of holdingPoints){
    assert.ok(taxiClearance([x,z])<0,id+' markings');
    const offset=width/2+.68;
    assert.ok(taxiClearance([x+offset*Math.cos(angle),z-offset*Math.sin(angle)])>.5,id+' sign');
  }
});
