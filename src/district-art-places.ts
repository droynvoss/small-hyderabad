import type { CitySite } from './city-site-places';

type DistrictContext='waterfront'|'oldCity'|'raidurg'|'ridge';
export type DistrictArtKey=`district-art:${DistrictContext}`;

const districts=[
  ['waterfront',[110,-205],240,[470,810]],
  ['oldCity',[103,441],169,[330,675]],
  ['raidurg',[-924,-255],235,[392,750]],
  ['ridge',[-945,-168],228,[160,285]],
] satisfies [DistrictContext,CitySite['center'],number,NonNullable<CitySite['detailSpan']>][];
export const districtArtSites:CitySite[]=districts.map(([district,center,radius,detailSpan])=>({
  key:`district-art:${district}`,id:`district-art-${district}`,name:'',category:'',fact:'',
  center,radius,detailSpan,angle:.80,span:120,lift:0,footprintIds:[],
}));
