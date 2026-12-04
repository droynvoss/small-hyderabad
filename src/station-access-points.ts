import type { MapPoint } from './transit-data';

export const stationAccessIds=['metro-ameerpet','metro-nampally','metro-lakdi-ka-pul','rail-lakdi-ka-pul',
  'rail-hyderabad-deccan-nampally','metro-mahatma-gandhi-bus-station','metro-l-b-nagar','metro-uppal','rail-secunderabad-junction'] as const;
export type StationAccessId = typeof stationAccessIds[number];
export function stationAccessIdFor(placeId?:string) {
  const stationId=placeId==='mahatma-gandhi-bus-station'?'metro-mahatma-gandhi-bus-station':placeId;
  return stationAccessIds.find(id=>id===stationId);
}

type AccessPoint = [x:number,z:number,height:number];
type Walkway={ kind:'walkway'; points:AccessPoint[]; levelAt?:MapPoint[]; roof?:number };
export type StationAccessGeometry =
  | { kind:'pins'|'entrances'; points:AccessPoint[] }
  | Walkway
  | { kind:'platforms'; lines:string[] };

type Entrance={ lift:MapPoint; stairs:MapPoint };
export const ameerpetEntrances:Entrance[]=[
  {lift:[-215.3524,-335.9192],stairs:[-214.0493,-333.0305]},
  {lift:[-219.6163,-342.4815],stairs:[-221.2624,-345.8067]},
  {lift:[-216.1669,-345.5184],stairs:[-217.6962,-348.2668]},
  {lift:[-212.0803,-338.7701],stairs:[-213.6287,-341.4385]},
];
export const mgbsEntrances:Entrance[]=[
  {lift:[211.0629,285.4022],stairs:[208.9814,285.056]},
  {lift:[243.9148,296.6956],stairs:[245.0289,298.8018]},
];
export const rathifileEntrance:Entrance={lift:[427.7683,-330.2074],stairs:[427.4561,-330.6649]};

export const lbNagarArms={
  A:{stairs:[882.9883,622.294],lift:[882.3132,620.636]},
  B:{stairs:[875.7711,612.7319]},
  C:{stairs:[880.2807,609.3282],lift:[880.9558,610.9861]},
  D:{stairs:[888.9648,618.5097]},
} satisfies Record<'A'|'B'|'C'|'D',{stairs:MapPoint;lift?:MapPoint}>;
export const lbNagarDmartWalk:Walkway={kind:'walkway',points:[
  [878.047,616.229,.126],[877.549,616.171,.126],[875.653,615.948,.126],
  [875.313,615.872,.126],[875.016,615.833,.126],
]};

export const westMgbsSkywalk:Walkway={kind:'walkway',levelAt:[[218.69,279.75]],roof:.48,points:[
  [208.07,285.16,.94],[211.26,284.66,.94],[212.06,283.45,.94],[212.75,282.94,.94],[218.69,279.75,.94],
]};
export const westMgbsFootpath:Walkway={kind:'walkway',points:[
  [204.789,286.267,.125],[205.813,285.914,.125],[206.779,285.751,.125],[208.066,285.164,.125],
]};
export const rathifileSkywalk:Walkway={kind:'walkway',levelAt:[[429.4183,-341.8725]],roof:.48,points:[
  [430.43,-335.63,.94],[430.55,-334.72,.94],[429.82,-334.32,.94],[428.86,-333.92,.94],
  [428.67,-333.58,.94],[428.62,-331.22,.94],[428.39,-330.78,.94],[427.76,-330.48,.94],
]};

export function accessWalkPoints(walk:Walkway,ground:(x:number,z:number)=>number):[x:number,y:number,z:number][] {
  const level=walk.levelAt&&Math.max(...walk.levelAt.map(point=>ground(...point)));
  return walk.points.map(([x,z,height])=>[x,(level??ground(x,z))+height,z]);
}
