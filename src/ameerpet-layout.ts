import { ameerpetEntrances } from './station-access-points';
import type { MapPoint } from './transit-data';

const origin:MapPoint=[-215.1903,-339.5435],bearing=.5228;
const c=Math.cos(bearing),s=Math.sin(bearing);
export const ameerpetPoint=(u:number,v:number):MapPoint=>[origin[0]+c*u+s*v,origin[1]-s*u+c*v];
export const ameerpetLocal=([x,z]:MapPoint):MapPoint=>[(x-origin[0])*c-(z-origin[1])*s,(x-origin[0])*s+(z-origin[1])*c];

export const ameerpetArms=ameerpetEntrances.map(({lift,stairs},index)=>{
  const [u,v]=ameerpetLocal(stairs),[lu,lv]=ameerpetLocal(lift);
  const d=Math.sign(lv-v),side=Math.sign(u),head=lv-d*.34;
  return {label:'ABCD'[index],lift,stairs,u,v,lu,lv,head,side,d};
});

type Path={points:MapPoint[];width:number};
const path=(width:number,local:MapPoint[]):Path=>({width,points:local.map(([u,v])=>ameerpetPoint(u,v))});

export const ameerpetWalks={
  maitrivanam:[
    path(.34,[[2.19,-8.84],[2.17,-10.18],[2.1,-11.25],[2.13,-12.86]]),
    path(.38,[[3.65,-14.85],[4.47,-14.55],[5.27,-14.54]]),
    path(.44,[[3.02,-16.83],[3.35,-16.2],[4.10,-16.08],[5.01,-15.97],[5.35,-16.01]]),
  ],
  sarathi:[
    path(.43,[[-2.16,-8.48],[-2.28,-10.1],[-2.31,-12.3],[-2.35,-14.85]]),
    path(.48,[[-2.38,-16.7],[-2.95,-17.94],[-3.63,-19.38],[-4.43,-20.64],[-5.12,-21.56]]),
  ],
  bus:[
    path(.37,[[2.26,-.9],[2.27,-1.91],[2.2,-2.2]]),
    path(.37,[[2.26,.12],[2.32,1.8],[2.34,4.24],[2.29,5.38]]),
  ],
  frontage:[
    path(.42,[[-2.29,-2.83],[-2.13,-1.42],[-2.13,1.74],[-2.08,3.08],[-2.23,6.18]]),
    path(.44,[[-3.07,-4.43],[-4.83,-3.1],[-6.7,-3.45],[-7.94,-4.04]]),
    path(.36,[[3.04,3.11],[2.93,4.51],[3.18,4.95],[4.02,5.17]]),
  ],
};

export const ameerpetStationFootprints=[
  'a444d8d0-9c24-4dcd-976f-987846101483',
  'f91f5406-779e-4828-9d20-c72335ab9227',
  '9e514939-361e-44c3-85eb-c16519ec6b5c',
  '3b06a3d4-3124-4749-a804-6c72beed7326',
  '3fa9164e-e29b-48eb-a619-c547344d0598',
  'bfb37ed6-57b3-4e40-b86f-4ef6a0a639b5',
  '4f4181e1-e08f-4e48-95a9-4a6b4eed0c35',
];
