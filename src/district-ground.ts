import type { MapPolygon } from './region';
import outlines from './raidurg-ground-outlines.json';

export const districtGroundOutlines=outlines as unknown as MapPolygon[];
export const districtGroundPaint:Record<string,string> = {
  district_wood:'#7e946f',district_scrub:'#a3a17c',district_granite:'#a39a89',district_graded:'#b39c7b',
};

