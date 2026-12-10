import * as T from 'three';

export type FlagPattern='plain'|'india'|'sweden'|'pennant';
const patterns:Record<FlagPattern,number>={plain:0,india:1,sweden:2,pennant:0};
export const flagWindTime={value:0};

export function flagClothGeometry(
  [x,y,z]:[number,number,number],width:number,height:number,heading:number,pattern:FlagPattern,
) {
  const geometry=new T.PlaneGeometry(width,height,12,4);
  const positions=geometry.getAttribute('position');
  const uv=geometry.getAttribute('uv');
  const flagCoordinates=new Float32Array(positions.count*4);
  const flagDirection=new Float32Array(positions.count*3);
  const dx=Math.cos(heading),dz=Math.sin(heading);
  const phase=(x*.51+z*.67)%6.283185;
  for(let i=0;i<positions.count;i++){
    const u=uv.getX(i),v=uv.getY(i);
    const drape=pattern==='pennant'?.5+(.5-v)*(1-u):1-v;
    positions.setXYZ(i,x+width*u*dx,y-height*drape,z+width*u*dz);
    flagCoordinates.set([u,v,width,patterns[pattern]],i*4);
    flagDirection.set([dx,dz,phase],i*3);
  }
  geometry.setAttribute('flagCoordinates',new T.BufferAttribute(flagCoordinates,4));
  geometry.setAttribute('flagDirection',new T.BufferAttribute(flagDirection,3));
  geometry.computeVertexNormals();
  return geometry;
}

export function expandFlagBounds(geometry:T.BufferGeometry){
  const coordinates=geometry.getAttribute('flagCoordinates');
  let width=0;
  for(let i=0;i<coordinates.count;i++)width=Math.max(width,coordinates.getZ(i));
  if(geometry.boundingSphere)geometry.boundingSphere.radius+=width*.30;
}

function linearColor(hex:string){
  const color=new T.Color(hex);
  return 'vec3('+[color.r,color.g,color.b].map(value=>value.toFixed(6)).join(',')+')';
}

export function applyFlagWind(material:T.MeshStandardMaterial){
  material.customProgramCacheKey=()=> 'cloth-wind';
  material.onBeforeCompile=shader=>{
    shader.uniforms.flagWindTime=flagWindTime;
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float flagWindTime;
        attribute vec4 flagCoordinates;
        attribute vec3 flagDirection;
        varying vec3 flagFace;
      `)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        float fly=flagCoordinates.x;
        float phase=flagDirection.z;
        float wave=fly*11.5-flagWindTime*3.2+phase+flagCoordinates.y*.8;
        float gust=.81+.19*sin(flagWindTime*.88+phase);
        float bend=gust*(.125*sin(wave)*fly+.040*sin(wave*1.66+.7)*fly*fly);
        float slope=gust*(.125*(sin(wave)+11.5*fly*cos(wave))+.040*(2.0*fly*sin(wave*1.66+.7)+19.09*fly*fly*cos(wave*1.66+.7)));
        objectNormal=normalize(objectNormal-vec3(flagDirection.x,0.0,flagDirection.y)*slope);
      `)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec2 direction=flagDirection.xy;
        float width=flagCoordinates.z;
        vec2 offset=vec2(-direction.y,direction.x)*bend-direction*(.034*fly*fly*(1.0+cos(wave)));
        transformed.xz+=width*offset;
        transformed.y+=width*(.038*fly*sin(wave-.8)-.082*fly*fly);
        flagFace=vec3(flagCoordinates.xy,flagCoordinates.w);
      `);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>', '#include <common>\n varying vec3 flagFace;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 flagUV=flagFace.xy;
        if(flagFace.z>1.5){
          bool crossbar=abs(flagUV.x-.375)<.0625||abs(flagUV.y-.5)<.10;
          diffuseColor.rgb*=crossbar?${linearColor('#fecb00')}:${linearColor('#006aa7')};
        }else if(flagFace.z>.5){
          vec3 band=flagUV.y>2.0/3.0?${linearColor('#ff9933')}:
            flagUV.y<1.0/3.0?${linearColor('#138808')}:vec3(.96);
          vec2 center=(flagUV-.5)*vec2(1.5,1.0);
          float r=length(center);
          float edge=max(fwidth(r),.004);
          float ring=1.0-smoothstep(.006,.006+edge,abs(r-.136));
          float spindle=1.0-smoothstep(.013,.013+edge,r);
          float ray=1.0-smoothstep(.12,.21,abs(sin(12.0*atan(center.y,center.x))));
          float wheel=max(ring,max(spindle,ray*(1.0-smoothstep(.126,.132,r))));
          diffuseColor.rgb*=mix(band,${linearColor('#14296a')},wheel);
        }
      `);
  };
}
