import type { CitySite } from './city-site-places';
import index from './kbr-nw-index.json';

export type KbrNorthWestKey = `kbr-nw:${keyof typeof index}`;

// Unidentified buildings keep their footprint identity without adding speculative search entries.
export const kbrNorthWestSites = Object.entries(index).map(([id,site])=>({
  ...site,id,key:'kbr-nw:'+id,importance:site.name?3:1,
  detailSpan:site.name?[46,88]:[32,59],labelSpan:site.name?74:0,
})) as CitySite[];
