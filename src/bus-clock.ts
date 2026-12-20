import type { BusRoute } from './bus-routes.ts';

// GTFS legs at a kerb can diverge towards several different destinations.
// Match the direction of travel so the opposite carriageway stays separate.
export function sameKerb(a:number[],b:number[]){
  if(a===b)return true;
  if(Math.hypot(a[0]-b[0],a[1]-b[1])>145)return false;
  function heading(p:number[]){
    let i=2;
    while(i+2<p.length&&Math.hypot(p[i]-p[0],p[i+1]-p[1])<35)i+=2;
    return Math.atan2(p[i+1]-p[1],p[i]-p[0]);
  }
  return Math.cos(heading(a)-heading(b))>.25;
}

export function busCall(start:number,minutes:number,now:number){
  const offset=minutes*60;
  const until=(start+offset-busDaySeconds(now)+86400)%86400;
  return {at:now+until*1000,running:until<=offset};
}


// The timetable specifies airport services but not the actual vehicle on
// each city run. Rotate ordinary, express and Green Metro by departure slot
// so even a route with a fixed 10-minute headway gets a mixed fleet.
export function busLivery(pushpak:boolean,routeIndex:number,slot:number){
  if(pushpak)return 2;
  const phase=(routeIndex+slot)%5;
  return phase===4?3:phase%2;
}

export function busStopTime(minutes:number){
  const t=Math.round(minutes)%1440;
  return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
}

export function busDaySeconds(now:number){
  return (now/1000+19800)%86400;
}

// Use the GTFS offset at each stop. Brake and accelerate within the allotted
// leg, taking boarding time from the start of the next leg.
export function stopDwell(stops:BusRoute['stops'],i:number){
  const here=stops[i],next=stops[i+1];
  return next?(here.dwell??(i===0?0:Math.min(16,(next.minutes-here.minutes)*15))):20;
}

export function busProgress(stops:BusRoute['stops'],elapsed:number){
  if(elapsed<0||elapsed>stops.at(-1)!.minutes*60+20)return;
  let i=0;
  while(i+1<stops.length&&elapsed>=stops[i+1].minutes*60)i++;
  const here=stops[i],next=stops[i+1];
  if(!next)return {index:i,fraction:0,boarding:true};
  const duration=(next.minutes-here.minutes)*60;
  const dwell=stopDwell(stops,i);
  const u=Math.max(0,(elapsed-here.minutes*60-dwell)/(duration-dwell));
  const ramp=Math.min(.2,6/(duration-dwell));
  const fraction=u<ramp?u*u/(2*ramp*(1-ramp)):u>1-ramp?1-(1-u)**2/(2*ramp*(1-ramp)):(u-ramp/2)/(1-ramp);
  return {index:i,fraction,boarding:u===0};
}
