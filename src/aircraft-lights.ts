import * as T from 'three';
import type { FlightPhase } from './flight-motion';

type Point=[x:number,y:number,z:number];
type AircraftLamp={
  position:Point;
  color:string;
  size:number;
  kind:'position'|'beacon'|'strobe'|'landing'|'taxi';
};
export type AircraftLightMode='day'|'sunset'|'night';
const kinds=['position','beacon','strobe','landing','taxi'] as const;

export function createAircraftLights(lamps:AircraftLamp[]) {
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(lamps.flatMap(lamp=>lamp.position),3));
  geometry.setAttribute('lampColor',new T.Float32BufferAttribute(lamps.flatMap(lamp=>new T.Color(lamp.color).toArray()),3));
  geometry.setAttribute('lampSize',new T.Float32BufferAttribute(lamps.map(lamp=>lamp.size),1));
  geometry.setAttribute('lampKind',new T.Float32BufferAttribute(lamps.map(lamp=>kinds.indexOf(lamp.kind)),1));
  const material=new T.ShaderMaterial({
    uniforms:{
      time:{value:0},brightness:{value:0},haloStrength:{value:0},pulse:{value:0},landing:{value:0},taxi:{value:0},
      pixelRatio:{value:1},
    },
    vertexShader:`
      attribute vec3 lampColor;
      attribute float lampSize;
      attribute float lampKind;
      uniform float pixelRatio, time, brightness, pulse, landing, taxi;
      varying vec3 tint;
      varying float strength;
      void main() {
        float power = 1.0;
        if (lampKind == 1.0) {
          power = pulse * (1.0 - smoothstep(0.0, 0.14, fract(time)));
        } else if (lampKind == 2.0) {
          float phase = fract((time + 0.46) * 0.5);
          power = pulse * max(1.0 - smoothstep(0.0, 0.054, phase),
            (1.0 - smoothstep(0.0, 0.056, phase - 0.11)) * step(0.11, phase));
        } else if (lampKind == 3.0) {
          power = landing;
        } else if (lampKind == 4.0) {
          power = taxi;
        }
        strength = power * brightness;
        tint = lampColor;
        gl_PointSize = lampSize * pixelRatio;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader:`
      uniform float haloStrength;
      varying vec3 tint;
      varying float strength;
      void main() {
        float distanceToCentre = length(gl_PointCoord - 0.5) * 2.0;
        float bulb = 1.0 - smoothstep(0.055, 0.33, distanceToCentre);
        float glow = 1.0 - smoothstep(0.18, 1.0, distanceToCentre);
        if (strength < 0.015 || distanceToCentre > 1.0) discard;
        gl_FragColor = vec4(mix(tint, vec3(1.0), bulb * 0.46),
          strength * (glow * haloStrength + bulb * 0.90));
        #include <colorspace_fragment>
      }`,
    transparent:true,depthWrite:false,toneMapped:false,
  });
  const points=new T.Points(geometry,material);
  points.name='Aircraft lights';
  points.visible=false;
  points.onBeforeRender=(renderer,_scene,_camera,_geometry,material)=>{
    (material as T.ShaderMaterial).uniforms.pixelRatio.value=renderer.getPixelRatio();
  };
  points.renderOrder=14;
  return points;
}

// Reuse the same screen-space lens and shader for steady marine lights.
export function createPositionLights(lamps:Omit<AircraftLamp,'kind'>[]){
  const lights=createAircraftLights(lamps.map(lamp=>({...lamp,kind:'position'})));
  lights.name='Navigation lights';
  lights.material.uniforms.brightness.value=.94;
  lights.material.uniforms.haloStrength.value=.43;
  lights.visible=true;
  return lights;
}

export function setAircraftLighting(lights:ReturnType<typeof createAircraftLights>,mode:AircraftLightMode,
  phase:FlightPhase,now:number,flashOffset:number) {
  lights.visible=true;
  const {uniforms}=lights.material;
  uniforms.brightness.value=mode==='night'?1:mode==='sunset'?.76:.54;
  uniforms.haloStrength.value=mode==='night'?.33:mode==='sunset'?.17:.055;
  uniforms.time.value=(now%120_000)/1000+flashOffset;
  uniforms.pulse.value=phase==='Parked'||phase==='On the ground'?0:1;
  uniforms.landing.value=phase==='Final approach'||phase==='Landing roll'||phase==='Taking off'||phase==='Runway movement'?1:0;
  uniforms.taxi.value=phase==='Taxiing'?1:0;
}
