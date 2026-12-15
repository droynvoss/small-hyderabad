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
  ['nizamia','nizamia-unani-hospital','Nizamia General Hospital',[103.7,496.95],23,1.18,1.62,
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

// The Devdi's stair apron is open in the aerial survey and in the restored facade photograph.
export const devdiForecourtFootprints: Record<string, null> = {
  'cc285cea-1972-45ff-98d8-ca6efd4ed807': null,
  'bc520696-285f-43ea-9e78-dc3d1f5281d6': null,
};
