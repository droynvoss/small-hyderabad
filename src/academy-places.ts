import type { CitySite } from './city-site-places';
import locations from './academy-index.json';

export type AcademyKey = `academy:${string}`;

// Keep detailed parcel outlines and furnishing coordinates out of search.
export const academySites: CitySite[] = Object.entries(locations).map(([id,s]) => ({
  key: `academy:${id}`,
  id,
  name: s.name,
  center: [s.x,s.z],
  angle: s.angle,
  category: s.area+' · School',
  fact: s.fact,
  span: s.span, radius: s.radius, lift: s.height,
  labelSpan: s.span * 2.1, importance: 2, detailSpan: [48,85],
  // Hide redundant stock blocks only while the detailed grounds are visible.
  footprintIds: [s.footprint,...('clear' in s?s.clear:[])],
  footprintHeights: [s.height,...('clear' in s?s.clear.map(()=>0):[])],
}));
