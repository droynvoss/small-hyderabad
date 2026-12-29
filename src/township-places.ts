import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import directory from './township-index.json';

type Group='courts'|'east'|'south';
type Entry={id:string;name:string;area:string;center:MapPoint;span:number;radius:number;lift:number;
  angle:number;fact:string;aliases:string[];group:Group;ids:string[];heights:number[]};
export type TownshipKey=`township:${Group}:${string}`;

export const townships:CitySite[]=(directory as Entry[]).map(row=>{
  const {id,name,area,center,angle,span,radius,lift,fact,aliases,group,ids,heights}=row;
  const full=Math.max(65,span*1.3);
  return {
    key:`township:${group}:${id}`,id,name,center,angle,span,radius,lift,fact,aliases,
    category:`${area} · Residential township`,importance:3,labelSpan:Math.max(120,span*2.5),
    detailSpan:[full,full*1.64],footprintIds:ids,footprintHeights:heights,
  };
});
