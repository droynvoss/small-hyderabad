import type { CitySite } from './city-site-places';
import index from './kbr-infill-index.json';

export type KbrInfillKey = `kbr-infill:${keyof typeof index}`;

// Unidentified buildings keep their footprint identity without adding speculative search entries.
const empress=new Set([
  'aditya-empress-towers','aditya-empress-towers-club-house','kbr-block-5222e37f',
  'kbr-block-b9366326','kbr-block-5b821f61','kbr-block-238dd45d','kbr-block-58104cab',
  'kbr-block-12b4dfac','kbr-block-44f348af',
]);
export const kbrInfillSites = Object.entries(index).map(([id,site])=>{
  const view=id==='aditya-empress-towers'?{
    center:[-658.48,4.65],pin:site.center,angle:-.31,span:43,radius:21,
    aliases:['Aditya Empress Towers Annexe','Aditya Empress Towers Annex'],
    fact:'The residential towers share a clubhouse, pool and landscaped recreation areas in Shaikpet.',
  }:id==='aditya-empress-towers-club-house'?{
    center:[-671.47,3.76],angle:-1.68,span:8.8,radius:3.52,
    fact:'The clubhouse and pool sit at the western end of the Aditya Empress Towers grounds.',
  }:{};
  return {...site,...view,id,key:'kbr-infill:'+id,importance:site.name?3:1,
    detailSpan:empress.has(id)?[76,118]:site.name?[46,88]:[32,59],labelSpan:site.name?74:0};
}) as CitySite[];
