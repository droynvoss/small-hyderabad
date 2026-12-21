import type { CitySite } from './city-site-places';

export type EastLaneKey = `east-lane:${'warasiguda'|'durga'|'sai'|'anjaneya'|'fish'}`;

// OSM 6681768048, 6758497454, 5608454513 and 8111012655. Separate the
// shrines on different streets so each visit opens onto the right frontage.
export const eastLanes:CitySite[]=[
  {
    key:'east-lane:warasiguda',id:'warasiguda-chowrastha',name:'Warasiguda Chowrastha',
    category:'Warasiguda · Junction',center:[549.18,-164.96],span:13,angle:-.268,polar:.737,lift:2.12,
    radius:5,importance:5,detailSpan:[45,86],labelSpan:94,clearTrees:[545,-168,551.9,-162.32],
    aliases:['Warisguda Chowrastha','Warsiguda X Roads','Warasiguda Chourasta','Warasiguda Chowrasta','MGM Bakery','Netaji Subash Chandra Bose Statue','Warisguda Eat Street'],
    fact:'A statue of Netaji Subhas Chandra Bose stands by this crossroads on Warasiguda Road. Kanaka Durga Temple is about 180 metres southeast, on the lanes of Boudha Nagar.',
    footprintIds:[
      'def4c0a4-c0d0-45d4-81cc-4e0e4f4a6345','88125e4e-6991-4505-af1f-c437fcaaf0ac',
      '4eba8d82-bca9-4634-bc39-2e056bfecf49','497edcc7-379d-4e63-bca3-55cbe6bef8a3',
      '37d1b2de-edd2-4d8a-8603-fcab9200167c','cdd5860f-ffdc-4fc7-94b3-75cc1f44023a',
    ],
  },
  {
    key:'east-lane:durga',id:'warasiguda-kanaka-durga-temple',name:'Sri Kanaka Durga Devi Temple',
    category:'Warasiguda · Temple',center:[558.76,-147.99],span:13,angle:-.194,polar:.798,lift:1.05,
    radius:2.8,importance:4,detailSpan:[32,64],labelSpan:70,clearTrees:[557.36,-149.1,560,-146.65],
    aliases:['Kanaka Durga Temple Warasiguda','Boudha Nagar Durga Temple','Warisguda Kanaka Durga'],
    fact:'The temple occupies a leafy corner of Boudha Nagar near Road No. 5, southeast of Warasiguda Chowrastha.',
    footprintIds:['c3718bc5-11ca-4b1c-8996-328826fe8c1d'],
  },
  {
    key:'east-lane:sai',id:'parsigutta-temples',name:'Shirdi Sai Baba Temple',
    category:'Parsigutta · New MCH Colony',center:[484.57,-90.64],span:13,angle:-.83,polar:.759,lift:.95,
    radius:2.5,importance:4,detailSpan:[30,63],labelSpan:68,clearTrees:[483.48,-91.92,485.44,-89.86],
    aliases:['Sri Shiridi Sai Temple','Parsigutta Sai Baba Temple','Shirdi Sai Baba and Anjaneya Temples','New MCH Colony Community Hall','Parsigutta temples'],
    fact:'Shirdi Sai Baba Temple stands on a lane west of the municipal park. The neighbourhood’s Sri Anjaneya Temple lies northeast, across New MCH Colony.',
    footprintIds:['4e383fbd-5f39-45cc-9a85-6bd92c137a52','cc9092f7-693f-4085-b211-c701f918b4d8'],
  },
  {
    key:'east-lane:anjaneya',id:'parsigutta-anjaneya-temple',name:'Sri Anjaneya Temple',
    category:'Parsigutta · New MCH Colony',center:[499.5,-99.03],span:13,angle:-2.12,polar:.81,lift:.85,
    radius:2.4,importance:4,detailSpan:[30,63],labelSpan:68,clearTrees:[498.5,-100.18,500.44,-97.84],
    aliases:['Hanuman Temple Parsigutta','Sri Anjaneya Swamy Temple MCH Colony','Parsigutta Hanuman Mandir'],
    fact:'This neighbourhood shrine to Hanuman is near the New MCH Colony community hall. Shirdi Sai Baba Temple is a short walk to the southwest.',
    // The open strip between the two lanes has no surveyed building.
    footprintIds:[],
  },
  {
    key:'east-lane:fish',id:'ramnagar-fish-market',name:'Ramnagar Fish Market',
    category:'Musheerabad · Wholesale market',center:[418.34,-115.53],span:13,angle:-.42,polar:.78,lift:1.64,
    radius:4.8,importance:5,detailSpan:[42,81],labelSpan:96,clearTrees:[416.61,-117.13,420.78,-113.8],
    aliases:['Musheerabad Fish Market','Ram Nagar Fish Market','Fish Market Road','Zamistanpur Fish Market','Dayara Fish Market'],
    fact:'Wholesale buyers and households shop side by side in Musheerabad. Fish stalls fill a triangular space where three lanes meet, with more traders in the surrounding shops.',
    footprintIds:['eb0bbca3-669a-47a7-819a-b29e51f7ebac','7bf39871-cd49-4d79-b2d8-32646c76d9e0',
      'f2dccd98-d1eb-4ede-aa82-c1f8277c2eed','a266ddb9-4664-4042-9c7e-dacb8a9bce5c','92b80508-4257-4fd9-91d4-4d04112675ae'],
  },
];
