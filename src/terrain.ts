import * as T from 'three';
import { elevationSamples, unpackGzip } from './map-data.mjs';

type GroundOpening = {center:[number,number];angle:number;length:number;width:number;coverage:{value:number}};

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
const dataUrl=(name:string)=>`${import.meta.env.BASE_URL}data/${name.replace(/^\/?(?:data\/)?/,'')}`;

function paintGround(shader:Parameters<T.MeshStandardMaterial['onBeforeCompile']>[0]) {
  shader.vertexShader=shader.vertexShader
    .replace('#include <common>','#include <common>\nvarying vec2 terrainXZ;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nterrainXZ = position.xz;');
  shader.fragmentShader=shader.fragmentShader
    .replace('#include <common>',`#include <common>
      varying vec2 terrainXZ;
      float dryPigment(vec2 tile) {
        vec3 state = fract(tile.xyx * vec3(.1031, .11369, .13787));
        state += dot(state, state.yzx + 19.19);
        return fract((state.x + state.y) * state.z);
      }`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 fiber = mat2(.86,-.51,.51,.86) * terrainXZ * vec2(.72,2.4);
      vec2 inkPixel = fwidth(fiber);
      float grainWeight = 1.0 - smoothstep(.21,.76,max(inkPixel.x, inkPixel.y));
      if (grainWeight > .01) {
        float stain = dryPigment(floor(fiber));
        float bristle = 1.0 - smoothstep(.12,.30 + inkPixel.y * .19,
          abs(fract(fiber.y + (stain - .5) * .42) - .5));
        float pool = dryPigment(floor(fiber * vec2(.43,.67) + vec2(.17,.36)));
        float marks = .064 * (stain - .47) + .048 * (pool - .49)
          - .052 * bristle * smoothstep(.44,.91,stain);
        diffuseColor.rgb *= 1.0 + grainWeight * marks;
      }`);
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
    for(let row=0;row<this.surfaceSize;row++){
      const z=T.MathUtils.lerp(north,south,row/surfaceSegments);
      for(let col=0;col<this.surfaceSize;col++){
        const x=T.MathUtils.lerp(west,east,col/surfaceSegments);
        this.surfaceElevations[row*this.surfaceSize+col]=this.sample(x,z);
      }
    }
  }

  sample(x:number,z:number) {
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

  get surfaceSegments() {return this.surfaceSize-1;}

  get surfaceGrids():{bounds:TerrainField['bounds'];segments:number}[] {
    const grid={bounds:this.bounds,segments:this.surfaceSegments};
    return this.eastTerrain?[grid,...this.eastTerrain.surfaceGrids]:[grid];
  }

  makeGround(painting:T.Texture,openings:GroundOpening[]=[]) {
    const [west,north,east,south]=this.bounds;
    const result=new T.Group();
    result.name='Measured terrain';
    const grid=this.hasData?this.patchSegments:1;
    const divisions=this.hasData?this.patches:1;
    const width=(east-west)/divisions,depth=(south-north)/divisions;
    const paper=new T.Color('#ffffff'),granite=new T.Color('#b5b1a7');
    const shade=new T.Color();
    const normal=new T.Vector3();
    const material=new T.MeshStandardMaterial({map:painting,vertexColors:true,roughness:1});
    material.onBeforeCompile=paintGround;
    material.customProgramCacheKey=()=> 'terrain-dry-pigment';
    const insetMaterials=new Map<string,T.MeshStandardMaterial>();
    const groundAt=(x:number,z:number)=>{
      const local=openings.filter(({center,length,width})=>{
        const reach=Math.hypot(length,width)*.5;
        return Math.abs(center[0]-x)<=reach+(east-west)/divisions*.5&&Math.abs(center[1]-z)<=reach+depth*.5;
      });
      if(!local.length)return material;
      const key=local.map(o=>[...o.center,o.length,o.width,o.angle].join(',')).join('|');
      const cached=insetMaterials.get(key);
      if(cached)return cached;
      const inset=material.clone();
      inset.customProgramCacheKey=()=>`terrain-dry-pigment-opening-${key}`;
      inset.onBeforeCompile=shader=>{
        paintGround(shader);
        local.forEach((o,i)=>{shader.uniforms['openingCoverage'+i]=o.coverage;});
        shader.fragmentShader=shader.fragmentShader
          .replace('#include <common>','#include <common>\n'+local.map((_,i)=>`uniform float openingCoverage${i};`).join('\n'))
          .replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
            float openingThreshold = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))));
            ${local.map(({center:[cx,cz],length,width,angle},i)=>{
              const c=Math.cos(angle).toFixed(8),s=Math.sin(angle).toFixed(8);
              return `if (openingThreshold < openingCoverage${i}) {
                vec2 delta = terrainXZ - vec2(${cx.toFixed(5)}, ${cz.toFixed(5)});
                vec2 inset = mat2(${c}, -(${s}), ${s}, ${c}) * delta;
                if (all(lessThan(abs(inset),vec2(${(length/2).toFixed(5)},${(width/2).toFixed(5)})))) discard;
              }`;
            }).join('\n')}`);
      };
      insetMaterials.set(key,inset);
      return inset;
    };
    for(let row=0;row<divisions;row++)for(let col=0;col<divisions;col++){
      const geometry=new T.PlaneGeometry(width,depth,grid,grid);
      geometry.rotateX(-Math.PI/2);
      geometry.translate(west+(col+.5)*width,0,north+(row+.5)*depth);
      const vertices=geometry.getAttribute('position'),uv=geometry.getAttribute('uv'),normals=geometry.getAttribute('normal');
      const colors:number[]=[];
      for(let i=0;i<vertices.count;i++){
        const x=vertices.getX(i),z=vertices.getZ(i);
        const surfaceRow=row*grid+Math.floor(i/(grid+1)),surfaceCol=col*grid+i%(grid+1);
        const y=this.surfaceElevations[surfaceRow*this.surfaceSize+surfaceCol];
        vertices.setY(i,y-.36);
        uv.setXY(i,(x-west)/(east-west),1-(z-north)/(south-north));
        normal.set(this.sample(x-5,z)-this.sample(x+5,z),10,this.sample(x,z-5)-this.sample(x,z+5)).normalize();
        normals.setXYZ(i,normal.x,normal.y,normal.z);
        shade.copy(paper).lerp(granite,T.MathUtils.smoothstep(1-normal.y,.006,.14)*.64);
        colors.push(shade.r,shade.g,shade.b);
      }
      geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      geometry.computeBoundingSphere();
      result.add(new T.Mesh(geometry,groundAt(west+(col+.5)*width,north+(row+.5)*depth)));
    }
    return result;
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
  const result=await fetch(dataUrl(file)+query,{signal:signal??AbortSignal.timeout(8000)});
  if(!result.ok)throw new Error(`Terrain metadata: ${result.status}`);
  const meta=await result.json() as TerrainMetadata;
  if(!Number.isInteger(meta.width)||meta.width<2||meta.width>4096||!Number.isInteger(meta.height)||meta.height<2||meta.height>4096||!meta.demUrl)throw new Error('Invalid terrain metadata.');
  const grid=await fetch(dataUrl(meta.demUrl)+query,{signal:signal??AbortSignal.timeout(12000)});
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
