import type { MeshStandardMaterial, MeshLambertMaterial } from 'three';
import { gradeMapColor, paintPlate } from './illustrated-material';

// drawRoads emits indexed pairs in left/right order, including clipped ends.
// Interpolating the side across the strip keeps wear on bends without UV buffers.
// Use the shared mipmapped plate in world space so cuts never restart the grain.
export function applyRoadFinish(material:MeshStandardMaterial|MeshLambertMaterial,carriageway:boolean,divided:boolean) {
  material.onBeforeCompile=shader=>{
    gradeMapColor(shader);
    shader.uniforms.roadPlate={value:paintPlate()};
    shader.uniforms.roadAsphalt={value:Number(carriageway)};
    shader.uniforms.roadTracks={value:divided?2:1};
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`
      #include <common>
      varying vec4 vPaving;
    `).replace('#include <project_vertex>',`
      vPaving=vec4((modelMatrix*vec4(transformed,1.)).xz,
        float(gl_VertexID & 1)*2.-1.,smoothstep(.016,.05,projectionMatrix[1][1]));
      #include <project_vertex>
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`
      #include <common>
      varying vec4 vPaving;
      uniform sampler2D roadPlate;
      uniform float roadAsphalt,roadTracks;
    `).replace('#include <alphamap_fragment>',`
      #include <alphamap_fragment>
      vec3 stone=texture2D(roadPlate,vPaving.xy*.64).rgb-.5;
      float wash=texture2D(roadPlate,mat2(.88,-.48,.48,.88)*vPaving.xy*vec2(.046,.085)).g-.5;
      float grit=dot(stone,vec3(.09,.10,.06))+.14*wash;
      float pixel=fwidth(vPaving.z);
      float closeUp=vPaving.w*(1.-smoothstep(.09,.32,pixel));
      float edge=abs(vPaving.z);
      float gutter=smoothstep(.82,.99,edge);
      float seam=abs(fract(.5*(vPaving.z+1.)*roadTracks)-.5);
      float worn=1.-smoothstep(.025,.14,abs(seam-.165));
      float repair=smoothstep(.22,.32,wash+stone.y*.21);
      float grain=grit*(1.+closeUp*.62);
      float finish=roadAsphalt*(.063*worn-.096*repair-.19*gutter)
        +(1.-roadAsphalt)*(.10-.22*gutter+.12*stone.z);
      diffuseColor.rgb*=vec3(1.01,1.005,.993)*(1.+grain+closeUp*finish);
    `);
  };
  material.customProgramCacheKey=()=>'road-finish';
}
