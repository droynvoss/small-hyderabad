import type { CitySite } from './city-site-places';
import survey from './lakdikapul-survey.json';

export type LakdikapulKey=`lakdikapul:${keyof typeof survey}`;

const newSites:Record<'court'|'ashoka'|'club'|'federation',Pick<CitySite,'id'|'name'|'category'|'center'|'fact'|'angle'|'aliases'|'span'|'radius'|'lift'|'importance'>>={
  court:{id:'the-central-court',name:'The Central Court',category:'Lakdikapul · Hotel',center:[1.55,7.64],
    fact:'The hotel stands beside Lakdi-ka-pul Metro on the stretch of NH 65 facing the elevated Red Line.',angle:-.61,
    aliases:['Central Court Hotel Hyderabad'],span:16,radius:5,lift:1.54,importance:2},
  ashoka:{id:'best-western-ashoka',name:'Best Western Ashoka',category:'Lakdikapul · Hotel',center:[4.38,9.34],
    fact:'The hotel at 6-1-70 Lakdikapul sits between the metro station and the Ravindra Bharathi junction.',angle:-.66,
    aliases:['Hotel Ashoka','Ashoka Hotel Lakdikapul'],span:17,radius:5,lift:1.92,importance:2},
  club:{id:'nizam-club',name:'The Nizam Club',category:'Saifabad · Heritage club',center:[37.66,24.67],
    fact:'Founded in 1884, the club eventually moved to Saifabad opposite the Assembly. An arched veranda wraps around the old clubhouse.',
    angle:-1.60,aliases:['Nizam Club Saifabad','Nizam Club Hyderabad'],span:20,radius:9,lift:.98,importance:3},
  federation:{id:'ftcci-federation-house',name:'FTCCI Federation House',category:'Red Hills · Chamber of commerce',center:[3.55,49.14],
    fact:'Federation House is the headquarters of the Federation of Telangana Chambers of Commerce and Industry, founded in 1917.',
    angle:-1.0,aliases:['FTCCI','FTAPCCI','Federation House Red Hills'],span:15,radius:4,lift:1.30,importance:2},
};

export const lakdikapulSites:CitySite[]=Object.entries(newSites).map(([key,site])=>{
  const part=survey[key as keyof typeof newSites];
  return {key:`lakdikapul:${key as keyof typeof newSites}`,...site,polar:.93,detailSpan:[57,113],labelSpan:89,
    footprintIds:part.map(p=>p.id),footprintHeights:part.map(p=>p.h)};
});

export const lakdikapulContext:CitySite[]=(['west','east'] as const).map(key=>({
  key:`lakdikapul:${key}`,id:`lakdikapul-${key}-street`,name:'Lakdikapul streets',category:'Street context',fact:'',
  center:key==='west'?[-8,13]:[26,25],span:47,angle:0,lift:0,radius:key==='west'?23:28,importance:0,
  detailSpan:[104,124],footprintIds:survey[key].map(p=>p.id),footprintHeights:survey[key].map(p=>p.h),
}));
