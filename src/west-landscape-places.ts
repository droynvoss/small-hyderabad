import type { CitySite } from './city-site-places';

type Landscape = 'talab'|'rukn'|'hills'|'malkam'|'fox'|'gangaram'|'nallagandla';
export type WestLandscapeKey = `west-landscape:${Landscape}`;

export const westLandscapeSites: CitySite[] = [
  {
    key:'west-landscape:nallagandla',id:'nallagandla-lake',name:'Nallagandla Lake',category:'Nallagandla · Lake',
    center:[-1584,-711],pin:[-1589,-732],span:111,angle:.32,polar:.82,lift:.22,radius:57,
    importance:5,detailSpan:[128,186],labelSpan:178,footprintIds:[],
    aliases:['Nallagandla Cheruvu','Nallagandla Chervu'],
    fact:'The northern bund curves past the residential streets of Nallagandla. The lake narrows towards its southern end.',
  },
  {
    key:'west-landscape:gangaram',id:'gangaram-cheruvu',name:'Gangaram Cheruvu',category:'Chandanagar · Lake',
    center:[-1424,-1059],pin:[-1437,-1052],span:128,angle:.24,polar:.82,lift:.22,radius:66,
    importance:5,detailSpan:[146,212],labelSpan:196,footprintIds:[],aliases:['Gangaram Lake','Gangaram Cheruvu Chandanagar'],
    fact:'A narrow arm of the lake reaches north from the wider basin above the Mumbai highway.',
  },
  {
    key:'west-landscape:fox',id:'fox-sagar',name:'Fox Sagar Lake',category:'Jeedimetla · Lake',
    center:[36,-1346],pin:[39,-1332],span:194,angle:-.32,polar:.74,lift:.22,radius:116,
    importance:6,detailSpan:[211,272],labelSpan:292,footprintIds:[],aliases:['Fox Sagar','Jeedimetla Lake'],
    fact:'The long diagonal bund along the southern shore leads to the old pump house and sluice.',
  },
  {
    key:'west-landscape:talab',id:'khajaguda-talab',name:'Khajaguda Talab',category:'Khajaguda · Lake',
    center:[-980.8,-226],pin:[-979.4,-224],span:101,angle:.87,polar:.92,lift:.24,radius:61,
    importance:5,detailSpan:[125,185],labelSpan:155,footprintIds:[],
    aliases:['Khajaguda Cheruvu on Khajaguda–Nanakramguda Road','Khajaguda Tank'],
    fact:'This long north–south lake runs beside Khajaguda–Nanakramguda Road. The nearby lake below Fakhruddin Gutta is a separate water body.',
  },
  {
    key:'west-landscape:rukn',id:'rukn-ud-daula-lake',name:'Bum Rukn-ud-Daula Lake',category:'Shivarampally · Restored heritage lake',
    center:[-238.7,812.5],pin:[-239.3,806.9],span:38,angle:2.9,polar:.89,lift:.35,radius:23,
    importance:5,detailSpan:[75,127],labelSpan:125,footprintIds:[],
    aliases:['Rukn ud Daula Lake','Bumrukn Dowla Lake','Rukn-ud-Daula','Bum Ruknuddaula Lake','Bum Rukn-ud-Daula Lake Park'],
    fact:'This former water source for Hyderabad dates to the late 18th century. It reopened after restoration in March 2026 with a planted island and a walk around the lake.',
  },
  {
    key:'west-landscape:hills',id:'khajaguda-hills',name:'Khajaguda Hills',category:'Khajaguda · Granite ridge',
    center:[-1067.1,-55.8],pin:[-1059.9,-53.3],span:84,angle:-.68,polar:.88,lift:1.02,radius:54,
    importance:6,detailSpan:[115,195],labelSpan:170,footprintIds:[],
    aliases:['Fakhruddin Gutta','Fakhruddin Hill','Khajaguda Rocks','Khajaguda Rock Formation'],
    fact:'Also called Fakhruddin Gutta, the ridge is known for weathered granite boulders, narrow passages and views across Khajaguda and the Financial District.',
  },
  {
    key:'west-landscape:malkam',id:'malkam-cheruvu-park',name:'Malkam Cheruvu Park',category:'Raidurg · Lakefront park',
    center:[-839.2,-141.4],pin:[-837.7,-157.5],span:67,angle:2.83,polar:.90,lift:.4,radius:39,
    importance:5,detailSpan:[99,151],labelSpan:143,footprintIds:[],
    aliases:['Malakam Cheruvu','Malka Cheruvu','Malkam Cheruvu','Raidurg Lake Park','Malka Cheruvu Park'],
    fact:'This Raidurg lake has landscaped walks, planted banks and seating above the water. The lake is also mapped as Malakam Cheruvu and Malka Cheruvu.',
  },
];
