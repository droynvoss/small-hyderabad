type SearchablePlace={id:string;aliases?:readonly string[]};
type SearchableResult={name:string;category:string;place?:SearchablePlace};
export function normalizePlaceName(text:string):string;
export function placeResultIcon(result:SearchableResult,stationKind?:'metro'|'rail'):'tram'|'train'|'bus'|'map-pin';
export function rankPlaceResults<T extends SearchableResult>(index:readonly T[],query:string,limit?:number,featured?:ReadonlySet<string>,loadFallback?:()=>readonly T[]):T[];
