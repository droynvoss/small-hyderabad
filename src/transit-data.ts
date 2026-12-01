export type MapPoint = [number, number];
export type TransitKind = 'metro' | 'rail';
export type TransportFocus = 'city' | 'aircraft' | TransitKind;

export interface Station {
  id: string;
  name: string;
  p: MapPoint;
  lines: string[];
  kind: TransitKind;
  platforms?: {line: string; p: MapPoint; heading: number}[];
}

export interface Route {
  id: string;
  name: string;
  color: string;
  kind: TransitKind;
  p: MapPoint[];
  stops: { id: string; at: number }[];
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
