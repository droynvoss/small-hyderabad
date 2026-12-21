import type { CitySite } from './city-site-places';

export type MarketLaneKey = `market-lane:${'ramana'|'mahankali'|'shapur'|'erragadda'}`;

export const marketLanes:CitySite[]=[
  {
    key:'market-lane:ramana',id:'sree-ramana-theatre-complex',name:'Sree Ramana Theatre Complex',
    category:'Amberpet · Cinema',center:[537.51,140.18],span:12,angle:.39,polar:1.04,lift:1.54,
    radius:6,importance:5,detailSpan:[60,105],labelSpan:127,clearTrees:[532.58,136.94,542.31,143.59],
    fact:'The two halls of Sree Ramana stand side by side at Amberpet T Junction. A row of curved window hoods and a relief of dancers decorate the 70 mm hall.',
    aliases:['Sri Ramana Theatre','Sree Ramana 70mm','Sree Ramana 35mm','Sree Ramana Cinema Amberpet'],
    footprintIds:['76a5b1cc-0117-4ef8-b4a5-430f6e52f477'],
  },
  {
    key:'market-lane:mahankali',id:'amberpet-mahankali-temple',name:'Amberpet Mahankali Temple',
    category:'Amberpet · Temple',center:[578.31,141.85],span:7.8,angle:.28,polar:1.01,lift:1.31,
    radius:3.4,importance:5,detailSpan:[38,69],labelSpan:83,clearTrees:[577.42,140.68,579.16,144.48],
    fact:'During Bonalu, devotees bring offerings to Mahankali at this shrine beside the Amberpet flyover. The approach from Gandhi Statue passes the municipal ground.',
    aliases:['Sri Mahankali Temple Amberpet','Amberpet Bonalu','Amberpet Mahakali Temple'],
    footprintIds:[
      '0e52b508-04ef-49c4-bbec-e130688527a2','d9440c06-ead0-41d0-ba06-442428683016',
      '1512cad3-b007-4efd-8ede-ebd39abf4da7','f7e65fda-54cf-4192-9505-2b12529d9da2',
      '287b81f8-5bb5-4337-8d5b-06227151aa87','dc4bdc31-eb3f-4724-b2a7-902d963c2889',
    ],
  },
  {
    key:'market-lane:shapur',id:'shapur-nagar-market',name:'Shapur Nagar Market',
    category:'Jeedimetla · Vegetable market',center:[-195.98,-1220.86],span:10,angle:1.03,polar:.84,lift:1.45,
    radius:5,importance:5,detailSpan:[52,94],labelSpan:113,clearTrees:[-198.41,-1224.19,-194.16,-1217.42],
    fact:'Vegetable sellers in Shapur Nagar trade along a narrow lane just west of the main road through Jeedimetla.',
    aliases:['Shapur Vegetable Market','Shahpur Nagar Market','Shapurnagar Market','Jeedimetla Vegetable Market'],
    footprintIds:[
      '1d8063c0-098a-4f05-8ba0-c3cd9dd4ec10','8bb1dfe2-72de-4b73-b76e-ac9bb10ace0f',
      '2c001563-2481-4875-b0a6-8f54bc7f4e9a','e4a8096b-9cb3-4508-b0b7-ed166bb2a229',
      'e09d4a91-8356-494d-b7b9-ff0daa81ea8f','09cb0e5d-936c-419b-ae14-7ffb0db4c865',
      '6819cfd6-4790-40f7-b047-cc13eba24665','ef159e98-7bc2-4f8b-a956-e844d4c66f93',
      '46c408fa-bc5d-4e4e-9784-9cb5ba96905e','60442edf-a9b4-4dc2-87e5-34585234b81a',
      'a3e576ed-b5dd-4faa-959e-d5521fb12d36',
    ],
  },
  {
    key:'market-lane:erragadda',id:'erragadda-sunday-market',name:'Erragadda Sunday Market',
    category:'Erragadda · Flea market',center:[-295.46,-580.44],span:11,angle:2.91,polar:.55,lift:1.55,
    radius:10.4,importance:6,detailSpan:[62,110],labelSpan:130,clearTrees:[-304.39,-585.69,-290.43,-578.47],
    fact:'On Sundays, vendors spread clothes, tools, kitchenware and second-hand electronics along Sanath Nagar Main Road. Extra stalls appear here every Sunday on Hyderabad time.',
    aliases:['Erragadda Flea Market','Erragadda Sunday Bazaar','Sanath Nagar Sunday Market','Yerragadda Sunday Market'],
    footprintIds:[
      '046d453c-63d1-4392-a996-00ab0e0f8630',
      'fb5cbcba-25b5-4906-bb86-d366ff5f21df','d0f5e7b7-d623-4b63-8739-1d2ff2bcb59d',
      '6ed4947e-9a90-40cd-9200-5c522c86dc93','7f6e5e0b-d537-4c8a-8659-0a1295c8a1bf',
      'ddaff093-bf1b-46c1-941d-02b581a88c10','eb61cae9-7f75-4a3c-a7f7-98876c8f0918',
      'fd16f498-224f-4410-b132-a4e5b88f8055','94448fbb-4987-4674-9425-500242ff10ba',
      'c7e52fb6-9527-4bde-a73f-b358690fd36a','2f2667e7-31ba-4cb4-8147-f74881fc690e',
      'd7891b91-d0e1-49ba-8618-a2d8eedac8d7','d7674095-e5f1-4067-85e8-43c5fd3cc5ab',
    ],
  },
];
