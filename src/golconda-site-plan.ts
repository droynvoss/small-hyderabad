import type { Ring } from './site-model-kit';
import type { MapPoint } from './transit-data';

// ASI site plan sequence registered to visible paving and the OpenStreetMap footways.
export const visitorEntrance:MapPoint=[-657.924,227.964];
export const visitorCheckpoint:MapPoint=[-659.937,230.575];
export const balaHissarThreshold:MapPoint=[-661.39,231.04];
export const fatehDarwaza:MapPoint=[-553.24,287.32];

// Street apron, ticket office, the public gate through the curtain wall, and Clapping Portico.
export const ticketWalk:Ring=[
  [-654.81,229.62],[-655.85,229.72],[-656.123,228.925],visitorEntrance,
  [-658.263,229.285],[-659.824,230.343],visitorCheckpoint,
  [-660.451,231.624],[-660.640,231.491],balaHissarThreshold,
  [-663.362,229.855],[-664.884,232.335],[-666.17,232.94],[-668.993,232.766],[-671.894,233.838],
];

export const ticketOffice:Ring=[[-658.161,228.23],[-658.753,228.015],[-658.211,226.514],[-657.617,226.729]];

// These joins are the tops and toes of the two visitor stairways, where the
// main GIS survey ended at disconnected path fragments.
export const citadelConnections:Ring[]=[
  [[-684.395,230.021],[-684.68,230.8],[-683.63,233.07],[-682.24,234.37],[-681.03,234.61],[-678.94,236.24],[-677.23,234.84],[-676.92,233.22],[-676.15,232.95],[-675.12,233.08],[-674.94,233.55],[-674.98,234.60],[-674.26,234.74],[-672.129,234.709]],
  [[-675.16,220.79],[-674.21,221.29],[-673.877,221.564],[-673.2,221.62]],
  [[-686.044,251.611],[-685.54,250.84],[-684.03,250.49],[-682.39,249.43],[-679.45,246.78],[-677.67,245.22],[-674.115,243.968]],
  [[-663.362,229.855],[-663.667,229.170],[-669.132,228.630],[-671.559,228.391],[-672.395,228.307]],
  [[-657.18,238.06],[-656.57,236.65],[-656.18,234.81],[-656.64,232.13],[-655.85,229.72]],
];

// Stone cisterns visible off the north path. The two footprints differ
// in both alignment and height, and are built as separate stepped basins.
export const fortCisterns:Ring[]=[
  [[-679.91,216.09],[-677.74,217.16],[-677.97,217.61],[-675.81,218.87],[-674.14,215.56],[-678.59,213.31]],
  [[-682.719,225.549],[-681.443,225.810],[-681.088,224.165],[-682.411,223.895]],
];

// The paved quadrants visible today occupy the southern part of Nagina Bagh.
// Plot edges follow the garden's skewed alignment in the aerial image.
const gardenPoint=(east:number,south:number):MapPoint=>[-671.16+east*.996-south*.085,224.00+east*.082+south*.997];
const gardenBed=(west:number,north:number,east:number,south:number):Ring=>[
  gardenPoint(west,north),gardenPoint(east,north),gardenPoint(east,south),gardenPoint(west,south),
];
export const naginaCourt=gardenBed(0,0,5.84,3.44);
export const naginaLawns=[
  gardenBed(.22,.24,.72,.77),gardenBed(.88,.24,1.38,.77),gardenBed(1.53,.24,2.31,.77),
  gardenBed(2.74,.24,4.12,.77),gardenBed(4.31,.24,5.56,.77),
  gardenBed(.22,.95,.75,1.48),gardenBed(.91,.95,1.41,1.48),gardenBed(1.57,.95,2.31,1.48),
  gardenBed(2.74,.95,4.12,1.70),gardenBed(4.31,.95,5.56,1.58),
  gardenBed(.22,1.67,.75,2.31),gardenBed(.91,1.67,2.31,2.31),
  gardenBed(2.74,1.87,4.12,2.63),gardenBed(4.31,1.76,5.56,2.44),
  gardenBed(2.74,2.85,4.12,3.19),gardenBed(4.31,2.62,5.56,3.19),
];

// These two low planting platforms and their stair breaks sit north of the
// shallow central lawns, as shown in the ground photographs and ASI plan.
export const naginaRaisedBeds:Ring[]=[
  [[-671.672,221.658],[-669.34,221.87],[-669.48,223.81],[-671.77,223.63]],
  [[-668.42,222.16],[-666.63,222.27],[-665.54,223.43],[-665.47,224.27],[-668.56,224.08]],
];

export const naginaLinks:Ring[]=[
  [[-673.2,221.62],[-672.4,221.246],[-670.21,221.468],[-668.733,221.651],[-668.750,222.690],[-668.713,224.185]],
  [[-672.39,228.31],[-671.61,227.84],[-671.50,226.4],[-671.38,224.71],[-671.23,223.95],[-671.08,221.52]],
  [[-668.70,227.56],[-668.83,228.12],[-669.13,228.63]],
  [[-665.81,224.46],[-664.67,224.68],[-663.79,224.80]],
  [[-665.49,226.36],[-664.93,226.79],[-663.79,226.90]],
];

export const naginaVisitorWalk:Ring=[
  gardenPoint(.108,.845),gardenPoint(2.51,.845),gardenPoint(2.51,2.72),gardenPoint(4.22,2.72),
  gardenPoint(4.22,1.67),gardenPoint(5.69,1.67),
];

// Fateh Darwaza in the southeast is the old outer gate. The paired arches
// sit astride the surveyed S-bend used by local road traffic today.
export const fatehPortals:{center:MapPoint;direction:MapPoint}[]=[
  {center:fatehDarwaza,direction:[.79,-.61]},
  {center:[-555.36,286.45],direction:[.993,-.119]},
];
