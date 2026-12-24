import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import { westernAndStation } from './city-site-footprint-index.json';

export type WesternKey='h10'|'orion'|'avance3'|'itph'|'mind11'|'mind20'|'aquilaA'|'aquilaB'|'knowledge';
export type StationLandmarkKey='maitri'|'dsl'|'haj'|'alfa';
export type RoadTwoKey='continental'|'paradigm'|'cyientIT';
export type WesternAndStationKey=WesternKey|StationLandmarkKey|RoadTwoKey;
const footprintIndex=westernAndStation as Record<WesternAndStationKey,{center:MapPoint;ids:string[]}>;

type Profile = {
  key:WesternKey; id:string; name:string; fact:string; heights:number[]; floors:number[];
  glass:string; trim:string; roof:string; bands:number; angle:number; aliases?:string[];
  lobby:'canopy'|'stilts'|'podium'; trimStyle:'ribbon'|'grid'|'fins'|'wrap';
};
export const westernProfiles:Profile[]=[
  {key:'h10',id:'phoenix-h10',name:'Phoenix H10',aliases:['Phoenix H10 Campus','Phoenix H10 Tower 1','Phoenix H10 Tower 2'],
    heights:[9.4,2.7,6.26],floors:[22,5,14],glass:'#41748b',trim:'#b7c5c3',roof:'#99a6a3',bands:3,angle:.53,
    lobby:'podium',trimStyle:'wrap',fact:'The HITEC City complex wraps around a shared base. Reflective blue glazing follows the curved corners.'},
  {key:'orion',id:'divyasree-orion-block-8',name:'DivyaSree Orion Block 8',aliases:['Divyasree NSL Orion Block 8','Wells Fargo Orion'],
    heights:[6.54],floors:[16],glass:'#3d6b87',trim:'#bac2be',roof:'#a3aba7',bands:3,angle:-.37,
    lobby:'podium',trimStyle:'grid',fact:'The office block is part of DivyaSree Orion, with blue curtain walls above a deep podium.'},
  {key:'avance3',id:'avance-3',name:'aVance Building H03',aliases:['aVance H03','Avance Business Hub H03','aVance 3','aVance 6','Amazon HYD16'],
    heights:[4.12],floors:[8],glass:'#56707a',trim:'#c2b6a6',roof:'#a8aba1',bands:2,angle:.70,
    lobby:'canopy',trimStyle:'fins',fact:'Also called aVance 6, H03 has a dark glazed centre between pale wings and broad vertical borders.'},
  {key:'itph',id:'itph-block-a',name:'International Tech Park Hyderabad Block A',aliases:['ITPH Block A','CapitaLand ITPH A','CapitaLand Block A'],
    heights:[7.18],floors:[17],glass:'#3f6c8a',trim:'#cccfc4',roof:'#acb3af',bands:5,angle:.66,
    lobby:'stilts',trimStyle:'wrap',fact:'The completed first phase of the Madhapur park redevelopment has a long glazed elevation on tall concrete supports.'},
  {key:'mind11',id:'mindspace-building-11',name:'Mindspace Building 11',aliases:['Raheja Mindspace 11','Building 11 Mindspace'],
    heights:[7.27],floors:[16],glass:'#527680',trim:'#b8b8a7',roof:'#a39f92',bands:2,angle:-.50,
    lobby:'canopy',trimStyle:'grid',fact:'The Mindspace Madhapur office sits near the southern part of the business park.'},
  {key:'mind20',id:'mindspace-building-20',name:'Mindspace Building 20',aliases:['Raheja Mindspace 20','Building 20 Mindspace'],
    heights:[5.68],floors:[12],glass:'#5a7c87',trim:'#b7b6a8',roof:'#9da599',bands:1,angle:.62,
    lobby:'podium',trimStyle:'ribbon',fact:'The long office block faces the internal Mindspace streets near International Tech Park Hyderabad.'},
  {key:'aquilaA',id:'phoenix-aquila-tower-a',name:'Micron Hyderabad · Phoenix Aquila A',aliases:['Micron Technology','Micron Hyderabad','Micron Technology Operations India','Phoenix Aquila Tower A','Phoenix Aquila A','Aquila Block A'],
    heights:[10.58],floors:[25],glass:'#46758a',trim:'#acb9ba',roof:'#94a5a4',bands:4,angle:2.42,
    lobby:'podium',trimStyle:'grid',fact:'Micron Technology occupies the eastern tower of Phoenix Aquila.'},
  {key:'aquilaB',id:'phoenix-aquila-tower-b',name:'Phoenix Aquila Tower B',aliases:['Micron Hyderabad Block B','Micron Aquila B','Phoenix Aquila B','Aquila Block B'],
    heights:[7.9],floors:[18],glass:'#527a88',trim:'#b7c0bd',roof:'#9faeac',bands:3,angle:2.76,
    lobby:'podium',trimStyle:'grid',fact:'Tower B shares the Aquila complex with the taller Tower A.'},
  {key:'knowledge',id:'sattva-knowledge-capital-block-3',name:'Sattva Knowledge Capital Block III',aliases:['SAR 3','Google SAR3','Sattva Knowledge Capital 3'],
    heights:[7.03],floors:[16],glass:'#517d85',trim:'#b9b9ad',roof:'#a4aaa4',bands:2,angle:.42,
    lobby:'canopy',trimStyle:'fins',fact:'The SAR 3 office is part of Sattva Knowledge Capital in Nanakramguda.'},
];

