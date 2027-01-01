import { fetchMap, mapAsset } from './map-assets.ts';
import * as T from 'three';
import { elevationSamples, unpackGzip } from './map-data.mjs';
import { gradeMapColor, grassPigment, paintPlate } from './illustrated-material';
import { pahadiTerrain } from './pahadi-terrain';
import { gudimalkapurTerrain } from './gudimalkapur-terrain';

type GroundOpening = {center:[number,number];angle:number;length:number;width:number;coverage:{value:number};
  profile?:{along:number;low:number;high:number}[]};

interface TerrainMetadata {
  width:number;
  height:number;
  xMin:number;
  xMax:number;
  zMin:number;
  zMax:number;
  elevationOffsetMeters:number;
  elevationUnitMeters:number;
  demUrl:string;
  demEncoding?:'delta-gzip';
  demSource:string;
}

const ELEVATION_DATUM_METRES=540;
const RELIEF=1.65;
const GROUND_PATCHES=8;
const PATCH_SEGMENTS=64;
const dataUrl=(name:string)=>mapAsset('data/'+name.replace(/^\/?(?:data\/)?/,''));

function paintGround(shader:Parameters<T.MeshStandardMaterial['onBeforeCompile']>[0]) {
  gradeMapColor(shader);
  shader.uniforms.grassPigment={value:grassPigment};
  shader.uniforms.terrainPigment={value:paintPlate()};
  shader.vertexShader=shader.vertexShader
    .replace('#include <common>',`#include <common>
      varying vec2 terrainXZ;
      varying vec2 contourHeightSlope;`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>
      terrainXZ = position.xz;
      contourHeightSlope = vec2((position.y + .36) / 3.30, 1.0 - normal.y);`);
  shader.fragmentShader=shader.fragmentShader
    .replace('#include <common>',`#include <common>
      varying vec2 terrainXZ;
      varying vec2 contourHeightSlope;
      uniform vec3 grassPigment;
      uniform sampler2D terrainPigment;`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 fiber = mat2(.86,-.51,.51,.86) * terrainXZ;
      vec2 wash = texture2D(terrainPigment, fiber * vec2(.013,.029)).ga - .5;
      vec3 tooth = texture2D(terrainPigment, fiber * vec2(.37,.88)).rgb - .5;
      float grainWidth = length(fwidth(fiber * vec2(.37,.88)));
      float medium = 1.0 - smoothstep(.24,.65,grainWidth);
      float groundWash = wash.x*.19 + wash.y*.10 + medium*(tooth.x*.08 + tooth.z*.07);
      float slope = smoothstep(.006,.13,contourHeightSlope.y);
      float height = contourHeightSlope.x;
      float styleWidth = fwidth(height);
      float line = 1.0 - smoothstep(.012, .026 + styleWidth*.66, abs(fract(height+.5)-.5));
      float visibleLine = (1.0 - smoothstep(.14,.44,styleWidth)) * slope * line;
      // A heavier stroke every third contour carries the real relief into the overview.
      float indexLevel = height/3.0;
      float indexWidth = fwidth(indexLevel);
      float indexLine = 1.0 - smoothstep(.009,.019 + indexWidth*.57,abs(fract(indexLevel+.5)-.5));
      float visibleIndex = indexLine * (1.0 - smoothstep(.065,.34,indexWidth))
        * smoothstep(.002,.038,contourHeightSlope.y);
      // Keep sandstone in exposed soil and a little cool green under the canopy.
      vec3 terrainColor = diffuseColor.rgb;
      float vegetation = smoothstep(.025,.12,terrainColor.g-terrainColor.r);
      vec3 coverColor = terrainColor * mix(vec3(.90,.93,.97),vec3(.74,.99,.96),vegetation);
      // Preserve exposed soil and dark woodland. Carry the same grass hue
      // as the site meshes through the softer outer verge, even after sunset.
      vec3 stone = mix(terrainColor,vec3(.775,.669,.529),.35);
      float grass = vegetation * smoothstep(.12,.26,terrainColor.g);
      vec3 lawn = mix(coverColor,grassPigment*coverColor.g,.88*grass);
      diffuseColor.rgb = mix(lawn,mix(stone,lawn*1.12,vegetation),mapDaylight);
      vec3 rockWash = mix(vec3(1.009,1.007,1.001),vec3(.965,.950,.943),slope);
      float highGround = smoothstep(.8,8.0,height);
      rockWash *= mix(vec3(1.0),vec3(1.01,1.0,.995),highGround);
      vec2 moulaRock = (terrainXZ-vec2(973.0,-708.0))/vec2(21.0,30.0);
      vec2 pahadiRock = (terrainXZ-vec2(75.0,1531.0))/vec2(18.5,13.0);
      float rockCoverage = 1.0-smoothstep(.50,1.10,min(dot(moulaRock,moulaRock),dot(pahadiRock,pahadiRock)));
      float graniteShade = 0.0;
      if(rockCoverage>.001){
        // Cross-grain in the exposed slabs. Fade the regular contour strokes into the rock.
        vec2 slab = mat2(.91,-.41,.41,.91)*terrainXZ;
        vec2 layers = texture2D(terrainPigment,slab*vec2(.032,.122)).rg-.5;
        float seam = smoothstep(.12,.43,layers.x+layers.y*.20);
        graniteShade = rockCoverage*(layers.y*.22 + tooth.x*.11 - seam*.09);
      }
      // Dashes of dry pigment follow the grain. Break the stroke into
      // small groups so blank ground between houses reads as washes of ink.
      float streetScale=1.-smoothstep(.012,.047,grainWidth);
      if(streetScale>0.){
        vec2 brush=texture2D(terrainPigment, fiber*vec2(.039,.092)).gb-.5;
        float mark=fract((fiber.y+fiber.x*.32)*12.+tooth.y*.44+brush.x);
        float nib=smoothstep(.62,.93,mark)*smoothstep(.09,.31,brush.x+tooth.z*.44);
        float salt=smoothstep(.23,.48,tooth.z-tooth.x*.32)*smoothstep(.11,.27,-brush.x);
        diffuseColor.rgb*=1.+streetScale*(brush.y*vec3(.20,.13,.08)+.11*brush.x-.085*nib+.13*salt);
      }
      float contourStrength = 1.0-.76*rockCoverage;
      // Paint dry tips and deeper green clumps only on the land-cover greens.
      // Reuse the ground's filtered grain so the tufts fade before they alias.
      float cover = vegetation * (1.0-rockCoverage) * (1.0-smoothstep(.04,.19,grainWidth));
      float clump = smoothstep(-.24,.21,tooth.y + tooth.x*.44 + wash.x*.52) - .5;
      diffuseColor.rgb *= 1.0 + cover * (clump*vec3(.24,.16,.09) + tooth.z*.10);
      diffuseColor.rgb *= rockWash * (1.0 + groundWash*.48 + graniteShade
        - max(visibleLine*.16,visibleIndex*.24)*contourStrength);`);
}

