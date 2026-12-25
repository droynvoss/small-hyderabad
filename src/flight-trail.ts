import { remainingCorrection } from './flight-profile.ts';
import type { FlightTrack } from './flight-motion';

type Point={x:number;y:number;z:number};
type Sample=Point & {time:number;dx:number;dy:number;dz:number};
type Positions={setXYZ:(i:number,x:number,y:number,z:number)=>unknown};
type Colors={setXYZW:(i:number,r:number,g:number,b:number,a:number)=>unknown};
export const TRAIL_AGE_MS=360_000;
const SAMPLE_MS=1000;
const HISTORY=32,STEPS=10;
export const TRAIL_VERTICES=HISTORY*STEPS+TRAIL_AGE_MS/SAMPLE_MS+2;

type Knot=Point & {time:number;air:boolean};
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
  private breakAt=-Infinity;
  private blendStart=0;
  private blendMs=1;
  private residual?:Point;

  reset(time=-Infinity){
    this.samples.length=0;
    this.breakAt=time;
    this.residual=undefined;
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
    points:Positions,colors:Colors){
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
    if(!samples.length||time-samples[samples.length-1].time>=SAMPLE_MS){
      // New display samples already include the remaining aircraft offset.
      // Remove it in sync with the head, including on a second retarget.
      const offset=t<1?this.residual:undefined;
      const dx=-(offset?.x??0),dy=-(offset?.y??0),dz=-(offset?.z??0);
      samples.push({time,x:head.x-dx*t,y:head.y-dy*t,z:head.z-dz*t,dx,dy,dz});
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
      knots.push({x,z,y:ground(x,z)+fix.height/10+.24,time:at,air:!fix.report.ground});
    }
    const prior=knots.at(-1);
    let i=0;
    if(prior&&first.time-prior.time<=92_000){
      const x=first.x+first.dx*t,z=first.z+first.dz*t,y=first.y+first.dy*t+.04;
      if(Math.hypot(x-prior.x,z-prior.z)<=(first.time-prior.time)*.043+8){
        knots.push({x,y,z,time:first.time,air:y>ground(x,z)+1});
        const next=samples[1];
        const continuation=next&&next.time-first.time<2500?
          {...next,x:next.x+next.dx*t,z:next.z+next.dz*t,air:true}:undefined;
        let to:ReturnType<typeof tangent>;
        for(let j=0;j<knots.length-1;j++){
          const a=knots[j],b=knots[j+1],dx=b.x-a.x,dz=b.z-a.z;
          const from=to;
          to=tangent(a,b,knots[j+2]??continuation);
          const length=Math.hypot(dx,dz);
          const steps=from||to?STEPS:1;
          for(let k=0;k<steps;k++){
            const u=k/steps,v=1-u,m=from?u*v*v:0,n=to?-u*u*v:0;
            points.setXYZ(i,a.x+dx*u+m*((from?.x??0)*length-dx)+n*((to?.x??0)*length-dx),
              a.y+(b.y-a.y)*u,a.z+dz*u+m*((from?.z??0)*length-dz)+n*((to?.z??0)*length-dz));
            colors.setXYZW(i++,1,1,1,(a.time+(b.time-a.time)*u-cutoff)/TRAIL_AGE_MS);
          }
        }
      }
    }
    for(const p of samples){
      if(p.time===time)break;
      points.setXYZ(i,p.x+p.dx*t,p.y+p.dy*t+.04,p.z+p.dz*t);
      colors.setXYZW(i++,1,1,1,(p.time-cutoff)/TRAIL_AGE_MS);
    }
    points.setXYZ(i,head.x,head.y+.04,head.z);
    colors.setXYZW(i,1,1,1,1);
    return i+1;
  }
}
