type RailPath={points:readonly (readonly number[])[];lengths:Float32Array;length:number};
type TrackIndex=Map<string,unknown[]>;
export function measuredRail<T extends RailPath>(path:T):{
  points:T['points'];lengths:Float64Array;length:number;at:(distance:number)=>number
};
export const railResetGapMs:number;
export function railServicePriority(service?:{name:string;kind?:string;consist:string}):number;
export function indexRailTracks(ways:readonly {p:readonly (readonly number[])[]}[]):TrackIndex;
export function alignTrainTrack<T extends RailPath>(path:T,index:TrackIndex,direction:1|-1,routeId?:string):T;
export function prepareTrainTrack<T extends RailPath>(path:T,index:TrackIndex,routeId?:string):(direction:1|-1)=>T;
export type RailMove<T extends RailPath=RailPath>={key:string;path:T;desired:number;direction:1|-1;halfLength:number;width:number;
  priority?:number;recoveryStation?:string;endsAt?:number;stops?:readonly (readonly [number,number,number])[];
  origin?:number;destination?:number;forecast?:(time:number)=>number};
export class RailTraffic<T extends RailPath=RailPath> {
  readonly positions:ReadonlyMap<string,{distance:number;path:T;speed?:number}>;
  blocked(key:string,candidate:{distance:number;path:T}):boolean;
  readonly awaiting:ReadonlyMap<string,{retryAt:number}>;
  update(moves:readonly RailMove<T>[],now:number):ReadonlyMap<string,{distance:number;path:T;speed?:number}>;
}
