import { streetPlate, streetPlateReady } from './neighbourhood-facades';
import * as T from 'three';
import { applyIllustratedMaterial } from './illustrated-material';
import type { Building } from './region';

type Facade = { floors: number; bayWidth: number; profile: number; finish:number; materialKey: number };

const workspace = /office|commercial|public|civic|hospital|medical|school|university/;
const shopping = /retail|supermarket|mall|entertainment/;
const utility = /garage|shed|warehouse|industrial|hangar/;
const styleQuery=new URLSearchParams(typeof location==='undefined'?'':location.search);
const architecturalEdges=styleQuery.get('edges')!=='0'&&styleQuery.get('pencil')!=='0';
export const brickBaseColor=new T.Color('#b18770');

export function wallStrokeProfile(profile:number,bays:number){
  return profile+Math.min(bays,1023)/1024;
}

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
  const floors = T.MathUtils.clamp(Math.round(building.levels || height / floorHeight), 1, 75);
  // Pack the roofline with the finish so the facade still needs just four floats per vertex.
  return { floors, bayWidth: finish===1?.39:spacing, profile, finish, materialKey:floors*8+finish+seed };
}

/** Detail is evaluated on the existing wall triangles, including roofs in the same mesh. */
export function facadeMaterial(detail: { value: number }, night: { value: number }) {
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: T.DoubleSide });
  material.onBeforeCompile = shader => {
    shader.uniforms.streetPlate = streetPlate;
    shader.uniforms.streetPlateReady = streetPlateReady;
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
        uniform sampler2D streetPlate;
        uniform float streetPlateReady;
        uniform float facadeDetail;
        uniform float nightDetail;
        varying vec4 vFacade;
        float panel(vec2 uv, vec2 center, vec2 radius, vec2 edge) {
          vec2 p = abs(uv - center);
          vec2 coverage = 1.0 - smoothstep(radius - edge, radius + edge, p);
          return coverage.x * coverage.y;
        }
        float edgeLine(float distanceToEdge, float pixel, float width) {
          return (1.0-smoothstep(width*.25,width+pixel*.56,distanceToEdge))
            * (1.0-smoothstep(.21,.55,pixel));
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
        if ((facadeDetail > 0.0 || nightDetail > .001) && vFacade.z > .5) {
          vec2 wallDx=dFdx(vFacade.xy),wallDy=dFdy(vFacade.xy);
          vec2 edge = max((abs(wallDx)+abs(wallDy)) * .66, vec2(.012));
          float resolved = 1.0 - smoothstep(.20, .58, max(edge.x, edge.y));
          vec2 uv = fract(vFacade.xy);
          float frontage = floor(vFacade.z);
          float profile = frontage >= 10.0 ? 3.0 : frontage >= 5.0 ? 1.0 : frontage;
          float finish = floor(mod(vFacade.w+.0002,8.0));
          float floors = floor(vFacade.w/8.0+.0001);
          float seed = fract(vFacade.w);
          bool office = profile > 1.5 && profile < 2.5;
          bool shop = profile > 2.5 && profile < 3.5;
          bool shed = profile > 3.5;

          float bayTint = fract(floor(vFacade.x) * .711 + floor(vFacade.y) * .431 + seed);
          float shutter = step(.48, bayTint);
          vec2 windowSize = office ? vec2(.37, .29) : vec2(.25 + shutter * .045, .235);
          if (shop && vFacade.y < 1.0) windowSize = vec2(.415, .34);
          if (shed) windowSize = vec2(.27, .15);
          if (office && floors >= 9.0) windowSize = vec2(.382,.315);
          if (finish == 1.0) windowSize = vec2(.439,.400);
          float aperture = panel(uv, vec2(.50, .57), windowSize, edge);
          float trim = panel(uv, vec2(.50, .562), windowSize + vec2(.046,.042), edge);
          float sill = panel(uv, vec2(.50, .57 - windowSize.y - .047), vec2(windowSize.x + .06,.024), edge);
          float sillShade = panel(uv, vec2(.505, .57 - windowSize.y - .074), vec2(windowSize.x + .049,.019), edge);
          float lintel = panel(uv, vec2(.497, .591 + windowSize.y), vec2(windowSize.x + .052,.021), edge);
          float seam = 1.0 - smoothstep(.025, .048 + edge.y, uv.y);
          float mullion = aperture * (1.0 - smoothstep(.015, .033 + edge.x, abs(uv.x - .50)));

          vec3 paint = diffuseColor.rgb;
          if (finish == 1.0) paint = mix(paint, vec3(.128,.213,.242), .57);
          if (finish == 2.0) {
            vec2 course = vFacade.xy*vec2(3.0,6.0);
            vec2 brickPixel = max(fwidth(course),vec2(.008));
            float visible = 1.0-smoothstep(.16,.58,max(brickPixel.x,brickPixel.y));
            vec2 lay = course+vec2(.5*mod(floor(course.y),2.0),0.0);
            vec2 brickEdge = abs(fract(lay+.5)-.5);
            float bed = 1.0-smoothstep(.021,.054+brickPixel.y*.5,brickEdge.y);
            float joint = 1.0-smoothstep(.017,.049+brickPixel.x*.5,brickEdge.x);
            float kiln = mod(floor(lay.x)*3.0+floor(lay.y)*5.0+floor(seed*11.0),7.0)/6.0;
            vec3 clay = paint * (.965+kiln*.057);
            vec3 mortar = mix(paint,vec3(.57,.50,.42),.24);
            paint = mix(paint,mix(clay,mortar,max(bed,joint)),visible);
          }
          if (finish == 3.0) paint *= 0.96 + shutter*.10;
          if (finish == 4.0) paint *= 0.91 + uv.x*.19;
          vec3 glaze = mix(vec3(.067,.098,.117), vec3(.226,.289,.305), uv.y*.69 + bayTint*.20);
          if (office) glaze = mix(glaze, vec3(.18,.257,.293), .53);
          if (finish == 1.0) glaze = mix(glaze,vec3(.243,.385,.413),uv.y*.54+.16);
          if (shop && vFacade.y < 1.0) glaze *= .77;
          if (shed) glaze = mix(glaze, paint, .40);

          float shadow = seam*(office ? .10 : .055) + sillShade*.19;
          vec3 colored = paint * (1.0 - shadow);
          vec3 ink = mix(paint*.71, vec3(.179,.209,.222), finish == 1.0 ? .39 : .22);
          colored = mix(colored, ink, max(trim*.58, lintel*.64));
          colored = mix(colored, glaze, aperture*(office ? .87 : .83));
          vec3 chalk = mix(paint*1.16, vec3(.81,.75,.65), .15);
          colored = mix(colored, chalk, clamp(sill*.74 + mullion*.48, 0.0, 1.0));
          diffuseColor.rgb = mix(diffuseColor.rgb, colored, facadeDetail * resolved);
          // Group tenancy by several bays and floors so lit offices read as rooms rather than isolated sparks.
          bool tall = floors >= 8.0;
          float litBlock = fract(sin(dot(floor(vFacade.xy/vec2(2.7,1.7)),vec2(12.9898,78.233))+seed*44.1)*43758.5453);
          float occupancy = shed ? .23 : (finish == 1.0 || (office && tall)) ? .76 : office ? .64 : shop ? .70 : tall ? .56 : .35;
          float occupied = mix(.16,1.0,step(1.0-occupancy,litBlock));
          vec2 paneCoverage = vec2(2.0)*windowSize;
          vec2 paneEdge = abs(uv-vec2(.50,.57));
          vec2 paneMask = 1.0-smoothstep(windowSize-edge,windowSize+edge,paneEdge);
          vec2 paneResolution = 1.0-smoothstep(vec2(.20),vec2(.58),edge);
          vec2 filteredPane = mix(paneCoverage,paneMask,paneResolution);
          float pane = filteredPane.x*filteredPane.y*mix(occupancy*.52,occupied,resolved)*(1.0-.12*mullion);
          float roofLine = smoothstep(.02,.20,vFacade.y)*(1.0-smoothstep(floors-.08,floors,vFacade.y));
          cityWindowLight = pane*roofLine*(shed?.25:finish==1.0?.88:office?.76:.63);
          // Reuse the existing wall triangles and their bay count. Explicit gradients
          // prevent the mip level jumping where a long shop row wraps to a new bay.
          if(frontage >= 5.0 && (!shop || vFacade.y < 1.0) && streetPlateReady > .5 && facadeDetail > .0 && edge.y < .32){
            float bays = max(1.0,floor(fract(vFacade.z)*1024.0+.5));
            float repeats = max(1.0,floor(bays/(shop?5.0:7.0)+.5));
            bool balcony = vFacade.y >= 1.0;
            vec2 scale = vec2(repeats/bays,balcony?1.0:1.0/.88);
            float slot = frontage - 5.0;
            // The last row also holds villa, apartment and arched galleries.
            if (balcony) slot = frontage < 8.0 ? 29.0 : frontage+22.0;
            // Cycle through the district's three trades on longer arcades.
            if (shop) {
              float trade = mod(frontage-10.0,3.0);
              slot += mod(trade+floor(vFacade.x*scale.x),3.0) - trade;
            }
            vec2 tile = vec2(mod(slot,4.0),7.0-floor(slot/4.0));
            float u = fract(vFacade.x*scale.x);
            if(balcony && mod(floor(vFacade.y)+floor(seed*5.0),2.0)>0.5) u = 1.0-u;
            vec2 local = vec2(u,balcony ? uv.y : max(0.0,(vFacade.y-.12)*scale.y));
            vec2 atlas = vec2(.25,.125);
            vec2 coord = (tile + clamp(local,vec2(.03,.06),vec2(.97,.94)))*atlas;
            vec3 front = textureGrad(streetPlate,coord,wallDx*scale*atlas,wallDy*scale*atlas).rgb;
            float amount = facadeDetail * (1.0-smoothstep(.11,.32,edge.y));
            diffuseColor.rgb = mix(diffuseColor.rgb,front,amount);
            float signLight = shop ? mix(.18,.72,smoothstep(.60,.77,vFacade.y)) : .08;
            // Restrict apartment light to the dark recessed glazing behind the rail.
            float light = balcony ? occupied * .48 * (1.0-smoothstep(.11,.3,front.r)) * step(.38,uv.y)
              : dot(front,vec3(.3,.6,.1))*signLight;
            cityWindowLight = mix(cityWindowLight,light,amount);
          }
        }
        ${architecturalEdges?`
          if (vFacade.z > .5) {
            vec2 pixel = max(fwidth(vFacade.xy),vec2(.009));
            float floors = floor(vFacade.w/8.0+.0001);
            float bays = floor(fract(vFacade.z)*1024.0+.5);
            float eave = edgeLine(floors-vFacade.y,pixel.y,.042);
            float jamb = edgeLine(min(vFacade.x,bays-vFacade.x),pixel.x,.033);
            float base = edgeLine(vFacade.y,pixel.y,.060);
            float stroke = max(eave,max(jamb*.66,base*.48))*(1.0-nightDetail*.57);
            diffuseColor.rgb *= 1.0 - vec3(.28,.25,.21)*stroke;
          }
        `:''}
      `)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(.86,.57,.30)*cityWindowLight*nightDetail;
      `);
  };
  material.customProgramCacheKey = () => `map-clean-facades:${architecturalEdges}`;
  applyIllustratedMaterial(material,.84);
  return material;
}
