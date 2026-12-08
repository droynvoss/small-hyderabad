import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import { waterfront } from './city-site-footprint-index.json';

type Landmark=keyof typeof waterfront|'pvStatue';
export type WaterfrontKey=`waterfront:${Landmark}`;

function place(key:Landmark,id:string,name:string,category:string,center:MapPoint,span:number,angle:number,
  lift:number,radius:number,fact:string,extra:Partial<CitySite>):CitySite {
  return {key:`waterfront:${key}`,id,name,category,center,span,angle,lift,radius,fact,
    importance:4,detailSpan:[67,132],labelSpan:155,polar:.90,
    footprintIds:key==='pvStatue'?[]:waterfront[key],...extra};
}

export const waterfrontSites=[
  place('prasads','prasads-multiplex','Prasads Multiplex','NTR Gardens · Cinema',[8.8,-86.9],22,-2.27,3.8,9,
    'The lakefront multiplex opened in 2003. Its former IMAX auditorium is now home to Prasads’ PCX screen.',{
      pin:[7.8,-87.2],importance:5,detailSpan:[118,185],labelSpan:175,labelRequiresModel:true,
      aliases:['Prasads Theatre','Prasads IMAX','Prasads PCX','Prasad Multiplex','Prasadz','IMAX Hyderabad'],
      clearTrees:[3.55,-92.95,13.7,-78.05],footprintHeights:[3.50,.98]}),
  place('ntrGhat','ntr-ghat','NTR Ghat','NTR Marg · Memorial',[55.72,-79.82],23,2.31,2.49,9,
    'The memorial to actor and former chief minister N. T. Rama Rao stands beside NTR Gardens. A crown-shaped canopy rises over his samadhi.',{
      importance:5,labelSpan:153,detailSpan:[91,158],clearTrees:[51.15,-85.60,62.80,-75.68],
      aliases:['NTR Memorial','NTR Samadhi','N T Rama Rao Memorial'],footprintHeights:[.27,.36]}),
  place('ravindra','ravindra-bharathi','Ravindra Bharathi','Lakdikapul · Auditorium',[21.87,19.61],17,.77,.92,12,
    'The cultural auditorium opened in 1961, the centenary year of Rabindranath Tagore’s birth. Mohammad Fayazuddin designed the building.',{
      pin:[21.27,18.65],labelSpan:149,clearTrees:[17.10,14.20,26.3,21.95],
      footprintIds:[...waterfront.ravindra,'80089592-c88c-47d4-9f22-91c4d3bae184'],
      aliases:['Ravindra Bharati','Ravindra Bharathi Auditorium','Rabindra Bharati Hyderabad'],footprintHeights:[1.91,.16,.40]}),
  place('pvStatue','pv-narasimha-rao-statue','P. V. Narasimha Rao Statue','Necklace Rotary · Monument',[14.63,-112.44],14,-.48,.92,4,
    'The bronze statue at Necklace Rotary was unveiled in 2021 for the former prime minister’s birth centenary.',{
      importance:3,detailSpan:[44,89],labelSpan:99,clearTrees:[13.38,-113.91,16.11,-110.90],
      aliases:['PV Narasimha Rao Statue','PVNR Statue','P V Narasimha Rao Necklace Rotary']}),
  place('peoplesPlaza','peoples-plaza','People’s Plaza','Necklace Road · Lakefront plaza',[8.65,-156.58],30,-1.70,1.0,13,
    'HMDA’s open-air events venue on Necklace Road hosts the city’s lakefront gatherings and exhibitions. The Love Hyderabad sculpture is beside the plaza.',{
      pin:[8.67,-157.8],clearTrees:[4.30,-164.60,12.68,-148.20],aliases:['Peoples Plaza','People\'s Plaza','Love Hyderabad Sculpture','Love Hyd Necklace Road'],
      footprintHeights:[.52,.31,.38]}),
];
