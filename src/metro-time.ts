import { METRES_PER_MAP_UNIT } from './geo.mjs';
import type { MetroService, MetroTimetable, MetroTrip, Route } from './transit-data';

export const DAY_SECONDS = 86400;
export const IST_OFFSET_MS = 330 * 60_000;

export type ActiveMetroTrip = { trip: MetroTrip; epochSeconds: number; days?: readonly number[] };
export type ActiveMetro = Map<string, ActiveMetroTrip[]>;

export type RailProgress = { distance:number; speedKmh:number; direction:1|-1; stopDistance?:(distance:number)=>number };
export function railCallOffset(progress:RailProgress,distance:number) {
  return ((progress.stopDistance?.(distance)??distance)-progress.distance)*progress.direction;
}

function serviceRuns(service: MetroService, date: string, day: number) {
  if (service.removed?.includes(date)) return false;
  return service.added?.includes(date) || (date >= service.start && date <= service.end && Boolean(service.days[day]));
}

export function localMidnight(now: number) {
  const dayMs = DAY_SECONDS * 1000;
  return Math.floor((now + IST_OFFSET_MS) / dayMs) * dayMs;
}

function serviceDateKey(date: Date) {
  return date.toISOString().slice(0, 10).replaceAll('-', '');
}

export function metroKey(route: string, direction: number) {
  return `${route}:${direction}`;
}

/** Keep a running trip in the same mesh slot until its own run ends. */
export function assignMetroSlots(slots: (ActiveMetroTrip | undefined)[], active: readonly ActiveMetroTrip[]) {
  const waiting = [...active];
  for (const [index, current] of slots.entries()) {
    if (!current) continue;
    const match = waiting.findIndex(next => next.trip === current.trip && next.epochSeconds === current.epochSeconds);
    if (match === -1) slots[index] = undefined;
    else waiting.splice(match, 1);
  }
  for (const trip of waiting) {
    const slot = slots.indexOf(undefined);
    if (slot === -1) break;
    slots[slot] = trip;
  }
}

/** Find overlapping trips at the Hyderabad service day and on the preceding service day after midnight. */
export function getActiveMetro(timetable: MetroTimetable, now: number, historical=false,turns?:Map<MetroTrip,TurnPlan>,lookAhead=0): ActiveMetro | undefined {
  const midnight = localMidnight(now);
  const today = serviceDateKey(new Date(midnight));
  if (!historical&&(today < timetable.meta.validFrom || today > timetable.meta.validTo)) return;
  const start=timetable.meta.validFrom;
  const archiveStart=new Date(Date.UTC(+start.slice(0,4),+start.slice(4,6)-1,+start.slice(6,8)));
  const result: ActiveMetro = new Map();
  for (const daysAgo of [0, 1]) {
    const serviceDate = new Date(midnight - daysAgo * DAY_SECONDS * 1000);
    const replayDay=(serviceDate.getUTCDay()-archiveStart.getUTCDay()+7)%7;
    const key = serviceDateKey(historical?new Date(archiveStart.getTime()+replayDay*DAY_SECONDS*1000):serviceDate);
    const epochSeconds = (serviceDate.getTime() - IST_OFFSET_MS) / 1000;
    const seconds = now / 1000 - epochSeconds;
    const services = Object.entries(timetable.services).filter(([, service]) => serviceRuns(service, key, serviceDate.getUTCDay()));
    for (const [route, directions] of Object.entries(timetable.routes)) {
      for (const { direction, byService } of directions) {
        const routeKey = metroKey(route, direction);
        const active = result.get(routeKey) ?? [];
        result.set(routeKey, active);
        for (const [service,calendar] of services) {
          for (const trip of byService[service] ?? []) {
            if (trip.start > seconds+lookAhead) break;
            const end=trip.start+trip.stops[trip.stops.length-1][0];
            if(seconds>end+(turns?900:0))continue;
            const until=turns?.get(trip)?.inbound?.departure;
            if(turns?seconds<(until??end+8):seconds<=end)active.push({trip,epochSeconds,days:calendar.days});
          }
        }
      }
    }
  }
  return result;
}

