import { streetPlate, streetPlateReady } from './neighbourhood-facades';
import * as T from 'three';
import { applyIllustratedMaterial, architecturalEdges } from './illustrated-material';
import type { Building } from './region';

export type Facade = { elevation?:number; floors: number; bayWidth: number; profile: number; finish:number; materialKey: number };

const workspace = /office|commercial|public|civic|hospital|medical|school|university/;
const shopping = /retail|shop|supermarket|mall|entertainment/;
const utility = /garage|shed|warehouse|industrial|hangar/;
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
export function facadeMaterial(detail: { value: number }, night: { value: number }, roomTint?:string) {
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: T.DoubleSide });
  material.onBeforeCompile = shader => {
    shader.uniforms.streetPlate = streetPlate;
    shader.uniforms.streetPlateReady = streetPlateReady;
    shader.uniforms.facadeDetail = detail;
    shader.uniforms.nightDetail = night;
    if(roomTint)shader.uniforms.roomTint={value:new T.Color(roomTint)};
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
        ${roomTint?'uniform vec3 roomTint;':''}
        varying vec4 vFacade;
        float panel(vec2 uv, vec2 center, vec2 radius, vec2 edge) {
          vec2 p = abs(uv - center);
          vec2 coverage = 1.0 - smoothstep(radius - edge, radius + edge, p);
          return coverage.x * coverage.y;
        }
        float edgeLine(float distanceToEdge, float pixel, float width) {
          // A single dark keyline survives the transition to simplified walls.
          float radius = max(width,pixel*.72);
          return (1.0-smoothstep(radius*.31,radius+pixel*.45,distanceToEdge))
            * (1.0-smoothstep(.32,.96,pixel));
        }
      `)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float cityWindowLight = 0.0;
        float pavingBounce = 0.0;
        vec3 windowTint = vec3(1.0,.59,.27);
        ${roomTint?`
        if(vFacade.w<-.5){
          // Negative finishes are measured panes. Leave the roof profile untouched.
          float row=clamp(floor(vFacade.x),0.,10.);
          float bits=floor(-vFacade.w-.5);
          float code=mod(floor(bits*exp2(-2.*row)),4.);
          float light=code<.5?5.:80.+57.*code;
          float small=smoothstep(.36,1.,fwidth(vFacade.x));
          if(small<.5&&fract(vFacade.x)>vFacade.y)discard;
          float pane=mix(1.,vFacade.y,small);
          diffuseColor.rgb=mix(vec3(.52,.49,.42),diffuseColor.rgb,pane);
          windowTint=roomTint;
          cityWindowLight=pane*light*(.42/255.);
        }
        `:''}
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
          // Vary the fired clay per shingle, concrete per slab and metal
          // across the fold. Let seams and relief recede together.
          vec2 cell=floor(course+offset);
          float batch=fract(52.982*fract(dot(cell,vec2(.06711,.00584))))-.5;
          float relief=metal?.097*sin(course.y*6.2831853):batch*(tile?.19:.072);
          float bevel=tile?.083*(fract(course.y)-.5):0.;
          diffuseColor.rgb *= 1.0 + maintained*facadeDetail*
            (relief+bevel-stripe*(tile?.21:metal?.15:.116));
        }
        if ((facadeDetail > 0.0 || nightDetail > .001) && vFacade.z > .5) {
          vec2 wallDx=dFdx(vFacade.xy),wallDy=dFdy(vFacade.xy);
          vec2 edge = max((abs(wallDx)+abs(wallDy)) * .66, vec2(.012));
          float resolved = 1.0 - smoothstep(.20, .58, max(edge.x, edge.y));
          vec2 uv = fract(vFacade.xy);
          float elevation = floor(vFacade.z);
          float frontage = elevation >= 40.0 ? (elevation==43.0 ? 2.0 : 1.0) : elevation;
          float profile = frontage >= 10.0 ? 3.0 : frontage >= 5.0 ? 1.0 : frontage;
          float finish = floor(mod(vFacade.w+.0002,8.0));
          float floors = floor(vFacade.w/8.0+.0001);
          float seed = fract(vFacade.w);
          bool office = profile > 1.5 && profile < 2.5;
          bool shop = profile > 2.5 && profile < 3.5;
          bool shed = profile > 3.5;
          bool verandah = finish == 5.0 || finish == 6.0;
          bool ribbon = finish == 7.0;
          bool arcade = shop && vFacade.y < 1.0;

          float bayTint = fract(floor(vFacade.x) * .711 + floor(vFacade.y) * .431 + seed);
          float shutter = step(.48, bayTint);
          vec2 windowSize = office ? vec2(.37, .29) : vec2(.25 + shutter * .045, .235);
          if (arcade) windowSize = vec2(.415, .34);
          if (shed) windowSize = vec2(.27, .15);
          if (office && floors >= 9.0) windowSize = vec2(.382,.315);
          if (ribbon) windowSize = vec2(.47,.34);
          if (finish == 1.0) windowSize = vec2(.439,.400);
          // Mix restored arcades with plainer infill and square upper windows.
          bool arch = elevation==40.0 && (seed<.39 || (seed<.75 && vFacade.y<1.0));
          bool colonial = elevation==41.0 && seed<.67;
          bool villa = elevation==42.0;
          if(arch||colonial)windowSize=vec2(.258,.292);
          if(villa)windowSize=vec2(.34,.263);
          float aperture = panel(uv, vec2(.50, .57), windowSize, edge);
          float trim = panel(uv, vec2(.50, .562), windowSize + vec2(.046,.042), edge);
          float sill = panel(uv, vec2(.50, .57 - windowSize.y - .047), vec2(windowSize.x + .06,.024), edge);
          float sillShade = panel(uv, vec2(.505, .57 - windowSize.y - .074), vec2(windowSize.x + .049,.019), edge);
          float lintel = panel(uv, vec2(.497, .591 + windowSize.y), vec2(windowSize.x + .052,.021), edge);
          float seam = 1.0 - smoothstep(.025, .048 + edge.y, uv.y);
          float mullion = aperture * (1.0 - smoothstep(.015, .033 + edge.x, abs(uv.x - .50)));

          float reveal=1.0;
          if(arch){
            // Scalloped plaster hoods on smaller houses south of the Musi.
            // The same curved mask cuts back the emissive glass at night.
            vec2 head=vec2(abs(uv.x-.5),max(0.,uv.y-.642)*1.16);
            float cut=length(head+vec2(.074,0.))-.333;
            float aa=max(edge.x,edge.y);
            reveal=1.-smoothstep(-aa,aa,cut);
            aperture*=reveal;
            mullion*=reveal;
            trim*=1.-smoothstep(.062-aa,.062+aa,cut);
            lintel=0.;
          }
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
          // Sky in the upper storeys, a warmer return from street level.
          // Reuse the aperture for the inner shade and preserve the room mask.
          float skyline=clamp(vFacade.y*.14,0.,1.);
          vec3 glaze = mix(vec3(.051,.079,.103), vec3(.213,.302,.35), uv.y*.51 + bayTint*.21+skyline*.25);
          if (office) glaze = mix(glaze, vec3(.18,.257,.293), .53);
          if (finish == 1.0) glaze = mix(glaze,vec3(.21,.39,.47),uv.y*.39+.13+.28*skyline);
          if (arcade) glaze *= .77;
          if (ribbon) glaze=mix(vec3(.045,.123,.168),vec3(.23,.403,.46),uv.y*.71+bayTint*.18);
          if (shed) glaze = mix(glaze, paint, .40);
          vec2 jambDepth=(windowSize-abs(uv-vec2(.50,.57)))/max(edge,vec2(.035));
          float recess=1.-smoothstep(.0,1.65,min(jambDepth.x,jambDepth.y));
          glaze*=1.-recess*resolved*(.15+.23*uv.y)*(1.-nightDetail);

          float shadow = seam*(office ? .10 : .055) + sillShade*.19;
          vec3 colored = paint * (1.0 - shadow);
          // A coloured stair bay running vertically through a row of rooms.
          // Keep its limewash reveal broad enough for the neighbourhood view.
          if (verandah && frontage<5.0 && seed<.74 && resolved>0.0) {
            float pilaster = abs(fract(vFacade.x*.25 + floor(seed*5.0)*.25)-.5);
            float strip = 1.0-smoothstep(.097,.12+edge.x*.25,pilaster);
            vec3 clay = seed<.25 ? vec3(.57,.258,.16) : seed<.51
              ? vec3(.146,.339,.35) : vec3(.71,.493,.255);
            colored = mix(colored,clay,strip*.57);
          }
          vec3 ink = mix(paint*.71, vec3(.179,.209,.222), finish == 1.0 ? .39 : .22);
          colored = mix(colored, ink, max(trim*.58, lintel*.64));
          colored = mix(colored, glaze, aperture*(office ? .87 : .83));
          vec3 chalk = mix(paint*1.16, vec3(.81,.75,.65), .15);
          colored = mix(colored, chalk, clamp(sill*.74 + mullion*.48, 0.0, 1.0));
          // Relief is shaded into the same wall. No geometry projects into roads
          // or neighbouring plots. Fade rails and thin edges before they alias.
          float fine = 1.0-smoothstep(.035,.15,max(edge.x,edge.y));
          float occlusion = 0.0;
          if (fine > .0 && frontage < 5.0 && facadeDetail > 0.0 && !arch && !colonial) {
            float bay = floor(vFacade.x);
            float course = 1.0-smoothstep(.0,.17,1.0-uv.y);
            if (arcade || shed) {
              // Continuous shop fascia with alternating shutter and glass bays.
              // Workshops keep a clerestory and a single wide goods entrance.
              float door = panel(uv,vec2(.50,.43),vec2(.415,.335),edge);
              bool closed = shed || fract(seed*5.0+bay*.61)<.32;
              if (!shed || (bay == 0.0 && vFacade.y < 1.0)) {
                float slat = cos(uv.y*56.55)*(1.0-smoothstep(.024,.053,edge.y));
                vec3 infill = closed ? mix(ink,paint,.22+slat*.14) : glaze*(.64+.44*mullion);
                colored = mix(colored,infill,door*fine);
                occlusion = fine*(closed?door:0.0);
              }
              vec3 band = seed<.33?vec3(.061,.214,.20):seed<.66?vec3(.42,.162,.096):vec3(.073,.137,.218);
              float lintelBand = 1.0-smoothstep(.071,.071+edge.y,abs(uv.y-.862));
              colored = mix(colored,band,fine*lintelBand*(shed?.52:.84));
              occlusion=max(occlusion,lintelBand*fine);
            } else if (verandah || ribbon) {
              float bayGroup=fract(bay*(finish==6.0?.5:.33333)+seed);
              if(verandah && bayGroup<.44 && (vFacade.y>=1.0 || floors==1.0)){
                // Deep balcony, shadow behind the rail and a pale coping slab.
                float recess=panel(uv,vec2(.5,.515),vec2(.465,.395),edge);
                vec3 back = mix(paint*.58,glaze*.69,aperture);
                back*=.97-.53*smoothstep(.58,.93,uv.y);
                float rail=panel(uv,vec2(.5,.248),vec2(.465,.115),edge);
                float coping=panel(uv,vec2(.5,.372),vec2(.47,.022),edge);
                vec3 parapet = mix(paint*.83,ink,.54*step(.5,seed));
                back=mix(back,parapet,rail);
                back=mix(back,chalk,coping);
                colored=mix(colored,back,recess*fine);
                occlusion=fine*max(rail,coping);
              } else if (verandah) {
                // Rain tracks below projecting sills, strongest near one corner.
                float drip = (1.0-smoothstep(.0,.11,abs(uv.x-.25-.50*shutter)))*smoothstep(.08,.27,uv.y);
                colored*=1.0-.17*fine*drip*(1.0-smoothstep(.22,.27,uv.y));
                // A few split AC condensers in the solid spandrel between sill
                // and slab. Keep them out of balconies and street illustrations.
                if (vFacade.y>=1.0 && bayTint<.23) {
                  vec2 p=uv-vec2(.69,.176);
                  float face=panel(p,vec2(0.0),vec2(.14,.066),edge);
                  float shade=panel(p,vec2(.018,-.023),vec2(.15,.072),edge);
                  vec2 fan=p+vec2(.051,0.0);
                  float rim=1.0-smoothstep(.001,.003+edge.x*.09,dot(fan,fan));
                  float grille=panel(p,vec2(.07,0.0),vec2(.033,.044),edge);
                  float closeUp=1.0-smoothstep(.025,.068,max(edge.x,edge.y));
                  colored*=1.0-.40*shade*closeUp;
                  colored=mix(colored,chalk*(1.0-.72*rim-.28*grille),face*closeUp);
                }
              }
              // Slab noses cast a short shadow on the wall one floor below.
              colored*=1.0-fine*course*(ribbon?.42:.34);
              float ledge = 1.0-smoothstep(.036,.036+edge.y,abs(uv.y-.068));
              vec3 cap=mix(chalk,paint*.58,step(.66,seed));
              colored=mix(colored,cap,ledge*fine*.84);
            }
          }
          if(elevation>=40.0){
            // Bold shapes stay legible in the middle distance. Thin wooden
            // divisions and grilles dissolve before they reach a pixel.
            float clear=1.-smoothstep(.12,.32,max(edge.x,edge.y));
            vec3 lime=vec3(1.,.879,.666);
            vec3 wood=seed<.53?vec3(.027,.18,.161):vec3(.135,.064,.035);
            float headShade=smoothstep(.60,.94,uv.y);
            vec3 glass=mix(vec3(.021,.065,.098),vec3(.136,.298,.326),bayTint);
            if(arch||colonial){
              float frame=clamp(trim-aperture,0.,1.);
              colored=mix(colored,lime,frame*.94);
              colored=mix(colored,glass*(1.-.54*headShade),aperture*.94);
              float bar=1.-smoothstep(.015,.03+edge.x,abs(uv.x-.50));
              float transom=1.-smoothstep(.01,.027+edge.y,abs(uv.y-.68));
              colored=mix(colored,wood,max(bar,transom)*aperture*fine);
              if(colonial){
                float leaves=panel(vec2(abs(uv.x-.5),uv.y),vec2(.383,.549),vec2(.059,.271),edge);
                colored=mix(colored,wood*(1.+fine*.21*cos(uv.y*48.)),leaves*clear);
              }
            }else if(ribbon){
              float pier=1.-smoothstep(.042,.05+edge.x*.34,abs(fract(vFacade.x/3.)-.5));
              colored=mix(colored,mix(vec3(.024,.112,.18),vec3(.22,.48,.58),uv.y),aperture*.64);
              colored=mix(colored,vec3(.71,.82,.85),pier*clear);
              occlusion=max(occlusion,pier*clear);
            }else{
              // Chamfered white frames on garden villas, painted balcony
              // fascias and deeper window recesses on apartment blocks.
              colored=mix(colored,glass*(1.-.42*headShade),aperture*(1.-occlusion)*.55);
              colored=mix(colored,lime,clamp(trim-aperture,0.,1.)*(villa?.88:.56));
            }
            float floorLip=1.-smoothstep(.037,.053+edge.y,abs(uv.y-.08));
            float drip=1.-smoothstep(.0,.101+edge.y,abs(uv.y-.977));
            colored*=1.-drip*clear*.32;
            colored=mix(colored,ribbon?vec3(.59,.72,.78):lime,floorLip*clear*(villa?.94:.72));
          }
          diffuseColor.rgb = mix(diffuseColor.rgb, colored, facadeDetail * resolved);
          float occupied=0.0;
          if (nightDetail > .001) {
            // Hash complete rooms. Fractional grouping previously split lit
            // panes mid-window and gave the two halves different brightness.
            vec2 room=floor(vFacade.xy/vec2(office?3.0:2.0,1.0));
            float key=fract(dot(room,vec2(.3587,.6221))+seed);
            float litBlock=fract(key*(key*31.7+8.4));
            float occupancy=shed?.23:(finish==1.0||(office&&floors>=8.0))?.76:office?.64:shop?.70:floors>=8.0?.56:.35;
            occupied=mix(.12,.82+.23*key,step(1.0-occupancy,litBlock));
            if (office || shop) windowTint=mix(vec3(.98,.72,.44),vec3(.74,.87,1.0),seed);
            else windowTint=mix(windowTint,vec3(.89,.81,.65),key*resolved);
            vec2 paneMask=1.0-smoothstep(windowSize-edge,windowSize+edge,abs(uv-vec2(.50,.57)));
            vec2 filteredPane=mix(2.0*windowSize,paneMask,1.0-smoothstep(vec2(.20),vec2(.58),edge));
            float pane=filteredPane.x*filteredPane.y*mix(occupancy*.52,occupied,resolved)*(1.0-.24*mullion);
            float roofLine=smoothstep(.02,.20,vFacade.y)*(1.0-smoothstep(floors-.08,floors,vFacade.y));
            cityWindowLight=pane*mix(1.,reveal,resolved)*roofLine*(1.0-occlusion)*(shed?.25:finish==1.0?.88:office?.76:.63);
            if (arcade) {
              windowTint=vec3(1.0,.67,.34);
              cityWindowLight*=1.0+fine*(.32+.41*smoothstep(.42,.76,uv.y));
            }
          }
          // Reuse the existing wall triangles and their bay count. Explicit gradients
          // prevent the mip level jumping where a long shop row wraps to a new bay.
          bool arcadeRow = frontage>=10.0 && frontage<13.0;
          bool hillside = frontage>=19.0 && frontage<22.0;
          bool illustratedRow = (arcadeRow || hillside || frontage>=34.0) && vFacade.y<3.0;
          if(frontage >= 5.0 && (!shop || illustratedRow || vFacade.y<1.0)
             && streetPlateReady > .5 && facadeDetail > .0 && edge.y < .32){
            float bays = max(1.0,floor(fract(vFacade.z)*1024.0+.5));
            // Keep the street vignettes close to their drawn proportions.
            bool gardenHouse = frontage<8.0 && seed<.80;
            float span = illustratedRow ? 3.4 : gardenHouse ? 4.5 : shop ? 5.0 : 7.0;
            float repeats = max(1.0,floor(bays/span+.5));
            bool balcony = vFacade.y >= 1.0;
            vec2 scale = vec2(repeats/bays,balcony?1.0:1.0/.88);
            // The upper galleries of each block sit directly above their
            // associated shop bays. Change neighbouring bays, not the building.
            float slot = frontage - 5.0;
            float unit = floor(vFacade.x*scale.x);
            if (shop) {
              float trade = mod(frontage-10.0+unit,3.0);
              slot += trade - mod(frontage-10.0,3.0);
              if (frontage>=34.0) slot+=3.0; // skip the original balcony row
              if (balcony) slot=arcadeRow?41.0+trade:hillside?44.0+mod(trade,2.0):46.0+mod(trade,2.0);
            } else if (gardenHouse) {
              slot = frontage+30.0+(balcony?3.0:0.0);
            } else if (balcony) slot = frontage < 8.0 ? 29.0 : frontage+22.0;
            vec2 tile = vec2(mod(slot,4.0),11.0-floor(slot/4.0));
            float u = fract(vFacade.x*scale.x);
            if(balcony && mod(floor(vFacade.y)+floor(seed*5.0),2.0)>0.5) u = 1.0-u;
            vec2 local = vec2(u,balcony ? uv.y : max(0.0,(vFacade.y-.12)*scale.y));
            vec2 atlas = vec2(.25,1.0/12.0);
            vec2 coord = (tile + clamp(local,vec2(.03,.06),vec2(.97,.94)))*atlas;
            vec3 front = textureGrad(streetPlate,coord,wallDx*scale*atlas,wallDy*scale*atlas).rgb;
            float amount = facadeDetail * (1.0-smoothstep(.11,.32,edge.y));
            // Leave a trace of each lot's underlying limewash in the pale
            // plaster, while keeping the window recesses and shop art rich.
            front *= mix(vec3(1.0),vec3(.6)+paint*.62,smoothstep(.25,.72,front.r));
            diffuseColor.rgb = mix(diffuseColor.rgb,front,amount);
            float signLight = shop ? mix(.32,.78,smoothstep(.60,.77,vFacade.y)) : .08;
            // Restrict apartment light to the dark recessed glazing behind the rail.
            float light = balcony ? occupied * .48 * (1.0-smoothstep(.11,.3,front.r)) * step(.38,uv.y)
              : dot(front,vec3(.3,.6,.1))*signLight;
            cityWindowLight = mix(cityWindowLight,light,amount);
          }
          // Keep the wall anchored when moving cameras suppress cast shadows.
          if(verandah&&!arch&&!colonial&&frontage<5.0&&fine>.0&&bayTint>=.23&&occlusion<.1){
            // One continuous painted concrete sunshade beneath the windows,
            // with a warm top edge and a cool reflected band below.
            float line=abs(uv.y-.205);
            float ledge=1.-smoothstep(.022,.044+edge.y,line);
            float under=1.-smoothstep(.014,.074+edge.y,abs(uv.y-.145));
            float lengthMask=smoothstep(.02,.115,min(uv.x,1.-uv.x));
            diffuseColor.rgb=mix(diffuseColor.rgb,paint*vec3(1.17,1.12,1.04),ledge*fine*lengthMask*.83);
            diffuseColor.rgb*=1.-under*fine*lengthMask*vec3(.32,.25,.15);
          }
          // Low masonry picks up light from the paving. Leave shop signs,
          // glazing, roofs and lit rooms to their own material treatments.
          if(!arcade && !shed && !ribbon && finish!=1.0){
            pavingBounce=(1.-smoothstep(.35,3.4,vFacade.y))*(1.-aperture)
              *resolved*facadeDetail*(1.-nightDetail);
          }
          float footing=1.0-smoothstep(0.0,.38,vFacade.y);
          float soffit=1.0-smoothstep(.04,.22,floors-vFacade.y);
          diffuseColor.rgb*=1.0-resolved*(footing*.47+soffit*.22);
        }
        ${architecturalEdges?`
          if (vFacade.z > .5) {
            vec2 pixel = max(fwidth(vFacade.xy),vec2(.009));
            float floors = floor(vFacade.w/8.0+.0001);
            float bays = floor(fract(vFacade.z)*1024.0+.5);
            float eave = edgeLine(floors-vFacade.y,pixel.y,.042);
            float jamb = edgeLine(min(vFacade.x,bays-vFacade.x),pixel.x,.033);
            float base = edgeLine(vFacade.y,pixel.y,.060);
            float stroke = max(eave,max(jamb*.94,base*.83))*(1.0-nightDetail*.57);
            // A narrow sunlit lip inset from the outer stroke.
            float lip=edgeLine(abs(floors-vFacade.y-.062),pixel.y,.024);
            diffuseColor.rgb *= 1.0 - vec3(.84,.79,.67)*stroke + vec3(.42,.38,.28)*lip*facadeDetail*(1.0-nightDetail);
          }
        `:''}
      `)
      // The illustrated material has already sampled world-space mineral
      // grain at this point. Use it for rain staining against the coping.
      .replace('#include <alphatest_fragment>', `
        #include <alphatest_fragment>
        if (vFacade.z < -.5 && facadeDetail > .0) {
          vec2 rim = min(vFacade.xy,1.0-vFacade.xy);
          vec2 px = max(fwidth(vFacade.xy),vec2(.0002));
          vec2 inset = rim/px;
          float distancePx = min(inset.x,inset.y);
          float coverage = (1.0-smoothstep(.085,.295,max(px.x,px.y)))*(.48+.52*facadeDetail);
          float lip = 1.0-smoothstep(.22,1.14,distancePx);
          float reveal = 1.0-smoothstep(.98,2.28,distancePx);
          float stain = 1.0-smoothstep(.024,.155,min(rim.x,rim.y));
          // Dry pencil strokes break into short marks at the edge of a wash.
          // Anchor to the roof, and filter thin marks before they can shimmer.
          float course = dot(vPaintPoint.xz,vec2(6.4,10.6))+.28*pigment.g;
          float pxWidth = fwidth(course);
          float hatch=(1.0-smoothstep(.03,.12+pxWidth*.45,abs(fract(course)-.5)))
            *(1.0-smoothstep(.18,.55,pxWidth))*smoothstep(-.10,.22,pigment.r);
          // A shallow run-off band at the parapet follows the building's
          // own UVs. Keep it off walls, tanks and surveyed roof materials.
          vec2 panelUv=vFacade.xy*vec2(4.,5.);
          vec2 joint=abs(fract(panelUv+.5)-.5);
          vec2 width=px*vec2(4.,5.);
          vec2 lines=1.-smoothstep(vec2(0.),width*.85,joint);
          float seam=max(lines.x,lines.y)*(1.-smoothstep(.066,.24,max(width.x,width.y)));
          float slabTint=fract(dot(floor(panelUv),vec2(.291,.673)))-.5;
          float pores=(.056*slabTint-.084*seam)*resolved;
          diffuseColor.rgb*=1.+pores*coverage*facadeDetail;
          float grime = stain*(.145+.20*pigment.b+.09*pigment.g)+hatch*(.12+.23*stain);
          float glint = (1.0-smoothstep(.0,1.2,abs(distancePx-1.7)))*smoothstep(-.2,.18,pigment.g);
          diffuseColor.rgb+=coverage*glint*vec3(.17,.126,.068)*paintDaylight;
          diffuseColor.rgb *= 1.0+coverage*((reveal-lip)*.55-grime*.72);
          diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.045,.053,.09),coverage*lip*.86);
        }
      `)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += windowTint*cityWindowLight*nightDetail;
      `);
  };
  material.customProgramCacheKey = () => `map-roof-facades:${architecturalEdges}:${!!roomTint}`;
  applyIllustratedMaterial(material,.84,'facade');
  return material;
}
