import type { CitySite } from './city-site-places';
import type { Building } from './region';
import type { Ring } from './site-model-kit';
import type { MapPoint } from './transit-data';

export type HitecFillKey = 'ikea'|'deloitte'|'deccan'|'shilpa'|'gowra'|'gateway'|'trident'|'westin'|'avance5'|'tworks';
type Massing = {outline:Ring; height:number; floors:number};
type BuildingSite = Omit<CitySite,'key'|'footprintIds'> & {
  key:HitecFillKey; color:string; roofColor?:string; parts:Massing[]; superseded:string[]; grounds?:Ring;
};

const ikea:Ring=[
  [-949.06,-389.89],[-942.12,-382.35],[-941.69,-382.80],[-940.94,-382.08],[-940.88,-379.81],
  [-946.50,-374.67],[-946.94,-375.14],[-951.50,-371.29],[-952.06,-371.95],[-955.07,-369.28],
  [-956.77,-371.11],[-957.92,-370.04],[-963.85,-376.42],[-960.28,-379.74],[-961.44,-380.98],
  [-957.04,-384.94],[-957.57,-385.53],[-954.40,-388.48],[-952.62,-386.73],
];
const deloitteWest:Ring=[
  [-1016.26,-417.55],[-1013.91,-416.10],[-1013.09,-415.37],[-1017.03,-409.11],
  [-1021.99,-400.67],[-1022.58,-400.38],[-1025.32,-401.86],[-1025.59,-402.43],
];
const deloitteEast:Ring=[[-1012.10,-397.57],[-1002.54,-413.43],[-1005.64,-415.45],[-1015.41,-399.61]];
const deccan:Ring=[
  [-925.04,-433.01],[-923.78,-432.93],[-922.27,-433.14],[-921.18,-433.81],[-920.34,-434.61],
  [-919.67,-435.62],[-919.21,-436.59],[-918.91,-437.68],[-918.95,-438.94],[-919.29,-440.03],
  [-924.54,-436.71],[-925.30,-437.38],[-922.10,-442.97],[-923.53,-443.31],[-924.88,-443.22],
  [-926.09,-442.76],[-926.97,-442.21],[-927.77,-441.29],[-928.32,-440.49],[-928.70,-439.65],
  [-928.91,-438.81],[-928.99,-437.38],[-928.65,-436.08],[-928.19,-435.20],[-927.37,-434.28],[-926.43,-433.56],
];
const shilpaSmallFootprints=[
  'ba6df05f-0a7d-47d5-b54a-9a613c01bdb3','3a215d8e-8290-4e04-bc11-43a090fb463f','bd531281-60c1-4928-8e4c-a1e6a191029e',
  '5486c22c-c40e-4e88-86ad-6e3756310001','d514a188-aa47-40dc-b29b-bf702972a21c','9dde8604-0f06-438a-ba3d-22521a358363',
  '522c9a18-fa76-434c-a466-07161d38a925','93ea24c7-891e-446c-a0f9-c04f9988b988','10e4e8ea-28cc-4ea1-badf-0935c9c15a2a',
  '0e210a15-c068-4ad9-acf0-a4f4f35bf6ad','6c2fd5e5-3452-469f-8467-10051412bb0d','c71f267a-4c1e-4dc9-b4ea-2b78be5b7bc0',
];
const shilpaHall:Ring=[
  [-912.856,-514.105],[-912.664,-515.181],[-912.989,-515.239],[-912.026,-520.620],
  [-910.346,-520.320],[-910.204,-521.115],[-909.501,-520.989],[-909.373,-521.706],
  [-906.302,-521.157],[-906.567,-519.680],[-905.530,-519.495],[-905.654,-518.799],
  [-905.135,-518.123],[-905.756,-517.589],[-906.107,-515.631],[-905.640,-514.875],
  [-906.456,-514.174],[-906.532,-513.446],[-908.231,-513.676],[-908.222,-514.153],
  [-910.614,-514.462],[-910.746,-513.726],
];
const shilpaAnnex:Ring=[
  [-903.854,-524.436],[-904.636,-524.007],[-905.193,-523.393],[-905.529,-522.637],
  [-905.611,-521.814],[-905.430,-521.005],[-905.006,-520.294],[-904.380,-519.753],
  [-903.615,-519.435],[-902.790,-519.371],[-901.987,-519.571],[-901.286,-520.012],
  [-900.727,-520.707],[-900.435,-521.550],[-900.444,-522.443],[-900.753,-523.279],
  [-901.327,-523.962],[-902.097,-524.413],[-902.974,-524.577],
];
const gowra:Ring=[[-882.09,-291.63],[-876.51,-297.62],[-881.79,-301.82],[-883.90,-299.15],[-886.94,-295.65]];
const gatewayWest:Ring=[
  [-954.82,-473.25],[-954.35,-474],[-954.92,-474.36],[-957.81,-465.47],[-957.14,-465.25],
  [-956.87,-466.09],[-953.18,-464.89],[-953.04,-464.44],[-952.46,-464.06],[-951.75,-463.96],
  [-951.45,-464.34],[-947.66,-463.08],[-947.94,-462.24],[-947.54,-462.10],[-946.94,-463.92],
  [-946.59,-464.06],[-946.44,-464.81],[-946.65,-465.03],[-946.46,-465.49],[-946.89,-465.67],
  [-947.10,-465.86],[-956.08,-468.62],[-955.47,-470.56],[-946.48,-467.75],
  [-945.87,-467.37],[-945.51,-468.26],[-945.21,-468.33],[-944.39,-471.03],
  [-945.32,-471.31],[-945.62,-470.31],[-949.26,-471.42],[-949.56,-471.72],[-950.21,-471.99],[-950.81,-471.91],
];
const gatewayEast:Ring=[
  [-945.30,-461.59],[-945.02,-462.38],[-941.18,-461.01],[-941.21,-460.63],[-940.76,-460.27],
  [-939.97,-460.17],[-939.61,-460.48],[-935.77,-459.24],[-936.03,-458.42],[-935.63,-458.29],
  [-932.80,-467.06],[-933.48,-467.28],[-933.80,-466.27],[-937.32,-467.41],[-937.65,-467.90],
  [-938.28,-468.13],[-939.06,-468.06],[-942.70,-469.34],[-942.41,-470.16],[-943.10,-470.40],
  [-944.31,-466.93],[-943.59,-466.68],[-944.32,-464.60],[-944.71,-464.73],[-945.81,-461.59],
];
export const deloitteSkywalk:Ring=[
  [-1016.193,-410.567],[-1010.931,-407.322],[-1011.418,-406.531],[-1016.684,-409.733],
];
const trident:Ring=[
  [-915.52,-502.18],[-913.64,-501.33],[-915.79,-496.61],[-914.96,-496.23],
  [-917.06,-491.63],[-918.68,-492.37],[-917.63,-494.67],[-918.72,-495.16],
];
const westin:Ring=[
  [-887.30,-419.60],[-888.16,-414.92],[-880.37,-413.48],[-879.70,-417.12],[-882.06,-417.56],[-881.87,-418.59],
];

