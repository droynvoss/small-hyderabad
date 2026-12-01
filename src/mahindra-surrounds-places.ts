import type { CitySite } from './city-site-places';
import index from './mahindra-surrounds-footprints.json';
import type { MapPoint } from './transit-data';

type Block = keyof typeof index;
export type MahindraSurroundsKey = `mahindra-surrounds-${Block}`;

const names:Record<Block,string>={
  gate:'Satyam Street',
  west:'Bahadurpally residential streets',
  north:'Satyam Street north approach',
};

export const mahindraSurroundSites:CitySite[]= (Object.keys(index) as Block[]).map(block=>{
  const {center,radius,ids}=index[block];
  const key:MahindraSurroundsKey=`mahindra-surrounds-${block}`;
  return {
    key,id:key,name:names[block],category:'Bahadurpally',center:center as MapPoint,radius,
    span:65,angle:0,lift:0,importance:block==='gate'?2:1,
    detailSpan:block==='gate'?[97,173]:[78,144],fact:'',
    footprintIds:ids.map(([id])=>String(id)),
    footprintHeights:ids.map(([,height])=>Number(height)),
  };
});
