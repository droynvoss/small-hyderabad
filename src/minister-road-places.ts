import type { CitySite } from './city-site-places';
import footprints from './minister-road-footprints.json';

export type FrontageKey = `frontage:${keyof typeof footprints}`;
export const frontageSites:CitySite[]=[
  {key:'frontage:sindhu',id:'sindhu-hospitals',name:'Sindhu Hospitals',category:'HITEC City · Hospital',
    center:[-891.2,-642.15],pin:[-890.7,-640.2],span:24,angle:2.96,radius:14,lift:4.2,
    importance:4,labelSpan:205,detailSpan:[85,160],footprintIds:footprints.sindhu,
    aliases:['Sai Sindhu Foundation','Sindhu Hospital Khanamet','Sindhu Hospitals HITEC City'],
    fact:'The hospital in Khanamet brings cancer care, surgery and other specialties together around a central garden.'},
  {key:'frontage:rasool',id:'rasoolpura-junction',name:'Rasoolpura Junction',category:'Begumpet · Road junction',
    center:[132.25,-426.6],pin:[132.42,-423.19],span:19,angle:-.32,radius:7,lift:.12,importance:2,labelSpan:65,
    detailSpan:[75,145],footprintIds:footprints.rasool,aliases:['Rasoolpura Crossroads','Rasulpura'],
    fact:'Below the Blue Line viaduct, Minister Road branches off the Begumpet–Paradise corridor beside Rasoolpura metro station.'},
  {key:'frontage:minister',id:'minister-road-car-market',name:'Minister Road Car Accessories',category:'Secunderabad · Motor trade',
    center:[145.3,-411.3],span:20,angle:-1.02,radius:16,lift:1.1,importance:3,labelSpan:115,
    detailSpan:[82,160],footprintIds:footprints.minister,aliases:['Bharani Complex','Car Sonics','Minister Road car modifications','Maheshwari Car Accessories'],
    fact:'Workshops along Minister Road fit custom seat covers, car stereos, alloy wheels and interior trim.'},
  {key:'frontage:colony',id:'sindhi-colony-food-street',name:'Sindhi Colony Food Street',category:'P.G. Road · Street food',
    center:[165.4,-395.7],span:16,angle:.26,radius:10,lift:.4,importance:3,labelSpan:125,
    detailSpan:[68,135],footprintIds:footprints.colony,aliases:['Sindhi Colony','PG Road','Dimmy Pan Shop','Mayur Pan House'],
    fact:'As evening falls, snack counters serve dabeli, chaat and dosas along P.G. Road. Sweet paan is a popular last stop.'},
];
