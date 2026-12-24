import type { CitySite } from './city-site-places';
import index from './financial-precinct-index.json';

type Location = Exclude<keyof typeof index,'wave'>;
export type FinancialPrecinctKey = `financial-precinct:${Location}`;

// Road No. 2, Nanakramguda. Keep the larger garden and facade plans out of the search bundle.
const sites = {
  hyatt:{
    id:'hyatt-hyderabad-gachibowli',name:'Hyatt Hyderabad Gachibowli',category:'Gachibowli · Hotel',
    center:[-1309,-150],pin:[-1305.8,-151.6],span:32,angle:.15,lift:1.36,radius:22,importance:4,labelSpan:154,
    aliases:['Hyatt Gachibowli','Hyatt Financial District','Mrs Mage','Collage','Regency Lawns','Deori','Istana'],
    fact:'There’s a walking trail through the hotel gardens. For a shorter stroll, head to Mrs Mage for a meal by the pool.',
  },
  sheraton:{
    id:'sheraton-hyderabad-hotel',name:'Sheraton Hyderabad Hotel',category:'Financial District · Hotel',
    center:[-1359.4,-188.45],pin:[-1357.5,-187],span:22,angle:1.77,lift:5.75,radius:11,importance:4,
    aliases:['Sheraton Gachibowli','Sheraton Financial District','Zega','Feast'],
    fact:'Zega takes dinner up to the tenth floor with a view across the Financial District.',
  },
  honeywell:{
    id:'honeywell-hyderabad',name:'Honeywell',category:'Nanakramguda · Technology campus',
    center:[-1276.6,-153.5],pin:[-1283.3,-153.6],span:32,angle:-.69,lift:2.4,radius:18,importance:3,
    aliases:['Honeywell Technology Solutions','Honeywell Financial District','Honeywell Gachibowli'],
    fact:'Look behind the offices for the cricket pitch, tucked between the trees and the rows of solar panels.',
  },
  hitachi:{
    id:'hitachi-vantara-hyderabad',name:'Hitachi Vantara',category:'Nanakramguda · Offices',
    center:[-1291.4,-162],span:21,angle:1.05,lift:2,radius:12,importance:3,
    aliases:['Hitachi Consulting','Hitachi Hyderabad','Hitachi Gachibowli'],
    fact:'Remember Hitachi Consulting? It joined Hitachi Vantara in 2020.',
  },
  capgemini:{
    id:'capgemini-financial-district',name:'Capgemini Gachibowli',category:'Financial District · Technology campus',
    center:[-1339,-165],pin:[-1333.8,-170.1],span:46,angle:2.48,lift:3.7,radius:25,importance:4,
    aliases:['Capgemini','Capgemini Financial District','Capgemini Nanakramguda','Capgemini Hyderabad'],
    fact:'The long dark stripes at the Hyatt end of campus are solar panels. The sports courts are just beyond them.',
  },
  virtusa:{
    id:'virtusa-hyderabad',name:'Virtusa',category:'Nanakramguda · Technology campus',
    center:[-1286.5,-180],pin:[-1281,-180.4],span:32,angle:1.13,lift:2.42,radius:19,importance:3,
    aliases:['Virtusa Financial District','Virtusa Gachibowli'],
    fact:'Step back from the office and the two wings spell out a giant H, with a courtyard on either side of the link.',
  },
  orange:{
    id:'jayabheri-orange-county',name:'Jayabheri Orange County',category:'Gachibowli · Residences',
    center:[-1319.7,-183.2],span:32,angle:-.29,lift:4.7,radius:17,importance:3,
    aliases:['Orange County Nanakramguda','Jayabheri Orange County Apartments'],
    fact:'Four fourteen-storey towers share a clubhouse and pool. Try spotting the one tower that sits on its own at the north end.',
  },
  technova:{
    id:'meenakshi-technova',name:'Meenakshi TechNova',category:'Financial District · Offices',
    center:[-1332.1,-183.9],span:22,angle:-.52,lift:4.84,radius:11,importance:3,
    aliases:['Meenakshi Tech Nova','Technova IT Park'],
    fact:'Across the road from Capgemini, the driveway makes a full circuit of the office before coming back to the same gate.',
  },
  sattva:{
    id:'sattva-knowledge-capital',name:'Sattva Knowledge Capital',category:'Financial District · Office campus',
    center:[-1271,-127.5],pin:[-1267,-129.4],span:36,angle:2.51,lift:6.7,radius:18,importance:4,
    aliases:['SAR 1','SAR 2','Salarpuria Sattva Knowledge Capital','Sattva Knowledge Capital Block I','Sattva Knowledge Capital Block II'],
    fact:'The SAR numbers run around the central drive. Block III is the one closest to the new Google campus.',
  },
} satisfies Record<Location,Omit<CitySite,'key'|'footprintIds'>>;

export const financialPrecinctSites:CitySite[]=Object.entries(sites).map(([name,site])=>{
  const key=name as Location;
  return {...site,key:`financial-precinct:${key}`,detailSpan:[55,120],footprintIds:index[key]};
});
