import * as T from 'three';
import { paintPlate } from './illustrated-material';
import { pencilBankColor, pencilLinesEnabled } from './pencil-lines';
import type { MapPolygon } from './region';
import type { WaterProfile } from './district-water-palettes';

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
  const values=new Uint8Array(size*size*4);
  for(let row=0;row<size;row++)for(let col=0;col<size;col++){
    const x=left+(col+.5)*cellX,z=top+(row+.5)*cellZ;
    const i=row*size+col;
    values[i*4]=Math.round(Math.sqrt(distances[i])/bankRange*255);
    values[i*4+1]=Math.round(127.5*(1+Math.sin(x*1.69+z*.66)*Math.sin(z*1.21-x*.27)));
    values[i*4+2]=Math.round(127.5*(1+Math.sin(x*.64-z*.48+Math.sin(z*.57)*1.88)));
    values[i*4+3]=255;
  }
  const texture=new T.DataTexture(values,size,size,T.RGBAFormat);
  texture.magFilter=T.LinearFilter;
  texture.minFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}

export function applyWaterWash(material:T.MeshBasicMaterial|T.MeshStandardMaterial) {
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    shader.uniforms.waterPigment={value:paintPlate()};
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec2 waterWashPoint;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nwaterWashPoint = position.xz;');
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>
        varying vec2 waterWashPoint;
        uniform sampler2D waterPigment;`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 flow = mat2(.992,-.126,.126,.992) * waterWashPoint;
        flow += vec2(9.0*sin(flow.y*.006),4.7*sin(flow.x*.013+flow.y*.023));
        vec2 pools = texture2D(waterPigment, flow * vec2(.008,.032)).ga - .5;
        float tide = pools.x * .28 + pools.y * .135;
        diffuseColor.rgb *= vec3(1.0+tide*.85, 1.0+tide, 1.0+tide*1.21);`);
  };
  material.customProgramCacheKey=()=>key+'|water-wash';
}

