import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { applyIllustratedMaterial } from './illustrated-material';
import type { Showroom } from './showroom-places';

export type VandeCar='vande-cab'|'vande-coach'|'vande-pantograph';
export type VandeAsset=VandeCar|`${VandeCar}-saffron`;
type ShowroomAsset=`showroom-${Exclude<Showroom,'volkswagen'>|'scorpio'|'bmw-x5'|'vw-golf'|'vw-beetle'}`;

export type SpecialLhbAsset='lhb-shatabdi'|'lhb-eog'|'lhb-vistadome'|'lhb-humsafar'
  |'lhb-amrit-brake'|'lhb-amrit-general'|'lhb-amrit-pantry'|'lhb-amrit-sleeper'|'lhb-amrit-wap5'|'lhb-amrit-wap7'|'lhb-brake'|'lhb-duronto'|'lhb-economy'|'lhb-general'|'lhb-pantry'|'lhb-power'|'lhb-sleeper'|'lhb-wap5'|'lhb-wdp4d';

export type PaintedAsset = 'elephant'|'giraffe'|'tiger'|'hippo'|'rickshaw'|'scooter'
  |'lion'|'lioness'|'bear'|'deer'|'rhino'|'leopard'|'gaur'|'hyena'|'macaque'
  |'otter'|'crocodile'|'ostrich'|'rhea'|'pelican'|'ambedkar'|'masab-seated-buddha'|'hussain-sagar-buddha'|'ktm-duke-390'|'ktm-450-exc'|'ktm-790-adventure'|'bus'|'cab'|'truck'|'wap4'|'wap7'|'wag9'|'lhb'|'icf-sleeper'|'icf-general'
  |VandeAsset|SpecialLhbAsset|ShowroomAsset;

type PaintedMesh={geometry:T.BufferGeometry;material:T.MeshStandardMaterial};
type PendingAsset={mesh:Promise<PaintedMesh>;consumers:number};

const folder=import.meta.env.BASE_URL+'models/painted/';
const loader=new GLTFLoader(new T.LoadingManager());
const pendingAssets=new Map<PaintedAsset,PendingAsset>();
const waiters:(()=>void)[]=[];
const maxConcurrentAssets=3;
let activeAssets=0;

async function downloadMesh(file:string) {
  const response=await fetch(folder+file+'.glb',{signal:AbortSignal.timeout(20_000)});
  if(!response.ok)throw new Error(`Could not load ${file} (${response.status})`);
  return loader.parseAsync(await response.arrayBuffer(),folder);
}

async function decodePaintedAsset(name:PaintedAsset):Promise<PaintedMesh> {
  if(activeAssets>=maxConcurrentAssets)await new Promise<void>(resolve=>waiters.push(resolve));
  else activeAssets++;
  try{
    const detailed=name==='bus'||name==='elephant'||name==='rickshaw'||name==='rhino';
    const model=await downloadMesh(name+(detailed?'-close':'')).catch(error=>{
      if(!detailed||name==='bus')throw error;
      return downloadMesh(name);
    });
    model.scene.updateMatrixWorld(true);
    let mesh:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>|undefined;
    model.scene.traverse(item=>{
      if(item instanceof T.Mesh&&item.material instanceof T.MeshStandardMaterial)mesh=item;
    });
    if(!mesh)throw new Error(`Missing painted mesh for ${name}`);
    const {geometry,material,matrixWorld}=mesh;
    geometry.applyMatrix4(matrixWorld);
    if(!geometry.hasAttribute('normal'))geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    material.envMapIntensity=0;
    material.roughness=.98;
    if(material.map)material.map.anisotropy=4;
    return {geometry,material};
  }finally{
    // Hand off the occupied slot directly so a new request cannot jump the queue.
    const next=waiters.shift();
    if(next)next();else activeAssets--;
  }
}

function copyMaterial(source:T.MeshStandardMaterial) {
  const material=source.clone();
  // Textures can share the decoded image source, while each mesh owns its sampler.
  for(const key of Object.keys(material) as (keyof T.MeshStandardMaterial)[]){
    const texture=source[key];
    if(texture instanceof T.Texture)Object.assign(material,{[key]:texture.clone()});
  }
  return material;
}

export function disposePaintedAsset({geometry,material}:PaintedMesh) {
  geometry.dispose();
  for(const value of new Set(Object.values(material)))if(value instanceof T.Texture)value.dispose();
  material.dispose();
}

export async function loadPaintedAsset(name:PaintedAsset):Promise<PaintedMesh> {
  let pending=pendingAssets.get(name);
  if(!pending){
    pending={mesh:decodePaintedAsset(name),consumers:0};
    pendingAssets.set(name,pending);
  }
  pending.consumers++;
  try{
    const shared=await pending.mesh;
    // The last waiter can take the source mesh. Earlier waiters get a mesh
    // they can deform or dispose independently. There is no resident template.
    const result=pending.consumers===1?shared:{geometry:shared.geometry.clone(),material:copyMaterial(shared.material)};
    applyIllustratedMaterial(result.material,.88,'model');
    return result;
  }finally{
    if(--pending.consumers===0)pendingAssets.delete(name);
  }
}
