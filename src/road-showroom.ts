import * as T from 'three';
import { deinterleaveGeometry, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Baked linear RGB8 material IDs in the display meshes. Only the body paint
// gets the per-instance colour. Glass, rims, tyres and trim keep their finish.
const models={
  // The Baleno has its red and clear lenses swapped in the baked palette.
  'showroom-baleno': {turn:-1,paint:0x0c2a5f,head:0x57090c,tail:0x8aaab1},
  'showroom-scorpio':{turn:1,paint:0xefeeff,head:0xffffff,tail:0x5c0709},
  'showroom-thar':   {turn:-1,paint:0x830404,head:0xffffff,tail:0xffffff},
  'showroom-enfield':{turn:1,paint:0xff0202,head:0xffffff,tail:-1},
};
type RoadModel=keyof typeof models;

// The showroom bike is unoccupied. Bake a seated, helmeted rider into the
// same indexed mesh so the road version still takes one instanced draw.
function withRider(bike:T.BufferGeometry){
  // Match the rider primitives to the interleaved glTF attributes before merging.
  deinterleaveGeometry(bike);
  const parts=[bike];
  const add=(geometry:T.BufferGeometry,paint:string)=>{
    geometry.deleteAttribute('uv');
    const color=new T.Color(paint),count=geometry.attributes.position.count;
    const rgb=new T.Uint8BufferAttribute(new Uint8Array(count*3),3,true);
    for(let i=0;i<count;i++)rgb.setXYZ(i,color.r,color.g,color.b);
    geometry.setAttribute('color',rgb);
    parts.push(geometry);
  };
  const cloth='#516e81',pants='#323b48',helmet='#272b31';
  const limb=(a:number[],b:number[],radius:number,color:string)=>{
    const from=new T.Vector3(...a),to=new T.Vector3(...b);
    const axis=to.clone().sub(from);
    const joint=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
    add(new T.CylinderGeometry(radius,radius*.9,from.distanceTo(to),6).applyQuaternion(joint)
      .translate(...from.lerp(to,.5).toArray()),color);
  };
  const oval=(x:number,y:number,z:number,w:number,h:number,d:number,color:string)=>
    add(new T.SphereGeometry(1,10,7).scale(w,h,d).translate(x,y,z),color);
  oval(0,1.105,-.16,.21,.34,.145,cloth);
  oval(0,1.51,-.115,.145,.16,.16,helmet);
  oval(0,1.53,-.047,.14,.068,.105,'#567786');
  for(const s of [-1,1]){
    limb([s*.16,1.31,-.16],[s*.26,1.07,-.03],.062,cloth);
    limb([s*.26,1.07,-.03],[s*.29,1.05,.28],.047,cloth);
    limb([s*.1,.86,-.2],[s*.2,.68,.13],.09,pants);
    limb([s*.2,.69,.13],[s*.19,.32,.025],.062,pants);
    oval(s*.19,.31,.085,.058,.05,.12,helmet);
  }
  const result=mergeGeometries(parts)!;
  for(const part of parts)part.dispose();
  return result;
}

export function prepareRoadModel(name:RoadModel,source:T.BufferGeometry,material:T.MeshStandardMaterial){
  const {turn,paint,head,tail}=models[name];
  source.rotateY(turn*Math.PI/2);
  const bike=name==='showroom-enfield';
  const geometry=bike?withRider(source):source;
  const {position,color}=geometry.attributes;
  const mask=new T.Int8BufferAttribute(new Int8Array(position.count*2),2);
  for(let i=0;i<position.count;i++){
    const rgb=(Math.round(color.getX(i)*255)<<16)|(Math.round(color.getY(i)*255)<<8)|Math.round(color.getZ(i)*255);
    const z=position.getZ(i),y=position.getY(i);
    const front=bike?z>.60&&y>.84:z>1.5&&y>.55;
    if(name==='showroom-baleno'){
      if(rgb===head)color.setXYZ(i,.55,.65,.69);
      if(rgb===tail)color.setXYZ(i,.44,.024,.017);
    }
    mask.setXY(i,Number(rgb===paint),rgb===head&&front?1:rgb===tail&&z< -1.5&&y>.58?-1:0);
  }
  geometry.setAttribute('roadFinish',mask);
  geometry.computeBoundingBox();
  const {min,max}=geometry.boundingBox!;
  geometry.translate(-(min.x+max.x)/2,-min.y,-(min.z+max.z)/2).scale(.1,.1,.1);
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      attribute vec2 roadFinish;
      varying float roadLamp;`).replace('#include <color_vertex>',`#include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        vColor.rgb = mix(color.rgb,instanceColor.rgb,roadFinish.x);
      #endif
      roadLamp = roadFinish.y;`);
    // Some Baleno glass shares the shell's paint ID. Follow the cabin
    // contours in object space so the large triangles have clean pane edges.
    if(name==='showroom-baleno')shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p = vPaintPoint;
      float side = abs(p.x);
      bool windscreen = p.z > .024 && p.z < .098 && side < .062 + .075*p.z && p.y > .106 && p.y < .138;
      bool hatch = p.z < -.153 && p.y > .112 && p.y < .133 && side < .062;
      bool window = side > .063 && p.y > .108 - .048*p.z && p.y < .137
        && p.z > -.136 && p.z < .072 - 1.48*(p.y-.108) && abs(p.z+.039)>.005;
      if(windscreen || hatch || window) diffuseColor.rgb = windscreen ? vec3(.082,.15,.19) : vec3(.038,.071,.089);
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying float roadLamp;`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      totalEmissiveRadiance += (1.0-paintDaylight) * (max(roadLamp,0.0)*vec3(1.18,1.03,.76)
        + max(-roadLamp,0.0)*vec3(.93,.028,.009));`);
  };
  material.customProgramCacheKey=()=>key+'|road-finish'+(name==='showroom-baleno'?'|glass':'');
  return geometry;
}
