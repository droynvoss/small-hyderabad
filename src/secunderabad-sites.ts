import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import type { SecunderabadContext } from './secunderabad-additions';
import index from './secunderabad-index.json';

type LandmarkKey = 'nilayam'|'bhavan'|'john'|'clock'|'monda';
type BlockKey = '0'|'1'|'2'|'3';
export type SecunderabadKey = `secunderabad:${LandmarkKey|BlockKey|SecunderabadContext}`;

export const secunderabadOverview = {
  center:[414,-375] as MapPoint, span:124, angle:.24,
};

const landmarks: [LandmarkKey,string,string,MapPoint,number,number,number,string,string[]][] = [
  ['nilayam','rail-nilayam','Rail Nilayam',[484.2,-378.7],25,-1.28,3.4,
    'South Central Railway’s zonal headquarters displays Sir Alec on its forecourt. The Kitson-built steam locomotive ran on the Barsi Light Railway.',
    ['South Central Railway headquarters','Sir Alec locomotive','SCR HQ']],
  ['bhavan','hyderabad-bhavan','Hyderabad Bhavan',[456.77,-376.41],12,2.36,1.63,
    'South Central Railway’s Hyderabad Division offices display YP 2508, a 4-6-2 metre-gauge steam locomotive that finished its working life at Ratlam.',
    ['Hyderabad Division railway headquarters','DRM Hyderabad office']],
  ['john','st-john-baptist-secunderabad','St. John’s Church',[439.88,-419.80],15,-.51,2.19,
    'The Church of St. John the Baptist was established in 1813 for the cantonment. Its white cruciform nave has arched windows and a Rangoon teak roof.',
    ["St John's Church Secunderabad","St John the Baptist Church","CSI St Johns Church"]],
  ['clock','secunderabad-clock-tower','Secunderabad Clock Tower',[356.35,-399.65],15,-.41,4.0,
    'The four-faced clock stands in a garden near the YMCA junction. A white belfry crowns the stone shaft.',
    ['Clock Tower Park','Secunderabad Clocktower','YMCA Clock Tower']],
  ['monda','monda-market','Monda Market',[329.36,-331.65],24,-3.00,1.15,
    'Produce stalls under blue and yellow tarps line narrow lanes beside the market halls. The pale Art Deco clock above Jagadish Stores faces Market Street near Maruthi Veedhi.',
    ['Maruthi Veedhi clock','Monda Market Clock Tower','Monda Vegetable Market','Mondamarket','Jagadish Stores']],
];

export const secunderabadSites=landmarks.map(([key,id,name,center,span,angle,lift,fact,aliases]):CitySite=>{
  const parts=key==='clock'?[]:index[key];
  return {key:`secunderabad:${key}`,id,name,center,span,angle,lift,fact,aliases,
    category:`Secunderabad · ${key==='monda'?'Market':key==='clock'?'Clock tower':key==='john'?'Church':'Railway heritage'}`,
    radius:key==='nilayam'?16:key==='monda'?18:8,
    detailSpan:key==='nilayam'?[182,285]:key==='clock'?[167,268]:[132,201],
    importance:key==='nilayam'||key==='clock'||key==='monda'?4:undefined,
    labelSpan:key==='nilayam'?425:key==='clock'?395:key==='monda'?435:undefined,
    clearTrees:key==='bhavan'?[449.6,-387.55,468.9,-368.8]
      :key==='nilayam'?[473,-390.4,497.6,-365.7]
      :key==='john'?[435.34,-422.57,444.26,-416.4]
      :key==='clock'?[349.2,-406.6,358.8,-395.3]:undefined,
    footprintIds:parts.map(part=>part.id),footprintHeights:parts.map(part=>part.h)};
});
