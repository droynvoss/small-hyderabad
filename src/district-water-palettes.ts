import { Color, type Vector4 } from 'three';
import { pointInPolygon } from './geo.mjs';
import type { MapPolygon } from './region';
import type { MapPoint } from './transit-data';

type ColorSet={deep:string;shelf:string;silt:string;ripple:string};
type WaterProfile={
  name:string;sourceName?:string;at:MapPoint;bankRange:number;detailRange:[number,number];resolution?:number;colors:Record<'day'|'sunset'|'night',ColorSet>;
};

const paletteScratch=new Color();
export const hussainSagarDaySurface='#477fa6';

/** Solar components are east, south, daylight and horizon warmth. */
export function paintWaterColor(color:Color,profile:WaterProfile,solar:Vector4) {
  return color.set(profile.colors.day.deep)
    .lerp(paletteScratch.set(profile.colors.sunset.deep),solar.w)
    .lerp(paletteScratch.set(profile.colors.night.deep),1-solar.z);
}

const campusWater={
  day:{deep:'#427da3',shelf:'#78a0b8',silt:'#8f9c9d',ripple:'#c4d5dc'},
  sunset:{deep:'#617a93',shelf:'#8199aa',silt:'#9d9d98',ripple:'#d6bd9b'},
  night:{deep:'#284853',shelf:'#425a6d',silt:'#566676',ripple:'#75929b'},
};
const gardensPond:WaterProfile={
  name:'Public Gardens Pond',at:[50.68,90.87],bankRange:1.14,detailRange:[24,106],resolution:96,colors:{
    day:{deep:'#416f94',shelf:'#7596ad',silt:'#8c9597',ripple:'#bacbd5'},
    sunset:{deep:'#62768c',shelf:'#8497a8',silt:'#929898',ripple:'#c4b798'},
    night:{deep:'#2b494c',shelf:'#475a6e',silt:'#545e6c',ripple:'#768e83'},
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
    day:{deep:'#436f91',shelf:'#6d94ad',silt:'#919a9c',ripple:'#b1c9ba'},
    sunset:{deep:'#5e7690',shelf:'#8397a8',silt:'#979797',ripple:'#d3b797'},
    night:{deep:'#294955',shelf:'#415873',silt:'#586878',ripple:'#78949c'},
  }},
  {name:'Safilguda Lake Park',at:[758.2,-640.7],bankRange:5.8,detailRange:[65,195],resolution:128,colors:{
    day:{deep:'#3a759f',shelf:'#739cb6',silt:'#8f9a9c',ripple:'#b2cbbe'},
    sunset:{deep:'#5b7895',shelf:'#819aaf',silt:'#9b9b96',ripple:'#d6bc96'},
    night:{deep:'#203e4d',shelf:'#3e536a',silt:'#556473',ripple:'#6b8e9c'},
  }},
  {name:'Hussain Sagar',at:[104,-206],bankRange:13,detailRange:[107,330],resolution:192,colors:{
    day:{deep:'#427a9e',shelf:'#739eb8',silt:'#8b979a',ripple:'#adcbb9'},
    sunset:{deep:'#627e9c',shelf:'#819bae',silt:'#9e9d9a',ripple:'#e4c49a'},
    night:{deep:'#254559',shelf:'#3e596f',silt:'#536579',ripple:'#7b9ba4'},
  }},
  {name:'Durgam Cheruvu',at:[-818,-303],bankRange:5.5,detailRange:[83,232],colors:{
    day:{deep:'#407aa4',shelf:'#739db7',silt:'#8f9899',ripple:'#b0bdab'},
    sunset:{deep:'#627d9a',shelf:'#8399ac',silt:'#9b9c99',ripple:'#d8be95'},
    night:{deep:'#233f4b',shelf:'#42576e',silt:'#566577',ripple:'#607e83'},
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
