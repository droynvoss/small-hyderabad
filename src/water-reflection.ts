import * as T from 'three';

// An orthographic reflection depends on the view direction, not on pan or
// zoom. Capture just the monument from below and project the water vertices
// into that image. No copy of the city, terrain or moving traffic is drawn.
export class WaterReflection {
  readonly projection={value:new T.Matrix4()};
  readonly image={value:null as T.Texture|null};
  readonly strength={value:0};
  readonly rippleScale:T.IUniform<T.Vector2>;
  private readonly camera=new T.OrthographicCamera();
  private readonly scene=new T.Scene();
  private readonly ink=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
  private readonly stone=new T.MeshBasicMaterial({color:0xb8ae96,side:T.DoubleSide,toneMapped:false});
  private readonly clear=new T.Color();
  private readonly direction=new T.Vector3();
  private readonly eye=new T.Vector3();
  private target?:T.WebGLRenderTarget;
  private captured=-1;
  private linking=false;
  private since=0;

  constructor(private centre:T.Vector3,private radius:number,private resolution:number,private level?:number){
    // Keep the same world-space ripple amplitude on the small island
    // and the much wider bridge and bund, independent of capture size.
    this.rippleScale={value:new T.Vector2(.108,.204).divideScalar(2*radius)};
    this.scene.matrixWorldAutoUpdate=false;
    this.scene.background=null;
    this.camera.left=this.camera.bottom=-radius;
    this.camera.right=this.camera.top=radius;
    this.camera.near=.1;
    this.camera.far=radius*6;
    this.camera.updateProjectionMatrix();
  }

  update(renderer:T.WebGLRenderer,camera:T.Camera,source:T.Object3D|undefined,moving:boolean,now:number,
    prepare?:(scene:T.Scene)=>Promise<void>|undefined){
    this.strength.value=0;
    if(!source?.visible)return false;
    camera.getWorldDirection(this.eye);
    this.eye.x*=-1;
    this.eye.z*=-1;
    if(this.captured!==source.id||this.direction.distanceToSquared(this.eye)>.000001){
      // Avoid spending a render pass per frame on orbit gestures. A stale
      // view would put the reflection on the wrong side of the landmark.
      if(moving||this.linking)return true;
      if(!this.target&&prepare){
        const pending=this.prelink(renderer,source,prepare);
        if(pending){
          this.linking=true;
          // Update will recheck the camera and source once the link is ready.
          const resume=()=>{this.linking=false;};
          void pending.then(resume,resume);
          return true;
        }
      }
      this.capture(renderer,source);
      this.captured=source.id;
      this.direction.copy(this.eye);
      this.since=now;
    }
    this.strength.value=T.MathUtils.smoothstep(now-this.since,0,320);
    return this.strength.value<1;
  }

  // Link only the material variants used here. A texture target uses linear
  // output and the reflection scene has no fog, unlike the main canvas.
  private prelink(renderer:T.WebGLRenderer,source:T.Object3D,prepare:(scene:T.Scene)=>Promise<void>|undefined){
    const previous=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel();
    this.target=new T.WebGLRenderTarget(this.resolution,this.resolution);
    try{
      renderer.setRenderTarget(this.target);
      const seen=new Set<T.Material>();
      source.traverseVisible(object=>{
        const material=this.materialFor(object);
        if(!material||seen.has(material))return;
        seen.add(material);
        this.scene.add(new T.Mesh((object as T.Mesh).geometry,material));
      });
      return prepare(this.scene);
    }finally{
      renderer.setRenderTarget(previous,face,level);
      this.scene.clear();
    }
  }

  private materialFor(object:T.Object3D){
    if(!(object instanceof T.Mesh)||object instanceof T.InstancedMesh||object instanceof T.SkinnedMesh||
        object.material.transparent||object.material.visible===false)return;
    return object.geometry.hasAttribute('color')?this.ink:this.stone;
  }

  private capture(renderer:T.WebGLRenderer,source:T.Object3D){
    const mirror=this.camera;
    mirror.position.copy(this.centre).addScaledVector(this.eye,this.radius*3);
    mirror.lookAt(this.centre);
    mirror.updateMatrixWorld();
    this.projection.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    // The draped mesh dips between the bridge piers. Reflect the viewing
    // ray across a single waterline so a straight deck stays straight.
    if(this.level!==undefined)this.projection.value.multiply(new T.Matrix4().set(
      1,0,0,0, 0,-1,0,2*this.level, 0,0,1,0, 0,0,0,1));
    source.updateWorldMatrix(true,true);
    source.traverseVisible(object=>{
      const material=this.materialFor(object);
      if(!material)return;
      const part=new T.Mesh((object as T.Mesh).geometry,material);
      part.matrixWorld.copy(object.matrixWorld);
      this.scene.add(part);
    });
    this.target??=new T.WebGLRenderTarget(this.resolution,this.resolution);
    const previous=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
    renderer.getClearColor(this.clear);
    try{
      renderer.setRenderTarget(this.target);
      renderer.setClearColor(0,0);
      renderer.render(this.scene,mirror);
      this.image.value=this.target.texture;
    }finally{
      renderer.setRenderTarget(previous);
      renderer.setClearColor(this.clear,alpha);
      this.scene.clear();
    }
  }

  invalidate(){
    this.captured=-1;
    this.strength.value=0;
  }

  dispose(){
    this.target?.dispose();
    this.ink.dispose();
    this.stone.dispose();
  }
}
