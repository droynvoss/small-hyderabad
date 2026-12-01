import type { Material } from 'three';

export type SiteCoverage = { value: number };

// The footprint and the model use complementary masks, so a shared wall
// never blends through itself or writes both surfaces into the depth buffer.
export function applySiteCoverage(material: Material, coverage: SiteCoverage, detailed: boolean) {
  const compile = material.onBeforeCompile;
  const key = material.customProgramCacheKey();
  material.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer);
    shader.uniforms.siteCoverage = coverage;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float siteCoverage;')
      .replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
        if (siteCoverage > 0.0 && siteCoverage < 1.0) {
          vec2 pixel = floor(gl_FragCoord.xy);
          float threshold = fract(52.9829189 * fract(dot(pixel, vec2(.06711056, .00583715))));
          if (${detailed ? 'threshold >= siteCoverage' : 'threshold < siteCoverage'}) discard;
        }
      `);
  };
  material.customProgramCacheKey = () => `${key}|site-${detailed ? 'detail' : 'footprint'}`;
}
