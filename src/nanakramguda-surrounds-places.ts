import type { CitySite } from './city-site-places';
import index from './nanakramguda-surrounds-index.json';

type Location = keyof typeof index;
export type NanakramgudaSurroundsKey = `nanakramguda:${Location}`;
export const nanakramgudaFootprintIndex = index as unknown as Record<Location,[id:string,height:number][]>;

const sites = {
  centaurus:{
    id:'phoenix-centaurus',name:'Phoenix Centaurus',category:'Nanakramguda · Offices',
    center:[-1323.4,-240.6],span:39,angle:-.72,lift:8.7,radius:13,detailSpan:[48,135],importance:4,
    aliases:['Microsoft Phoenix Centaurus','Phoenix Centaurus IT Park'],
    fact:'Microsoft India leased space on the third and fourth floors in 2025. The taller glazed office floors sit on a louvred parking podium.',
  },
  wipro:{
    id:'wipro-manikonda-development-center',name:'Wipro Manikonda Development Center',category:'Nanakramguda · Technology campus',
    center:[-1290.5,-239],pin:[-1306.3,-244],span:68,angle:-.49,lift:2.7,radius:28,detailSpan:[103,192],importance:4,
    clearTrees:[-1314.1,-252.2,-1269.25,-224.4],
    aliases:['Wipro Hyderabad','Wipro Nanakramguda','Wipro Gachibowli','Wipro SEZ','Wipro-2','Wipro Learning Center','Wipro STPI','Wipro Manikonda'],
    fact:'Wipro lists its Manikonda Development Center at Survey No. 203/1 in the Gachibowli SEZ. The office wings and learning centre sit between ISB Road and Wipro Lake.',
  },
  sohini:{
    id:'sohini-tech-park',name:'Sohini Tech Park',category:'Nanakramguda · Offices',
    center:[-1253.06,-196.65],span:34,angle:-.7,lift:6.6,radius:11,detailSpan:[43,119],importance:3,
    aliases:['Microsoft Sohini Tech Park','Vamsiram Sohini','OnePlus Hyderabad R&D'],
    fact:'The tower on Nanakramguda Road has hosted Microsoft India R&D and the OnePlus India R&D centre.',
  },
  bsrOne:{
    id:'bsr-tech-park-block-1',name:'BSR Tech Park Block 1',category:'Nanakramguda · Offices',
    center:[-1273.36,-205.19],span:42,angle:-.72,lift:7.5,radius:14,detailSpan:[49,132],importance:4,
    aliases:['BSR SEZ 1','Vamsiram BSR Tech Park Block 1'],
    fact:'The long first block of Vamsiram’s BSR Tech Park faces Nanakramguda Road across from the Golf Edge area.',
  },
  bsrTwo:{
    id:'bsr-tech-park-block-2',name:'BSR Tech Park Block 2',category:'Nanakramguda · Offices',
    center:[-1297.2,-205.8],span:38,angle:-.65,lift:7.7,radius:13,detailSpan:[45,127],importance:3,
    aliases:['BSR SEZ 2','Vamsiram BSR Tech Park Block 2'],
    fact:'The second BSR office block has an L-shaped plan and was designed as part of Vamsiram’s five Financial District towers.',
  },
  jyothi:{
    id:'vamsiram-jyothi-tech-park',name:'Vamsiram Jyothi Tech Park',category:'Nanakramguda · Offices',
    center:[-1272.57,-194.22],span:43,angle:-.74,lift:8.7,radius:15,detailSpan:[49,134],importance:4,
    aliases:['Jyothi Techpark','Jyothi Tech Park'],
    fact:'The 23-storey complex behind the Amazon campus uses distinct entrances for its office wings.',
  },
  vamsiram:{
    id:'vamsiram-sd-tech-park',name:'Vamsiram SD Tech Park',category:'Nanakramguda · Offices',
    center:[-1259.63,-201.11],span:42,angle:-.68,lift:11,radius:12,detailSpan:[55,150],importance:4,
    aliases:['VSD Tech Park','Suvarna Durga Tech Park','Suvarnadurga Tech Park'],
    fact:'The 32 above-ground levels include retail at street level and offices above, with four basement levels below.',
  },
  kapil:{
    id:'kapil-kavuri-hub',name:'Kapil Kavuri Hub',category:'Nanakramguda · Offices',
    center:[-1244.91,-180.23],span:30,angle:-.7,lift:4.1,radius:10,detailSpan:[36,108],importance:2,
    aliases:['Kavuri Hub','World Trade Center Nanakramguda','Kapil Office Financial District'],
    fact:'The ground-plus-eleven office building uses a double-skin façade to shade the windows and cut heat transfer.',
  },
  acropolis:{
    id:'sumadhura-acropolis',name:'Sumadhura Acropolis',category:'Nanakramguda · Residences',
    center:[-1208.8,-194.4],span:44,angle:2.52,lift:8.9,radius:16,detailSpan:[51,137],importance:4,
    aliases:['Acropolis Nanakramguda','Sumadhura Acropolis Gachibowli'],
    fact:'The 32-storey residential blocks face the Nanakramguda Road corridor beside the Boulder Hills golf course.',
  },
  trendset:{
    id:'trendset-winz',name:'Trendset Winz',category:'Nanakramguda · Residences',
    center:[-1256.25,-183.38],span:36,angle:-.66,lift:2.8,radius:13,detailSpan:[32,87],importance:2,
    aliases:['Trend Set Winz','Trendset Apartments Financial District'],
    fact:'Seven apartment blocks enclose the landscaped grounds, with the pool and gym at their centre.',
  },
} satisfies Record<Location,Omit<CitySite,'key'|'footprintIds'|'footprintHeights'>>;

export const nanakramgudaSurroundsSites:CitySite[]=Object.entries(sites).map(([name,site])=>{
  const location=name as Location;
  const parts=nanakramgudaFootprintIndex[location];
  return {...site,key:`nanakramguda:${location}`,footprintIds:parts.map(([id])=>id),footprintHeights:parts.map(([,height])=>height)};
});
