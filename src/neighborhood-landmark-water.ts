import { reservoirBank } from './mir-alam-shore';
import { smoothLake } from './lake-banks';
import type { MapPolygon } from './region';
import type { Ring } from './site-model-kit';
import { jubileeSurvey } from './banjara-access.mjs';

// Waterlines and crest alignments traced separately from the cadastral limits.
export const ramanthapurWater:Ring=[
  [783.65,49.5],[785.2,44.45],[785.16,41.1],[788.72,39.05],[789.3,34.8],
  [789.2,30.65],[790.1,28.25],[793.15,26.9],[797.75,26.52],[802.1,27.0],
  [806.15,28.3],[810.5,28.05],[812.4,29.25],[812.65,32.55],[812.45,38.65],
  [814.3,40.85],[817.21,43.88],[814.4,45.03],[806.5,46.47],[799.05,48.42],
  [790.5,50.48],[785.1,52.05],[783.55,51.8],
];

export const bathukammaWater:Ring=[
  [499.9,121.74],[501.25,118.85],[502.92,116.66],[503.62,116.08],
  [506.18,115.95],[508.2,116.35],[511.64,117.38],[513.62,118.47],
  [514.14,119.39],[514.06,121.13],[512.84,124.38],[511.4,127.53],
  [509.94,129.33],[507.18,127.49],[504.83,125.73],[500.3,122.46],
];

export const masabStatue={
  point:[1294.56,1330.92] as const,rotation:Math.PI/2,height:.49,plinth:.28,
};

// Open water follows the vegetated edge below the bund, including the park cove.
export const masabBundShore:Ring=[
  [1290.20,1263.3],[1291.85,1269.9],[1292.82,1278.7],[1293.04,1288.1],
  [1293.39,1297.5],[1293.77,1308.2],[1293.72,1317.4],[1293.78,1325.1],
  [1293.63,1329.72],[1293.29,1330.48],[1293.28,1332.23],[1293.86,1333.65],
  [1294.04,1338.6],[1294.05,1344.7],[1293.80,1347.0],[1291.72,1347.95],
];
const masabWater:Ring=[
  [1225.24,1254],[1227.8,1281.93],[1242,1299.64],[1242.91,1304.86],
  [1239.18,1315.85],[1227.53,1322.91],[1242.9,1344.34],[1264.1,1352.2],
  [1271.9,1352.0],[1280.04,1352.63],[1288.54,1351.13],...masabBundShore.slice().reverse(),
  [1277.88,1257.05],[1266.93,1252.87],[1261.13,1251.45],[1255.88,1250.72],
  [1247.95,1251.78],[1244.89,1248.48],[1239.08,1249.47],[1234.35,1246.05],[1228.61,1246.33],
];

const lakeNames=new Set(['ramanthapur cheruvu','ramanthapur lake','ramanthapur pedda cheruvu',
  'bathukamma kunta','batkammakunta','bhatukamma kunta','injapur cheruvu','masab cheruvu']);

export function neighborhoodWaterways(water:MapPolygon[]):MapPolygon[] {
  return [...water.filter(area=>{
    if(area.line)return true;
    const [x,z]=area.p[0]??[];
    // The earlier outline joined these two tanks across the trail between them.
    return (x!==-538.97||z!==-54.49)&&!lakeNames.has(area.n?.toLowerCase()??'');
  }),...jubileeSurvey.rockGarden.water,
    {n:'Ramanthapur Pedda Cheruvu',k:'water',p:ramanthapurWater},
    {n:'Bathukamma Kunta',k:'water',p:bathukammaWater},
    {n:'Masab Cheruvu',k:'water',p:masabWater}].map(area=>area.n==='Mir Alam Tank'?reservoirBank(area):smoothLake(area));
}
