import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pointInPolygon} from '../src/geo.mjs';

const read=file=>JSON.parse(readFileSync(file));
const school=read('src/hps-campus-survey.json');
const drives=[...school.circulation,...read('src/hps-campus-roads.json').flatMap(([,paths])=>paths)];

function forEachSample(path,visit){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z;
    const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)*10));
    for(let j=0;j<=count;j++)visit(x+dx*j/count,z+dz*j/count);
  }
}

test('Hyderabad Public School gates lead to drives clear of the Shaheen steps',()=>{
  for(const [i,[a,b]] of school.gates.entries()){
    assert.deepEqual(school.walls[i].at(-1),a);
    assert.deepEqual(school.walls[i+1][0],b);
    assert.ok(drives.some(path=>path.some(([x,z])=>Math.hypot(x-(a[0]+b[0])/2,z-(a[1]+b[1])/2)<.02)));
  }
  const c=Math.cos(.5),s=Math.sin(.5);
  for(const path of drives)forEachSample(path,(x,z)=>{
    const dx=x+82.88,dz=z+436.62;
    const u=c*dx-s*dz,v=s*dx+c*dz;
    assert.ok(Math.abs(u)>1.6||v<1.08||v>2.4,'drive overlaps entrance steps');
  });
});

test('the entire HPS wall stays on land including the canal beside the riding ring',()=>{
  const water=read('public/data/region.json').water.filter(w=>w.p.some(([x,z])=>x>-147&&x< -40&&z>-515&&z< -404));
  assert.ok(water.length);
  for(const wall of school.walls)forEachSample(wall,(x,z)=>{
    for(const {line,p} of water){
      if(!line)assert.ok(!pointInPolygon(x,z,p));
      const margin=(line?.625:0)+.08+.05; // Half channel, masonry and half a sample interval.
      for(let i=line?1:0;i<p.length;i++){
        const [a,b]=p.at(i-1),u=p[i][0]-a,v=p[i][1]-b;
        const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
        assert.ok((x-a-u*t)**2+(z-b-v*t)**2>margin*margin);
      }
    }
  });
});
