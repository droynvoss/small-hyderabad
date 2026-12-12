import type { CitySite } from './city-site-places';
import buildings from './manuu-neighbourhood-index.json';

export type ManuuNeighbourhoodKey = `manuu-neighbourhood:${keyof typeof buildings}`;

export const manuuNeighbourhoodSites: CitySite[] = [
  {
    key:'manuu-neighbourhood:viswa',id:'viswa-tech-park',name:'Viswa Tech Park',category:'Gachibowli · Office',
    center:[-1085.9,-375.17],span:25,angle:1.75,lift:3.9,radius:9,labelSpan:120,
    importance:3,detailSpan:[78,150],
    aliases:['Vishwa Tech Park','Mayuri Viswa Tech Park'],
    fact:'The office tower fronts Old Mumbai Highway. Vertical silver fins taper away from its blue curtain wall above the entrance.',
    footprintIds:buildings.viswa.ids,footprintHeights:buildings.viswa.heights,
  },
  {
    key:'manuu-neighbourhood:coforge',id:'coforge-gachibowli',name:'Coforge at AU Infinium',category:'Gachibowli · Office',
    center:[-1088.96,-365.83],span:24,angle:2.62,lift:3.1,radius:8,labelSpan:105,
    importance:3,detailSpan:[76,138],
    aliases:['Coforge Hyderabad','Coforge Gachibowli','AU Infinium','Coforge Salesforce'],
    fact:'Coforge occupies offices in AU Infinium, a blue-glass tower on the Gachibowli junction service road.',
    footprintIds:buildings.coforge.ids,footprintHeights:buildings.coforge.heights,
  },
  {
    key:'manuu-neighbourhood:dps',id:'dps-gachibowli-senior',name:'Delhi Public School Senior Secondary Campus',
    labelText:'Delhi Public School · Senior Campus',category:'Gachibowli · School',
    center:[-1070.48,-346.50],span:41,angle:.43,lift:.94,radius:26,labelSpan:120,
    importance:3,detailSpan:[92,166],
    aliases:['DPS Gachibowli','DPS Senior Campus','DPS RTTC Campus','DPS Senior Secondary'],
    fact:'The senior-secondary campus sits among mature trees off Old Mumbai Highway. Its classroom wings frame a wooded quadrangle.',
    footprintIds:buildings.dps.ids,footprintHeights:buildings.dps.heights,
  },
  {
    key:'manuu-neighbourhood:serene',id:'lt-serene-county',name:'L&T Serene County',category:'Gachibowli · Residential',
    center:[-1090.8,-310.3],span:66,angle:.9,lift:2.85,radius:36,labelSpan:156,
    importance:3,detailSpan:[105,182],
    aliases:['Serene County','Larsen and Toubro Serene County','Telecom Nagar Serene County'],
    fact:'Ten residential towers flank landscaped grounds with a clubhouse, pools and courts. The main entrance is on Urdu University Road.',
    footprintIds:buildings.serene.ids,footprintHeights:buildings.serene.heights,
  },
  {
    key:'manuu-neighbourhood:nithm',id:'national-institute-of-tourism',name:'National Institute of Tourism and Hospitality Management',
    labelText:'National Institute of Tourism',category:'Gachibowli · Campus',
    center:[-1072.44,-286.0],span:37,angle:-2.08,lift:1.05,radius:24,labelSpan:126,
    importance:3,detailSpan:[88,153],
    aliases:['NITHM','National Institute of Tourism','Dr YSR NITHM','NITHM Gachibowli'],
    fact:'The hospitality campus has a sand-coloured academic block, an ochre entrance bay, practical labs and a cricket ground.',
    footprintIds:buildings.nithm.ids,footprintHeights:buildings.nithm.heights,
  },
];

