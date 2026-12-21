import type { CitySite } from './city-site-places';
import villas from './saket-villas.json';

export type GardenDistrictKey='garden-district:saket'|'garden-district:kudi';

export const gardenDistricts:CitySite[]=[
  {
    key:'garden-district:saket',id:'saket-township',name:'Saket Township',
    category:'Kapra · Residential township',center:[1179,-1019],pin:[1183,-1009],
    span:65,angle:.32,polar:.89,lift:.87,radius:46,detailSpan:[134,194],importance:5,labelSpan:228,
    fact:'Saket grew in three phases. More than a thousand individually designed villas make up the township.',
    aliases:['Saket Kapra','Saket Township Kapra','Saketh Township'],footprintIds:villas,
  },
  {
    key:'garden-district:kudi',id:'kudikunta-lake',name:'Kudikunta Lake',
    category:'Masjid Banda · Lake',center:[-1263,-692],pin:[-1263.1,-691.6],
    span:37,angle:.3,polar:.82,lift:.34,radius:21,detailSpan:[100,158],importance:5,labelSpan:183,
    fact:'Residents of Masjid Banda spent nearly a decade helping restore Kudi Kunta. The lake reopened in February 2026.',
    aliases:['Kudi Kunta','Kudikunta Lake Kondapur','Kudi Kunta Lake','Masjid Banda Lake'],
    footprintIds:['06fdaff6-bffe-42c0-8439-c6623bfa8c01'],
  },
];
