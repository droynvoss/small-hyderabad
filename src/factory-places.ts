import type { CitySite } from './city-site-places';
import type { Place } from './places';
import type { MapPoint } from './transit-data';
import { unproject } from './geo.mjs';
import owners from './factory-footprints.json';

export type Factory=keyof typeof owners;
export type FactoryKey=`factory:${Factory}`;
type Entry=[id:string,name:string,category:string,center:MapPoint,span:number,angle:number,
  fact:string,aliases:string[],bounds:[number,number,number,number]];

// Public-facing names and addresses distinguish these campuses from head offices
// and other units of the same companies. Bounds also clear scattered terrain trees.
const catalog:Record<Factory,Entry>={
  gland:['gland-pharma-pashamylaram','Gland Pharma, Pashamylaram','Pashamylaram · Pharmaceuticals',
    [-3021.3,-1350.5],34,.63,'Gland Pharma lists its corporate office on plots 11 and 84 in Phase IV of the Pashamylaram industrial estate.',
    ['Gland Pharma Limited','Pashamailaram'],[-3030,-1362,-3013,-1334]],
  toshiba:['toshiba-rudraram','Toshiba Transmission & Distribution','Rudraram · Electrical engineering',
    [-3242,-1927],109,-.56,'Toshiba makes electrical equipment for power transmission and distribution at its Rudraram works.',
    ['TTDI','Toshiba Transmission and Distribution Systems India'],[-3276,-1972,-3207,-1884]],
  msn:['msn-laboratories-rudraram','MSN Laboratories Unit I','Rudraram · Pharmaceuticals',
    [-3037,-1680],96,.43,'MSN Laboratories identifies the Rudraram campus as its first active pharmaceutical ingredient manufacturing unit.',
    ['MSN Labs Unit 1','MSN Rudraram'],[-3066,-1720,-3007,-1631]],
  paint:['asian-paints-patancheru','Asian Paints, Patancheru','Patancheru · Paint manufacturing',
    [-2208,-1295],51,.32,'The Patancheru works occupy plots 50 to 55 in the second phase of the industrial estate.',
    ['Asian Paints factory','Asian Paints plant'],[-2233.5,-1311.2,-2187,-1277]],
  aragen:['aragen-nacharam','Aragen Life Sciences','Nacharam · Research campus',
    [1053.28,-267.48],16,-1.03,'Aragen’s research and manufacturing campus occupies plot 28A on IDA Nacharam Road.',
    ['GVK Biosciences','Aragen Nacharam'],[1047.9,-273.3,1058.5,-261.55]],
  coke:['coca-cola-ameenpur','Coca-Cola, Ameenpur','Ameenpur · Bottling plant',
    [-1247,-1346.2],51,-.32,'Hindustan Coca-Cola Beverages operates this bottling plant in Ameenpur, west of Hyderabad.',
    ['HCCB','Hindustan Coca-Cola Beverages','Coca Cola Ameenpur'],[-1269.5,-1360.4,-1225,-1330]],
  hetero:['hetero-labs-jeedimetla','Hetero Labs Unit III','Jeedimetla · Pharmaceuticals',
    [-323.12,-1425.96],24,2.8,'Unit III is one of Hetero’s pharmaceutical formulation facilities in Jeedimetla.',
    ['Hetero Labs Unit 3','Hetero Jeedimetla'],[-333.8,-1432.3,-313.3,-1419.5]],
  vimta:['vimta-labs-cherlapally','Vimta Labs Central Laboratory','Cherlapally · Testing laboratory',
    [1459.54,-731.55],17,2.78,'Vimta’s central laboratory and registered office are on plot 142 in Phase II of the Cherlapally industrial area.',
    ['Vimta Laboratories','Vimta Charlapally'],[1453.5,-735,1465.6,-728]],
  aizant:['aizant-dulapally','Aizant Drug Research Solutions','Dulapally · Pharmaceutical research',
    [-39.4,-1631.3],30,2.38,'Aizant’s campus is on Apparel Park Road in Dulapally. The company works on developing and manufacturing medicines.',
    ['Aizant Dullapally','Aizant Pharma'],[-52.7,-1643.5,-28,-1620.8]],
  cyient:['cyient-dlm-hyderabad','Cyient DLM','Shamshabad · Electronics manufacturing',
    [-117.05,1855],29,2.84,'Cyient DLM assembles electronics at the GMR Aerospace and Industrial Park near Hyderabad airport.',
    ['Cyient DLM Mamidipally','Cyient Manufacturing'],[-128,1848,-106.4,1864]],
  ncl:['ncl-industries-gundlapochampally','NCL Industries','Gundlapochampally · Building materials',
    [203.8,-1929.45],22,-0.41,'The industrial compound sits between the railway and the service road in Gundlapochampally.',
    ['NCL Gundlapochampally','NCL Industries Limited'],[195.59,-1937.18,211.11,-1921.56]],
  gcet:['geethanjali-college-cheeryala','Geethanjali College of Engineering and Technology','Cheeryala · Engineering college',
    [1764.9,-1287.9],43,0.47,'Teaching blocks flank internal roads leading to the sports courts on the eastern side of the campus.',
    ['GCET','Geethanjali College Keesara'],[1747.09,-1302.34,1782.16,-1273.24]],
  hitam:['hitam-gowdavelli','Hyderabad Institute of Technology and Management','Gowdavelli · Engineering college',
    [-131.4,-2121.02],26,0.06,'Known as HITAM, the college has shaded corridors and planted courts between its academic wings.',
    ['HITAM','HITAM Hyderabad'],[-141.33,-2128.36,-122.01,-2113.43]],
  teja:['teja-plastics-bollaram','Teja Plastics','Bollaram · Plastics',
    [-1291.59,-1497.36],12,0.62,'This compact factory occupies a plot on a diagonal estate road in the Bollaram industrial area.',
    ['Teja Plastics IDA Bollaram'],[-1295.64,-1501.8,-1287.49,-1492.76]],
  myntra:['myntra-warehouse-nagalapalle','Myntra Warehouse','Nagalapalle · Logistics',
    [-2586.65,-645.64],43,-0.34,'Two long warehouse halls and a smaller annex stand beside the railway at Nagalapalle.',
    ['Myntra Nagulapalli','Myntra logistics'],[-2602.51,-663.91,-2567.4,-629.76]],
  delhi:['delhivery-hyderabad-hub','Delhivery Hyderabad Hub','Shamshabad · Logistics',
    [-750.57,1852.29],31,0.27,'The Shamshabad sorting hub has a long freight shed with a vehicle yard on the northern approach.',
    ['Delhivery Shamshabad'],[-759.16,1838.64,-741.19,1865.02]],
  sgm:['sgm-government-polytechnic','SGM Government Polytechnic','Abdullapurmet · Technical education',
    [2271.8,1010.16],21,0.383,'The polytechnic stands among trees along the Hyderabad–Vijayawada highway at Abdullapurmet.',
    ['SGM Polytechnic','S G M Government Polytechnic Abdullahpurmet'],[2264.16,1002.08,2279.9,1017.3]],
  veer:['veeramani-biscuits-kammaguda','Veeramani Biscuit Industries','Kammaguda · Food manufacturing',
    [1356.83,1448.52],17,3.1,'The Kammaguda biscuit factory lies between two local roads near Turkayamjal.',
    ['Veeramani Biscuits','Veeramani Biscuit Factory'],[1349.89,1444.95,1363.68,1451.95]],
  vem:['vem-technologies-hardware-park','VEM Technologies','Hardware Park · Engineering',
    [84.67,1747.32],16,1.62,'The Hardware Park site is part of the electronics and engineering district near Raviryal.',
    ['VEM Technologies Raviryal'],[79.4,1741.72,89.91,1752.88]],
  vnr:['vnr-vjiet-bachupally','VNR Vignana Jyothi Institute of Engineering and Technology','Bachupally · Engineering college',
    [-835.01,-1479.44],55,0.23,'The Bachupally campus includes a central sports ground, academic buildings and a row of teaching blocks along its western edge.',
    ['VNR VJIET','Vallurupalli Nageswara Rao Vignana Jyothi Institute of Engineering and Technology'],[-851.72,-1500.34,-818.72,-1459.05]],
};

