import * as T from 'three';
import { seededRandom } from './geo.mjs';

let pigmentPlate: T.DataTexture | undefined;
const daylightPigment={value:1};

export function setPigmentDaylight(daylight:number) {
  daylightPigment.value=daylight;
}

function pigmentField(columns:number,rows:number,random:()=>number) {
  const values=Float32Array.from({length:columns*rows},()=>random());
  return (x:number,y:number)=>{
    const u=x*columns,v=y*rows;
    const i=Math.floor(u),j=Math.floor(v);
    const s=u-i,t=v-j;
    const easeX=s*s*(3-2*s),easeY=t*t*(3-2*t);
    const nextX=(i+1)%columns,nextY=(j+1)%rows;
    const top=T.MathUtils.lerp(values[j*columns+i],values[j*columns+nextX],easeX);
    const bottom=T.MathUtils.lerp(values[nextY*columns+i],values[nextY*columns+nextX],easeX);
    return T.MathUtils.lerp(top,bottom,easeY);
  };
}

export function paintPlate() {
  if (pigmentPlate) return pigmentPlate;
  const size=64;
  const random=seededRandom(414079),grain=seededRandom(719241);
  const washAt=pigmentField(8,8,random);
  // Wrap both fields so the relief retains fine grain without seams or regular stripes.
  const fibreAt=pigmentField(22,13,grain),mineralAt=pigmentField(15,17,grain);
  const pixels=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size;
    const wash=washAt(u,v),fibre=fibreAt(u,v),mineral=mineralAt(u,v);
    const offset=(y*size+x)*4;
    pixels[offset]=255*(random()*.63+fibre*.37);
    pixels[offset+1]=255*wash;
    pixels[offset+2]=255*T.MathUtils.clamp(.5+(mineral-.5)*1.25,0,1);
    pixels[offset+3]=255*(.65*wash+.35*fibre);
  }
  pigmentPlate=new T.DataTexture(pixels,size,size,T.RGBAFormat);
  pigmentPlate.name='Paint grain';
  pigmentPlate.wrapS=pigmentPlate.wrapT=T.RepeatWrapping;
  pigmentPlate.colorSpace=T.NoColorSpace;
  pigmentPlate.anisotropy=4;
  pigmentPlate.minFilter=T.LinearMipmapLinearFilter;
  pigmentPlate.magFilter=T.LinearFilter;
  pigmentPlate.generateMipmaps=true;
  pigmentPlate.needsUpdate=true;
  return pigmentPlate;
}

