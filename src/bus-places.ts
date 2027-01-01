import type { CitySite } from './city-site-places';
import type { Building } from './region';
import type { Ring } from './site-model-kit';
import type { MapPoint } from './transit-data';

// Obsolete sheds in the platform loops and marked departure lanes.
export const retiredTerminalFootprints=[
  // MGBS
  '9d34940f-a0c3-4c12-8628-b721743975c7','e1574868-2083-47a1-821d-2960d3c5b146','89a4ee03-15e5-4172-b850-2a434c32d0a4',
  'ad7b1c34-6e20-4fa9-8f2c-6f5f5a281579','4916d7af-c8cf-433c-bf7d-20b0f4df1eb7','e639cedb-2253-4633-b01d-7c47d7512c8a',
  '051c2b8e-c037-4568-a581-29a0bcb7e248','7258f41c-9974-4a65-9f1d-a5e18b4ff030','20202f92-5367-425a-b4cb-95733e7c208d',
  '7f2d5d92-76f2-4a4e-974c-78df4ef61e1f','a15513f6-5a46-462e-972b-93014231b4a2','4f061401-0387-4d95-8965-de225560c4d9',
  '23bd0cc8-b4aa-468b-a10f-72b22e4ac4c8','8edf8708-048d-4789-9e79-fd53acf0d2c0','e0d9b1a9-0456-4c05-9f1c-9022c745e0cf',
  '9deb9660-8abc-4cf5-a566-190b4f169dd0','1ecd9ad7-62a9-4a34-8442-fe35e8830baf','289c6ebc-d425-4657-85a2-4e9ccdf1f8a7',
  'fcbf3753-ac1b-455c-97bd-21efa9303210',
  // Jubilee Bus Station
  '6f97ff7d-4111-443f-b6a6-f0c03c331f0d','3b0d41eb-dca7-44b9-b5c4-237e54d00182','450bfd3c-844e-4b03-b759-963c8ae2e51e',
  '61c47986-a689-431c-acf3-041aaca2b84a','d3a530f4-4b45-4f86-ab5f-faff166b1c1c','2a3397ce-ca9b-40f2-8647-d1debcb8503c',
  '7d97c3e5-2164-4fc6-8b8e-d4043c23fb50','5fb1e24e-cd5a-4139-a1c5-0b99a96f8aca','534c46d8-e032-46d9-99c1-0258605669c1',
  'c5f9fa3e-fa50-445b-a393-27045cb4049f','12b638ed-7049-4e45-9427-4c64c1a68a4c',
];

export type BusSiteKey='bus:mgbs'|'bus:jbs'|'bus:dilsukhnagar'|'bus:rathifile'|
  'bus:gurdwara'|'bus:ganesh'|'bus:konark'|'bus:aditya'|'bus:reservation-complex'|'bus:aditya-enclave';

export const busOutlines={
  mgbs:[[203.73,304.59],[199.36,301.22],[194.76,306.82],[200.83,311.97],[202.36,310.02],
    [204.94,311.99],[205.4,311.38],[207.14,312.51],[210.52,308.16],[211.04,308.59],
    [211.68,307.66],[212.2,307.93],[222.2,296.14],[221.89,294.52],[213.13,287.46],
    // Leave the descending metro gallery open through the northwest eave.
    [212.04,287.57],[211.43,287.15],[211.25,288.08],[209.78,289.61],[207.95,291.03],[206.94,290.32],[205.09,288.91],[202.14,292.47],
    [203.92,293.91],[201.78,296.48],[203.55,298.06],[208.41,292.08],[208.06,293.94],
    [210.21,294.57],[209.49,296.22],[208.57,296.73],[206.74,299.92]],
  jbs:[[346.63,-478.93],[357.87,-479.17],[358.65,-473.80],[346.99,-472.76]],
  dilsukhnagar:[[640.03,400.89],[636.14,400.77],[636.09,402],[635.73,402.01],[635.72,402.63],
    [639.79,402.73],[639.79,402.15],[640.01,402.11]],
  rathifile:[[418.5,-330.13],[427.22,-332.43],[427.67,-331.48],[418.92,-329.17]],
  reservation:[[425.49,-328.56],[417.56,-326.93],[417.96,-324.99],[425.89,-326.62]],
  adityaEnclave:[[-217.18,-352.84],[-218.97,-351.60],[-213.61,-343.77],[-211.63,-345.25]],
  nilgiri:[[-207.51,-354.06],[-215.26,-353.08],[-214.86,-349.92],[-207.11,-350.90]],
  gurdwara:[[156.26,287.4],[153.02,285.25],[152.48,286.14],[153.16,287.04],[155.47,288.59]],
  ganesh:[[411.34,-328.57],[412.18,-328.70],[412.28,-326.98],[411.96,-326.38],[411.33,-326.51]],
  konark:[[628.87,411.75],[628.12,411.74],[628.05,414.32],[628.98,414.41],[628.95,414.33],
    [630.32,414.53],[630.3,414.57],[632.28,414.777],[632.31,414.75],[632.68,414.75],[632.77,411.78],
    [632.4,411.79],[632.38,411.64],[628.87,411.59]],
  aditya:[[-194.08,-354.81],[-198.6,-355.59],[-200.46,-346.86],[-195.74,-346.11]],
} satisfies Record<string,Ring>;

