import { METRES_PER_MAP_UNIT } from './geo.mjs';
import type { MetroService, MetroTimetable, MetroTrip } from './transit-data';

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
export function getActiveMetro(timetable: MetroTimetable, now: number, historical=false,turns?:Map<MetroTrip,TurnPlan>): ActiveMetro | undefined {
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
            if (trip.start > seconds) break;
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
