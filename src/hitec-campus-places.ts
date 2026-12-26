import type { Place } from './places';
import type { CitySite } from './city-site-places';
import type { Building } from './region';
import type { MapPoint } from './transit-data';
import { pointInPolygon, unproject } from './geo.mjs';
import { dallasFootprints, equinoxPodium, equinoxTowers, gardeniaFootprints, nagarjunaFootprints } from './raidurg-neighbor-layout';
import { ascendasAnnexHeight } from './inorbit-places';

type CampusLabel = { switchSpan:number; kind:'campus'|'building'; text:string };
type Campus = {
  id:string; name:string; center:MapPoint; span:number; switchSpan:number; labelSpan:number;
  fact:string; aliases:string[]; buildings:Record<string,string>;
};

const campuses:Campus[]=[
  {id:'sattva-knowledge-city',name:'Sattva Knowledge City',center:[-885,-315],span:100,switchSpan:98,labelSpan:475,
    fact:'A campus of office blocks and courtyards along Inorbit Mall Road in Raidurg.',aliases:['Salarpuria Sattva Knowledge City','Knowledge City Hyderabad'],
    buildings:{'knowledge-city-nova':'Nova','knowledge-city-argus':'Argus','knowledge-city-court':'Orwell','knowledge-city-spine':'Octave',
      'knowledge-city-elixir':'Elixir','knowledge-city-opel':'Opel','knowledge-city-magma':'Magma'}},
  {id:'the-skyview',name:'The Skyview',center:[-950,-298],span:65,switchSpan:80,labelSpan:365,
    fact:'Towers 10 and 20 share a pedestrian forecourt along Hitech City Main Road.',aliases:['RMZ Skyview','The Skyview Hyderabad'],
    buildings:{'skyview-10':'Tower 10','skyview-20':'Tower 20'}},
  {id:'sattva-knowledge-park',name:'Sattva Knowledge Park',center:[-910,-284],span:63,switchSpan:78,labelSpan:365,
    fact:'The square and crescent-shaped office towers share one campus near Biodiversity Junction.',aliases:['Knowledge Park Raidurg','Salarpuria Sattva Knowledge Park'],
    buildings:{'knowledge-park-1':'Tower 1','knowledge-park-2':'Tower 2'}},
  {id:'avance-business-hub',name:'aVance Business Hub',center:[-1008,-468],span:95,switchSpan:98,labelSpan:415,
    fact:'The CapitaLand office campus includes both named buildings and numbered blocks.',aliases:['Phoenix aVance','aVance HITEC City','CapitaLand aVance'],
    buildings:{'avance-rover':'Rover','avance-atlas':'Atlas','avance-kepler':'Kepler','avance-astro':'Astro','avance-3':'H03','avance-5':'H09'}},
  {id:'international-tech-park-hyderabad',name:'Ascendas IT Park',center:[-849,-337.7],span:76,switchSpan:96,labelSpan:380,
    fact:'The Madhapur campus between Mindspace and Inorbit Mall contains Atria, Vega and Capella.',aliases:['International Tech Park Hyderabad','ITPH','The V','The V Ascendas IT Park'],
    buildings:{'itph-atria':'Atria','itph-vega':'Vega','itph-capella':'Capella','itph-block-a':'Block A','itph-data-centre':'Ascendas Offices','itph-orion-worksite':'Orion worksite'}},
  {id:'mindspace-madhapur',name:'Mindspace Madhapur',center:[-906,-420],span:139,switchSpan:115,labelSpan:530,
    fact:'The Madhapur business park is linked by a skywalk to Raidurg Metro Station.',aliases:['Raheja Mindspace','Mindspace IT Park','Raheja IT Park'],
    buildings:{'mindspace-building-1':'Building 1','mindspace-building-8':'Building 8','mindspace-building-18':'Building 18 worksite',
      'mindspace-maximus-building-2a':'Maximus 2A','mindspace-buildings-4a-4b':'Buildings 4A & 4B','mindspace-building-5a':'Building 5A','mindspace-building-6':'Building 6',
      'mindspace-building-11':'Building 11','mindspace-building-12c':'Building 12C','mindspace-building-12d':'Building 12D',
      'mindspace-building-14':'Building 14','mindspace-building-20':'Building 20'}},
];

