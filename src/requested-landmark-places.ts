import type { CitySite } from './city-site-places';
import precinctIndex from './financial-precinct-index.json';
import index from './requested-landmark-footprint-index.json';
import { rgiaLandmarkLabelSpan } from './rgia-layout';

type Landmark=keyof typeof index;
export type RequestedLandmarkKey=`requested-landmark:${Landmark}`;
export const requestedFootprintIndex=index as unknown as Record<Landmark,[id:string,height:number][]>;
export const supersededMaxQFootprints=[
  '69239bdd-60e9-4bfb-8637-93e18ff1095f',
  '3ba8c184-25e4-4824-8918-6cef075572a7',
  'b8ef3830-bbe0-4692-8c45-f01a00823bb9',
  'a5739648-3ee9-432b-9096-60c37225e947',
];

// Small source fragments inside the now surveyed campus models.
export const supersededAerocityFootprints=[
  '9b33a572-8eb2-4082-a067-353828e3477e','818f3ff2-fd1e-48ab-9f6f-759e96085d0a',
  '1f1dedf9-d42e-448c-b136-f46383514a65','795b84e0-b034-43bc-9dab-877ebfb222b5',
  '80a04c0c-6e3c-46b6-aab6-6003779c22cf','459df2f3-81c5-4393-8aaa-8cbaf4fae088',
  '73d3799e-8085-4b23-84ec-ae62c710eabd','ff36f7b4-bf8a-4f57-81a4-d9942c536e49',
  '8abf982c-0a16-49ab-a9f5-6a75330ea6b7','999bc0e8-a068-4790-a5a6-8b8b01a9ffa6',
  '0ab3a2db-4f4e-460d-b503-e52c915027b0','e15206b5-cc5e-4cc0-bf48-66ae80d21430',
  '0f392b13-77c2-407b-9810-d33d505c1382','75707986-cba4-4668-af50-726445e59f62',
  '97e093f5-20df-4288-a0d9-5b9e9bd630e5','84c61ca1-37e9-48bd-9e4d-c73d2cd6af2e',
  'd5680a27-217e-41e6-98e1-4c3ce3323785','6c07800f-e63a-4cd3-b529-92d30e851b0b',
  '7f135661-7ede-4912-81c7-71e26194480f','57499943-07d4-4439-bee0-eaf1cc492d81',
  '100d0021-e1bc-4a2b-848e-bd5b9bffae1b','8de38490-4e93-4aba-8ae9-5c9dc0dc35f8',
  '69b15fa9-850c-49fa-8904-ff4092362058','cc47f468-7abf-4046-b0dd-14c965ba9ae4',
  '17a3ff12-09ee-4b8e-9fe1-19a29b8db2e1','d99c78b2-4bbf-47a8-abb3-ae3ff7e3ad9c',
  '9dc53578-321e-46d8-bf6d-6434314c8fae','fb7e32e6-d7b0-4a71-aa02-4ad7a6763928',
];

const airportLandmarkZoom={labelSpan:rgiaLandmarkLabelSpan,labelRequiresModel:true};

