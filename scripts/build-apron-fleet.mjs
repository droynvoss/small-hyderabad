// Pinned Tevy v1 LOD2 sources (CC0). See docs/open-asset-audit.md.
// Keep Basis and Meshopt decoding offline. Ship only exterior geometry and
// baked colours, in the same scale and +Z orientation as the apron routes.
import {gzipSync} from 'node:zlib';
import fs from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
globalThis.ProgressEvent??=class extends Event {};
const dir='node_modules/three/examples/jsm/libs/basis/';
const init=new Function('require','__dirname',fs.readFileSync(dir+'basis_transcoder.js','utf8')+';return BASIS')(require,dir);
const basis=await init({wasmBinary:fs.readFileSync(dir+'basis_transcoder.wasm')});
basis.initializeBasis();
function bitmap(bytes){
  const tex=new basis.KTX2File(bytes);
  const width=tex.getWidth(),height=tex.getHeight();
  const data=new Uint8Array(width*height*4);
  if(!tex.startTranscoding()||!tex.transcodeImage(data,0,0,0,13,0,-1,-1))throw Error('Invalid texture');
  tex.close();tex.delete();
  return {width,height,data};
}
async function read(name){
  const bytes=fs.readFileSync('.cache/'+name+'.glb');
  const end=20+bytes.readUInt32LE(12);
  const doc=JSON.parse(bytes.toString('utf8',20,end));
  const textures=new Map();
  for(const mat of doc.materials){
    const index=mat.pbrMetallicRoughness?.baseColorTexture?.index;
    if(index!=null){
      const id=doc.textures[index].extensions.KHR_texture_basisu.source;
      const {byteOffset=0,byteLength}=doc.bufferViews[doc.images[id].bufferView];
      textures.set(mat.name,bitmap(new Uint8Array(bytes.subarray(end+8+byteOffset,end+8+byteOffset+byteLength))));
    }
    delete mat.extensions;
    for(const info of [mat,mat.pbrMetallicRoughness??{}])for(const k of Object.keys(info))if(k.endsWith('Texture'))delete info[k];
  }
  delete doc.images;delete doc.textures;
  doc.buffers[0].uri='data:application/octet-stream;base64,'+bytes.subarray(end+8).toString('base64');
  const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(JSON.stringify(doc),'');
  scene.updateMatrixWorld(true);
  return {scene,textures};
}

const models={};
const windowPaint={glass:0x24465b,screen:0x264456,tyre:0x252933,skirt:0x184d87,accent:0x44bbcd,dest:0x1e303b};
function asset(name){
  return models[name]??={points:[],index:[],ids:new Map()};
}
const pt=new T.Vector3(),uv=new T.Vector2();
function emit(asset,positions,hex,lit=false){
  const ids=positions.map(([x,y,z])=>{
    const values=[Math.round(x*100),Math.round(y*100),Math.round(z*100),hex];
    const k=values.join();
    if(!asset.ids.has(k)){
      asset.ids.set(k,asset.points.length/4);
      asset.points.push(...values);
    }
    return asset.ids.get(k);
  });
  if(new Set(ids).size===3)(lit?(asset.lights??=[]):asset.index).push(...ids);
}
function box(kind,x,y,z,w,h,d,hex,roll=0){
  const g=new T.BoxGeometry(w,h,d).rotateX(roll).translate(x,y,z);
  const indices=g.index.array;
  for(let i=0;i<indices.length;i+=3){
    emit(asset(kind),[0,1,2].map(k=>pt.fromBufferAttribute(g.attributes.position,indices[i+k]).toArray()),hex);
  }
}
const sources={luggage:'baggage-tractor',tug:'pushback-tug',stairs:'airstair-truck',fuel:'fuel-truck',
  bus:'non-step-city-bus',operations:'delivery-van'};
