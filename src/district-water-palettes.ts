import { Color, type Vector4 } from 'three';
import { pointInPolygon } from './geo.mjs';
import type { MapPolygon } from './region';
import type { MapPoint } from './transit-data';

type ColorSet={deep:string;shelf:string;silt:string;ripple:string};
type WaterProfile={
  name:string;sourceName?:string;at:MapPoint;bankRange:number;detailRange:[number,number];resolution?:number;colors:Record<'day'|'sunset'|'night',ColorSet>;
};

const paletteScratch=new Color();

/** Solar components are east, south, daylight and horizon warmth. */
export function paintWaterColor(color:Color,profile:WaterProfile,solar:Vector4) {
  return color.set(profile.colors.day.deep)
    .lerp(paletteScratch.set(profile.colors.sunset.deep),solar.w)
    .lerp(paletteScratch.set(profile.colors.night.deep),1-solar.z);
}

const campusWater={
  day:{deep:'#517a73',shelf:'#728c72',silt:'#9a9574',ripple:'#b9d0c5'},
  sunset:{deep:'#5d7e73',shelf:'#819070',silt:'#aa9875',ripple:'#d6bd9b'},
  night:{deep:'#284853',shelf:'#3b5552',silt:'#526253',ripple:'#75929b'},
};
const gardensPond:WaterProfile={
  name:'Public Gardens Pond',at:[50.68,90.87],bankRange:1.14,detailRange:[24,106],resolution:96,colors:{
    day:{deep:'#476d62',shelf:'#788c66',silt:'#918870',ripple:'#b0c4ab'},
    sunset:{deep:'#596e60',shelf:'#879364',silt:'#9b896b',ripple:'#c4b798'},
    night:{deep:'#2b494c',shelf:'#475c4d',silt:'#535b50',ripple:'#768e83'},
  },
};
export const districtWaterProfiles:WaterProfile[]=[
  gardensPond,
  {name:'Meerpet Pedda Cheruvu',sourceName:'Talla Cheruvu',at:[680.5,996.5],bankRange:4.4,detailRange:[70,194],
    resolution:112,colors:campusWater},
  {name:'Mantrala Cheruvu',at:[605.4,904.5],bankRange:3.7,detailRange:[55,172],resolution:112,colors:campusWater},
  {name:'Chandana Cheruvu',at:[621.6,772.1],bankRange:3.7,detailRange:[55,161],resolution:96,colors:campusWater},
  {name:'Nallacheruvu ( Uppal Mini Tank Bund )',at:[1208,17.6],bankRange:4.0,detailRange:[52,168],resolution:112,colors:campusWater},
  {name:'Peerzadiguda Cheruvu',at:[1370,74],bankRange:3.2,detailRange:[42,146],resolution:96,colors:campusWater},
  {name:'Chengi Cherla Perumala Cheruvu',at:[1520.3,-208.4],bankRange:3.6,detailRange:[44,152],resolution:96,colors:campusWater},
  {name:'Half Moon Lake',at:[-1547,-649],bankRange:3.4,detailRange:[44,145],resolution:96,colors:campusWater},
  {name:'Gopanpally Lake',at:[-1711.4,-509.8],bankRange:4.1,detailRange:[51,174],resolution:112,colors:campusWater},
  {name:'Texas Rock Valley',at:[-769,1157],bankRange:2.9,detailRange:[47,184],resolution:96,colors:{
    day:{deep:'#416b62',shelf:'#708770',silt:'#9a9675',ripple:'#b1c9ba'},
    sunset:{deep:'#526f66',shelf:'#818b6e',silt:'#a99370',ripple:'#d3b797'},
    night:{deep:'#294955',shelf:'#3e5756',silt:'#536557',ripple:'#78949c'},
  }},
  {name:'Safilguda Lake Park',at:[758.2,-640.7],bankRange:5.8,detailRange:[65,195],resolution:128,colors:{
    day:{deep:'#426e72',shelf:'#788c69',silt:'#9e9a73',ripple:'#b2cbbe'},
    sunset:{deep:'#4e7475',shelf:'#7f8f68',silt:'#a89668',ripple:'#d6bc96'},
    night:{deep:'#203e4d',shelf:'#354e50',silt:'#505d54',ripple:'#6b8e9c'},
  }},
  {name:'Hussain Sagar',at:[104,-206],bankRange:13,detailRange:[107,330],resolution:192,colors:{
    day:{deep:'#52817d',shelf:'#6c876b',silt:'#9a9774',ripple:'#bfd2c6'},
    sunset:{deep:'#5b8381',shelf:'#7d8d6b',silt:'#a79770',ripple:'#e4c49a'},
    night:{deep:'#254559',shelf:'#335452',silt:'#566459',ripple:'#7b9ba4'},
  }},
  {name:'Durgam Cheruvu',at:[-818,-303],bankRange:5.5,detailRange:[83,232],colors:{
    day:{deep:'#517b71',shelf:'#758865',silt:'#9e946e',ripple:'#b0bdab'},
    sunset:{deep:'#608477',shelf:'#878763',silt:'#ad946b',ripple:'#d8be95'},
    night:{deep:'#233f4b',shelf:'#3b544d',silt:'#555e51',ripple:'#607e83'},
  }},
];
export const waterProfileByName=new Map(districtWaterProfiles.map(profile=>[profile.name,profile]));
const waterProfileBySource=new Map(districtWaterProfiles.filter(profile=>profile.sourceName)
  .map(profile=>[profile.sourceName!,profile]));
export function waterProfileFor(feature:MapPolygon){
  if(feature.line)return;
  if(feature.n){
    const named=waterProfileByName.get(feature.n);
    if(named)return named;
    const source=waterProfileBySource.get(feature.n);
    return source&&pointInPolygon(...source.at,feature.p)?source:undefined;
  }
  const [x,z]=feature.p[0]??[];
  if(x<44||x>59||z<77||z>104)return;
  return pointInPolygon(...gardensPond.at,feature.p)?gardensPond:undefined;
}

export type { WaterProfile };
