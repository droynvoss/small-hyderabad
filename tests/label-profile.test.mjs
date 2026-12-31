import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Group,Mesh,Vector3} from 'three';
import {loadSource as load} from './load-source.mjs';
import {landmarkLabelGap,MIN_MAP_POLAR,MAX_MAP_POLAR,ISOMETRIC_POLAR} from '../src/map-camera.mjs';

// Compare with actual vertices, independent of the placement grid.
async function checkViews(model,pin,span,id){
  const {labelProfile,labelRise}=await load('label-profile');
  const profile=labelProfile(model,pin,span,0,id);
  assert.ok(profile,id);
  const vertex=new Vector3(),up=new Vector3();
  for(const polar of [MIN_MAP_POLAR,ISOMETRIC_POLAR,MAX_MAP_POLAR]){
    for(let i=0;i<12;i++){
      const turn=i*Math.PI/6;
      up.set(-Math.sin(turn)*Math.cos(polar),Math.sin(polar),-Math.cos(turn)*Math.cos(polar));
      const m={1:up.x,5:up.y,9:up.z};
      let peak=0;
      for(const mesh of model.children){
        if(mesh.name==='canopy'||mesh.name==='seat')continue;
        const p=mesh.geometry.attributes.position;
        for(let j=0;j<p.count;j++){
          vertex.fromBufferAttribute(p,j).applyMatrix4(mesh.matrixWorld).sub(pin);
          peak=Math.max(peak,vertex.dot(up));
        }
      }
      const rise=labelRise(profile,pin.y,m);
      for(const height of [390,740,1080]){
        const bottom=rise*height/span+landmarkLabelGap(2*up.y/span,height,1)*height/2;
        assert.ok(bottom>=peak*height/span+9.99,id+' angle '+turn);
      }
    }
  }
  return profile;
}

test('the G. Venkatswamy label clears the raised hand and stays independent of the garden',async()=>{
  const {bundMonument}=await load('tank-bund-monuments');
  const {memorialTops}=await load('memorial-measurements');
  const {labelProfile}=await load('label-profile');
  const model=new Group(),pin=new Vector3(107.66,.54,-46.66);
  const id='g-venkatswamy-statue';
  bundMonument({floor:()=>0,box(){},uplight(){},coloredGeometry:g=>model.add(new Mesh(g))},
    'kaka',pin.x,pin.z,1.01);
  const cast=model.children[0].geometry;
  cast.computeBoundingBox();
  assert.ok(cast.boundingBox.max.y>pin.y+.2);
  assert.ok(Math.abs(memorialTops[id]-cast.boundingBox.max.y)<.001);
  const before=await checkViews(model,pin,5.6,id);
  for(const name of ['seat','canopy']){
    const extra=new Mesh(new BoxGeometry(.1,.25,.1));
    extra.name=name;
    extra.position.set(pin.x,name==='seat'?.15:2,pin.z+(name==='seat'?1.43:0));
    model.add(extra);
  }
  assert.deepEqual(labelProfile(model,pin,5.6,0,id),before);
});

test('a rotated roof and its offset tower both clear the label after world transforms',async()=>{
  const model=new Group();
  model.position.set(-370,0,147);
  model.rotation.y=.72;
  for(const [w,h,d,x] of [[2,1,1.8,0],[.45,2.3,.48,.6]]){
    const mesh=new Mesh(new BoxGeometry(w,h,d));
    mesh.position.set(x,h/2,0);
    mesh.geometry.computeBoundingSphere();
    model.add(mesh);
  }
  await checkViews(model,new Vector3(-370,.84,147),6,'test-tower');
});
