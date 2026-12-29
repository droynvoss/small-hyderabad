import type {CitySite} from './city-site-places';
import footprints from './neredmet-footprints.json';
import frontage from './safilguda-frontage-footprints.json';

type NeredmetLandmark='kasi'|'ganesh'|'mata'|'shirdi'|'ram'|'vinayaka'|'hanuman'|'bala'|'park'|'kalibari'|'dav'|'bridge'|'moodu'|'lake'|'banda';
type NeredmetStreet='west'|'village'|'north';
type FrontageKey=keyof typeof frontage;
type LakePilotKey='safilguda-canopy'|'safilguda-banks'|'safilguda-walk'|'safilguda-retail';
export type NeredmetKey=`neredmet:${NeredmetLandmark|NeredmetStreet|FrontageKey|LakePilotKey}`;

const frontageSpec={
  waterside:{
    id:'casa-waterside',name:'Jains Casa Waterside',category:'Safilguda · Apartments',
    center:[762.7,-614.4],pin:[763.8,-617.3],angle:.89,span:33,lift:4.7,radius:20,importance:3,
    detailSpan:[121,230],labelSpan:190,
    aliases:['Jains Balaji Nilayam Casa Waterside','Jain Casa Waterside','Casa Water Side'],
    fact:'Five residential blocks sit around a landscaped courtyard just southeast of Safilguda Lake. The complex includes a clubhouse and a tennis court.',
  },
  'big-town':{
    id:'jains-balaji-big-town',name:'Jains Balaji Big Town',category:'Safilguda · Shopping centre',
    center:[758.6,-609.2],pin:[757.4,-608.5],angle:-.88,span:22,lift:3.1,radius:13,importance:2,
    detailSpan:[83,148],labelSpan:100,
    aliases:['Balaji Big Town','Big Town Safilguda','Jains Big Town','Big Town Malkajgiri','Madhura Banquets Malkajgiri'],
    fact:'The shopping centre fronts Malkajgiri Road beside Casa Waterside. Madhura Banquets is on the fifth floor.',
  },
  'lakefront-shops':{
    id:'safilguda-lakefront-shops',name:'',category:'',fact:'',
    center:[759.8,-612.1],radius:23,angle:.84,span:28,lift:0,detailSpan:[59,125],
  },
} satisfies Record<FrontageKey,Omit<CitySite,'key'|'footprintIds'|'footprintHeights'>>;

function lakefront(key:FrontageKey):CitySite {
  const entries=frontage[key] as [string,number][];
  return {...frontageSpec[key],key:`neredmet:${key}`,
    footprintIds:entries.map(([id])=>id),footprintHeights:entries.map(([,height])=>height)};
}