export function createDistrictWater(lake:MapPolygon,profile:WaterProfile,time={value:0},size=profile.resolution??96) {
  const extent=new T.Box2();
  for(const [x,z] of lake.p)extent.expandByPoint(new T.Vector2(x,z));
  const dims=extent.getSize(new T.Vector2());
  const bounds=new T.Vector4(extent.min.x,extent.min.y,dims.x,dims.y);
  const distance=bankTexture(lake,bounds,profile.bankRange,size);
  const detail={value:0},paint={value:1};
  const deep={value:new T.Color()},shelf={value:new T.Color()},silt={value:new T.Color()},ripple={value:new T.Color()};
  const solar={value:new T.Vector4(0,0,1,-1)};
  const swatches=(role:keyof WaterProfile['colors']['day'])=>({
    value:(['day','sunset','night'] as const).map(mode=>new T.Color(profile.colors[mode][role])),
  });
  const material=new T.MeshBasicMaterial({polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,toneMapped:false});
  material.userData.waterDetail=detail;
  material.userData.waterPaint=paint;
  const bay={value:profile.name==='Hussain Sagar'?1:0};
  const setTime=(mode:keyof WaterProfile['colors'])=>{
    const colors=profile.colors[mode];
    deep.value.set(colors.deep);
    shelf.value.set(colors.shelf);
    silt.value.set(colors.silt);
    ripple.value.set(colors.ripple);
  };
  setTime('day');
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      safBank:{value:distance},safBounds:{value:bounds},safTime:time,safDetail:detail,safPaint:paint,
      safDeep:deep,safShelf:shelf,safSilt:silt,safRipple:ripple,safBay:bay,
      safSolar:solar,safDeepInk:swatches('deep'),safShelfInk:swatches('shelf'),
      safSiltInk:swatches('silt'),safRippleInk:swatches('ripple'),
    });
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec2 safPoint;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nsafPoint = position.xz;');
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>
        varying vec2 safPoint;
        uniform sampler2D safBank;
        uniform vec4 safBounds;
        uniform float safTime, safDetail, safBay, safPaint;
        uniform vec3 safDeep, safShelf, safSilt, safRipple;
        uniform vec4 safSolar;
        uniform vec3 safDeepInk[3], safShelfInk[3], safSiltInk[3], safRippleInk[3];`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 p = safPoint;
        vec2 inkUV = (p - safBounds.xy) / safBounds.zw;
        vec3 field = texture2D(safBank, inkUV).rgb;
        float bank = field.r;
        float mottling = field.g * 2.0 - 1.0;
        float pockets = field.b * 2.0 - 1.0;
        float shallows = 1.0 - smoothstep(.09, .77, bank + mottling * .073 + pockets * .094);
        float sediment = (1.0 - smoothstep(.016, .16, bank + mottling * .05 + pockets * .052)) * .25;
        vec3 deepInk = safDeep, shelfInk = safShelf, siltInk = safSilt, rippleInk = safRipple;
        float daylight = clamp(safSolar.z, 0.0, 1.0);
        float warmth = clamp(safSolar.w, 0.0, 1.0);
        if (safSolar.w >= 0.0) {
          deepInk = mix(safDeepInk[2], mix(safDeepInk[0], safDeepInk[1], warmth), daylight);
          shelfInk = mix(safShelfInk[2], mix(safShelfInk[0], safShelfInk[1], warmth), daylight);
          siltInk = mix(safSiltInk[2], mix(safSiltInk[0], safSiltInk[1], warmth), daylight);
          rippleInk = mix(safRippleInk[2], mix(safRippleInk[0], safRippleInk[1], warmth), daylight);
        }
        vec3 color = mix(mix(deepInk, shelfInk, shallows * .79), siltInk, sediment);
        color *= 1.0 + .082 * mottling + .061 * pockets;
        // Edge marks are painted inside the mapped bank instead of extending onto land.
        float bankPixel = max(.004,fwidth(bank));
        float lip = 1.0 - smoothstep(.022, .068 + bankPixel*.6, bank);
        float seam = 1.0 - smoothstep(.022, .056 + bankPixel*.64, abs(bank-.24-.045*pockets));
        color *= 1.0 - lip*.21*(1.0 - smoothstep(.057,.22,bankPixel));
        color = mix(color, shelfInk, seam*.28*smoothstep(-.74,.28,mottling));
        ${pencilLinesEnabled?pencilBankColor:''}
        vec2 lakeOffset = (inkUV - .5) * safBounds.zw / max(safBounds.z, safBounds.w);
        float sunward = smoothstep(-.26, .42, dot(lakeOffset, safSolar.xy));
        float reflection = sunward * warmth * daylight;
        vec3 reflectedInk = mix(vec3(.78,.39,.16), vec3(.70,.44,.39),
          smoothstep(-.18,.18,safSolar.x));
        color = mix(color, reflectedInk, reflection * (.055 + .065 * smoothstep(.07,.7,bank)));
        if (safBay > 0.5) {
          vec2 inlet = (p - vec2(46.0, -327.0)) / vec2(28.0, 48.0);
          float cover = 1.0 - smoothstep(.19, 1.0, dot(inlet, inlet) + .09 * pockets);
          color *= 1.0 - cover * .24;
        }
        if (safDetail > .008) {
          float wind = safTime * .39;
          float crossFlow = sin(p.x * 1.05 + p.y * .24) * .98 + sin(p.x * .38 - p.y * .74) * 1.1;
          float phase = p.y * 4.9 + p.x * .87 + crossFlow
            + sin(p.y * 1.37 + p.x * .26 + wind * .52) * .33 - wind;
          float band = sin(phase);
          float width = min(.4, fwidth(phase));
          float streak = smoothstep(.915 - width * .33, .998, band);
          float cross = sin(p.x * 1.91 - p.y * .29 + pockets * 1.83 - wind * .48);
          float fragments = smoothstep(.25, .95, cross + .42 * mottling) * smoothstep(-.65, .55, pockets);
          float clear = smoothstep(.085, .72, bank);
          rippleInk = mix(rippleInk, reflectedInk, reflection * .44);
          color = mix(color, rippleInk, streak * fragments * clear * .225 * safDetail);
          color *= 1.0 + band * clear * .027 * safDetail;
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, color, safPaint);`);
  };
  material.customProgramCacheKey=()=> 'district-painted-water-solar';
  return {material,setTime,setSolar:(value:T.Vector4)=>{solar.value=value;},time,detail,paint,dispose:()=>distance.dispose()};
}

export function createSiteWater(lake:MapPolygon,color:string,time:{value:number}) {
  const bounds=new T.Box2().setFromPoints(lake.p.map(([x,z])=>new T.Vector2(x,z)));
  const span=bounds.getSize(new T.Vector2());
  const deep=new T.Color(color);
  const shelf=deep.clone().lerp(new T.Color('#9ba284'),.46);
  const silt=shelf.clone().lerp(new T.Color('#b7a987'),.67);
  const ripple=deep.clone().lerp(new T.Color('#d5e5dc'),.68);
  const tones=(brightness:number)=>{
    const tint=(source:T.Color)=>'#'+source.clone().multiplyScalar(brightness).getHexString();
    return {deep:tint(deep),shelf:tint(shelf),silt:tint(silt),ripple:tint(ripple)};
  };
  const water=createDistrictWater(lake,{
    name:'Site pond',at:bounds.getCenter(new T.Vector2()).toArray(),
    bankRange:T.MathUtils.clamp(Math.min(span.x,span.y)*.24,.10,5.8),
    detailRange:[30,95],colors:{day:tones(1),sunset:tones(.81),night:tones(.27)},
  },time,span.length()>10?64:32);
  water.detail.value=1;
  return water;
}
