import type { CitySite } from './city-site-places';
import type { Building } from './region';
import type { MapPoint } from './transit-data';
import index from './western-streetscape-index.json';

type Banjara = 'trust'|'labs'|'tv'|'lake'|'radisson'|'hospital'|'school'|'mall'|'cineplex'|'saptaparni';
type Raidurg = 'lemon'|'tata'|'four'|'five'|'pearl'|'avenue'|'maximus'|'ibis';
export type BanjaraHillKey = `banjara-hills:${Banjara}`;
export type RaidurgAreaKey = `raidurg-area:${Raidurg}`;
type Subject = Banjara|Raidurg;
type PlaceSpec = Omit<CitySite,'key'|'center'|'clearTrees'|'footprintIds'|'footprintHeights'>;

const banjara = {
  trust:{
    id:'ntr-trust-bhavan',name:'NTR Trust Bhavan',category:'Banjara Hills · Trust headquarters',
    pin:[-413.63,-206.93],span:18,angle:.60,lift:2.76,radius:9,importance:3,labelSpan:146,
    aliases:['NTR Memorial Trust','NTR Trust Blood Bank','NTR Bhavan'],
    fact:'The Road No. 2 building is home to the NTR Memorial Trust and its blood centre. A columned portico and broad entrance steps face the main road.',
  },
  labs:{
    id:'prasad-film-labs',name:'Prasad Film Labs & Studios',category:'Banjara Hills · Film and post-production',
    span:16,angle:.58,lift:1.80,radius:7,importance:2,labelSpan:98,
    aliases:['Prasad Film Laboratories','Prasad Corporation Hyderabad','LV Prasad Digital Film Lab','Prasad Film Studios'],
    fact:'The Prasad Marg facility offers studio space, editing, colour grading, sound mixing and restoration for film productions.',
  },
  tv:{
    id:'tv9-telugu-banjara-hills',name:'TV9 Telugu',category:'Banjara Hills · Broadcasting',
    span:19,angle:-2.72,lift:3.17,radius:8,importance:3,labelSpan:145,
    aliases:['TV9 Network','TV9 Headquarters Road No 3','TV9 Office Green Valley'],
    fact:'TV9 Telugu launched as a round-the-clock Telugu news channel in 2004. The Road No. 3 office stands in Green Valley near the TV9 bus stop.',
  },
  lake:{
    id:'banjara-lake',name:'Banjara Lake',category:'Banjara Hills · Lake',
    pin:[-174.8,-64.2],span:45,angle:-.55,lift:.35,radius:21,importance:4,labelSpan:235,detailSpan:[86,164],
    aliases:['Banjara Hills Lake','Former Taj Banjara','Taj Banjara Hotel'],
    fact:'This lake sits just west of Road No. 1. The former Taj Banjara hotel overlooked its southern shore and entered demolition in 2026.',
  },
  radisson:{
    id:'radisson-blu-plaza-banjara-hills',name:'Radisson Blu Plaza',category:'Banjara Hills · Hotel',
    span:23,angle:1.09,lift:3.12,radius:10,importance:3,labelSpan:153,
    aliases:['Radisson Blu Plaza Hotel Hyderabad Banjara Hills','Radisson Blu Banjara Hills','Radisson Blu Plaza Hotel'],
    fact:'A glass atrium and a covered drop-off mark the entrance to the Road No. 6 hotel.',
  },
  hospital:{
    id:'star-hospitals-banjara-hills',name:'STAR Hospitals, Banjara Hills',category:'Banjara Hills · Hospital',
    pin:[-207.35,-120.98],span:18,angle:-1.28,lift:3.36,radius:9,importance:3,labelSpan:134,
    aliases:['Star Hospital Road No 10','Star Hospitals Hyderabad','Star Banjara Hills'],
    fact:'The Road No. 10 campus provides emergency and specialist care, including cardiac care. Its main block has a curved blue-glass section and a street-level emergency entrance.',
  },
  school:{
    id:'meridian-school-banjara-hills',name:'Meridian School',category:'Banjara Hills · School',
    span:16,angle:.88,lift:1.92,radius:7,importance:2,labelSpan:103,
    aliases:['Meridian School for Boys and Girls','Meridian School Road No 7','Meridian International School Banjara Hills'],
    fact:'The Road No. 7 campus is the original Meridian School. Classrooms overlook a compact courtyard used for assemblies and sports.',
  },
  mall:{
    id:'lumbini-jewel-mall',name:'Lumbini Jewel Mall',category:'Banjara Hills · Shopping centre',
    span:19,angle:.36,lift:2.95,radius:8,importance:3,labelSpan:126,
    aliases:['Lumbini Mall','Lumbini Jewel','Q-Mart Banjara Hills','Q Mart Lumbini Jewel Mall'],
    fact:'Lumbini Jewel Mall occupies a wedge-shaped site along Road No. 2. Shops including Q-Mart open onto the main road.',
  },
  cineplex:{
    id:'rk-cineplex-banjara-hills',name:'RK Cineplex',category:'Banjara Hills · Cinema',
    span:18,angle:2.72,lift:2.82,radius:8,importance:2,labelSpan:112,
    aliases:['PVR RK Cineplex','PVR Cinemas RK Complex','Cinemax Banjara Hills','RK Complex'],
    fact:'The three-screen PVR multiplex is opposite the L.V. Prasad Eye Institute on Road No. 2. Its street frontage has a raised cinema entrance and an external escalator.',
  },
  saptaparni:{
    id:'saptaparni-cultural-centre',name:'Saptaparni',category:'Banjara Hills · Cultural centre',
    span:12,angle:2.62,lift:1.02,radius:5,importance:2,labelSpan:70,
    aliases:['Saptaparni Cultural Centre','Saptaparni Baithak','Saptaparni Road No 8'],
    fact:'A restored yellow bungalow on Road No. 8 houses a children’s bookstore, an auditorium and an open-air space for concerts and workshops.',
  },
} satisfies Record<Banjara,PlaceSpec>;

