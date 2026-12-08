type RailPath={points:readonly (readonly number[])[];lengths:Float32Array;length:number};
type TrackIndex=Map<string,unknown[]>;
export function indexRailTracks(ways:readonly {p:readonly (readonly number[])[]}[]):TrackIndex;
export function alignTrainTrack<T extends RailPath>(path:T,index:TrackIndex,direction:1|-1,routeId?:string):T;
export type RailMove<T extends RailPath=RailPath>={key:string;path:T;desired:number;direction:1|-1;halfLength:number;width:number;
  origin?:number;destination?:number};
export class RailTraffic<T extends RailPath=RailPath> {
  readonly positions:ReadonlyMap<string,{distance:number;path:T}>;
  readonly awaiting:ReadonlyMap<string,{afterPosition?:number}>;
  update(moves:readonly RailMove<T>[],now:number):ReadonlyMap<string,{distance:number;path:T}>;
}
