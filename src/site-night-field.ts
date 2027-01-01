import * as T from 'three';
import type { SiteLightAnchor } from './site-model-kit';

const pixels=1024,metresPerTexel=.72,windowSize=pixels*metresPerTexel,windowStep=metresPerTexel*128;
const heightOffset=64,heightScale=128;

// Leave a margin inside the light atlas before shifting it by a whole texel
// block. Small reversals at a grid line must not repaint and upload 4 MiB.
function windowOrigin(at:number,previous:number){
  if(Math.abs(at-(previous+windowSize*.5))<windowStep*.72)return previous;
  return (Math.floor(at/windowStep)+.5)*windowStep-windowSize*.5;
}
type Sources=readonly SiteLightAnchor[];

export class SiteNightField {
  private bytes?:Uint8Array;
  private readonly texture=new T.DataTexture(new Uint8Array(4),1,1,T.RGBAFormat);
  private readonly origin={value:new T.Vector2()};
  private readonly strength={value:0};
  private readonly materials=new Map<T.Material,()=>void>();
  private previous=new Map<Sources,number>();
  private current=new Map<Sources,number>();
  private windowX=Infinity;
  private windowZ=Infinity;

  constructor(){
    this.texture.name='Site night lighting';
    this.texture.minFilter=this.texture.magFilter=T.LinearFilter;
    this.texture.needsUpdate=true;
  }

  attach(root:T.Object3D){
    root.traverse(object=>{
      if(!(object instanceof T.Mesh))return;
      if(Array.isArray(object.material)){
        for(const material of object.material)this.attachMaterial(material);
      }else this.attachMaterial(object.material);
    });
  }

