import { taxiAt, timeTaxi, turnSpeed, type TaxiKnot } from './taxi-timing.ts';
import { onFinal, glideHeight, type FinalProfile } from './flight-profile.ts';
import * as T from 'three';
import type { FlightPhase } from './flight-motion';
import type { MapPoint } from './transit-data';

export type ArrivalMotion={profile?:FinalProfile;time:number;start:MapPoint;agl:number;touchdown:MapPoint;rollEnd:MapPoint;
  taxi:T.CurvePath<T.Vector2>;taxiLength:number;taxiDuration:number;taxiDelay:number;finalDuration:number;rollDuration:number;rollSpeed?:number;exitSpeed?:number;stops?:TaxiKnot[]};
export type ArrivalSample={x:number;z:number;agl:number;dx:number;dz:number;pace:number;phase:FlightPhase};
type ClearancePoint={x:number;y:number;z:number};
export type AirfieldReservation={first:number;points:ClearancePoint[];radius:number;rollFrom:number;rollUntil:number};
const step=500;
const length=(a:MapPoint,b:MapPoint)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

export function gateArrivalTime(a:ArrivalMotion) {
  return a.time+1000*(a.finalDuration+a.rollDuration+a.taxiDelay+a.taxiDuration);
}

const taxiPace=1.15/.91;
// Plan the braking once per route. Each interval has constant acceleration,
// so the displayed jet and the half-second clearance checks use the same clock.
export function taxiSchedule(taxi:ArrivalMotion['taxi']){
  const stops:TaxiKnot[]=[{distance:0,speed:taxiPace,time:0}];
  const ends=taxi.getCurveLengths();
  for(const [i,curve] of taxi.curves.entries()){
    const start=stops.at(-1)!,span=ends[i]-start.distance;
    if(span<1e-6)continue;
    let speed=taxiPace;
    if(curve instanceof T.QuadraticBezierCurve){
      // Equal-length tangents. The smallest radius occurs at the midpoint.
      const a=curve.v0,b=curve.v1,c=curve.v2;
      const chord=a.distanceTo(c),cross=Math.abs((b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x));
      if(cross>1e-8){
        const radius=chord**3/(4*cross);
        speed=turnSpeed(radius,taxiPace);
      }
    }
    start.speed=Math.min(start.speed,speed);
    const steps=Math.ceil(span/1.5);
    for(let j=1;j<=steps;j++)stops.push({distance:start.distance+span*j/steps,speed,time:0});
  }
  const last=stops.at(-1)!;
  last.speed=0;
  timeTaxi(stops);
  return {taxi,taxiLength:last.distance,taxiDuration:Math.max(9,last.time),stops};
}

function taxiProgress(a:ArrivalMotion,time:number){
  const t=T.MathUtils.clamp(time/a.taxiDuration,0,1);
  const stops=a.stops;
  if(!stops||stops.length<2){
    const braking=.82,linear=2/(1+braking),tail=Math.max(0,t-braking);
    return {u:linear*(t-tail*tail/(2*(1-braking))),pace:a.taxiLength/a.taxiDuration*linear*(1-tail/(1-braking))};
  }
  const duration=stops.at(-1)!.time,seconds=t*duration;
  const {distance,speed}=taxiAt(stops,seconds);
  return {u:distance/a.taxiLength,pace:speed*duration/a.taxiDuration};
}

// Join an in-progress roll at its current speed. From a stop, accelerate briefly.
export function runwayRoll(distance:number,speed:number,exitSpeed=taxiPace){
  if(!distance)return {rollSpeed:speed,exitSpeed,rollDuration:0};
  const ramp=speed<exitSpeed?Math.min(6,2*distance/(speed+exitSpeed)):2*distance/(speed+exitSpeed);
  const coast=Math.max(0,distance-ramp*(speed+exitSpeed)*.5)/exitSpeed;
  return {rollSpeed:speed,exitSpeed,rollDuration:ramp+coast};
}

// Ease the nose up during the flare and settle onto the nose gear after touchdown.
export function arrivalPitch(secondsFromTouchdown:number){
  return .051*T.MathUtils.smoothstep(secondsFromTouchdown,-4,0)*(1-T.MathUtils.smoothstep(secondsFromTouchdown,0,2.6));
}