const raidurg = {
  lemon:{
    id:'lemon-tree-premier-hitec-city',name:'Lemon Tree Premier, HITEC City',category:'Raidurg · Hotel',
    span:22,angle:1.45,lift:4.58,radius:9,importance:3,labelSpan:164,
    aliases:['Lemon Tree Premier Hyderabad','Lemon Tree Hotel Raidurg','Red Fox Hotel HITEC City','Redfox Hyderabad'],
    fact:'Lemon Tree Premier shares its plot with the Red Fox Hotel. Both names are visible from HITEC City Road, and the Premier hotel has a rooftop pool.',
  },
  tata:{
    id:'tata-communications-raidurg',name:'Tata Communications',category:'Raidurg · Telecommunications',
    span:19,angle:-.90,lift:3.07,radius:8,importance:3,labelSpan:136,
    aliases:['VSNL Building','Tata Communications Madhapur','Tata Communications Mindspace','Videsh Sanchar Nigam Ltd'],
    fact:'The former VSNL site sits immediately east of Raidurg Metro. Mindspace property records use the building as a boundary landmark for the business park.',
  },
  four:{
    id:'mindspace-buildings-4a-4b',name:'Mindspace Buildings 4A & 4B',category:'Mindspace · Offices',
    span:25,angle:1.15,lift:5.02,radius:12,importance:3,labelSpan:178,
    aliases:['Mindspace Building 4','Mindspace Building 4A','Mindspace Building 4B','Raheja Mindspace 4A & 4B','Building 4'],
    fact:'Buildings 4A and 4B are adjacent office addresses within Mindspace Madhapur. Both have entrances off the campus’s internal roads.',
  },
  five:{
    id:'mindspace-building-5a',name:'Mindspace Building 5A',category:'Mindspace · Offices',
    span:20,angle:-2.10,lift:4.15,radius:9,importance:3,labelSpan:140,
    aliases:['Raheja Mindspace 5A','Building 5A Madhapur','Mindspace Block 5A','Building 5A'],
    fact:'The 5A office block stands beside Building 5B, south of the landscaped Mindspace traffic circle.',
  },
  pearl:{
    id:'cyber-pearl-hitec-city',name:'Cyber Pearl',category:'HITEC City · Office campus',
    pin:[-938.24,-446.63],span:25,angle:.65,lift:3.25,radius:13,importance:3,labelSpan:172,
    aliases:['Cyber Pearl I','Cyber Pearl II','Cyber Pearl 1','Cyber Pearl 2','Cyber Pearl Hyderabad'],
    fact:'Two red-toned office buildings with blue glazing share a landscaped approach off HITEC City Road. Cyber Pearl houses offices and a separate parking structure.',
  },
  avenue:{
    id:'lt-next-avenue-b1',name:'L&T Next Avenue B1',category:'Raidurg · Offices',
    span:25,angle:-1.96,lift:7.93,radius:12,importance:4,labelSpan:229,
    aliases:['LTM','LTM Raidurg','LTM HITEC City','L&T Metro IT Block 1','LTIMindtree Metro STPI','LTI Mindtree Raidurg','L&T Next Avenue T1','L&T Metro IT Tower'],
    fact:'The 16-storey office tower opposite IKEA opened as part of the Raidurg transit-oriented development. LTM, formerly LTIMindtree, lists it as L&T Metro IT Block 1.',
  },
  maximus:{
    id:'mindspace-maximus-building-2a',name:'Mindspace Maximus, Building 2A',category:'Mindspace · Offices',
    span:23,angle:.18,lift:4.77,radius:11,importance:3,labelSpan:171,
    aliases:['Maximus 2A','Maximus Tower 2A','Mindspace Building 2A','Mindspace Maximus','Building 2A'],
    fact:'Maximus 2A is one of a pair of glass office blocks on the northern edge of Mindspace Madhapur, with a gate opening onto the internal campus road.',
  },
  ibis:{
    id:'ibis-hyderabad-hitec-city',name:'ibis Hyderabad HITEC City',category:'HITEC City · Hotel',
    span:16,angle:-1.18,lift:4.02,radius:8,importance:2,labelSpan:118,
    aliases:['ibis Hotel Madhapur','Ibis Hitec City','Ibis Hyderabad','Accor Hyderabad Hitec City','Ibis'],
    fact:'The hotel stands beside the HITEC City flyover in HUDA Techno Enclave. A red ibis sign is visible above its rows of guest-room windows.',
  },
} satisfies Record<Raidurg,PlaceSpec>;

