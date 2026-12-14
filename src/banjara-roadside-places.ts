import type { CitySite } from './city-site-places';
import type { Building, Road } from './region';
import type { MapPoint } from './transit-data';
import broadwayFootprint from './banjara-bsr-one-footprint.json';

const places = {
  broadway:{
    id:'broadway-banjara-hills',name:'Broadway',category:'Banjara Hills · Department store',
    center:[-363.58,-223.72],pin:[-362.9,-220.15],span:20,angle:.22,lift:2.77,radius:9,
    importance:4,labelSpan:230,detailSpan:[72,134],footprintIds:['bsr-one-banjara'],footprintHeights:[2.54],
    aliases:['BSR One','Broadway Department Store','Broadway Road 2','Foodstories Hyderabad'],
    fact:'The Road No. 2 department store shares the glass-fronted BSR One building with Foodstories on the ground floor.',
  },
  qmart:{
    id:'q-mart-uptown-banjara',name:'Q Mart at Uptown Banjara',category:'Banjara Hills · Supermarket',
    center:[-283.06,-242.18],span:16,angle:.39,lift:2.39,radius:5,
    importance:3,labelSpan:150,footprintIds:['e243fbdc-dfa1-4690-aedf-03443766dc4f'],footprintHeights:[2.18],
    aliases:['Uptown Banjara','Q-Mart Banjara Hills','Q Mart Road 3'],
    fact:'The Banjara Hills Q Mart occupies two floors of Uptown Banjara at the Road No. 3 junction.',
  },
  zouq:{
    id:'zouq-banjara-hills',name:'Zouq',category:'Banjara Hills · Restaurant',
    center:[-386.0,-215.95],pin:[-386.6,-213.95],span:12,angle:-.23,lift:1.38,radius:4,
    importance:2,labelSpan:104,footprintIds:['94ee382e-2046-435c-a6e3-e48b2f4f613b'],footprintHeights:[1.23],
    aliases:['Zouq Banjara Hills','Imran Plaza'],
    fact:'This Turkish restaurant occupies the first floor of Imran Plaza on Road No. 2.',
  },
  karafa:{
    id:'karafa-banjara-hills',name:'Karafa',category:'Banjara Hills · Café',
    center:[-344.49,-223.77],span:11,angle:-.14,lift:1.31,radius:3.2,
    importance:2,labelSpan:100,footprintIds:['8a3ed2b5-b674-4ca9-bb0e-7a4e5d46b317'],footprintHeights:[1.12],
    aliases:['Karafa Road 2'],
    fact:'Karafa’s Banjara Hills café has a tall glazed street frontage with a planted strip along the windows.',
  },
  dosa:{
    id:'house-of-dosas-banjara-hills',name:'House of Dosas',category:'Banjara Hills · Restaurant',
    center:[-379.29,-206.5],span:9,angle:-1.13,lift:.67,radius:3,
    importance:2,labelSpan:78,footprintIds:['44d00b98-e96f-4a43-a9cf-2093aa8432e1'],footprintHeights:[.50],
    aliases:['House of Dosas Kaifi Azmi Road'],
    fact:'The small dosa shop sits in the lane opposite Park Hyatt.',
  },
  concu:{
    id:'concu-banjara-hills',name:'Conçu',category:'Banjara Hills · Patisserie',
    center:[-329.1,-191.72],pin:[-329.48,-191.66],span:11,angle:-1.81,polar:.88,lift:.68,radius:4.5,
    importance:2,labelSpan:106,footprintIds:['3003f7be-958c-4aa3-a774-6cb106b2e4ae'],footprintHeights:[.66],clearTrees:[-330.6,-193.8,-327.35,-190.15],
    aliases:['Concu Banjara Hills','Conçu Road 14'],
    fact:'The Road No. 14 pâtisserie opens through a low concrete entrance into a planted courtyard with outdoor seating.',
  },
  alliance:{
    id:'alliance-francaise-house-hyderabad',name:'Alliance Française House',category:'Banjara Hills · Cultural centre',
    center:[-317.77,-255.12],pin:[-316.83,-254.02],span:10,angle:.97,polar:.78,lift:1.52,radius:4,
    importance:3,labelSpan:146,footprintIds:['66966557-e883-4789-a134-edbaf3244054'],footprintHeights:[1.36],
    aliases:['Alliance Francaise Hyderabad','Alliance Française of Hyderabad','AFH'],
    fact:'The Aurora Colony centre houses French classes, a media library and an auditorium for cultural programmes.',
  },
  sai:{
    id:'sri-sathya-sai-nigamagamam',name:'Sri Sathya Sai Nigamagamam',category:'Srinagar Colony · Cultural and spiritual centre',
    center:[-311.72,-273.52],span:27,angle:-1.16,lift:2.13,radius:12,
    importance:4,labelSpan:185,detailSpan:[76,133],clearTrees:[-316.6,-277.9,-307.5,-270.5],
    footprintIds:['907fb163-c1e5-4982-9ace-d14084213fb9'],footprintHeights:[1.27],
    aliases:['Sri Sathya Sai Baba','Satya Sai Nigamagamam','SSN Auditorium'],
    fact:'The trust’s Srinagar Colony campus has a petal-roofed auditorium, gardens, water features and visitor parking.',
  },
  venkateshwara:{
    id:'sri-venkateshwara-swamy-devasthanam-banjara',name:'Sri Venkateshwara Swamy Devasthanam',
    category:'Banjara Hills · Hindu temple',center:[-311.79,-268.10],pin:[-312.05,-266.35],span:18,angle:-1.09,lift:1.12,radius:8,
    importance:4,labelSpan:159,clearTrees:[-315.45,-270.45,-309.30,-263.95],
    footprintIds:['51522df7-4708-4e50-bb1b-755a8f43acb6','7a4b93d5-fdde-4c7a-9aaa-47334650c493'],
    footprintHeights:[.48,.42],
    aliases:['Venkateswara Temple Srinagar Colony','Balaji Temple Banjara Hills','Sri Venkateshwara Swamy Temple and Kalyana Mandapam'],
    fact:'The Srinagar Colony temple compound includes a gopuram, several shrines and a separate hall.',
  },
} satisfies Record<string,Omit<CitySite,'key'>>;

