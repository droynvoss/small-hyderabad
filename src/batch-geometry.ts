import * as T from 'three';

// Static map batches have tightly packed Float32 XYZ positions. Compute both
// bounds together so the later site and street Box3 queries reuse the box.
export function batchBounds(geometry:T.BufferGeometry) {
  const p=geometry.attributes.position.array;
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
  for(let i=0;i<p.length;i+=3){
    const x=p[i],y=p[i+1],z=p[i+2];
    x0=Math.min(x0,x);y0=Math.min(y0,y);z0=Math.min(z0,z);
    x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z);
  }
  const box=geometry.boundingBox=new T.Box3();
  box.min.set(x0,y0,z0);box.max.set(x1,y1,z1);
  const sphere=geometry.boundingSphere=new T.Sphere();
  const {x,y,z}=box.getCenter(sphere.center);
  let radius2=0;
  for(let i=0;i<p.length;i+=3){
    const a=p[i]-x,b=p[i+1]-y,c=p[i+2]-z;
    radius2=Math.max(radius2,a*a+b*b+c*c);
  }
  sphere.radius=Math.sqrt(radius2);
}

// Walls and roofs have no shared vertices. Normalize
// once per triangle. Indexed road strips need area-weighted vertex normals.
export function batchNormals(geometry:T.BufferGeometry) {
  const p=geometry.attributes.position.array,indices=geometry.index?.array;
  const normals=new Float32Array(p.length);
  for(let i=0,end=indices?.length??p.length/3;i<end;i+=3){
    const a=indices?indices[i]*3:i*3,b=indices?indices[i+1]*3:a+3,c=indices?indices[i+2]*3:a+6;
    const u=p[c]-p[b],v=p[c+1]-p[b+1],w=p[c+2]-p[b+2];
    const l=p[a]-p[b],m=p[a+1]-p[b+1],n=p[a+2]-p[b+2];
    const x=v*n-w*m,y=w*l-u*n,z=u*m-v*l;
    if(indices){
      normals[a]+=x;normals[a+1]+=y;normals[a+2]+=z;
      normals[b]+=x;normals[b+1]+=y;normals[b+2]+=z;
      normals[c]+=x;normals[c+1]+=y;normals[c+2]+=z;
    }else{
      normals[a]=x;normals[a+1]=y;normals[a+2]=z;
    }
  }
  for(let i=0;i<normals.length;i+=indices?3:9){
    const x=normals[i],y=normals[i+1],z=normals[i+2];
    const scale=1/(Math.sqrt(x*x+y*y+z*z)||1);
    normals[i]=x*scale;normals[i+1]=y*scale;normals[i+2]=z*scale;
    if(!indices){
      normals[i+3]=normals[i+6]=normals[i];
      normals[i+4]=normals[i+7]=normals[i+1];
      normals[i+5]=normals[i+8]=normals[i+2];
    }
  }
  geometry.setAttribute('normal',new T.BufferAttribute(normals,3));
}

// Static batches arrive before their first draw. Keep positions on the same
// Float32 grid as neighbouring meshes. Signed unit normals tolerate 8 bits,
// but dark linear colours need 16 to preserve the night and shadow palette.
export function* compactSurface(geometry:T.BufferGeometry) {
  const {normal,color}=geometry.attributes;
  if(!normal||normal.count<2048||normal.normalized||color?.normalized)return;
  const n=normal.array,c=color?.array;
  const packed=new Int8Array(n.length);
  let tint=c?new Uint16Array(c.length):undefined;
  for(let start=0;start<n.length;start+=98304){
    if(start)yield;
    const end=Math.min(start+98304,n.length);
    for(let i=start;i<end;i++)packed[i]=Math.round(n[i]*127);
    if(tint)for(let i=start;i<end;i++){
      // Leave HDR paint untouched rather than clipping highlights.
      if(c[i]<0||c[i]>1){tint=undefined;break;}
      tint[i]=Math.round(c[i]*65535);
    }
  }
  geometry.setAttribute('normal',new T.BufferAttribute(packed,3,true));
  if(tint)geometry.setAttribute('color',new T.BufferAttribute(tint,3,true));
}
