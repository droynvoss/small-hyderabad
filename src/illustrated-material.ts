import * as T from 'three';
import { seededRandom } from './geo.mjs';

const styleQuery=new URLSearchParams(typeof location==='undefined'?'':location.search);
export const architecturalEdges=styleQuery.get('edges')!=='0'&&styleQuery.get('pencil')!=='0';

let pigmentPlate: T.DataTexture | undefined;
const daylightPigment={value:1};

export function setPigmentDaylight(daylight:number) {
  daylightPigment.value=daylight;
}

// Linear RGB ratios shared with the terrain shader. Vary the value between
// plots without switching from yellow grass to blue grass at the property line.
export const grassPigment=new T.Vector3(.43,1,.42);

export function isLawn({r,g,b}:T.Color){
  // Exclude paving, warm court markings, water and deep woodland.
  return g-r>=.04&&g-b>.08&&g>.18&&b<.34;
}

export function gradeLawnTint(tint:T.Color){
  if(!isLawn(tint))return;
  const {r,g,b}=tint;
  const green=.29+(g-.31)*.31;
  const pigment=green-.11*g;
  tint.setRGB(grassPigment.x*pigment+.11*r,green,grassPigment.z*pigment+.11*b);
}

// Grade the map after Neutral tone mapping, before the sRGB conversion.
// Fade the boost near either gamut edge so saturated paint and lamps retain detail.
export function gradeMapColor(shader:Parameters<T.Material['onBeforeCompile']>[0]){
  if(shader.fragmentShader.includes('mapChroma'))return;
  shader.uniforms.mapDaylight=daylightPigment;
  shader.fragmentShader='uniform float mapDaylight;\n'+shader.fragmentShader.replace('#include <tonemapping_fragment>',`
    #include <tonemapping_fragment>
    #ifdef TONE_MAPPING
      vec3 mapRGB = gl_FragColor.rgb;
      float mapLuma = dot(mapRGB, vec3(.2126,.7152,.0722));
      float darkest = min(mapRGB.r,min(mapRGB.g,mapRGB.b));
      float brightest = max(mapRGB.r,max(mapRGB.g,mapRGB.b));
      // Ease off the boost for already vivid daytime paint. Preserve the
      // night grade as well as the hue and luminance of each material.
      float chroma = (brightest-darkest)/(.13+brightest);
      float gain = .26 - mapDaylight * (.06+.14*smoothstep(.32,.82,chroma));
      float mapChroma = min(gain, min(darkest/max(.001,mapLuma-darkest),
                                     (1.0-brightest)/max(.001,brightest-mapLuma)));
      gl_FragColor.rgb += max(0.0,mapChroma) * (mapRGB-vec3(mapLuma));
    #endif
  `);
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

// Short, overlapping gouache marks in the wash channel. Wrap the tips
// across both seams before mip generation. Grain shared with water, road
// stone and heritage masonry stays independent of these broader marks.
function scumble(pixels:Uint8Array,size:number) {
  const random=seededRandom(93871);
  for(let i=0;i<144;i++){
    const x=Math.floor(random()*size),y=Math.floor(random()*size);
    const reach=3+Math.floor(random()*7),slope=(random()-.5)*.42;
    const pigment=(random()-.5)*150;
    for(let j=-reach;j<=reach;j++){
      const taper=1-j*j/(reach*reach);
      const column=(x+j+size)%size;
      for(let k=-3;k<=3;k++){
        const weight=1-Math.abs(k-j*slope)/(1+taper);
        if(weight<=0)continue;
        const offset=4*(((y+k+size)%size)*size+column)+3;
        pixels[offset]=T.MathUtils.clamp(pixels[offset]+weight*taper*pigment,0,255);
      }
    }
  }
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
  scumble(pixels,size);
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

// Shared props and instanced accessories can appear in several site groups.
// Three.Material.clone drops shader hooks, so track actual instances only.
const painted=new WeakSet<T.Material>();
export function illustrateProps(root:T.Object3D){
  function paint(material:T.Material){
    if(painted.has(material)||material.transparent||!material.toneMapped)return;
    if(!(material instanceof T.MeshStandardMaterial||material instanceof T.MeshLambertMaterial))return;
    if(material.emissive.getHex()||material.emissiveMap||material.map)return;
    applyIllustratedMaterial(material,.67,'model');
  }
  root.traverse(object=>{
    if(!(object instanceof T.Mesh))return;
    if(Array.isArray(object.material))object.material.forEach(paint);
    else paint(object.material);
  });
}

// Glass uses the same pigment plate as the masonry, once per fragment.
// Evaluate the angle and horizon at vertices. The reflection moves with
// azimuth, while the tint and window lights stay fixed to each pane.
export function applySkyGlass(material:T.MeshStandardMaterial,grade:number){
  if(painted.has(material))return;
  painted.add(material);
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    gradeMapColor(shader);
    shader.uniforms.paintPlate={value:paintPlate()};
    shader.uniforms.paintDaylight=daylightPigment;
    shader.uniforms.glassGrade={value:grade};
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>',`#include <common>
        uniform float glassGrade;
        varying vec4 glassField;`)
      .replace('#include <project_vertex>',`
        vec3 wall=normalize(normalMatrix*normal);
        vec3 reflected=reflect(vec3(0.,0.,-1.),wall);
        float rise=position.y-glassGrade;
        float angle=1.-abs(wall.z);
        vec2 skyUV=vec2(dot(position.xz,vec2(.073,.049)),rise*.084);
        glassField=vec4(skyUV+reflected.xy*.26,clamp(rise*.16,0.,1.),angle*angle);
        #include <project_vertex>`);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>
        varying vec4 glassField;
        uniform sampler2D paintPlate;
        uniform float paintDaylight;`)
      .replace('#include <alphamap_fragment>',`
        #include <alphamap_fragment>
        vec3 pigment=texture2D(paintPlate,glassField.xy).gba-.5;
        float upper=0.;
        float sky=clamp(glassField.z*.71+glassField.w*.48+pigment.r*.35+pigment.b*.23,0.,1.);
        vec3 inside=diffuseColor.rgb;
        vec3 exterior=inside*vec3(.74,.83,.91)+vec3(.044,.116,.17)*sky;
        diffuseColor.rgb=mix(inside,exterior,paintDaylight);
      `);
  };
  material.customProgramCacheKey=()=>key+'|sky-glass';
}

export function applyIllustratedMaterial(material:T.MeshStandardMaterial|T.MeshLambertMaterial,strength=1,space:'world'|'facade'|'model'|'sculpture'|'foliage'='world') {
  if(painted.has(material))return;
  painted.add(material);
  const world=space==='world'||space==='facade';
  const local=space==='model'||space==='sculpture';
  const foliage=space==='foliage';
  const compile=material.onBeforeCompile;
  const key=material.customProgramCacheKey();
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    gradeMapColor(shader);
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
        vPaintPoint = ${local?'transformed':'(modelMatrix * paintPoint).xyz'};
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
        ${foliage?`
        // Reuse the filtered pigment plate. A sheared world projection keeps
        // the dapple fixed through camera rotation and across touching lobes.
        vec2 leafUv=(vPaintPoint.xz+vPaintPoint.y*vec2(.34,-.57))*.86;
        vec3 grain=texture2D(paintPlate,leafUv).rgb-.5;
        float fleck=dot(grain,vec3(.23,.42,.28));
        float tips=smoothstep(.08,.31,fleck);
        diffuseColor.rgb*=1.+paintStrength*(fleck+vec3(.26,.14,-.07)*tips);
        `:`
        vec3 paintNormal = abs(cross(dFdx(vPaintPoint), dFdy(vPaintPoint)));
        float paintUp = paintNormal.y / max(dot(paintNormal, vec3(1.0)), .00001);
        vec2 paintWall = vec2(dot(vPaintPoint.xz, vec2(.63, .77)), vPaintPoint.y);
        float upper = smoothstep(.38, .68, paintUp);
        vec2 paintUv = mix(paintWall, vPaintPoint.xz, upper);
        float textureScale = ${local?'4.0':'.64'};
        vec2 brushUv = paintUv * textureScale;
        vec3 pigment = texture2D(paintPlate, brushUv).rgb - .5;
        float resolved = 1.0 - smoothstep(.05, .22, length(fwidth(brushUv)));
        float dryBrush = max(0.0, pigment.z * .94 + pigment.y * .46 - .22) * resolved;
        float fleck = pigment.x * .116 + pigment.y * .16 - dryBrush * (.20 - .11 * upper);
        ${world?`
          // The larger pools survive the detail grain at district zoom.
          vec2 washUV = mat2(.88,-.48,.48,.88) * paintUv * vec2(.046,.085);
          vec2 wash = texture2D(paintPlate, washUV).ga - .5;
          float gathered = smoothstep(.02,.23,wash.x + wash.y*.27);
          fleck += wash.x * .13 + wash.y * .19 - gathered * .052;
        `:''}
        vec3 groundInk = ${local?'vec3(.973, .997, 1.045)':'vec3(.928, .966, 1.044)'};
        vec3 sunPigment = ${local?'vec3(1.021, 1.007, .985)':'vec3(1.024, 1.012, .982)'};
        vec3 tone = mix(groundInk, sunPigment, upper);
        diffuseColor.rgb = max(vec3(0.0), diffuseColor.rgb * mix(vec3(1.0), tone, .77*paintStrength)
          * (1.0 + fleck * paintStrength));
        `}
      `);
    // Use a grazing contour on curved moving objects. Their brush pattern
    // follows the mesh, and the emissive lights stay outside the wash.
    if((local||space==='foliage')&&architecturalEdges)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float incidence = abs(dot(normal, isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition)));
      float border = 1.0-smoothstep(.035,.27+min(.09,fwidth(incidence)),incidence);
      ${space==='sculpture'?`
        // Broad bronze/stone facets and brushed midtones follow the statue,
        // preserving its colour, silhouette and the direction of the light.
        vec3 body = max(vec3(0.),outgoingLight-totalEmissiveRadiance);
        float groove = dot(paintUv,vec2(8.,16.))+.23*pigment.g;
        float etch = (1.-smoothstep(.08,.23,abs(fract(groove)-.5)))
                   * (1.-smoothstep(.16,.55,fwidth(groove)));
        float roll = smoothstep(.24,.72,incidence);
        outgoingLight += body * ((.17*roll-.095)-etch*(.18-.13*roll)+.13*pigment.y);
        border = max(border,1.-smoothstep(.12,.44,incidence));
      `:space==='foliage'?`
        // Soft colour separation on clumps, without tracing every leaf.
        float canopy = smoothstep(-.12,.65,dot(normal,viewMatrix[1].xyz));
        outgoingLight *= mix(vec3(.90,.98,1.04),vec3(1.12,1.07,.99),canopy);
        border *= .65;
      `:''}
      outgoingLight -= max(vec3(0.),outgoingLight-totalEmissiveRadiance)
        *vec3(.53,.45,.33)*border*paintStrength*(.52+.48*paintDaylight);
      #include <opaque_fragment>
    `);
    if(world)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      if (paintDaylight > .01) {
        vec3 luminosity = vec3(.2126,.7152,.0722);
        float directWash = dot(reflectedLight.directDiffuse,luminosity) / max(.025,dot(diffuseColor.rgb,luminosity));
        // Two broad light bands soften at their boundaries as the sun moves.
        float penumbra = 1.0 - smoothstep(.19,.34,directWash);
        float sunlight = smoothstep(.41,.54,directWash);
        float inkCoverage = clamp(penumbra * paintDaylight * paintStrength * (1.0-upper*.63), 0.0, 1.0);
        float stroke = dryBrush * (.63 + .37*gathered);
        vec3 shaded = max(vec3(0.0),outgoingLight-totalEmissiveRadiance);
        vec3 ink = shaded * vec3(.764,.84,.98) * (1.0-stroke*.17) + vec3(.016,.021,.032);
        float highlight = sunlight*paintDaylight*paintStrength;
        outgoingLight += shaded * vec3(.12,.09,.042)*highlight;
        outgoingLight = mix(outgoingLight,ink+totalEmissiveRadiance,inkCoverage);
        // Lift grey masonry and flat concrete in linear light. Preserve
        // dark window reveals, coloured finishes and white roof highlights.
        float value = dot(diffuseColor.rgb,luminosity);
        float spread = max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b)
                     - min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b);
        float stone = smoothstep(.17,.34,value)*(1.0-smoothstep(.49,.84,value))
                    * (1.0-smoothstep(.065,.25,spread));
        ${space==='facade'?`
          // A diffuse approximation in linear light. Keep the cool sky fill
          // above the street and taper the contribution on saturated paint.
          outgoingLight += diffuseColor.rgb * vec3(.115,.078,.044)
            * (stone*pavingBounce*inkCoverage);
        `:''}
        outgoingLight += vec3(1.0,.92,.76)*stone*(.026+.008*upper)*paintDaylight*paintStrength;
      }
      #include <opaque_fragment>
    `);
  };
  material.customProgramCacheKey=()=>key+'|pigment-plate:'+space+':'+architecturalEdges;
}


export function applyHeritageSurface(material:T.MeshStandardMaterial,finish:'granite'|'lime-plaster') {
  const granite=finish==='granite';
  material.onBeforeCompile=shader=>{
    gradeMapColor(shader);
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