/** Find the next published departure in Hyderabad local time, including overnight continuations. */
export function getNextMetroDeparture(timetable: MetroTimetable, now: number) {
  const midnight = localMidnight(now);
  let earliest = Infinity;
  for (let day = -1; day < 8; day++) {
    const serviceDate = new Date(midnight + day * DAY_SECONDS * 1000);
    const key = serviceDateKey(serviceDate);
    if (key > timetable.meta.validTo || serviceDate.getTime() - IST_OFFSET_MS > earliest) break;
    if (key < timetable.meta.validFrom) continue;
    const epoch = serviceDate.getTime() - IST_OFFSET_MS;
    const seconds = (now - epoch) / 1000;
    const services = Object.entries(timetable.services).filter(([, service]) => serviceRuns(service, key, serviceDate.getUTCDay()));
    for (const directions of Object.values(timetable.routes)) {
      for (const { byService } of directions) {
        for (const [service] of services) {
          const departure = byService[service]?.find(({ start }) => start >= seconds)?.start;
          if (departure !== undefined) earliest = Math.min(earliest, epoch + departure * 1000);
        }
      }
    }
  }
  return Number.isFinite(earliest) ? earliest : undefined;
}

export function easedRailProgress(u: number, blend = 0.16) {
  return u < blend ? u * u / (2 * blend * (1 - blend)) : u > 1 - blend ?
    1 - (1 - u) ** 2 / (2 * blend * (1 - blend)) : (u - blend / 2) / (1 - blend);
}

export function scheduledDistance({ trip, epochSeconds }: ActiveMetroTrip, now: number) {
  const seconds = now / 1000 - epochSeconds - trip.start;
  const stops = trip.motionStops ?? trip.stops;
  const last = stops[stops.length - 1];
  if (seconds <= 0) return stops[0][2];
  if (seconds >= last[0]) return last[2];
  for (let i = 1; i < stops.length; i++) {
    const [arrival, departure, distance] = stops[i];
    const [, priorDeparture, priorDistance] = stops[i - 1];
    if (seconds < arrival) {
      const duration = Math.max(1, arrival - priorDeparture);
      const progress = Math.max(0, (seconds - priorDeparture) / duration);
      const blend = trip.motionStops ? Math.min(.16, 16 / duration) : .16;
      return priorDistance + (distance - priorDistance) * easedRailProgress(progress, blend);
    }
    if (seconds <= departure) return distance;
  }
  return last[2];
}

export function scheduledSpeedKmh(trip: ActiveMetroTrip, now: number, visibleDistance = (distance: number) => distance) {
  const before = visibleDistance(scheduledDistance(trip, now - 500));
  const after = visibleDistance(scheduledDistance(trip, now + 500));
  return Math.round(Math.abs(after - before) * METRES_PER_MAP_UNIT * 3.6);
}

// The dispatcher can briefly accelerate a delayed train to regain its slot.
// Keep the inspector tied to the occupied leg, even after the booked time.
// These are display estimates, never inputs to signalling or train movement.
export function reportedRailSpeedKmh(active:ActiveMetroTrip,now:number,kind:'metro'|'local'|'express'|'fast',progress?:RailProgress) {
  const speed=progress?.speedKmh??scheduledSpeedKmh(active,now);
  if(speed<=0)return 0;
  if(kind==='metro')return Math.min(80,speed);

  const {trip,epochSeconds}=active;
  const seconds=now/1000-epochSeconds-trip.start;
  const stops=trip.motionStops??trip.stops;
  for(let i=1;i<stops.length;i++){
    const [arrival,,to]=stops[i];
    if(progress?railCallOffset(progress,to)<=0:seconds>=arrival)continue;
    const [prior,departure,from]=stops[i-1];
    const km=Math.abs(to-from)*METRES_PER_MAP_UNIT/1000;
    const running=Math.max(1,arrival-departure);
    // Match the cruise portion of easedRailProgress. Allow for a normal
    // dwell on local services where minute-rounded calls compress runs.
    const ramp=trip.motionStops?Math.min(16,running*.16):running*.16;
    const dwell=kind==='local'?Math.min(60,departure-prior):0;
    // The incoming speed is already rounded. Round the ceiling up so a
    // plausible whole-km/h reading survives small timetable differences.
    const cruise=Math.ceil(km*3600/(running-ramp+dwell));
    // Short urban hops leave less room to build speed. These envelopes
    // describe the city map, not the design speed of the rolling stock.
    const limit=kind==='local'?Math.min(55,30+5*km):Math.min(kind==='fast'?130:110,55+4*km);
    return Math.round(Math.min(speed,cruise,limit));
  }
  return 0;
}

