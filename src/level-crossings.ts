import * as T from 'three';

type XY=[number,number];
type Gate={center:XY;direction:XY;halfWidth:number;padHalf:number};
type Track={points:readonly (readonly number[])[];lengths:Float32Array};

// Intersect the *dispatched* track with the actual road axis, so that a
// parallel siding or a bend just outside the crossing cannot close the gate.
export function crossingOffset(g:Gate,path:Track){
  const [x,z]=g.center,[dx,dz]=g.direction;
  for(let i=1;i<path.points.length;i++){
    const a=path.points[i-1],b=path.points[i];
    const u=(a[1]-z)*dx-(a[0]-x)*dz,v=(b[1]-z)*dx-(b[0]-x)*dz;
    if(u*v>0||Math.abs(u-v)<1e-6)continue;
    const t=u/(u-v);
    const d=(a[0]+(b[0]-a[0])*t-x)*dx+(a[1]+(b[1]-a[1])*t-z)*dz;
    if(Math.abs(d)<=g.padHalf+.1)return path.lengths[i-1]+t*(path.lengths[i]-path.lengths[i-1]);
  }
}

export class GateState{
  private offsets=new WeakMap<Track,number|null>();
  until=-Infinity;
  lowered=0;
  private tick=-Infinity;
  readonly gate:Gate;
  model?:T.Group;
  constructor(gate:Gate){this.gate=gate;}

  train(path:Track,center:number,sign:number,half:number,advance:number,now:number){
    let at=this.offsets.get(path);
    if(at===undefined){
      at=crossingOffset(this.gate,path)??null;
      this.offsets.set(path,at);
    }
    if(at===null)return;
    const gap=(at-center)*sign,margin=half+this.gate.halfWidth+1;
    if(gap>=-margin&&gap<=margin+advance)this.until=now+1800;
  }

  update(now:number){
    const dt=now-this.tick;
    if(dt<0)this.until=-Infinity;
    const closed=this.until>now;
    this.lowered=dt>2500||dt<0?Number(closed):T.MathUtils.clamp(this.lowered+dt/(closed?2800:-2400),0,1);
    this.tick=now;
    return closed||this.lowered>.01;
  }

  // Hold new traffic on its approach side. Allow a vehicle already inside
  // when the warning starts to clear the far arm instead of trapping it.
  blocks(x:number,z:number,dx:number,dz:number,half:number,newcomer:boolean){
    const {center:[a,b],direction:[u,v],padHalf,halfWidth}=this.gate;
    const facing=dx*u+dz*v;
    if(Math.abs(facing)<.56||Math.abs((x-a)*v-(z-b)*u)>halfWidth+.14)return false;
    const along=((x-a)*u+(z-b)*v)*Math.sign(facing);
    const line=padHalf+.26;
    return newcomer?Math.abs(along)<line+half+.14:along<=-line-half+.25&&along+half>=-line-.17;
  }
}

export class LevelCrossings{
  private gates:GateState[];
  private nearby:GateState[]=[];
  private closed:GateState[]=[];
  private pose=new T.Object3D();
  private yellow=new T.Color('#ffbf30');
  private black=new T.Color('#323335');
  private red=new T.Color('#ff3829');
  readonly arms:T.InstancedMesh;
  private readonly trackVisible?:(x:number,z:number)=>boolean;
  constructor(gates:Gate[],trackVisible?:(x:number,z:number)=>boolean){
    this.trackVisible=trackVisible;
    this.gates=gates.map(g=>new GateState(g));
    this.arms=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),gates.length*22);
    this.arms.name='Railway crossing arms';
    this.arms.count=0;
    this.arms.frustumCulled=false;
    this.arms.instanceMatrix.setUsage(T.DynamicDrawUsage);
  }

  attach=(gate:Gate,model:T.Group)=>{
    const state=this.gates.find(s=>s.gate===gate);
    if(state){
      state.model=model;
      model.visible=false;
    }
  };

  begin(target:T.Vector3,span:number,aspect:number){
    this.nearby.length=this.closed.length=this.arms.count=0;
    this.arms.visible=false;
    if(span>=178)return false;
    const range=span*Math.max(1.15,aspect)+6;
    for(const state of this.gates){
      const [x,z]=state.gate.center;
      const inRange=Math.abs(target.x-x)<range&&Math.abs(target.z-z)<range;
      // The pad and signals are nested inside a separately prepared group.
      // Hold the animated arms and vehicle stops until both batches are live.
      if(this.trackVisible){
        const model=state.model;
        if(!model)continue;
        model.visible=inRange&&!!model.parent?.visible&&!!model.parent.parent?.visible&&this.trackVisible(x,z);
        if(!model.visible)continue;
      }
      if(inRange)this.nearby.push(state);
    }
    return this.nearby.length>0;
  }

  train(path:Track,center:number,sign:number,half:number,advance:number,now:number){
    for(const state of this.nearby)state.train(path,center,sign,half,advance,now);
  }

  blocks=(x:number,z:number,dx:number,dz:number,half:number,newcomer:boolean)=>{
    for(const state of this.closed)if(state.blocks(x,z,dx,dz,half,newcomer))return true;
    return false;
  };

  finish(now:number,floor:(x:number,z:number)=>number){
    const {arms,pose}=this;
    for(const state of this.nearby){
      const {center:[x,z],direction:[dx,dz],halfWidth:w,padHalf:p}=state.gate;
      const warning=state.update(now);
      if(warning)this.closed.push(state);
      const tilt=1.49*(1-T.MathUtils.smoothstep(state.lowered,0,1));
      const length=(2*w+.06)/10;
      for(const side of [-1,1]){
        const a=x+side*(dx*(p+.26)-dz*(w+.075)),b=z+side*(dz*(p+.26)+dx*(w+.075));
        const y=floor(a,b)+.32;
        pose.rotation.set(-tilt,Math.atan2(side*dz,-side*dx),0,'YXZ');
        for(let i=0;i<11;i++){
          const t=(i===10?10:i+.5)*length,reach=side*t*Math.cos(tilt);
          pose.position.set(a+reach*dz,y+t*Math.sin(tilt),b-reach*dx);
          if(i===10)pose.scale.setScalar(.082);
          else pose.scale.set(.05,.057,length+.001);
          pose.updateMatrix();
          arms.setMatrixAt(arms.count,pose.matrix);
          arms.setColorAt(arms.count++,i===10?(warning&&now%900<450?this.yellow:this.red):i%2?this.black:this.yellow);
        }
      }
    }
    arms.visible=true;
    arms.instanceMatrix.needsUpdate=true;
    arms.instanceColor!.needsUpdate=true;
  }
}
