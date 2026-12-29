import type { CitySite } from './city-site-places';
import type { Building } from './region';
import type { MapPoint } from './transit-data';

export type SkylineKey = 'fish'|'deepam'|'orbit'|'nexity10'|'nexity20'|'nexity30'
  |'spire100'|'spire110'|'mind12c'|'mind12d';
export type TowerKey = Exclude<SkylineKey,'fish'|'deepam'>;

type TowerPart = { outline:MapPoint[]; height:number; floors:number };
type Tower = {
  key:TowerKey; id:string; name:string; aliases:string[]; angle:number; fact:string;
  center:MapPoint; color:string; parts:TowerPart[]; superseded:string[];
};

function rect([x,z]:MapPoint,w:number,d:number,angle:number):MapPoint[] {
  const c=Math.cos(angle),s=Math.sin(angle);
  return [[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>[x+u*c-v*s,z+u*s+v*c]);
}

// The mapped Nexity footprints include towers 10 and 30. Tower 20 uses the
// same floorplate proportions, oriented along its own leg of the courtyard.
const nexity10:MapPoint[]=[[-872.312,-284.105],[-868.775,-288.234],[-863.074,-283.351],[-866.611,-279.221]];
const nexity30:MapPoint[]=[[-866.923,-290.869],[-863.489,-295.095],[-857.798,-290.021],[-861.233,-285.853]];
const spireAngle=-.87;
const nexityFact='The three office towers enclose a courtyard overlooking the Durgam Cheruvu side of Knowledge City.';

export const skylineTowers:Tower[]=[
  {
    key:'orbit',id:'auro-orbit',name:'Auro Orbit',aliases:['Orbit by Auro Realty','Orbit Tower','Orbit HITEC City'],
    center:[-936.6,-326.38],angle:.55,color:'#527485',
    parts:[
      {outline:[[-941.4,-328.34],[-936.9,-329.06],[-932.58,-325.13],[-933.13,-324.17],[-940.72,-323.17],[-941.53,-323.79]],height:11.05,floors:25},
      {outline:[[-944.345,-329.139],[-944.174,-327.144],[-942.351,-327.429],[-941.895,-326.859],[-940.19,-327.12],[-940.68,-329.87]],height:2.86,floors:5},
      {outline:[[-936.111,-327.84],[-935.316,-327.948],[-932.311,-325.186],[-930.95,-324.51],[-935.599,-324.07]],height:2.44,floors:4},
    ],
    superseded:['8d83c171-c191-49e0-b2ba-89c6e60f4440','b8f8744b-f2d1-435a-a89f-c222eea8256a',
      '7c3fb160-3f0b-4050-922c-2273bf1e6f63','af88bd2d-a931-4b06-9c19-9457818f8c44',
      '9d0d0d14-6b4e-4008-89b1-dd7c8818507a','e6c75cd3-ce97-45f8-b7e9-2256e19f955d'],
    fact:'Chapman Taylor designed the 25-storey glass office tower opposite T-Hub. Gold fins fold back towards its angular base.',
  },
  {
    key:'nexity10',id:'rmz-nexity-tower-10',name:'RMZ Nexity Tower 10',aliases:['Nexity Tower 10','Nexity T10'],
    center:[-867.69,-283.73],angle:.71,color:'#5b788a',
    parts:[{outline:nexity10,height:10,floors:22}],
    superseded:['2a624b5c-c215-4e6c-8250-07ffeb7b3510'],fact:nexityFact,
  },
  {
    key:'nexity20',id:'rmz-nexity-tower-20',name:'RMZ Nexity Tower 20',aliases:['Nexity Tower 20','Nexity T20'],
    center:[-873.1,-290.55],angle:-.86,color:'#537382',
    parts:[{outline:rect([-873.1,-290.55],7.5,5.5,-.86),height:10,floors:22}],superseded:[],fact:nexityFact,
  },
  {
    key:'nexity30',id:'rmz-nexity-tower-30',name:'RMZ Nexity Tower 30',aliases:['Nexity Tower 30','Nexity T30'],
    center:[-862.36,-290.46],angle:.72,color:'#5b728a',
    parts:[{outline:nexity30,height:10,floors:22}],
    superseded:['74b31ab9-73c3-4624-b080-42d4ee777f07'],fact:nexityFact,
  },
  {
    key:'spire100',id:'rmz-spire-tower-100',name:'RMZ Spire Tower 100',aliases:['The Spire Tower 100','Spire T100'],
    center:[-855.16,-310.77],angle:spireAngle,color:'#57778b',
    parts:[{outline:rect([-855.16,-310.77],7.03,5.22,spireAngle),height:9.65,floors:23}],
    superseded:['de977a05-3fb3-445e-a7f3-674675665c81'],
    fact:'The two Spire offices share a raised parking podium, with bronze-toned vertical accents on the glass façades.',
  },
  {
    key:'spire110',id:'rmz-spire-tower-110',name:'RMZ Spire Tower 110',aliases:['The Spire Tower 110','Spire T110'],
    center:[-860.62,-304.5],angle:spireAngle,color:'#60818f',
    parts:[{outline:rect([-860.62,-304.5],7.35,5.38,spireAngle),height:11.85,floors:28}],
    superseded:[],fact:'Tower 110 is the taller of the two Spire offices facing the Knowledge City boulevard.',
  },
  {
    key:'mind12c',id:'mindspace-building-12c',name:'Mindspace Building 12C',aliases:['Mindspace 12C','Raheja Mindspace 12C','Building 12C'],
    center:[-844.74,-360.25],angle:.3,color:'#658387',
    parts:[{outline:[[-849.411,-359.993],[-845.023,-358.662],[-845.226,-357.996],[-841.271,-356.796],
      [-839.655,-362.275],[-847.855,-364.833]],height:6.4,floors:15}],
    superseded:['864dcd14-164f-4641-b5dc-585215883e06'],
    fact:'This Madhapur office pairs green-blue ribbon glazing with pale horizontal cladding.',
  },
  {
    key:'mind12d',id:'mindspace-building-12d',name:'Mindspace Building 12D',aliases:['Mindspace 12D','Raheja Mindspace 12D','Building 12D','Titus Towers 12D'],
    center:[-833.8,-357.65],angle:-1.18,color:'#58798a',
    parts:[{outline:[[-838.95,-353.533],[-835.533,-361.869],[-830.789,-364.379],[-828.378,-359.824],
      [-830.975,-358.45],[-833.849,-351.442]],height:7.25,floors:17}],
    superseded:['13a3c2a2-5d7a-44bc-92a0-1821f0a7d589'],
    fact:'The stepped Madhapur office folds around its entrance plaza, with projecting sunshades along its glass elevations.',
  },
];

const footprintId=(key:TowerKey,index:number)=>key+'-outline-'+index;

export const skylineSites:CitySite[]=[
  {
    key:'fish',id:'nfdb-fish-building',name:'National Fisheries Development Board',category:'Rajendranagar · Architecture',
    center:[-471.47,704.42],angle:-2.75,span:21,lift:2.72,radius:8,
    clearTrees:[-477,698,-466,707.6],
    aliases:['Fish Building','NFDB','National Fisheries Development Board building','Fish-shaped building','Machli Building'],
    fact:'Even the entrance to the fisheries office gets in on the joke. Look for the fin that doubles as a shelter over the door.',
    footprintIds:['db0dc908-4ccc-4d8b-bbdb-e293d1b369f7'],footprintHeights:[1.65],
  },
  {
    key:'deepam',id:'telangana-martyrs-memorial',name:'Telangana Martyrs Memorial',category:'Hussain Sagar · Memorial',
    center:[84.78,-40.77],pin:[83.71,-40.74],angle:-2.48,span:26,lift:4.50,radius:9,
    importance:5,labelSpan:158,labelRequiresModel:true,
    clearTrees:[76.75,-46.45,90.57,-37.6],
    aliases:['Amara Deepam','Amara Jyothi','Telangana Amara Jyothi','Tank Bund Martyrs Memorial'],
    fact:'Amara Deepam opened in 2023. Its open stainless-steel diya and 26-metre golden flame commemorate the Telangana statehood movement.',
    footprintIds:[
      'e6cd4970-3699-43c8-83a5-b401d059444b','db98af7a-871d-4894-8b49-c18bae51480e',
      '0cd3d7c1-2901-4093-9a0a-2f47bd70f99b','32303fe7-3bd8-4271-a6db-60e22a154615',
      '42731bcb-4e6f-48e3-9dcc-b401cd32617d','bd266b64-b1b5-4a6f-9f7b-287d2e811f84',
      'c9d94c7e-55a5-4d90-8381-1217d0ad0b94','86253355-f930-4deb-87b4-d282498127c8',
      '077a8160-c87d-4680-b175-ce3161296cc4','c82b3390-312d-4e0b-ae66-b70c007f2fce',
      '8e0f0b05-a9a1-4f53-9a79-9b4e8cd017c6','3e98eeca-48b7-4447-b5b6-621e38a7c909',
      '31c2fb29-43f9-490c-9858-95bb593d718d','26a8be71-0f75-452e-981d-c6a1bb0b968a',
      'd6c10c3a-5c61-4e81-a9e0-44e2b9800990',
    ],
    footprintHeights:[.21,.08,.23,.055,.055,.055,.23,.055,.055,.23,.06,.06,.06,.06,.06],
  },
  ...skylineTowers.map(({key,id,name,center,angle,parts,fact,aliases}):CitySite=>({
    key,id,name,center,angle,span:key==='orbit'?35:30,radius:11,lift:parts[0].height+.35,
    category:'HITEC City · Offices',fact,aliases,
    footprintIds:parts.map((_,i)=>footprintId(key,i)),
  })),
];

export const skylineFootprints: {tilePoint:MapPoint;building:Building}[]=skylineTowers.flatMap(({key,name,parts,color})=>
  parts.map(({outline,height,floors},i)=>({
    tilePoint:outline[0],
    building:{id:footprintId(key,i),n:name,p:[...outline,outline[0]],h:height,levels:floors,
      facadeMaterial:'glass',facadeColor:color,roofColor:'#8e9290'},
  })));
export const supersededSkylineFootprints=new Set([
  ...skylineTowers.flatMap(tower=>tower.superseded),
  // Obsolete cabins inside the paved Tower 10–30 restaurant plaza.
  'e9d986f0-e76f-472c-81b4-64b00bdbc283','7d95ac4e-ae81-41a5-9d88-9768d5b0e435',
  // Redundant buildings under the NFDB tail, on the loop and across the gate.
  'a18eaa09-c962-42fa-b63e-1e7b54b583eb',
  'c77f2725-d4ea-437f-998c-75239214f81c','af561292-c5e5-4544-933b-c356defebe21',
]);