type GroundStrip={
  frame:T.Vector4;
  interval:T.Vector4;
  edges:T.Vector4;
  coverage:GroundOpening['coverage'];
  bounds:T.Vector4;
};

function groundOpeningStrips({center:[x,z],angle,length,width,profile,coverage}:GroundOpening) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const reach=Math.max(Math.hypot(length,width)*.5,...(profile??[]).map(({along,low,high})=>
    Math.hypot(along,Math.max(Math.abs(low),Math.abs(high)))));
  const frame=new T.Vector4(x,z,c,s);
  const bounds=new T.Vector4(x-reach,z-reach,x+reach,z+reach);
  const strip=(alongMin:number,alongMax:number,profiled:boolean,edges:T.Vector4):GroundStrip=>({
    frame,interval:new T.Vector4(alongMin,alongMax,0,Number(profiled)),edges,coverage,bounds,
  });
  const strips=profile?profile.slice(1).map((b,i)=>{
    const a=profile[i];
    return strip(a.along,b.along,true,new T.Vector4(a.low,a.high,b.low,b.high));
  }):[strip(-length*.5,length*.5,false,new T.Vector4(-width*.5,width*.5,0,0))];
  return {x,z,reach,strips};
}

function materialWithOpenings(base:T.MeshStandardMaterial,strips:GroundStrip[],capacity:number) {
  const material=base.clone();
  const bounds=new T.Vector4(Infinity,Infinity,-Infinity,-Infinity);
  const values=new Float32Array(capacity*12);
  for(const [index,strip] of strips.entries()){
    const {frame,interval,edges,bounds:cutBounds}=strip,offset=index*12;
    frame.toArray(values,offset);
    interval.toArray(values,offset+4);
    edges.toArray(values,offset+8);
    bounds.x=Math.min(bounds.x,cutBounds.x);
    bounds.y=Math.min(bounds.y,cutBounds.y);
    bounds.z=Math.max(bounds.z,cutBounds.z);
    bounds.w=Math.max(bounds.w,cutBounds.w);
  }
  material.onBeforeRender=()=>{
    for(let i=0;i<strips.length;i++)values[i*12+6]=strips[i].coverage.value;
  };
  material.customProgramCacheKey=()=>`terrain-pigment-cutaways-${capacity}`;
  material.onBeforeCompile=shader=>{
    paintGround(shader);
    shader.uniforms.terrainOpeningBounds={value:bounds};
    shader.uniforms.terrainOpeningCount={value:strips.length};
    shader.uniforms.terrainOpeningData={value:values};
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>
        uniform vec4 terrainOpeningBounds;
        uniform int terrainOpeningCount;
        uniform vec4 terrainOpeningData[${capacity*3}];`)
      .replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
        if (all(greaterThanEqual(terrainXZ,terrainOpeningBounds.xy)) &&
            all(lessThanEqual(terrainXZ,terrainOpeningBounds.zw))) {
          float threshold = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056,.00583715))));
          for (int i = 0; i < terrainOpeningCount; ++i) {
            vec4 interval = terrainOpeningData[i*3+1];
            if (threshold >= interval.z) continue;
            vec4 frame = terrainOpeningData[i*3];
            vec2 inset = mat2(frame.z,-frame.w,frame.w,frame.z) * (terrainXZ-frame.xy);
            if (inset.x < interval.x || inset.x > interval.y) continue;
            vec4 edges = terrainOpeningData[i*3+2];
            if (interval.w > 0.5) {
              vec2 sides = mix(edges.xy,edges.zw,(inset.x-interval.x)/(interval.y-interval.x));
              if (inset.y > sides.x && inset.y < sides.y) discard;
            } else if (inset.x > interval.x && inset.x < interval.y &&
                       inset.y > edges.x && inset.y < edges.y) discard;
          }
        }`);
  };
  return material;
}

