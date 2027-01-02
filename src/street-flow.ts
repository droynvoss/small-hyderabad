import {BusSpace, movingBuses, parkedBuses, terminalBuses, type Clearance} from './bus-clearance.ts';

type Turn={x:number;z:number;y:number;until:number;driver:StreetDriver;next?:StreetDriver;score:number;pending:boolean};
type Slot=ReturnType<BusSpace['add']>;
export type StreetDriver={
  slot?:Slot; frame?:number; speed:number; shift:number; delay:number; limit?:number; filtering?:boolean;
  lead?:Slot; passing?:boolean; desired?:number; straight?:number; cruise?:number; turning?:boolean; turnX?:number; turnZ?:number; waiting?:number; retry?:number; claim?:Turn; backing?:number; backed?:number;
};

type StreetPath={
  points:readonly (readonly number[])[]; lengths:Float32Array;
  roads:readonly {k?:string}[];
};

// Positive offsets are left of travel, including on reverse one-ways.
// Scan only the current block. Treat every edge boundary as a possible
// merge and include the first bend across the loop seam for turn placement.
export function planLane(d:StreetDriver,path:StreetPath,index:number,distance:number,
                         oneWay:boolean,width:number,lane:number,halfWidth:number){
  const road=path.roads[index-1];
  const divided=oneWay&&width>=.84&&/^(motorway|trunk|primary|secondary)$/.test(road.k??'');
  d.desired=divided?.17:0;
  d.straight=0;
  d.turning=false;
  d.turnX=undefined;
  const {points,lengths}=path;
  const a=points[index-1],b=points[index];
  const dx=b[0]-a[0],dz=b[1]-a[1],norm=dx*dx+dz*dz;
  let straight=divided;
  // Finish clearing an upstream intersection before attempting a pass.
  for(let j=index-1;straight&&j>=0&&distance-lengths[j]<1.5;j--){
    if(path.roads[j-1]!==road)straight=false;
  }
  for(let j=index;j<lengths.length&&j<index+24;j++){
    const remaining=lengths[j]-distance;
    if(straight)d.straight=remaining;
    if(remaining>(straight?10:3.6))break;
    const p=points[j],q=points[j+1]??points[1];
    const ux=q[0]-p[0],uz=q[1]-p[1],dot=dx*ux+dz*uz,n=norm*(ux*ux+uz*uz);
    if(dot<=0||dot*dot<.974*n)straight=false;
    if(remaining<3.6&&(dot<=0||dot*dot<.69*n)){
      d.turning=true;
      d.turnX=p[0];d.turnZ=p[1];
      if(!divided&&lane===0)break;
      const right=dx*uz-dz*ux>0;
      // Stage right turns by the median, left turns by the kerb. Keep
      // both wheels and the body on this side of a two-way centre line.
      const target=divided?(right?-.17:.19):right?-Math.min(.06,Math.max(0,lane-halfWidth-.015)):.038;
      const t=Math.min(1,(3.6-remaining)/1.9);
      d.desired+=(target-d.desired)*t*t*(3-2*t);
      break;
    }
    if(path.roads[j]!==road)break;
  }
}

export type VehicleFit=(x:number,z:number,y:number,width:number,tipX:number,tipZ:number)=>boolean;

// Two alternating occupancy grids let an approaching vehicle see a leader
// even if the leader's mesh batch hasn't been updated yet. Only the visible
// patch participates. The rest of the city runs on the cheap road clock.
export class StreetFlow {
  vehicleFits?:VehicleFit;
  signals?:import('./road-signals.mjs').SignalStops;
  hold?:import('./bus-clearance').CrossingHold;
  private prior=new BusSpace();
  private current=new BusSpace();
  private frame=0;
  private turns:Turn[]=[];
  // Most drivers are far from any claimed turn. A coarse mask lets them
  // skip the scan. Wrapped cells can only cause an extra exact check.
  private readonly turnCells=new Uint8Array(64*64);
  private markTurn(x:number,z:number){
    const east=Math.floor((x+2.5)/6),south=Math.floor((z+2.5)/6);
    for(let col=Math.floor((x-2.5)/6);col<=east;col++)
      for(let row=Math.floor((z-2.5)/6);row<=south;row++)
        this.turnCells[(row&63)*64+(col&63)]=1;
  }
  private nearTurn(x:number,z:number){
    return this.turnCells[(Math.floor(z/6)&63)*64+(Math.floor(x/6)&63)];
  }
  private grids=[movingBuses,terminalBuses,parkedBuses,this.current,this.prior];

  get occupied(){return this.current;}

