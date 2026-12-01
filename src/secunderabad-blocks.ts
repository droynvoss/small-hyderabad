import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import index from './secunderabad-block-index.json';

const blockKeys=['secunderabad:0','secunderabad:1','secunderabad:2','secunderabad:3'] as const;

export const secunderabadBlocks:CitySite[]=index.map(({center,buildings},i)=>({
  key:blockKeys[i],id:`secunderabad-streets-${i}`,
  name:'Central Secunderabad',category:'Secunderabad',center:center as MapPoint,
  span:100,angle:0,lift:0,radius:50,fact:'',detailSpan:[127,174],
  footprintIds:buildings.map(part=>part.id),footprintHeights:buildings.map(part=>part.h),
}));