export const hitecCampusLabels=new Map<string,CampusLabel>();
const campusPlaces:Place[]=[];
for(const {id,name,center,span,switchSpan,labelSpan,fact,aliases,buildings} of campuses){
  hitecCampusLabels.set(id,{kind:'campus',text:name,switchSpan});
  for(const [building,text] of Object.entries(buildings)){
    hitecCampusLabels.set(building,{kind:'building',text,switchSpan});
  }
  if(id==='international-tech-park-hyderabad')continue;
  const [lon,lat]=unproject(...center);
  campusPlaces.push({id,name,lon,lat,span,labelSpan,fact,aliases,category:'HITEC City · Office campus',description:''});
}

function itphPlace(id:string,name:string,center:MapPoint,lift:number,fact:string,aliases:string[]=[]):Place {
  const [lon,lat]=unproject(...center);
  return {id,name,lon,lat,lift,fact,aliases,category:'Ascendas IT Park',span:32,description:''};
}

type CampusRestaurant={
  id:string; name:string; sign:string; center:MapPoint; angle:number; width:number;
  color:string; trim:string; fact:string; base?:number;
  view?:{angle:number; polar:number};
};

export const knowledgeCityRestaurants:CampusRestaurant[]=[
  {id:'burma-burma-knowledge-city',name:'Burma Burma Restaurant & Tea Room',sign:'BURMA BURMA',
    center:[-878.06,-326.92],angle:.877,width:1.35,color:'#72554d',trim:'#ddc3a5',
    view:{angle:1.76,polar:.84},
    fact:'The Burmese restaurant and tea room is on the ground floor near Gate 3.'},
  {id:'baan-phadthai-knowledge-city',name:'Baan Phadthai',sign:'BAAN PHADTHAI',
    center:[-881.40,-322.91],angle:.877,width:1.28,color:'#5a8393',trim:'#ded1b7',
    view:{angle:1.98,polar:.83},
    fact:'The Thai restaurant occupies Octave’s ground-floor Unit 3, reached from Gate 3.'},
  {id:'toscano-knowledge-city',name:'Toscano at Knowledge City',sign:'TOSCANO',
    center:[-874.82,-328.61],angle:-.694,width:.91,color:'#81734f',trim:'#e0d4b0',
    fact:'Toscano occupies a ground-floor restaurant unit in the Knowledge City courtyard.'},
  {id:'raasta-knowledge-city',name:'Raasta',sign:'RAASTA',
    center:[-884.20,-320.45],angle:-2.26,width:.67,color:'#4d5b4a',trim:'#d7aa64',base:.23,
    fact:'Raasta’s entrance terrace looks across the Knowledge City campus.'},
  {id:'manam-chocolate-elixir',name:'Manam Chocolate Beverage Bar',sign:'MANAM',
    center:[-878.05,-312.04],angle:.895,width:1.03,color:'#774f40',trim:'#dbc3a6',
    fact:'Manam’s beverage bar is on the ground floor of Elixir Tower, near Gate 6.'},
  {id:'monastery-knowledge-city',name:'Monastery',sign:'MONASTERY',
    center:[-879.58,-310.84],angle:-.683,width:.91,color:'#5d5550',trim:'#d0b485',
    fact:'The venue sits beside Elixir, between Gate 6 and the courtyard.'},
];

const restaurantPlaces=knowledgeCityRestaurants.map<Place>(({id,name,center,angle,fact,base,view})=>{
  const [lon,lat]=unproject(center[0]+Math.sin(angle)*.14,center[1]+Math.cos(angle)*.14);
  return {id,name,lon,lat,span:15,angle:view?.angle??angle,polar:view?.polar??.84,lift:.38+(base??0),labelSpan:61,
    fact,category:'Knowledge City · Dining',description:''};
});
const [subkoLon,subkoLat]=unproject(-876.93,-314.32);

