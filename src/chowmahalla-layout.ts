import type { MapPoint } from './transit-data';

// Clock gate on Motigalli, north court opening, and the garden around the bandstands.
// Roof and boundary lines follow the satellite survey and the palace visitor plan.
export const clockGate: [MapPoint, MapPoint] = [[65.53,519.80],[65.24,523.49]];
export const northOpening: [MapPoint, MapPoint] = [[71.40,507.45],[72.91,507.60]];

export const palaceWalls: MapPoint[][] = [
  [northOpening[1],[76.07,507.91],[75.48,514.42],[76.24,514.49],[75.67,520.21],
    [76.75,520.24],[76.22,524.99],
    [75.96,528.57],[74.25,528.42],[73.55,535.70],[75.13,535.90],[73.87,548.51],
    [73.19,549.98],[72.80,554.48],[70.73,554.84],[69.56,554.77],[66.80,554.86],
    [64.66,555.46],[63.36,554.76],[63.77,550.72],[63.27,550.65],[63.25,549.14],
    [62.70,548.88],[62.69,547.46],[63.92,534.90],[66.39,535.08],[66.56,533.19],
    [66.84,526.86],[64.96,526.80],clockGate[1]],
  [clockGate[0],[65.68,517.87],[67.48,518.04],[68.67,507.23],northOpening[0]],
];

export const palaceAnnexes: { outline: MapPoint[]; height: number }[] = [
  {outline:[[65.14,523.91],[66.44,524.04],[66.21,526.69],[65.03,526.56]],height:.91},
  {outline:[[74.73,524.84],[76.17,524.98],[75.91,527.98],[74.42,527.84]],height:1.08},
];

export const palaceReplacedAnnexes = [
  '5fc53009-0c82-47de-ac16-eaf4f2a0c497', // West court annex.
  '44c57c44-e457-4e3d-843d-21fbaa354a46', // East court annex.
  'feb22986-ec86-4570-804b-775824b55c5c', // Poolside footpath.
  '5ff14f06-7ec7-49d0-9ceb-5b96a7aa6a6c','0c06cc56-6acb-4206-a46d-9699e376d94d', // Garden bandstands.
];

// Two aerial surveys show open ground or boundary details at the retired footprints.
export const palaceNeighbourFootprints: Record<string, MapPoint[] | null> = {
  'c87e72c2-332f-4cd5-8afb-01fe8d7a0b4d': null, // Tree beside the northern entrance.
  'ea3b3c56-8356-4c31-80db-d73c6f8c0375': null, // Open parking apron across Motigalli.
  'fd91022e-7a2d-4e68-b68b-a2322b6f98c9': null, // Parking curb opposite the clock gate.
  '108b181f-d2a5-450d-b3db-10f8cd5c5bc0': null, // Boundary corner by the east annex.
  // Keep the adjoining building, with its roof edge clear of the gallery wall.
  '8f7aaae0-a136-4689-a1c9-6dcb7f078a7c': [
    [77.36,516.44],[77.45,515.44],[76.71,515.36],[76.74,514.98],
    [76.26,514.94],[76.13,516.32],[77.36,516.44],
  ],
};

const replacedServiceStarts: readonly MapPoint[] = [
  [72.48,536.92],[72.5,507.53],[73.82,522.55],[73.37,520.11],[64.87,549.09],
  [68.75,519.68],[67.27,527.5],[65.61,523.68],[66.69,525.74],[65.41,544.53],
];

// Keep the public streets and the approach from the west side of Motigalli.
export function replacesPalaceServiceRoad(road: { k:string; p:number[][] }) {
  const [x,z]=road.p[0]??[];
  return road.k==='service'&&x>=64.8&&x<=74&&z>=507&&z<=550
    &&replacedServiceStarts.some(([a,b])=>x===a&&z===b);
}