export class TerrainField {
  readonly datumMetres=ELEVATION_DATUM_METRES;
  readonly relief=RELIEF;
  readonly bounds:[number,number,number,number];
  readonly elevationRange:[number,number]=[0,0];
  readonly source:string;
  readonly hasData:boolean;
  private readonly columns:number;
  private readonly rows:number;
  private readonly surfaceSize:number;
  private readonly surfaceElevations:Float32Array;
  private elevations:Float32Array;
  private readonly refinements:(ReturnType<typeof pahadiTerrain> & {name:string})[]=[];

  constructor(meta?:TerrainMetadata,raw?:ArrayBuffer,private patches=GROUND_PATCHES,private patchSegments=PATCH_SEGMENTS,private eastTerrain?:TerrainField) {
    this.hasData=Boolean(meta&&raw);
    this.bounds=meta?[meta.xMin,meta.zMin,meta.xMax,meta.zMax]:[-2640,-2520,2640,2520];
    this.source=meta?.demSource??'';
    this.columns=meta?.width??2;
    this.rows=meta?.height??2;
    this.elevations=new Float32Array(this.columns*this.rows);
    const surfaceSegments=this.hasData?this.patches*this.patchSegments:1;
    this.surfaceSize=surfaceSegments+1;
    this.surfaceElevations=new Float32Array(this.surfaceSize*this.surfaceSize);
    if(!meta||!raw)return;
    const samples=elevationSamples(raw,this.columns,this.rows,meta.demEncoding);
    for(let i=0;i<this.elevations.length;i++){
      const elevation=meta.elevationOffsetMeters+meta.elevationUnitMeters*samples[i];
      const height=this.elevations[i]=(elevation-this.datumMetres)*this.relief/10;
      this.elevationRange[0]=Math.min(this.elevationRange[0],height);
      this.elevationRange[1]=Math.max(this.elevationRange[1],height);
    }
    const [west,north,east,south]=this.bounds;
    if(west===-2640&&north===-2520&&east===2640&&south===2520&&this.columns===1025&&this.rows===1025){
      // Copernicus records the RGIA roof as a hill. Connect the exposed pavement
      // samples on either side before deriving both the rendered mesh and apron.
      // The first row crosses the landside canopy, the others the terminal hall.
      for(let row=893;row<=897;row++){
        const left=row*this.columns+(row===893?435:436);
        const right=row*this.columns+(row===893?442:444);
        for(let i=left+1;i<right;i++){
          this.elevations[i]=T.MathUtils.lerp(this.elevations[left],this.elevations[right],(i-left)/(right-left));
        }
      }
    }
    // On the mainland every surface vertex coincides with a DEM sample.
    // Keep interpolating on unaligned grids and at extension seams.
    const stepX=(this.columns-1)/surfaceSegments,stepZ=(this.rows-1)/surfaceSegments;
    const aligned=!this.eastTerrain&&Number.isInteger(stepX)&&Number.isInteger(stepZ);
    for(let row=0;row<this.surfaceSize;row++){
      const z=T.MathUtils.lerp(north,south,row/surfaceSegments);
      for(let col=0;col<this.surfaceSize;col++){
        const x=T.MathUtils.lerp(west,east,col/surfaceSegments);
        this.surfaceElevations[row*this.surfaceSize+col]=aligned?this.elevations[row*stepZ*this.columns+col*stepX]:this.sampleGrid(x,z);
      }
    }
    if(west===-2640&&north===-2520&&east===2640&&south===2520&&surfaceSegments===512){
      const original=(x:number,z:number)=>this.sampleSurface(x,z);
      this.refinements.push(
        {...pahadiTerrain(original,this.relief),name:'Pahadi Shareef relief'},
        gudimalkapurTerrain(original),
      );
    }
  }

