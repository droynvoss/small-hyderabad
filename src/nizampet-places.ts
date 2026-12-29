import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import index from './nizampet-footprints.json';

export type NizampetKey='nizampet:hill'|'nizampet:school'|`nizampet:villas-${string}`;
type Ownership={ids:[string,number][]};
const footprints=(b:Ownership)=>({
  footprintIds:b.ids.map(([id])=>id),
  footprintHeights:b.ids.map(([,height])=>height),
});
const tiles=index as unknown as Record<string,Ownership&{center:MapPoint;radius:number}>;

export const nizampetSites:CitySite[]=[
  {
    key:'nizampet:hill',id:'hill-county-nizampet',name:'Hill County, Nizampet',category:'Nizampet · Residential township',
    center:[-932.9,-1385.1],pin:[-937.6,-1379.7],span:114,angle:.91,polar:.86,
    clearTrees:[-960.1,-1372.5,-943.5,-1349.6],
    radius:73,lift:4.1,detailSpan:[159,286],labelSpan:405,importance:5,
    fact:'Villa streets lead to the Downtown Club, its pool and the gardens between eleven towers. A cricket lawn and outdoor courts lie near the south gate.',
    aliases:['Hill County','Maytas Hill County','Hill County Bachupally','Hill County Apartments','The Downtown Club','Hill County Villas'],
    ...footprints(tiles.hill),
  },
  {
    key:'nizampet:school',id:'ganges-valley-school',name:'Ganges Valley School',category:'Nizampet · School',
    center:[-1066.65,-1287.0],pin:[-1066.12,-1289.46],span:36,angle:2.84,polar:.87,
    radius:19,lift:1.53,detailSpan:[100,185],labelSpan:165,importance:4,
    clearTrees:[-1075.11,-1298.65,-1060.77,-1273.14],
    fact:'The CBSE school opened in 2012 on the GRIET campus in Nizampet. Its sports facilities include two basketball courts, tennis and four indoor badminton courts.',
    aliases:['Ganges Valley Nizampet','Ganges Valley School Hyderabad','Ganges Valley School Bachupally','GVS Nizampet'],
    ...footprints(tiles.school),
  },
];

export const nizampetVillas:CitySite[]=Object.entries(tiles).flatMap(([key,tile])=>{
  if(!key.startsWith('villas-'))return [];
  return [{
    key:`nizampet:${key}` as NizampetKey,id:`hill-county-${key}`,name:'Hill County villas',category:'Residential streets',
    center:tile.center,radius:tile.radius,span:72,angle:0,lift:0,detailSpan:[92,176],importance:1,fact:'',
    ...footprints(tile),
  }];
});