export const westernFactories=['gland','toshiba','msn','myntra'] as const;
export const regionalFactories=[...westernFactories,'sgm'] as const;
const campusLabels:Partial<Record<Factory,string>>={
  vnr:'VNR VJIET',gcet:'Geethanjali College',hitam:'HITAM',
};
const keys=Object.keys(catalog) as Factory[];
export const factorySites:CitySite[]=keys.filter(k=>!regionalFactories.some(w=>w===k)).map(k=>{
  const [id,name,category,center,span,angle,fact,aliases,clearTrees]=catalog[k];
  return {key:`factory:${k}`,id,name,category,center,span,angle,fact,aliases,clearTrees,
    radius:span*.8,lift:2.18,importance:4,labelText:campusLabels[k],labelSpan:Math.max(124,span*3),
    detailSpan:[Math.max(45,span*1.44),Math.max(95,span*2.86)],footprintIds:owners[k]};
});
export function regionalPlace(key:typeof regionalFactories[number]):Place{
  const [id,name,category,center,span,angle,fact,aliases]=catalog[key];
  const [lon,lat]=unproject(...center);
  return {id,name,category,lon,lat,span,angle,description:'',lift:2.1,fact,aliases,labelSpan:span*4.4};
}
export const westernFactoryPlaces=westernFactories.map(regionalPlace);
