import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import survey from './khajaguda-building-index.json';

type Landmark = keyof typeof survey;
export type KhajagudaBuildingKey = `khajaguda-building:${Landmark}`;
type Entry = Omit<CitySite,'key'|'footprintIds'|'footprintHeights'>;

export const hillShrineGrounds:MapPoint[]=[[-1084.02,-53.31],[-1073.54,-51.03],[-1050.09,-59.15]];

const entries:Record<Landmark,Entry>={
  temple:{
    id:'anantha-padmanabha-swamy-khajaguda',name:'Anantha Padmanabha Swamy Temple',category:'Khajaguda Hills · Rock shrine',
    center:hillShrineGrounds[0],span:14,angle:.66,polar:.92,lift:.67,radius:8,
    importance:4,detailSpan:[49,96],labelSpan:78,labelRequiresModel:true,clearTrees:[-1086.3,-55.6,-1079.6,-50.8],
    aliases:['Sri Anantha Padmanabha Swamy Temple Khajaguda','Padmanabhaswamy Temple Khajaguda','Khajaguda Hill Temple'],
    fact:'A natural granite overhang shelters the shrine to Vishnu. The red and white stripes on the boulders mark the entrance.',
  },
  cave:{
    id:'manonash-cave',name:'Manonash Cave',category:'Khajaguda Hills · Meher Baba shrine',
    center:hillShrineGrounds[1],span:12,angle:.92,polar:.95,lift:.44,radius:5,
    importance:3,detailSpan:[39,82],labelSpan:54,labelRequiresModel:true,clearTrees:[-1075,-52.4,-1072,-49.6],
    aliases:['Meher Baba Cave','Avatar Meher Baba Manonash Cave','Meher Baba Khajaguda'],
    fact:'Meher Baba used this granite cave in 1951. Boulders enclose three sides, and a wall closes the entrance side.',
  },
  dargah:{
    id:'baba-fakhruddin-dargah-khajaguda',name:'Baba Fakhruddin Dargah',category:'Khajaguda Hills · Hilltop shrine',
    center:hillShrineGrounds[2],span:15,angle:.84,polar:.90,lift:.41,radius:7,
    importance:3,detailSpan:[46,89],labelSpan:69,labelRequiresModel:true,clearTrees:[-1052.1,-61.5,-1048.25,-57.0],
    aliases:['Baba Faqruddin Rahmutullah Alaih','Hazrat Baba Fakhruddin Aulia','Dargah Fakhruddin Gutta','Fakhruddin Dargah Khajaguda'],
    fact:'The open-air tomb of the Sufi saint Baba Fakhruddin stands among the granite formations that give the hill its name.',
  },
  techridge:{
    id:'divyasree-techridge',name:'DivyaSree TechRidge',category:'Khajaguda · Office campus',
    center:[-1018.75,-76.77],pin:[-1030.4,-77.99],span:67,angle:.98,lift:3.6,radius:36,
    importance:5,detailSpan:[134,239],labelSpan:248,
    aliases:['DivyaSree Tech Ridge','TechRidge SEZ','Sutherland Lanco Hills','Cyient TechRidge'],
    fact:'TechRidge is an office campus along Lanco Hills Road. Its occupants include Sutherland, Cyient, and Netcracker.',
  },
  oakridge:{
    id:'oakridge-international-school-gachibowli',name:'Oakridge International School',category:'Khajaguda · Gachibowli campus',
    center:[-1073.39,-161.11],pin:[-1072.7,-157.75],span:32,angle:.82,lift:1.15,radius:19,
    importance:4,detailSpan:[74,156],labelSpan:126,clearTrees:[-1077.4,-163.2,-1070.9,-154.1],
    aliases:['Oakridge Gachibowli','Oakridge International School Gachibowli','Oakridge Khajaguda'],
    fact:'Oakridge’s Gachibowli campus offers the IB and CBSE curricula. The curved entrance rotunda faces a campus with outdoor courts and playing fields.',
  },
  elixir:{
    id:'aparna-elixir',name:'Aparna Elixir',category:'Puppalaguda · Villas',
    center:[-1146.62,-72.82],span:51,angle:.86,lift:.76,radius:24,
    importance:4,detailSpan:[92,175],labelSpan:145,
    aliases:['Aparna’s Elixir','Aparna Elixir Villas','Aparna Elixir Khajaguda'],
    fact:'The low-rise villa development follows the slope beside the western edge of Khajaguda Hills.',
  },
  lanco:{
    id:'lanco-hills',name:'Lanco Hills',category:'Manikonda · Residential towers',
    center:[-944.01,-55.23],span:55,angle:.88,lift:5.65,radius:30,
    importance:6,detailSpan:[135,260],labelSpan:310,
    aliases:['Lanco Hills Apartments','Lanco Hills Residential Towers','Club Zeus Manikonda'],
    fact:'Lanco Hills is a lakeside residential development in Manikonda. Its numbered apartment towers stand around the shared Club Zeus facilities.',
  },
  ubuntu:{
    id:'sukhii-ubuntu',name:'Sukhii Ubuntu',category:'Puppalaguda · Residential development',
    center:[-1082.43,-22.57],span:34,angle:.91,polar:.85,lift:6.7,radius:19,
    importance:5,detailSpan:[102,204],labelSpan:230,
    aliases:['Sukhi Ubuntu','Sukhii Ubuntu Khajaguda','Ubuntu Skydeck'],
    fact:'Three 36-storey towers stand across the road from Khajaguda Hills. Bridges join their terraces into a rooftop sky deck.',
  },
  zenon:{
    id:'aparna-zenon',name:'Aparna Zenon',category:'Puppalaguda · Residential development',
    center:[-1126,-10.4],span:66,angle:.86,lift:6.0,radius:35,
    importance:6,detailSpan:[132,249],labelSpan:280,
    aliases:['Aparna Zenon Puppalaguda','Aparna Zenon Financial District'],
    fact:'Fourteen 33-storey towers are arranged around a clubhouse, gardens, and sports grounds on the developer’s site plan.',
  },
};

export const khajagudaBuildingSites:CitySite[]=(Object.keys(entries) as Landmark[]).map(key=>{
  const footprints=survey[key];
  return {key:`khajaguda-building:${key}`,...entries[key],
    footprintIds:footprints.map(([id])=>String(id)),footprintHeights:footprints.map(([,height])=>Number(height))};
});
