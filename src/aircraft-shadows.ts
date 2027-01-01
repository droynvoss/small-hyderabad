import * as T from 'three';
import type { SolarShadowUniforms } from './solar-shadow';

// A single ground batch, independent of the meshes' liveries, gear and lights.
// Coordinates follow the airframe convention (+Z nose, X wingspan). Distance
// fields keep the silhouette sharp at touchdown without a shadow map per plane.
const capacity=192;
function stream(){
  return new T.InstancedBufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage);
}

export class AircraftShadows {
  private readonly origin=stream();
  private readonly axes=stream();
  private readonly shape=stream();
  private readonly contact=stream();
  private readonly heading=new T.Vector3();
  private count=0;
  private visibility=0;
  readonly mesh:T.Mesh<T.InstancedBufferGeometry,T.ShaderMaterial>;

  constructor(private readonly sun:SolarShadowUniforms,private readonly floor:(x:number,z:number)=>number){
    const geometry=new T.InstancedBufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
    geometry.setIndex([0,1,2,0,2,3]);
    geometry.setAttribute('anchor',this.origin);
    geometry.setAttribute('axes',this.axes);
    geometry.setAttribute('profile',this.shape);
    geometry.setAttribute('contact',this.contact);
    geometry.instanceCount=0;
    const material=new T.ShaderMaterial({
      transparent:true,depthWrite:false,toneMapped:false,
      vertexShader:`
        attribute vec4 anchor,axes,profile,contact;
        varying vec2 p;
        varying vec4 shape;
        varying vec3 ground;
        varying float strength;
        void main(){
          p=vec2(position.x,-position.y)*1.20;
          vec2 offset=vec2(axes.y,-axes.x)*p.x*axes.z+axes.xy*p.y*axes.w;
          shape=profile;
          ground=vec3(p+contact.xy,contact.z);
          strength=anchor.w;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(anchor.xyz+vec3(offset.x,0.,offset.y),1.);
        }
      `,
      fragmentShader:`
        varying vec2 p;
        varying vec4 shape;
        varying vec3 ground;
        varying float strength;
        void main(){
          float x=abs(p.x), z=p.y;
          float edge=max(shape.y,0.55*max(fwidth(p.x),fwidth(p.y)));
          float body=shape.x*(1.-.88*smoothstep(.54,1.,-z))*
            sqrt(max(0.,1.-pow(max(0.,(z-.78)/.22),2.)));
          float d=max(x-body,abs(z)-1.);
          if(shape.w>0.5){
            float rotor=length(vec2(x,z-.12));
            d=min(d,max(x-.25,abs(z+.73)-.045));
            // Rotor disk is translucent even at low altitude.
            d=min(d,max(x-.20,abs(z-.27)-.38));
            gl_FragColor=vec4(.035,.060,.11,strength*max(.20*(1.-smoothstep(.85,1.,rotor)),1.-smoothstep(-edge,edge,d)));
          }else{
            float wing=max(x-1.,abs(z+.025+shape.z*x)-mix(.17,.036,x));
            float tail=max(x-.39,abs(z+.74+.38*x)-(.09-.13*x));
            float engine=length(vec2(x-.36,(z-.12+.36*shape.z)*.58))-.066;
            d=min(min(d,tail),min(wing,engine));
            gl_FragColor=vec4(.035,.060,.11,strength*(1.-smoothstep(-edge,edge,d)));
          }
          // A second, soft contact beneath the main bogies stays with
          // the wheels even when the evening sun casts a long silhouette.
          vec2 gear=vec2(abs(ground.x)-shape.x*.9,ground.y+.13)*vec2(7.,4.);
          gl_FragColor.a+=ground.z*(1.-smoothstep(.02,1.,dot(gear,gear)));
          #include <colorspace_fragment>
        }
      `,
    });
    this.mesh=new T.Mesh(geometry,material);
    this.mesh.name='Airframe ground shadows';
    this.mesh.frustumCulled=false;
    this.mesh.visible=false;
  }

  begin(span:number){
    this.count=0;
    this.visibility=1-T.MathUtils.smoothstep(span,220,470);
  }
  fleet(group?:T.Group,includeDemo=false){
    if(!this.visibility||!group?.visible)return;
    for(const plane of group.children){
      if(includeDemo&&plane instanceof T.Group)this.fleet(plane);
      else this.add(plane);
    }
  }
  add(plane:T.Object3D){
    if(!this.visibility||!plane.visible||this.count>=capacity||!(plane instanceof T.Mesh))return;
    const {airframe,rotorcraft,skyhawk}=plane.geometry.userData;
    if(!airframe||plane.scale.x<=0)return;
    const {x,y,z}=plane.position;
    const ground=this.floor(x,z);
    const scale=plane.scale.x;
    const height=Math.max(0,y+(plane.geometry.boundingBox?.min.y??0)*scale-ground-.10);
    if(height>=16)return;
    const direct=this.sun.strength.value;
    const contact=1-T.MathUtils.smoothstep(height,0,1.5);
    const alpha=(.17*contact+direct*.82)*(1-T.MathUtils.smoothstep(height,.25,16))*
      this.visibility*plane.material.opacity;
    if(alpha<.004)return;
    const {half,span,radius,highWing}=airframe;
    const offset=this.sun.offset.value;
    const drift=T.MathUtils.smoothstep(direct,0,.12)*
      Math.min(height+half*scale*.075,(height+half*scale*.24)/Math.max(offset.length(),.01));
    const sx=x+offset.x*drift,sz=z+offset.y*drift;
    this.heading.set(0,0,1).applyQuaternion(plane.quaternion);
    const length=Math.hypot(this.heading.x,this.heading.z)||1;
    const i=this.count++;
    this.origin.setXYZW(i,sx,this.floor(sx,sz)+.157,sz,alpha);
    const dx=this.heading.x/length,dz=this.heading.z/length;
    this.axes.setXYZW(i,dx,dz,span*scale,half*scale);
    this.contact.setXYZW(i,((sx-x)*dz-(sz-z)*dx)/(span*scale),((sx-x)*dx+(sz-z)*dz)/(half*scale),
      contact*plane.material.opacity*this.visibility*.22,0);
    this.shape.setXYZW(i,(radius??half*.17)/span,.036+.009*height,skyhawk?0:highWing?.085:.49,rotorcraft?1:0);
  }
  finish(){
    this.mesh.visible=this.count>0;
    this.mesh.geometry.instanceCount=this.count;
    if(!this.count)return;
    for(const attr of [this.origin,this.axes,this.shape,this.contact]){
      attr.clearUpdateRanges();
      attr.addUpdateRange(0,this.count*4);
      attr.needsUpdate=true;
    }
  }
}