const entries=index.sites as unknown as Record<Subject,{center:MapPoint;box:[number,number,number,number];parts:[string,number][];massing?:RingMass}>;
type RingMass = {p:MapPoint[];h:number};
const mallId='lumbini-jewel-mall-massing';
export const lumbiniMallOutline=entries.mall.massing!;

export const retiredBanjaraHotelFootprints=index.formerTajFootprints;
export const westernStreetscapeFootprints:{tilePoint:MapPoint;building:Building}[]=[
  {tilePoint:entries.mall.center,building:{id:mallId,n:banjara.mall.name,...lumbiniMallOutline,levels:5,facadeColor:'#a5ada4',roofColor:'#989d93'}},
];

function makeSite(name:Subject,key:BanjaraHillKey|RaidurgAreaKey,spec:PlaceSpec):CitySite {
  const {center,box,parts}=entries[name];
  return {...spec,key,center,clearTrees:box,
    footprintIds:name==='mall'?[mallId]:name==='trust'
      ?[...parts.map(([id])=>id),'2571d977-31aa-4e39-bd64-47bd29c79e90']
      :parts.map(([id])=>id),
    footprintHeights:name==='mall'?[lumbiniMallOutline.h]:name==='trust'
      ?[...parts.map(([,h])=>h),.12]:name==='labs'?[1.19,.64]:parts.map(([,h])=>h)};
}

export const westernStreetscapeSites:CitySite[]=[
  ...(Object.keys(banjara) as Banjara[]).map(name=>makeSite(name,`banjara-hills:${name}`,banjara[name])),
  ...(Object.keys(raidurg) as Raidurg[]).map(name=>makeSite(name,`raidurg-area:${name}`,raidurg[name])),
];
