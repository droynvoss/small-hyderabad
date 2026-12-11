import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import index from './secunderabad-additions-index.json';

export type SecunderabadContext = 'apollo'|'concu'|'deccan'|'chimalgi'|'shriJewels'|'premraj'|'indianoil'|'rrc'|'patny'|'patnyStreetfront'|'taj'|'mahakali';

const sites: Record<SecunderabadContext,[string,MapPoint,number]>={
  apollo:['Apollo Hospitals',[421.5,-387.45],12],
  concu:['Conçu',[426.7,-420.57],5],
  deccan:['Deccan House',[372.3,-411.32],9],
  chimalgi:['V.G. Chimalgi',[312.90,-369.14],4],
  shriJewels:['Shri Jewels',[314.26,-370.47],5],
  premraj:['Premraj Jewellers',[315.95,-372.56],6],
  indianoil:['IndianOil',[416.74,-402.73],5],
  rrc:['Railway Recreation Club',[517.42,-396.23],34],
  patny:['Patny Central Mall',[314.75,-386.95],11],
  patnyStreetfront:['The Chennai Shopping Mall – Patny Center',[315.10,-392.48],7],
  taj:['Taj Mahal Hotel, Secunderabad',[310.0,-394.2],7],
  mahakali:['Ujjaini Mahakali Temple',[277.00,-353.25],7],
};

const publicPlaces: Partial<Record<SecunderabadContext,Partial<CitySite>>> = {
  chimalgi:{id:'vg-chimalgi',pin:[313.75,-368.33],lift:.74,
    category:'Rashtrapathi Road · Shop',span:13,angle:.62,importance:1,detailSpan:[49,86],labelSpan:73,
    clearTrees:[311.55,-370.86,315.35,-367.74],
    fact:'This Rashtrapathi Road camera shop has been in business since 1924.',
    aliases:['VG Chimalgi','V G Chimalgi','Chimalgi Camera Store']},
  patny:{id:'patny-central-mall',pin:[316.78,-387.38],lift:3.15,
    category:'Patny · Shopping centre',span:24,angle:1.38,importance:4,detailSpan:[100,164],labelSpan:312,
    fact:'Patny Central Mall occupies the large retail block behind Chennai Shopping Mall, along Rashtrapathi Road near Patny Circle.',
    aliases:['Patny Central','Patny Centre','Patny Center','Krishna Complex Patny']},
  taj:{id:'taj-mahal-hotel-secunderabad',pin:[310.16,-395.1],lift:2.1,
    category:'Patny · Hotel and restaurant',span:20,angle:-2.65,importance:3,detailSpan:[83,142],labelSpan:219,
    fact:'The Secunderabad branch of Taj Mahal Hotel stands on Sarojini Devi Road beside Chennai Shopping Mall.',
    aliases:['Taj Mahal Hotel Patny','Taj Mahal Restaurant Secunderabad','Taj Mahal Hotel SD Road']},
  mahakali:{id:'ujjaini-mahakali-temple',pin:[277.73,-353.25],lift:.60,
    category:'General Bazaar · Temple',span:11,angle:1.43,polar:.73,importance:5,detailSpan:[90,146],labelSpan:288,
    fact:'The shrine’s gilded gates open onto Mahankali Street in General Bazaar, where Secunderabad’s Lashkar Bonalu celebrations are centred.',
    aliases:['Sri Ujjaini Mahankali','Ujjaini Mahakali Devasthanam','Ujjaini Mahankali Temple','Lashkar Bonalu temple']},
};

const sitesWithDetails:CitySite[]=index.map(({key,buildings})=>{
  const id=key as SecunderabadContext;
  const [name,center,radius]=sites[id];
  return {
    key:`secunderabad:${id}`,id:`secunderabad-context-${id}`,name,category:'Street context',center,
    span:92,angle:0,lift:0,radius,fact:'',detailSpan:[124,177],
    footprintIds:buildings.map(part=>part.id),footprintHeights:buildings.map(part=>part.h),
    clearTrees:id==='premraj'?[314.52,-374.07,317.27,-371.41]:id==='shriJewels'?[311.55,-370.86,315.35,-367.74]:undefined,
    ...publicPlaces[id],
  };
});

export const secunderabadLocalLandmarks=sitesWithDetails.filter(site=>site.fact);
export const secunderabadAdditions=sitesWithDetails.filter(site=>!site.fact);
