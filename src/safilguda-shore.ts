import type { MapPolygon } from './region';
import type { MapPoint } from './transit-data';

// The former straight water edge extended under the playground. Draw the
// water, retaining wall and promenade verge from the same east bank.
export const playBank:MapPoint[]=[
  [750.24,-633.67],[749.62,-632.57],[749.09,-632.18],[748.5,-631.36],
  [747.92,-630.72],[747.26,-629.37],
];
export const bundBank:MapPoint[]=[
  [749.09,-632.18],[749.97,-632.22],[751.05,-631.8],[752.09,-631.63],
  [753.28,-631.74],[754.61,-633.21],[755.96,-634.97],[757.55,-636.63],
  [759.01,-638.41],[760.31,-640.18],[761.64,-642.13],[763.02,-644.01],
  [764.68,-645.8],[766.37,-647.4],[767.88,-649.03],[769.28,-650.98],
  [770.72,-652.53],[772.11,-654.18],[773.52,-656.04],[774.79,-658.12],
  [775.97,-660.11],[777.07,-662.15],[777.99,-664.29],[778.69,-665.76],
];

export function alignSafilgudaShore(area:MapPolygon):MapPolygon {
  if(area.line||area.n!=='Safilguda Lake Park')return area;
  const a=area.p.findIndex(([x,z])=>x===750.24&&z===-633.67);
  const b=area.p.findIndex(([x,z])=>x===780.03&&z===-666.23);
  if(a<0||b<=a)return area;
  return {...area,p:[...area.p.slice(0,a),...playBank.slice(0,2),...bundBank,...area.p.slice(b)]};
}

export const retiredBundBuildings=[
  // Legacy huts under the three adjoining sections of promenade.
  '7f0b1edc-fe18-4543-acb3-b17d92f16faa','0747cecf-d04e-4adf-8cbd-06664c615d82','86379ab3-c0b9-4d43-b60d-0381f1ca7b34',
  // Former south entrance, play terrace, mid-walk kiosk and shrine boxes.
  '2b7c1247-8f71-4cdc-9b2f-38cde14ce0f1','5ec60321-c9ca-4586-bfdc-fcb6ff37e287','3d647af0-472c-4e23-8b9c-1a18d698e1a7',
  'f24057e5-38f5-4913-9b58-2b88954e3be7',
];
