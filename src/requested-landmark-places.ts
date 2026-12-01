import type { CitySite } from './city-site-places';
import index from './requested-landmark-footprint-index.json';

type Landmark=keyof typeof index;
export type RequestedLandmarkKey=`requested-landmark:${Landmark}`;
export const requestedFootprintIndex=index as unknown as Record<Landmark,[id:string,height:number][]>;

const landmarks={
  jalavihar:{
    id:'jalavihar',name:'Jalavihar Water Park',category:'Necklace Road · Water park',center:[1.4,-304.9],pin:[5.1,-307.1],
    span:32,angle:-.56,lift:1.8,radius:19,importance:4,aliases:['Jal Vihar','Jala Vihar','Jalavihar Sanjeevaiah Park'],
    fact:'The water park occupies a peninsula on the west side of Hussain Sagar. Its attractions include a wave pool, a mat slide, and tube rides.',
  },
  stadium:{
    id:'lal-bahadur-shastri-stadium',name:'Lal Bahadur Shastri Stadium',category:'Basheerbagh · Stadium',center:[84.0,60.6],
    span:43,angle:-.65,lift:1.9,radius:21,importance:4,clearTrees:[66.8,45.5,99.6,73.5],aliases:['LBS Stadium','LB Stadium','Fateh Maidan'],
    fact:'Fateh Maidan became Hyderabad’s main cricket ground before the Uppal stadium opened. The complex includes a separate indoor arena and swimming facilities.',
  },
  kmit:{
    id:'kmit-narayanaguda',name:'Keshav Memorial Institute of Technology',category:'Narayanaguda · Engineering college',
    center:[272.91,86.6],pin:[272.55,89.2],span:22,angle:.68,lift:1.42,radius:9,aliases:['KMIT','Sardar Patel Auditorium'],
    fact:'The engineering college opened in 2007. Sardar Patel Auditorium has a columned entry and a statue in its forecourt.',
  },
  microsoft:{
    id:'microsoft-nanakramguda',name:'Microsoft India Development Center',category:'Nanakramguda · Technology campus',
    center:[-1307.4,-286.9],pin:[-1291.5,-307.2],span:79,angle:.68,lift:3.65,radius:45,importance:4,
    clearTrees:[-1324.84,-256.39,-1316.88,-248.90],
    aliases:['Microsoft Nanakramguda','Microsoft Gachibowli','Microsoft Hyderabad Campus','MSIDC'],
    fact:'Microsoft set up its India Development Center in Hyderabad in 1998. The landscaped campus has several office buildings, sports courts, and an outdoor amphitheatre.',
  },
  waverock:{
    id:'waverock-sez',name:'WaveRock SEZ',category:'Financial District · Office campus',center:[-1253.3,-150.3],
    span:45,angle:-.56,lift:7.2,radius:24,importance:4,aliases:['Wave Rock','Waverock IT Park','Waverock Towers'],
    fact:'Pei Cobb Freed & Partners designed the wave-shaped office façades around a landscaped plaza. Tower 2.1 has housed part of Apple’s Hyderabad offices.',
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
    id:'gvk-one-mall',name:'GVK One Mall',category:'Banjara Hills · Shopping centre',center:[-174.5,-159.4],
    span:29,angle:-.90,lift:3.1,radius:10,importance:4,clearTrees:[-181.4,-166.7,-169.6,-149.0],
    aliases:['GVK One','GVK 1','Hard Rock Cafe GVK One'],
    fact:'Opened in 2009, the Banjara Hills mall is known for its freestanding saltwater aquarium. The Hard Rock Cafe frontage is part of the mall model.',
  },
  hardrock:{
    id:'hard-rock-cafe-hitec-city',name:'Hard Rock Cafe, HITEC City',category:'Knowledge City · Restaurant',center:[-872.85,-318.4],
    span:20,angle:.87,lift:.75,radius:10,importance:2,labelSpan:79,aliases:['Hard Rock Cafe Madhapur','Hard Rock Cafe Hitech City'],
    fact:'The HITEC City branch fronts Knowledge City Road in Raidurg and hosts live music performances.',
  },
  wonderla:{
    id:'wonderla-hyderabad',name:'Wonderla Hyderabad',category:'Raviryal · Amusement park',center:[681.58,2089.28],
    span:55,angle:-.64,lift:3.5,radius:35,importance:4,clearTrees:[650.4,2076.5,693.0,2114.0],
    aliases:['Wonder La','Wonderla Amusement Park','Wonderla Ravirala','Recoil roller coaster'],
    fact:'The park near ORR Exit 13 includes the Recoil boomerang coaster, Sky Wheel, water slides, and wave pools.',
  },
} satisfies Record<Landmark,Omit<CitySite,'key'|'footprintIds'>>;

export const requestedLandmarks:CitySite[]=Object.entries(landmarks).map(([name,site])=>{
  const key=name as Landmark;
  const parts=requestedFootprintIndex[key];
  const footprintIds=parts.map(([id])=>id);
  if(key==='stadium')footprintIds.push(
    '402c266c-d22e-4dad-90ce-7bd63ba9089e',
    'fbbd92fb-093c-4795-89c7-476bd9448043',
    'bd29e1c6-a145-4471-9abc-8257c682ee3d',
  );
  return {...site,key:`requested-landmark:${key}`,footprintIds,footprintHeights:parts.map(([,height])=>height)};
});
