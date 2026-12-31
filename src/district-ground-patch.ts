import * as T from 'three';
import type { ArtDistrict } from './district-art-palette';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { TerrainField } from './terrain';
import { saidaniStepwellOpening } from './heritage-addition-places';
import survey from './district-ground-patches.json';
import waterfront from './land-paint-waterfront.png';
import oldCity from './land-paint-oldCity.png';
import raidurg from './land-paint-raidurg.png';

const fields=new Map(survey.map(entry=>[entry.key,entry]));
const images:Partial<Record<ArtDistrict,string>>={waterfront,oldCity,raidurg};

export async function createDistrictGroundPatch(area:ArtDistrict,terrain:TerrainField,coverage:SiteCoverage,signal:AbortSignal){
  const field=fields.get(area),image=images[area];
  if(!field||!image)return;
  const texture=await new T.TextureLoader().loadAsync(image);
  if(signal.aborted){texture.dispose();return;}
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  const [x,z]=field.origin,w=field.cell[0]*field.shape[0],d=field.cell[1]*field.shape[1];
  const [west,north,east,south]=terrain.bounds;
  const cellX=(east-west)/terrain.surfaceSegments,cellZ=(south-north)/terrain.surfaceSegments;
  const col=Math.floor((x-west)/cellX),row=Math.floor((z-north)/cellZ);
  const width=Math.ceil((x+w-west)/cellX)-col,depth=Math.ceil((z+d-north)/cellZ)-row;
  const geometry=new T.PlaneGeometry(width*cellX,depth*cellZ,width,depth);
  geometry.rotateX(-Math.PI/2);
  geometry.translate(west+(col+width/2)*cellX,0,north+(row+depth/2)*cellZ);
  const positions=geometry.getAttribute('position'),uv=geometry.getAttribute('uv');
  for(let i=0;i<positions.count;i++){
    const a=positions.getX(i),b=positions.getZ(i);
    positions.setY(i,terrain.sampleSurface(a,b)-.33);
    uv.setXY(i,(a-x)/w,1-(b-z)/d);
  }
  geometry.computeVertexNormals();geometry.computeBoundingSphere();
  const material=new T.MeshStandardMaterial({map:texture,roughness:1,transparent:true,depthWrite:false,opacity:.76});
  // The transparent paint floats above the terrain cut. Exclude the same
  // rotated opening here so it cannot tint or cover the steps below grade.
  const {center:[cx,cz],angle,length,width:wellWidth}=saidaniStepwellOpening;
  const c=Math.cos(angle),s=Math.sin(angle);
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      ${area==='waterfront'?`
        vec2 delta=(vMapUv-vec2(${(cx-x)/w},${1-(cz-z)/d}))*vec2(${w},-${d});
        vec2 well=mat2(${c},-${s},${s},${c})*delta;
        if(all(lessThan(abs(well),vec2(${length/2},${wellWidth/2})))) discard;
      `:''}
      vec2 edge=min(vMapUv,vec2(1.0)-vMapUv);
      diffuseColor.a*=smoothstep(0.0,.12,edge.x)*smoothstep(0.0,.12,edge.y);
    `);
  };
  material.customProgramCacheKey=()=>area==='waterfront'?'waterfront-ground-cut':'feathered-district-ground';
  applySiteCoverage(material,coverage,true);
  const mesh=new T.Mesh(geometry,material);
  mesh.name='Surveyed ground cover';
  return mesh;
}
