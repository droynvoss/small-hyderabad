import * as T from 'three';
import { rippleSlopes } from './water-ripples';
import type { WaterReflection } from './water-reflection';
import { gradeMapColor, paintPlate } from './illustrated-material';
import { mouthMask } from './water-joins';
import type { MapPolygon } from './region';
import { lakeColors, type WaterProfile } from './district-water-palettes';

function bankTexture(lake:MapPolygon,bounds:T.Vector4,bankRange:number,size:number) {
  const [left,top,width,depth]=bounds.toArray();
  const cellX=width/size,cellZ=depth/size;
  const distances=new Float32Array(size*size).fill(bankRange*bankRange);
  for(const ring of [lake.p,...lake.holes??[]])for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
    const dx=u-x,dz=v-z,squared=dx*dx+dz*dz;
    if(squared<1e-8)continue;
    const minX=Math.max(0,Math.floor((Math.min(x,u)-bankRange-left)/cellX));
    const maxX=Math.min(size-1,Math.floor((Math.max(x,u)+bankRange-left)/cellX));
    const minZ=Math.max(0,Math.floor((Math.min(z,v)-bankRange-top)/cellZ));
    const maxZ=Math.min(size-1,Math.floor((Math.max(z,v)+bankRange-top)/cellZ));
    for(let row=minZ;row<=maxZ;row++){
      const vz=top+(row+.5)*cellZ-z;
      for(let col=minX;col<=maxX;col++){
        const vx=left+(col+.5)*cellX-x;
        const along=Math.min(1,Math.max(0,(vx*dx+vz*dz)/squared));
        const a=vx-dx*along,b=vz-dz*along,index=row*size+col;
        distances[index]=Math.min(distances[index],a*a+b*b);
      }
    }
  }
  // Isolated ponds need just distance. Add a second channel only where
  // water flows across a painted bank.
  const values=new Uint8Array(size*size);
  for(let i=0;i<values.length;i++)values[i]=Math.round(Math.sqrt(distances[i])/bankRange*255);
  const mask=mouthMask(lake,left,top,cellX,cellZ,size,values);
  const pixels=mask?new Uint8Array(size*size*2):values;
  if(mask)for(let i=0;i<values.length;i++){
    pixels[i*2]=values[i];pixels[i*2+1]=mask[i];
  }
  const texture=new T.DataTexture(pixels,size,size,mask?T.RGFormat:T.RedFormat);
  texture.magFilter=T.LinearFilter;
  texture.minFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}

// Each mesh, including streams and ponds, samples the same field in map
// coordinates. Bank distance contributes only at the shore. The pattern, wave
// phase and solar palette stay fixed as a finer mesh becomes available.
const wash=`
  vec2 p = safPoint;
  vec2 flow = mat2(.992,-.126,.126,.992) * p;
  flow += vec2(9.0*sin(flow.y*.006),4.7*sin(flow.x*.013+flow.y*.023));
  vec2 pools = texture2D(waterPigment, flow * vec2(.008,.032)).ga - .5;
  float mottling = pools.x * 2.0, pockets = pools.y * 2.0;
  // A broad cross-wash breaks the repeated streaks at city scale.
  float drift = texture2D(waterPigment, (flow + vec2(-p.y,p.x)*.73)*.0063).g - .5;
  float tide = pools.x * .173 + pools.y * .092 + drift * .126;
  float pixel = max(length(dFdx(p)),length(dFdy(p)));
  float breeze = safTime * 1.38;
  // Wind travels in world space. Three octaves cross at different angles
  // and speeds. Filter slopes before testing for the narrow sun glints.
  float medium = 1.0 - smoothstep(.38,1.65,pixel);
  float fine = 1.0 - smoothstep(.066,.41,pixel);
  vec3 waterColor = baseInk * (1.0 + tide * vec3(.66,1.18,.82));
  vec3 skyTint = mix(vec3(.49,.81,.89),vec3(1.,.52,.23),safSolar.w);
  vec2 slope = vec2(0.);
  if (medium > .0) {
    vec2 swell = texture2D(safWaves, flow*.054 + breeze*vec2(.002,-.005)).rg - .5;
    vec2 chop = texture2D(safWaves, mat2(.86,.51,-.51,.86)*flow*.23 + breeze*vec2(-.009,-.021)).rg - .5;
    float closeWeight = 1.0 - smoothstep(.016,.095,pixel);
    slope = swell*1.55*medium + mat2(.86,-.51,.51,.86)*chop*1.48*fine;
    if (closeWeight > .0) {
      vec2 grain = texture2D(safWaves, flow*.91 + breeze*vec2(.014,-.046)).rg - .5;
      slope += grain*closeWeight*.94;
    }
    vec2 eye = vec2(viewMatrix[0][2],viewMatrix[2][2]);
    float facing = dot(eye,slope);
    float sky = smoothstep(.02,.84,-facing+.14*pockets);
    float crest = dot(slope,vec2(.36,.87)+safSolar.xy*.26)-facing*.34;
    float sparkle = smoothstep(.54,.92,crest)*smoothstep(-.32,.24,pockets+.32*mottling);
    float sunset = safSolar.z*safSolar.w*smoothstep(.27,.88,abs(slope.y)+.21*mottling);
    float lit = safSolar.z;
    waterColor *= 1.0 + .22*facing + .085*slope.y;
    waterColor = mix(waterColor,skyTint,sky*(.009+.103*lit)+sparkle*(.022+.29*lit)+sunset*.21);
  }
`;

