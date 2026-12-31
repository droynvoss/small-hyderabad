import {memorialTops} from './memorial-measurements';
import type {Mesh, Object3D, Vector3} from 'three';

// Keep a small upper envelope around each pin. Separate cells preserve
// the difference between the tip of a spire and its much wider base.
const side=12;
const stride=5;
const scenery=/^(ground|canopy|lamp|accent-lamp|window-light|floodlight|navigation-lights|site-water|flag-cloth)$/;

export function labelRadius(span:number,id?:string) {
  // The view frames the entire garden. Exclude surrounding seats, trees
  // and lamp posts when the label identifies a single cast and pedestal.
  if(id&&(id.endsWith('-statue-tank-bund')||id==='swami-vivekananda-statue'||memorialTops[id]))return .65;
  return Math.max(.65,Math.min(span*.32,18));
}

export function labelProfile(model:Object3D,pin:Vector3,span:number,grade:number,id?:string) {
  const radius=labelRadius(span,id);
  const scale=side/(2*radius);
  const cells=new Float32Array(side*side*stride);
  for(let i=4;i<cells.length;i+=stride)cells[i]=-Infinity;
  model.updateWorldMatrix(true,true);
  // Called only when artwork arrives. Store heights in world space so a
  // streamed terrain adjustment can move the anchor independently.
  model.traverse(object=>{
    const mesh=object as Mesh;
    if(!mesh.isMesh||'isInstancedMesh' in mesh||scenery.test(mesh.name))return;
    const sphere=mesh.geometry.boundingSphere;
    // Large grounds are already divided into batches. Reject whole batches
    // beyond the neighbourhood of this pin before scanning their vertices.
    if(sphere){
      const e=mesh.matrixWorld.elements,{x,y,z}=sphere.center;
      const dx=e[0]*x+e[4]*y+e[8]*z+e[12]-pin.x,dz=e[2]*x+e[6]*y+e[10]*z+e[14]-pin.z;
      const reach=radius+sphere.radius*mesh.matrixWorld.getMaxScaleOnAxis();
      if(dx*dx+dz*dz>reach*reach)return;
    }
    const p=mesh.geometry.attributes.position;
    if(!p)return;
    const m=mesh.matrixWorld.elements;
    const x0=m[12]-pin.x,z0=m[14]-pin.z;
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i),c=p.getZ(i);
      const y=m[1]*a+m[5]*b+m[9]*c+m[13];
      if(y<grade+.15)continue;
      const x=m[0]*a+m[4]*b+m[8]*c+x0,z=m[2]*a+m[6]*b+m[10]*c+z0;
      if(x*x+z*z>radius*radius)continue;
      const u=Math.min(side-1,Math.floor((x+radius)*scale));
      const v=Math.min(side-1,Math.floor((z+radius)*scale));
      const k=(v*side+u)*stride;
      if(cells[k+4]===-Infinity){
        cells[k]=cells[k+1]=x;
        cells[k+2]=cells[k+3]=z;
      }else{
        cells[k]=Math.min(x,cells[k]);cells[k+1]=Math.max(x,cells[k+1]);
        cells[k+2]=Math.min(z,cells[k+2]);cells[k+3]=Math.max(z,cells[k+3]);
      }
      cells[k+4]=Math.max(y,cells[k+4]);
    }
  });
  let end=0;
  for(let i=0;i<cells.length;i+=stride){
    if(cells[i+4]===-Infinity)continue;
    if(i!==end)cells.copyWithin(end,i,i+stride);
    end+=stride;
  }
  return end?cells.slice(0,end):undefined;
}

// Orthographic projection. For each occupied cell take the upper corner
// facing screen-up for this bearing. No scene traversal or allocation here.
export function labelRise(profile:Float32Array,pinY:number,m:readonly number[]) {
  const u=m[1]>0?1:0,v=m[9]>0?3:2;
  let rise=0;
  for(let i=0;i<profile.length;i+=stride){
    rise=Math.max(rise,m[1]*profile[i+u]+m[9]*profile[i+v]+m[5]*(profile[i+4]-pinY));
  }
  return rise;
}

// Screen rectangle occupied by the structure, from its highest visible
// point to the ground at the front. Use the same bottom anchor as pins.
// An explicit outline belongs to one tenant, not the whole parent model.
export function labelBody(pin:Vector3,grade:number,profile:Float32Array|undefined,
  ring:readonly (readonly number[])[]|undefined,rise:number,m:readonly number[],width:number,height:number){
  const x=m[0]*pin.x+m[4]*pin.y+m[8]*pin.z+m[12];
  const y=m[1]*pin.x+m[5]*pin.y+m[9]*pin.z+m[13];
  let left=0,right=0,front=0;
  if(profile){
    const loX=m[0]>0?0:1,loZ=m[8]>0?2:3;
    const hiX=m[0]>0?1:0,hiZ=m[8]>0?3:2;
    const a=m[1]>0?0:1,b=m[9]>0?2:3;
    for(let i=0;i<profile.length;i+=stride){
      left=Math.min(left,m[0]*profile[i+loX]+m[8]*profile[i+loZ]);
      right=Math.max(right,m[0]*profile[i+hiX]+m[8]*profile[i+hiZ]);
      front=Math.min(front,m[1]*profile[i+a]+m[9]*profile[i+b]);
    }
  }
  if(ring)for(const vertex of ring){
    const dx=vertex[0]-pin.x,dz=vertex[1]-pin.z;
    const horizontal=m[0]*dx+m[8]*dz;
    left=Math.min(left,horizontal);
    right=Math.max(right,horizontal);
    front=Math.min(front,m[1]*dx+m[9]*dz);
  }
  const bottom=front+Math.min(0,grade-pin.y)*m[5];
  return {x:(1+x+(left+right)*.5)*width*.5,y:(1-y-bottom)*height*.5,
    w:Math.max(12,(right-left)*width*.5),h:(rise-bottom)*height*.5,landmark:true};
}

export function coversBody(x:number,y:number,w:number,h:number,
  body:{x:number;y:number;w:number;h:number}){
  return Math.abs(x-body.x)<(w+body.w)*.5+3&&y>body.y-body.h-3&&y-h<body.y+3;
}
