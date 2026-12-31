import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import index from './old-city-landmark-index.json';

type Landmark = keyof typeof index|'gulzar'|'laad'|'machli'|'kali'|'sher';
type Block = '0'|'1'|'2'|'3'|'4'|'5'|'6';
export type OldCityKey = `old-city:${Landmark|Block}`;

export const oldCityOverview={center:[68,496] as MapPoint,span:104,angle:.32};

// The openings sit on the road centerlines on either side of Gulzar Houz.
export const sideKaman = {
  east:{center:[117.45,464.68] as MapPoint,turn:Math.PI/2+Math.atan2(6.46,33.90)},
  west:{center:[95.42,460.08] as MapPoint,turn:Math.PI/2+Math.atan2(1.83,7.65)},
};

const places: [Landmark,string,string,MapPoint,number,number,number,string,string[]][]=[
  ['laad','laad-bazaar','Laad Bazaar',[88.5,480.2],35,.29,.38,
    'Lacquer bangle makers display their work along the lane that runs west from Charminar.',
    ['Laad Bazar','Lad Bazaar','Choodi Bazaar','Bangle Bazaar']],
  ['chowk','mahboob-chowk-clock-tower','Mahboob Chowk Clock Tower',[62.8,480.02],21,.84,2.97,
    'Asman Jah commissioned the clock tower in 1892. Its four clock faces overlook the market and Jama Masjid.',
    ['Mahbub Chowk Clock Tower','Chowk Clock Tower','Murghi Chowk']],
  ['gulzar','gulzar-houz','Gulzar Houz',[106.19,462.53],18,.54,.25,
    'The fountain sits at the intersection of four Qutb Shahi ceremonial arches north of Charminar.',
    ['Gulzar Hauz','Gulzar Houz fountain','Char Kaman junction']],
  ['kaman','charminar-kaman','Charminar Kaman',[104.55,473.45],16,.34,1.76,
    'The southernmost of the four arches frames the old processional route from Gulzar Houz to Charminar.',
    ['Char Kaman','Charminar Kamān']],
  ['machli','machli-kaman','Machli Kaman',[108.52,452.04],15,2.84,1.68,
    'The northern gateway of Char Kaman faces Gulzar Houz. Its name recalls the ceremonial fish once hung beneath its arch.',
    ['Machhli Kaman','Machili Kaman','Fish Arch','North Char Kaman']],
  ['kali','kali-kaman','Kali Kaman',sideKaman.east.center,15,-1.20,1.54,
    'The eastern gateway of Char Kaman is also known as the Kaman of Shambhoo Pershad.',
    ['Kali Kamān','Kaman of Shambhoo Pershad','East Char Kaman']],
  ['sher','sher-e-batil-kaman','Sher-e-Batil Kaman',sideKaman.west.center,15,1.22,1.61,
    'The western gateway of Char Kaman stands on the Ghansi Bazaar approach to Gulzar Houz.',
    ['Sehar E Batil Ki Kaman','Sihr-i-Batil','Kaman Sher Dil','West Char Kaman']],
  ['nizamia','nizamia-unani-hospital','Nizamia General Hospital',[105.7,495.96],15.5,-1.3,2.12,
    'The historic government hospital and college beside Charminar teach and practise Unani medicine.',
    ['Nizamia Government General Hospital','Unani Hospital','Government Nizamia Tibbi College']],
  ['devdi','khursheed-jah-devdi','Khursheed Jah Devdi',[14.65,521.84],21,2.866,.58,
    'The Paigah palace in Shah Gunj faces a long forecourt. Its columned portico, broad stone stairs and barrel-vaulted roof overlook the cricket ground.',
    ['Khurshid Jah Baradari','Khursheed Jah Baradari','Khursheed Jah Palace','Khurshid Jah Devdi']],
  ['farasha','farasha-cafe','Farasha Café',[95.54,483.9],13,.34,.66,
    'This Irani café sits on the Laad Bazaar side of Charminar, a few doors from Nimrah.',
    ['Farasha Cafe','Farasha Cafe and Bakery']],
];

export const oldCitySites=places.map(([key,id,name,center,span,angle,lift,fact,aliases]):CitySite=>{
  const parts=key in index?index[key as keyof typeof index]:key==='machli'?[{id:'e898c8aa-a3eb-4e81-b13c-585d213002d1',h:0}]:[];
  return {
    key:`old-city:${key}`,id,name,center,span,angle,lift,fact,aliases,category:'Old City',
    pin:key==='devdi'?[15.27,519.75]:undefined,
    radius:key==='laad'?28:key==='devdi'?15:key==='nizamia'?10:6,
    detailSpan:[108,166],
    labelSpan:key==='machli'||key==='kali'||key==='sher'?43:undefined,
    clearTrees:key==='chowk'?[59.95,477.2,65.80,484.13]:key==='devdi'?[10.4,511.7,19.8,529.8]:
      key==='gulzar'?[104.8,461.3,107.55,463.85]:undefined,
    footprintIds:parts.map(part=>part.id),footprintHeights:parts.map(part=>part.h),
  };
});

