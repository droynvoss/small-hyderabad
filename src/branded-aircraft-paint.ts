import { Color, Vector4, type MeshLambertMaterial } from 'three';

export type ReferenceLivery='IndiGo'|'Air India'|'Air India Express'|'Emirates'|'Akasa Air';
export type AirframePaintDimensions={center:number;radius:number;half:number;span:number;highWing:boolean;engines:string};

const colors:Record<ReferenceLivery,[string,string,string,string]>={
  IndiGo:['#172674','#72b7e6','#172674','#f3f4f1'],
  'Air India':['#c21f39','#c79e57','#ba1d39','#f4f3ef'],
  'Air India Express':['#de6127','#69bde2','#f2f3f0','#f3f3ef'],
  Emirates:['#16764b','#24292a','#f3f3ee','#f4f4f1'],
  'Akasa Air':['#eb6828','#512491','#eb6828','#f5f4ee'],
};

/** Use hard-wearing miniature paint zones while retaining separately modeled glazing. */
export function applyReferenceLivery(material:MeshLambertMaterial,airline:ReferenceLivery,
  {center,radius,half,span,highWing,engines}:AirframePaintDimensions,finHeight:number) {
  const [tail,accent,engine,white]=colors[airline].map(color=>new Color(color));
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>`${key}|airline-paint`;
  material.onBeforeCompile=(shader,renderer)=>{
    compile.call(material,shader,renderer);
    Object.assign(shader.uniforms,{
      flightBody:{value:new Vector4(center,radius,half,span)},flightFinHeight:{value:finHeight},
      flightHighWing:{value:highWing},flightEngineSpan:{value:engines==='four'?.74:.49},
      flagFin:{value:airline==='Emirates'},flightTail:{value:tail},flightAccent:{value:accent},
      flightEngine:{value:engine},flightWhite:{value:white},flightFlagRed:{value:new Color('#bc2a37')},
    });
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vAirframe;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvAirframe = position;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vAirframe;
      uniform vec4 flightBody;
      uniform float flightFinHeight,flightEngineSpan;
      uniform bool flightHighWing,flagFin;
      uniform vec3 flightTail,flightAccent,flightEngine,flightWhite,flightFlagRed;
      float paintEdge(float edge,float value) {
        float width=max(fwidth(value)*.76,.003);
        return smoothstep(edge-width,edge+width,value);
      }
      vec3 airlinePaint(vec3 base) {
        float x=abs(vAirframe.x)/flightBody.y;
        float y=(vAirframe.y-flightBody.x)/flightBody.y;
        float z=vAirframe.z/flightBody.z;
        float span=abs(vAirframe.x)/flightBody.w;
        float value=dot(base,vec3(.22,.71,.07));
        // Evaluate derivatives for the entire fragment quad before selecting paint regions.
        float height=clamp((y-.89)/flightFinHeight,0.,1.);
        float diagonal=height+(z+.78)*.98;
        vec3 fin;
        if(flagFin){
          vec3 stripes=mix(flightAccent,flightWhite,paintEdge(.39,diagonal));
          stripes=mix(stripes,flightTail,paintEdge(.65,diagonal));
          fin=mix(stripes,flightFlagRed,paintEdge(-.72,z+height*.23));
        }else{
          float trim=paintEdge(.71,diagonal)*(1.-paintEdge(.87,diagonal));
          fin=mix(flightTail,flightAccent,trim);
        }
        bool nacelle=span>.16&&span<flightEngineSpan&&z>-.44&&z<.46&&
          (flightHighWing?y>.04&&y<.77:y<-.49&&y>-2.75);
        bool glass=value<.20&&z>-.81&&(x>.34||z>.74&&y>.26)&&y>(flightEngineSpan>.6?-.31:.055);
        vec3 paint=base;
        if(x<=1.17&&y>=-1.08&&y<=1.12&&!glass&&!(value<.085&&y<-.7))paint=mix(base,flightWhite,.92);
        if(nacelle&&value>.033)paint=flightEngine;
        if(z<-.46&&y>.89&&x<.47)paint=fin;
        return paint;
      }`)
      .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb = airlinePaint(diffuseColor.rgb);');
  };
  material.needsUpdate=true;
}
