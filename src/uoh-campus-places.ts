import type { CitySite } from './city-site-places';
import index from './uoh-campus-index.json';

export type UohCampusKey = `uoh-campus:${string}`;

type Entry = Omit<CitySite,'key'|'center'> & {center:CitySite['center']};

export const uohCampusSites:CitySite[]=(index as Entry[]).map(entry=>{
  const scenery=entry.labelSpan===0;
  const overview=entry.category==='boundary';
  return {
    ...entry,name:scenery?'':entry.name,key:`uoh-campus:${entry.id}`,id:`uoh-${entry.id}`,
    category:`University of Hyderabad · ${entry.category[0].toUpperCase()}${entry.category.slice(1)}`,
    detailSpan:overview?[201,472]:scenery?[118,242]:[91,191],
  };
});

