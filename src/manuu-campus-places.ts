import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import index from './manuu-campus-index.json';

export type ManuuCampusKey=`manuu-campus:${string}`;
type Entry={
  slug:string;name:string;center:MapPoint;kind:string;span:number;angle?:number;fact?:string;ids:string[];heights:number[];
};

const aliases:Record<string,string[]>={
  administration:['MANUU Administration','MANUU Admin Building'],
  'main-gate':['MANUU Main Gate','Bab-e-Ilm','Gate of Knowledge'],
  'silver-jubilee-gate':['MANUU South Gate','MANUU Gate 2'],
  'central-library':['MANUU Library','Sayid Hamid Central Library'],
  'open-air-theatre':['MANUU Amphitheatre','MANUU Open Auditorium','MANUU OAT'],
  'central-park':['MANUU Central Lawn','MANUU Central Park'],
  'sports-ground':['MANUU Outdoor Stadium','MANUU Play Ground'],
  'student-union':['MANUU Indoor Stadium','MANUU Sports Hall'],
};

const notes:Record<string,string>={
  administration:'The administration building faces Osmania Central Park with arched windows and green rooftop domes.',
  'central-library':'The library wraps around a planted courtyard. Its collections include works in Urdu, Arabic, Persian, Hindi and English.',
  'main-gate':'Baab-e-Ilm, the Gate of Knowledge, welcomes visitors from Urdu University Road through a central arch and smaller side arches.',
  'silver-jubilee-gate':'The southern gate opened in 2023 and links the campus to Khajaguda Road.',
  'distance-education':'The centre oversees the university’s distance and online programmes.',
  'deccan-studies':'The centre researches the history, societies and cultures of the Deccan.',
  'student-union':'The Students’ Union Hall stands beside the northern end of the sports ground.',
};

export const manuuCampusSites:CitySite[]=(index as Entry[]).map(({slug,name,center,kind,span,angle,fact,ids,heights})=>({
  id:`manuu-${slug}`,key:`manuu-campus:${slug}`,name,center,span,
  angle:angle??.73,lift:kind==='gate'?.50:kind==='outdoor'?.08:(heights[0]??.6)*.55,
  category:`MANUU · ${kind==='gate'?'Entrance':kind==='residence'?'Residence':'Campus'}`,
  importance:name?(kind==='gate'||slug==='central-library'?3:1):0,
  radius:kind==='quarters'?23:Math.max(span*.34,8),
  detailSpan:kind==='quarters'?[88,163]:[92,160],
  labelSpan:name?(kind==='gate'||slug==='central-library'?90:57):undefined,
  campusLabel:name?{switchSpan:100,kind:'building',text:name}:undefined,
  aliases:aliases[slug],fact:fact??notes[slug]??(name?name+' on the Gachibowli campus.':''),
  footprintIds:ids,footprintHeights:heights,
}));
