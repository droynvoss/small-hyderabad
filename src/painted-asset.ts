import { fetchMap, mapAsset } from './map-assets.ts';
import * as T from 'three';
import { unpackGzip } from './map-data.mjs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { applyIllustratedMaterial } from './illustrated-material';
export { prepareRoadModel } from './road-showroom';
import type { Showroom } from './showroom-places';

export type VandeCar='vande-cab'|'vande-coach'|'vande-pantograph';
export type VandeAsset=VandeCar|`${VandeCar}-saffron`;
type ShowroomAsset=`showroom-${Exclude<Showroom,'volkswagen'>|'scorpio'|'bmw-x5'|'vw-golf'|'vw-beetle'|'kushaq'|'octavia'|'kodiaq'|'seltos'|'safari'}`;

export type SpecialLhbAsset='lhb-shatabdi'|'lhb-eog'|'lhb-vistadome'|'lhb-humsafar'
  |'lhb-amrit-brake'|'lhb-amrit-general'|'lhb-amrit-pantry'|'lhb-amrit-sleeper'|'lhb-amrit-wap5'|'lhb-amrit-wap7'|'lhb-brake'|'lhb-duronto'|'lhb-economy'|'lhb-general'|'lhb-pantry'|'lhb-power'|'lhb-sleeper'|'lhb-wap5'|'lhb-wdp4d';

export type PaintedAsset = 'elephant-statue'|'elephant'|'giraffe'|'tiger'|'hippo'|'rickshaw'|'scooter'
  |'lion'|'lioness'|'bear'|'deer'|'rhino'|'leopard'|'gaur'|'hyena'|'macaque'
  |'otter'|'crocodile'|'ostrich'|'rhea'|'pelican'|'ambedkar'|'masab-seated-buddha'|'hussain-sagar-buddha'|'ktm-duke-390'|'ktm-450-exc'|'ktm-790-adventure'|'bus'|'bus-express'|'cab'|'truck'|'wap4'|'lhb'|'icf-sleeper'|'icf-general'
  |VandeAsset|SpecialLhbAsset|ShowroomAsset;

type PaintedMesh={geometry:T.BufferGeometry;material:T.MeshStandardMaterial};
type PendingAsset={mesh:Promise<PaintedMesh>;consumers:number};

const folder=import.meta.env.BASE_URL+'models/painted/';
const loader=new GLTFLoader(new T.LoadingManager());
const pendingAssets=new Map<PaintedAsset,PendingAsset>();
const waiters:(()=>void)[]=[];
const maxConcurrentAssets=3;
let activeAssets=0;

export async function downloadMesh(file:string) {
  const url=mapAsset('models/painted/'+file+'.glb');
  const response=await fetchMap(url,{signal:AbortSignal.timeout(20_000)});
  if(!response.ok)throw new Error(`Could not load ${file} (${response.status})`);
  const body=url.endsWith('.gz')?await unpackGzip(response):response;
  return loader.parseAsync(await body.arrayBuffer(),folder);
}

// Tevy's two CC0 chassis share a four-row Telangana livery atlas. Coalesce
// requests from scheduled services and terminals, even when a depot loads
// before the moving fleet. Clones own their geometry and texture settings.
let busSource:ReturnType<typeof downloadMesh>|undefined;
export async function loadBusPaint(variant:number):Promise<PaintedMesh>{
  busSource??=downloadMesh('bus-close').catch(error=>{busSource=undefined;throw error;});
  const {scene}=await busSource;
  const source=scene.getObjectByName(variant<2?'Conventional':'Electric');
  if(!(source instanceof T.Mesh&&source.material instanceof T.MeshStandardMaterial))throw Error('Missing city bus mesh');
  const geometry:T.BufferGeometry=source.geometry.clone();
  const material=copyMaterial(source.material);
  if(material.map){
    material.map.offset.y=variant*.25;
    material.map.anisotropy=4;
  }
  return {geometry,material};
}

async function decodePaintedAsset(name:PaintedAsset):Promise<PaintedMesh> {
  if(name==='bus'||name==='bus-express')return loadBusPaint(name==='bus'?0:1);
  if(activeAssets>=maxConcurrentAssets)await new Promise<void>(resolve=>waiters.push(resolve));
  else activeAssets++;
  try{
    const detailed=name==='elephant'||name==='rickshaw'||name==='rhino';
    // AOC's small bronze uses the standard mesh. Keep the close mesh for the zoo.
    const file=name==='elephant-statue'?'elephant':name;
    const model=await downloadMesh(file+(detailed?'-close':'')).catch(error=>{
      if(!detailed)throw error;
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
    // Some of the Scorpio's bonnet and quarter panels wind inward.
    if(name==='showroom-scorpio')material.side=T.DoubleSide;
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
    const sculpture=name==='ambedkar'||name==='elephant-statue'||name==='masab-seated-buddha'||name==='hussain-sagar-buddha';
    applyIllustratedMaterial(result.material,sculpture?1.16:.88,sculpture?'sculpture':'model');
    return result;
  }finally{
    if(--pending.consumers===0)pendingAssets.delete(name);
  }
}
