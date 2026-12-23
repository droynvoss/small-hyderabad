import { fetchMap, mapAsset } from './map-assets.ts';
export type MapPoint = [number, number];
export type TransitKind = 'metro' | 'rail';
export type TransportFocus = 'city' | 'aircraft' | 'bus' | TransitKind;

export interface Station {
  id: string;
  name: string;
  p: MapPoint;
  lines: string[];
  kind: TransitKind;
  offMap?: boolean;
  platforms?: {line: string; p: MapPoint; heading: number}[];
}

export interface Route {
  id: string;
  name: string;
  color: string;
  kind: TransitKind;
  trackOnly?: boolean;
  p: MapPoint[];
  stops: { id: string; at: number; surveyAt?: number }[];
}

export interface Airport {
  name: string;
  p: MapPoint;
  runways: { name: string; p: MapPoint[]; width: number }[];
  taxiways: MapPoint[][];
  aprons: MapPoint[][];
  terminals: MapPoint[][];
}

export interface TransitData {
  meta: { source: string; license: string; fetched: string; notes?: string[] };
  stations: Station[];
  routes: Route[];
  airport: Airport;
}

export type MetroStopTime = [arrival: number, departure: number, distance: number];
export type MetroTrip = { id?: string; start: number; stops: MetroStopTime[]; motionStops?: MetroStopTime[]; recoveryStation?: string; stations?: string[] };
export type MetroDirection = { direction: 1 | -1; byService: Record<string, MetroTrip[]> };
export type MetroService = { start: string; end: string; days: number[]; added?: string[]; removed?: string[] };
export type MetroTimetable = {
  meta: { source: string; published: string; updated?: string; validFrom: string; validTo: string };
  services: Record<string, MetroService>;
  routes: Record<string, MetroDirection[]>;
  paths?: (Route & { slots: Partial<Record<1|-1,number>> })[];
};

export async function loadMetroTimetable(kind:'metro'|'mmts'='metro'): Promise<MetroTimetable | undefined> {
  try {
    const response = await fetchMap(mapAsset('data/'+kind+'-timetable.json'), { signal: AbortSignal.timeout(15_000), priority: 'low' });
    if (!response.ok) return;
    const data: MetroTimetable = await response.json();
    if (typeof data.meta?.validFrom === 'string' && data.services && data.routes) return data;
  } catch {
    // Metro mode can still show a demonstration if the timetable is unavailable.
  }
}
