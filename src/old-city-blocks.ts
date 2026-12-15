import { replacedStreetFootprints } from './city-life-places';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import index from './old-city-block-index.json';
import kamanInfill from './old-city-kaman-infill.json';

const keys=['old-city:0','old-city:1','old-city:2','old-city:3','old-city:4','old-city:5','old-city:6'] as const;
export const oldCityBlocks:CitySite[]=index.map(({center,buildings},i)=>{
  const parts=(i===1?[...buildings,...kamanInfill]:buildings).filter(b=>!replacedStreetFootprints.has(b.id));
  return {
    key:keys[i],id:`old-city-streets-${i}`,name:'Old City',category:'Street context',center:center as MapPoint,
    span:89,angle:0,lift:0,radius:i>=4?33:47,fact:'',detailSpan:i>=4?[83,130]:[105,157],
    footprintIds:parts.map(part=>part.id),footprintHeights:parts.map(part=>part.h),
  };
});
