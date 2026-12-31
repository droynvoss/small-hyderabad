import type { CitySite } from './city-site-places';
import index from './western-court-index.json';

export type WesternCourtKey = `western-court:${string}`;

// Keep fitted shells, landscaping and parking in the lazy model chunk.
export const westernCourtSites:CitySite[]=index.map(row=>{
  const large=row.span>=16;
  return {
    ...row,key:`western-court:${row.id}`,
    center:[row.center[0],row.center[1]],pin:[row.pin[0],row.pin[1]],
    clearTrees:row.clearTrees as CitySite['clearTrees'],
    importance:large?3:2,labelSpan:large?Math.max(68,row.span*2):38,
    detailSpan:large?[Math.max(row.span*1.12,43),Math.max(row.span*1.7,74)]:[24,49],
  };
});
