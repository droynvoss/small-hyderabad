import type { CitySite } from './city-site-places';
import index from './iiit-campus-building-index.json';

export type IiitCampusKey=`iiit-campus:${string}`;
type CampusEntry=Pick<CitySite,'id'|'name'|'center'|'span'|'angle'|'radius'|'labelSpan'|'aliases'|'fact'|'footprintIds'|'footprintHeights'> & {kind:string};

export const iiitCampusSites:CitySite[]=(index as CampusEntry[]).map(({kind,...entry})=>({
  ...entry,
  id:`iiit-${entry.id}`,
  key:`iiit-campus:${entry.id}`,
  category:kind==='sports'?'IIIT Hyderabad · Sports':kind==='hostel'||kind==='residence'
    ?'IIIT Hyderabad · Residences':'IIIT Hyderabad · Campus',
  importance:entry.id==='sahana-guest-house'?3:entry.labelSpan?2:0,
  lift:kind==='sports'||kind==='entrance'?.06:.47,
  detailSpan:kind==='landscape'?[137,260]:[82,165],
  campusLabel:entry.labelSpan?{switchSpan:78,kind:'building',text:entry.id==='sahana-guest-house'?'IIIT Guest House':entry.name}:undefined,
}));