export function applyIllustratedMaterial(material:T.MeshStandardMaterial|T.MeshLambertMaterial,strength=1,space:'world'|'model'='world') {
  const compile=material.onBeforeCompile;
  const key=material.customProgramCacheKey();
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    shader.uniforms.paintPlate={value:paintPlate()};
    shader.uniforms.paintStrength={value:strength};
    shader.uniforms.paintDaylight=daylightPigment;
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec3 vPaintPoint;')
      .replace('#include <project_vertex>',`
        vec4 paintPoint = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          paintPoint = instanceMatrix * paintPoint;
        #endif
        vPaintPoint = ${space==='model'?'transformed':'(modelMatrix * paintPoint).xyz'};
        #include <project_vertex>
      `);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>
        varying vec3 vPaintPoint;
        uniform sampler2D paintPlate;
        uniform float paintStrength, paintDaylight;
      `)
      .replace('#include <alphamap_fragment>',`
        #include <alphamap_fragment>
        vec3 paintNormal = abs(cross(dFdx(vPaintPoint), dFdy(vPaintPoint)));
        float paintUp = paintNormal.y / max(dot(paintNormal, vec3(1.0)), .00001);
        vec2 paintWall = vec2(dot(vPaintPoint.xz, vec2(.63, .77)), vPaintPoint.y);
        float upper = smoothstep(.38, .68, paintUp);
        vec2 paintUv = mix(paintWall, vPaintPoint.xz, upper);
        float textureScale = ${space==='model'?'4.0':'.64'};
        vec2 brushUv = paintUv * textureScale;
        vec3 pigment = texture2D(paintPlate, brushUv).rgb - .5;
        float resolved = 1.0 - smoothstep(.05, .22, length(fwidth(brushUv)));
        float dryBrush = max(0.0, pigment.z * .94 + pigment.y * .46 - .22) * resolved;
        float fleck = pigment.x * .14 + pigment.y * .19 - dryBrush * (.20 - .11 * upper);
        ${space==='world'?`
          // The larger pools survive the detail grain at district zoom.
          vec2 washUV = mat2(.88,-.48,.48,.88) * paintUv * vec2(.046,.085);
          vec2 wash = texture2D(paintPlate, washUV).ga - .5;
          float gathered = smoothstep(.02,.23,wash.x + wash.y*.27);
          fleck += wash.x * .24 + (wash.y * .13 - gathered * .052);
        `:''}
        vec3 groundInk = ${space==='model'?'vec3(.973, .997, 1.045)':'vec3(.928, .966, 1.044)'};
        vec3 sunPigment = ${space==='model'?'vec3(1.021, 1.007, .985)':'vec3(1.024, 1.012, .982)'};
        vec3 tone = mix(groundInk, sunPigment, upper);
        diffuseColor.rgb = max(vec3(0.0), diffuseColor.rgb * mix(vec3(1.0), tone, .77*paintStrength)
          * (1.0 + fleck * paintStrength));
      `);
    if(space==='world')shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      if (paintDaylight > .01) {
        vec3 luminosity = vec3(.2126,.7152,.0722);
        float directWash = dot(reflectedLight.directDiffuse,luminosity) / max(.025,dot(diffuseColor.rgb,luminosity));
        float penumbra = 1.0 - smoothstep(.15,.46,directWash);
        float inkCoverage = clamp(penumbra * paintDaylight * paintStrength * (1.0-upper*.63), 0.0, 1.0);
        float strokePhase = dot(paintUv,vec2(.72,1.94)) + wash.x*.43;
        float strokePixel = fwidth(strokePhase);
        float stroke = 1.0 - smoothstep(.032, .11 + strokePixel*.52, abs(fract(strokePhase+.5)-.5));
        stroke *= (1.0 - smoothstep(.19,.44,strokePixel)) * smoothstep(-.01,.15,wash.y);
        vec3 shaded = max(vec3(0.0),outgoingLight-totalEmissiveRadiance);
        vec3 ink = shaded * vec3(.58,.78,.84) * (1.0-stroke*.43);
        outgoingLight = mix(outgoingLight,ink+totalEmissiveRadiance,inkCoverage);
      }
      #include <opaque_fragment>
    `);
  };
  material.customProgramCacheKey=()=>key+'|pigment-plate:'+space;
}


export function applyHeritageSurface(material:T.MeshStandardMaterial,finish:'granite'|'lime-plaster') {
  const granite=finish==='granite';
  material.onBeforeCompile=shader=>{
    shader.uniforms.heritageGrain={value:paintPlate()};
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      varying vec3 heritagePoint;`).replace('#include <project_vertex>',`
      heritagePoint=(modelMatrix*vec4(transformed,1.0)).xyz;
      #include <project_vertex>`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 heritagePoint;
      uniform sampler2D heritageGrain;`).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      vec3 edges=abs(cross(dFdx(heritagePoint),dFdy(heritagePoint)));
      vec3 weight=edges/max(dot(edges,vec3(1.0)),0.00001);
      weight *= weight;
      weight /= max(dot(weight,vec3(1.0)),0.00001);
      vec3 p=heritagePoint*${granite?'0.58':'0.36'};
      vec3 grains=texture2D(heritageGrain,p.yz).rgb*weight.x
        + texture2D(heritageGrain,p.xz).rgb*weight.y
        + texture2D(heritageGrain,p.xy).rgb*weight.z;
      float pores=1.0-smoothstep(0.28,0.54,grains.r);
      float variation=(grains.g-0.5)*${granite?'0.32':'0.14'} + (grains.r-0.5)*${granite?'0.16':'0.045'};
      float joints=smoothstep(0.48,0.70,grains.b)*pores;
      diffuseColor.rgb *= 1.0 + variation - joints*${granite?'0.16':'0.048'};
      roughnessFactor=clamp(roughnessFactor+(grains.g-0.5)*0.13,0.60,1.0);
    `);
  };
  material.customProgramCacheKey=()=>`heritage-surface:${finish}`;
}
