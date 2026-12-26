import { taxiTrace, scheduleTrace } from './taxi-centreline.ts';
import type { Airport, MapPoint } from './transit-data';

const cycleSeconds=354;

export function fallbackRunwaySlots(cycle:number) {
  // Use a repeatable sequence so the animation resumes at the same point after a pause.
  const shift=(Math.imul(cycle+73,1103515245)>>>19)%9;
  return {duration:cycleSeconds,arrivals:[75+shift,212+shift/2],departure:152+shift*.35};
}

// The 09R demo uses the mapped A10 bend. Leave time for the first
// arrival to vacate before the outgoing aircraft reaches the runway.
export function fallbackLineup(field:Airport){
  const [start,end]=field.runways[0].p;
  const x=end[0]-start[0],z=end[1]-start[1],length=Math.hypot(x,z);
  const axis=(d:number):MapPoint=>[start[0]+d*x/length,start[1]+d*z/length];
  const [u,v]=axis(7);
  const entry=field.taxiways.find(path=>{
    const tip=path.at(-1);
    return tip&&Math.hypot(tip[0]-u,tip[1]-v)<.3;
  });
  if(!entry)return;
  const offset=10;
  const trace=taxiTrace([...entry.slice(0,-1),axis(7),axis(offset)]);
  const taxi={trace,direction:1,along:0};
  const stops=scheduleTrace(taxi,trace.distance,.82,true);
  return {taxi,stops,duration:stops.at(-1)!.time,offset};
}

export function fallbackDeparture(elapsed:number,runwayLength:number) {
  const rollDuration=43,climbSeconds=elapsed-rollDuration;
  if(elapsed<0||climbSeconds>78)return;
  const progress=elapsed/rollDuration,rotation=.63*runwayLength;
  const distance=climbSeconds<=0?rotation*progress**1.60:rotation+climbSeconds*(rotation*1.60/rollDuration)+.031*climbSeconds**2;
  return {distance,lift:Math.max(0,climbSeconds)**1.23*.73,onRunway:climbSeconds<=0,
    pitch:climbSeconds>0?.14*Math.min(1,climbSeconds/6):0};
}
