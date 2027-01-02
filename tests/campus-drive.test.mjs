import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {loadSource} from './load-source.mjs';

const plans=JSON.parse(readFileSync(new URL('../src/campus-infill-layouts.json',import.meta.url),'utf8'));

// With the gate horizontal, the separating axes are the two gate axes and
// the three triangle normals. Test the paved surface, not just its centre.
function overlaps(triangle,center,w,d){
  const axes=[[1,0],[0,1],...triangle.map(([x,z],i)=>{
    const [a,b]=triangle[(i+1)%3];
    return [z-b,a-x];
  })];
  return axes.every(([u,v])=>{
    const radius=(w*Math.abs(u)+d*Math.abs(v))/2;
    const values=triangle.map(([x,z])=>(x-center)*u+z*v);
    return Math.min(...values)<radius&&Math.max(...values)>-radius;
  });
}

test('campus drives pass between the jambs without folding or losing either endpoint',async()=>{
  const {gateApproach}=await loadSource('campus-infill-models');
  const {schoolCourts,schoolDrive}=await loadSource('school-courts');
  const {strip}=await loadSource('map-geometry');
  let checked=0;
  for(const [id,plan] of Object.entries(plans)){
    if(!plan.gate||!plan.paths?.length)continue;
    const school=!!schoolCourts[id];
    const original=school?schoolDrive(id,plan.paths[0]):plan.paths[0];
    const {path,width}=gateApproach(original,plan.gate,id==='zphs-kukatpally'?.31:plan.driveWidth??.441,school);
    assert.deepEqual([path[0],path.at(-1)],[original[0],original.at(-1)],id);
    const [[x,z],[a,b]]=plan.gate,w=Math.hypot(a-x,b-z),dx=(a-x)/w,dz=(b-z)/w;
    const vertices=[];
    strip(vertices,path,width,0,{maxSegment:3});
    assert.ok(vertices.length,id);
    for(let i=0;i<vertices.length;i+=9){
      const triangle=[0,3,6].map(k=>{
        const u=vertices[i+k]-x,v=vertices[i+k+2]-z;
        return [u*dx+v*dz,v*dx-u*dz];
      });
      const [[u,v],[r,s],[p,q]]=triangle;
      assert.ok((r-u)*(q-v)<(s-v)*(p-u),id+' folded driveway');
      for(const side of [0,w])assert.ok(!overlaps(triangle,side,.129,.147),id+' gate pier');
      if(school)for(const side of [.096,w-.096])assert.ok(!overlaps(triangle,side,.039,.136),id+' gate leaf');
    }
    checked++;
  }
  assert.ok(checked>200);
});
