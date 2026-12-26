import type { CitySite } from './city-site-places';
import type { Building, Road } from './region';
import type { MapPoint } from './transit-data';
import { rowVenues, type RowVenue } from './kbr-row-places';
import { westParadeVenues, type WestParadeVenue } from './west-parade-places';
import index from './jubilee-venue-index.json';
import corrections from './jubilee-venue-corrections.json';

const places = {
  hakimpet:{
    id:'hakimpet-kunta',name:'Hakimpet Kunta',category:'Hakimpet · Lake',span:46,angle:-.71,lift:.20,importance:4,labelSpan:202,
    aliases:['Hakeempet Lake','Hakimpet Kunta Park','Hakimpet Dhobi Ghat'],
    fact:'This lake below Film Nagar is bordered by neighbourhood streets, vegetated banks and washing terraces.',
  },
  rock:{
    id:'jubilee-hills-rock-garden',name:'Jubilee Hills Rock Garden',category:'Jubilee Hills · Granite landscape',
    span:45,angle:.65,lift:.49,importance:3,labelSpan:170,aliases:['Rock Gardens Jubilee Hills','Rock Garden Road 87','Nandagiri Hills Rock Garden'],
    fact:'Granite shelves and wooded slopes surround Shikari Kunta and Vatti Kunta. Paths follow the banks and cross the saddle between the two tanks.',
  },
  sevalal:{
    id:'sevalal-banjara-bhavan',name:'Sevalal Banjara Bhavan',category:'Banjara Hills · Cultural hall',
    span:15,angle:-1.47,lift:2.06,importance:4,labelSpan:163,aliases:['Sant Sevalal Banjara Bhavan','Banjara Bhavan Road 10'],
    fact:'The Road No. 10 cultural hall commemorates the Banjara spiritual leader Sant Sevalal and hosts community events.',
  },
  adivasi:{
    id:'kumram-bheem-adivasi-bhavan',name:'Kumram Bheem Adivasi Bhavan',category:'Banjara Hills · Cultural hall',
    span:15,angle:-1.49,lift:2.0,importance:4,labelSpan:149,aliases:['Komaram Bheemu Adivasi Bhavan','Adivasi Bhavan Road 10'],
    fact:'This cultural hall honours the Adivasi leader Kumram Bheem. It opened alongside Sevalal Banjara Bhavan in 2022.',
  },
  jagjivan:{
    id:'babu-jagjivan-ram-bhavan',name:'Dr. Babu Jagjivan Ram Bhavan',category:'Banjara Hills · Civic and community venue',
    span:18,angle:-1.29,lift:1.86,importance:3,labelSpan:126,aliases:['Babu Jagjeevan Ram Bhavan','Jagjivan Ram Bhavan Road 10'],
    fact:'The civic venue named for Babu Jagjivan Ram stands at the south end of the Road No. 10 group of community halls.',
  },
  gymkhana:{
    id:'the-hyderabad-gymkhana',name:'The Hyderabad Gymkhana',category:'Banjara Hills · Social and sports club',
    span:16,angle:-.37,lift:1.52,importance:4,labelSpan:156,aliases:['Hyderabad Gymkhana Club','Gymkhana KBR Park','Gymkhana Road 2'],
    fact:'The Gymkhana’s Banjara Hills clubhouse faces KBR Park near the junction of Roads No. 2 and 3.',
  },
  asci:{
    id:'asci-college-park-campus',name:'ASCI College Park Campus',category:'Banjara Hills · Teaching campus',
    span:36,angle:-1.86,lift:1.43,importance:4,labelSpan:172,aliases:['Administrative Staff College of India Banjara Hills','ASCI CPC','College Park Road 3'],
    fact:'The Administrative Staff College of India’s Road No. 3 campus houses its healthcare management teaching facilities.',
  },
  obul:{
    id:'obul-reddy-public-school',name:'P. Obul Reddy Public School',category:'Jubilee Hills · School',
    span:30,angle:2.79,lift:1.60,importance:4,labelSpan:153,aliases:['AMS Obul Reddy Public School','Durgabai Deshmukh Mahila Sabha School','Obul Reddy Road 25'],
    fact:'The Durgabai Deshmukh Mahila Sabha school occupies the Road No. 25 campus in Jubilee Hills.',
  },
  ashiana:{
    id:'ashiana-imli-sarai',name:'Ashiana–Imli Sarai',category:'Banjara Hills · Dining and arts',
    span:16,angle:-.26,lift:.93,importance:3,labelSpan:118,aliases:['Maison d’Art Banjara','Maison d’Art','Imli Sarai','Ashiana Banquet'],
    fact:'This complex opposite Taj Krishna shares its grounds between Imli Sarai and the Maison d’Art Banjara gallery.',
  },
  roastery:{
    id:'roastery-coffee-house-film-nagar',name:'Roastery Coffee House, Film Nagar',category:'Film Nagar · Café',
    span:12,angle:2.60,lift:1.17,importance:3,labelSpan:120,aliases:['Roastery Film Nagar','Roastery Jubilee Hills','Taramati Roastery'],
    fact:'The Film Nagar café draws on Taramati Baradari’s pointed arches and opens onto a courtyard shaded by mature trees.',
  },
  valencia:{
    id:'jyothi-valencia-banjara-hills',name:'Jyothi Valencia',category:'Banjara Hills · Residences',
    span:23,angle:2.81,lift:4.06,importance:3,labelSpan:149,aliases:['Vamsiram Jyothi Valencia','Valencia Road 2'],
    fact:'The two-block development stands along Road No. 2. Its glazed road-facing block steps back over the entry level.',
  },
  ratio:{
    id:'ratio-jubilee-hills',name:'Ra:tio',category:'Jubilee Hills · Café',
    span:9,angle:-.66,lift:.9,importance:2,labelSpan:89,aliases:['Ratio Coffee','Ra:tio Coffee Jubilee Hills','Ratio Specialty Coffee'],
    fact:'Ra:tio occupies a converted 1970s Jubilee Hills house and retains the scale and planted approach of the old bungalow.',
  },
  aaromale:{
    id:'aaromale-film-nagar',name:'Aaromale',category:'Film Nagar · Café and cultural venue',
    span:12,angle:-1.22,lift:.85,importance:3,labelSpan:101,aliases:['Aaromale Cafe and Creative Community','Aaromale Jubilee Hills'],
    fact:'The Film Nagar bungalow combines a café, garden seating, and a venue for creative events.',
  },
  sangam:{
    id:'coffee-sangam-jubilee-hills',name:'Coffee Sangam',category:'Jubilee Hills · Café',
    span:10,angle:-1.21,lift:.93,importance:2,labelSpan:91,aliases:['Coffee Sangam Road 10','Sangam Jubilee Hills'],
    fact:'The Road No. 10 café pairs exposed brick and rubble stone with a weathering-steel spiral staircase.',
  },
  sabha:{
    id:'sabha-specialty-coffee',name:'SABHĀ Specialty Coffee',category:'Film Nagar · Café',
    span:10,angle:-.28,lift:1.08,importance:2,labelSpan:90,aliases:['Sabha Specialty Coffee','Sabha Film Nagar','SABHA Road 82'],
    fact:'NaaV Studio designed the Film Nagar café on Road No. 82, with a restrained exterior and blue ribbed surfaces inside.',
  },
  bahrisons:{
    id:'bahrisons-booksellers-hyderabad',name:'Bahrisons Booksellers & Blue Tokai',category:'Jubilee Hills · Bookshop and café',
    span:13,angle:.59,lift:1.33,importance:4,labelSpan:139,aliases:['Bahrisson’s','Bahri Sons','The Library by Bahrisons','Blue Tokai Madhapur Metro','Blue Tokai Jubilee Hills Bungalow'],
    fact:'Bahrisons shares The Bungalow near Madhapur Metro with Blue Tokai Coffee Roasters. The bookshop is above the café.',
  },
  luna:{
    id:'luna-books-jubilee-hills',name:'Luna Books',category:'Jubilee Hills · Independent bookshop',
    span:13,angle:-.76,lift:1.08,importance:4,labelSpan:128,aliases:['Luna Bookstore','Luna Bookshop','Luna Books Road 63A'],
    fact:'The family-run bookshop occupies two floors of a converted house on Road No. 63A.',
  },
} satisfies Record<keyof typeof index,Omit<CitySite,'key'|'center'|'radius'|'footprintIds'>>;

