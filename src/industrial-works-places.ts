import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import index from './industrial-works-index.json';

export type Campus = keyof typeof index;
export type IndustrialWorksKey = `industrial-works:${Campus}`;
type Entry=[id:string,name:string,category:string,fact:string,center:MapPoint,angle:number,
  radius:number,span:number,footprints:[string,number][]];

const aliases:Record<Campus,string[]>={
  miyapur:['Bus Body Building Unit','TSRTC Miyapur Bus Body Building Works'],
  aero:['SVAPL Hardware Park','Sri Venkateswara Aerospace Unit II'],
  astra:['Astra Microwave Hardware Park','Astra Microwave Raviryala'],
  mill:['Manikchand Flour Mill','Hyderabad Flour Mills'],
  dairy:['Mega Dairy Raviryal','Vijaya Dairy Raviryala'],
  godrej:['Godrej Kompally'],
};

export const industrialWorksSites:CitySite[]=(Object.keys(index) as Campus[]).map(k=>{
  const [id,name,category,fact,center,angle,radius,span,parts]=index[k] as Entry;
  return {key:`industrial-works:${k}`,id,name,category,fact,aliases:aliases[k],center,angle,radius,span,
    lift:k==='mill'?2.61:1.65,importance:4,labelSpan:Math.max(118,span*2.35),detailSpan:[span*1.4,span*2.9],
    footprintIds:parts.map(([id])=>id),footprintHeights:parts.map(([,h])=>h)};
});
