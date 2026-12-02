import type { CitySite } from './city-site-places';
import type { Building } from './region';
import type { MapPoint } from './transit-data';

export type HitexApproachKey='hitex-approach:golden-charminar';

export const hitexApproachCenter:MapPoint=[-932.72,-578.75];
export const meydanCenter:MapPoint=[-940.12,-581.88];
export const meydanRoof={width:8.17,depth:2.35,turn:.594};

const mappedGate='5b64f586-51be-46f0-a516-04d842a11ad5';
const mappedExpo='1fcd0f59-bb35-4adb-a317-c955e46100c3';
const correctedExpo='meydan-expo-hall';
export const supersededHitexApproachFootprints=[mappedGate,mappedExpo];

const {width,depth,turn}=meydanRoof,c=Math.cos(turn),s=Math.sin(turn);
const expoRing:MapPoint[]=[[-width/2,-depth/2],[width/2,-depth/2],[width/2,depth/2],[-width/2,depth/2]]
  .map(([u,v])=>[meydanCenter[0]+c*u-s*v,meydanCenter[1]+s*u+c*v]);
export const hitexApproachMassing:{tilePoint:MapPoint;building:Building}[]=[
  {tilePoint:meydanCenter,building:{id:correctedExpo,p:expoRing,h:.67,facadeColor:'#aaa696',
    roofColor:'#e4dfd2',roofShape:'gabled'}},
];

export const hitexApproachSites:CitySite[]=[{
  key:'hitex-approach:golden-charminar',id:'hitex-golden-charminar',name:'Golden Charminar',
  category:'Kothaguda · HITEX Road gateway',center:hitexApproachCenter,span:20,angle:.57,lift:1.27,radius:12,
  importance:4,detailSpan:[75,152],labelSpan:140,labelRequiresModel:true,clearTrees:[-935.08,-580.39,-930.38,-576.93],
  fact:'This modern interpretation of the Charminar spans HITEX Road. The gold towers have blue collars and tiled pedestals.',
  aliases:['HITEX Golden Charminar','HITEX Arch','Charminar Gate','HITEX Charminar','Meydan Expo Center'],
  footprintIds:[correctedExpo],footprintHeights:[.62],
}];
