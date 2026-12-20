import { expressCalls, describeExpress } from './express-time.ts';
import { getActiveMetro, localMidnight, IST_OFFSET_MS, type ActiveMetroTrip } from './metro-time.ts';
import type { MetroTimetable } from './transit-data';

export type StationCall=ActiveMetroTrip & {at:number;number:string;destination:string};

export function railBoard(station:string,now:number,timetable:MetroTimetable|undefined,names:ReadonlyMap<string,string>){
  const calls:StationCall[]=[];
  const until=now+86400000;
  // Each service day is visited once, including the previous night's spillover.
  if(timetable){
    const tomorrow=localMidnight(now)-IST_OFFSET_MS+86400000;
    for(const anchor of [now,tomorrow]){
      const groups=getActiveMetro(timetable,anchor,true,undefined,(until-anchor)/1000);
      if(!groups)continue;
      for(const runs of groups.values())for(const run of runs){
        if(anchor===tomorrow&&run.epochSeconds*1000<tomorrow)continue;
        const {trip,epochSeconds}=run;
        if(!trip.stations||!trip.id)continue;
        const destination=names.get(trip.stations.at(-1)!);
        if(!destination)continue;
        for(let i=0;i<trip.stops.length-1;i++){
          if(trip.stations[i]!==station)continue;
          const at=(epochSeconds+trip.start+trip.stops[i][1])*1000;
          if(at>=now&&at<until)calls.push({...run,at,number:trip.id,destination});
        }
      }
    }
  }
  for(const {run,trip,at,epochSeconds} of expressCalls(station,now)){
    const {number,destination}=describeExpress(run,{trip,epochSeconds},now);
    calls.push({trip,at,epochSeconds,number,destination:destination||run.service.name});
  }
  return calls.sort((a,b)=>a.at-b.at||a.number.localeCompare(b.number)).slice(0,4);
}
