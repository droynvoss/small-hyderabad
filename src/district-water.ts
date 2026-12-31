import * as T from 'three';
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
  // Two scales of broken brush strokes. Fade each frequency before
  // it becomes subpixel, independent of lake size and camera azimuth.
  float medium = 1.0 - smoothstep(.38,1.65,pixel);
  float fine = 1.0 - smoothstep(.066,.41,pixel);
  vec3 waterColor = baseInk * (1.0 + tide * vec3(.66,1.18,.82));
  // Long softly broken glints pick up the sky, including at dusk.
  float reflection = smoothstep(.03,.4,tide+.14*pockets);
  vec3 skyTint = mix(vec3(.49,.81,.89),vec3(1.,.52,.23),safSolar.w);
  waterColor = mix(waterColor,skyTint,reflection*(.008+.055*safSolar.z+.051*safSolar.w));
  if (medium > .0) {
    float bend = sin(p.x*.84+p.y*.32-.31*breeze)+sin(p.x*.29-p.y*.77+.21*breeze)*1.22;
    float swell = sin(p.y*1.37+p.x*.26+bend*.23-breeze*.52);
    // Crossing wave trains tilt the reflected sky.
    float crossSea = sin(p.x*1.93 - p.y*2.36 + bend + breeze*1.27);
    float sunSlope = swell*.54 + crossSea*.29 + pockets*.29;
    waterColor *= 1.0 + medium*(.078*sunSlope + .018*mottling);
    waterColor = mix(waterColor, skyTint, medium*smoothstep(.57,1.02,sunSlope)*(.027+.068*safSolar.z));
    if (fine > .0) {
      float phase = p.y*5.6+p.x*.87+bend+.57*swell+.36*crossSea-breeze*1.34;
      float band = sin(phase);
      float streak = smoothstep(.89-min(.12,pixel*.5),.997,band);
      float broken = sin(p.x*1.83-p.y*1.19+bend*1.53+pockets-breeze*.48);
      float glaze = smoothstep(.38,.93,broken+.51*mottling)*smoothstep(-.58,.65,pockets);
      float slope = band*.61+.25*crossSea+.19*broken;
      float glint = streak*glaze + smoothstep(.75,1.05,slope)*.57;
      waterColor *= 1.0 + fine*(band*.055 + broken*.026);
      waterColor = mix(waterColor,skyTint,fine*glint*(.055+.145*safSolar.z+.23*safSolar.w));
      // Short ripples break up the longer swells at walking distance.
      // Pair a thin crest with a cool trough. Never animate the bank mask.
      float nearWeight = 1.0 - smoothstep(.013,.085,pixel);
      if (nearWeight > .0) {
        float chop = sin(17.2*p.y - 2.63*p.x + 1.3*broken + band - breeze*1.56);
        float gaps = sin(5.26*p.x + 3.16*p.y + 2.4*swell + bend + breeze*.66);
        float fleck = smoothstep(.21,.94,gaps+.53*pockets)*smoothstep(.61,.98,chop);
        waterColor *= 1.0 + nearWeight*(chop*.053 + fleck*vec3(.67,.41,.28));
      }
    }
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
  float wavelet = sin(12.0*bank + p.y*2.31 - p.x*.86 - breeze + pockets*2.0);
  float foam = smoothstep(.67,1.,wavelet) * smoothstep(-.1,.56,mottling);
  color = mix(color,rippleInk,foam*shallows*.21*fine*daylight);
  diffuseColor.rgb = mix(waterColor,color,safPaint*(1.0-shoreData.g));
`;

function waterShader(material:T.MeshBasicMaterial,time:{value:number},solar:{value:T.Vector4},bank?:Record<string,T.IUniform>){
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    gradeMapColor(shader);
    shader.uniforms.safTime=time;
    shader.uniforms.safSolar=solar;
    shader.uniforms.waterPigment={value:paintPlate()};
    if(bank)Object.assign(shader.uniforms,bank);
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec2 safPoint;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nsafPoint = position.xz;');
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>
        varying vec2 safPoint;
        uniform sampler2D waterPigment;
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
        ${bank?shore:'diffuseColor.rgb = waterColor;'}`);
  };
  material.customProgramCacheKey=()=>key+(bank?'|water-bank-v2':'|water-wash-v2');
}

export function applyWaterWash(material:T.MeshBasicMaterial,time:{value:number}) {
  const solar={value:new T.Vector4(0,0,1,0)};
  waterShader(material,time,solar);
  return solar;
}

export function createDistrictWater(lake:MapPolygon,profile:WaterProfile,time={value:0},size=profile.resolution??96) {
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
  });
  // Live solar vectors are mutated in place during transitions. Presets
  // only drive standalone models without a live solar clock.
  const setTime=(mode:keyof WaterProfile['colors'])=>fallback.set(0,0,mode==='night'?0:1,mode==='sunset'?1:0);
  return {material,setTime,setSolar:(value:T.Vector4)=>{solar.value=value;},time,detail,paint,dispose:()=>distance.dispose()};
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
