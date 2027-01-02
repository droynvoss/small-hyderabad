import * as T from 'three';
import {applyIllustratedMaterial,applySkyGlass,architecturalEdges} from './illustrated-material';

// Four distances to the painted perimeter. A constant 1 disables an edge.
// Use the authored faces before batching, so triangulation, curved ornaments
// and lettering never acquire spurious diagonal strokes.
// Pack the four binary endpoints into a single byte per vertex.
const corners=[0b1010,0b1001,0b0101,0b0110];
function pattern(ids:number[]){return new Uint8Array(ids.map(i=>corners[i]))}
const quad=pattern([0,1,2,0,2,3]);
const boxFace=pattern([0,3,1,3,2,1]);
const indexedBoxFace=pattern([0,1,3,2]);

export function inkBox(out:Uint8Array,vertex:number,indexed:boolean){
  const face=indexed?indexedBoxFace:boxFace;
  for(let i=0;i<6;i++)out.set(face,vertex+i*face.length);
}

// CylinderGeometry duplicates each cap's perimeter. Keep the centre
// channel high on its fan and mark only the outside rim, never its spokes.
// The side wall has two independent channels for the upper and lower lip.
export function inkCylinder(out:Uint8Array,base:number,source:T.CylinderGeometry,indexed:boolean){
  const {radialSegments:n,heightSegments,openEnded}=source.parameters;
  if(heightSegments!==1||n<8)return;
  const sides=2*(n+1),capSize=2*n+1;
  const index=source.index!;
  const count=indexed?source.attributes.position.count:index.count;
  for(let i=0;i<count;i++){
    const v=indexed?i:index.getX(i);
    if(v<sides)out[base+i]=v<=n?14:13;
    else if(!openEnded&&(v-sides)%capSize>=n)out[base+i]=14;
  }
}

export class FaceInk {
  private quads:number[]=[];
  private edges:number[]=[];

  panels(start:number,count=1){
    this.quads.push(start,count);
  }

  // A triangle can have zero to three exterior edges. Each active channel
  // interpolates from zero along that edge to one at its opposite vertex.
  roofTriangle(start:number,a:boolean,b:boolean,c:boolean){
    if(a)this.edges.push(start,0);
    if(b)this.edges.push(start,1);
    if(c)this.edges.push(start,2);
  }

  roof(points:number[],rings:number[][][],start:number){
    const adjacent=new Map<string,string>();
    for(const ring of rings)for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length];
      adjacent.set(a.join(),b.join());
    }
    const edge=(a:string,b:string)=>adjacent.get(a)===b||adjacent.get(b)===a;
    for(let i=0;i<points.length;i+=9){
      const a=points[i]+','+points[i+2],b=points[i+3]+','+points[i+5],c=points[i+6]+','+points[i+8];
      this.roofTriangle(start+i/3,edge(b,c),edge(c,a),edge(a,b));
    }
  }

  write(out:Uint8Array,base=0){
    for(let i=0;i<this.quads.length;i+=2){
      const first=base+this.quads[i];
      for(let j=0;j<this.quads[i+1];j++)out.set(quad,first+6*j);
    }
    for(let i=0;i<this.edges.length;i+=2){
      const first=base+this.edges[i],channel=this.edges[i+1];
      for(let j=0;j<3;j++)if(j!==channel)out[first+j]&=~(1<<channel);
    }
  }
}

export function inkBuffer(geometry:T.BufferGeometry){
  const data=new Uint8Array(geometry.attributes.position.count).fill(15);
  geometry.setAttribute('faceInk',new T.BufferAttribute(data,1));
  return data;
}

type Surface=T.MeshStandardMaterial|T.MeshLambertMaterial;

export function illustrateLandmark(material:Surface,strength=1,space:'world'|'model'='world'){
  applyIllustratedMaterial(material,strength,space);
  applyFaceInk(material);
}

export function illustrateGlazing(material:T.MeshStandardMaterial,grade=0){
  applySkyGlass(material,grade);
  applyFaceInk(material);
}

export function applyFaceInk(material:Surface){
  if(!architecturalEdges)return;
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    shader.vertexShader=shader.vertexShader.replace('#include <common>',
      '#include <common>\nattribute float faceInk; varying vec4 vFaceInk;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvFaceInk=mod(floor(faceInk/vec4(1.,2.,4.,8.)),2.);');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',
      '#include <common>\nvarying vec4 vFaceInk;')
      .replace('#include <alphatest_fragment>',`
        #include <alphatest_fragment>
        {
        vec4 dy=dFdy(vFaceInk);
        vec4 px=max(abs(dFdx(vFaceInk))+abs(dy),vec4(.0001));
        vec4 distancePx = vFaceInk/px;
        float inset = min(min(distancePx.x,distancePx.y),min(distancePx.z,distancePx.w));
        // Suppress unresolved trim, louvers and distant bays. Fade to the
        // existing night lighting without tinting any emissive channels.
        float density = max(max(px.x,px.y),max(px.z,px.w));
        float coverage = (1.0-smoothstep(.085,.30,density))*(.42+.58*paintDaylight);
        float rim = 1.0-smoothstep(.24,1.36,inset);
        float bevel = 1.0-smoothstep(1.0,2.42,inset);
        // A lintel shades the wall underneath. The lower reveal catches
        // warm bounce. Read the distance gradient so arbitrary quad
        // windings and rotated buildings agree on which edge is above.
        vec4 falloff=max(vec4(0.),1.-distancePx*.154);
        float relief=clamp(dot(dy/px,falloff),-1.,1.)*(1.-upper)*paintDaylight;
        float stain = 1.0-smoothstep(1.0,6.0,inset);
        diffuseColor.rgb *= 1.0+coverage*((bevel-rim)*(.22+.25*upper)
            +relief*vec3(.24,.20,.155)-stain*(.14+.09*pigment.b+.08*pigment.g));
        vec3 ink = min(vec3(.075,.088,.134),diffuseColor.rgb*vec3(.38,.44,.56));
        diffuseColor.rgb = mix(diffuseColor.rgb,ink,coverage*rim*(.74+.09*pigment.g));
        }
      `).replace('#include <opaque_fragment>',`
        // A cleared mask marks an authored edge. Unmarked crowns, rocks
        // and sculpted surfaces need only a silhouette, never triangle seams.
        float unmarked = step(3.9999, dot(vFaceInk,vec4(1.)));
        float contour = unmarked * (1.-smoothstep(.035,.31,abs(normal.z)));
        outgoingLight -= max(vec3(0.),outgoingLight-totalEmissiveRadiance)
          *vec3(.40,.33,.24)*contour*(.42+.58*paintDaylight);
        #include <opaque_fragment>
      `);
  };
  material.customProgramCacheKey=()=>key+'|landmark-ink';
}