export type JubileeVenue = keyof typeof places;
export type JubileeVenueKey = `jubilee-venue:${JubileeVenue|RowVenue|WestParadeVenue}`;

export const jubileeVenues:CitySite[]=(Object.keys(places) as JubileeVenue[]).map(key=>{
  const footprint=index[key];
  return {
    ...places[key],
    ...footprint,
    key:`jubilee-venue:${key}`,
    center:footprint.center as MapPoint,
    clearTrees:('clearTrees' in footprint ? footprint.clearTrees : undefined) as CitySite['clearTrees'],
    detailSpan:places[key].span>27?[77,150]:[62,121],
    labelRequiresModel:false,
  };
});

jubileeVenues.push(...rowVenues,...westParadeVenues);

export const jubileeVenueMassing=corrections.massing as {tilePoint:MapPoint;building:Building}[];
export const jubileeVenueArtefacts=corrections.retired;
export const jubileeRockGardenTrees={
  bounds:corrections.rockGarden.bounds,
  outline:corrections.rockGarden.outline,
};

const realigned=corrections.roads as [kind:string,start:MapPoint,end:MapPoint,path:MapPoint[]][];

export function alignJubileeVenueRoad(road:Road):Road {
  if(road.y||(road.k!=='residential'&&road.k!=='service'))return road;
  const start=road.p[0],end=road.p.at(-1);
  if(!start||!end)return road;
  for(const [kind,[x,z],[u,v],path] of realigned){
    if(road.k===kind&&start[0]===x&&start[1]===z&&end[0]===u&&end[1]===v)return {...road,p:path};
  }
  return road;
}