export const hitecCampusPlaces:Place[]=[
  ...campusPlaces,
  ...restaurantPlaces,
  {id:'subko-district150',name:'Subko at District150',lon:subkoLon,lat:subkoLat,span:18,angle:1.06,polar:.76,lift:2.05,
    labelSpan:58,fact:'Subko is on Elixir’s fourth floor inside District150, reached from the shared Gate 6 entrance.',
    category:'Knowledge City · Cafe',description:''},
  itphPlace('itph-capella','ITPH Capella',[-844.78,-346.48],4.15,'Capella is the northernmost of the three retained office blocks.',['Capella Block']),
  itphPlace('itph-atria','ITPH Atria',[-848.16,-339.83],6.33,'Atria sits between Capella and the former Mariner plot.',['Atria Block']),
  itphPlace('itph-vega','ITPH Vega',[-840.56,-336.47],5.45,'Vega faces the approach to Inorbit Mall.',['Vega Block']),
  // Keep the existing place ID so previously shared links still open this building.
  {...itphPlace('itph-data-centre','Ascendas IT Park Offices',[-856.1,-331.8],ascendasAnnexHeight,'The Inorbit Mall Road frontage sits between Block A and the Orion redevelopment site.',['Ascendas offices Madhapur','The V offices','ITPH offices']),span:25,angle:-.52,polar:.77},
  itphPlace('itph-orion-worksite','Former Orion Site',[-847.5,-324.12],.3,'The former Orion building was cleared for the campus redevelopment.',['Orion Block ITPH','ITPH Block C']),
];

export type HitecCampusKey=`hitec-campus:${'image'|'building-1'|'building-8'|'building-18'|'skyview'|'knowledge'|'knowledge-parking'|'commerzone'|'gardenia'|'nagarjuna'|'equinox'|'dallas'|'iocl'|'tworks-ev'|'orbit-grounds'|'galaxy-grounds'|'twitza-grounds'|'knowledge-park-grounds'|'mindspace-grounds'|'avance-grounds'}`;

type Worksite = Pick<CitySite,'id'|'name'|'fact'|'aliases'> & {
  key:HitecCampusKey;
  center:MapPoint; parcel:MapPoint[]; outline:MapPoint[]; height:number; floors:number; glass:string;
};
export const hitecWorksites:Worksite[]=[
  {key:'hitec-campus:image',id:'image-tower',name:'IMAGE Tower',center:[-901.8,-342.1],
    parcel:[[-899.6,-354],[-890.2,-346.5],[-902.9,-331.1],[-912.1,-338.8]],
    outline:[[-901,-350.2],[-893.4,-344],[-902,-333.9],[-910.1,-339.3]],height:9.94,floors:20,glass:'#5b8697',
    aliases:['Image Towers Telangana','Animation and Gaming Tower','TSIIC IMAGE Tower'],
    fact:'The tower rising next to T-Works is intended for animation, gaming and visual effects. The November 2026 photo shows partial blue glazing, open floors and crane work around the steel crown.'},
  {key:'hitec-campus:building-1',id:'mindspace-building-1',name:'Mindspace Building 1',center:[-887.3,-440.5],
    parcel:[[-894.5,-445.5],[-883.5,-445.2],[-879.8,-443],[-880,-434.8],[-894.6,-435.1]],
    outline:[[-893.5,-444.5],[-884,-444.5],[-880.9,-443],[-881,-436.2],[-893.6,-436.2]],height:9.4,floors:22,glass:'#6196ae',
    aliases:['Building 1A and 1B','Raheja Mindspace Building 1','Mindspace Building 1A','Mindspace Building 1B'],
    fact:'The glazed redevelopment replaces the original Buildings 1A and 1B. The November 2026 valuation records interior fit-out in progress.'},
  {key:'hitec-campus:building-8',id:'mindspace-building-8',name:'Mindspace Building 8',center:[-900.7,-394.5],
    // Set the west corner behind the southern skywalk loop and its supports.
    parcel:[[-901.7,-402.4],[-892,-395.5],[-895.7,-389.2],[-902.1,-386.5],[-906.05,-392.77],[-906.00,-396.43]],
    outline:[[-901.3,-401.3],[-893.1,-395.3],[-896.6,-389.8],[-902.1,-387.7],[-905.83,-392.86],[-905.60,-396.19]],
    height:9.7,floors:23,glass:'#5786a0',aliases:['Mindspace Building 7','Mindspace Buildings 7 and 8','Raheja Mindspace Building 8'],
    fact:'One new structure replaces the former Buildings 7 and 8. Its glazed upper floors and exposed podium reflect the late-2026 construction photograph.'},
  {key:'hitec-campus:building-18',id:'mindspace-building-18',name:'Mindspace Building 18 Worksite',center:[-925.96,-394.18],
    parcel:[[-928.62,-398.42],[-927.35,-398.72],[-925.60,-398.66],[-922.54,-397.68],[-920.74,-396.61],
      [-924.24,-392.36],[-927.79,-388.15],[-928.14,-389.76],[-928.45,-393.53]],
    outline:[[-928.52,-397.70],[-925.91,-398.02],[-923.11,-397.11],[-921.75,-396.40],
      [-924.38,-393.34],[-927.40,-389.39],[-927.90,-391.30]],
    height:0,floors:0,glass:'#a7947d',aliases:['Building 18','Mindspace hotel construction','Mindspace Building 18'],
    fact:'The late-2026 project photographs show excavation and foundation work on this site near Raidurg Metro.'},
];

