import { remainingCorrection } from './flight-profile.ts';
import { flightPoseBetween, pavedLink, type FlightTrack } from './flight-motion.ts';

type Point={x:number;y:number;z:number};
type Sample=Point & {time:number;air:boolean;dx:number;dy:number;dz:number};
type Positions={setXYZ:(i:number,x:number,y:number,z:number)=>unknown};
type Colors={setXYZW:(i:number,r:number,g:number,b:number,a:number)=>unknown};
export const TRAIL_AGE_MS=360_000;
const SAMPLE_MS=1000;
const HISTORY=32,STEPS=10;
const MAX_SAMPLES=TRAIL_AGE_MS/SAMPLE_MS+128;
export const TRAIL_VERTICES=HISTORY*STEPS+MAX_SAMPLES+2;

type Knot=Point & {time:number;air:boolean;fix?:FlightTrack};

// A late fix can leave a whole backwards leg made of otherwise smooth
// display samples. Bridge only paired, opposing kinks with aligned entry
// and exit directions. Never bridge through a landing or a real circuit.
function bridgeCorrection(points:Knot[],count:number){
  let turn=0,cross=0;
  for(let i=1;i<count-1;i++){
    const a=points[i-1],b=points[i],c=points[i+1];
    if(!a.air||!b.air||!c.air){turn=0;continue;}
    const x=b.x-a.x,z=b.z-a.z,u=c.x-b.x,v=c.z-b.z;
    if(x*u+z*v>=0)continue;
    const bend=x*v-z*u;
    if(turn&&b.time-points[turn].time<=24000&&cross*bend<=0){
      const entry=points[turn],before=points[turn-1];
      if((entry.x-before.x)*u+(entry.z-before.z)*v>0){
        const margin=Math.min(14000,b.time-entry.time);
        let left=turn,right=i;
        while(left>0&&points[left-1].air&&entry.time-points[left-1].time<=margin)left--;
        while(right+1<count&&points[right+1].air&&points[right+1].time-b.time<=margin)right++;
        const start=points[left],end=points[right];
        if(left<turn&&right>i){
          for(let j=left+1;j<right;j++){
            const p=points[j],t=(p.time-start.time)/(end.time-start.time);
            p.x=start.x+(end.x-start.x)*t;
            p.z=start.z+(end.z-start.z)*t;
          }
          turn=0;
          continue;
        }
      }
    }
    turn=i;cross=bend;
  }
}

// A stale report or a correction can fold the line back on itself. Remove
// isolated reversals in the drawing only. Preserve sustained turns, ground
// traces, the time cut-off and the exact aircraft position.
function smoothAir(points:Knot[],count:number){
  let used=0;
  for(let i=0;i<count;i++){
    const c=points[i];
    while(used>=2&&c.air){
      const a=points[used-2],b=points[used-1];
      if(!a.air||!b.air||c.time-a.time>45000)break;
      const x=b.x-a.x,z=b.z-a.z,u=c.x-b.x,v=c.z-b.z;
      const dot=x*u+z*v;
      if(dot>=0||dot*dot<.1*(x*x+z*z)*(u*u+v*v))break;
      used--;
    }
    if(used!==i){points[i]=points[used];points[used]=c;}
    used++;
  }
  // Blend only hard corners. Weight by time so uneven sampling doesn't
  // drag a short segment towards its more distant neighbour.
  for(let pass=0;pass<2;pass++){
    for(let j=1;j<used-1;j++){
      const i=pass?used-1-j:j,a=points[i-1],b=points[i],c=points[i+1];
      if(!b.air||!a.air||!c.air||a.time>=c.time)continue;
      const x=b.x-a.x,z=b.z-a.z,u=c.x-b.x,v=c.z-b.z;
      const dot=x*u+z*v;
      if(dot>0&&Math.abs(x*v-z*u)<=dot*.32)continue;
      const t=(b.time-a.time)/(c.time-a.time);
      b.x+=.45*((c.x-a.x)*t-x);
      b.z+=.45*((c.z-a.z)*t-z);
    }
  }
  return used;
}
// A shared tangent through the fixes keeps the join smooth. Scale it to
// each chord, so sparse history cannot pull a short leg into a loop.
function tangent(a:Knot|undefined,b:Knot,c:Knot|undefined){
  if(!a?.air||!b.air||!c?.air)return;
  const ax=b.x-a.x,az=b.z-a.z,bx=c.x-b.x,bz=c.z-b.z;
  const u=Math.hypot(ax,az),v=Math.hypot(bx,bz);
  if(u<1||v<1||ax*bx+az*bz<=0)return;
  const x=ax/u+bx/v,z=az/u+bz/v;
  if(x*x+z*z>3.99999)return;
  return {x:x*.5,z:z*.5};
}