  private refinementAt(x:number,z:number) {
    for(const patch of this.refinements)if(patch.contains(x,z))return patch;
  }

  sample(x:number,z:number) {
    const patch=this.refinementAt(x,z);
    if(patch)return patch.sample(x,z);
    return this.sampleGrid(x,z);
  }

  private sampleGrid(x:number,z:number){
    const [west,north,east,south]=this.bounds;
    if(this.eastTerrain&&x>=east)return this.eastTerrain.sampleSurface(x,z);
    const u=T.MathUtils.clamp((x-west)/(east-west),0,1)*(this.columns-1);
    const v=T.MathUtils.clamp((z-north)/(south-north),0,1)*(this.rows-1);
    const i=Math.min(this.columns-2,Math.floor(u)),j=Math.min(this.rows-2,Math.floor(v));
    const index=j*this.columns+i;
    const top=T.MathUtils.lerp(this.elevations[index],this.elevations[index+1],u-i);
    const bottom=T.MathUtils.lerp(this.elevations[index+this.columns],this.elevations[index+this.columns+1],u-i);
    const height=T.MathUtils.lerp(top,bottom,v-j);
    if(!this.eastTerrain||x<east-65)return height;
    return T.MathUtils.lerp(height,this.eastTerrain.sampleSurface(east,z),
      T.MathUtils.smoothstep(x,east-65,east));
  }

  elevationMetres(x:number,z:number) {
    return this.datumMetres+this.sample(x,z)*10/this.relief;
  }

  /** Interpolate the displayed ground triangles, before the offset that leaves room for overlays. */
  sampleSurface(x:number,z:number):number {
    const patch=this.refinementAt(x,z);
    if(patch)return patch.sample(x,z);
    const [west,north,east,south]=this.bounds;
    if(this.eastTerrain&&x>=east)return this.eastTerrain.sampleSurface(x,z);
    const segments=this.surfaceSize-1;
    const u=T.MathUtils.clamp((x-west)/(east-west),0,1)*segments;
    const v=T.MathUtils.clamp((z-north)/(south-north),0,1)*segments;
    const i=Math.min(segments-1,Math.floor(u)),j=Math.min(segments-1,Math.floor(v));
    const dx=u-i,dz=v-j,index=j*this.surfaceSize+i;
    const a=this.surfaceElevations[index],b=this.surfaceElevations[index+1];
    const c=this.surfaceElevations[index+this.surfaceSize],d=this.surfaceElevations[index+this.surfaceSize+1];
    return dx+dz<=1?a+(b-a)*dx+(c-a)*dz:d+(c-d)*(1-dx)+(b-d)*(1-dz);
  }

