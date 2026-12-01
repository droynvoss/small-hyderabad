import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import index from './secunderabad-additions-index.json';

export type SecunderabadContext = 'apollo'|'concu'|'deccan'|'chimalgi'|'shriJewels'|'premraj'|'bp'|'indianoil'|'rrc';

const sites: Record<SecunderabadContext,[string,MapPoint,number]>={
  apollo:['Apollo Hospitals',[421.5,-387.45],12],
  concu:['Conçu',[426.7,-420.57],5],
  deccan:['Deccan House',[372.3,-411.32],9],
  chimalgi:['V.G. Chimalgi',[312.90,-369.14],4],
  shriJewels:['Shri Jewels',[314.26,-370.47],5],
  premraj:['Premraj Jewellers',[315.95,-372.56],6],
  bp:['Bharat Petroleum',[466.13,-387.64],5],
  indianoil:['IndianOil',[416.74,-402.73],5],
  rrc:['Railway Recreation Club',[517.42,-396.23],34],
};

const storefronts={
  chimalgi:{id:'vg-chimalgi', pin:[313.75,-368.33] as MapPoint,lift:.74,
    fact:'This Rashtrapathi Road camera shop has been in business since 1924.',
    aliases:['VG Chimalgi','V G Chimalgi','Chimalgi Camera Store']},
  shriJewels:{id:'shri-jewels-rashtrapathi-road',pin:[314.82,-369.37] as MapPoint,lift:.87,
    fact:'The gold and diamond showroom adjoins V.G. Chimalgi on Rashtrapathi Road.',
    aliases:['Shri Jewels Secunderabad','Shri Jewels RP Road']},
  premraj:{id:'premraj-jewellers-secunderabad',pin:[316.73,-372.67] as MapPoint,lift:1.18,
    fact:'Premraj Shantilal Jain Jewellers occupies the corner showroom just north of V.G. Chimalgi on Rashtrapathi Road.',
    aliases:['Premraj Shantilal Jain Jewellers','Premraj Jewellers RP Road','Premraj Secunderabad']},
};

const sitesWithDetails:CitySite[]=index.map(({key,buildings})=>{
  const id=key as SecunderabadContext;
  const [name,center,radius]=sites[id];
  const storefront=id==='chimalgi'||id==='shriJewels'||id==='premraj'?storefronts[id]:undefined;
  return {
    key:`secunderabad:${id}`,id:`secunderabad-context-${id}`,name,category:'Street context',center,
    span:92,angle:0,lift:0,radius,fact:'',detailSpan:[124,177],
    footprintIds:buildings.map(part=>part.id),footprintHeights:buildings.map(part=>part.h),
    ...(storefront&&{...storefront,category:'Rashtrapathi Road · Shop',span:13,angle:.62,
      importance:1,detailSpan:[49,86],labelSpan:73,
      clearTrees:id==='premraj'?[314.52,-374.07,317.27,-371.41]:[311.55,-370.86,315.35,-367.74]}),
  };
});

export const secunderabadStorefronts=sitesWithDetails.filter(site=>site.fact);
export const secunderabadAdditions=sitesWithDetails.filter(site=>!site.fact);
