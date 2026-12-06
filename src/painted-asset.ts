import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { applyIllustratedMaterial } from './illustrated-material';

export type VandeCar='vande-cab'|'vande-coach'|'vande-pantograph';
export type VandeAsset=VandeCar|`${VandeCar}-saffron`;

export type SpecialLhbAsset='lhb-shatabdi'|'lhb-eog'|'lhb-vistadome'|'lhb-humsafar'
  |'lhb-amrit-brake'|'lhb-amrit-general'|'lhb-amrit-pantry'|'lhb-amrit-sleeper'|'lhb-amrit-wap5'|'lhb-amrit-wap7'|'lhb-brake'|'lhb-duronto'|'lhb-economy'|'lhb-general'|'lhb-pantry'|'lhb-power'|'lhb-sleeper'|'lhb-wap5'|'lhb-wdp4d';

export type PaintedAsset = 'elephant'|'giraffe'|'tiger'|'hippo'|'rickshaw'|'scooter'
  |'lion'|'lioness'|'bear'|'deer'|'rhino'|'leopard'|'gaur'|'hyena'|'macaque'
  |'otter'|'crocodile'|'ostrich'|'rhea'|'pelican'|'bus'|'cab'|'truck'|'wap4'|'wap7'|'wag9'|'lhb'|'icf-sleeper'|'icf-general'
  |VandeAsset|SpecialLhbAsset;

export async function loadPaintedAsset(name:PaintedAsset) {
  const loader=new GLTFLoader();
  const folder=import.meta.env.BASE_URL+'models/painted/';
  const detailed=name==='bus'||name==='elephant'||name==='rickshaw'||name==='rhino';
  const model=await loader.loadAsync(folder+name+(detailed?'-close':'')+'.glb').catch(error=>{
    if(!detailed||name==='bus')throw error;
    return loader.loadAsync(folder+name+'.glb');
  });
  model.scene.updateMatrixWorld(true);
  let source:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>|undefined;
  model.scene.traverse(item=>{
    if(item instanceof T.Mesh&&item.material instanceof T.MeshStandardMaterial)source=item;
  });
  if(!source)throw new Error(`Missing painted mesh for ${name}`);
  const {geometry,material}=source as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
  geometry.applyMatrix4(source.matrixWorld);
  if(!geometry.hasAttribute('normal'))geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  material.envMapIntensity=0;
  material.roughness=.98;
  applyIllustratedMaterial(material,.88,'model');
  return {geometry,material};
}
