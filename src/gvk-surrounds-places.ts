import type { CitySite } from './city-site-places';

export type GvkSurroundsKey='gvk-surrounds:hyatt-place'|'gvk-surrounds:taj-deccan'|'gvk-surrounds:lamakaan'|'gvk-surrounds:mid-town';

export const gvkSurroundsSites:CitySite[]=[
  {
    key:'gvk-surrounds:hyatt-place',id:'hyatt-place-banjara-hills',name:'Hyatt Place Banjara Hills',
    category:'Banjara Hills · Hotel',center:[-185.83,-160.01],span:26,angle:1.27,lift:3.45,radius:8,
    importance:3,labelSpan:100,detailSpan:[106,165],aliases:['Hyatt Place Hyderabad','Hyatt Place GVK One'],
    fact:'Hyatt Place sits opposite GVK One on Road No. 1. Its rooftop has an outdoor swimming pool and the Zing SkyBar terrace.',
    footprintIds:['5de99429-1e98-43d8-82b3-a549f7a185d2'],footprintHeights:[3.48],
  },
  {
    key:'gvk-surrounds:taj-deccan',id:'taj-deccan-hyderabad',name:'Taj Deccan',
    category:'Banjara Hills · Hotel',center:[-152.8,-149.4],span:38,angle:-1.24,lift:2.94,radius:15,
    importance:3,labelSpan:125,detailSpan:[112,175],aliases:['Taj Deccan Hyderabad','Taj Deccan Banjara Hills'],
    fact:'Taj Deccan is set in six acres of gardens. A relief of galloping horses overlooks its curved, multistorey lobby.',
    footprintIds:['cdb80c08-b3fc-4316-b4de-4175c3f42d35'],footprintHeights:[3.0],
  },
  {
    key:'gvk-surrounds:lamakaan',id:'lamakaan',name:'Lamakaan',category:'Banjara Hills · Cultural centre',
    center:[-188.29,-178.71],pin:[-187.35,-178.61],span:13,angle:1.28,lift:.82,radius:4,
    importance:2,labelSpan:62,detailSpan:[67,107],aliases:['Lamakaan Cultural Centre','Lamakaan Open Cultural Space'],
    fact:'A former residence became an open cultural space in 2010. Its courtyard hosts plays, film screenings, book launches, and discussions.',
    footprintIds:['be193149-1949-4e99-a071-0342290cd860'],footprintHeights:[.72],
  },
  {
    key:'gvk-surrounds:mid-town',id:'mid-town-plaza-banjara-hills',name:'Mid Town Plaza',
    category:'Banjara Hills · Offices and shops',center:[-161.7,-180.83],span:25,angle:-1.93,lift:3.78,radius:9,
    importance:2,labelSpan:83,detailSpan:[91,148],aliases:['Midtown Building','Midtown Plaza','Regus Mid Town'],
    fact:'The office and retail complex faces Jalagam Vengal Rao Park. It has six office levels above the street-level shops.',
    footprintIds:['655c9fc4-6bf4-4074-9b3a-82302e6435bc','dcb9abfb-4c22-4826-8826-e0644107c3fe'],footprintHeights:[3.75,2.9],
  },
];
