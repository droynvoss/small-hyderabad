import type { Material } from 'three';

export type SiteCoverage = { value: number };

// The screen-door mask is a transition, not a finish. Let the time-based
// fade complete even when zoom stops between detail levels. Separate entry
// and exit distances prevent a tiny zoom reversal from swapping it back.
export function siteDetailTarget(span:number,near:number,far:number,current:number,focused=false){
  // A deep link can open inside the fade band before the model has loaded.
  if(focused&&span<far)return 1;
  const threshold=near+(far-near)*(current>=.5?.72:.52);
  return span<=near||span<threshold?1:0;
}

// The footprint and the model use complementary masks, so a shared wall
// never blends through itself or writes both surfaces into the depth buffer.
export function applySiteCoverage(material: Material, coverage: SiteCoverage, detailed: boolean, available?:SiteCoverage) {
  const compile = material.onBeforeCompile;
  const key = material.customProgramCacheKey();
  const uniforms=available?'\nuniform float availableCoverage;':'';
  const discard=available?'threshold < siteCoverage || threshold >= availableCoverage'
    :detailed?'threshold >= siteCoverage':'threshold < siteCoverage';
  const fading=available?'siteCoverage > 0.0 || availableCoverage < 1.0':'siteCoverage > 0.0 && siteCoverage < 1.0';
  material.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer);
    shader.uniforms.siteCoverage = coverage;
    if(available)shader.uniforms.availableCoverage=available;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float siteCoverage;'+uniforms)
      .replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
        if (${fading}) {
          vec2 pixel = floor(gl_FragCoord.xy);
          float threshold = fract(52.9829189 * fract(dot(pixel, vec2(.06711056, .00583715))));
          if (${discard}) discard;
        }
      `);
  };
  material.customProgramCacheKey = () => `${key}|site-${detailed?'detail':available?'tiled-footprint':'footprint'}`;
}
