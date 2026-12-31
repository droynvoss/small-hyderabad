import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import index from './kattedan-index.json';

export type Precinct=keyof typeof index;
export type KattedanKey=`kattedan:${Precinct}`;
type Entry=[id:string,name:string,center:MapPoint,angle:number,radius:number,span:number,
  fact:string,aliases:string[]];

// Geographic labels only. The addresses establish manufacturing in the district,
// but do not establish which firm occupies each of the adjoining industrial sheds.
// https://dukesindia.com/wp-content/uploads/2025/01/RFPL-ANNUAL-REPORT-FY-2023-24.pdf#page=3
// https://www.nbpolyfilms.com/infrastructure.php
const entries:Record<Precinct,Entry>={
  madhuban:['madhuban-colony-road-factory-sheds','Madhuban Colony Road Factory Sheds',[-348.1,1122.8],1.24,20,35,
    'Two long roofs carry rows of solar panels on the west side of Madhuban Colony Road. Narrow service lanes run between the factory sheds.',
    ['Madhuban Colony Industrial Sheds','Madhubhan Colony Road Katedan']],
  east:['kattedan-east-workshops','Kattedan East Workshops',[-329.3,1094.2],1.04,16,29,
    'A solar roof and a broad adjoining shed mark the north end of this group of workshops. The lanes open onto the eastern edge of the estate.',
    ['Katedan East Workshops','Kattedan Eastern Industrial Lanes']],
  yards:['gaganpahad-loading-yards','Gaganpahad Loading Yards',[-327.5,1129],-1.13,24,42,
    'Long industrial sheds stand in parallel rows south of the Dukes factory. Side roads lead from Madhuban Colony Road into the loading yards.',
    ['Gagan Pahad Industrial Sheds','Gaganpahad Factory Yards']],
  west:['kattedan-west-workshops','Kattedan West Workshops',[-377.1,1137.9],.61,15,26,
    'Two tall sheds sit at an angle to the tightly spaced rows of smaller workshops on the western side of Kattedan.',
    ['Katedan West Workshops','Kattedan Western Industrial Lanes']],
};

export const kattedanSites:CitySite[]=(Object.keys(entries) as Precinct[]).map(key=>{
  const [id,name,center,angle,radius,span,fact,aliases]=entries[key];
  const parts=index[key] as [string,number][];
  return {key:`kattedan:${key}`,id,name,category:'Kattedan · Industrial buildings',center,angle,radius,span,
    fact,aliases,importance:3,lift:.86,labelSpan:67,detailSpan:[span*1.35,span*2.5],
    footprintIds:parts.map(([id])=>id),footprintHeights:parts.map(([,h])=>h)};
});
