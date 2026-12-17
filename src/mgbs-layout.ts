import type { Point3 } from './site-model-kit';
import type { MapPoint } from './transit-data';

type Ground=(x:number,z:number)=>number;
export const mgbsStationId='metro-mahatma-gandhi-bus-station';
export const mgbsEntrances=[
  {lift:[211.0629,285.4022],stairs:[208.9814,285.056]},
  {lift:[243.9148,296.6956],stairs:[245.0289,298.8018]},
] satisfies {lift:MapPoint;stairs:MapPoint}[];

export const mgbsCanopyHeight=.37;
// The eastern gallery follows the south side of the Red Line approach over the channel.
// Join the outer edge of the concourse, keeping the roof out of both track beds.
const east:MapPoint[]=[[225.96,284.65],[227.76,287.41],[229.46,289.69],[232.03,291.12],
  [236.22,293.43],[239.05,295.36],[242.52,297.49],[243.32,297.49],[244.47,298.47]];
const west:MapPoint[]=[[218.96,279.63],[212.75,282.94],[212.06,283.45],[211.26,284.66],[208.31,285.10]];
const busLink:MapPoint[]=[[211.01,284.63],[210.87,286.12],[210.58,287.80],[209.35,289.08],[208.13,290.06]];

export const mgbsTerminalWalk:MapPoint[]=[[208.13,290.06],[207.63,290.31],[206.71,291.21],[205.38,292.52]];
export const mgbsChaderghatWalk:MapPoint[]=[[245.07,298.95],[245.29,299.69],[245.45,300.58],[245.36,302.64],[245.35,304.34]];
export const mgbsWestApproach:MapPoint[]=[[205,286.19],[206.78,285.75],[208.07,285.22]];
export const parkApproach:MapPoint[]=[[194.93,314.86],[194.1,315.00],[193.17,315.58],[192.73,316.74],[193.24,317.94],[194.44,319.09]];
export const parkWalks:MapPoint[][]=[
  [[194.44,319.09],[193.46,320.36],[191.97,322.97],[189.08,325.28],[186.64,326.69],[183.66,327.58],[181.29,325.75],[180.72,323.86],[182.77,321.77],[185.56,320.06],[189.56,318.86],[191.14,319.43],[192.92,320.79],[194.44,319.09]],
  [[186.64,326.69],[185.73,328.54],[187.06,329.42],[190.72,329.34],[194.02,327.71],[195.21,325.71],[194.63,324.32],[192.93,323.55],[191.97,322.97]],
  [[193.46,320.36],[196.18,317.53],[198.46,316.39],[201.65,316.52],[203.18,318.12],[202.80,320.29],[200.74,321.68],[197.94,322.61],[195.85,321.54],[193.46,320.36]],
];

function graded(points:MapPoint[],start:number,end:number):Point3[]{
  const lengths=[0];
  for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  const length=lengths.at(-1)!;
  return points.map(([x,z],i)=>[x,start+(end-start)*lengths[i]/length,z]);
}

export function mgbsSkywalks(ground:Ground){
  const concourse=ground(221.5088,282.6276)+.91;
  const armA=ground(...mgbsEntrances[0].stairs)+.82,armB=ground(...mgbsEntrances[1].stairs)+.67;
  const western=graded(west,concourse,armA);
  const eastern=graded(east,concourse+.015,armB);
  const junction=western[3][1];
  const terminal=graded(busLink,junction,ground(...busLink.at(-1)!)+.21);
  return {western,eastern,terminal};
}

export const mgbsPavilions=[
  // The Arm B stair canopy is tagged as a standalone building in the base map.
  '0c6753c2-343c-4e44-b59a-20b9a0015319',
];

export const mgbsApron:MapPoint[]=[
  [204.19,285.83],[208.04,285.30],[212.23,283.95],[215.3,282.48],[218.1,285.1],
  [222.98,290.07],[225.87,293.35],[226.2,294.7],[224.65,298.04],[220.60,302.80],
  [216.22,308.25],[208.34,315.85],[200.27,314.67],[194.35,313.73],[192.76,311.65],
  [192.75,304.54],[197.19,298.3],[200.81,293.00],
];

export const mgbsOutdoorBays=Array.from({length:18},(_,i)=>{
  const u=-9+i*.795,v=9.44-Math.max(0,u+8)*.152;
  const c=Math.cos(.691),s=Math.sin(.691);
  return {u,v,p:[208+c*u-s*v,300+s*u+c*v] as MapPoint};
});
