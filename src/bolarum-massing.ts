import type { Building } from './region';
import type { MapPoint } from './transit-data';
import alwalFootprints from './alwal-footprints.json';

const center:MapPoint=[622.84,-1243.64];
const angle=-.088;
const local=([u,v]:MapPoint):MapPoint=>[center[0]+u*Math.cos(angle)+v*Math.sin(angle),center[1]-u*Math.sin(angle)+v*Math.cos(angle)];
const nave:MapPoint[]=[
  [-1.24,-2.46],[1.24,-2.46],[1.24,-1.26],[2.14,-1.26],[2.14,.18],[1.24,.18],[1.24,2.22],
  [-1.24,2.22],[-1.24,.18],[-2.14,.18],[-2.14,-1.26],[-1.24,-1.26],[-1.24,-2.46],
];
const tower:MapPoint[]=[[-.75,2.22],[.75,2.22],[.75,3.42],[-.75,3.42],[-.75,2.22]];
export const holyTrinityFootprints=['bolarum-holy-trinity-nave','bolarum-holy-trinity-tower'];
export const retiredBolarumFootprints=alwalFootprints.holy;
export const bolarumMassing:{tilePoint:MapPoint;building:Building}[]=[
  {tilePoint:center,building:{id:holyTrinityFootprints[0],p:nave.map(local),h:1.1,facadeColor:'#ddd8c4',roofColor:'#ac775d'}},
  {tilePoint:center,building:{id:holyTrinityFootprints[1],p:tower.map(local),h:2.18,facadeColor:'#e6e1cf',roofColor:'#e1dcc9'}},
];