  begin(){
    const previous=this.current;
    this.current=this.prior;
    this.prior=previous;
    this.current.clear();
    this.frame++;
    this.turnCells.fill(0);
    for(let i=this.turns.length-1;i>=0;i--){
      const t=this.turns[i],s=t.driver.slot;
      const gone=!s||t.driver.frame!==this.frame-1;
      const cleared=s&&(s.x-t.x)*s.dx+(s.z-t.z)*s.dz>.53+s.l;
      if(gone||cleared||t.until<=0){
        t.driver.claim=undefined;
        if(t.until<=0)t.driver.retry=1.5;
        if(t.pending&&t.next?.frame===this.frame-1&&!t.next.claim){
          t.driver=t.next;
          t.driver.claim=t;
          t.until=1.65;
        }else{this.turns.splice(i,1);continue;}
      }
      this.markTurn(t.x,t.z);
      t.pending=false;
      t.next=undefined;
      t.score=-Infinity;
    }
  }

  private obstacle(x:number,y:number,z:number,dx:number,dz:number,l:number,w:number){
    return movingBuses.first(x,y,z,dx,dz,l,w)??terminalBuses.first(x,y,z,dx,dz,l,w)
      ??parkedBuses.first(x,y,z,dx,dz,l,w)??this.current.first(x,y,z,dx,dz,l,w)
      ??this.prior.first(x,y,z,dx,dz,l,w);
  }

  // Claim the conflict area before entering a tight turn. Through traffic
  // already inside must be able to leave, and an abandoned claim expires.
  private yieldDistance(d:StreetDriver){
    const {x,y,z,dx,dz,l,w}=d.slot!;
    let stop=Infinity;
    if(this.nearTurn(x,z))for(const t of this.turns){
      const u=t.x-x,v=t.z-z;
      if(Math.abs(t.y-y)>.39||Math.abs(u)>2.5||Math.abs(v)>2.5)continue;
      if(t.driver===d)return Infinity;
      const ahead=u*dx+v*dz;
      if(ahead<.34+l||Math.abs(u*dz-v*dx)>.69+w)continue;
      const owner=t.driver.slot!;
      if(d.turnX!==undefined&&(d.turnX-t.x)**2+(d.turnZ!-t.z)**2<.45)t.pending=true;
      // Never trap an earlier arrival in front of the current owner.
      if((owner.x-x)*dx+(owner.z-z)*dz<-.13&&owner.dx*dx+owner.dz*dz>.65)continue;
      const gap=ahead-l-.72;
      // Include through traffic in the queue. Among those at the stop
      // line prefer the longest wait, regardless of mesh update order.
      if(gap<.55&&!d.retry&&!d.claim&&(!d.lead||d.lead.dx*dx+d.lead.dz*dz<.72||(d.lead.x-x)*dx+(d.lead.z-z)*dz>ahead)){
        const score=(d.waiting??0)-gap*7;
        if(score>t.score){t.score=score;t.next=d;}
      }
      stop=Math.min(stop,gap);
    }
    if(stop<Infinity||d.retry||d.claim)return stop;
    if(d.turnX===undefined)return Infinity;
    const u=d.turnX-x,v=d.turnZ!-z,ahead=u*dx+v*dz;
    if(ahead<.35||ahead>1.37+l||Math.abs(u*dz-v*dx)>.6)return stop;
    // Don't queue across the exits. Cars nearer than the stop line
    // finish clearing first. The owner's previous slot is inactive.
    if(d.lead&&(d.lead.x-x)*dx+(d.lead.z-z)*dz<ahead&&d.lead.dx*dx+d.lead.dz*dz>.65)return stop;
    // Adjacent lane centre lines often use distinct map nodes.
    if(this.nearTurn(d.turnX,d.turnZ!)){
      for(const t of this.turns)if(Math.abs(y-t.y)<.39&&(d.turnX-t.x)**2+(d.turnZ!-t.z)**2<.45)return stop;
    }
    this.markTurn(d.turnX,d.turnZ!);
    this.turns.push(d.claim={x:d.turnX,y,z:d.turnZ!,driver:d,until:1.65,score:-Infinity,pending:false});
    return stop;
  }

