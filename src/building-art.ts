import * as T from 'three';
import { applyIllustratedMaterial } from './illustrated-material';
import type { Building } from './region';

type Facade = { floors: number; bayWidth: number; profile: number; materialKey: number };

const workspace = /office|commercial|public|civic|hospital|medical|school|university/;
const shopping = /retail|supermarket|mall|entertainment/;
const utility = /garage|shed|warehouse|industrial|hangar/;

export function facadeFor(building: Building, height: number, seed: number): Facade {
  const kind = building.k ?? '';
  const surface = building.facadeMaterial?.toLowerCase() ?? '';
  const finish = /glass|glazed/.test(surface) ? 1
    : /brick/.test(surface) ? 2
      : /stone|granite|marble/.test(surface) ? 3
        : /metal|steel|aluminium|aluminum/.test(surface) ? 4 : 0;
  const profile = utility.test(kind) ? 4 : shopping.test(kind) ? 3 : workspace.test(kind) ? 2 : 1;
  const spacing = profile === 2 ? .38 : profile === 3 ? .42 : profile === 4 ? .55 : .27;
  const floorHeight = profile === 3 || profile === 4 ? .47 : .32;
  const floors = T.MathUtils.clamp(building.levels || Math.round(height / floorHeight), 1, 75);
  return { floors, bayWidth: finish===1?.39:spacing, profile, materialKey:finish+seed };
}

/** Detail is evaluated on the existing wall triangles, including roofs in the same mesh. */
export function facadeMaterial(detail: { value: number }, night: { value: number }) {
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: T.DoubleSide });
  material.onBeforeCompile = shader => {
    shader.uniforms.facadeDetail = detail;
    shader.uniforms.nightDetail = night;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 facade;
        varying vec4 vFacade;
      `)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vFacade = facade;
      `);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float facadeDetail;
        uniform float nightDetail;
        varying vec4 vFacade;

        float panel(vec2 uv, vec2 center, vec2 radius, vec2 edge) {
          vec2 p = abs(uv - center);
          vec2 coverage = 1.0 - smoothstep(radius - edge, radius + edge, p);
          return coverage.x * coverage.y;
        }
      `)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float cityWindowLight = 0.0;
        if (facadeDetail > 0.0 && vFacade.z < .5 && vFacade.w > .5) {
          bool tile = vFacade.w > 1.5 && vFacade.w < 2.5;
          bool metal = vFacade.w > 2.5;
          vec2 course = vFacade.xy * (tile ? vec2(9.0, 14.0) : metal ? vec2(2.0, 14.0) : vec2(2.1, 3.7));
          vec2 seamPixel = max(fwidth(course), vec2(.009));
          float maintained = 1.0 - smoothstep(.13, .58, max(seamPixel.x, seamPixel.y));
          vec2 offset = vec2(tile ? .5*mod(floor(course.y),2.0) : 0.0, .0);
          vec2 toSeam = abs(fract(course + offset + .5) - .5);
          float stroke = 1.0-smoothstep(.011, .038+seamPixel.y*.52, toSeam.y);
          float joint = 1.0-smoothstep(.008, .033+seamPixel.x*.52, toSeam.x);
          float stripe = metal ? stroke : max(stroke,joint*(tile?.80:.44));
          diffuseColor.rgb *= 1.0 - stripe * maintained * facadeDetail * (tile?.19:metal?.15:.116);
        }
        if (facadeDetail > 0.0 && vFacade.z > .5) {
          vec2 edge = max(fwidth(vFacade.xy) * .66, vec2(.012));
          float resolved = 1.0 - smoothstep(.20, .58, max(edge.x, edge.y));
          vec2 uv = fract(vFacade.xy);
          float profile = vFacade.z;
          float finish = floor(vFacade.w+.0001);
          float seed = fract(vFacade.w);
          bool office = profile > 1.5 && profile < 2.5;
          bool shop = profile > 2.5 && profile < 3.5;
          bool shed = profile > 3.5;

          float bayTint = fract(floor(vFacade.x) * .711 + floor(vFacade.y) * .431 + seed);
          float shutter = step(.48, bayTint);
          vec2 windowSize = office ? vec2(.37, .29) : vec2(.25 + shutter * .045, .235);
          if (shop && vFacade.y < 1.0) windowSize = vec2(.415, .34);
          if (shed) windowSize = vec2(.27, .15);
          if (finish == 1.0) windowSize = vec2(.445,.435);
          float aperture = panel(uv, vec2(.50, .57), windowSize, edge);
          float trim = panel(uv, vec2(.50, .562), windowSize + vec2(.046,.042), edge);
          float sill = panel(uv, vec2(.50, .57 - windowSize.y - .047), vec2(windowSize.x + .06,.024), edge);
          float sillShade = panel(uv, vec2(.505, .57 - windowSize.y - .074), vec2(windowSize.x + .049,.019), edge);
          float seam = 1.0 - smoothstep(.025, .048 + edge.y, uv.y);
          float mullion = aperture * (1.0 - smoothstep(.015, .033 + edge.x, abs(uv.x - .50)));

          vec3 paint = diffuseColor.rgb;
          if (finish == 1.0) paint = mix(paint, vec3(.128,.213,.242), .57);
          if (finish == 2.0) {
            vec2 brick = vec2(vFacade.x*3.2+mod(floor(vFacade.y*6.0),2.0)*.5,vFacade.y*6.0);
            vec2 mortar = fract(brick);
            float seam = max(1.0-smoothstep(.025,.11+edge.y,mortar.y),1.0-smoothstep(.018,.07+edge.x,mortar.x));
            paint *= 1.0 - seam*.17;
          }
          if (finish == 3.0) paint *= 0.96 + shutter*.10;
          if (finish == 4.0) paint *= 0.91 + uv.x*.19;
          vec3 glaze = mix(vec3(.067,.098,.117), vec3(.226,.289,.305), uv.y*.69 + bayTint*.20);
          if (office) glaze = mix(glaze, vec3(.18,.257,.293), .53);
          if (finish == 1.0) glaze = mix(glaze,vec3(.243,.385,.413),uv.y*.54+.16);
          if (shop && vFacade.y < 1.0) glaze *= .77;
          if (shed) glaze = mix(glaze, paint, .40);

          float shadow = seam*(office ? .14 : .085) + sillShade*.29;
          vec3 colored = paint * (1.0 - shadow);
          vec3 ink = mix(paint*.66, vec3(.122,.108,.095), finish == 1.0 ? .23 : .32);
          colored = mix(colored, ink, trim*.68);
          colored = mix(colored, glaze, aperture*(office ? .87 : .83));
          vec3 chalk = mix(paint*1.16, vec3(.81,.75,.65), .15);
          colored = mix(colored, chalk, clamp(sill*.74 + mullion*.48, 0.0, 1.0));
          diffuseColor.rgb = mix(diffuseColor.rgb, colored, facadeDetail * resolved);
          float occupied = step(.76,fract(floor(vFacade.x)*.29+floor(vFacade.y)*.68+seed*2.7));
          cityWindowLight = occupied*aperture*facadeDetail*resolved*(shed?.28:.77);
        }
      `)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(.92,.47,.15)*cityWindowLight*nightDetail;
      `);
  };
  material.customProgramCacheKey = () => 'map-illustrated-facades';
  applyIllustratedMaterial(material,.84);
  return material;
}