const landmarks={
  jalavihar:{
    id:'jalavihar',name:'Jalavihar Water Park',category:'Necklace Road · Water park',center:[1.4,-304.9],pin:[5.1,-307.1],
    span:39,angle:-.56,lift:1.8,radius:25,importance:4,clearTrees:[-11.7,-320,12.35,-281.3],aliases:['Jal Vihar','Jala Vihar','Jalavihar Sanjeevaiah Park'],
    fact:'One set of waves on Hussain Sagar’s western shore comes from a machine. Jalavihar has its own wave pool.',
  },
  tennis:{
    id:'telangana-state-tennis-association',name:'Telangana State Tennis Association',category:'Fateh Maidan · Tennis',
    center:[73.37,57.14],pin:[73.04,61.51],span:24,angle:-.54,lift:1.72,radius:12,labelSpan:103,
    aliases:['TSTA','SATS Tennis Complex','SAAP Tennis Complex','LB Stadium Tennis Courts'],
    fact:'The tennis complex at Fateh Maidan has a sunken centre court surrounded by spectator stands, with practice courts to the north.',
  },
  clock:{
    id:'fateh-maidan-clock-tower',name:'Fateh Maidan Clock Tower',category:'Basheerbagh · Heritage',
    center:[64.265,55.035],span:13,angle:-.78,lift:2.38,radius:3,labelSpan:83,clearTrees:[63.1,54.4,65.35,56.63],
    aliases:['LB Stadium Clock Tower','Fateh Maidan Ghanta Ghar'],
    fact:'Nawab Zafar Jang commissioned the clock tower in 1903. A steep roof crowns the open arched gallery above its clock faces.',
  },
  stadium:{
    id:'lal-bahadur-shastri-stadium',name:'Lal Bahadur Shastri Stadium',category:'Basheerbagh · Stadium',center:[84.0,60.6],
    span:43,angle:-.65,lift:2.5,radius:21,importance:4,clearTrees:[66.8,45.5,99.6,73.5],aliases:['LBS Stadium','LB Stadium','Fateh Maidan'],
    fact:'Before international cricket moved to Uppal, Hyderabad crowds came to Fateh Maidan for the big matches.',
  },
  kmit:{
    id:'kmit-narayanaguda',name:'Keshav Memorial Institute of Technology',category:'Narayanaguda · Engineering college',
    center:[272,82.8],pin:[279.48,86.7],labelText:'KMIT',span:33,angle:.39,lift:2.04,radius:18,clearTrees:[260.5,69.3,284.9,94.10],aliases:['KMIT','Keshav Memorial Educational Society'],
    fact:'The engineering college opened in 2007. Sardar Patel Auditorium has a columned entry and a statue in its forecourt.',
  },
  academy:{
    id:'aga-khan-academy-hyderabad',name:'Aga Khan Academy Hyderabad',category:'Maheshwaram · School',
    center:[173.8,1746.5],pin:[171.15,1741.63],span:91,angle:.68,lift:1.2,radius:46,importance:4,
    aliases:['The Aga Khan Academy Hyderabad','Aga Khan School','AKA Hyderabad'],
    fact:'The residential International Baccalaureate school opened in 2011. HCP designed its red-brick teaching and residential wings around a series of courtyards.',
  },
  skyroot:{
    id:'skyroot-infinity-campus',name:'Skyroot Aerospace Infinity Campus',category:'Mamillapalli · Aerospace',
    center:[100.38,1647.2],pin:[104.26,1648.1],span:32,angle:1.45,lift:3.65,radius:15,importance:4,
    clearTrees:[90.78,1640.55,108.58,1655.20],aliases:['Skyroot Aerospace','Infinity Campus','Skyroot rocket'],
    fact:'Skyroot unveiled its Vikram-1 rocket here when Infinity Campus opened in November 2025.',
  },
  'skyroot-max-q':{
    id:'skyroot-max-q',name:'Skyroot Aerospace Max-Q Campus',category:'GMR Aerospace Park · Aerospace',
    center:[-143.25,1863.85],pin:[-136.45,1863.62],span:28,angle:2.78,polar:.91,lift:1.2,radius:12,
    importance:3,...airportLandmarkZoom,clearTrees:[-153.10,1860.99,-133.84,1866.02],
    aliases:['Skyroot Max-Q','Skyroot Aerospace HQ','Skyroot at RGIA'],
    fact:'Skyroot named its headquarters Max-Q, the moment a rocket feels the greatest aerodynamic pressure during flight.',
  },
  'amity-aerocity':{
    id:'amity-university-hyderabad',name:'Amity University Hyderabad',category:'GMR Aerocity · University',
    center:[-270.87,1777.89],pin:[-270.0,1784.65],span:44,angle:.22,polar:.99,lift:1.5,radius:22,
    importance:4,...airportLandmarkZoom,clearTrees:[-284.4,1761.1,-264.0,1787.9],
    aliases:['Amity Hyderabad','Amity Aerocity','Amity Campus'],
    fact:'The Hyderabad campus includes teaching blocks, sports courts and a formal lawn behind its glass-fronted entrance.',
  },
  'novotel-airport':{
    id:'novotel-hyderabad-airport',name:'Novotel Hyderabad Airport',category:'GMR Aerocity · Hotel',
    center:[-110.65,1809.85],span:31,angle:.48,polar:1.03,lift:1.85,radius:19,
    importance:3,...airportLandmarkZoom,clearTrees:[-116.5,1803.3,-103.75,1812.99],aliases:['Novotel RGIA','Novotel Shamshabad'],
    fact:'The airport hotel has guest wings around a pool courtyard and sits beside GMR Convention Centre.',
  },
  'safran-aircraft-engines':{
    id:'safran-aircraft-engines-hyderabad',name:'Safran Aircraft Engines',category:'GMR Aerospace Park · Manufacturing',
    center:[-87.03,1855.81],pin:[-87.03,1860.30],span:30,angle:.53,lift:1.43,radius:15,
    importance:3,...airportLandmarkZoom,clearTrees:[-93.4,1850.31,-80.71,1859.0],aliases:['Safran engines','Safran Hyderabad'],
    fact:'The Aerospace Park plant manufactures parts for aircraft engines.',
  },
  'safran-electrical':{
    id:'safran-electrical-power-hyderabad',name:'Safran Electrical & Power',category:'GMR Aerospace Park · Manufacturing',
    center:[-61.06,1860.31],span:23,angle:0.52,lift:.99,radius:12,importance:3,...airportLandmarkZoom,
    clearTrees:[-64.4,1857.0,-57.8,1863.9],aliases:['Safran wiring','Safran electrical Hyderabad'],
    fact:'This Aerospace Park factory makes electrical wiring equipment for aircraft.',
  },
  'safran-mro':{
    id:'safran-engine-services-hyderabad',name:'Safran Aircraft Engine Services India',category:'GMR Aerospace Park · Engine maintenance',
    center:[-97.04,1888.48],pin:[-97.04,1880.14],span:42,angle:2.70,lift:1.6,radius:25,importance:3,...airportLandmarkZoom,
    clearTrees:[-105.00,1879.91,-89.05,1897.19],aliases:['Safran MRO','SAESI','Safran LEAP engines'],
    fact:'Safran inaugurated this LEAP engine maintenance facility in November 2025.',
  },
  rci:{
    id:'research-centre-imarat',name:'Research Centre Imarat',category:'Hyderabad · Research institution',
    center:[308.3,1579.8],span:21,angle:-2.43,lift:1.8,radius:6,importance:2,
    aliases:['DRDO RCI','Research Center Imarat','RCI Hyderabad','Imarat'],
    fact:'Research Centre Imarat is a DRDO laboratory founded in 1988. Its public entrance is marked by a wide, low arch carrying the centre’s name.',
  },
  microsoft:{
    id:'microsoft-nanakramguda',name:'Microsoft India Development Center',category:'Nanakramguda · Technology campus',
    center:[-1307.4,-286.9],pin:[-1291.5,-307.2],span:79,angle:.68,lift:3.65,radius:45,importance:4,
    clearTrees:[-1324.84,-256.39,-1316.88,-248.90],
    aliases:['Microsoft Nanakramguda','Microsoft Gachibowli','Microsoft Hyderabad Campus','MSIDC'],
    fact:'The Hyderabad team started in 1998. Today Microsoft’s India Development Center is one of its largest outside Redmond.',
  },
  waverock:{
    id:'waverock-sez',name:'WaveRock SEZ',category:'Financial District · Office campus',center:[-1253.3,-150.3],
    clearTrees:[-1266,-166,-1238,-135],span:45,angle:-.56,lift:7.2,radius:24,importance:4,aliases:['Wave Rock','Waverock IT Park','Waverock Towers'],
    fact:'Apple has had offices here in Tower 2.1. The architects behind WaveRock were New York’s Pei Cobb Freed & Partners.',
  },
  google:{
    id:'google-nanakramguda-campus',name:'Google Campus Construction',category:'Financial District · Construction',
    center:[-1288.25,-137.51],span:37,angle:-.60,lift:4.8,radius:12,importance:4,
    aliases:['Google Campus Nanakramguda','Google new campus','Google near Sattva Knowledge Capital Block III'],
    fact:'This is Google’s new campus next to WaveRock and Sattva Knowledge Capital. The August 2026 SEZ inspection recorded the roof of the ten-floor base build as complete, with construction continuing.',
  },
  icici:{
    id:'icici-bank-towers',name:'ICICI Bank Towers',category:'Financial District · Offices',center:[-1362.3,-202.4],
    span:48,angle:-.67,lift:9.8,radius:25,importance:4,aliases:['ICICI Towers','ICICI Bank Hyderabad Regional Office'],
    fact:'ICICI’s Hyderabad regional offices occupy blue-glass towers with large recessed openings. The Financial District branch is on the same site.',
  },
  gvk:{
    id:'gvk-one-mall',name:'GVK One Mall',category:'Banjara Hills · Shopping centre',center:[-175.1,-159.8],
    span:27,angle:-.90,lift:3.1,radius:10,importance:4,clearTrees:[-181.4,-166.7,-169.6,-149.0],
    aliases:['GVK One','GVK 1','Hard Rock Cafe GVK One'],
    fact:'One of the first things shoppers meet at GVK One is a freestanding saltwater aquarium. The mall opened in 2009.',
  },
  hardrock:{
    id:'hard-rock-cafe-hitec-city',name:'Hard Rock Cafe, HITEC City',category:'Knowledge City · Restaurant',center:[-871.54,-319.34],pin:[-871.75,-319.54],
    span:9.2,angle:1.91,polar:.68,lift:.76,radius:5,importance:2,labelSpan:86,aliases:['Hard Rock Cafe Madhapur','Hard Rock Cafe Hitech City','Rock Shop Knowledge City'],
    fact:'The HITEC City café frontage sits on the ground floor of Magma, inside the Knowledge City perimeter.',
  },
  wonderla:{
    id:'wonderla-hyderabad',name:'Wonderla Hyderabad',category:'Raviryal · Amusement park',center:[681.58,2089.28],
    span:43,angle:-2.89,lift:2.1,radius:35,importance:4,clearTrees:[649.75,2076.5,694.6,2114.0],
    aliases:['Wonder La','Wonderla Amusement Park','Wonderla Ravirala','Recoil roller coaster'],
    fact:'On Recoil you get two trips through the loops. Once you reach the far end, you ride the same track backwards.',
  },
} satisfies Record<Landmark,Omit<CitySite,'key'|'footprintIds'>>;