  // Withhold only the untravelled portion of this tick. A queue never
  // accrues a catch-up jump, even if the tab was running at a low FPS.
  advance(d:StreetDriver,step:number,dt:number){
    if(d.frame!==this.frame-1||!d.slot){
      d.slot=undefined;
      d.waiting=d.retry=d.backing=d.backed=d.shift=0;
      d.speed=1;
      d.limit=1;
      d.filtering=false;
      d.passing=false;
      d.lead=undefined;
      return step;
    }
    const {x,y,z,dx,dz,l,w}=d.slot;
    d.slot.active=false;
    let gap=Infinity;
    d.lead=undefined;
    for(const grid of this.grids){
      const lead=grid.first(x+dx*.66,y,z+dz*.66,dx,dz,l+.65,w,0,true);
      if(!lead)continue;
      const projected=(lead.x-x)*dx+(lead.z-z)*dz;
      if(projected<=0)continue;
      const space=projected-l-lead.l*Math.abs(lead.dx*dx+lead.dz*dz)-lead.w*Math.abs(lead.dx*dz-lead.dz*dx);
      if(space<gap){gap=space;d.lead=lead;}
    }
    if(d.retry)d.retry=Math.max(0,d.retry-dt);
    let line=this.signals?.distance(x,z,dx,dz,l,y)??Infinity;
    // Don't enter a green junction if a stationary queue occupies the
    // far side. A turning vehicle has a different exit and a driver who's
    // already crossed the stripes must be allowed to finish crossing.
    if(this.signals&&line===Infinity&&!d.turning){
      const stop=this.signals.approach(x,z,dx,dz,y);
      if(stop?.slot===2){
        const remaining=(x-stop.x)*stop.dx+(z-stop.z)*stop.dz-l-.32;
        const exit=(stop.cx-x)*dx+(stop.cz-z)*dz+.68+l;
        if(remaining>=0&&remaining<1.6&&exit>remaining+l){
          const queue=this.obstacle(x+dx*exit,y,z+dz*exit,dx,dz,l+.3,w);
          if(queue&&queue.velocity<.09&&queue.dx*dx+queue.dz*dz>.8)line=remaining;
        }
      }
    }
    // Separate the stop line from headway. Drivers behind the leader can
    // only start accelerating as clearance opens up in front of them.
    if(d.turnX!==undefined||this.turns.length){
      if(line===Infinity)line=this.yieldDistance(d);
      else if(d.claim)d.claim.until=0;
    }
    if(d.claim&&d.claim.until>0)d.claim.until=d.speed<.08?d.claim.until-dt:1.65;
    d.waiting=d.speed<.08?(d.waiting??0)+dt:0;
    const bumperGap=gap;
    // A tangent projects straight through the other lane on hairpins.
    // Creep along the actual arc once clear of signals. place() still
    // tests the complete oriented footprint on every attempted step.
    if(d.waiting>.8&&d.lead&&line===Infinity){
      const alignment=dx*d.lead.dx+dz*d.lead.dz;
      if(alignment<.86||d.waiting>2&&Math.abs((d.lead.x-x)*dz-(d.lead.z-z)*dx)>w)gap=Math.max(gap,.18);
    }
    const headway=.58+.19*Math.max(0,(d.cruise??1)-1);
    const target=Math.max(0,Math.min(d.limit??1,(gap-.07)/headway,(line-.04)*1.9));
    d.speed=Math.min(target,d.speed+dt*(d.filtering?1.45:1.06));
    // Two noses can lock on oblique merges that have no shared turn
    // node. Give the smaller vehicle room to back off by at most 1.2 m.
    // The swept rear must be clear too. Never reverse a following queue.
    const other=d.lead;
    if(d.speed>.28)d.backed=0;
    if(line===Infinity&&d.waiting>2&&!d.backed&&other&&bumperGap<.025&&
      Math.abs(other.velocity)<.015&&dx*other.dx+dz*other.dz<.18&&
      (l<other.l||l===other.l&&(x<other.x||x===other.x&&z<other.z))&&
      !this.obstacle(x-dx*(l+.083),y,z-dz*(l+.083),dx,dz,.081,w)){
      d.backing=.12;
      d.backed=1;
    }
    let move=Math.min(.13,step*d.speed);
    if(d.backing){
      if(line!==Infinity||!other||bumperGap>.1||other.velocity>.06)d.backing=0;
      else{
        move=-Math.min(d.backing,.085*dt);
        d.backing+=move;
        d.speed=0;
      }
    }
    d.delay+=step-move;
    return move;
  }