export const neredmetSites:CitySite[]=[
  {key:'neredmet:kasi',id:'kasi-viswanadha-neredmet',name:'Kasi Viswanadha Temple',category:'Old Neredmet · Temple',
    center:[784.02,-747.35],angle:1.72,span:5.2,lift:1.42,radius:4,importance:3,detailSpan:[62,119],labelSpan:86,
    footprintIds:['7ccb93dd-b511-4693-b6c0-9a36ac36ff6f'],aliases:['Kashi Vishwanath Temple Neredmet'],
    fact:'This Shiva shrine stands near the old police station stop, a short walk north of Moodu Gullu.'},
  {key:'neredmet:ganesh',id:'ganesh-temple-deen-dayal-nagar',name:'Ganesh Temple',category:'Deen Dayal Nagar · Temple',
    center:[835.84,-738.04],angle:-1.63,span:5.2,lift:1.42,radius:4,importance:3,detailSpan:[62,119],labelSpan:86,
    footprintIds:['393229ff-7e1d-4645-bd7b-e504859c010c'],aliases:['Ganapati Mandir Neredmet'],
    fact:'The little neighbourhood Ganesh shrine occupies a narrow plot east of Old Neredmet.'},
  {key:'neredmet:mata',id:'santhoshi-mata-temple',name:'Santhoshi Mata Temple',category:'Santoshi Mata Colony · Temple',
    center:[851.58,-709.68],angle:-0.05,span:5.2,lift:1.42,radius:4,importance:3,detailSpan:[62,119],labelSpan:86,
    footprintIds:['1ecf0373-e2d3-4cdb-acbe-54e0c1460cf2'],aliases:['Santoshi Mata Temple'],
    fact:'The nearby Santhosimata Temple bus stops take their name from this shrine.'},
  {key:'neredmet:shirdi',id:'chinna-shirdi-sansthan',name:'Chinna Shirdi Sansthan',category:'Safilguda · Temple',
    center:[793.12,-694.62],angle:1.54,span:5.2,lift:1.42,radius:4,importance:3,detailSpan:[62,119],labelSpan:86,
    footprintIds:['632ce046-c833-45f9-a8e6-2897a13e6289'],aliases:['Chinna Shirdi Sai Baba Temple'],
    fact:'The Sai Baba temple lies between two neighbourhood lanes north of Safilguda Lake.'},
  {key:'neredmet:ram',id:'ramalayam-temple-hilltop',name:'Ramalayam Temple',category:'Hilltop Colony · Temple',
    center:[763.06,-915.77],angle:0.985,span:7.3,lift:1.42,radius:4,importance:3,detailSpan:[62,119],labelSpan:86,
    footprintIds:['075cbf2c-a26d-4a55-8ea8-f1a5b8d5f6da'],aliases:['Sri Rama Temple Ramalayam Park'],
    fact:'Ramalayam Temple stands beside its namesake park in the residential streets north of Neredmet.'},
  {key:'neredmet:vinayaka',id:'sri-vinayaka-temple-safilguda',name:'Sri Vinayaka Temple',category:'Safilguda · Temple',
    center:[804.43,-660.78],angle:-0.28,span:5.2,lift:1.42,radius:4,importance:3,detailSpan:[62,119],labelSpan:86,
    footprintIds:['71d7ce15-1e2b-4623-bd9e-1905ce18946d'],aliases:['Vinayaka Temple Safilguda'],
    fact:'The shrine is tucked behind the road that skirts the north side of Safilguda Lake.'},
  {key:'neredmet:hanuman',id:'hanuman-temple-neredmet',name:'Hanuman Temple',category:'Neredmet · Temple',
    center:[772.89,-854.11],angle:-0.03,span:5.2,lift:1.42,radius:4,importance:3,detailSpan:[62,119],labelSpan:86,
    footprintIds:['51fcbac0-7511-4395-8ff7-3d310a627046'],aliases:['Neredmet Hanuman Mandir'],
    fact:'The Hanuman shrine is near Neredmet railway station, between the railway and the neighbourhood streets.'},
  {key:'neredmet:bala',id:'bala-anjaneya-neredmet',name:'Sri Bala Anjaneya Swamy Temple',category:'Neredmet · Temple',
    center:[759.93,-744.86],angle:-.47,span:5.2,lift:1.42,radius:4,importance:3,detailSpan:[62,119],labelSpan:86,
    footprintIds:['8fbf94de-fb7c-4064-a097-4b827a268b32'],aliases:['Bala Anjaneya Swami Temple'],
    fact:'The shrine to Hanuman occupies a corner plot west of the three temples at Moodu Gullu.'},
  lakefront('waterside'),lakefront('big-town'),
  {key:'neredmet:park',id:'safilguda-mini-tank-bund',name:'Safilguda Lake',category:'Safilguda · Lake and park',
    center:[751.8,-642.8],pin:[753.1,-631.7],angle:.88,lift:.9,span:58,radius:42,detailSpan:[167,261],labelSpan:350,importance:4,
    footprintIds:footprints.park,aliases:['Safilguda Lake Park and Mini Tank Bund','Nadimi Cheruvu','Nadimi Bird Island','Mini Tank Bund','Safilguda Children’s Park'],
    fact:'The Mini Tank Bund promenade follows the east bank of Nadimi Cheruvu. The lake has a wooded bird island and the Katta Maisamma shrine stands beside the walkway.'},
  {key:'neredmet:park',artworkSiteId:'safilguda-mini-tank-bund',id:'safilguda-katta-maisamma',
    name:'Sri Vijaya Durga Katta Maisamma Temple',category:'Safilguda · Temple',
    center:[762.5,-639.8],angle:.91,span:13,radius:3.1,lift:1.04,labelSpan:52,importance:2,footprintIds:[],
    aliases:['Safilguda Katta Maisamma Temple','Katta Misamma','Vijaya Durga Temple'],
    fact:'The shrine stands between the Mini Tank Bund walking path and the road along the eastern shore of Safilguda Lake.'},
  {key:'neredmet:kalibari',id:'hyderabad-kalibari',name:'Hyderabad Kalibari',category:'Vivekanandapuram · Temple',
    center:[699.7,-908.5],pin:[700.5,-908.6],angle:1.05,lift:1.18,span:15,radius:10,detailSpan:[71,148],labelSpan:152,importance:3,
    clearTrees:[696.2,-911.4,702.1,-904.8],footprintIds:footprints.kalibari,aliases:['Kalibari Ammuguda','Kali Bari Sainikpuri','Kalibari Neredmet'],
    fact:'This temple and community centre in Vivekanandapuram hosts Durga Puja, Kali Puja and Bengali cultural programmes. The Thakur Dalan is the covered pavilion used for worship.'},
  {key:'neredmet:dav',id:'dav-public-school-safilguda',name:'DAV Public School, Safilguda',category:'Santoshima Nagar · School',
    center:[840.2,-656.5],pin:[839.3,-656.4],angle:.88,lift:1.3,span:26,radius:14,detailSpan:[93,174],labelSpan:185,importance:3,
    clearTrees:[834.4,-661.9,845.9,-647.4],footprintIds:footprints.dav,aliases:['DAV Safilguda','DAV Public School Neredmet','DAV RK Puram'],
    fact:'The Santoshima Nagar school surrounds a broad sports and assembly ground. The campus inaugurated a solar installation and an AI innovation hub in 2025.'},
  {key:'neredmet:bridge',id:'neredmet-cross-roads-footbridge',name:'Neredmet Cross Roads Footbridge',category:'Neredmet · Pedestrian bridge',
    center:[768.12,-859.15],angle:.63,lift:1.2,span:19,radius:11,detailSpan:[95,175],labelSpan:168,importance:3,
    clearTrees:[766.25,-861.7,769.85,-856.8],footprintIds:footprints.bridge,aliases:['Neredmet X Roads','Neredmet FoB','Neredmet Cross Roads bus stop','Neredmet pedestrian overbridge'],
    fact:'Opened in 2022, this covered pedestrian bridge crosses the busy Neredmet junction near the bus stop.'},
  {key:'neredmet:moodu',id:'moodu-gullu-neredmet',name:'Moodu Gullu',category:'Old Neredmet · Temple compound',
    center:[789.75,-739.55],pin:[789.35,-740.59],angle:-3.05,lift:1.23,span:4.9,radius:7,detailSpan:[67,142],labelSpan:130,importance:3,
    clearTrees:[787.9,-741.5,791.3,-738.3],footprintIds:[...footprints.moodu,'a43879b6-f406-4dab-9809-6d1b21e255d5'],
    aliases:['Sri Nalla Pochamma Temple','Sri Muthyalamma Temple','Sri Mahakali Temple','Moodu Gullu','Muudu Gudulu','Moodu Gudi','Moodu Gullu Old Neredmet','Nalla Pochamma Muthyalamma Mahakali Temple','Three Temples Neredmet'],
    fact:'Moodu Gullu means three temples. The Dinakar Nagar compound groups shrines to Nalla Pochamma, Muthyalamma and Mahakali behind a painted entrance.'},
  {key:'neredmet:lake',id:'ramakrishnapuram-lake',name:'Ramakrishnapuram Lake',category:'R.K. Puram · Lake',
    center:[734,-785],pin:[729.3,-780.1],angle:.64,lift:.64,span:62,radius:51,detailSpan:[160,267],labelSpan:340,importance:4,
    footprintIds:footprints.lake,aliases:['R K Puram Lake','RK Puram Cheruvu','Mukidi Cheruvu','Mukidigan Cheruvu','Ramakrishnapuram Cheruvu'],
    fact:'Mukidi Cheruvu is the upstream lake in the local chain of water bodies. Its irregular bank follows the streets below Neredmet station.'},
  {key:'neredmet:banda',id:'banda-cheruvu-malkajgiri',name:'Banda Cheruvu',category:'Malkajgiri · Lake',
    center:[863.6,-631.7],pin:[857,-623.6],angle:.80,lift:.58,span:72,radius:54,detailSpan:[170,284],labelSpan:310,importance:3,
    footprintIds:footprints.banda,aliases:['Neredmet Banda Cheruvu','Miryalaguda Cheruvu','Banda Cheruvu Malkajgiri'],
    fact:'Banda Cheruvu is the downstream basin east of Safilguda, between Santoshima Nagar and Moula Ali’s residential lanes.'},
];
const sections:{key:NeredmetStreet;center:CitySite['center'];radius:number}[]=[
  {key:'west',center:[747,-635],radius:55},
  {key:'village',center:[805,-730],radius:81},
  {key:'north',center:[743,-855],radius:78},
];
const lakePilot:CitySite[]=([
  ['safilguda-canopy',[758,-638],52,[523,850]],
  ['safilguda-banks',[759,-651],37,[95,247]],
  ['safilguda-walk',[765,-645],24,[48,79]],
  ['safilguda-retail',[758.5,-609.3],8,[32,65]],
] satisfies [LakePilotKey,CitySite['center'],number,NonNullable<CitySite['detailSpan']>][])
  .map(([key,center,radius,detailSpan])=>({
    key:`neredmet:${key}`,id:key,center,radius,detailSpan,name:'',category:'',fact:'',angle:.84,span:70,lift:0,footprintIds:[],
  }));

export const neredmetStreets:CitySite[]=[...lakePilot,lakefront('lakefront-shops'),...sections.map(({key,center,radius}):CitySite=>({
  key:`neredmet:${key}`,id:`neredmet-streets-${key}`,name:'',category:'',fact:'',center,radius,angle:.84,span:110,lift:0,
  detailSpan:[91,185],footprintIds:footprints[key],
}))];

