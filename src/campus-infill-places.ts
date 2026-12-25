import index from './campus-infill-index.json';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';

export type InfillKey=`campus-infill:${string}`;
type Base={refs:[string,number][]};
type Entry=Base & {existing?:false;title:string;area:string;alias:string;center:MapPoint;angle:number;
  radius:number;span:number;style:string;major:boolean;sport?:boolean;clear?:[number,number,number,number]};
type Supplement=Base & {existing:true};
const directory:Record<string,Entry|Supplement>={
  ...index as unknown as Record<string,Entry|Supplement>,
  'yoo-hyderabad':{title:'YOO Hyderabad',area:'Financial District',alias:'Myscape YOO',center:[-1338.24,-86.02],
    angle:2.92,span:36,radius:7,major:true,style:'yoo',refs:[['7939717a-6087-4320-a9bd-130098689b52',19.83]]},
  'district-one-myscape-road':{title:'District One',area:'Financial District',alias:'District One Myscape Road',center:[-1378.6,-86.44],
    angle:-2.86,span:22,radius:33,major:true,style:'district',refs:[['2fb28c83-bf82-4690-936f-f6dc9e4c1554',5.07]]},
};
export const campusSupplements=new Map<string,Supplement>();
export const campusInfill:CitySite[]=[];

const district:Record<string,[string,string]>={
  'nvidia-hyderabad':['Office','A shared forecourt connects the solar-roofed west block and the curved east wing opposite the new Google campus.'],
  'prestige-high-fields':['Apartments','Ten residential towers surround the Lion King Clubhouse, landscaped courts and pool at Prestige High Fields.'],
  'prestige-skytech':['Offices','The two long office blocks of Sky One and Sky Two run alongside Prestige High Fields.'],
  'rajapushpa-eterna':['Apartments','Three residential towers share a landscaped drive, clubhouse and pool in the Financial District.'],
  'vajras-jasmine-county':['Apartments','Five residential blocks share a planted courtyard across the road from Rajapushpa Eterna.'],
  'yoo-hyderabad':['Apartments','Myscape’s 52-storey YOO Hyderabad has two residential blocks, a shared atrium and a lounge at level 31.'],
  'district-one-myscape-road':['Commercial building','District One occupies a tapering site beside Medicover on Myscape Road.'],
  'northstar-district-1':['Apartments','The apartment building faces the main road south of Prestige Skytech.'],
  'myscape-weave':['Offices','Myscape Weave sits on the office corridor south of Prestige High Fields.'],
};
const schoolFacts:Record<string,string>={
  'dps-nadergul':'The two classroom wings frame a green quadrangle. The running track and bus bays occupy the other side of the school.',
  'kv-uppal-1':'The twin courtyards and playing field are south of the second Kendriya Vidyalaya in Uppal.',
  'kv-uppal-2':'This Survey of India campus is the northern of the two Kendriya Vidyalayas in Uppal.',
  'kv-gachibowli':'This school is in the GPRA residential campus, separate from the Kendriya Vidyalaya at the University of Hyderabad.',
  'kv-golconda-2':'This is the Nanal Nagar campus of Kendriya Vidyalaya, on the Mehdipatnam–Tolichowki road.',
  'dps-bowrampet':'DPS Miyapur’s Bowrampet campus has a central playing field between the academic buildings.',
};

for(const [id,row] of Object.entries(directory)){
  if(row.existing){campusSupplements.set(id,row);continue;}
  const {area,alias,angle,center,major,radius,refs,span,title}=row;
  const name=title.replace(/^KV /,'Kendriya Vidyalaya ').replace(/^DPS /,'Delhi Public School ');
  const [kind,description]=district[id]??['School',schoolFacts[id]];
  const aliases=alias?[alias,title]:[];
  if(row.style==='kv')aliases.push(name.replace(/No\. (\d) /,'$1 '),title.replace(/No\. (\d) /,'$1 '));
  if(id==='keyes-high-school')aliases.push('Keys High School');
  if(id==='nvidia-hyderabad')aliases.push('Nvidia Corporation');
  if(id==='prestige-high-fields')aliases.push('Prestige Highfields','Prestige High Fields Nanakramguda');
  if(id==='prestige-skytech')aliases.push('Sky One','Sky Two');
  const office=!!district[id],large=major||radius>11;
  campusInfill.push({
    key:`campus-infill:${id}`,id,name,labelText:title,category:`${area} · ${kind}`,center,angle,span,radius,
    fact:description??(name?`${name} is in ${area}.${row.sport?' The playing ground is part of the school campus.':''}`:''),
    importance:office?4:major?3:1,labelSpan:office?165:major?109:large?82:51,
    lift:id==='international-school'?1.05:Math.max(.35,...refs.map(r=>r[1])),detailSpan:office?[80,145]:large?[55,105]:[28,55],
    aliases,clearTrees:row.clear,footprintIds:refs.map(r=>r[0]),footprintHeights:refs.map(r=>r[1]),
  });
}