export function sampleArrival(a:ArrivalMotion,now:number,heading=true):ArrivalSample {
  const elapsed=Math.max(0,(now-a.time)/1000);
  if(elapsed<a.finalDuration){
    if(a.profile)return onFinal(a.start,a.agl,a.profile,elapsed);
    const t=elapsed/a.finalDuration;
    return {x:T.MathUtils.lerp(a.start[0],a.touchdown[0],t),z:T.MathUtils.lerp(a.start[1],a.touchdown[1],t),
      dx:a.touchdown[0]-a.start[0],dz:a.touchdown[1]-a.start[1],agl:glideHeight(a.agl,a.finalDuration,elapsed),
      pace:length(a.start,a.touchdown)/a.finalDuration,phase:'Final approach'};
  }
  if(elapsed<a.finalDuration+a.rollDuration){
    const seconds=elapsed-a.finalDuration,t=seconds/a.rollDuration;
    const distance=length(a.touchdown,a.rollEnd);
    let advance=t*(1.80-.80*t),pace=distance/a.rollDuration*(1.8-1.6*t);
    if(a.rollSpeed!==undefined){
      const exitSpeed=a.exitSpeed??taxiPace;
      const ramp=a.rollSpeed<exitSpeed?Math.min(6,a.rollDuration):a.rollDuration;
      const braking=Math.min(seconds,ramp);
      pace=T.MathUtils.lerp(a.rollSpeed,exitSpeed,braking/ramp);
      advance=((a.rollSpeed+pace)*.5*braking+(seconds-braking)*exitSpeed)/distance;
    }
    return {x:T.MathUtils.lerp(a.touchdown[0],a.rollEnd[0],advance),z:T.MathUtils.lerp(a.touchdown[1],a.rollEnd[1],advance),
      dx:a.rollEnd[0]-a.touchdown[0],dz:a.rollEnd[1]-a.touchdown[1],agl:0,
      pace,phase:'Landing roll'};
  }
  const time=elapsed-a.finalDuration-a.rollDuration-a.taxiDelay;
  const progress=taxiProgress(a,time);
  const u=T.MathUtils.clamp(progress.u,0,1),parked=time>=a.taxiDuration;
  const position=a.taxi.getPoint(u),direction=heading?a.taxi.getTangent(u):undefined;
  const pace=time<0||parked?0:progress.pace;
  return {x:position.x,z:position.y,dx:direction?.x??0,dz:direction?.y??0,agl:0,pace,phase:parked?'Parked':'Taxiing'};
}

export function reserveArrival(a:ArrivalMotion,radius:number,until:number):AirfieldReservation {
  const first=Math.ceil(a.time/step),last=Math.ceil(until/step),points:ClearancePoint[]=[];
  const parked=Math.ceil(gateArrivalTime(a)/step);
  for(let i=first;i<=last;i++){
    if(i>parked&&points.length){points.push(points[points.length-1]);continue;}
    const {x,z,agl}=sampleArrival(a,i*step,false);
    points.push({x,y:agl*.10,z});
  }
  const rollFrom=a.time+a.finalDuration*1000;
  return {first,points,radius,rollFrom,rollUntil:rollFrom+a.rollDuration*1000};
}

export function reservationsConflict(a:AirfieldReservation,b:AirfieldReservation) {
  // The two parallel strips operate as a dependent pair in the illustrated airport.
  if(a.rollUntil>a.rollFrom&&b.rollUntil>b.rollFrom&&a.rollFrom<b.rollUntil+4000&&b.rollFrom<a.rollUntil+4000)return true;
  const end=Math.min(a.first+a.points.length,b.first+b.points.length),clearance=(a.radius+b.radius+.42)**2;
  for(let tick=Math.max(a.first,b.first);tick<end;tick++){
    const i=tick-a.first,j=tick-b.first;
    const p=a.points[i],q=b.points[j],pa=a.points[i+1]??p,qa=b.points[j+1]??q;
    const x=p.x-q.x,y=p.y-q.y,z=p.z-q.z;
    if(Math.abs(x)>28||Math.abs(y)>28||Math.abs(z)>28)continue;
    const dx=pa.x-qa.x-x,dy=pa.y-qa.y-y,dz=pa.z-qa.z-z;
    const squared=dx*dx+dy*dy+dz*dz;
    const u=squared?Math.max(0,Math.min(1,-(x*dx+y*dy+z*dz)/squared)):0;
    if((x+dx*u)**2+(y+dy*u)**2+(z+dz*u)**2<clearance)return true;
  }
  return false;
}

export function reserveParked(at:MapPoint,radius:number,from:number,until:number):AirfieldReservation {
  const first=Math.ceil(from/step),point={x:at[0],z:at[1],y:0};
  return {first,points:Array<ClearancePoint>(Math.max(0,Math.ceil(until/step)-first+1)).fill(point),radius,rollFrom:0,rollUntil:0};
}
