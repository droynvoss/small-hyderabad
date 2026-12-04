import * as T from 'three';
import { disposeTile } from './region';

export type SurfaceBatch<Item>={features:Item[];bounds:T.Box3};
type Work<Item>={batch:SurfaceBatch<Item>;group:T.Group;steps:Generator<void>};

export class RegionalSurfacePreparation<Item> {
  private queue:SurfaceBatch<Item>[]=[];
  private work?:Work<Item>;
  private timer?:number;
  private readonly nearby=new T.Box3();

  constructor(private pending:SurfaceBatch<Item>[],private parent:T.Group,
    private build:(features:Item[],group:T.Group)=>Generator<void>,private changed:()=>void,private budget=()=>3) {}

  update(view:T.Frustum,target:T.Vector3,span:number) {
    if(!this.pending.length)return;
    const ahead=T.MathUtils.clamp(span*.19,18,110);
    const ranked=this.pending.flatMap(batch=>{
      const visible=view.intersectsBox(batch.bounds);
      if(!visible&&(span>950||!view.intersectsBox(this.nearby.copy(batch.bounds).expandByScalar(ahead))))return [];
      return [{batch,visible,distance:batch.bounds.distanceToPoint(target)}];
    });
    ranked.sort((a,b)=>Number(b.visible)-Number(a.visible)||a.distance-b.distance);
    this.queue=ranked.map(entry=>entry.batch);
    if(this.work&&(!this.queue.includes(this.work.batch)||ranked[0]?.visible&&!view.intersectsBox(this.work.batch.bounds)))
      this.discardWork();
    this.schedule();
  }

  pause() {
    window.clearTimeout(this.timer);
    this.timer=undefined;
    this.queue=[];
  }

  private schedule() {
    if(this.timer!==undefined||!this.queue.length)return;
    this.timer=window.setTimeout(()=>{
      this.timer=undefined;
      const deadline=performance.now()+this.budget();
      do {
        const batch=this.queue[0];
        if(!batch)break;
        if(!this.work){
          const group=new T.Group();
          this.work={batch,group,steps:this.build(batch.features,group)};
        }
        const work=this.work;
        if(!work.steps.next().done)continue;
        this.parent.add(work.group);
        this.pending.splice(this.pending.indexOf(work.batch),1);
        this.queue.splice(this.queue.indexOf(work.batch),1);
        this.work=undefined;
        this.changed();
      }while(performance.now()<deadline);
      this.schedule();
    },0);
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
  }
}