// These redeveloped parcels replace the complete old footprint layer, including
// cabins along the hoarding. Apply before height inference and both display tiers.
const constructionParcels=hitecWorksites.map(({parcel})=>{
  const xs=parcel.map(p=>p[0]),zs=parcel.map(p=>p[1]);
  return {parcel,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};
});
export function insideWorksite(points:Building['p']){
  for(const {parcel,x0,x1,z0,z1} of constructionParcels){
    if(!points.some(([x,z])=>x>=x0&&x<=x1&&z>=z0&&z<=z1))continue;
    if(points.some(([x,z])=>pointInPolygon(x,z,parcel))||parcel.some(([x,z])=>pointInPolygon(x,z,points)))return true;
  }
  return false;
}

export const supersededHitecCampusFootprints=[
  'a94f7823-e80a-41d1-a600-4aa17e7af598', // Temporary structure inside Building 18 excavation.
  '2506f86a-c041-4392-be1f-8a71bfc0cbfc', // Generic building massing inside the IKEA Circle underpass median.
  // Old annexes cross Building 8's glazing and the southern work fence.
  '765369bb-7da3-4c42-8761-91a9efb07e2d','196758e1-dcf9-467d-86c5-d201b2a81fcd',
  '49994022-2122-4d08-a7d7-b96d6d4ca521','e0a478a2-7bde-4e75-bb11-b006b91b25ae',
  'def4419d-0420-409d-b415-fd7ca1ea6408',
  // Combined Building 1 and Building 8 redevelopments and temporary structures on the IMAGE worksite.
  '75a69195-73d8-4433-b517-bf8031b23360','ebf0784e-a020-481a-a4a1-fa9945361fc8',
  '93262899-2ef0-42c8-8f36-d67c6a682355','25ed4cb1-30b1-4a82-bd49-4d40411106fe',
  '163c57aa-1203-4e64-978c-57d2df63845a','b9672e31-18af-4979-8854-dccb3c614a92',
  // Canopies and terrace edges recaptured as stand-alone buildings.
  '0c2a321d-06f4-4050-9dde-88169c2a51eb','4c0692ec-c902-4a86-8315-2036c6e09e2c',
  '5c027fab-8a0c-4bfd-afcc-f15072349776','4fcc3ecc-eca4-4e8c-a4d3-5c2d60431049',
  '0b1882f1-4769-41e2-a620-8398c23ebf48','37678d09-fd5a-4a54-90e9-557c154dcd57',
  '68328789-3870-4033-8a56-1681933c5e59','64a4ce21-2613-4246-86c8-d126e5e7de8c',
  'e5278898-f8d9-4faa-8020-0bdf7524329a',
  '5d0eccb8-9054-402d-a146-59ad381b9b14','978d49f1-d50b-468b-b6fe-5d5f0228ecbf',
  'aa850b59-3beb-424a-a39d-00a61bf3feab',
  // Old massing over the two covered parking runs and the parking approach.
  '8507c5f0-3bfd-4c9c-a536-74963946232b','3daa8e02-339b-4fb6-9b83-44955bcadc45',
  '3e08ece7-ed14-4843-913c-89b1570d136c','50733fde-19bf-4f2f-a04e-5753ff0aeb47',
  '40ebdcee-9367-4141-b48d-b4ec707360ab',
  // Temporary massing at the shared T-Hub and T-Works parking frontage.
  '4cfc0af0-816a-4b56-85bb-7242374a0455','90261363-a58d-4a7f-b13e-ea3921a4253f',
  '3617cb53-a647-4502-808f-ca1699555e10','b177bfb7-c806-4d33-8560-6737a59c5367',
  'c7ab17d1-6991-4953-86ca-b58005981090','6f30c4d0-5033-4b3a-b837-cdc4b772a38b',
  'f616ade0-4f3d-4f66-875f-78c8b38fd7e9','bec00988-eed1-4169-a93c-ad39011013fe',
  // Duplicated low footprint across the Nexity service-road approach.
  'b1ed7ed9-67df-4327-ac80-a64e63367f54',
  ...[...gardeniaFootprints,...nagarjunaFootprints,...dallasFootprints].map(footprint=>footprint.id),
  // Gardenia gate, pool terrace and clubhouse roof fragments.
  '923a98b9-ecba-4d3f-a979-5ddee36d3c18','6c88d01d-0ea0-40d4-91a9-dcc82463a9c2',
  'c1f9b31e-66e7-463b-ad70-93deb43b7886','32334abf-e7da-4f6d-a825-77b5e91b1d15',
  '96273293-177b-47bb-b1c0-24aaa857ff65','f5923756-f6cf-41a2-b455-307ccad6c964',
  '8b440ee4-44a2-49a3-91d3-7a1a4379d809','e1ad24cc-4642-4032-9a54-ec53d7b0f711',
  // Nagarjuna forecourt pieces replaced by the open gate and pool deck.
  'b4e69a30-2d4a-4983-9191-cd00bde8ffe0','980b6b99-d01c-4a5a-88c9-8662b9c74f1f',
  '0271293e-32ed-4db5-8d63-3a4eed78e9c6',
  // Equinox podium and rooftop fragments.
  '8afc0d24-4fcf-4721-a012-1740d05179d5','4a17ca6b-dd6a-44f9-9cae-99ae00e0950b',
  '5c0662e8-6a51-4e65-9c3d-cee997fc1001','0f4f601b-bf15-473b-bda5-20567c810911',
  'e1702978-415e-4150-ac0d-aec91acf6b36','a458feeb-af28-4d89-820c-2d21104fff62',
  '277e30c4-28b7-4673-912c-fe7e2916be9c',
  '1cefa4d6-073e-4bfa-aec0-c82a17f702a0',
  // Fuel canopies and forecourt fixtures now have open-sided models.
  '908c2c50-2a96-49ee-94dd-c9d32b5ad37e','bf5dabb7-b4d8-4960-b7ec-0329a4f4b2a2',
  '9995c404-6067-4c8c-ab71-65f6e856ca58','18b90bee-7fc2-4baf-ba6c-09255447cb62',
  '8787fe3d-a4be-42b8-b223-33b701a2c5cc',
  'ecffbeb1-c861-4fd6-ae63-544a21701cb4','57d6d8c6-0921-4bd6-bba7-a97d1f9ccc6c',
  '421f8b17-1774-4c9d-852c-04800ab3a938','9690a4a6-0b14-4a91-abb5-67a78731078c',
  // Dallas gate and ramp-roof fragments.
  '502d4bea-c9c7-482c-8e1e-1db5b5e8bff5','a6029501-1dd0-4739-8a4f-31d8efa904e3',
  '9c637bea-bcb5-4b56-aa25-d1af667e7540',
  // Orbit lobby roof fragments and slabs across the basement mouth.
  '13eef97b-7a41-4854-8f05-47252a445c16','93ed3719-4423-473a-9904-9a50e742d1fd',
  'a423f735-c36a-4eaa-b1d0-001c9210059d','1c611d62-0151-46c8-bdce-7f74211b1383',
  '38039383-0184-4d08-bb03-51c1e8378e21','b321ae3c-803b-47d5-b377-97b9028cdd4e',
  '81408228-f49a-407f-ac82-e2beb38422df','a459e57b-7a7b-438c-9e72-f00a803f8ff4',
  // Galaxy ramp cover fragments.
  '6d4e95fa-8a0f-4d56-8a08-b906235355ae','6e594a61-c0d1-4e4a-8216-f42ba5f6e278',
  // Skyview walks and mechanical pads previously rendered as full buildings.
  'f2ee40e2-0dab-42b2-9589-2bde53090dc4','402b9b4c-4184-48ef-848c-f02c04874a67',
  '5e42eb20-e639-4fbb-a6ef-00597477570a','4b085ba3-687f-40c1-86a4-e4aef52ab2a1',
  'c939617d-b407-49eb-8e61-0adb30a56084','e282138d-670b-457d-8cbf-33f51ed141bb',
  '1b09a176-f87e-47a9-b1bd-bb3a236a81e5','ba690584-9d17-4d21-90b4-910bc9edb1da',
  // Low planters in the Commerzone breakout court.
  '924ef82f-41fb-4794-8fd8-b8d1d16b4f1e','794537cb-041d-45bf-9cef-13c7d27f8246',
  '53aa6094-0177-45fb-a381-23e200dfbb17','0913c441-9f7b-4045-91ac-60f299f888a2',
  '04116ff9-2b3a-477f-9316-a85ba9a2e47e','2f1c71b5-d42b-49ff-bb1f-02735d973ef4',
  // Garden pavilions and planted verge now have low, separate geometry.
  '608f4321-8413-4eeb-afee-37a9f1f80c4c','7f297c36-454c-4193-bbd5-e382fe513477',
  '5b3cfc96-aa2e-40cc-892f-fdd5f792abea','0de8ab2e-82f8-4a5a-83bf-f669c28b60c3',
  '18e1d65c-5127-42d1-a9a3-cb7fdc1eb015','dda9125d-d79b-4704-94a6-e56eae343655',
];

