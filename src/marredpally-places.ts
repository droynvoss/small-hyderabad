import type {CitySite} from './city-site-places';
export const aocCircle:[number,number]=[531.54,-601.44];
const statue:[number,number]=[535.56,-603.28];
export const aocElephant={
  center:statue,plinth:.158,
  // The painted elephant faces local +Z.
  bearing:Math.atan2(aocCircle[0]-statue[0],aocCircle[1]-statue[1]),
};

export type MarredpallyKey = `marredpally:${'cricket'|'circle'|'trinity'|'srila'|'thapar'|'football'|'elephant'|'sangeet-fuel'|'pearl-fuel'}`;

type LocalSite=CitySite&{key:MarredpallyKey};
export const marredpallySites:LocalSite[]=[
  {key:'marredpally:cricket',id:'st-johns-cricket-academy',name:'St. John Cricket Academy',category:'East Marredpally · Cricket',
    center:[464.15,-401.75],pin:[465.41,-404.57],span:25,angle:.50,polar:.84,lift:.45,radius:15,
    detailSpan:[56,138],labelSpan:148,clearTrees:[460.55,-405.55,468.45,-397.19],
    fact:'The academy trains players on the St Johns School ground. Green net lanes line the south side of the grass field.',
    aliases:['St Johns Cricket Academy','St Johns School Playground','St John’s Cricket Academy'],
    footprintIds:['65caf2af-cdbd-4502-bf88-b6e62617beab']},
  {key:'marredpally:circle',id:'eshwaribai-circle',name:'',category:'West Marredpally · Memorial',
    center:[432.58,-419.27],span:15,angle:.35,lift:.25,radius:3,detailSpan:[47,116],fact:'',footprintIds:[]},
  {key:'marredpally:trinity',id:'trinity-mall-marredpally',name:'Trinity Mall',category:'Marredpally · Shopping',
    center:[433.22,-426.32],pin:[433.48,-425.68],span:35,angle:.76,polar:1.05,lift:3.62,radius:19,
    detailSpan:[125,246],labelSpan:215,clearTrees:[427.65,-429.91,438.95,-421.75],
    fact:'Two fourteen-storey residential towers rise above a shared retail podium opposite St. John’s Church. Zudio and Style Union face East Marredpally Road.',
    aliases:['Trinity Mall Secunderabad','Namishree Trinity','Trishla Trinity','Trinity Marredpally','Style Union Trinity Mall','Zudio Trinity'],
    footprintIds:['7abd1c97-ca4a-4a5b-b26a-b0766093e84d','36ea49c4-5eb6-4445-9684-09c5cdf08639',
      '8fc06537-e516-4049-88c2-ca7c76c18e73','5d50c855-660d-40d0-bd11-e4436eb69e51','c4fdee9d-90ad-49d2-bf24-3be13bf43bae']},
  {key:'marredpally:srila',id:'srila-heights',name:'Srila Heights',category:'East Marredpally · Residences and shops',
    center:[452.0,-424.72],pin:[447.01,-424.64],span:23,angle:-.98,polar:1.04,lift:2.19,radius:15,
    detailSpan:[84,175],labelSpan:166,
    fact:'Ratnadeep Select and GNX Fitness face Trinity Mall from the narrow west end of the smaller block. The larger residential building has four roof gardens around a recessed terrace.',
    aliases:['Srila Heights Block A','Srila Heights Block B','Srila Heights East Marredpally','Saboo Towers'],
    footprintIds:['6c4f057d-420c-4a76-97b4-05774ba2ba9a','0ccd2e51-9c94-45ca-ac01-602389ccbb7f','9b299723-b45a-4d67-9630-b0f51b85d241']},
  {key:'marredpally:thapar',id:'thapar-stadium-aoc',name:'Thapar Stadium AOC',category:'Secunderabad · Sports ground',
    center:[504.62,-573.29],pin:[504.6,-583.1],span:30,angle:.66,polar:.81,lift:.57,radius:24,
    detailSpan:[64,165],labelSpan:170,clearTrees:[497.5,-582.9,512,-565.4],
    fact:'Thapar Stadium is one of the two stadiums at the AOC Centre. Its low perimeter and tree-lined oval surround an open playing ground.',
    aliases:['Thapar Stadium','AOC Centre Cricket Ground'],
    footprintIds:['784a9eae-8ac5-4116-a860-6b7653379e9b','7170d409-e967-49d1-9b4d-283ac4dad152']},
  {key:'marredpally:football',id:'aoc-football-ground',name:'',category:'Secunderabad · Football',
    center:[534.8,-591.6],span:27,angle:.54,lift:0,radius:28,detailSpan:[58,140],
    clearTrees:[529,-598.26,540.65,-584.88],fact:'',footprintIds:[]},
  {key:'marredpally:elephant',id:'aoc-elephant-statue',name:'',category:'Secunderabad · Roadside sculpture',
    center:aocElephant.center,span:13,angle:.95,lift:.36,radius:6,detailSpan:[41,105],fact:'',footprintIds:[]},
  {key:'marredpally:sangeet-fuel',id:'bharat-petroleum-sangeet',name:'',category:'Secunderabad · Fuel station',
    center:[426.5,-401.38],span:15,angle:.65,lift:.35,radius:8,detailSpan:[51,123],fact:'',
    clearTrees:[424.18,-403.96,429.09,-399.18],
    footprintIds:['bc50fd57-8331-4e4b-86d8-25c005a50ae2','ddbf1a0c-40e6-461c-b01e-5d126a70fd29','babffe18-4ef4-4d35-986e-9bd275ba2d55']},
  {key:'marredpally:pearl-fuel',id:'bharat-petroleum-ncl-pearl',name:'',category:'East Marredpally · Fuel station',
    center:[466.11,-387.65],span:15,angle:.35,lift:.35,radius:8,detailSpan:[51,123],fact:'',
    clearTrees:[463.34,-390.61,468.51,-385.45],
    footprintIds:['4d18027c-989d-4091-89b7-c51e60bebaaa','d577fa9f-abfe-43d2-b8f6-41c956b76bb8']},
];

