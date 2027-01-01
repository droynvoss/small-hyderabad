import * as T from 'three';

// One translucent draw for a whole fleet. Reuse the tyre/rail contact
// transform so the wash follows bridges, slopes and fading vehicle bodies.
export class ContactShades {
  readonly mesh:T.InstancedMesh<T.PlaneGeometry,T.ShaderMaterial>;
  private matrix=new T.Matrix4();
  private strength=new T.Color();
  private fade=1;

  constructor(parent:T.Object3D,capacity:number,dynamic=true,coverage={value:1}){
    const plane=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2);
    const material=new T.ShaderMaterial({
      uniforms:{coverage},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
      vertexShader:`
        varying vec2 local;
        varying vec2 wash;
        void main(){
          local=position.xz;
          wash=instanceColor.xy;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform float coverage;
        varying vec2 local;
        varying vec2 wash;
        void main(){
          vec2 p=local*vec2(1.65,2.1);
          vec2 corner=max(abs(p)-vec2(.55,.76),0.);
          float shade=1.-smoothstep(.04,.79,length(corner));
          // Two broken, feathered glints beyond the leading lamps.
          float streak=(1.-smoothstep(.06,.46,abs(abs(p.x)-.56)))*
            smoothstep(.83,1.04,p.y)*(1.-smoothstep(1.04,2.04,p.y))*wash.y;
          float light=.19*streak;
          float dark=.32*shade*(1.-streak);
          gl_FragColor=vec4(mix(vec3(.009,.016,.034),vec3(1.,.74,.36),
            light/max(.001,light+dark)),(light+dark)*wash.x*coverage);
          #include <colorspace_fragment>
        }`,
    });
    const mesh=this.mesh=new T.InstancedMesh(plane,material,capacity);
    mesh.name='Ground contact';
    mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(capacity*3),3);
    mesh.frustumCulled=!dynamic;
    if(dynamic){
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    }
    mesh.count=0;
    mesh.visible=false;
    parent.add(mesh);
  }

  begin(span=0,limit=155){
    this.mesh.count=0;
    this.fade=1-T.MathUtils.smoothstep(span,limit*.55,limit);
    return this.fade>0;
  }

  // Local +Z is forward. Width and length are full body dimensions.
  add(x:number,y:number,z:number,yaw:number,width:number,length:number,alpha=1,lit=false,pitch=0){
    this.aligned(x,y,z,Math.sin(yaw),Math.cos(yaw),width,length,alpha,lit,-Math.sin(pitch));
  }

  aligned(x:number,y:number,z:number,sn:number,cs:number,width:number,length:number,alpha:number,lit:boolean,rise=0){
    const mesh=this.mesh;
    if(!this.fade||alpha<=0||mesh.count>=mesh.instanceMatrix.count)return;
    const i=mesh.count++;
    const a=width*.825,b=length*1.05;
    this.matrix.set(
      cs*a,0,sn*b,x,
      0,1,rise*b,y+.003,
      -sn*a,0,cs*b,z,
      0,0,0,1);
    mesh.setMatrixAt(i,this.matrix);
    mesh.setColorAt(i,this.strength.setRGB(alpha*this.fade,lit?1:0,0));
  }

  vehicle(body:T.Object3D,width:number,length:number,alpha:number,lit:boolean){
    const {x,y,z}=body.position;
    if(this.mesh.count>=this.mesh.instanceMatrix.count)return;
    // Project the body's local +Z axis directly, retaining pitch on ramps.
    const q=body.quaternion;
    const dx=2*(q.x*q.z+q.w*q.y),dz=1-2*(q.x*q.x+q.y*q.y);
    const norm=Math.sqrt(dx*dx+dz*dz)||1;
    this.aligned(x,y,z,dx/norm,dz/norm,width,length,alpha,lit,2*(q.y*q.z-q.w*q.x));
  }

  finish(){
    const mesh=this.mesh;
    mesh.visible=mesh.count>0;
    if(!mesh.visible)return;
    for(const buffer of [mesh.instanceMatrix,mesh.instanceColor!]){
      buffer.clearUpdateRanges();
      buffer.addUpdateRange(0,mesh.count*buffer.itemSize);
      buffer.needsUpdate=true;
    }
    if(mesh.frustumCulled)mesh.computeBoundingSphere();
  }
}
