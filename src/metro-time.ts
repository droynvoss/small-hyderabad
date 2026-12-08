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
export function getActiveMetro(timetable: MetroTimetable, now: number, historical=false): ActiveMetro | undefined {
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
            if (seconds <= trip.start + trip.stops[trip.stops.length - 1][0]) active.push({ trip, epochSeconds, days:calendar.days });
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
