import type { Place } from './places';
import type { CitySite } from './city-site-places';
import type { Building } from './region';
import type { MapPoint } from './transit-data';
import { unproject } from './geo.mjs';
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
      'knowledge-city-elixir':'Elixir','knowledge-city-magma':'Magma','knowledge-city-opel':'Opel'}},
  {id:'the-skyview',name:'The Skyview',center:[-950,-298],span:65,switchSpan:80,labelSpan:365,
    fact:'Towers 10 and 20 share a pedestrian forecourt along Hitech City Main Road.',aliases:['RMZ Skyview','The Skyview Hyderabad'],
    buildings:{'skyview-10':'Tower 10','skyview-20':'Tower 20'}},
  {id:'sattva-knowledge-park',name:'Sattva Knowledge Park',center:[-910,-284],span:63,switchSpan:78,labelSpan:365,
    fact:'The square and crescent-shaped office towers share one campus near Biodiversity Junction.',aliases:['Knowledge Park Raidurg','Salarpuria Sattva Knowledge Park'],
    buildings:{'knowledge-park-1':'Tower 1','knowledge-park-2':'Tower 2'}},
  {id:'avance-business-hub',name:'aVance Business Hub',center:[-1008,-468],span:95,switchSpan:98,labelSpan:415,
    fact:'The CapitaLand office campus includes both named buildings and numbered blocks.',aliases:['Phoenix aVance','aVance HITEC City','CapitaLand aVance'],
    buildings:{'avance-rover':'Rover','avance-atlas':'Atlas','avance-kepler':'Kepler','avance-astro':'Astro','avance-3':'H03','avance-5':'H09'}},
  {id:'international-tech-park-hyderabad',name:'International Tech Park Hyderabad',center:[-849,-337.7],span:76,switchSpan:96,labelSpan:380,
    fact:'The Madhapur campus between Mindspace and Inorbit Mall contains Atria, Vega and Capella.',aliases:['ITPH','The V','The V Ascendas IT Park'],
    buildings:{'itph-atria':'Atria','itph-vega':'Vega','itph-capella':'Capella','itph-block-a':'Block A','itph-data-centre':'Ascendas IT Park','itph-orion-worksite':'Orion worksite'}},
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
  return {id,name,lon,lat,lift,fact,aliases,category:'International Tech Park Hyderabad',span:32,description:''};
}
export const hitecCampusPlaces:Place[]=[
  ...campusPlaces,
  itphPlace('itph-capella','ITPH Capella',[-844.78,-346.48],4.15,'Capella is the northernmost of the three retained office blocks.',['Capella Block']),
  itphPlace('itph-atria','ITPH Atria',[-848.16,-339.83],6.33,'Atria sits between Capella and the former Mariner plot.',['Atria Block']),
  itphPlace('itph-vega','ITPH Vega',[-840.56,-336.47],5.45,'Vega faces the approach to Inorbit Mall.',['Vega Block']),
  itphPlace('itph-data-centre','Ascendas IT Park',[-856.1,-331.8],ascendasAnnexHeight,'The teal-clad building beside the Orion worksite stands on Ascendas IT Park’s former Mariner plot. CapitaLand is developing it as part of the park’s expansion.',['Mariner','ITPH Data Center','CapitaLand Hyderabad Data Centre','The V Ascendas IT Park']),
  itphPlace('itph-orion-worksite','Former Orion Site',[-847.5,-324.12],.3,'The former Orion building was cleared for the campus redevelopment.',['Orion Block ITPH','ITPH Block C']),
];

export type HitecCampusKey=`hitec-campus:${'image'|'building-1'|'building-8'|'building-18'|'skyview'|'knowledge'|'commerzone'}`;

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

export const supersededHitecCampusFootprints=[
  'a94f7823-e80a-41d1-a600-4aa17e7af598', // Temporary structure inside Building 18 excavation.
  '2506f86a-c041-4392-be1f-8a71bfc0cbfc', // Generic building massing inside the IKEA Circle underpass median.
  // Combined Building 1 and Building 8 redevelopments and temporary structures on the IMAGE worksite.
  '75a69195-73d8-4433-b517-bf8031b23360','ebf0784e-a020-481a-a4a1-fa9945361fc8',
  '93262899-2ef0-42c8-8f36-d67c6a682355','25ed4cb1-30b1-4a82-bd49-4d40411106fe',
  '163c57aa-1203-4e64-978c-57d2df63845a','b9672e31-18af-4979-8854-dccb3c614a92',
];

const massingId=(site:Worksite)=>site.id+'-massing';
export const hitecConstructionFootprints=new Set(hitecWorksites.filter(site=>site.height>0&&site.key!=='hitec-campus:building-1').map(massingId));
export const hitecCampusMassing:{tilePoint:MapPoint;building:Building}[]=hitecWorksites.filter(site=>site.height>0)
  .map(site=>({tilePoint:site.outline[0],building:{id:massingId(site),n:site.name,p:[...site.outline,site.outline[0]],
    h:site.height,levels:site.floors,facadeColor:site.glass,roofColor:'#a9b0ae'}}));

export const hitecCampusSites:CitySite[]=[
  ...hitecWorksites.map<CitySite>(({key,id,name,center,height,parcel,fact,aliases})=>{
    const xs=parcel.map(point=>point[0]),zs=parcel.map(point=>point[1]);
    const clearTrees:[number,number,number,number]=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
    return {key,id,name,center,fact,aliases,category:key==='hitec-campus:building-1'?'Mindspace · Offices':'HITEC City · Under construction',
      lift:height||.6,span:41,radius:15,angle:.64,importance:3,labelSpan:215,detailSpan:[95,165],clearTrees,
      footprintIds:height?[id+'-massing']:[],footprintHeights:height?[height]:[]};
  }),
  {key:'hitec-campus:skyview',id:'skyview-grounds',name:'',category:'',center:[-950,-298.9],
    span:44,angle:.68,lift:0,radius:10,detailSpan:[79,138],fact:'',footprintIds:[]},
  {key:'hitec-campus:knowledge',id:'knowledge-city-grounds',name:'',category:'',center:[-889,-315.6],
    span:50,angle:.68,lift:0,radius:17,detailSpan:[80,145],fact:'',footprintIds:[]},
  {key:'hitec-campus:commerzone',id:'commerzone-grounds',name:'',category:'',center:[-892.1,-271.1],
    span:42,angle:.68,lift:0,radius:8,detailSpan:[79,138],fact:'',footprintIds:[]},
];
