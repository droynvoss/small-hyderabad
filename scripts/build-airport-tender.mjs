// Polyfork Airport Crash Tender (CC BY 4.0), see docs/open-asset-audit.md.
// node scripts/build-airport-tender.mjs path/to/airport-crash-tender-2422ba.glb
import fs from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
const bytes=fs.readFileSync(process.argv[2]??'.cache/rescue.glb');
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
scene.updateMatrixWorld(true);
const bounds=new T.Box3().setFromObject(scene);

const origin=bounds.getCenter(new T.Vector3());
origin.y=bounds.min.y;
const vertex=new T.Vector3(),paint=new T.Color();
const palette=[],vertices=[],index=[],ids=new Map();
scene.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const {position,color}=mesh.geometry.attributes;
  for(const id of mesh.geometry.index.array){
    vertex.fromBufferAttribute(position,id).applyMatrix4(mesh.matrixWorld).sub(origin).multiplyScalar(1000).round();
    const hex=paint.fromBufferAttribute(color,id).getHex();
    if(!palette.includes(hex))palette.push(hex);
    const values=[...vertex.toArray(),palette.indexOf(hex)],key=values.join(',');
    if(!ids.has(key)){
      ids.set(key,vertices.length/4);
      vertices.push(...values);
    }
    index.push(ids.get(key));
  }
});
fs.writeFileSync('src/airport-tender.json',JSON.stringify({palette,vertices,index})+'\n');
