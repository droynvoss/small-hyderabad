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
export function paintWaterColor(color:Color,solar:Vector4) {
  return color.set(lakeColors.day.deep)
    .lerp(paletteScratch.set(lakeColors.sunset.deep),solar.w)
    .lerp(paletteScratch.set(lakeColors.night.deep),1-solar.z);
}

export const lakeColors={
  day:{deep:'#3e8dab',shelf:'#62c2c6',silt:'#8ccab8',ripple:'#c0e2e8'},
  sunset:{deep:'#627e9c',shelf:'#819bae',silt:'#9e9d9a',ripple:'#e4c49a'},
  night:{deep:'#254559',shelf:'#3e596f',silt:'#536579',ripple:'#7b9ba4'},
};
const gardensPond:WaterProfile={
  name:'Public Gardens Pond',at:[50.68,90.87],bankRange:1.14,detailRange:[24,106],resolution:96,colors:lakeColors,
};
export const districtWaterProfiles:WaterProfile[]=[
  gardensPond,
  {name:'Mir Alam Tank',at:[-288,655],bankRange:6.4,detailRange:[108,301],resolution:256,colors:lakeColors},
  {name:'Singos Tank',at:[-224,612],bankRange:3.2,detailRange:[54,158],resolution:128,colors:lakeColors},
  {name:'Meerpet Pedda Cheruvu',sourceName:'Talla Cheruvu',at:[680.5,996.5],bankRange:4.4,detailRange:[70,194],
    resolution:112,colors:lakeColors},
  {name:'Mantrala Cheruvu',at:[605.4,904.5],bankRange:3.7,detailRange:[55,172],resolution:112,colors:lakeColors},
  {name:'Chandana Cheruvu',at:[621.6,772.1],bankRange:3.7,detailRange:[55,161],resolution:96,colors:lakeColors},
  {name:'Nallacheruvu ( Uppal Mini Tank Bund )',at:[1208,17.6],bankRange:4.0,detailRange:[52,168],resolution:112,colors:lakeColors},
  {name:'Peerzadiguda Cheruvu',at:[1370,74],bankRange:3.2,detailRange:[42,146],resolution:96,colors:lakeColors},
  {name:'Chengi Cherla Perumala Cheruvu',at:[1520.3,-208.4],bankRange:3.6,detailRange:[44,152],resolution:96,colors:lakeColors},
  {name:'Half Moon Lake',at:[-1547,-649],bankRange:3.4,detailRange:[44,145],resolution:96,colors:lakeColors},
  {name:'Gopanpally Lake',at:[-1711.4,-509.8],bankRange:4.1,detailRange:[51,174],resolution:112,colors:lakeColors},
  {name:'Texas Rock Valley',at:[-769,1157],bankRange:2.9,detailRange:[47,184],resolution:96,colors:lakeColors},
  {name:'Safilguda Lake Park',at:[758.2,-640.7],bankRange:5.8,detailRange:[65,195],resolution:128,colors:lakeColors},
  {name:'Hussain Sagar',at:[104,-206],bankRange:13,detailRange:[107,330],resolution:192,colors:lakeColors},
  {name:'Durgam Cheruvu',at:[-818,-303],bankRange:5.5,detailRange:[83,232],colors:lakeColors},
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
