import type { CitySite } from './city-site-places';
import survey from './kompally-survey.json';

export type KompallyKey=`kompally:${keyof typeof survey}`;
// The cinema, Hyndava and Shree follow OSM ways 722762248, 357337796
// and 722762249. RD is the compound beside the cinema (596476960).
const venues:Omit<CitySite,'footprintIds'>[]=[
  {key:'kompally:cine',id:'cine-planet-kompally',name:'Cine Planet, Kompally',
    category:'Kompally · Cinema',aliases:['Asian Cinemas','Asian Cineplanet','Cineplanet Multiplex'],
    center:[221,-1386.87],lift:2.85,span:12,radius:7,angle:.86,clearTrees:[216.8,-1390.4,224.7,-1382.6],
    fact:'This multiplex stands beside RD Convention Centre on the west side of Medchal Road.'},
  {key:'kompally:rd',id:'rd-convention-kompally',name:'RD Convention Centre',
    category:'Kompally · Event venue',aliases:['RD Convention','RDCC Kompally'],
    center:[223.5,-1397.7],pin:[221.14,-1398.04],lift:1.59,span:22,radius:14,angle:2.04,
    clearTrees:[217.9,-1403.5,231,-1391],
    fact:'A tree-lined drive leads from Medchal Road to the convention hall and lawns beside Cine Planet.'},
  {key:'kompally:hyndava',id:'hyndava-nimantran-kompally',name:'Hyndava Nimantran',
    category:'Kompally · Function hall',aliases:['Hyndava Convention','Hyndava Nimantran Function Hall'],
    center:[237.35,-1425.14],pin:[232,-1425.44],lift:1.62,span:20,radius:13,angle:1.15,
    clearTrees:[229.4,-1429.4,247.3,-1421.4],
    fact:'The twin roofs of this function hall sit behind a garden court and a deep roadside forecourt on NH 44.'},
  {key:'kompally:shree',id:'shree-convention-kompally',name:'Shree Convention Centre',
    category:'Kompally · Event venue',aliases:['Sree Convention','Shree Convention Kompally'],
    center:[260,-1503.3],lift:1.65,span:14,radius:8,angle:2.59,clearTrees:[256.5,-1508.2,263.2,-1499.8],
    fact:'The hall lies just west of the Dulapally crossroads, with its approach from Dulapally Road.'},
];
export const kompallySites:CitySite[]=venues.map(v=>({...v,
  footprintIds:survey[v.key.slice(9) as keyof typeof survey].ids}));