  place(d:StreetDriver,x:number,y:number,z:number,dx:number,dz:number,l:number,w:number,
        lane:number,width:number,dt:number,clearance?:Clearance){
    if(this.hold?.(x,z,dx,dz,l,!d.slot)||(!d.slot&&this.signals?.blocks(x,z,dx,dz,l,true,y)))return false;
    // Do not inject a new trip into the middle of a live queue.
    if(!d.slot&&this.frame>1){
      if(this.obstacle(x,y,z,dx,dz,l+.35,w+.06))return false;
      if(this.nearTurn(x,z)){
        for(const t of this.turns)if(Math.abs(t.y-y)<.39&&(x-t.x)**2+(z-t.z)**2<1.1)return false;
      }
    }
    const margin=Math.max(0,width*.5-w-.012);
    const outside=Math.max(0,margin-lane);
    const inside=lane>0?Math.max(0,lane-w):margin;
    const look=d.lead;
    const oncoming=look&&look.dx*dx+look.dz*dz<-.4;
    // Bikes can move up the outside of a queue only where there is room
    // for both widths on this carriageway. Don't weave around each bumper.
    if(d.filtering&&(outside<.16||d.speed>=.95))d.filtering=false;
    if(w<.096&&look&&look.dx*dx+look.dz*dz>.85&&d.speed<.75&&outside>w+look.w+.022)d.filtering=true;
    // Pass a moving, slower vehicle on the right only. Reject queues,
    // short blocks and bends. Reserve clearance behind as well as ahead
    // before entering the other lane or merging back into the left lane.
    const desired=d.desired??0;
    if(d.passing){
      if((d.straight??0)<2.4||d.shift<=-.16&&
        !this.obstacle(x+dz*desired,y,z-dx*desired,dx,dz,l+.83,w+.025))d.passing=false;
    }else if(look&&w>=.096&&l<=.32&&look.w+w+.02<=.34&&desired>0&&d.shift>.12&&(d.straight??0)>=10&&
      look.dx*dx+look.dz*dz>.98&&look.velocity>.32&&look.velocity<(d.cruise??0)*.88&&
      !this.signals?.approach(x,z,dx,dz,y)&&!this.signals?.approach(x+dx*4,z+dz*4,dx,dz,y)&&
      !this.signals?.approach(x+dx*8,z+dz*8,dx,dz,y)&&!this.hold?.(x+dx*2,z+dz*2,dx,dz,l,true,y)&&
      !this.obstacle(x-dz*.17,y,z+dx*.17,dx,dz,l+.96,w+.02)){
      d.passing=true;
    }
    const blocked=look&&(d.waiting??0)>1.1&&Math.abs(look.velocity)<.04;
    const bypass=blocked&&lane===0&&inside>=.15&&w+look.w+.025<margin+.13&&!d.turning&&
      !this.signals?.approach(x,z,dx,dz,y);
    const wedged=blocked&&(d.waiting??0)>2&&look.dx*dx+look.dz*dz<.87;
    const target=wedged?((look.x-x)*dz-(look.z-z)*dx>d.shift?-inside:outside):
      bypass?-.16:oncoming?outside:d.filtering?Math.min(outside,.29):d.passing?-.17:desired;
    const delta=(d.filtering?.26:d.passing?.31:.36)*Math.min(dt,.15);
    const next=d.slot?d.shift+Math.max(-delta,Math.min(delta,target-d.shift)):target;
    let shift=Math.max(-inside,Math.min(outside,next));
    // Keep the entire body clear of façades, including the overhang on bends.
    // Prefer the original lane and only steer within the painted carriageway.
    const tip=Math.max(0,l-w*.5);
    // At a kerb or a stopped queue several steering options can resolve
    // to the same offset. Nothing changes in the occupancy grid until success.
    const initial=shift,previous=Math.max(-inside,Math.min(outside,d.shift));
    let outerAttempt=NaN;
    for(let attempt=0;attempt<4;attempt++){
      if(attempt===1){
        if(shift===previous)continue;
        shift=previous;
      }
      if(attempt>=2){
        const limit=attempt===2?outside:-inside;
        shift=d.slot?Math.max(-inside,Math.min(outside,d.shift+Math.max(-delta,Math.min(delta,limit-d.shift)))):limit;
        if(shift===initial||shift===previous||shift===outerAttempt)continue;
        outerAttempt=shift;
      }
      const u=x+shift*dz,v=z-shift*dx;
      if(this.obstacle(u,y,v,dx,dz,l,w))continue;
      if(this.vehicleFits){
        if(!this.vehicleFits(u,v,y,w,dx*tip,dz*tip))continue;
      }else if(clearance&&(clearance(u,v,y,w)<w||clearance(u+dx*tip,v+dz*tip,y,w)<w||
         clearance(u-dx*tip,v-dz*tip,y,w)<w))continue;
      d.shift=shift;
      d.frame=this.frame;
      const velocity=d.slot&&dt>0?((u-d.slot.x)*dx+(v-d.slot.z)*dz)/dt:0;
      d.slot=this.current.add(u,y,v,dx,dz,l,w,velocity);
      return true;
    }
    return false;
  }
}