  // Reuse the wall samples while fitting a level roof. Survey elevations can
  // differ substantially from the triangles used for roads and landscaping.
  buildingRoof(points:readonly number[][],ground:number,height:number,floors:number[],lift=.21,embed=.05){
    let crest=ground;
    for(let i=0;i<points.length;i++){
      const [x,z]=points[i],base=this.sampleSurface(x,z);
      floors[i]=base-embed;
      crest=Math.max(crest,base);
      const next=points[i+1]??points[0],dx=next[0]-x,dz=next[1]-z;
      // A long industrial wall may cross a ridge between its endpoints.
      if(dx*dx+dz*dz>4){
        const steps=Math.ceil(Math.sqrt(dx*dx+dz*dz)/2);
        for(let j=1;j<steps;j++)crest=Math.max(crest,this.sampleSurface(x+dx*j/steps,z+dz*j/steps));
      }
    }
    // Keep the normal skyline on slopes unless the uphill side loses its
    // ground storey. Do not add the entire rise to tall buildings.
    return Math.max(ground+height+lift,crest+Math.min(height+lift,.44));
  }

  get surfaceSegments() {return this.surfaceSize-1;}

  get surfaceGrids():{bounds:TerrainField['bounds'];segments:number;exclusions?:TerrainField['bounds'][]}[] {
    const grids=[
      {bounds:this.bounds,segments:this.surfaceSegments,exclusions:this.refinements.map(patch=>patch.bounds)},
      ...this.refinements.map(({bounds,segments})=>({bounds,segments})),
    ];
    return this.eastTerrain?[...grids,...this.eastTerrain.surfaceGrids]:grids;
  }

  makeGround(painting:T.Texture,openings:GroundOpening[]=[]) {
    const result=new T.Group();
    // The initial mainland is required for the first draw.
    for(const _ of this.groundPatches(result,painting,openings)){/* build synchronously */}
    return result;
  }

