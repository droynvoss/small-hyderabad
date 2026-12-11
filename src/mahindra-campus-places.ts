import { unproject } from './geo.mjs';
import type { Place } from './places';

const destinations=[
  ['mahindra-convention-centre','Tech Mahindra Convention Centre',-320.02,-1878.62,16,.15,.41,65,'The convention centre sits between the gym, basketball courts and outdoor swimming pool.'],
  ['mahindra-tech-centre','Tech Mahindra Technology Centre',-332.01,-1850.72,26,2.92,1.4,73,'The office compound has its own entrance from Satyam Street.'],
  ['mahindra-it-block-1','IT Block I',-306.6,-1850.61,15,-1.45,.6,39,'The northern IT block faces the shared landscaped forecourt.'],
  ['mahindra-it-block-2','IT Block II',-314.19,-1842.85,15,-1.65,.6,39,'The southern IT block overlooks the shared forecourt and fountain.'],
  ['mahindra-library','Library',-302.66,-1877.03,15,-1.55,.34,57,'The university library occupies the north wing.', ['Mahindra University Library']],
  ['mahindra-phase-1','Phase 1 Boys’ Hostel',-293.69,-1834.39,15,-.37,.8,39,'Phase 1 is the smaller residence across from Phase 2.'],
  ['mahindra-phase-2','Phase 2 Boys’ Hostel',-292.2,-1845.58,17,.35,1.7,52,'The C-shaped hostel wraps around the Studio Apartments courtyard.', ['MU Phase-2 Hostel']],
  ['mahindra-phase-3','Phase 3 Girls’ Hostel',-299.34,-1835.85,16,.75,1.4,43,'The H-shaped residence sits southwest of the Studio Apartments.', ['MU Phase-3 Girls Hostel']],
  ['mahindra-phase-4','Phase 4 Boys’ Hostels',-293.26,-1855.51,20,.60,1.5,53,'The two residential wings are Phase 4A and Phase 4B.'],
  ['mahindra-studio','Studio Apartments and Mess',-291.67,-1841.20,14,.3,1.4,43,'The ground and first floors house the mess.', ['Studio Apartment MU']],
  ['mahindra-health-center','Health Center',-336.17,-1817.93,12,.39,.29,34,'The campus health center is beside the older girls’ hostels.', ['Mahindra University Health Centre']],
  ['mahindra-old-girls-hostels','Old Girls’ Hostels',-338.66,-1815.98,24,.32,.55,51,'The older residences share garden walks south of the athletics track.'],
  ['mahindra-campus-snooker','Snooker Pavilion and Tennis Courts',-321.95,-1820.13,13,.70,.18,33,'The covered snooker pavilion stands beside two outdoor tennis courts.'],
] as const;

export const mahindraCampusPlaces:Place[]=destinations.map(([id,name,x,z,span,angle,lift,labelSpan,fact,aliases])=>{
  const [lon,lat]=unproject(x,z);
  return {id,name,lon,lat,span,angle,lift,labelSpan,category:'Mahindra University',description:'',
    fact,aliases:aliases&&[...aliases]};
});
