import type {CitySite} from './city-site-places';

export type FuelKey=`fuel:${string}`;
export type FuelPlot=[id:string,brand:'bp'|'ioc'|'shell'|'hp',x:number,z:number,turn:number,width:number,depth:number];

// Named fuel footprints from the building tiles. The fitted pads leave the
// mapped access lanes open, even where a service road cuts across the roof.
export const fuelPlots:FuelPlot[]=[
  ['4e9af905-d11f-46ab-847d-94bd3ced6e37','bp',-381.6,-346.34,-1.2194,3.95,2.51],
  ['84d2cc16-20c6-448b-acb1-b8b3f81ee760','shell',-236.13,-360.39,0.2794,4,3],
  ['9556c6a5-e98a-421f-81c2-3cf82356a54e','bp',-532.86,-236.66,-0.9073,3.31,2.55],
  ['82212108-9da0-4cd2-b493-e36597e4f7af','hp',-1056.3,-363.61,5.3773,1.75,1.02],
  ['989344ca-e51e-4ede-8d8c-662baaf05ca3','ioc',-1180.3,-937.9,-0.4834,2.04,1.45],
  ['a173004c-0ce5-4ab7-a31c-b006dbb41fc5','ioc',-1665.55,-1104.11,3.629,1.88,1.85],
  ['9fa04fe4-99e5-4eab-92e5-fe28d1c5efef','hp',91.78,-650.07,-2.4127,0.85,0.84],
  ['2874d53b-9fb5-4205-b7f1-939e0e6b304e','bp',499.35,-280,0.545,1.43,1.28],
  ['5932b36a-a298-4aad-a6ce-c79ed008c6bc','ioc',488.73,120.16,-1.5464,1.57,1.57],
  ['87b4be4c-2f9e-44b2-aec1-5d0ca5e0eb4f','bp',875.06,696.74,3.937,2.13,1.34],
  ['b585dd77-a24b-40c9-b1d4-a82c8cf67b0d','bp',1058.7,-804.3,-1.4098,3.02,0.97],
  ['0e6221ec-9fd5-437d-a852-1d62a68cf148','ioc',1529.43,-77.1,4.4227,2.55,1.04],
];

export const fuelSites:CitySite[]=fuelPlots.map(([id,,x,z,turn,w,d])=>{
  const dx=(Math.abs(Math.cos(turn))*w+Math.abs(Math.sin(turn))*d)/2;
  const dz=(Math.abs(Math.sin(turn))*w+Math.abs(Math.cos(turn))*d)/2;
  return {key:`fuel:${id}`,id:'fuel-'+id,name:'',category:'Fuel station',fact:'',
    center:[x,z],span:14,angle:-turn,lift:.35,radius:5,detailSpan:[51,123],
    clearTrees:[x-dx,z-dz,x+dx,z+dz],footprintIds:[id],footprintHeights:[.64]};
});
