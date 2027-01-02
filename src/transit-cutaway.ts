import {Vector3,type Camera,type Material,type Mesh,type Object3D} from 'three';

type Path={count:number;segments:readonly {a:Vector3;b:Vector3}[]};

// Keep other labels away from the selected service, even as the camera
// turns or a mobile details sheet changes its projection.
export function serviceBounds(path:Path,m:readonly number[],width:number,height:number,limit=cars){
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(let i=0;i<Math.min(limit,path.count);i++){
    const {a,b}=path.segments[i];
    for(let j=0;j<2;j++){
      const p=j?a:b;
      const x=(1+m[0]*p.x+m[4]*p.y+m[8]*p.z+m[12])*width*.5;
      const y=(1-m[1]*p.x-m[5]*p.y-m[9]*p.z-m[13])*height*.5;
      minX=Math.min(minX,x);maxX=Math.max(maxX,x);
      minY=Math.min(minY,y);maxY=Math.max(maxY,y);
    }
  }
  const margin=.34*Math.hypot(m[1],m[5],m[9])*height*.5+2;
  return {x:(minX+maxX)/2,y:maxY+margin,w:maxX-minX+2*margin,h:maxY-minY+2*margin,landmark:true};
}

// Cover the three metro cars or the leading three railway vehicles. Keep the aperture on the
// projected centreline of each car through bends, grades and interchanges.
const cars=3;
const fragment=`
  if (followRadius > 0.0) {
    float clearance = followRadius;
    for (int i=0; i<${cars}; i++) {
      if (i>=followCount) break;
      vec3 a=followEnds[i*2];
      vec3 segment=followEnds[i*2+1]-a;
      float t=clamp(dot(followView.xy-a.xy,segment.xy)/max(dot(segment.xy,segment.xy),0.00001),0.0,1.0);
      vec3 delta=followView-(a+segment*t);
      // View-space Z increases towards the viewer. Retain the deck, the
      // road and the far side of the station behind the service.
      if (delta.z>0.0) clearance=min(clearance,length(delta.xy));
    }
    if (clearance<followRadius) {
      float grain=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
      if (grain>=smoothstep(followRadius*.80,followRadius,clearance)) discard;
    }
  }`;

export class TransitCutaway {
  private readonly installed=new WeakSet<Material>();
  private readonly ends={value:Array.from({length:cars*2},()=>new Vector3())};
  private readonly count={value:0};
  private readonly radius={value:0};

  // Install before prelinking. Selection only updates uniforms, never the
  // shader variant or the visibility of an entire station.
  attach(group:Object3D){
    group.traverse(object=>{
      const mesh=object as Mesh;
      if(!mesh.isMesh)return;
      for(const material of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
        if(this.installed.has(material)||'isShaderMaterial' in material)continue;
        this.installed.add(material);
        const original=material.onBeforeCompile,key=material.customProgramCacheKey();
        const {ends,count,radius}=this;
        material.customProgramCacheKey=()=>key+'|transit-cutaway';
        material.onBeforeCompile=function(shader,renderer){
          original.call(this,shader,renderer);
          if(!shader.vertexShader.includes('#include <project_vertex>'))return;
          Object.assign(shader.uniforms,{followEnds:ends,followCount:count,followRadius:radius});
          shader.vertexShader='varying vec3 followView;\n'+shader.vertexShader.replace(
            '#include <project_vertex>','#include <project_vertex>\nfollowView=mvPosition.xyz;');
          shader.fragmentShader=`varying vec3 followView;
            uniform vec3 followEnds[${cars*2}];
            uniform int followCount;
            uniform float followRadius;
          `+shader.fragmentShader.replace('void main() {','void main() {'+fragment);
        };
      }
    });
  }

  update(camera:Camera,span:number,train?:Path,bus?:Path){
    const path=train??bus;
    this.count.value=path&&span<90?Math.min(cars,path.count):0;
    this.radius.value=this.count.value?(train ? .56 : .62)*Math.min(1,(90-span)/25):0;
    if(!path)return;
    for(let i=0;i<this.count.value;i++){
      const {a,b}=path.segments[i];
      this.ends.value[2*i].copy(a).applyMatrix4(camera.matrixWorldInverse);
      this.ends.value[2*i+1].copy(b).applyMatrix4(camera.matrixWorldInverse);
    }
  }
}