// One short history for the selected aircraft only. Keep display samples
// separate from reports so they can never affect prediction or freshness.
export class FlightTrail {
  private readonly samples:Sample[]=[];
  private readonly display:Knot[]=[];
  private readonly taxiSamples=new WeakMap<FlightTrack,{to:FlightTrack;path?:Float64Array}>();
  private breakAt=-Infinity;
  private blendStart=0;
  private blendMs=1;
  private residual?:Point;

  reset(time=-Infinity){
    this.samples.length=0;
    this.breakAt=time;
    this.residual=undefined;
  }

  // Confirmed taxi segments recur in every frame until they age out. Only
  // the terrain height and fade vary. Replacing either fix invalidates the path.
  private taxiPath(from:FlightTrack,to:FlightTrack){
    const cached=this.taxiSamples.get(from);
    if(cached?.to===to)return cached.path;
    const start=from.report.observedAt,delta=to.report.observedAt-start;
    const path=new Float64Array(STEPS*2);
    for(let k=0;k<STEPS;k++){
      const p=flightPoseBetween(from,to,start+delta*k/STEPS);
      if(!p){
        this.taxiSamples.set(from,{to});
        return;
      }
      path[k*2]=p.x;
      path[k*2+1]=p.z;
    }
    this.taxiSamples.set(from,{to,path});
    return path;
  }

  // Bend just the unconfirmed leg by the same residual as the aircraft.
  // Finish any preceding blend at its current position before retargeting.
  correct(since:number,time:number,offset:Point,seconds:number){
    if(time<=since||seconds<=0)return;
    const t=1-remainingCorrection((time-this.blendStart)/this.blendMs);
    for(const p of this.samples){
      p.x+=p.dx*t;p.y+=p.dy*t;p.z+=p.dz*t;
      const weight=remainingCorrection((p.time-since)/(time-since))-1;
      p.dx=offset.x*weight;p.dy=offset.y*weight;p.dz=offset.z*weight;
    }
    this.residual={...offset};
    this.blendStart=time;
    this.blendMs=seconds*1000;
  }