  *groundPatches(result:T.Group,painting:T.Texture,openings:GroundOpening[]=[]):Generator<void> {
    const [west,north,east,south]=this.bounds;
    result.name='Measured terrain';
    const grid=this.hasData?this.patchSegments:1;
    const divisions=this.hasData?this.patches:1;
    const width=(east-west)/divisions,depth=(south-north)/divisions;
    const stride=grid+1,count=stride*stride;
    const indices=count>65536?new Uint32Array(grid*grid*6):new Uint16Array(grid*grid*6);
    let triangle=0;
    for(let row=0;row<grid;row++)for(let col=0;col<grid;col++){
      const northWest=row*stride+col,southWest=northWest+stride;
      indices[triangle++]=northWest;
      indices[triangle++]=southWest;
      indices[triangle++]=northWest+1;
      indices[triangle++]=southWest;
      indices[triangle++]=southWest+1;
      indices[triangle++]=northWest+1;
    }
    // Every patch has the same triangles. Build the attributes in world space in one pass.
    const index=new T.BufferAttribute(indices,1);
    const paper=new T.Color('#ffffff'),granite=new T.Color('#b5b3ab');
    const shade=new T.Color();
    const normal=new T.Vector3();
    const material=new T.MeshStandardMaterial({map:painting,vertexColors:true,roughness:1});
    material.onBeforeCompile=paintGround;
    material.customProgramCacheKey=()=> 'terrain-pigment-contours';
    // Centered differences on aligned terrain vary along one axis at a
    // time. Reuse the offsets for the 5-unit probes across the entire grid.
    const stepX=(this.columns-1)/(grid*divisions),stepZ=(this.rows-1)/(grid*divisions);
    const aligned=this.hasData&&!this.eastTerrain&&Number.isInteger(stepX)&&Number.isInteger(stepZ);
    const dx=5*(this.columns-1)/(east-west),dz=5*(this.rows-1)/(south-north);
    const ix0=Math.floor(dx),iz0=Math.floor(dz),samples=this.elevations;
    const cuts=openings.map(groundOpeningStrips);
    const patchCuts=Array.from({length:divisions*divisions},(_,patch)=>{
      const x=west+(patch%divisions+.5)*width,z=north+(Math.floor(patch/divisions)+.5)*depth;
      return cuts.flatMap(cut=>Math.abs(cut.x-x)<=cut.reach+width*.5&&Math.abs(cut.z-z)<=cut.reach+depth*.5
        ?cut.strips:[]);
    });
    // Match shader code across all patches so rotating into a new opening
    // uploads only its coordinates and coverage to the already linked program.
    const openingCapacity=Math.max(...patchCuts.map(strips=>strips.length));
    const cutMaterials=patchCuts.map(strips=>strips.length
      ?materialWithOpenings(material,strips,openingCapacity):material);
    // Keep the tight vertex loop outside the generator's suspension points.
    const addPatch=(row:number,col:number)=>{
      const centerX=west+(col+.5)*width,centerZ=north+(row+.5)*depth;
      // Each normal samples four points up to five units beyond its patch.
      // Only run the detailed hill tests where that expanded area can meet one.
      const refined=this.refinements.some(({bounds:[l,t,r,b]})=>
        l<=centerX+width*.5+5.01&&r>=centerX-width*.5-5.01&&t<=centerZ+depth*.5+5.01&&b>=centerZ-depth*.5-5.01);
      const geometry=new T.BufferGeometry();
      const vertices=new Float32Array(count*3),normals=new Float32Array(count*3);
      const uv=new Float32Array(count*2),colors=new Float32Array(count*3);
      let minY=Infinity,maxY=-Infinity;
      for(let iz=0;iz<stride;iz++){
        const z=Math.fround(Math.fround(iz*(depth/grid)-depth*.5)+centerZ);
        const v=1-(z-north)/(south-north);
        const surfaceRow=(row*grid+iz)*this.surfaceSize+col*grid;
        for(let ix=0;ix<stride;ix++){
          const x=Math.fround(Math.fround(ix*(width/grid)-width*.5)+centerX);
          const vertex=iz*stride+ix,position=vertex*3;
          vertices[position]=x;
          vertices[position+1]=this.surfaceElevations[surfaceRow+ix]-.36;
          minY=Math.min(minY,vertices[position+1]);maxY=Math.max(maxY,vertices[position+1]);
          vertices[position+2]=z;
          uv[vertex*2]=(x-west)/(east-west);
          uv[vertex*2+1]=v;
          if(refined)normal.set(this.sample(x-5,z)-this.sample(x+5,z),10,this.sample(x,z-5)-this.sample(x,z+5));
          else if(aligned&&x-west>5&&east-x>5&&z-north>5&&south-z>5){
            const at=(row*grid+iz)*stepZ*this.columns+(col*grid+ix)*stepX;
            const l=at-ix0,r=at+ix0,t=at-iz0*this.columns,b=at+iz0*this.columns;
            normal.set(
              T.MathUtils.lerp(samples[l],samples[l-1],dx-ix0)-T.MathUtils.lerp(samples[r],samples[r+1],dx-ix0),
              10,
              T.MathUtils.lerp(samples[t],samples[t-this.columns],dz-iz0)-T.MathUtils.lerp(samples[b],samples[b+this.columns],dz-iz0));
          }else normal.set(this.sampleGrid(x-5,z)-this.sampleGrid(x+5,z),10,this.sampleGrid(x,z-5)-this.sampleGrid(x,z+5));
          normal.normalize();
          normals[position]=normal.x;normals[position+1]=normal.y;normals[position+2]=normal.z;
          const tint=T.MathUtils.smoothstep(1-normal.y,.006,.14)*.64;
          colors[position]=1+(granite.r-1)*tint;
          colors[position+1]=1+(granite.g-1)*tint;
          colors[position+2]=1+(granite.b-1)*tint;
        }
      }
      const patches=this.refinements.filter(patch=>patch.bounds[0]<centerX+width*.5&&patch.bounds[2]>centerX-width*.5&&
        patch.bounds[1]<centerZ+depth*.5&&patch.bounds[3]>centerZ-depth*.5);
      if(patches.length){
        const kept:number[]=[];
        for(let row=0;row<grid;row++)for(let col=0;col<grid;col++){
          const vertex=(row*stride+col)*3;
          const x=(vertices[vertex]+vertices[vertex+3])*.5;
          const z=(vertices[vertex+2]+vertices[vertex+stride*3+2])*.5;
          if(patches.some(patch=>patch.contains(x,z)))continue;
          const cell=(row*grid+col)*6;
          for(let i=0;i<6;i++)kept.push(indices[cell+i]);
        }
        geometry.setIndex(kept);
      }else geometry.setIndex(index);
      geometry.setAttribute('position',new T.BufferAttribute(vertices,3));
      geometry.setAttribute('normal',new T.BufferAttribute(normals,3));
      geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
      geometry.setAttribute('color',new T.BufferAttribute(colors,3));
      // The grid spans its corners exactly. Reuse the measured height range
      // for conservative culling instead of scanning all positions twice.
      geometry.boundingBox=new T.Box3(new T.Vector3(vertices[0],minY,vertices[2]),
        new T.Vector3(vertices[vertices.length-3],maxY,vertices[vertices.length-1]));
      geometry.boundingSphere=geometry.boundingBox.getBoundingSphere(new T.Sphere());
      const surface=cutMaterials[row*divisions+col];
      const mesh=new T.Mesh(geometry,surface);
      if(surface!==material)mesh.name='Terrain cutaway';
      result.add(mesh);
    };
    for(let row=0;row<divisions;row++)for(let col=0;col<divisions;col++){
      addPatch(row,col);
      yield;
    }
    for(const patch of this.refinements){
      const [left,top,right,bottom]=patch.bounds;
      const columns=patch.segments+1,vertices:number[]=[],normals:number[]=[],uv:number[]=[],colors:number[]=[],faces:number[]=[];
      for(let row=0;row<columns;row++)for(let col=0;col<columns;col++){
        const x=T.MathUtils.lerp(left,right,col/patch.segments),z=T.MathUtils.lerp(top,bottom,row/patch.segments);
        const at=row*columns+col;
        vertices.push(x,patch.heights[at]-.36,z);
        uv.push((x-west)/(east-west),1-(z-north)/(south-north));
        normal.set(this.sampleSurface(x-1.5,z)-this.sampleSurface(x+1.5,z),3,
          this.sampleSurface(x,z-1.5)-this.sampleSurface(x,z+1.5)).normalize();
        normals.push(normal.x,normal.y,normal.z);
        shade.copy(paper).lerp(granite,T.MathUtils.smoothstep(1-normal.y,.006,.14)*.64);
        colors.push(shade.r,shade.g,shade.b);
        if(row<patch.segments&&col<patch.segments)faces.push(at,at+columns,at+1,at+columns,at+columns+1,at+1);
      }
      const geometry=new T.BufferGeometry();
      geometry.setIndex(faces);
      geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
      geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      geometry.computeBoundingSphere();
      const mesh=new T.Mesh(geometry,material);
      mesh.name=patch.name;
      result.add(mesh);
      yield;
    }
  }

