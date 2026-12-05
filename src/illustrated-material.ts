import * as T from 'three';
import { seededRandom } from './geo.mjs';

let pigmentPlate: T.DataTexture | undefined;

function paintPlate() {
  if (pigmentPlate) return pigmentPlate;
  const size=64, grid=8;
  const random=seededRandom(414079);
  const pigment=Float32Array.from({length:grid*grid},()=>random());
  const pixels=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x*grid/size,v=y*grid/size;
    const i=Math.floor(u),j=Math.floor(v);
    const su=u-i,sv=v-j;
    const w=su*su*(3-2*su),h=sv*sv*(3-2*sv);
    const a=j*grid+i,b=j*grid+(i+1)%grid;
    const c=((j+1)%grid)*grid+i,d=((j+1)%grid)*grid+(i+1)%grid;
    const wash=T.MathUtils.lerp(T.MathUtils.lerp(pigment[a],pigment[b],w),T.MathUtils.lerp(pigment[c],pigment[d],w),h);
    const fibre=Math.sin((x+3*y)*Math.PI/8)*.22+.5;
    const offset=(y*size+x)*4;
    pixels[offset]=(random()*.63+fibre*.37)*255;
    pixels[offset+1]=wash*255;
    pixels[offset+2]=255;
    pixels[offset+3]=255;
  }
  pigmentPlate=new T.DataTexture(pixels,size,size,T.RGBAFormat);
  pigmentPlate.name='Paint grain';
  pigmentPlate.wrapS=pigmentPlate.wrapT=T.RepeatWrapping;
  pigmentPlate.minFilter=T.LinearMipmapLinearFilter;
  pigmentPlate.magFilter=T.LinearFilter;
  pigmentPlate.generateMipmaps=true;
  pigmentPlate.needsUpdate=true;
  return pigmentPlate;
}

export function applyIllustratedMaterial(material:T.MeshStandardMaterial,strength=1) {
  const compile=material.onBeforeCompile;
  const key=material.customProgramCacheKey();
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    shader.uniforms.paintPlate={value:paintPlate()};
    shader.uniforms.paintStrength={value:strength};
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec3 vPaintPoint;')
      .replace('#include <project_vertex>',`
        vec4 paintPoint = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          paintPoint = instanceMatrix * paintPoint;
        #endif
        vPaintPoint = (modelMatrix * paintPoint).xyz;
        #include <project_vertex>
      `);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>
        varying vec3 vPaintPoint;
        uniform sampler2D paintPlate;
        uniform float paintStrength;
      `)
      .replace('#include <alphamap_fragment>',`
        #include <alphamap_fragment>
        vec3 paintNormal = abs(cross(dFdx(vPaintPoint), dFdy(vPaintPoint)));
        float paintUp = paintNormal.y / max(dot(paintNormal, vec3(1.0)), .00001);
        vec2 paintWall = vec2(dot(vPaintPoint.xz, vec2(.63, .77)), vPaintPoint.y);
        vec2 paintUv = mix(paintWall, vPaintPoint.xz, step(.53, paintUp));
        vec2 pigment = texture2D(paintPlate, paintUv * .64).rg - .5;
        float fleck = pigment.x * .17 + pigment.y * .14;
        diffuseColor.rgb = max(vec3(0.0), diffuseColor.rgb * (1.0 + fleck * paintStrength));
      `);
  };
  material.customProgramCacheKey=()=>key+'|paint-grain';
}