// H09 occupies the long southwest–northeast parcel beside Meenakshi Bamboos.
// The older map represents part of the floor plate as individual low buildings.
const avance:Ring=[
  [-1031.61,-451.20],[-1028.25,-447.65],[-1015.90,-461.42],[-1019.47,-465.11],
  [-1022.29,-462.14],[-1022.76,-462.48],[-1029.82,-454.53],[-1029.47,-454.05],
];
const tworks:Ring=[[-921.30,-341.905],[-915.72,-337.28],[-918.22,-334.37],[-923.97,-339.06]];

export const hitecBuildingSites = {
  ikea:{
    key:'ikea',id:'ikea-hyderabad',name:'IKEA Hyderabad',category:'Raidurg · Store',
    center:[-952.14,-379.93],angle:1.03,span:35,lift:2.5,radius:15,clearTrees:[-961.5,-386,-944,-372],
    aliases:['IKEA','IKEA HITEC City','IKEA Raidurg'],color:'#286496',
    fact:'India’s first IKEA store opened in Hyderabad in 2018. The showroom, market hall and warehouse sit above two levels of parking.',
    parts:[{outline:ikea,height:2.08,floors:3}],
    grounds:[[-965.31,-381.48],[-952.89,-392.45],[-948.23,-390.62],[-938.92,-381.45],[-939.10,-379.46],
      [-961.02,-359.76],[-964.42,-364.51],[-965.20,-372.53]],
    superseded:['b5a1b827-75e3-4236-a5f4-c0ace703db54'],
  },
  deloitte:{
    key:'deloitte',id:'deloitte-towers',name:'Deloitte Towers',category:'Gachibowli · Offices',
    center:[-1014.1,-407.82],angle:.04,span:38,lift:8.14,radius:15,clearTrees:[-1025.7,-416.5,-1003.4,-398.5],
    aliases:['Deloitte Tower 1','Deloitte Tower 2','Deloitte Skywalk','Meenakshi Tech Park Deloitte'],color:'#50727c',
    fact:'Two glass office towers stand on either side of a landscaped forecourt. A glazed skywalk links their upper levels.',
    parts:[{outline:deloitteWest,height:7.48,floors:17},{outline:deloitteEast,height:7.88,floors:17}],
    superseded:['be59ab15-ff7b-4752-8148-3d61634981d2','82bf822a-4ae4-4cae-a1f4-d14019312e4c',
      '5e0ea680-a759-4381-908e-1c04fb3b7c37','4b864420-4d40-4f2a-870b-3a851da95425',
      // Superseded gatehouse and infill inside the double drive.
      '4581f699-4546-498c-b90b-2f143a27649b','bd9bed1c-5818-4815-9e8f-ef030d973b1b',
      '1a42d275-daac-4df3-88cc-04613ff1e961','f5068741-10e2-4a1c-a6ee-d65ab4865a40',
      '2f48c5c9-3571-4f6c-86d1-f15e20fa379b','33d05fbe-46b6-4976-9eed-e0c20d2fe372',
      'bc8c3dab-5aa2-41b3-8787-c58ca94ce4e5',
      '369a2135-339d-417b-8ad7-deac6580f41b','4da95c5a-3fbd-4f2b-91fe-50b94f934b18'],
  },
  deccan:{
    key:'deccan',id:'tcs-deccan-park',name:'TCS Deccan Park',category:'Madhapur · Architecture',
    center:[-923.95,-438.10],angle:1.22,span:24,lift:3.95,radius:9,clearTrees:[-929.3,-444.1,-918.7,-432.5],
    aliases:['Tata Consultancy Services Deccan Park','TCS Decann','Deccan Park','Mario Botta TCS'],color:'#a5644e',
    fact:'Mario Botta’s 2003 office is clad in red Agra stone. A triangular cut opens the circular building to the surrounding granite landscape.',
    parts:[{outline:deccan,height:3.65,floors:9}],
    superseded:['471de128-c08e-46e5-8059-de07680f9679','1f216caa-5169-4a9a-a6e1-7fcd8afec885'],
  },
  shilpa:{
    key:'shilpa',id:'shilpakala-vedika',name:'Shilpakala Vedika',category:'Shilparamam · Auditorium',
    center:[-905.28,-517.96],pin:[-904.70,-516.30],angle:.91,span:24,lift:1.72,radius:13,clearTrees:[-913.2,-524.8,-900.2,-513.4],
    aliases:['Shilpakalavedika','Shilpakala Vedika Main Entrance','Shilparamam Auditorium','Shilpa Kala Vedika'],
    color:'#b38368',fact:'The auditorium at Shilparamam hosts theatre, music and dance. Its terracotta detailing and broad entrance steps face HITEC City.',
    parts:[{outline:shilpaHall,height:2.12,floors:4},{outline:shilpaAnnex,height:1.55,floors:2}],
    grounds:[[-913.76,-520.0],[-910.20,-524.18],[-905.31,-524.63],[-900.18,-522.77],
      [-900.30,-519.35],[-903.51,-512.13],[-908.47,-512.00],[-912.67,-512.90]],
    superseded:shilpaSmallFootprints,
  },
  gowra:{
    key:'gowra',id:'gowra-palladium',name:'Gowra Palladium',category:'Raidurg · Offices',
    center:[-882.24,-297.10],angle:.32,span:28,lift:8.6,radius:8,
    aliases:['Palladium Raidurg','Gowra Palladium Knowledge City'],color:'#517791',
    fact:'Gowra Palladium is a 19-floor office development with an angular blue glass façade, next to RMZ Nexity.',
    parts:[{outline:gowra,height:8.29,floors:19}],
    superseded:['9d3cefe0-05fb-4df8-a666-e0e804e9b51c'],
  },
  gateway:{
    key:'gateway',id:'cyber-gateway',name:'Cyber Gateway',category:'Madhapur · Offices',
    center:[-945.14,-466.22],angle:.44,span:33,lift:4.25,radius:14,clearTrees:[-957.4,-473.9,-933.1,-459.2],
    aliases:['Cyber Gateways','Cyber Gateway HITEC City','L&T Infocity Cyber Gateway'],
    color:'#bebbb0',fact:'Cyber Gateway followed Cyber Towers as HITEC City expanded. Its pale wings and tall entrance frame an open landscaped court.',
    parts:[{outline:gatewayWest,height:3.91,floors:8},
      {outline:gatewayEast,height:3.91,floors:8}],
    superseded:['0bedf02e-ed0c-4a44-a22a-d48e4ae3e029','2148c64b-638d-4080-92e3-bdc8aab8ec47',
      '591bf347-d92f-4450-b90d-e696bff18637'],
  },
  trident:{
    key:'trident',id:'trident-hyderabad',name:'Trident Hyderabad',category:'Madhapur · Hotel',
    center:[-916.45,-496.55],angle:.97,span:26,lift:8.55,radius:10,clearTrees:[-919.45,-502.38,-913.6,-491.7],
    aliases:['Trident','Trident Hotel','Trident HITEC City'],color:'#596c74',
    fact:'Trident overlooks Shilparamam and Cyber Towers. Deep horizontal frames divide the dark glass guest-room façade.',
    parts:[{outline:trident,height:8.27,floors:19}],
    superseded:['c93c347c-4a33-4d74-8925-9860fcff6d83'],
  },
  westin:{
    key:'westin',id:'westin-mindspace',name:'The Westin Hyderabad Mindspace',category:'Mindspace · Hotel',
    center:[-883.8,-417.0],angle:-1.28,span:26,lift:6.85,radius:9,clearTrees:[-892.4,-422.0,-886.9,-415.2],
    aliases:['The Westin Mindspace','Westin Hyderabad Mindspace','Westin Hotel','Westin Raheja Mindspace'],
    color:'#b7a997',fact:'The Mindspace hotel rises over a landscaped pool terrace. Its pale stone grid is distinct from the office towers around it.',
    parts:[{outline:westin,height:6.55,floors:16}],
    superseded:['f72df26b-c6cf-44b9-a7f3-27ca8bdafe77'],
  },
  avance5:{
    key:'avance5',id:'avance-5',name:'CapitaLand aVance 5',category:'HITEC City · Offices',
    center:[-1024.42,-456.8],angle:1.02,span:33,lift:7.93,radius:13,
    aliases:['aVance 5','aVance H09','Phoenix aVance Building H09','Carelon Global Solutions','aVance Business Hub H09'],
    color:'#51818a',fact:'The H09 block in aVance Business Hub has blue-green glazing, pale horizontal accents and a multi-level parking base.',
    parts:[{outline:avance,height:7.62,floors:18}],
    superseded:['5777431f-b199-4673-a348-3b223db421aa','e4747ed9-9fdb-4007-860e-95ec4deed342'],
  },
  tworks:{
    key:'tworks',id:'t-works',name:'T-Works',category:'Raidurg · Prototyping',
    center:[-919.85,-338.05],pin:[-918.88,-339.28],angle:-.66,polar:.83,span:21,lift:2.62,radius:7,
    importance:3,labelSpan:275,detailSpan:[97,174],
    aliases:['T Works','T-Works Foundation','Telangana T-Works','T Works Hyderabad'],
    color:'#465b63',roofColor:'#d8d5c5',fact:'At T-Works, makers can turn a sketch into a working prototype using machines that cut wood, plastic and metal.',
    parts:[{outline:tworks,height:1.83,floors:3}],
    superseded:['2a690c1f-d33c-4d06-a20a-ca71555c95bb'],
  },
} satisfies Record<HitecFillKey,BuildingSite>;

