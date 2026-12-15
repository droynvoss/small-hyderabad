import { replacedStreetFootprints } from './city-life-places';
import type { CitySite } from './city-site-places';
import ids from './nampally-frontage-ids.json';

type NampallyPart=keyof typeof ids;
export type NampallyKey=`nampally:${NampallyPart}`;
const bounds:[NampallyPart,CitySite['center'],number][]=[
  ['fair',[60,186],31],
  ['station',[45,133],32],
  ['gardens',[54,75],36],
];
export const nampallyContext:CitySite[]=bounds.map(([part,center,radius])=>({
  key:`nampally:${part}`,id:`nampally-${part}-street`,name:'Nampally street detail',category:'Street context',
  center,span:57,angle:0,lift:0,radius,importance:0,fact:'',detailSpan:[73,129],footprintIds:ids[part].filter(id=>!replacedStreetFootprints.has(id)),
}));