const surveyJbs='survey-jubilee-bus-station-roof', surveyRathifile='survey-rathifile-bus-platform';
export const busSites:CitySite[]=[
  {
    key:'bus:mgbs',id:'mahatma-gandhi-bus-station',name:'Mahatma Gandhi Bus Station',category:'Imlibun · Intercity buses',
    center:[208,300],span:61,angle:-.81,polar:.93,lift:1.0,radius:32,
    importance:5,detailSpan:[113,230],labelSpan:650,clearTrees:[195,286,223,313],
    fact:'MGBS occupies Imlibun on the Musi. It handles long-distance routes from Hyderabad and connects to the Red and Green metro lines at MGBS.',
    aliases:['MGBS','Imlibun Bus Station','Imlibun','Central Bus Station'],
    footprintIds:['0f43bc4d-51b4-4c64-b9fc-2bc2318f9abb'],footprintHeights:[.92],
  },{
    key:'bus:jbs',id:'jubilee-bus-station',name:'Jubilee Bus Station',category:'Picket · Intercity buses',
    center:[343.3,-475.8],pin:[350.7,-476.7],span:42,angle:.54,polar:.88,lift:1.1,radius:25,
    importance:4,detailSpan:[87,185],labelSpan:460,clearTrees:[345.1,-480,359.2,-472.3],
    fact:'The Picket terminal serves northern Telangana routes. The Green Line’s JBS Parade Ground metro station is south of the bus terminal.',
    aliases:['JBS Bus Terminal','JBS','Picket Bus Station','Jubilee Bus Stand'],
    footprintIds:[surveyJbs,'f58ce25c-1bb8-4066-9090-750fa2e362f4'],footprintHeights:[.62,.36],
  },{
    key:'bus:dilsukhnagar',id:'dilsukhnagar-bus-station',name:'Dilsukhnagar Bus Station',category:'Dilsukhnagar · Bus station',
    center:[639.25,397.8],pin:[638.18,402.2],span:25,angle:-.61,lift:.55,radius:12,
    importance:3,detailSpan:[48,114],labelSpan:210,
    fact:'The bus station and its depot sit north of the Hyderabad–Vijayawada highway. Dilsukhnagar Metro is a short walk to the east.',
    aliases:['Dilsukh Nagar Bus Stand','Dilsukhnagar Depot','DSNR Bus Station'],
    footprintIds:['f57dfd77-8acf-4b70-97bd-68b58ecaad9a','eba43737-9cd5-48fd-aebd-2b116b70150d'],footprintHeights:[.43,.36],
  },{
    key:'bus:rathifile',id:'rathifile-bus-station',name:'Rathifile Bus Station',category:'Secunderabad · City buses',
    center:[422.85,-330.9],span:17,angle:.59,lift:.48,radius:7,
    importance:3,detailSpan:[43,98],labelSpan:145,
    fact:'Rathifile is a city bus interchange outside Secunderabad Junction, between the Ganesh Temple and the approach to St John’s Road.',
    aliases:['Rathi File','Rathifile Bus Stand','Secunderabad Bus Station','Rethifile'],
    footprintIds:[surveyRathifile],footprintHeights:[.36],
  },{
    key:'bus:reservation-complex',id:'railway-reservation-complex',name:'Railway Reservation Complex',
    category:'Secunderabad · Rail ticketing',center:[421.7,-326.8],span:17,angle:.22,lift:1.40,radius:6,
    importance:2,detailSpan:[53,115],labelSpan:122,
    fact:'South Central Railway’s reservation offices and ticket counters are housed beside the Rathifile bus platforms.',
    footprintIds:['641ac1a3-b8c7-4148-b1ad-f9e9e265cf02'],footprintHeights:[1.41],
  },{
    key:'bus:aditya-enclave',id:'aditya-enclave-ameerpet',name:'Aditya Enclave',
    category:'Ameerpet · Commercial complex',center:[-213,-350.2],span:22,angle:.66,lift:2.12,radius:9,
    importance:2,detailSpan:[58,126],labelSpan:136,
    fact:'The commercial complex near Maitrivanam includes the Nilgiri Block, with shops and offices off the Ameerpet metro service road.',
    aliases:['Adithya Enclave','Nilgiri Block','Neelagiri Block'],
    footprintIds:['a2176f1e-601e-4adf-87b5-44feaead510d','5fe7d6fa-9582-42ab-b517-bb0ba81eb7ab'],
    footprintHeights:[2.05,2.20],
  },{
    key:'bus:gurdwara',id:'central-gurdwara-gowliguda',name:'Central Gurdwara Saheb',category:'Gowliguda · Gurdwara',
    center:[154.42,286.77],span:13,angle:-2.55,lift:1.45,radius:5,importance:3,detailSpan:[36,88],labelSpan:120,
    fact:'The Sikh place of worship is in Gowliguda Chaman, west of MGBS on the north side of the Musi.',
    aliases:['Central Gurudwara Gowliguda','Gurudwara Saheb Gowliguda Chaman'],
    footprintIds:['dd5be2c8-3267-4989-af31-904ceaa5fc02'],footprintHeights:[1.10],
  },{
    key:'bus:ganesh',id:'sri-ganesh-temple-secunderabad',name:'Sri Ganesh Temple',category:'Secunderabad Junction · Temple',
    center:[411.78,-327.79],pin:[411.75,-328.81],span:13,angle:2.86,lift:1.45,radius:5,importance:3,detailSpan:[32,81],labelSpan:122,
    fact:'The Ganesh temple stands beside the station approach, immediately west of Rathifile Bus Station.',
    aliases:['Ganesh Temple Rathifile','Sri Ganesh Mandir Secunderabad'],
    footprintIds:['429f607c-472c-4508-9f68-1a0add780773','4f72e91e-2a9a-48cf-86b0-b8af0efbe439'],
    footprintHeights:[.52,1.30],
  },{
    key:'bus:konark',id:'konark-cinema-dilsukhnagar',name:'Konark Cinema',category:'Dilsukhnagar · Cinema',
    center:[631.24,413.16],span:8.9,angle:1.42,lift:2.12,radius:5,importance:2,detailSpan:[36,80],labelSpan:98,
    fact:'Konark 70mm is a single-screen cinema in Sai Ram Nagar, south of the highway and within walking distance of the metro.',
    aliases:['Konark Theatre','Konark 70mm','Asian Mukta A2 Konark'],
    footprintIds:['b26fe59c-3133-44d8-a883-5963b90b83c2'],footprintHeights:[1.34],
  },{
    key:'bus:aditya',id:'aditya-trade-centre',name:'Aditya Trade Centre',category:'Ameerpet · Offices and hotel',
    center:[-197.24,-350.85],span:22,angle:-1.41,lift:2.9,radius:8,importance:4,detailSpan:[56,134],labelSpan:187,
    fact:'The Ameerpet commercial complex on Satyam Theatre Road includes Aditya Park, Sarovar’s hotel.',
    aliases:['Aditya Trade Center','Aditya Park Sarovar','Aditya Park Ameerpet'],
    footprintIds:['4e9d330a-8f4d-47ce-a5dc-227f231cefe8'],footprintHeights:[4.65],
  },
];

export const busMassing:{tilePoint:MapPoint;building:Building}[]=[
  {tilePoint:[352.6,-476.2],building:{id:surveyJbs,p:busOutlines.jbs,h:.62,levels:1,k:'transportation',
    n:'Jubilee Bus Station',facadeColor:'#b6aea0',roofColor:'#abb0ad'}},
  {tilePoint:[422.85,-330.9],building:{id:surveyRathifile,p:busOutlines.rathifile,h:.36,levels:1,k:'transportation',
    n:'Rathifile Bus Station',facadeColor:'#9e9b88',roofColor:'#9ea9ae'}},
];
