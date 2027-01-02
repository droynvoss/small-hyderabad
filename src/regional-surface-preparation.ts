import * as T from 'three';
import { disposeTile } from './region';

export type SurfaceBatch<Item>={features:Item[];bounds:T.Box3};
type Work<Item>={batch:SurfaceBatch<Item>;group:T.Group;steps:Generator<void>};

export class RegionalSurfacePreparation<Item> {
  private queue:SurfaceBatch<Item>[]=[];
  private work?:Work<Item>;
  private timer?:number;
  private continuation?:()=>void;
  private priority?:SurfaceBatch<Item>;
  private readonly nearby=new T.Box3();
  private readonly view=new T.Frustum();
  private span=Infinity;
  private destination?:[number,number];
  private readonly linking=new Set<SurfaceBatch<Item>>();
  private clearX=NaN;
  private clearZ=NaN;

  prefetch(x:number,z:number){
    this.destination=[x,z];
  }
  private covers(bounds:T.Box3,x:number,z:number){
    return x>=bounds.min.x&&x<=bounds.max.x&&z>=bounds.min.z&&z<=bounds.max.z;
  }
  waitingAt(x:number,z:number){
    // The camera can reach a destination before the preparation budget
    // reopens. The ranked queue may still refer to the previous view.
    // The unfinished set only shrinks. Once clear, a settled camera can
    // skip both scans even when remote districts have yet to be visited.
    if(x===this.clearX&&z===this.clearZ)return false;
    for(const batch of this.pending)if(this.covers(batch.bounds,x,z))return true;
    for(const batch of this.linking)if(this.covers(batch.bounds,x,z))return true;
    this.clearX=x;this.clearZ=z;
    return false;
  }
  private readonly mounted:{mesh:T.Mesh;bounds:T.Box3}[]=[];

  constructor(private pending:SurfaceBatch<Item>[],private parent:T.Group,
    private build:(features:Item[],group:T.Group)=>Generator<void>,private changed:()=>void,private budget=()=>3,
    private showMesh:(mesh:T.Mesh,span:number)=>boolean=()=>true,
    private prepare?:(group:T.Group)=>Promise<void>|undefined) {}

  update(view:T.Frustum,target:T.Vector3,span:number) {
    this.view.copy(view);
    this.span=span;
    for(const {mesh,bounds} of this.mounted)mesh.visible=this.showMesh(mesh,span)&&view.intersectsBox(bounds);
    // Camera updates still cull mounted meshes. Re-rank pending batches once work can resume.
    if(!this.pending.length||!this.budget())return;
    if(this.destination&&Math.hypot(target.x-this.destination[0],target.z-this.destination[1])<12)this.destination=undefined;
    const ahead=T.MathUtils.clamp(span*.19,18,110);
    // Only a few districts intersect a street view. Avoid creating a
    // temporary array for every offscreen road and rail batch on each zoom.
    const ranked:{batch:SurfaceBatch<Item>;visible:boolean;distance:number}[]=[];
    for(const batch of this.pending){
      if(this.destination&&this.covers(batch.bounds,...this.destination)){
        ranked.push({batch,visible:true,distance:-2}); continue;
      }
      const visible=view.intersectsBox(batch.bounds);
      if(!visible&&(span>950||!view.intersectsBox(this.nearby.copy(batch.bounds).expandByScalar(ahead))))continue;
      ranked.push({batch,visible,distance:visible&&this.covers(batch.bounds,target.x,target.z)
        ?-1:batch.bounds.distanceToPoint(target)});
    }
    ranked.sort((a,b)=>Number(b.visible)-Number(a.visible)||a.distance-b.distance);
    this.priority=ranked[0]?.distance<0?ranked[0].batch:undefined;
    this.queue.length=0;
    for(const entry of ranked)this.queue.push(entry.batch);
    if(this.work&&(!this.queue.includes(this.work.batch)||ranked[0]?.visible&&this.queue[0]!==this.work.batch&&!view.intersectsBox(this.work.batch.bounds)))
      this.discardWork();
    this.schedule();
  }

  pause() {
    window.clearTimeout(this.timer);
    this.timer=undefined;
    this.continuation=undefined;
    this.priority=undefined;
    this.queue=[];
  }

  private schedule(delay=0) {
    if(this.timer!==undefined||this.continuation||!this.queue.length)return;
    const resume=()=>{
      if(this.continuation!==resume)return;
      this.continuation=undefined;
      this.timer=undefined;
      const allowance=this.budget();
      if(!allowance){this.schedule(24);return;}
      const deadline=performance.now()+allowance;
      do {
        const batch=this.queue[0];
        if(!batch)break;
        if(!this.work){
          const group=new T.Group();
          this.work={batch,group,steps:this.build(batch.features,group)};
        }
        const work=this.work;
        if(!work.steps.next().done)continue;
        const prepared=this.prepare?.(work.group);
        if(prepared){
          // Let other batches progress while the driver links the program.
          const group=work.group;
          group.visible=false;
          this.linking.add(work.batch);
          const reveal=()=>{
            if(!this.linking.delete(work.batch))return;
            group.visible=true;
            this.changed();
          };
          void prepared.then(reveal,reveal);
        }
        this.parent.add(work.group);
        // Include the placement of nested artwork before caching its frustum bounds.
        work.group.updateWorldMatrix(true,true);
        work.group.traverse(object=>{
          object.matrixAutoUpdate=false;
          if(!(object instanceof T.Mesh))return;
          // These fixed road and track meshes can be much longer than they are wide.
          const bounds=new T.Box3().setFromObject(object);
          object.visible=this.showMesh(object,this.span)&&this.view.intersectsBox(bounds);
          this.mounted.push({mesh:object,bounds});
        });
        if(this.priority===work.batch)this.priority=undefined;
        this.pending.splice(this.pending.indexOf(work.batch),1);
        this.queue.splice(this.queue.indexOf(work.batch),1);
        this.work=undefined;
        this.changed();
      }while(performance.now()<deadline);
      this.schedule();
    };
    this.continuation=resume;
    // Resume the centre in short browser tasks. Keep normal pacing for
    // peripheral work, moving views and browsers without scheduler.yield.
    const scheduler=(window as Window & {scheduler?:{yield?:()=>Promise<void>}}).scheduler;
    if(!delay&&this.priority===this.queue[0]&&scheduler?.yield&&this.budget()>1)
      void scheduler.yield().then(resume,resume);
    else this.timer=window.setTimeout(resume,delay);
  }

  private discardWork() {
    if(!this.work)return;
    this.work.steps.return(undefined);
    disposeTile(this.work.group);
    this.work=undefined;
  }

  dispose() {
    this.pause();
    this.discardWork();
    this.pending=[];
    this.linking.clear();
    this.mounted.length=0;
  }
}
