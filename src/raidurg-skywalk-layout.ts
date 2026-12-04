import type { MapPoint } from './transit-data';
import type { Point3 } from './site-model-kit';

export const mindspaceDeckWidth=.35;
export const mindspaceCanopyHeight=.31;
export const raidurgSkywalkFootprints=[
  // The concourse landing and canopy were also imported as standalone buildings.
  'fdbb7242-d1fa-4090-8376-d233fa284a19',
  'd8c82d05-ba11-471a-9824-e15307733b26',
  '21aa5b97-df77-47ef-aa68-747457ced685',
];

type Ground=(x:number,z:number)=>number;
type Junction={center:MapPoint;radius:number};
export type DeckRun={points:Point3[];portals?:Point3[];roof:'station'|'sails'};
type Pier={deck:Point3;foot:MapPoint};
const stationAnchor:MapPoint=[-932.4,-413.9];
const south:Junction={center:[-909.45,-392.63],radius:2.89};
const north:Junction={center:[-898.66,-410.88],radius:2.67};
const divisions=60;
const stationCurve:MapPoint[]=[
  [-931.6,-408.24],[-931.32,-407.39],[-930.10,-407.32],[-929.36,-407.30],
  [-929.10,-407.13],[-929.11,-406.53],[-928.94,-405.95],[-928.53,-405.34],
  [-927.82,-404.48],[-927.06,-403.88],[-926.45,-403.53],
];
const roadside:MapPoint[]=[
  [-926.45,-403.53],[-925.77,-403.39],[-924.02,-403.14],[-922.47,-402.58],
  [-920.90,-401.76],[-919.02,-400.82],[-917.18,-399.97],[-915.25,-399.00],
  [-913.45,-397.78],[-912.20,-396.60],[-911.01,-395.64],
];
const campusRoad:MapPoint[]=[
  [-907.62,-396.99],[-906.49,-398.65],[-905.56,-400.21],[-904.99,-401.38],
  [-903.82,-403.13],[-902.68,-405.12],[-901.39,-407.32],
];
const eastLanding:MapPoint=[-894.87,-413.04];
const southLanding:MapPoint=[-906.91,-389.89];

function orbit({center:[x,z],radius}:Junction,index:number,y:number):Point3 {
  const angle=index/divisions*Math.PI*2;
  return [x+Math.cos(angle)*radius,y,z+Math.sin(angle)*radius];
}
const mapPoint=([x,,z]:Point3):MapPoint=>[x,z];

function grade(points:MapPoint[],start:number,end:number):Point3[] {
  const distances=points.reduce<number[]>((values,[x,z],i)=>{
    if(i)values.push(values[i-1]+Math.hypot(x-points[i-1][0],z-points[i-1][1]));
    return values;
  },[0]);
  const length=distances.at(-1)!;
  return points.map(([x,z],i)=>[x,start+(end-start)*(distances[i]/length),z]);
}

export function mindspaceLayout(ground:Ground) {
  const stationY=ground(...stationAnchor)+.94;
  const southY=ground(...south.center)+1.18,northY=ground(...north.center)+1.10;
  const bendY=stationY-.23;
  const southEntry=orbit(south,40,southY),southSpine=orbit(south,49,southY),southExit=orbit(south,12,southY);
  const northSpine=orbit(north,21,northY),northExit=orbit(north,52,northY);
  const station=grade(stationCurve,stationY,bendY);
  const approach=grade([...roadside,mapPoint(southEntry)],bendY,southY);
  const spine=grade([mapPoint(southSpine),...campusRoad,mapPoint(northSpine)],southY,northY);
  const east=grade([mapPoint(northExit),[-896.53,-413.08],eastLanding],northY,northY);
  const southeast=grade([mapPoint(southExit),[-907.95,-390.02],southLanding],southY,southY-.04);
  const southOrbit=Array.from({length:divisions+1},(_,i)=>orbit(south,i,southY));
  const northOrbit=Array.from({length:divisions+1},(_,i)=>orbit(north,i,northY));
  const runs:DeckRun[]=[
    {points:station,roof:'station'},
    {points:approach,roof:'sails'},
    {points:southOrbit,portals:[southEntry,southSpine,southExit],roof:'sails'},
    {points:spine,roof:'sails'},
    {points:northOrbit,portals:[northSpine,northExit],roof:'sails'},
    {points:east,roof:'station'},
    {points:southeast,roof:'station'},
  ];
  const footing:(deck:Point3,foot?:MapPoint)=>Pier=(deck,foot=mapPoint(deck))=>({deck,foot});
  const supports=[
    footing(station[2]),footing(station[5],[-928.90,-406.53]),
    footing(approach[2],[-924.10,-402.95]),footing(approach[5],[-918.94,-400.63]),
    footing(approach[7],[-915.25,-399.21]),footing(approach[9],[-912.20,-396.39]),
    footing(southOrbit[0],[-906.64,-392.44]),footing(southOrbit[16],[-909.75,-389.76]),
    footing(southOrbit[32],[-912.20,-393.42]),footing(spine[2],[-906.83,-398.65]),
    footing(spine[4],[-905.18,-401.30]),footing(spine[6],[-903.02,-405.12]),
    footing(northOrbit[0],[-895.80,-410.42]),footing(northOrbit[16],[-898.27,-408.22]),
    footing(northOrbit[34],[-901.10,-411.97]),footing(east.at(-1)!),
    footing(southeast.at(-1)!,[-906.91,-389.55]),
  ];
  const landings=[
    {...footing(east.at(-1)!,[-894.87,-414.19]),lift:[-894.68,-413.10] as MapPoint},
    {...footing(southeast.at(-1)!,[-907.92,-390.16]),lift:[-907.06,-389.53] as MapPoint},
  ];
  const highlight=[...station,...approach.slice(1),...southOrbit.slice(41,50),
    ...spine.slice(1),...northOrbit.slice(0,21).reverse(),...northOrbit.slice(52,60).reverse(),...east.slice(1)];
  return {runs,supports,highlight,landings,islands:[south.center,north.center]};
}
