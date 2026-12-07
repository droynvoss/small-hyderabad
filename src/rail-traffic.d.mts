type RailPath={points:readonly (readonly number[])[];lengths:Float32Array;length:number};
type TrackIndex=Map<string,unknown[]>;
export function indexRailTracks(ways:readonly {p:readonly (readonly number[])[]}[]):TrackIndex;
export function alignTrainTrack<T extends RailPath>(path:T,index:TrackIndex,direction:1|-1,routeId?:string):T;
export type RailMove={key:string;path:RailPath;desired:number;direction:1|-1;halfLength:number;width:number};
export class RailTraffic {
  readonly positions:ReadonlyMap<string,{distance:number}>;
  update(moves:readonly RailMove[],now:number):ReadonlyMap<string,{distance:number}>;
}