  private attachMaterial(material:T.Material){
    if(material.userData.siteWash===false||this.materials.has(material)||
      !(material instanceof T.MeshStandardMaterial||material instanceof T.MeshLambertMaterial||material instanceof T.MeshPhongMaterial))return;
    const hook=material.onBeforeCompile,key=material.customProgramCacheKey,program=material.customProgramCacheKey();
    const release=()=>{
      material.removeEventListener('dispose',release);
      material.onBeforeCompile=hook;
      material.customProgramCacheKey=key;
      this.materials.delete(material);
    };
    material.onBeforeCompile=(shader,renderer)=>{
      hook.call(material,shader,renderer);
      shader.uniforms.siteWash={value:material.userData.siteWash??[1,.68,.37]};
      shader.uniforms.siteNightTexture={value:this.texture};
      shader.uniforms.siteNightOrigin=this.origin;
      shader.uniforms.siteNightStrength=this.strength;
      shader.vertexShader=shader.vertexShader
        .replace('#include <common>','#include <common>\n varying vec3 siteNightPosition;\n uniform float siteNightStrength;')
        .replace('#include <project_vertex>',`#include <project_vertex>
          siteNightPosition = vec3(0.0);
          if (siteNightStrength > 0.0) {
            vec4 lampPoint = vec4(transformed, 1.0);
            #ifdef USE_BATCHING
              lampPoint = batchingMatrix * lampPoint;
            #endif
            #ifdef USE_INSTANCING
              lampPoint = instanceMatrix * lampPoint;
            #endif
            siteNightPosition = (modelMatrix * lampPoint).xyz;
          }
        `);
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <common>',`#include <common>
          varying vec3 siteNightPosition;
          uniform vec3 siteWash;
          uniform sampler2D siteNightTexture;
          uniform vec2 siteNightOrigin;
          uniform float siteNightStrength;
        `)
        .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          if (siteNightStrength > 0.0) {
            vec2 lightUV = (siteNightPosition.xz - siteNightOrigin) / ${windowSize.toFixed(5)};
            if (all(greaterThan(lightUV, vec2(0.0))) && all(lessThan(lightUV, vec2(1.0)))) {
              vec4 field = texture2D(siteNightTexture, lightUV);
              float height = (field.g * 256.0 + field.b) * ${heightScale.toFixed(1)}
                / (257.0 * max(field.r, 1.0 / 255.0)) - ${heightOffset.toFixed(1)};
              float rise = siteNightPosition.y - height;
              float falloff = 1.0 - smoothstep(0.8, 1.35 + field.a * 15.0, abs(rise));
              // Upward-facing surfaces receive much less spill from fixtures below them.
              float top = max(0.0, dot(normal, viewMatrix[1].xyz));
              falloff *= 1.0 - 0.88 * top * smoothstep(0.14, 0.70, rise);
              totalEmissiveRadiance += siteWash * (diffuseColor.rgb * 0.80 + 0.024)
                * (falloff * field.r * siteNightStrength);
            }
          }
        `);
    };
    material.customProgramCacheKey=()=>program+'|site-night-field';
    material.needsUpdate=true;
    material.addEventListener('dispose',release);
    this.materials.set(material,release);
  }

  begin(x:number,z:number,enabled:boolean){
    this.strength.value=enabled?1:0;
    if(!enabled)return false;
    this.windowX=windowOrigin(x,this.windowX);
    this.windowZ=windowOrigin(z,this.windowZ);
    this.current.clear();
    return true;
  }

  include(anchors:Sources|undefined,coverage=1){
    const level=Math.round(T.MathUtils.clamp(coverage,0,1)*12);
    if(anchors?.length&&level>0)this.current.set(anchors,anchors.length*16+level);
  }

  finish(){
    const origin=this.origin.value;
    const moved=this.windowX!==origin.x||this.windowZ!==origin.y;
    if(!moved&&this.current.size===this.previous.size){
      let matches=true;
      for(const [anchors,key] of this.current){
        if(this.previous.get(anchors)!==key){matches=false;break;}
      }
      if(matches)return false;
    }
    origin.set(this.windowX,this.windowZ);
    if(!this.bytes){
      this.bytes=new Uint8Array(pixels*pixels*4);
      // A daytime frame may already have allocated immutable 1x1 storage.
      // Release that allocation before the first full-size night upload.
      this.texture.dispose();
      this.texture.image={data:this.bytes,width:pixels,height:pixels};
    }else this.bytes.fill(0);
    for(const [anchors,key] of this.current){
      const opacity=(key%16)/12;
      for(const anchor of anchors)this.paint(this.bytes,anchor,opacity);
    }
    [this.previous,this.current]=[this.current,this.previous];
    this.texture.needsUpdate=true;
    return true;
  }

  private paint(bytes:Uint8Array,{position:[x,y,z],range,power}:SiteLightAnchor,opacity:number){
    const origin=this.origin.value;
    const cx=(x-origin.x)/metresPerTexel-.5,cz=(z-origin.y)/metresPerTexel-.5;
    const radius=Math.max(1.25,range)/metresPerTexel;
    const minX=Math.max(0,Math.ceil(cx-radius)),maxX=Math.min(pixels-1,Math.floor(cx+radius));
    const minZ=Math.max(0,Math.ceil(cz-radius)),maxZ=Math.min(pixels-1,Math.floor(cz+radius));
    if(minX>maxX||minZ>maxZ)return;
    const peak=Math.min(1,2.5*power/Math.max(2,range*range))*opacity*255;
    // Premultiply the packed height so bilinear filtering at the edge of a
    // pool of light doesn't pull it down towards the empty texel's -64.
    const heightScalePerByte=T.MathUtils.clamp((y+heightOffset)/heightScale,0,1)*257;
    const spread=Math.round(Math.min(range/15,1)*255);
    const radiusSquared=radius*radius;
    for(let row=minZ;row<=maxZ;row++){
      const rowDistance=(row-cz)**2;
      for(let col=minX;col<=maxX;col++){
        const t=Math.max(0,1-((col-cx)**2+rowDistance)/radiusSquared);
        const value=Math.round(peak*t*t);
        const i=(row*pixels+col)*4;
        if(value<=bytes[i])continue;
        const height=Math.round(heightScalePerByte*value);
        bytes[i]=value;
        bytes[i+1]=height>>8;
        bytes[i+2]=height&255;
        bytes[i+3]=spread;
      }
    }
  }

  sample(x:number,z:number){
    const {x:a,y:b}=this.origin.value;
    const col=Math.floor((x-a)/metresPerTexel),row=Math.floor((z-b)/metresPerTexel);
    if(!this.bytes||col<0||col>=pixels||row<0||row>=pixels)return 0;
    return this.bytes[(row*pixels+col)*4]/255*this.strength.value;
  }

  dispose(){
    for(const release of this.materials.values())release();
    this.texture.dispose();
  }
}