// A single arrival can supply one reverse departure at the same terminal.
// Pick a clear crossover window on the way in or on the way out. At the
// Green Line's JBS end there is enough mapped track beyond the platform
// to run forward and reverse clear of the station.
export type MetroTurn={arrival:number;departure:number;cross:'in'|'out'|'tail'};
type TurnPlan={inbound?:MetroTurn;outbound?:MetroTurn};

export function metroTurnPlan(timetable:MetroTimetable){
  const plans=new Map<MetroTrip,TurnPlan>();
  for(const [line,directions] of Object.entries(timetable.routes))for(const inbound of directions){
    const outbound=directions.find(d=>d.direction!==inbound.direction);
    if(!outbound)continue;
    for(const [service,runs] of Object.entries(inbound.byService)){
      const end=(r:MetroTrip)=>r.start+r.stops.at(-1)![0];
      // Short workings can turn back mid-line. Keep them out of the
      // terminal pairing so they never consume an unrelated departure.
      const terminal=(inbound.direction===1?Math.max:Math.min)(...runs.map(r=>r.stops.at(-1)![2]));
      const arrivals=runs.filter(r=>Math.abs(r.stops.at(-1)![2]-terminal)<1).sort((a,b)=>end(a)-end(b));
      const departures=(outbound.byService[service]??[]).filter(r=>Math.abs(r.stops[0][2]-terminal)<1);
      let cursor=0;
      for(const [i,trip] of arrivals.entries()){
        const arrival=end(trip),at=trip.stops.at(-1)![2];
        while(cursor<departures.length&&departures[cursor].start<arrival)cursor++;
        const next=departures[cursor];
        if(!next)break;
        const departure=next.start;
        const following=i+1<arrivals.length?end(arrivals[i+1]):Infinity;
        if(departure-arrival>900||departure>=following)continue;
        const prior=departures[cursor-1]?.start??-Infinity;
        const tail=line==='metro-green'&&at<60&&departure-arrival>=60&&following-departure>60;
        // A large gap in arrival times can include a train already
        // dwelling on the approach. Check its position past the crossover.
        const arrivalClear=!arrivals[i+1]||following-departure>60&&
          Math.abs(scheduledDistance({trip:arrivals[i+1],epochSeconds:0},(departure+40)*1000)-at)>24;
        const departureClear=!departures[cursor-1]||arrival-prior>60&&
          Math.abs(scheduledDistance({trip:departures[cursor-1],epochSeconds:0},(arrival-40)*1000)-at)>24;
        const cross=tail?'tail':arrivalClear?'out':departureClear?'in':undefined;
        if(!cross)continue;
        const turn:MetroTurn={arrival,departure,cross};
        plans.set(trip,{...plans.get(trip),inbound:turn});
        plans.set(next,{...plans.get(next),outbound:turn});
        cursor++;
      }
    }
  }
  return plans;
}

export function turnbackPosition(turn:MetroTurn,seconds:number,at:number){
  const t=Math.min(seconds-turn.arrival,turn.departure-seconds);
  return at-13*easedRailProgress(Math.max(0,Math.min(1,(t-6)/22)));
}


// A short working can start or finish partway along a line. Match the
// timetable's track distances to the nearest platform on that line only.
export class MetroLine {
  readonly route: Route;
  private readonly platforms=new Map<number,Route['stops'][number]>();

  constructor(route:Route) {
    this.route=route;
  }

  platform(at:number){
    let stop=this.platforms.get(at);
    if(!stop){
      stop=this.route.stops.reduce((a,b)=>Math.abs((b.surveyAt??b.at)-at)<Math.abs((a.surveyAt??a.at)-at)?b:a);
      this.platforms.set(at,stop);
    }
    return stop;
  }

  station(at:number) {
    return this.platform(at).id;
  }
}

// Keep calls briefly after a set leaves its final stop. The next visible
// frame can also reconstruct recent calls from trains already in motion.
export class MetroArrivals {
  private second=-Infinity;
  readonly calls=new Map<string,number[]>();
  reset(){this.second=-Infinity;this.calls.clear();}

