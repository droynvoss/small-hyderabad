import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pointInPolygon} from '../src/geo.mjs';
import {numaishAisles, numaishGate, gatePoint, numaishPavilions} from '../src/numaish-layout.ts';
import stalls from '../src/numaish-stalls.json' with {type:'json'};

test('Ajanta Gate spans the approach from Exhibition Lane and faces arriving visitors',()=>{
  const [x,z]=numaishGate;
  const [u,v]=gatePoint(1,0);
  const [a,b]=gatePoint(0,1);
  const [dx,dz]=[70.12-x,207.19-z];
  assert.ok(Math.abs((u-x)*dx+(v-z)*dz)<.01);
  assert.ok((a-x)*dx+(b-z)*dz>1);
  const [outside,gate,inside]=numaishAisles[0];
  assert.deepEqual(gate,numaishGate);
  assert.ok(outside[0]>x&&inside[0]<x);
  assert.ok(Math.abs((inside[0]-x)*(u-x)+(inside[1]-z)*(v-z))<.05);
});

test('both pedestrian streams clear the Numaish stalls and exhibition halls',()=>{
  const obstacles=[...numaishPavilions.map(([ring])=>ring),...Object.values(stalls).flat()];
  for(const [index,path] of numaishAisles.entries()){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z;
      const length=Math.hypot(dx,dz),steps=Math.ceil(length/.025);
      assert.ok(length>0);
      for(let j=0;j<=steps;j++)for(const inset of [-.09,0,.09]){
        const u=x+dx*j/steps-inset*dz/length,v=z+dz*j/steps+inset*dx/length;
        assert.ok(!obstacles.some(ring=>pointInPolygon(u,v,ring)),`Aisle ${index} blocked at ${u},${v}`);
      }
    }
  }
});
