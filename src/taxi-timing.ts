// Distances are in 10-metre map units. Limit nose rotation to about nine
// degrees per second and allow 1.6 m/s² for braking and acceleration.
export type TaxiKnot={distance:number;speed:number;time:number};
export const turnSpeed=(radius:number,pace:number)=>Math.min(pace,Math.max(.06,radius*.16));

export function timeTaxi(stops:TaxiKnot[]){
  const limit=(a:TaxiKnot,b:TaxiKnot)=>Math.min(b.speed,Math.sqrt(a.speed*a.speed+.32*Math.abs(a.distance-b.distance)));
  for(let i=stops.length-2;i>=0;i--)stops[i].speed=limit(stops[i+1],stops[i]);
  for(let i=1;i<stops.length;i++){
    const a=stops[i-1],b=stops[i];
    b.speed=limit(a,b);
    b.time=a.time+2*(b.distance-a.distance)/(a.speed+b.speed);
  }
  return stops;
}

export function taxiAt(stops:TaxiKnot[],seconds:number){
  const last=stops.at(-1)!;
  if(seconds>=last.time)return {distance:last.distance,speed:last.speed};
  if(seconds<=0)return {distance:0,speed:stops[0].speed};
  let low=0,high=stops.length-1;
  while(low+1<high){
    const mid=(low+high)>>1;
    if(stops[mid].time<=seconds)low=mid;else high=mid;
  }
  const from=stops[low],to=stops[high],dt=seconds-from.time;
  const speed=from.speed+(to.speed-from.speed)*dt/(to.time-from.time);
  return {distance:from.distance+dt*(from.speed+speed)*.5,speed};
}
