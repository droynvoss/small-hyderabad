import * as T from 'three';
import { batchBounds } from './batch-geometry';
import type { TerrainField } from './terrain';

export type SolarShadowBatch={positions:number[];projection:number[];indices?:number[];maxHeight?:number};
export type SolarShadowUniforms={offset:{value:T.Vector2};strength:{value:number}};

const lift=.023;
const maxReach=22;
const tipOpacity=.76;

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

export function appendSolarShadow(out:SolarShadowBatch,points:number[][],height:number,holes:number[][][]=[],pad=0,convexQuad=false) {
  if(height<=0)return;
  out.maxHeight=Math.max(out.maxHeight??0,height);
  // Reuse the roof builder's convexity test. Most cells are simple plots
  // and need neither a second triangulation nor temporary Vector2 rings.
  if(convexQuad&&points.length===4&&!holes.length&&!pad){
    const base=out.positions.length/3,indices=out.indices??=[];
    const [a,b,c]=points;
    const reverse=(b[0]-a[0])*(c[1]-a[1])<(c[0]-a[0])*(b[1]-a[1]);
    for(let i=0;i<4;i++){
      const p=points[reverse?(4-i)%4:i],u=base+i*2,v=base+((i+1)%4)*2;
      out.positions.push(p[0],lift,p[1],p[0],lift,p[1]);
      out.projection.push(0,1,height,tipOpacity);
      indices.push(u,u+1,v+1,u,v+1,v);
    }
    indices.push(base+1,base+5,base+3,base+1,base+7,base+5);
    return;
  }
  const roof=shadowRing(points,pad);
  if(roof.length<3)return;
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

// Three checks the mesh sphere before the geometry sphere. Cache a tighter
// swept volume for this sun direction, while leaving the geometry conservative
// for district merges. Camera movement alone never changes this bound.
export class SolarShadowMesh extends T.Mesh<T.BufferGeometry,T.MeshBasicMaterial> {
  private readonly offset=new T.Vector2(NaN,NaN);
  private readonly swept=new T.Sphere();
  private readonly projected=new T.Box3();
  private readonly base:T.Sphere;
  constructor(geometry:T.BufferGeometry,material:T.MeshBasicMaterial,private sun:SolarShadowUniforms,
    private height:number,private slope:number){
    super(geometry,material);
    this.base=geometry.boundingSphere!.clone();
    // The shader caps horizontal length at maxReach / (1 + slope).
    // Even including the vertical component, displacement cannot exceed maxReach.
    geometry.boundingSphere!.radius+=maxReach;
  }
  get boundingSphere(){this.updateBounds();return this.swept;}
  get projectedBounds(){this.updateBounds();return this.projected;}
  private updateBounds(){
    const offset=this.sun.offset.value;
    if(this.offset.equals(offset))return;
    this.offset.copy(offset);
    const length=offset.length();
    // Bound the shader denominator for every vertex, including downhill faces.
    const reach=Math.min(maxReach,length*this.height/Math.max(.6,1-this.slope*length));
    const half=reach*.5,scale=length?half/length:0;
    const bounds=this.swept.copy(this.base);
    bounds.center.x+=offset.x*scale;
    bounds.center.z+=offset.y*scale;
    const rise=this.slope*Math.min(reach,maxReach/(1+this.slope));
    bounds.radius+=Math.hypot(half,rise)+.001;
    // Use the sun's signed displacement for the horizontal extent. Retain
    // both vertical extremes since each roof can have a different slope.
    const box=this.projected.copy(this.geometry.boundingBox!).expandByScalar(.001);
    const x=2*offset.x*scale,z=2*offset.y*scale;
    box.min.x+=Math.min(0,x);box.max.x+=Math.max(0,x);
    box.min.z+=Math.min(0,z);box.max.z+=Math.max(0,z);
    box.min.y-=rise;box.max.y+=rise;
  }
}

export function* buildSolarShadowGeometry(out:SolarShadowBatch,terrain:TerrainField) {
  const geometry=new T.BufferGeometry();
  const positions=new T.Float32BufferAttribute(out.positions,3);
  const slopes=new Float32Array(positions.count*2);
  const cells=new Map<number,[number,number]>();
  const cell=6,sampleStep=3;
  let steepest=0;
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
        steepest=Math.max(steepest,slope[0]**2+slope[1]**2);
      }
      slopes[i*2]=slopes[i*2+2]=slope[0];
      slopes[i*2+1]=slopes[i*2+3]=slope[1];
    }
  }
  geometry.setAttribute('position',positions);
  if(out.indices)geometry.setIndex(out.indices);
  geometry.setAttribute('shadowVertex',new T.Float32BufferAttribute(out.projection,2));
  geometry.setAttribute('shadowSlope',new T.BufferAttribute(slopes,2));
  batchBounds(geometry);
  return {geometry,slope:Math.sqrt(steepest)};
}