for(const [kind,file] of Object.entries(sources)){
  const {scene,textures}=await read(file);
  scene.traverse(m=>{
    if(!m.isMesh||m.name.startsWith('tow_bar')||/^(seat|floor|interior|ceiling|driver_seat)/.test(m.material.name))return;
    const name=m.material.name,texture=textures.get(name),g=m.geometry;
    const color=windowPaint[name]??m.material.color.getHex();
    const elements=g.index?.array??Array.from({length:g.attributes.position.count},(_,i)=>i);
    for(let i=0;i<elements.length;i+=3){
      const points=[0,1,2].map(k=>pt.fromBufferAttribute(g.attributes.position,elements[i+k]).applyMatrix4(m.matrixWorld).toArray());
      const z=points.reduce((a,p)=>a+p[2],0)/3;
      const lit=/^(light_front|light_rear|lamp|lamp_amber|lamp_red|beacon|red)$/.test(name);
      let hex=color;
      if(texture&&!(name in windowPaint)){
        const {width,height,data}=texture;
        uv.set(0,0);
        for(let k=i;k<i+3;k++){
          uv.x+=g.attributes.uv.getX(elements[k])/3;
          uv.y+=g.attributes.uv.getY(elements[k])/3;
        }
        const x=Math.min(width-1,Math.floor(Math.max(0,uv.x)*width));
        const y=Math.min(height-1,Math.floor(Math.max(0,uv.y)*height));
        const offset=4*(y*width+x);
        hex=((data[offset]<<16)|(data[offset+1]<<8)|data[offset+2])&0xf8f8f8;
      }
      if(kind==='luggage'&&(z< -1.68||m.name.startsWith('drawbar'))){
        // Store just the first cart and drawbar. Each hitch follows the path separately.
        if(z> -4.79&&!m.name.startsWith('drawbar_2'))emit(asset('cart'),points.map(([x,y,z])=>[x,y,z+3.32]),hex);
      }else if(kind==='fuel'){
        emit(asset(kind),points,hex,lit);
        // Retain the cab, chassis and wheelsets for the high-loader and box truck.
        if(z>2.55||points.every(p=>p[1]<1.12))emit(asset('truck'),points,hex,lit);
      }else if(kind==='bus'){
        emit(asset(kind),points.map(([x,y,z])=>[x*1.14,y,z*1.06]),hex,lit);
      }else emit(asset(kind),points,hex,lit);
    }
  });
}
// Refrigerated box with a ribbed shutter, corner extrusions and step bumper.
// The catering body is elevated on crossed hydraulic arms. Share its chassis.
const chassisFaces=models.truck.index.length;
box('truck',0,2.44,-.86,2.55,2.66,6.71,0xe4e9e7);
box('truck',0,2.49,-4.23,2.29,2.30,.05,0xb4c0c5);
for(let i=0;i<9;i++)box('truck',0,1.41+i*.26,-4.27,2.28,.046,.04,0x778492);
for(const s of [-1,1]){
  for(const z of [-4.18,2.45])box('truck',s*1.28,2.44,z,.1,2.69,.1,0x809297);
  box('truck',s*1.28,1.34,-.86,.06,.085,6.52,0xe7a83d);
  box('truck',s*.91,.87,-4.23,.38,.18,.09,0xb72326);
}
box('truck',0,.47,-4.21,2.52,.15,.21,0x37434e);
const freight=models.truck;
const spreader=asset('lift');
for(let i=chassisFaces;i<freight.index.length;i+=3){
  const ids=freight.index.slice(i,i+3);
  const corners=ids.map(j=>freight.points.slice(4*j,4*j+3).map(x=>x/100));
  if(corners[0][1]<1)continue;
  emit(spreader,corners.map(([x,y,z])=>[x,y+.93,z]),freight.points[4*ids[0]+3]);
}
for(const side of [-1,1]){
  for(const tilt of [-.22,.22])box('lift',side*.96,1.55,-.92,.14,.13,4.7,0x394958,tilt);
  box('lift',side*1.29,3.4,-.85,.04,.36,6.5,0x1594af);
  box('lift',side*1.04,4.12,3.24,.05,.05,1.65,0xe5aa2d);
  for(const z of [2.65,3.95])box('lift',side*1.04,3.8,z,.06,.75,.06,0xe5aa2d);
}
box('lift',0,3.46,3.26,2.21,.12,1.68,0x6e777a);
freight.chassisFaces=chassisFaces;
// Apron shuttle roof air conditioner, vents and amber clearance beacons.
for(const z of [-1.38,1.38]){
  box('bus',0,2.94,z,1.96,.23,2.45,0xe6ebed);
  for(let i=-4;i<=4;i++)box('bus',0,3.065,z+.18*i,1.28,.035,.082,0x566574);
}
for(const s of [-1,1])box('bus',s*.97,2.92,4.67,.23,.19,.32,0xf3a11e);
box('operations',0,2.57,.64,1.26,.17,.28,0xff9e14);
for(const s of [-1,1])box('operations',s*1.023,1.22,-1,.025,.23,3.64,0xf5bd1a);
for(const [name,data] of Object.entries(models)){
  delete data.ids;
  console.log(name,data.points.length/4,data.index.length/3);
}
fs.writeFileSync('src/apron-fleet.gz',gzipSync(JSON.stringify(models),{level:9}));
