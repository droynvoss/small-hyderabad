import assert from 'node:assert/strict';
import test from 'node:test';
import {MeshStandardMaterial,ShaderLib} from 'three';
import {loadSource} from './load-source.mjs';

test('glazing shares a single pigment plate across terrain elevations and prop decoration',async()=>{
  const {illustrateGlazing}=await loadSource('landmark-ink');
  const {applyIllustratedMaterial,paintPlate}=await loadSource('illustrated-material');
  const keys=new Set();
  for(const grade of [-8,21]){
    const material=new MeshStandardMaterial();
    illustrateGlazing(material,grade);
    applyIllustratedMaterial(material,.67,'model');
    keys.add(material.customProgramCacheKey());
    const shader={...ShaderLib.standard,uniforms:{}};
    material.onBeforeCompile(shader);
    assert.equal(shader.uniforms.glassGrade.value,grade);
    assert.equal(shader.uniforms.paintPlate.value,paintPlate());
    assert.equal(shader.fragmentShader.match(/texture2D\(paintPlate,/g)?.length,1);
    assert.match(shader.fragmentShader,/#include <emissivemap_fragment>/);
  }
  assert.equal(keys.size,1);
});

test('Durgam sails reuse buffers, heel independently of the wake and obey service hours',async()=>{
  const {createInfrastructureActivity}=await loadSource('infrastructure-activity');
  const fleet=createInfrastructureActivity({key:'durgam-waterfront'},{sampleSurface:()=>2});
  const show=(time,boats=true,sunUp=true)=>fleet.update(time,false,{boats},sunUp);
  const visible=()=>{
    const meshes=[];
    fleet.group.traverseVisible(mesh=>{if(mesh.isMesh)meshes.push(mesh);});
    return meshes;
  };
  show(0);
  const meshes=visible(),buffers=meshes.map(m=>m.geometry.getAttribute('position'));
  assert.ok(meshes.length<=17);
  const triangles=meshes.reduce((n,m)=>n+(m.geometry.index??m.geometry.attributes.position).count/3,0);
  assert.ok(triangles<1200,`Dinghies and waterline used ${triangles} triangles`);
  for(const buffer of buffers)assert.ok(buffer.array.every(Number.isFinite));
  const active=meshes.filter(m=>m.name==='Dinghy hull');
  assert.equal(active.length,4);
  const hull=active[0],wake=hull.parent.children.find(m=>m.material.transparent);
  assert.ok(wake.material.forceSinglePass);
  const colors=wake.geometry.getAttribute('color');
  assert.equal(colors.itemSize,4);
  assert.ok(colors.array.some((n,i)=>i%4===3&&n===0));
  const initial=hull.rotation.z;
  for(let i=1;i<=48;i++){
    show(i*6);
    fleet.group.updateMatrixWorld();
    assert.equal(wake.matrixWorld.elements[1],0);
    assert.equal(wake.matrixWorld.elements[9],0);
    assert.equal(wake.matrixWorld.elements[13],hull.parent.position.y);
  }
  assert.notEqual(initial,hull.rotation.z);
  visible().forEach((mesh,i)=>{
    assert.equal(mesh.geometry.getAttribute('position'),buffers[i]);
    assert.equal(buffers[i].version,0);
  });
  show(20,false);
  assert.equal(visible().length,0);
  show(20,true,false);
  assert.equal(visible().length,0);
});
