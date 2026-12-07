import type { MapPoint } from './transit-data';

// Footprints registered against the AKTC conservation plan and the visible aerial rims.
export const qutbBaolis:{center:MapPoint;angle:number;length:number;width:number;depth:number;style:'arcade'|'rock'}[]=[
  {center:[-730.64,112.24],angle:.04,length:2.38,width:2.64,depth:1.02,style:'arcade'},
  {center:[-743.38,103.96],angle:.03,length:1.26,width:1.43,depth:.77,style:'rock'},
  {center:[-718.06,106.47],angle:.02,length:1.66,width:2.05,depth:.73,style:'rock'},
  {center:[-763.40,117.44],angle:.07,length:1.91,width:1.77,depth:.83,style:'rock'},
  // Bagh Baoli, registered to the eastern parking precinct in the 2025 conservation plan.
  {center:[-693.55,115.11],angle:.09,length:1.12,width:1.19,depth:.26,style:'rock'},
];
