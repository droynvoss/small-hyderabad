import type { MapPoint } from './transit-data';
import type { Ring } from './site-model-kit';

// The two fronts share a setback on the parking side of the park rail.
export const reflowPoint:MapPoint=[72.97533,-57.26078];
export const reflowTurn=.20;
// Shared end of the parking-side pavement and the park's north return.
export const apronCorner:MapPoint=[71.29,-59.99];
export const apronBend:MapPoint=[72.7,-59.68];
export const chaiPoint:MapPoint=[reflowPoint[0]+Math.sin(reflowTurn),reflowPoint[1]+Math.cos(reflowTurn)];

export const lumbiniPool:MapPoint=[86.65,-55.85];
export const lumbiniWalk:Ring=[
  [75.13,-59.11],[75.45,-59.11],[77.04,-57.7],[78.26,-57.24],[78.72,-57.11],[79.55,-57.15],[80.98,-57.9],
  [83.73,-59.9],[86.12,-61.71],[86.64,-61.83],[87.42,-61.6],[88.17,-61.18],[89.63,-59.53],[90.76,-58.4],
  [91.52,-56.74],[92.14,-55.08],[92.49,-52.96],[93.02,-49.58],
];
export const lumbiniLanding:Ring=[
  [84.45,-61.63],[84.82,-62],[85.89,-62.6],[86.9,-62.97],[87.41,-63.14],[88.73,-62.95],[89.1,-62.73],
];
export const lumbiniPiers:Ring[]=[
  [[84.82,-62],[84.74,-62.49],[84.35,-66.4]],[[89.10,-62.73],[89.52,-63.05],[89.06,-66.87]],
];
export const lumbiniFerryBerth:MapPoint=[85.13,-67.30];
export const gibraltarFerryBerth:MapPoint=[111.57,-117.57];
export const lumbiniEntryPath:Ring=[
  [75.05,-50.83],[75.54,-50.83],[76.51,-50.91],[77.26,-51.30],[78.02,-51.78],[78.51,-52.4],
  [80.38,-53.2],[80.86,-54.42],[80.98,-57.9],
];

// The pavilion walk and the south walk form a continuous perimeter circuit.
// Keep the pedestrian routes and the clearance checks on these same points.
export const pavilionWalk:Ring=[
  lumbiniEntryPath[3],[75.66,-53.1],[75.51,-57.26],[73.66,-60.28],[72.76,-63.65],
  [74.46,-62.8],[75.38,-61.58],[76.06,-60.56],[79.57,-59.36],[81.8,-59.48],lumbiniWalk[7],
];
export const southWalk:Ring=[
  lumbiniEntryPath[5],[79.15,-50.54],[80.14,-49.1],[81.41,-48.55],[85,-48.26],
  [89.06,-48.32],[91.86,-48.7],lumbiniWalk[17],
];
// The internal path stays east of the rail separating it from the public walk.
export const groveWalk:Ring=[
  pavilionWalk[1],[74.95,-53.91],[74.74,-54.56],[74.39,-55.46],[74.06,-57.2],
  [73.71,-58.54],[72.99,-59.71],[72.60,-61.12],[72.76,-63.65],
];
export const playCourtWalk:Ring=[
  pavilionWalk[1],[76.5,-53.38],[77.62,-53.12],[78.12,-53.12],[78.83,-53.35],
  [79.43,-53.53],[79.93,-53.65],lumbiniEntryPath[6],
];
export const gardenWalks:Ring[]=[
  pavilionWalk,southWalk,playCourtWalk,
  [lumbiniEntryPath[2],[76.88,-50.06],[77.53,-49.32],[78.24,-49.29],southWalk[1]],
  [[82.17,-53.06],[84.16,-53.29],[87.82,-53.25],[90.36,-53.11],lumbiniWalk[16]],
  [pavilionWalk[2],lumbiniWalk[2]],
  [lumbiniWalk[0],[74.51,-59.19],pavilionWalk[3]],
  [groveWalk[3],[74.95,-56.25],pavilionWalk[2]],
  [lumbiniEntryPath[6],[82.17,-53.06],[82.15,-56.29],[82.63,-58.19],lumbiniWalk[7]],
  [southWalk[3],[81.61,-50.73],[82.17,-53.06]],
  [lumbiniWalk[7],lumbiniLanding[0]],
  [lumbiniWalk[8],lumbiniLanding[2]],
  [lumbiniWalk[11],lumbiniLanding[5]],
  groveWalk,
];
export const lumbiniFootprints=[
  // Replace the old placeholder blocks at the pavilion, service gate and auditorium.
  'e90fe6a1-e92a-4b3e-93a7-6fcab72acb89','de18017f-6541-4842-8b84-21c937df5cf7',
  '3104b78c-e071-49e5-a76e-46441d5664fc','fb7b85d7-db05-407d-bb4c-319b590fba72',
  '4f82fd9b-9b2d-4ecd-a978-29ef016cb519','4af02bfd-5ab3-42f4-8780-fab8ad1b3d08',
  '549a456d-5724-449b-b69f-8cd3b083a462','ef68065b-0d04-455e-85bb-2305c0e99095',
  'aeaa7d43-3b36-4271-99c4-b4680a9db486','3f9559db-56ed-47ab-8ba9-f8eaed3730c2',
  '2a85df4e-ea5d-4f89-bd5f-e7e695292626','25cb029b-8325-46df-bea4-5a2d09c90726',
  'fa2c90d3-e540-43f3-b790-103ed0b46a30',
  '4b6d5ecd-0473-4e47-b5ce-7b3091aabc49','c5442a08-b3fc-4927-a4f3-8dbfc0077fc6',
  'f0938929-e427-4a8e-a00d-97a0580986a6','2aa6c0ae-8f19-453e-8175-806aa0c82e93',
  'ccb987a9-eb5b-4261-b935-50f32ab44ec5','54e77630-30f1-4a85-b226-ea63bdeeeeb5','0dc7aebb-bd93-47ad-9daf-11debf79714b',
  '56e662e1-5e84-4e80-8e67-34f44083c7e6','2f919928-fd2e-46f5-96f1-a2f7f3d91224',
];
