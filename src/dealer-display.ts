import * as T from 'three';
import {applySiteCoverage,type SiteCoverage} from './site-detail-fade';
import type {PaintedAsset} from './painted-asset';

type DisplayAsset=Extract<PaintedAsset,`showroom-${string}`>;
export type DisplayCar={x:number;y:number;z:number;turn:number;paint:string};

// One indexed mesh per variant. These cars face +Z and use magenta as a
// bodywork mask so identical models can share geometry across paint colours.
export function addDealerDisplay(model:T.Group,coverage:SiteCoverage,signal:AbortSignal,name:DisplayAsset,cars:DisplayCar[]){
  const previous=model.userData.closeArtwork as {span:number;load:()=>Promise<T.Group>}|undefined;
  model.userData.closeArtwork={
    span:previous?.span??30,
    async load(){
      const [group,batch]=await Promise.all([
        previous?.load()??new T.Group(),
        loadCars(model,coverage,signal,name,cars),
      ]);
      if(batch)group.add(batch);
      return group;
    },
  };
}

async function loadCars(model:T.Group,coverage:SiteCoverage,signal:AbortSignal,name:DisplayAsset,cars:DisplayCar[]){
  if(signal.aborted||!cars.length)return;
  const {loadPaintedAsset,disposePaintedAsset}=await import('./painted-asset');
  const asset=await loadPaintedAsset(name).catch(error=>{
    if(!signal.aborted)console.warn('Could not load display vehicle',name,error);
  });
  if(!asset)return;
  if(signal.aborted){disposePaintedAsset(asset);return;}
  const {geometry,material}=asset,paints=new T.InstancedBufferAttribute(new Float32Array(cars.length*3),3);
  geometry.setAttribute('dealerPaint',paints);
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nattribute vec3 dealerPaint;')
      .replace('#include <color_vertex>','#include <color_vertex>\nif(color.r>.98 && color.b>.98 && color.g<.02)vColor.rgb=dealerPaint;');
  };
  material.customProgramCacheKey=()=>key+'|dealer-paint';
  applySiteCoverage(material,coverage,true);
  const pose=new T.Object3D(),mesh=new T.InstancedMesh(geometry,material,cars.length);
  pose.scale.setScalar(.1);
  for(const [i,{x,y,z,turn,paint}] of cars.entries()){
    const c=new T.Color(paint);
    paints.setXYZ(i,c.r,c.g,c.b);
    pose.position.set(x-model.position.x,y,z-model.position.z);
    pose.rotation.y=turn;
    pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix);
  }
  mesh.name=name;
  mesh.computeBoundingSphere();
  return mesh;
}