  draw(time:number,head:Point,fixes:FlightTrack[],ground:(x:number,z:number)=>number,
    points:Positions,colors:Colors,onGround=false){
    const samples=this.samples;
    const t=1-remainingCorrection((time-this.blendStart)/this.blendMs);
    const last=samples.at(-1);
    if(last){
      const elapsed=time-last.time;
      if(elapsed<0||elapsed>92_000||Math.hypot(head.x-last.x-last.dx*t,head.z-last.z-last.dz*t)>elapsed*.043+8)
        this.reset(time);
    }
    const cutoff=time-TRAIL_AGE_MS;
    while(samples.length&&samples[0].time<cutoff)samples.shift();
    // Keep straight legs sparse, but record curved ground paths more often.
    // Only the selected plane has a history, with a fixed vertex budget.
    const prev=samples.at(-2);
    let interval=SAMPLE_MS;
    if(onGround&&last&&prev&&time-last.time>=200){
      const ax=last.x-prev.x,az=last.z-prev.z,bx=head.x-last.x,bz=head.z-last.z;
      if(Math.abs(ax*bz-az*bx)>.025*Math.hypot(ax,az)*Math.hypot(bx,bz))interval=200;
    }
    if(!samples.length||time-samples[samples.length-1].time>=interval){
      if(samples.length===MAX_SAMPLES)samples.shift();
      // New display samples already include the remaining aircraft offset.
      // Remove it in sync with the head, including on a second retarget.
      const offset=t<1?this.residual:undefined;
      const dx=-(offset?.x??0),dy=-(offset?.y??0),dz=-(offset?.z??0);
      samples.push({time,air:!onGround,x:head.x-dx*t,y:head.y-dy*t,z:head.z-dz*t,dx,dy,dz});
    }

    const first=samples[0];
    const knots:Knot[]=[];
    for(let n=Math.max(0,fixes.length-HISTORY);n<fixes.length;n++){
      const fix=fixes[n],at=fix.report.observedAt;
      if(at>=first.time)break;
      if(at<cutoff||at<this.breakAt)continue;
      const [x,z]=fix.position,prior=knots.at(-1);
      if(prior){
        const gap=at-prior.time;
        if(gap<=0||gap>92_000||Math.hypot(x-prior.x,z-prior.z)>gap*.043)knots.length=0;
      }
      knots.push({x,z,y:ground(x,z)+fix.height/10+.24,time:at,air:!fix.report.ground,fix});
    }
    const prior=knots.at(-1);
    let i=0;
    type Tangent=ReturnType<typeof tangent>;
    function curve(a:Knot,b:Knot,from:Tangent,to:Tangent,steps:number){
      const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
      for(let k=0;k<steps;k++){
        const u=k/steps,v=1-u,m=from?u*v*v:0,n=to?-u*u*v:0;
        points.setXYZ(i,a.x+dx*u+m*((from?.x??0)*length-dx)+n*((to?.x??0)*length-dx),
          a.y+(b.y-a.y)*u,a.z+dz*u+m*((from?.z??0)*length-dz)+n*((to?.z??0)*length-dz));
        colors.setXYZW(i++,1,1,1,(a.time+(b.time-a.time)*u-cutoff)/TRAIL_AGE_MS);
      }
    }
    if(prior&&first.time-prior.time<=92_000){
      const x=first.x+first.dx*t,z=first.z+first.dz*t,y=first.y+first.dy*t+.04;
      if(Math.hypot(x-prior.x,z-prior.z)<=(first.time-prior.time)*.043+8){
        const fix=first.air?undefined:fixes.find(f=>f.report.observedAt===first.time);
        knots.push({x,y,z,time:first.time,air:first.air,fix});
        knots.length=smoothAir(knots,knots.length);
        const next=samples[1];
        const continuation=next&&next.time-first.time<2500?
          {...next,x:next.x+next.dx*t,z:next.z+next.dz*t}:undefined;
        let to:ReturnType<typeof tangent>;
        for(let j=0;j<knots.length-1;j++){
          const a=knots[j],b=knots[j+1];
          // Replay the same taxi line as the aircraft instead of drawing
          // a chord between old reports on different sides of a bend.
          if(!a.air&&!b.air&&a.fix?.surface){
            to=undefined;
            if(!b.fix){
              if(!pavedLink(a.fix.surface,a.x,a.z,b.x,b.z)){i=0;continue;}
            }else{
              const path=this.taxiPath(a.fix,b.fix);
              if(!path){i=0;continue;}
              for(let k=0;k<STEPS;k++){
                const at=a.time+(b.time-a.time)*k/STEPS;
                const x=path[k*2],z=path[k*2+1];
                points.setXYZ(i,x,ground(x,z)+.24,z);
                colors.setXYZW(i++,1,1,1,(at-cutoff)/TRAIL_AGE_MS);
              }
              continue;
            }
          }
          const from=to;
          to=tangent(a,b,knots[j+2]??continuation);
          curve(a,b,from,to,from||to?STEPS:1);
        }
      }
    }
    // Reuse scratch vertices so smoothing never changes stored samples
    // or allocates a second trail on every frame.
    const display=this.display;
    let count=0;
    for(const p of samples){
      if(p.time===time)break;
      const q=display[count]??(display[count]={x:0,y:0,z:0,time:0,air:false});
      count++;
      q.x=p.x+p.dx*t;q.y=p.y+p.dy*t+.04;q.z=p.z+p.dz*t;
      q.time=p.time;q.air=p.air;
    }
    const tip=display[count]??(display[count]={x:0,y:0,z:0,time:0,air:false});
    tip.x=head.x;tip.y=head.y+.04;tip.z=head.z;tip.time=time;tip.air=!onGround;
    bridgeCorrection(display,count+1);
    count=smoothAir(display,count+1)-1;
    let from:Tangent;
    for(let j=0;j<count;j++){
      const p=display[j],b=display[j+1],next=j+2<=count?display[j+2]:undefined;
      // Spend spare vertices on tight bends and sparse frames only.
      let to:Tangent;
      if(p.air&&b.air&&next?.air){
        const x=b.x-p.x,z=b.z-p.z,u=next.x-b.x,v=next.z-b.z;
        if(b.time-p.time>2500||next.time-b.time>2500||Math.abs(x*v-z*u)>.17*(x*u+z*v))
          to=tangent(p,b,next);
      }
      if(from||to){
        const spare=TRAIL_VERTICES-i-(count-j);
        curve(p,b,from,to,Math.min(STEPS,spare));
      }else{
        points.setXYZ(i,p.x,p.y,p.z);
        colors.setXYZW(i++,1,1,1,(p.time-cutoff)/TRAIL_AGE_MS);
      }
      from=to;
    }
    points.setXYZ(i,head.x,head.y+.04,head.z);
    colors.setXYZW(i,1,1,1,1);
    return i+1;
  }
}
