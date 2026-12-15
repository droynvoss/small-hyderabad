import { replacedStreetFootprints } from './city-life-places';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import footprintIndex from './koti-abids-footprints.json';

type Landmark='clock'|'gate'|'gokul'|'palace'|'george'|'hotel'|'foundry'|'museum'|'bank'|'nizam'|'golden';
export type KotiStreet='badi-chowdi'|'sultan-bazaar'|'koti-market'|'king-kothi-streets'|'abids-streets'|'gunfoundry-streets';
type KotiPart=Landmark|KotiStreet;
export type KotiAbidsKey=`koti-abids:${KotiPart}`;
type LandmarkEntry=[key:Landmark,id:string,name:string,category:string,center:MapPoint,span:number,angle:number,lift:number,radius:number,importance:number,fact:string,aliases:string[]];

const landmarks:LandmarkEntry[]=[
  ['clock','sultan-bazaar-clock-tower','Sultan Bazaar Clock Tower and Government Boys’ High School','Sultan Bazaar · Heritage',
    [214.8,208.3],16,-.87,1.91,5,4,
    'The clock tower dates to 1865. The adjoining school opened in 1866 as the Chudderghat Anglo-Vernacular School, and part of its historic hall collapsed in 2020.',
    ['Koti Clock Tower','Sultan Bazar Clock Tower','Government Boys High School','Chudderghat Anglo-Vernacular School']],
  ['gate','hashmat-gunj-gate','Hashmat Gunj Gate and Kabootar Khana','Badi Chowdi · Heritage',
    [222.24,218.66],14,-.17,1.15,5,3,
    'The masonry arch leads into Kabootar Khana behind Gokul Chaat. A shield and two heraldic lions survive above the opening.',
    ['Hashmath Ganj Gate','Hashmat Ganj','Kaboothar Khana','Kabutar Khana','Hashmath Gunj']],
  ['gokul','gokul-chaat-koti','Gokul Chaat and Badi Chowdi','Koti · Chaat and market street',
    [225.1,221.25],17,.23,1.49,8,3,
    'The Gokul Chat Bhandar counter on Women’s College Road is known for samosa ragada, dahi puri, and kulfi.',
    ['Gokul Chat','Gokul Chat Bhandar','Gokul Chaat Koti','Badi Chowdi','Badi Chawdi']],
  ['palace','king-kothi-palace','King Kothi Palace and Purdah Gate','King Koti · Palace',
    [168.72,131.75],21,3.05,2.2,13,5,
    'Nazri Bagh was Osman Ali Khan’s residence. A curtain across its street gate once signalled that the seventh Nizam was in residence.',
    ['King Koti Palace','King Kothi','King Koti','Nazri Bagh','Nazir Bagh','Pardah Gate','Parda Gate','Purdah Gate']],
  ['george','st-georges-church-abids','St. George’s Church and Grammar School','Abids · Church and school',
    [128.67,130.17],21,-1.05,2.46,8,4,
    'The Gothic tower rises above the church and its adjoining Grammar School campus. The church at Abids was established in 1844.',
    ['St Georges Church','St George’s Church','Saint Georges Church','St Georges Grammar School','Abids Grammar School']],
  ['hotel','taj-mahal-hotel-abids','Taj Mahal Hotel, Abids','Abids · Hotel and restaurant',
    [126.25,147.46],15,-.92,1.68,5,3,
    'The long-running vegetarian restaurant at the Abids hotel is known for South Indian breakfast, including dosas and its signature kurma.',
    ['Taj Mahal Hotel Abids','Taj Mahal Hotel','Taj Mahal Restaurant Abids','TMH Abids']],
  ['foundry','gunfoundry-top-ka-sancha','Gunfoundry · Top ka Sancha','Gunfoundry · Heritage',
    [117.03,93.68],15,-.8,1.48,5,4,
    'The brick remains date to the late eighteenth century. The surrounding neighbourhood takes its name from this site.',
    ['Gunfoundry','Gun Foundry','Top ka Sancha','Fateh Maidan Gunfoundry']],
  ['museum','centenary-heritage-museum','Centenary Heritage Museum','Gunfoundry · Museum',
    [105.6,89.2],18,1.2,1.42,8,4,
    'The displays include antiquities recovered ahead of the Srisailam reservoir. A sixteenth-century temple door jamb from Pragatur stands in the ground-floor gallery.',
    ['Heritage Museum Gunfoundry','Centenary Museum','Srisailam Pavilion','Archaeology Department Gunfoundry']],
  ['bank','sbi-gunfoundry','SBI Gunfoundry','Abids · Former State Bank of Hyderabad',
    [108.95,114.93],20,1.13,2.48,7,4,
    'This was the head office of the State Bank of Hyderabad. Its rounded corner and high entrance still mark the Abids Road junction.',
    ['State Bank of Hyderabad','SBH Gunfoundry','SBI Gun Foundry','State Bank of India Gunfoundry']],
  ['nizam','nizam-college','Nizam College','Basheerbagh · College',
    [117.17,67.79],38,.19,1.72,29,5,
    'Founded in 1887, Nizam College grew out of Hyderabad School and the Madarsa-i-Aliya. Its historic main building faces the courtyard inside the Basheerbagh campus.',
    ['Nizam College Hyderabad','Nizam College Main Building','Nizam College Basheerbagh']],
  ['golden','golden-threshold','Golden Threshold','Nampally · Heritage house',
    [96.18,186.53],12,-1.64,.77,5,4,
    'Sarojini Naidu lived in this house on Nampally Station Road. The University of Hyderabad restored its arcaded veranda and preserves her artefacts there.',
    ['Sarojini Naidu House','Sarojini Naidu Residence','University of Hyderabad Golden Threshold']],
];

const owned=footprintIndex as unknown as Record<KotiPart,[string,number][]>;
export function retainedShop(key:KotiStreet,index:number){
  return !replacedStreetFootprints.has(owned[key][index][0]);
}

function footprints(key:KotiPart) {
  const parts=key==='abids-streets'?owned[key].filter((_,i)=>retainedShop(key,i)):owned[key];
  return {
    footprintIds:parts.map(([id])=>id),
    footprintHeights:parts.map(([,height])=>height),
  };
}

export const kotiAbidsSites:CitySite[]=landmarks.map(([key,id,name,category,center,span,angle,lift,radius,importance,fact,aliases])=>({
  key:`koti-abids:${key}`,id,name,category,center,span,angle,lift,radius,importance,fact,aliases,polar:key==='gate'?1.03:.91,
  detailSpan:key==='golden'?[40,77]:importance>=4?[105,181]:[77,137],labelSpan:importance>=4?148:109,
  ...footprints(key),
}));

export const kotiStreetBlocks:[KotiStreet,MapPoint,number][]=[
  ['badi-chowdi',[225,213],31],
  ['sultan-bazaar',[208,184],34],
  ['koti-market',[188,207],33],
  ['king-kothi-streets',[173,144],30],
  ['abids-streets',[131,151],30],
  ['gunfoundry-streets',[111,105],28],
];

export const kotiAbidsContext:CitySite[]=kotiStreetBlocks.map(([key,center,radius])=>({
  key:`koti-abids:${key}`,id:`koti-abids-${key}`,name:'Koti–Abids street detail',category:'Street context',
  center,span:80,angle:0,lift:0,radius,importance:0,fact:'',detailSpan:[60,110],
  ...footprints(key),
}));
