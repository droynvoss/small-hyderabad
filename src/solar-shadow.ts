import * as T from 'three';
import type { TerrainField } from './terrain';

export type SolarShadowBatch={positions:number[];projection:number[];indices?:number[]};
export type SolarShadowUniforms={offset:{value:T.Vector2};strength:{value:number}};

const lift=.023;
const maxReach=22;
const tipOpacity=.66;

function shadowRing(points:number[][],pad:number) {
  const ring=points.filter(([x,z],i)=>!i||(x!==points[i-1][0]||z!==points[i-1][1])&&
    (i!==points.length-1||x!==points[0][0]||z!==points[0][1]));
  if(!pad||ring.length<3)return ring;
  const x=ring.reduce((sum,p)=>sum+p[0],0)/ring.length;
  const z=ring.reduce((sum,p)=>sum+p[1],0)/ring.length;
  return ring.map(([px,pz])=>{
    const dx=px-x,dz=pz-z,length=Math.hypot(dx,dz);
    if(length<.001)return [px,pz];
    const scale=Math.max(-.2,pad/length);
    return [px+dx*scale,pz+dz*scale];
  });
}

export function appendSolarShadow(out:SolarShadowBatch,points:number[][],height:number,holes:number[][][]=[],pad=0) {
  const roof=shadowRing(points,pad);
  if(roof.length<3||height<=0)return;
  const voids=holes.map(ring=>shadowRing(ring,-pad)).filter(ring=>ring.length>=3);
  const vectors=(ring:number[][])=>ring.map(([x,z])=>new T.Vector2(x,z));
  const faces=T.ShapeUtils.triangulateShape(vectors(roof),voids.map(vectors));
  if(!faces.length)return;
  const indices = out.indices ??= [];
  const start=out.positions.length/3;
  for(const [a,b,c] of faces)indices.push(start+a*2+1,start+c*2+1,start+b*2+1);

  // The up-sun edges connect the roof projection to the walls. Back-face
  // culling removes the opposite strip before it can darken the same ground.
  for(const [i,ring] of [roof,...voids].entries()){
    const base=out.positions.length/3;
    let area=0;
    for(let j=0;j<ring.length;j++){
      const a=ring[j],b=ring[(j+1)%ring.length];
      area+=a[0]*b[1]-b[0]*a[1];
      out.positions.push(a[0],lift,a[1],a[0],lift,a[1]);
      out.projection.push(0,1,height,tipOpacity);
    }
    const reverse=(area<0)!==(i>0);
    for(let j=0;j<ring.length;j++){
      const a=base+j*2,b=base+((j+1)%ring.length)*2;
      const u=reverse?b:a,v=reverse?a:b;
      indices.push(u,u+1,v+1,u,v+1,v);
    }
  }
}

export function* buildSolarShadowGeometry(out:SolarShadowBatch,terrain:TerrainField) {
  const geometry=new T.BufferGeometry();
  const positions=new T.Float32BufferAttribute(out.positions,3);
  const slopes=new Float32Array(positions.count*2);
  const cells=new Map<number,[number,number]>();
  const cell=6,sampleStep=3;
  if(terrain.hasData){
    for(let i=0;i<positions.count;i+=2){
      if(i&&i%1024===0)yield;
      const x=positions.getX(i),z=positions.getZ(i);
      const y=positions.getY(i)+terrain.sampleSurface(x,z);
      positions.setY(i,y);
      positions.setY(i+1,y);
      const col=Math.floor(x/cell),row=Math.floor(z/cell),key=col+row*4096;
      let slope=cells.get(key);
      if(!slope){
        const cx=(col+.5)*cell,cz=(row+.5)*cell;
        slope=[
          (terrain.sampleSurface(cx+sampleStep,cz)-terrain.sampleSurface(cx-sampleStep,cz))/(2*sampleStep),
          (terrain.sampleSurface(cx,cz+sampleStep)-terrain.sampleSurface(cx,cz-sampleStep))/(2*sampleStep),
        ];
        cells.set(key,slope);
      }
      slopes.set(slope,i*2);
      slopes.set(slope,i*2+2);
    }
  }
  geometry.setAttribute('position',positions);
  if(out.indices)geometry.setIndex(out.indices);
  geometry.setAttribute('shadowVertex',new T.Float32BufferAttribute(out.projection,2));
  geometry.setAttribute('shadowSlope',new T.BufferAttribute(slopes,2));
  geometry.computeBoundingSphere();
  geometry.boundingSphere!.radius+=maxReach*1.25;
  return geometry;
}

export function createSolarShadowMaterial(uniforms:SolarShadowUniforms) {
  const shade=new T.MeshBasicMaterial({color:'#263055',transparent:true,depthWrite:false,toneMapped:false});
  shade.customProgramCacheKey=()=> 'solar-cast-shadow';
  shade.onBeforeCompile=shader=>{
    shader.uniforms.shadowOffset=uniforms.offset;
    shader.uniforms.shadowStrength=uniforms.strength;
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      uniform vec2 shadowOffset;
      attribute vec2 shadowVertex;
      attribute vec2 shadowSlope;
      varying float solarShadowOpacity;`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        float lengthFactor = max(.6, 1.0 + dot(shadowSlope, shadowOffset));
        vec2 shift = shadowOffset * shadowVertex.x / lengthFactor;
        float reach = ${maxReach.toFixed(1)} / (1.0 + length(shadowSlope));
        shift *= min(1.0, reach / max(.001, length(shift)));
        transformed.xz += shift;
        transformed.y += dot(shadowSlope, shift);
        solarShadowOpacity = shadowVertex.y;`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      uniform float shadowStrength;
      varying float solarShadowOpacity;`)
      .replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
        // Concentrate shade at the wall and let the projected tip soften.
        float contact = smoothstep(.88,1.0,solarShadowOpacity);
        diffuseColor.a *= shadowStrength * (solarShadowOpacity + .09 * contact);
        if (diffuseColor.a <= .001) discard;`);
  };
  return shade;
}