const massingId=(site:Worksite)=>site.id+'-massing';
export const hitecConstructionFootprints=new Set(hitecWorksites.filter(site=>site.height>0&&site.key!=='hitec-campus:building-1').map(massingId));
const neighborMassing={
  gardenia:gardeniaFootprints.map(({outline},i)=>({id:'gardenia-tower-'+i,outline,height:4.19,floors:13,glass:'#d6d6c8'})),
  nagarjuna:nagarjunaFootprints.map(({outline},i)=>({id:'nagarjuna-block-'+i,outline,height:i===10?.95:3.54,floors:i===10?3:10,glass:'#ccc5b3'})),
  equinox:[
    {id:'equinox-podium',outline:equinoxPodium,height:2.44,floors:7,glass:'#a8aaa0'},
    ...equinoxTowers.map((outline,i)=>({id:'equinox-tower-'+i,outline,height:[10.52,10.59,3.88,3.57][i],floors:i<2?27:8,glass:'#718d99'})),
  ],
  dallas:[{id:'dallas-centre-massing',outline:dallasFootprints[0].outline,height:6.77,floors:16,glass:'#728993'}],
};

export const hitecCampusMassing:{tilePoint:MapPoint;building:Building}[]=[
  ...hitecWorksites.filter(site=>site.height>0)
    .map(site=>({tilePoint:site.outline[0],building:{id:massingId(site),n:site.name,p:[...site.outline,site.outline[0]],
      h:site.height,levels:site.floors,facadeColor:site.glass,roofColor:'#a9b0ae'}})),
  ...Object.values(neighborMassing).flat().map(({id,outline,height,floors,glass})=>({
    tilePoint:outline[0],building:{id,p:[...outline,outline[0]],h:height,levels:floors,facadeColor:glass,roofColor:'#afb0a5'},
  })),
];