export const requestedLandmarks:CitySite[]=Object.entries(landmarks).map(([name,site])=>{
  const key=name as Landmark;
  const parts=requestedFootprintIndex[key];
  const footprintIds=parts.map(([id])=>id);
  // The canteen and covered parking belong to the campus. The three tiny
  // generated outbuildings would otherwise sit on the gate and tree court.
  if(key==='kmit')footprintIds.push(
    '9aec63e7-a9cb-4288-87d0-c6f3cf53a86c','7f5865f3-a619-4f57-aae8-a0572c27b8b6',
    '5778f2a2-a044-4bd5-a8d8-8d2645985e82','693c563e-4255-4399-9c6f-ec8fbd021a42',
    '7481cd23-51aa-4fd2-9120-19fe187289cb',
  );
  if(key==='waverock')footprintIds.push(...precinctIndex.wave);
  // Superseded roof polygon across the northern practice courts.
  if(key==='tennis')footprintIds.push('94af99da-6222-48f1-96e8-d449f674d9f3');
  if(key==='stadium')footprintIds.push(
    '402c266c-d22e-4dad-90ce-7bd63ba9089e',
    'fbbd92fb-093c-4795-89c7-476bd9448043',
    'bd29e1c6-a145-4471-9abc-8257c682ee3d',
  );
  return {...site,key:`requested-landmark:${key}`,footprintIds,footprintHeights:footprintIds.map((_,i)=>parts[i]?.[1]??0)};
});