const sites:BuildingSite[]=Object.values(hitecBuildingSites);
const profileId=(key:HitecFillKey,i:number)=>key+'-massing-'+i;

export const hitecFillSites:CitySite[]=sites.map(({parts,superseded:_,color:__,grounds:___,roofColor:____,...site})=>({
  ...site,footprintIds:parts.map((_,i)=>profileId(site.key,i)),
}));
export const supersededHitecFootprints=new Set([
  ...sites.flatMap(site=>site.superseded),
  // HYD13 gate and service huts replaced by the planted arrival court.
  'd33485e9-edb3-4117-9154-15a53ae870f8','b40833dc-10de-4932-ab6a-4cbd65b3d3a9',
  'd7c1078d-c6af-4cf7-aaa0-12470b2ea4de',
  '4581f9ff-e4e9-4e6b-ad88-6d33b0283cbb','d38cf492-92d5-450f-b00b-af3f88b1122e',
  'a687d662-5613-4e55-91d5-c68361b30264',
  // ICICI frontage islands.
  'cfc86248-6a7f-4b47-b38c-393946c1ee9d','8b184441-6fc0-4eb8-aa25-e93ca1bd2970',
]);

export const hitecFillFootprints:{tilePoint:MapPoint;building:Building}[]=sites.flatMap(site=>
  site.parts.map(({outline,height,floors},i)=>({
    tilePoint:outline[0],
    building:{id:profileId(site.key,i),n:site.name,p:[...outline,outline[0]],h:height,levels:floors,
      facadeColor:site.color,roofColor:site.roofColor??'#a29e92'},
  })));
