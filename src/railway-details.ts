import type { ExpressDetails } from './express-time';
import { DAY_SECONDS, railCallOffset, scheduledSpeedKmh, type ActiveMetroTrip, type RailProgress } from './metro-time.ts';

export type RailwayDetails = Omit<ExpressDetails,'locomotive'> & { locomotive?: string };

export function mmtsEndpoints(active:ActiveMetroTrip,names:ReadonlyMap<string,string>) {
  const ids=active.trip.stations;
  const origin=ids&&names.get(ids[0]);
  const destination=ids&&names.get(ids[ids.length-1]);
  return origin&&destination?{origin,destination}:undefined;
}

function clock(seconds:number) {
  const minute=Math.floor(seconds%DAY_SECONDS/60);
  return `${String(Math.floor(minute/60)).padStart(2,'0')}:${String(minute%60).padStart(2,'0')}`;
}

const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

export function describeMmts(active:ActiveMetroTrip,now:number,names:ReadonlyMap<string,string>,coachCount:number,progress?:RailProgress):RailwayDetails|undefined {
  const {trip,epochSeconds,days}=active;
  const {id:number,stations,start,stops}=trip;
  const endpoints=mmtsEndpoints(active,names);
  if(!number||!stations||!endpoints)return;
  const elapsed=now/1000-epochSeconds-start;
  const calls=stops.map(([a,d,at],index)=>{
    const offset=progress&&railCallOffset(progress,at);
    return {id:stations[index],a,d,offset,current:offset===undefined?elapsed>=a&&elapsed<=d:progress?.speedKmh===0&&Math.abs(offset)<=1,
      arrival:index===0?undefined:clock(start+a),departure:index===stops.length-1?undefined:clock(start+d)};
  });
  const current=calls.find(call=>call.current)?.id;
  const speedKmh=progress?.speedKmh??(current?0:scheduledSpeedKmh(active,now));
  return {...endpoints,number,name:`${endpoints.origin}–${endpoints.destination}`,kind:'MMTS',operator:'South Central Railway',calls,current,speedKmh,
    previous:calls.filter(call=>call.offset===undefined?call.d<elapsed:call.offset< -1).at(-1)?.id,
    next:calls.find(call=>call.offset===undefined?call.a>elapsed:call.offset>1)?.id,
    coachCount,coachType:'EMU',runningDays:days?.every(Boolean)?'Daily':weekdays.filter((_,i)=>days?.[i]).join(', '),
    scheduleUrl:`https://erail.in/train-enquiry/${encodeURIComponent(number)}`};
}