export type BanjaraRoadsideSite = keyof typeof places;

export const banjaraRoadsideSites:CitySite[]=(Object.keys(places) as BanjaraRoadsideSite[]).map(key=>({
  ...places[key],
  key:`hills-public:${key}`,
}));

// These outlines duplicate canopies, wall segments and service sheds
// rebuilt as part of the adjoining landmark compounds.
export const banjaraPerimeterArtefacts=[
  '2a7883a3-3e80-4a2f-a795-ace4d7868931',
  '3701f6bc-020b-4500-915a-ebb3770cd0eb',
  '2e1afbde-0540-48f2-9934-d4861641a1a8',
  'be2f674a-8592-47b5-b173-5080197c43e7',
  '144c4350-0684-4077-b0d2-87afd5eeb145',
  'bd46cd87-1e0f-43d5-8b5a-e9b5f2a615d3',
  '77a4a622-01db-4239-bcf8-7751ce4a88e7',
  '305e3d0e-c587-418e-a182-bfcaf1575100',
  'e874179f-b525-463d-96ee-94c142e0e92d',
  'c32c1363-13df-497a-b3af-e3ebab3cec38',
];

export const broadwayMassing:{tilePoint:MapPoint;building:Building}={
  tilePoint:places.broadway.center,
  building:{id:'bsr-one-banjara',p:broadwayFootprint as MapPoint[],h:2.54,k:'commercial',facadeColor:'#87979c',facadeMaterial:'glass'},
};

export function banjaraRoadsideAccess(tile:string,road:Road):Road|undefined {
  const [first]=road.p,last=road.p.at(-1);
  if(tile==='-2_-2'&&road.k==='service'&&road.y===1&&first?.join(',')==='-385.1,-211.77'&&last?.join(',')==='-386.91,-215.69'){
    // This is the driveway along Imran Plaza, at the same grade as its entrance.
    return {...road,y:undefined,p:[first,[-385.36,-213.50],[-385.74,-214.50]]};
  }
  if(road.y)return road;
  if(tile==='-2_-1'&&road.k==='residential'&&first?.join(',')==='-276.34,-80.03'&&last?.join(',')==='-249.3,-81.77'){
    // The driveway rounds the clubhouse forecourt before reaching the building.
    return {...road,p:[...road.p.slice(0,-1),[-254.6,-81.56],[-251.88,-81.12],[-249.30,-81.17]]};
  }
  if(tile==='-2_-2'&&road.k==='service'){
    if(first?.join(',')==='-351.82,-221.16'&&last?.join(',')==='-349.17,-221.6')return;
    if(first?.join(',')==='-350.79,-220.2'&&last?.join(',')==='-350.97,-221.3')return;
    if(first?.join(',')==='-364.46,-219.24'&&last?.join(',')==='-359.55,-220.4')return;
    if(first?.join(',')==='-311.74,-262.85'&&last?.join(',')==='-313.69,-267.36')return {...road,p:road.p.slice(0,4)};
    if(first?.join(',')==='-345.39,-221.31'&&last?.join(',')==='-347.83,-220.82'){
      return {...road,p:[last,[-348.76,-222.03],[-348.92,-224.02],[-348.92,-225.37]]};
    }
    if(first?.join(',')==='-349.1,-220.56'&&last?.join(',')==='-351.65,-220'){
      return {...road,p:[[-348.85,-220.57],[-348.98,-222.04],[-349.20,-224.00],[-349.78,-227.70],[-350.09,-229.64],[-350.44,-232.88],[-350.49,-233.64],[-350.77,-233.89],[-353.04,-233.90],[-353.60,-233.54],[-353.33,-230.59],[-353.10,-229.59],[-352.98,-228.73],[-353.04,-225.25],[-352.20,-222.15],[-352.02,-221.49],last]};
    }
  }
  return road;
}
