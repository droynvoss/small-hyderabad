import type { Ring } from './site-model-kit';
import type { MapPoint } from './transit-data';
import data from './west-campus-survey.json';

export type Block={p:Ring;f:number;holes?:Ring[]};
export type Survey={blocks:Block[];front?:MapPoint;
  planting?:[number,number,number,number][];fields?:[number,number,number,number][];pools?:[number,number,number,number][];
  screen?:Ring;construction?:boolean;fountain?:MapPoint};
export const surveys=data as unknown as Record<string,Survey>;

export function surveyedWestFootprints(id:string):Ring[] {
  const s=surveys[id];
  return [...s.blocks.map(b=>b.p),...(s.screen?[s.screen]:[])];
}