  // Map surface vertices use projected world X/Z, so the same sampler serves every layer.
  drape(geometry:T.BufferGeometry,offset=0) {
    if(!this.hasData)return;
    const positions=geometry.getAttribute('position');
    for(let i=0;i<positions.count;i++){
      const x=positions.getX(i),z=positions.getZ(i);
      positions.setY(i,positions.getY(i)+this.sample(x,z)+offset);
    }
    positions.needsUpdate=true;
    geometry.computeVertexNormals();geometry.computeBoundingSphere();
  }

  drapeSurfaces(group:T.Group,offset=0) {
    group.traverse(object=>{
      if(object instanceof T.Mesh&&!(object instanceof T.InstancedMesh))this.drape(object.geometry,offset);
    });
  }
}

export async function loadTerrainField(file:string,signal?:AbortSignal,patches=GROUND_PATCHES,segments=PATCH_SEGMENTS,eastTerrain?:TerrainField,query='') {
  const result=await fetchMap(dataUrl(file)+query,{signal:signal??AbortSignal.timeout(8000)});
  if(!result.ok)throw new Error(`Terrain metadata: ${result.status}`);
  const meta=await result.json() as TerrainMetadata;
  if(!Number.isInteger(meta.width)||meta.width<2||meta.width>4096||!Number.isInteger(meta.height)||meta.height<2||meta.height>4096||!meta.demUrl)throw new Error('Invalid terrain metadata.');
  const grid=await fetchMap(dataUrl(meta.demUrl)+query,{signal:signal??AbortSignal.timeout(12000)});
  if(!grid.ok)throw new Error(`Terrain grid: ${grid.status}`);
  const data=meta.demEncoding==='delta-gzip'?await unpackGzip(grid):grid;
  return new TerrainField(meta,await data.arrayBuffer(),patches,segments,eastTerrain);
}

export async function loadTerrain() {
  try {
    return await loadTerrainField('terrain.json');
  }catch(error) {
    console.warn('Measured elevation is unavailable.',error);
    return new TerrainField();
  }
}
