import assert from 'node:assert/strict';
import test from 'node:test';
import {BoxGeometry,Group,Matrix4,Mesh,MeshStandardMaterial,OrthographicCamera,ShaderLib,Vector3} from 'three';
import {loadSource as load} from './load-source.mjs';

test('the station cutaway follows every car, switches to a bus and clears on release or zoom out',async()=>{
  const {TransitCutaway,serviceBounds}=await load('transit-cutaway');
  const {applySiteCoverage}=await load('site-detail-fade');
  const cut=new TransitCutaway(),camera=new OrthographicCamera(),group=new Group();
  camera.position.set(8,3,12);
  camera.lookAt(0,0,0);
  camera.updateMatrixWorld();
  const mat=new MeshStandardMaterial();
  const coverage={value:.7};
  applySiteCoverage(mat,coverage,true);
  const mesh=new Mesh(new BoxGeometry(),mat);
  group.add(mesh,mesh.clone());
  cut.attach(group);
  const shader={...ShaderLib.standard,uniforms:{}};
  mat.onBeforeCompile(shader);
  const {followEnds,followRadius,followCount,siteCoverage}=shader.uniforms;
  assert.equal(siteCoverage,coverage);
  assert.equal((shader.fragmentShader.match(/uniform float followRadius/g)??[]).length,1);
  assert.match(shader.fragmentShader,/delta.z>0.0/);
  assert.match(shader.vertexShader,/followView=mvPosition.xyz/);
  assert.equal(followRadius.value,0);
  const segments=[0,1,2].map(i=>({a:new Vector3(i,2,i*i),b:new Vector3(i+1,2,(i+1)**2)}));
  const projection=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const bounds=serviceBounds({segments,count:3},projection.elements,800,600);
  for(const {a,b} of segments)for(const tip of [a,b]){
    const p=tip.clone().project(camera);
    assert.ok(Math.abs((1+p.x)*400-bounds.x)<bounds.w/2);
    assert.ok((1-p.y)*300<bounds.y&&(1-p.y)*300>bounds.y-bounds.h);
  }
  cut.update(camera,18,{segments,count:3});
  assert.equal(followCount.value,3);
  assert.ok(followRadius.value>0);
  for(let i=0;i<3;i++)for(const [j,p] of [segments[i].a,segments[i].b].entries()){
    assert.deepEqual(followEnds.value[2*i+j],p.clone().applyMatrix4(camera.matrixWorldInverse));
  }
  const bus={segments:[segments[1]],count:1};
  cut.update(camera,14,undefined,bus);
  assert.equal(followCount.value,1);
  assert.deepEqual(followEnds.value[0],segments[1].a.clone().applyMatrix4(camera.matrixWorldInverse));
  cut.update(camera,100,undefined,bus);
  assert.equal(followRadius.value,0);
  cut.update(camera,14);
  assert.equal(followCount.value,0);
  assert.equal(followRadius.value,0);
});
