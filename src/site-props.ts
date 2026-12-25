import { applyIllustratedMaterial } from './illustrated-material.ts';
import * as T from 'three';
import {applySiteCoverage,type SiteCoverage} from './site-detail-fade';

const files={
  Carrier:'mobile-crane',House:'excavator',Boom:'excavator',
  Loader:'construction',Scoop:'construction',Truck:'construction',Skip:'construction',Ganesh:'nimajjanam',
};
const packs=new Map<string,Promise<T.Group>>();

// Coalesce requests across visible sites. The model source stays on the
// CPU so an evicted site can dispose its own buffers independently.
function source(file:string){
  const pending=packs.get(file);
  if(pending)return pending;
  const request=import('./painted-asset').then(m=>m.downloadMesh(file)).then(({scene})=>{
    scene.traverse(child=>{
      if(child instanceof T.Mesh)child.geometry.computeVertexNormals();
    });
    return scene;
  }).catch(error=>{packs.delete(file);throw error;});
  packs.set(file,request);
  return request;
}

// The festival figures share one seated sculpture. Dye the saffron cloth,
// leaving the lotus, face, jewellery and crown in their original colours.
function dress(geometry:T.BufferGeometry,dye:string){
  const paint=new T.Color(dye);
  const colors=geometry.getAttribute('color'),position=geometry.getAttribute('position');
  for(let i=0;i<colors.count;i++){
    const r=colors.getX(i),g=colors.getY(i),b=colors.getZ(i);
    if(position.getY(i)<.44||position.getY(i)>1.39||r<g*2.8||b>r*.29)continue;
    colors.setXYZ(i,r*paint.r,r*paint.g,r*paint.b);
  }
}

export function sitePart(parent:T.Object3D,name:keyof typeof files,scale:number,at:[number,number,number],
  angle=0,coverage?:SiteCoverage,dye?:string){
  return source(files[name]).then(scene=>{
    const original=scene.getObjectByName(name);
    if(!(original instanceof T.Mesh))throw Error('Missing mesh '+name);
    const geometry=original.geometry.clone();
    if(dye)dress(geometry,dye);
    const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,side:T.DoubleSide});
    applyIllustratedMaterial(material,.65,'model');
    if(coverage)applySiteCoverage(material,coverage,true);
    const mesh=new T.Mesh(geometry,material);
    mesh.scale.setScalar(scale);
    mesh.position.set(...at);
    mesh.rotation.y=angle;
    mesh.name=name;
    parent.add(mesh);
    return mesh;
  });
}
