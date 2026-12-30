import { commissionAnnex, replacedStreetFootprints } from './city-life-places';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import footprintIndex from './koti-abids-footprints.json';

type Landmark='clock'|'gate'|'gokul'|'palace'|'george'|'hotel'|'foundry'|'museum'|'bank'|'nizam'|'golden';
export type KotiStreet='badi-chowdi'|'sultan-bazaar'|'koti-market'|'king-kothi-streets'|'abids-streets'|'gunfoundry-streets';
type KotiPart=Landmark|KotiStreet;
// Retain the IDs of the replaced buildings on both sides of the tile edge.
const parcels=[
  ['junction-west','b315af4c-dab7-45a5-a6f8-22b62b2a1e15',[116.189, 186.632],3.52],
  ['west-court','866ce1c9-60a4-4ba7-88da-c6a01ae471a3',[106.092, 177.291],1.34],
  ['station-lane','5df3c98e-f152-4b2b-9b9f-70d07ad669ef',[110.761, 176.862],1.72],
  ['passage','7fa47b11-74bc-424e-934a-1b316df39bfd',[110.093, 167.044],1.34],
  ['jagdish-south','b2c3b2b0-d5e5-41bd-89b3-994dadd39981',[111.83, 155.609],2.4],
  ['bank-annex','86cbb1b6-9f1e-4274-84e9-b5ca86618a17',[113.35, 126.345],2.32],
  ['gunfoundry-south','34a259f1-bbd1-470c-9ce3-4a55a73c63e5',[111.867, 122.554],1.45],
  ['suryalok','c688bc50-3606-4fe9-bce6-181da4cfda70',[145.866, 111.401],2.32],
  ['east-court','011beb96-f047-4fbd-af34-fe13e1ef664a',[155.857, 137.699],2.31],
  ['school-north','df42d206-3a58-4862-b9b2-937312a3bd16',[140.047, 115.889],1.34],
  ['school-south','31331f75-abb5-413c-ac73-480673d7f164',[139.539, 121.132],1.34],
  ['george-south','7ef5a507-cffe-42b1-ac4e-f05bb6e21c94',[134.221, 141.086],2.27],
  ['taj-east','3f14b7ce-b8ae-4ab3-bf02-b91d8a27197a',[129.567, 149.276],3.12],
  ['junction-east','b57378c9-c071-4d25-a291-81aa9d727f05',[116.794, 180.902],2.16],
  ['circle-south','e6647ac4-5bf0-47ef-9dac-cda1de5429c1',[129.308, 180.132],2.07],
  ['tower','1270f2e2-dcdd-4baa-81e5-7ca44770de39',[137.445, 150.37],4.45],
  ['prathibha','7a924edb-2b5c-4a39-8694-2253730045fc',[68.793, 194.666],2.72],
  ['north-offices','9955dfbc-1f41-4634-b7c6-46bba2ffd3a9',[61.269, 162.862],1.56],
  ['cto','fa9ec4e1-f773-4cab-ac7f-5f1c603fd075',[65.337, 171.149],2.22],
  ['gruhakalpa','5a03323d-7db6-4f1f-ab6b-ffb8f0d48d78',[70.591, 179.457],1.61],
  ['manoranjan','30ce422f-f4ec-4667-8020-f5ff552ab543',[80.733, 214.778],1.23],
  ['godown-east','e778dda0-9b30-4a56-a0f5-461669b876f4',[44.751, 201.405],0.74],
  ['godown-west','695ba661-11a0-4443-8412-9e0df5f83602',[41.212, 200.647],0.74],
] as const;
type ParcelId=typeof parcels[number][0];
export type KotiAbidsKey=`koti-abids:${KotiPart|ParcelId}`;
// The named sites use the public entrance or the service yard as their
// viewing direction. Keep unconfirmed neighbours as unlabelled context.
type NampallyPlace={name:string;id:string;fact:string;aliases:string[];category:string;angle:number;span:number};
const nampally:Partial<Record<ParcelId,NampallyPlace>>={
  prathibha:{name:'Prathibha Bhavan',id:'tgpsc-prathibha-bhavan',category:'Public service commission',
    fact:'The Telangana Public Service Commission has its office on M. J. Road, opposite Gagan Vihar.',
    aliases:['TGPSC','TSPSC','Telangana State Public Service Commission','Pratibha Bhavan'],angle:2.13,span:13},
  cto:{name:'Commercial Taxes Complex',id:'commercial-taxes-nampally',category:'Government offices',
    fact:'The Commercial Taxes offices and the Sales Tax Appellate Tribunal share this complex on M. J. Road.',
    aliases:['CTO Nampally','Axis Bank CTO Nampally','Sales Tax Appellate Tribunal'],angle:-.88,span:14},
  gruhakalpa:{name:'Gruhakalpa Complex',id:'gruhakalpa-nampally',category:'Housing board',
    fact:'The Telangana Housing Board offices are on M. J. Road, opposite Gandhi Bhavan.',
    aliases:['Gruha Kalpa','Telangana Housing Board','TGHB'],angle:-2.62,span:13},
  manoranjan:{name:'Manoranjan Complex',id:'manoranjan-complex',category:'Courts',
    fact:'The M2 and M3 blocks near Gandhi Bhavan house magistrates’ courts.',
    aliases:['Manoranjan Court Complex','Nampally Special Courts','Special Magistrate Courts'],angle:-2.55,span:14},
  'godown-east':{name:'Nampally Warehouses',id:'nampally-warehouses',category:'Warehousing',
    fact:'A narrow service lane runs between the two long storage sheds beside the exhibition grounds.',
    aliases:['Nampally Godowns','Exhibition Grounds Warehouses'],angle:.95,span:21},
};
function parcelSite([key,id,[x,z],h]:typeof parcels[number]):CitySite{
  const office=nampally[key];
  if(office){
    const shed=key==='godown-east';
    // One small generic outbuilding sits inside the commission garden.
    const annex=key==='prathibha';
    return {...office,key:('koti-abids:'+key) as KotiAbidsKey,
      clearTrees:shed?[38.68,194.26,47.33,207.86]:undefined,
      center:shed?[43,201]:[x,z],category:'Nampally · '+office.category,
      lift:h+.2,radius:shed?10:7,detailSpan:[81,127],importance:3,
      footprintIds:annex?[id,commissionAnnex]:[id],footprintHeights:annex?[h,.32]:[h]};
  }
  const named=key==='suryalok'?['suryalok-complex','Suryalok Complex','This commercial complex stands on Street No. 1 in Gunfoundry, east of Abids Road.']:
    key==='bank-annex'?['methodist-complex-abids','Methodist Complex','A shopping arcade on Abids Road beside Chirag Ali Lane.']:
    key==='gunfoundry-south'?['lenaine-estate-abids','Lenaine Estate','The IndusInd Bank and Airtel entrances face Abids Road, south of SBI Gunfoundry.']:undefined;
  return {key:('koti-abids:'+key) as KotiAbidsKey,id:named?.[0]??'abids-'+key,
    center:[x,z],span:named&&key!=='suryalok'?9.8:13,angle:1.71,lift:h+.18,radius:7,detailSpan:[81,127],
    importance:named?3:0,name:named?.[1]??'Abids streetscape',
    category:named?'Gunfoundry · Commercial complex':'Street context',
    fact:named?.[2]??'',
    aliases:key==='bank-annex'?['Methodist Shopping Centre','Methodist Shopping Complex']:key==='gunfoundry-south'?['IndusInd Bank Abids','Airtel Abids']:undefined,
    footprintIds:[id],footprintHeights:[h]};
}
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
    [126.25,147.46],10.4,-2.15,1.68,5,3,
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
    [109.65,114.38],11.7,2.58,2.48,7,4,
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
  const parts=owned[key].filter(([id])=>!replacedStreetFootprints.has(id));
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

for(const parcel of parcels){
  const site=parcelSite(parcel);
  (site.importance?kotiAbidsSites:kotiAbidsContext).push(site);
}