const stationProfiles:{key:StationLandmarkKey;id:string;name:string;category:string;heights:number[];angle:number;fact:string;aliases:string[]}[]=[
  {key:'maitri',id:'huda-maitrivanam',name:'Maitrivanam',category:'Ameerpet · Commercial complex',heights:[2.64],angle:.70,
    aliases:['Maithrivanam','Huda Maithrivanam','HUDA Commercial Complex','Maitrivanam Ameerpet'],
    fact:'The HUDA commercial complex sits on the northwest side of Ameerpet interchange, near the training institutes and shops.'},
  {key:'dsl',id:'dsl-virtue-mall',name:'DSL Virtue Mall',category:'Uppal · Mall',heights:[3.30,4.65],angle:-2.75,
    aliases:['DSL Abacus','DSL Virtue Mall Uppal','Cinépolis DSL Virtue'],
    fact:'Grey horizontal panels and orange entrance accents mark the mall west of Uppal Metro.'},
  {key:'haj',id:'haj-house-nampally',name:'Haj House',category:'Nampally · Civic architecture',heights:[3.28,3.70,2.33],angle:-2.42,
    aliases:['Hajj House','Haj House Nampally','Telangana State Haj Committee'],
    fact:'The mint-green complex near Assembly and Nampally has stacked balconies, arched windows, and a slender minaret.'},
  {key:'alfa',id:'alfa-hotel-secunderabad',name:'Alpha Hotel & Stores',category:'Secunderabad · Restaurant and bakery',heights:[1.34],angle:1.62,
    aliases:['Alfa Hotel','Alpha Hotel Secunderabad','Hotel Alfa Railway Station'],
    fact:'The corner hotel stands opposite Secunderabad Junction, by the station approach and bus stops.'},
];

export const roadTwoSites=[
  {key:'continental',id:'continental-hospitals',name:'Continental Hospitals',category:'Financial District · Hospital',
    aliases:['Continental Hospital','Continental Hospitals Gachibowli','Continental Hospital Nanakramguda'],
    fact:'Continental Hospitals occupies Plot 3 on Road No. 2. Its eighteen floors include specialist wards, theatres and diagnostic facilities.',
    span:24,radius:12,angle:2.34,lift:7.83,footprintHeights:[7.51]},
  {key:'paradigm',id:'rajapushpa-paradigm',name:'Rajapushpa Paradigm',category:'Financial District · Offices',
    aliases:['TCS Paradigm','Rajapushpa Paradigm TCS','Tata Consultancy Services Financial District'],
    fact:'The glazed corners of Paradigm overlook Road No. 2. The building has eighteen office floors above the ground level and five basement parking levels.',
    span:25,radius:12,angle:1.76,lift:8.37,footprintHeights:[8.05]},
  {key:'cyientIT',id:'cyient-manikonda',name:'Cyient Manikonda',category:'Financial District · Engineering campus',
    aliases:['Cyient Hyderabad','Cyient Financial District','Cyient Nanakramguda','Infotech Enterprises Manikonda'],
    fact:'Cyient’s engineering and learning campus occupies Plot 2 of the IT park. The two curved office wings face a landscaped arrival circle.',
    span:34,radius:21,angle:2.36,lift:3.25,pin:[-1358.2,-158.99],footprintHeights:[2.93,2.93,2.14,1.64,.71]},
] satisfies (Omit<CitySite,'footprintIds'|'center'> & {key:RoadTwoKey})[];

export const westernAndStationSites:CitySite[]=[
  ...roadTwoSites.map(site=>({...site,center:footprintIndex[site.key].center,footprintIds:footprintIndex[site.key].ids,importance:4})),
  ...westernProfiles.map((profile):CitySite=>{
    const {key,id,name,aliases,heights,angle,fact}=profile;
    const {center,ids}=footprintIndex[key];
    return {key,id,name,aliases,angle,fact,center,span:key==='h10'?37:32,radius:key==='h10'?18:12,
      lift:heights[0]+.32,category:key==='aquilaA'||key==='aquilaB'||key==='knowledge'?'Financial District · Offices':'HITEC City · Offices',
      footprintIds:ids,footprintHeights:heights};
  }),
  ...stationProfiles.map(({key,id,name,category,heights,angle,fact,aliases}):CitySite=>{
    const {center,ids}=footprintIndex[key];
    return {key,id,name,category,aliases,angle,fact,center,span:key==='dsl'?28:key==='alfa'?15:23,radius:10,
      detailSpan:key==='alfa'?[127,174]:undefined,
      lift:Math.max(...heights)+.22,footprintIds:ids,footprintHeights:heights};
  }),
];
