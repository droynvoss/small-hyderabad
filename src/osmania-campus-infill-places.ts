import { unproject } from './geo.mjs';
import type { CitySite } from './city-site-places';
import type { Place } from './places';
import index from './osmania-campus-infill-index.json';

export type OsmaniaCampusKey = `ou-campus:${string}`;
type Entry = Omit<CitySite,'key'|'center'|'pin'|'detailSpan'> & {
  center:CitySite['center'];pin:CitySite['center'];detailSpan:NonNullable<CitySite['detailSpan']>;
};

export const osmaniaCampusInfill:CitySite[]=(index as Entry[]).map(entry=>({
  ...entry,key:`ou-campus:${entry.id}`,id:`osmania-${entry.id}`,
  category:entry.category.includes('·')?entry.category:`Osmania University · ${entry.category}`,
}));

// These departments share buildings already modeled as part of the Science College.
const departments=[
  ['mathematics-statistics','Department of Mathematics & Statistics',674.82,-161.2,15,1.06,['Mathematics and Statistics Osmania University','OU Mathematics Department']],
  ['physics','Department of Physics',680.98,-150.7,17,1.17,['Physics Osmania University']],
  ['chemistry','Department of Chemistry',693.92,-145.8,18,.29,['Chemistry Osmania University']],
  ['botany-zoology','Departments of Botany & Zoology',707.70,-140.60,18,.52,['Department of Botany and Zoology','Botany Osmania University','Zoology Osmania University']],
  ['geology','Department of Geology',690.62,-158.04,15,.30,['Geology Osmania University']],
  ['environmental-science','Department of Environmental Science',691.59,-164.3,15,.30,['Environmental Science Osmania University']],
] as const;

export const osmaniaDepartmentPlaces:Place[]=departments.map(([key,name,x,z,span,angle,aliases])=>{
  const [lon,lat]=unproject(x,z);
  return {id:`osmania-${key}`,name,lon,lat,span,angle,lift:.68,labelSpan:42,description:'',
    fact:'',category:'Osmania University · Science College',aliases:[...aliases]};
});

