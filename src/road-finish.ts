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
      diffuseColor.rgb*=mix(vec3(1.01,1.005,.993),vec3(1.15,1.075,1.),roadAsphalt)*(1.+grain+closeUp*finish);
    `);
  };
  material.customProgramCacheKey=()=>'road-finish';
}

// Distance along each kerb follows the actual trimmed strip. The second
// coordinate runs from the road centre to the outside of the footway.
export function applyFootway(material:MeshStandardMaterial|MeshLambertMaterial) {
  material.customProgramCacheKey=()=>'inked-footway';
  material.onBeforeCompile=shader=>{
    gradeMapColor(shader);
    shader.uniforms.roadPlate={value:paintPlate()};
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`
      #include <common>
      attribute vec4 kerb;
      varying vec4 paving;
      varying vec2 streetXZ;
    `).replace('#include <project_vertex>',`
      float zoom=smoothstep(.022,.085,projectionMatrix[1][1]);
      vec2 outset=kerb.xy*zoom;
      transformed.xz+=outset;
      float breadth=length(outset);
      transformed.y-=min(.036,breadth*.24);
      float radius=kerb.z+breadth;
      paving=vec4(kerb.w,(float(gl_VertexID & 1)*2.-1.)*radius,radius,zoom);
      streetXZ=transformed.xz;
      #include <project_vertex>
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`
      #include <common>
      varying vec4 paving;
      varying vec2 streetXZ;
      uniform sampler2D roadPlate;
    `).replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 tooth=texture2D(roadPlate,streetXZ*.88).rgb-.5;
      float along=paving.x+.009*tooth.x+.014*tooth.y;
      float depth=paving.z-abs(paving.y)+.006*tooth.y;
      float px=max(.001,fwidth(depth));
      float stride=max(.001,fwidth(along));
      // Two courses of Shahabad stone, with a broken pen line and a
      // warm catchlight along the lip. Filter joints at district scale.
      float seam=abs(fract(along*4.+.5*step(.128,depth))-.5)*.25;
      float joint=(1.-smoothstep(.002,.006+stride*.64,seam))*
        (1.-smoothstep(.018,.073,stride));
      float ink=1.-smoothstep(.003,.009+px*.54,abs(depth-.127));
      float edge=1.-smoothstep(.006,.013+px*.65,depth);
      float rim=1.-smoothstep(.006,.015+px*.4,abs(depth-.025));
      float nick=1.-smoothstep(.003,.008+stride*.46,abs(fract(along*7.)-.5)/7.);
      float course=1.-smoothstep(.038,.047+px,depth);
      float pressure=clamp(.92+.65*tooth.z+.48*tooth.y,.45,1.2);
      vec3 paper=mix(vec3(.63,.548,.432),vec3(.72,.627,.501),step(.128,depth));
      float slab=texture2D(roadPlate,(vec2(floor(along*4.),floor(depth*7.8))+.5)/64.).r-.5;
      paper*=1.+slab*.17+.21*tooth.y+.15*tooth.x+.06*tooth.z;
      paper=mix(paper,vec3(.42,.37,.32),course);
      paper+=.19*rim;
      float nib=max(edge*.77,max(ink*.46,mix(.52*joint,.62*nick,course)));
      paper=mix(paper,vec3(.071,.086,.114),clamp(nib*pressure,0.,1.));
      diffuseColor.rgb=mix(diffuseColor.rgb,paper,paving.w);
    `);
  };
}