  update(now:number,slots:ReadonlyMap<string,readonly (ActiveMetroTrip|undefined)[]>,lines:ReadonlyMap<string,Pick<MetroLine,'station'>>){
    const second=Math.floor(now);
    if(second===this.second)return;
    if(second<this.second)this.reset();
    this.second=second;
    for(const [id,times] of this.calls){
      while(times.length&&now-times[0]>90)times.shift();
      if(!times.length)this.calls.delete(id);
    }
    for(const [key,trains] of slots){
      const line=lines.get(key.slice(0,key.lastIndexOf(':')));
      if(!line)continue;
      for(const active of trains){
        if(!active)continue;
        const {trip,epochSeconds}=active;
        // The first stop boards only. Never turn a turnback into an arrival.
        for(let i=1;i<trip.stops.length;i++){
          const [arrival,,at]=trip.stops[i],time=epochSeconds+trip.start+arrival;
          if(time>now)break;
          if(now-time>90)continue;
          const id=line.station(at),times=this.calls.get(id);
          if(!times)this.calls.set(id,[time]);
          else if(!times.some(t=>Math.abs(time-t)<10)){
            times.push(time);
            times.sort((a,b)=>a-b);
          }
        }
      }
    }
  }
}

export function metroRunKey(line:string,active:ActiveMetroTrip) {
  const {start,stops}=active.trip;
  return line+':'+(active.epochSeconds+start)+':'+stops[0][2]+':'+stops.at(-1)![2];
}

export type MetroDeparture = ActiveMetroTrip & {at:number; destination:string; line:Route};

/** Next two boardable departures per direction, including short turns and overnight service. */
export function stationDepartures(timetable:MetroTimetable,lines:ReadonlyMap<string,MetroLine>,station:string,now:number) {
  const midnight=localMidnight(now);
  const result:MetroDeparture[]=[];
  for(const [id,line] of lines){
    if(!line.route.stops.some(stop=>stop.id===station))continue;
    for(const direction of timetable.routes[id]??[]){
      const next:MetroDeparture[]=[];
      for(let day=-1;day<8;day++){
        const date=new Date(midnight+day*DAY_SECONDS*1000);
        const key=serviceDateKey(date),epochSeconds=(date.getTime()-IST_OFFSET_MS)/1000;
        if(key>timetable.meta.validTo||next.length===2&&epochSeconds*1000>next[1].at)break;
        if(key<timetable.meta.validFrom)continue;
        for(const [service,trips] of Object.entries(direction.byService)){
          if(!serviceRuns(timetable.services[service],key,date.getUTCDay()))continue;
          for(const trip of trips){
            const start=epochSeconds+trip.start,end=trip.stops.at(-1)!;
            if(next.length===2&&start*1000>next[1].at)break;
            if((start+end[0])*1000<now)continue;
            const index=trip.stops.findIndex(stop=>line.station(stop[2])===station);
            if(index<0||index===trip.stops.length-1)continue;
            const at=(start+trip.stops[index][1])*1000;
            if(at<now||next.length===2&&at>=next[1].at)continue;
            next.push({trip,epochSeconds,at,destination:line.station(end[2]),line:line.route});
            next.sort((a,b)=>a.at-b.at);
            if(next.length>2)next.pop();
          }
        }
      }
      result.push(...next);
    }
  }
  return result;
}

// The published timetable has no vehicle blocks. Allocate display numbers
// per service day, keeping the same set across paired terminal reversals.
export function metroSetNumbers(timetable:MetroTimetable,turns:ReturnType<typeof metroTurnPlan>){
  const numbers=new Map<MetroTrip,string>();
  for(const service of Object.keys(timetable.services)){
    const trips=Object.values(timetable.routes).flatMap(directions=>directions.flatMap(d=>d.byService[service]??[]))
      .sort((a,b)=>a.start-b.start);
    const available:number[]=[],handoff=new Map<MetroTurn,number>();
    for(const trip of trips){
      const plan=turns.get(trip);
      let index=plan?.outbound?handoff.get(plan.outbound):undefined;
      if(index===undefined){
        index=available.findIndex(end=>end<=trip.start);
        if(index<0)index=available.length;
      }
      numbers.set(trip,String(index+1).padStart(2,'0'));
      if(plan?.inbound){
        handoff.set(plan.inbound,index);
        available[index]=Infinity;
      }else available[index]=trip.start+trip.stops.at(-1)![0]+8;
    }
  }
  return numbers;
}