// Tenancies share the surveyed envelopes. Centres mark the shopfront,
// not the building centroid or the street centreline.
type Merchant=[host:string,name:string,x:number,z:number,trade:'bangles'|'jewellery'|'cloth'|'zari',north:number];
export const merchants:Merchant[]=[
  ['5abff824-5dd5-4dd7-8f31-9359210ebc93','Salwa Emporium',74.72,477.89,'cloth',0],
  ['7a1b093f-be45-41fa-ae3c-48c8579cdce7','Moti Jewellers',76.49,478.26,'jewellery',0],
  ['311e6675-90b8-4324-a666-a6b2d1aaadd3','Star Jewellery & Bags',78.33,477.61,'jewellery',1],
  ['80397a81-d46d-46b8-8952-5d1b292fb206','Butterfly Bangles',79.36,478.7,'bangles',0],
  ['6e8447aa-f42a-4934-a7e4-7445eee8c93e','Shahezad Designer',80.66,477.39,'cloth',1],
  ['98465023-9e31-483b-93bb-b13ec226531b','Andhra Pagdi',82.63,477.76,'cloth',1],
  ['78798cf0-b5b0-42cf-8097-a8425b79f0a5','Begums Creation',83.23,479.76,'cloth',0],
  ['86664c52-eda9-40bf-905a-27cca8b8743f','Minar Bangles',85.13,478.82,'bangles',1],
  ['13def2b8-8fc0-4229-9139-65d1c594315e','Aqsa Pearls',86.42,480.1,'jewellery',0],
  ['0d84cd24-7215-48a0-a8d0-b90ad7e26ccb','Afzal Miyan Karchob Wale',87.4,480.28,'zari',0],
  ['c55a548d-629f-47f7-83fd-0b0c0b49fc27','Deepak Chand Zariwala',90.85,480.91,'zari',0],
  ['6d927400-5c8c-4bda-985a-d45a2e2cd0a9','A.G. Zariwala',92.69,481.26,'zari',0],
  ['75772f83-3d6a-45ae-a49f-b09309e99789','Taj Jewellers',93.65,481.46,'jewellery',0],
  ['37b8e5d1-2f7e-455d-8e39-c75b3c4ff400','Nayeem Bangles and Jewellery',96.14,480.23,'bangles',1],
];
export const merchantId=(name:string)=>'laad-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
for(const [,name,x,z,trade,north] of merchants){
  oldCitySites.push({
    id:merchantId(name),name,key:'old-city:laad',artworkSiteId:'laad-bazaar',
    category:'Laad Bazaar · '+({bangles:'Bangles',jewellery:'Jewellery',cloth:'Clothing',zari:'Embroidery'})[trade],
    labelHostId:'old-city-streets-0',
    center:[x,z],span:3.7,angle:north?-.19:2.96,lift:.61,radius:.7,importance:1,labelSpan:11,
    fact:name+' is on the '+(north?'north':'south')+' side of the market street west of Charminar.',
    detailSpan:[34,46],footprintIds:[],
  });
}

// Legacy kiosks in the pedestrian square and the old hospital court.
export const marketClearance:Record<string,null>={
  'b313c5e3-3638-4c07-8ba4-7ca6916770d3':null,
  '3b0777cb-ed6f-4005-894c-a8b14e119d77':null,
  '81102c1c-0198-4265-b72f-238524c9611b':null,
  '7215ea55-c512-4778-a523-4e60b60b29e6':null,
  'a3c4bd3f-e571-4bf6-b6dd-4d8005a6e339':null,
  'f29794bf-a7d7-49bb-9769-5a68c3ee2c40':null,
  '2614715c-7699-4bfe-ac43-ea5191966d87':null,
  'bc574f9c-cc73-4d81-80cf-d448441490e0':null,
  '1af34852-ec4a-4ff5-b6ee-b5aa4d4e438c':null,
  '82e21980-f653-4ed9-bd43-19161e9299d8':null,
  '95f63d59-b102-4044-bd4a-6a96dcb5bf96':null,
  'baf09cc2-95fe-4ebb-b459-ec924205710e':null,
  '28568217-be80-4f15-8e70-e0116ad23fec':null,
  '868a89be-ee5d-40c0-90fd-fae304b9ab9e':null,
  '60d9c375-8573-4d8d-9ec2-a0f0f49f63bf':null,
  '1dacf878-b318-4415-a629-3982366b4699':null,
  '923da3db-aa34-403d-9d82-2c9f3a1323b9':null,
};

// The Devdi stair apron is open in aerial and facade imagery.
export const devdiForecourtFootprints: Record<string, null> = {
  'cc285cea-1972-45ff-98d8-ca6efd4ed807': null,
  'bc520696-285f-43ea-9e78-dc3d1f5281d6': null,
};