export const hitecCampusSites:CitySite[]=[
  {key:'hitec-campus:gardenia',id:'ncc-urban-gardenia',name:'NCC Urban Gardenia',category:'Gachibowli · Residences',
    center:[-972.03,-338.02],pin:[-970.1,-336.46],span:26,angle:1.63,polar:.83,lift:1.5,radius:14,
    importance:3,labelSpan:218,detailSpan:[83,143],aliases:['Urban Gardenia','NCC Gardenia'],
    fact:'Four residential towers in two blocks share garden paths, a clubhouse and pools through a stone entrance on HITEC City Main Road.',
    footprintIds:neighborMassing.gardenia.map(({id})=>id),footprintHeights:neighborMassing.gardenia.map(({height})=>height)},
  {key:'hitec-campus:nagarjuna',id:'ncc-nagarjuna-residency',name:'Nagarjuna Residency',category:'Gachibowli · Residences',
    center:[-989.68,-350.37],pin:[-992.24,-353.75],span:38,angle:-.89,polar:.83,lift:1.25,radius:21,
    importance:3,labelSpan:224,detailSpan:[90,150],aliases:['NCC Urban Nagarjuna Residency','NCC Nagarjuna Residency'],
    fact:'Ten residential blocks follow the hillside from the entrance opposite NASR Boys School, with internal gardens, a pool and a tennis court.',
    footprintIds:neighborMassing.nagarjuna.map(({id})=>id),footprintHeights:neighborMassing.nagarjuna.map(({height})=>height)},
  {key:'hitec-campus:equinox',id:'phoenix-equinox',name:'Phoenix Equinox',category:'Gachibowli · Office campus',
    center:[-970.52,-353.25],pin:[-969.92,-353.14],span:37,angle:1.28,polar:.83,lift:5,radius:15,
    importance:4,labelSpan:245,detailSpan:[106,177],aliases:['Equinox Tower 1','Equinox Tower 2','Equinox Tower 3','Equinox Tower 4'],
    fact:'The two tallest offices share a parking podium, with exposed steel links between the glazed towers.',
    footprintIds:neighborMassing.equinox.map(({id})=>id),footprintHeights:neighborMassing.equinox.map(({height})=>height)},
  {key:'hitec-campus:dallas',id:'western-dallas-centre',name:'Western Dallas Centre',category:'Raidurg · Offices',
    center:[-918.86,-309.63],span:26,angle:2.50,polar:.79,lift:3.1,radius:8,
    importance:3,labelSpan:219,detailSpan:[88,151],aliases:['Dallas Center','Western Dallas Center','Dallas Centre'],
    fact:'The office block has fifteen upper floors and three parking basements, with access from Dallas Centre Road.',
    footprintIds:neighborMassing.dallas.map(({id})=>id),footprintHeights:neighborMassing.dallas.map(({height})=>height)},
  {key:'hitec-campus:iocl',id:'indianoil-hitec-city',name:'IndianOil HITEC City',labelText:'IndianOil',category:'Raidurg · Fuel and EV charging',
    center:[-955.61,-347.69],pin:[-953.85,-345.05],span:20,angle:-1.18,polar:.81,lift:.36,radius:10,
    importance:4,labelSpan:250,detailSpan:[150,247],aliases:['Indian Oil Petrol Pump','TSIIC IOCL Bunk EV Charging Station'],
    fact:'The IndianOil site has separate fueling islands and a public EV charging area.',footprintIds:[]},
  {key:'hitec-campus:tworks-ev',id:'t-works-ev-charging',name:'T-Works EV Charging',category:'Raidurg · EV charging',
    center:[-923.27,-328.58],span:13,angle:-.64,lift:.08,radius:2,importance:1,labelSpan:48,detailSpan:[50,89],
    aliases:['TSIIC T-Works EV Charging Station'],fact:'Public EV charging bays beside the T-Works campus entrance.',footprintIds:[]},
  {key:'hitec-campus:orbit-grounds',id:'auro-orbit-grounds',name:'',category:'',center:[-936.57,-326.15],
    span:31,angle:.55,lift:0,radius:12,detailSpan:[79,138],fact:'',footprintIds:[]},
  {key:'hitec-campus:galaxy-grounds',id:'auro-galaxy-grounds',name:'',category:'',center:[-944.04,-350],
    span:37,angle:.59,lift:0,radius:15,detailSpan:[84,143],fact:'',footprintIds:[]},
  {key:'hitec-campus:mindspace-grounds',id:'mindspace-grounds',name:'',category:'',center:[-905,-419],
    span:88,angle:.31,lift:0,radius:42,detailSpan:[110,172],fact:'',footprintIds:[]},
  {key:'hitec-campus:avance-grounds',id:'avance-grounds',name:'',category:'',center:[-1010,-467],
    span:64,angle:.52,lift:0,radius:32,detailSpan:[95,148],fact:'',footprintIds:[]},
  {key:'hitec-campus:twitza-grounds',id:'my-home-twitza-grounds',name:'',category:'',center:[-952.46,-324.85],
    span:34,angle:.59,lift:0,radius:10,detailSpan:[81,137],fact:'',footprintIds:[]},
  {key:'hitec-campus:knowledge-park-grounds',id:'knowledge-park-grounds',name:'',category:'',center:[-910.2,-284.6],
    span:49,angle:.59,lift:0,radius:18,detailSpan:[84,145],fact:'',footprintIds:[]},
  ...hitecWorksites.map<CitySite>(({key,id,name,center,height,parcel,fact,aliases})=>{
    const xs=parcel.map(point=>point[0]),zs=parcel.map(point=>point[1]);
    const clearTrees:[number,number,number,number]=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
    return {key,id,name,center,fact,aliases,category:key==='hitec-campus:building-1'?'Mindspace · Offices':'HITEC City · Under construction',
      lift:height||.6,span:41,radius:15,angle:.64,importance:3,labelSpan:215,detailSpan:[95,165],clearTrees,
      footprintIds:height?[id+'-massing']:[],footprintHeights:height?[height]:[]};
  }),
  {key:'hitec-campus:skyview',id:'skyview-grounds',name:'',category:'',center:[-950,-298.9],
    span:44,angle:.68,lift:0,radius:23,detailSpan:[79,138],fact:'',footprintIds:[]},
  {key:'hitec-campus:knowledge',id:'knowledge-city-grounds',name:'',category:'',center:[-885.4,-319],
    span:50,angle:.68,lift:0,radius:31,detailSpan:[80,145],fact:'',
    footprintIds:['5ae7989d-b78a-408e-b1e7-424a6f09d65c','f951beaf-889c-4a23-854a-63a9a283ced7',
      '84674eb1-bdbe-4992-a920-1d7e41d741ac'],footprintHeights:[.32,.24,.31]},
  {key:'hitec-campus:knowledge-parking',id:'t-hub-parking-grounds',name:'',category:'',center:[-917.1,-329.7],
    span:32,angle:.68,lift:0,radius:9,detailSpan:[57,110],fact:'',
    footprintIds:['d57d34dc-9f8c-4880-8467-1b6afc7c7a8e'],footprintHeights:[.06]},
  {key:'hitec-campus:commerzone',id:'commerzone-grounds',name:'',category:'',center:[-892.1,-271.1],
    span:42,angle:.68,lift:0,radius:16,detailSpan:[79,138],fact:'',footprintIds:[]},
];