const shore=`
  vec2 inkUV = (p - safBounds.xy) / safBounds.zw;
  vec2 shoreData = texture2D(safBank, inkUV).rg;
  float bank = shoreData.r;
  float bankPixel = max(.004,fwidth(bank));
  float shallows = 1.0 - smoothstep(.045,.96,bank+mottling*.034+pockets*.064);
  // Keep wave contrast in shallow water. At a confluence fall back
  // to the same moving water as the incoming channel.
  float lip = 1.0-smoothstep(.0,.17+bankPixel,bank);
  vec3 pigmentShift = mix(shelfInk,siltInk,lip*.21) - baseInk;
  vec3 color = waterColor + pigmentShift * shallows * .56;
  float wavelet = sin(12.0*bank + slope.y*2.4 - breeze + pockets*2.0);
  float foam = smoothstep(.67,1.,wavelet) * smoothstep(-.1,.56,mottling);
  color = mix(color,rippleInk,foam*shallows*.21*fine*daylight);
  diffuseColor.rgb = mix(waterColor,color,safPaint*(1.0-shoreData.g));
`;

function waterShader(material:T.MeshBasicMaterial,time:{value:number},solar:{value:T.Vector4},bank?:Record<string,T.IUniform>,mirror?:WaterReflection){
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    gradeMapColor(shader);
    shader.uniforms.safTime=time;
    shader.uniforms.safSolar=solar;
    shader.uniforms.waterPigment={value:paintPlate()};
    shader.uniforms.safWaves={value:rippleSlopes()};
    if(mirror){
      shader.uniforms.safMirror=mirror.image;
      shader.uniforms.mirrorProjection=mirror.projection;
      shader.uniforms.mirrorStrength=mirror.strength;
      shader.uniforms.mirrorRipple=mirror.rippleScale;
      shader.vertexShader=shader.vertexShader
        .replace('#include <common>',`#include <common>
          uniform mat4 mirrorProjection;
          varying vec2 mirrorUV;`)
        .replace('#include <project_vertex>',`#include <project_vertex>
          mirrorUV=(mirrorProjection*vec4(position,1.)).xy*.5+.5;`);
    }
    if(bank)Object.assign(shader.uniforms,bank);
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec2 safPoint;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nsafPoint = position.xz;');
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>
        varying vec2 safPoint;
        uniform sampler2D waterPigment, safWaves;
        ${mirror?`varying vec2 mirrorUV;
        uniform sampler2D safMirror;
        uniform float mirrorStrength;
        uniform vec2 mirrorRipple;`:''}
        uniform float safTime;
        uniform vec4 safSolar;
        ${bank?`uniform sampler2D safBank;
        uniform vec4 safBounds;
        uniform float safPaint;
        uniform vec3 safDeepInk[3], safShelfInk[3], safSiltInk[3], safRippleInk[3];
        vec3 pigment(vec3 ink[3]){
          return mix(ink[2],mix(ink[0],ink[1],safSolar.w),safSolar.z);
        }`:''}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        ${bank?`float daylight = safSolar.z;
        vec3 baseInk = pigment(safDeepInk);
        vec3 shelfInk = pigment(safShelfInk);
        vec3 siltInk = pigment(safSiltInk);
        vec3 rippleInk = pigment(safRippleInk);`:'vec3 baseInk = diffuseColor.rgb;'}
        ${wash}
        ${bank?shore:'diffuseColor.rgb = waterColor;'}
        ${mirror?`
          // Anchor the reflected silhouette at the shore. The existing
          // bank mask shelters the first ripples without another sample.
          vec2 uvMirror=mirrorUV+slope*mirrorRipple*(1.-lip);
          vec2 rimMirror=abs(uvMirror-.5);
          float visibleMirror=1.-smoothstep(.45,.5,max(rimMirror.x,rimMirror.y));
          if(visibleMirror*mirrorStrength>0.){
            vec4 echo=texture2D(safMirror,uvMirror);
            vec3 shade=mix(vec3(.035,.056,.079),mix(vec3(.24,.31,.34),vec3(.51,.30,.19),safSolar.w),safSolar.z);
            float weight=visibleMirror*mirrorStrength*safPaint*(.62-.24*abs(slope.y));
            diffuseColor.rgb+=weight*(shade*echo.rgb-echo.a*diffuseColor.rgb);
          }`:''}`);
  };
  material.customProgramCacheKey=()=>key+(bank?'|water-bank-v3':'|water-wash-v3')+(mirror?'|mirror':'');
}

export function applyWaterWash(material:T.MeshBasicMaterial,time:{value:number}) {
  const solar={value:new T.Vector4(0,0,1,0)};
  waterShader(material,time,solar);
  return solar;
}

export function createDistrictWater(lake:MapPolygon,profile:WaterProfile,time={value:0},size=profile.resolution??96,mirror?:WaterReflection) {
  const extent=new T.Box2();
  for(const [x,z] of lake.p)extent.expandByPoint(new T.Vector2(x,z));
  const dims=extent.getSize(new T.Vector2());
  const bounds=new T.Vector4(extent.min.x,extent.min.y,Math.max(.001,dims.x),Math.max(.001,dims.y));
  const distance=bankTexture(lake,bounds,profile.bankRange,size);
  const detail={value:0},paint={value:1};
  const fallback=new T.Vector4(0,0,1,0),solar={value:fallback};
  const swatches=(role:keyof WaterProfile['colors']['day'])=>({
    value:(['day','sunset','night'] as const).map(mode=>new T.Color(profile.colors[mode][role])),
  });
  const material=new T.MeshBasicMaterial({side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,toneMapped:false});
  material.userData.waterDetail=detail;
  material.userData.waterPaint=paint;
  waterShader(material,time,solar,{
    safBank:{value:distance},safBounds:{value:bounds},safPaint:paint,
    safDeepInk:swatches('deep'),safShelfInk:swatches('shelf'),safSiltInk:swatches('silt'),safRippleInk:swatches('ripple'),
  },mirror);
  // Live solar vectors are mutated in place during transitions. Presets
  // only drive standalone models without a live solar clock.
  const setTime=(mode:keyof WaterProfile['colors'])=>fallback.set(0,0,mode==='night'?0:1,mode==='sunset'?1:0);
  return {material,mirror,setTime,setSolar:(value:T.Vector4)=>{solar.value=value;},time,detail,paint,dispose:()=>{distance.dispose();mirror?.dispose();}};
}

export function createSiteWater(lake:MapPolygon,time:{value:number}) {
  const bounds=new T.Box2().setFromPoints(lake.p.map(([x,z])=>new T.Vector2(x,z)));
  const span=bounds.getSize(new T.Vector2());
  const water=createDistrictWater(lake,{
    name:'Site pond',at:bounds.getCenter(new T.Vector2()).toArray(),
    bankRange:T.MathUtils.clamp(Math.min(span.x,span.y)*.24,.10,5.8),
    detailRange:[30,95],colors:lakeColors,
  },time,span.length()>10?64:32);
  water.detail.value=1;
  return water;
}
