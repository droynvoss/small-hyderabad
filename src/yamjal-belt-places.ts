import type { CitySite } from './city-site-places';
import survey from './yamjal-belt-index.json';

type Area=keyof typeof survey;
export type YamjalBeltKey=`yamjal-belt:${Area}`;

// OSM points identify these occupants. Keep the remaining grouped roofs
// geographically descriptive until a particular tenant can be placed.
const addresses:Partial<Record<Area,Pick<CitySite,'id'|'category'|'aliases'>>>={
  delhivery:{id:'delhivery-devar-yamjal',category:'Devar Yamjal · Parcel service',aliases:['Delhivery Devaryamjal']},
  brookfield:{id:'brookfield-international-kompally',category:'Kompally · School',aliases:['Brookfield School']},
  ahoy:{id:'ahoy-resto-kompally',category:'Kompally · Restaurant',aliases:['Ahoy Kompally']},
};

export const yamjalBeltSites:CitySite[]=(Object.keys(survey) as Area[]).map((key):CitySite=>{
  const {name,fact,center,pin,span,angle,lift,ids,heights}=survey[key];
  const named=addresses[key];
  return {
    key:`yamjal-belt:${key}`,name,fact,span,angle,lift,
    ...(named??{id:`yamjal-belt-${key}`,category:'Medchal district · Warehousing'}),
    center:[center[0],center[1]],pin:[pin[0],pin[1]],importance:named?2:1,
    footprintIds:ids,footprintHeights:heights,radius:span*.82,
    labelSpan:named?80:Math.min(96,span*1.85),detailSpan:[Math.max(66,span*1.45),Math.max(122,span*2.52)],
  };
});