// One instanced wash per tile, shared by both canopy detail levels. Project
// individual crowns and survey samples. Yield during large park builds.
export function* canopyShadows(trees:{x:number;z:number;s:number;h:number;kind:string}[],
  floor:(x:number,z:number)=>number,sun:SolarShadowUniforms,survey=false) {
  const roots:number[]=[],sizes:number[]=[];
  const bounds=new T.Box3(),point=new T.Vector3();
  for(let i=0;i<trees.length;i++){
    if(i&&i%384===0)yield;
    const {x,z,s,h,kind}=trees[i];
    if(!survey&&(h<.32||kind==='wood'||kind==='forest'||kind==='understory'||kind==='scrub'))continue;
    const y=floor(x,z),r=s*(survey&&kind==='scrub'?.74:1)*1.08;
    bounds.expandByPoint(point.set(x,y,z));
    roots.push(x,y+lift,z,r);
    // Keep a soft attachment at the trunk even for tall forest samples.
    sizes.push(survey?Math.min(h*.49,r*.61):h*.66,(floor(x+r,z)-y)/r,(floor(x,z+r)-y)/r);
  }
  if(!roots.length)return;
  const geo=new T.InstancedBufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,-1,0,1,1,0,1,1,0,-1],3));
  geo.setIndex([0,1,2,0,2,3]);
  geo.setAttribute('root',new T.InstancedBufferAttribute(new Float32Array(roots),4));
  geo.setAttribute('sizeSlope',new T.InstancedBufferAttribute(new Float32Array(sizes),3));
  geo.instanceCount=roots.length/4;
  geo.boundingSphere=bounds.expandByScalar(4).getBoundingSphere(new T.Sphere());
  const material=new T.MeshBasicMaterial({color:'#293f62',transparent:true,depthWrite:false,toneMapped:false});
  material.onBeforeCompile=shader=>{
    shader.uniforms.shadowOffset=sun.offset;
    shader.uniforms.shadowStrength=sun.strength;
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`
      #include <common>
      attribute vec4 root;
      attribute vec3 sizeSlope;
      uniform vec2 shadowOffset;
      varying vec2 crownUV;`).replace('#include <begin_vertex>',`
      crownUV=position.xz;
      vec2 drift=shadowOffset*sizeSlope.x;
      // Compress long sunset shadows to the immediate planting bed.
      drift*=min(1.,root.w*1.85/max(.001,length(drift)));
      vec2 spread=crownUV*root.w;
      spread+=.42*drift*dot(crownUV,drift)/max(.001,length(drift));
      vec2 delta=drift+spread;
      vec3 transformed=root.xyz+vec3(delta.x,dot(sizeSlope.yz,delta),delta.y);`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`
      #include <common>
      varying vec2 crownUV;
      uniform float shadowStrength;`).replace('#include <alphatest_fragment>',`
      vec2 lobe=abs(crownUV)-vec2(.26,.19);
      float d=min(dot(crownUV,crownUV),dot(lobe,lobe)+.19);
      diffuseColor.a*=shadowStrength*.86*(1.-smoothstep(.18,.59,d));`);
  };
  return new T.Mesh(geo,material);
}

export function createSolarShadowMaterial(uniforms:SolarShadowUniforms) {
  const shade=new T.MeshBasicMaterial({color:'#334772',transparent:true,depthWrite:false,toneMapped:false});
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

