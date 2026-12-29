import type { CitySite } from './city-site-places';
import index from './kbr-se-index.json';

export type KbrSouthEastKey = `kbr-se:${keyof typeof index}`;

export const kbrSouthEastSites:CitySite[]=Object.entries(index).map(([id,item])=>{
  const {name,category,fact,center,angle,radius,height,fp}=item;
  return {
    key:`kbr-se:${id as keyof typeof index}`,id,name,category:'Banjara Hills · '+category,fact,
    center:[center[0],center[1]],angle,polar:1.05,radius,span:Math.max(7,radius*3.55),
    lift:height+.21,importance:2,labelSpan:Math.min(94,radius*23),
    footprintIds:[fp],footprintHeights:[height],aliases:'aliases' in item?item.aliases:undefined,
  };
});
