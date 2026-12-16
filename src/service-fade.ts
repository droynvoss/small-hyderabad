import * as T from 'three';

// Dither the last seconds into the existing opaque batches. A byte per
// instance avoids transparent sorting, extra draws and per-vehicle materials.
const prepared=new WeakSet<T.Material>();
export function enableServiceFade(mesh:T.InstancedMesh){
  const fade=new T.InstancedBufferAttribute(new Uint8Array(mesh.instanceMatrix.count).fill(255),1,true);
  mesh.geometry.setAttribute('serviceCoverage',fade.setUsage(T.DynamicDrawUsage));
  const material=mesh.material as T.Material;
  if(prepared.has(material))return;
  prepared.add(material);
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-service-fade';
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    shader.vertexShader='attribute float serviceCoverage; varying float visibility;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvisibility=serviceCoverage;');
    shader.fragmentShader='varying float visibility;\n'+shader.fragmentShader
      .replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
        if(visibility<1.0 && visibility<=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))) discard;`);
  };
}

export function serviceMatrix(mesh:T.InstancedMesh,i:number,matrix:T.Matrix4,coverage:number){
  mesh.setMatrixAt(i,matrix);
  const attr=mesh.geometry.attributes.serviceCoverage as T.InstancedBufferAttribute;
  const value=Math.round(255*coverage);
  if(attr.array[i]!==value){
    attr.array[i]=value;
    attr.needsUpdate=true;
  }
}
