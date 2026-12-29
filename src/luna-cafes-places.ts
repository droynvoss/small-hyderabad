import type { CitySite } from './city-site-places';

const shops={
  spero:{
    name:'Spero Patisserie & Boulangerie',aliases:['Speró','Spero Patisserie','Spero Bakery'],category:'Patisserie',
    center:[-538.71,-235.78],angle:2.13,footprintIds:['4ebc5fcf-c61d-48ab-a224-f94b4d0e5ef8'],footprintHeights:[1.26],
    fact:'Chef Priya Bhoopal’s patisserie is on Road No. 63A, opposite Travancore Ayurveda.',
  },
  panifico:{
    name:'Panifico Sourdough Craft Cafe',aliases:['Panifico','Panifico Bakery'],category:'Sourdough bakery',
    center:[-568.797,-238.299],angle:-1.16,footprintIds:['821d376f-3c2b-4e92-b159-4cc65747ab1e'],footprintHeights:[.93],
    fact:'Panifico bakes sourdough at Plot 1310-A on Road No. 66 in Journalist Colony.',
  },
  sage:{
    name:'SAGE Farm Cafe',aliases:['Sage Farm Café','Sage Farm to Table'],category:'Farm café',
    center:[-564.682,-268.203],angle:-.44,footprintIds:['d4e632dd-c79a-48a7-8d62-2db2e0104b07'],footprintHeights:[1.25],
    fact:'The café serves produce grown on SAGE’s farm in Shankarpally.',
  },
  ariko:{
    name:'Ariko Cafe',aliases:['Ariko Gelato','Ariko Café'],category:'Café and gelateria',
    center:[-557.815,-208.769],angle:.92,footprintIds:['3a6256b0-4e67-49aa-b9d6-836c9a8b84f4'],footprintHeights:[2],
    fact:'Ariko serves house-baked bagels and gelato across from KBR Park on Road No. 1.',
  },
  vanlavino:{
    name:'Van Lavino Cafe & Patisserie',aliases:['Van Lavino Jubilee Hills','Van Lavino'],category:'Patisserie',
    center:[-582.755,-270.182],angle:2.18,footprintIds:['46406d2e-eb47-491a-8ff8-3b0a5db26c22'],footprintHeights:[2.08],
    fact:'The Road No. 36 branch of Van Lavino occupies Shop 4 at SL Jubilee.',
  },
} satisfies Record<string,Pick<CitySite,'name'|'category'|'aliases'|'center'|'footprintIds'|'footprintHeights'|'angle'|'fact'>>;

export type LunaCafeKey=`luna-cafes:${keyof typeof shops}`;

export const lunaCafeSites:CitySite[]=(Object.keys(shops) as (keyof typeof shops)[]).map(id=>{
  const shop=shops[id];
  return {...shop,key:`luna-cafes:${id}`,id:id+'-jubilee-hills',category:'Jubilee Hills · '+shop.category,
    lift:shop.footprintHeights[0]+.14,span:shop.footprintHeights[0]>=2?6.3:5.3,radius:3.2,
    clearTrees:id==='ariko'?[-557.66,-208.72,-555.28,-206.51]:undefined,
    importance:3,labelSpan:84,detailSpan:[44,86],labelRequiresModel:false};
});
