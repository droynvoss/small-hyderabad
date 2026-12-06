import type { MapPolygon } from './region';

export const neredmetRailBridgeCenter:[number,number]=[718.30,-829.40];

function neredmetRailCorridor(x:number,z:number) {
  return x>=694&&x<=742&&z>=-856&&z<=-815;
}

export function crossesNeredmetRailBridge(path:readonly (readonly number[])[]) {
  return path.some(([x,z])=>neredmetRailCorridor(x,z));
}

// The beam bridge and both rail embankments share this grade with the
// track geometry and rolling stock. Return to surveyed terrain before the station.
export function neredmetRailBridgeLift(x:number,z:number) {
  if(!neredmetRailCorridor(x,z))return 0;
  const t=Math.min(1,(x-694)/21.2,(742-x)/21.1);
  return .64*t*t*(3-2*t);
}

// The west-bank track and the parallel service road follow the bund. Keep the
// mapped east/south banks and move the water inside the bund traced in imagery.
const westBank=[
  [698.0,-812.42],[698.71,-809.68],[701.72,-805.33],[705.09,-802.78],
  [708.1,-800.02],[711.01,-796.76],[711.82,-795.55],[711.30,-793.05],
  [709.17,-789.29],[706.99,-782.22],
];

export function alignRkPuramShoreline(area:MapPolygon):MapPolygon {
  if(area.line||area.n!=='Ramakrishnapuram Cheruvu')return area;
  const south=area.p.findIndex(([x,z])=>x===707.9&&z===-780.37);
  const north=area.p.findIndex(([x,z])=>x===714.05&&z===-822.92);
  if(south<0||north<=south)return area;
  return {...area,p:[...westBank,...area.p.slice(south,north+1),[711.76,-821.51],[704.42,-817.06],westBank[0]]};
}
