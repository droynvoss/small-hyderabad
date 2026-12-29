import type { CitySite } from './city-site-places';
import index from './local-halls-index.json';

export type LocalHallKey = `local-hall:${string}`;

const kinds:Record<string,string>={
  library:'Library', civic:'Community hall', market:'Textile market', hotel:'Hotel',
  theatre:'Cinema', bank:'Bank', clinic:'Hospital', post:'Post office', public:'Police station',
  club:'Club', modern:'Convention centre', pleats:'Wedding venue', regency:'Wedding venue',
};

export const localHallSites:CitySite[]=Object.entries(index).map(([id,entry]):CitySite=>{
  const {name,area,fact,style,center:[x,z],angle,radius,height,footprint}=entry;
  const kind=kinds[style]??(name.includes('Club')?'Club':'Function hall');
  const span=Math.max(6.5,2.45*radius,4.3*height);
  return {
    key:`local-hall:${id}`,id,name,category:area+' · '+kind,fact,center:[x,z],
    span,angle:entry.focus[4]??angle,polar:Math.atan(Math.SQRT2),lift:height+.12,radius,
    labelSpan:Math.max(19,span*2.2),detailSpan:[Math.max(24,span*2.3),Math.max(38,span*3.1)],
    footprintIds:[footprint],footprintHeights:[height],
  };
});
