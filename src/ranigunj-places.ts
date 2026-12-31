import type { CitySite } from './city-site-places';
import { sites as james } from './ranigunj-james-places';
import { sites as moksh } from './ranigunj-moksh-places';
import { sites as tank } from './ranigunj-tank-places';

// Tenants share the podium geometry and its footprint replacement.
const podium = {
  key:'ranigunj:james-offices',artworkSiteId:'t19-towers-ranigunj',
  angle:1.47,span:7.8,lift:.92,radius:2.2,importance:2,labelSpan:36,
  footprintIds:[] as string[],footprintHeights:[] as number[],
} as const;

export const sites:CitySite[]=[
  ...james,...moksh,...tank,
  {
    ...podium,id:'ala-liberty-ranigunj',name:'A’La Liberty Banquets',center:[244.89,-290.03],
    category:'Ranigunj · Banquet halls',aliases:['A La Liberty T19','Ala Liberty Ranigunj','Anantaa Hall'],
    fact:'The event halls are in the commercial block of T19 on MG Road, near the James Street railway station.',
  },
  {
    ...podium,id:'set-gym-ranigunj',name:'Set Gym',center:[245.18,-293.27],
    category:'Ranigunj · Fitness',aliases:['Set Gym T19'],
    fact:'The gym occupies the northern end of the commercial podium on the MG Road side of T19.',
  },
  {
    key:'ranigunj:clinic',id:'fernandez-ranigunj',name:'Fernandez OP Clinic',category:'Karbala Maidan · Healthcare',
    center:[237.86,-271.39],angle:-1.71,span:6.2,lift:1.91,radius:4.6,importance:3,labelSpan:91,detailSpan:[53,108],
    clearTrees:[234,-273.04,237.35,-270.3],
    aliases:['Fernandez Hospital Necklace Road','Fernandez Outpatient Clinic Secunderabad'],
    fact:'The outpatient clinic faces Hussain Sagar, with a gated drop-off beside Moksh Banquets.',
    footprintIds:['3e915ecc-1ee3-4e5a-8abe-9ad9d441168f','908c76d1-98a1-424f-8522-13bdcff168e3'],footprintHeights:[1.94,1.63],
  },
  {
    key:'ranigunj:hotel',id:'seven-lake-view-hotel',name:'Seven Lake View Hotel',category:'Ranigunj · Hotel',
    center:[236.91,-269.31],angle:-1.66,span:5.3,lift:1.65,radius:4.45,importance:2,labelSpan:52,detailSpan:[52,106],
    aliases:['Treebo Premium Seven Lake View','Seven Lakeview'],
    fact:'The hotel stands on the lake road just north of the lane to MG Road. Look for the silver bird above the portico.',
    footprintIds:['1bab735d-839e-4a24-80f4-1926084c96ec','a0c04a76-9db6-4094-b4fc-30d7e9cc2ea9','437bd6c2-2f00-4908-9e43-25b38062af6a'],footprintHeights:[1.69,.32,1.13],
  },
  {
    key:'ranigunj:modi',id:'pm-modi-complex',name:'P. M. Modi Complex',category:'Ranigunj · Offices',
    center:[237.59,-266.1],angle:-1.32,span:8.4,lift:1.44,radius:4.7,importance:2,labelSpan:76,detailSpan:[52,106],
    clearTrees:[233,-268.45,235.7,-265.35],
    fact:'The long office block has a shaded ground floor and a gated forecourt along the lake road.',
    footprintIds:['3e0f7762-0ad5-4280-b695-116555f1199f'],footprintHeights:[1.47],
  },
  {
    key:'ranigunj:honda',id:'fortune-honda-ranigunj',name:'Fortune Honda',category:'MG Road · Two-wheelers',
    center:[243,-270.38],angle:1.53,span:6.5,lift:1.18,radius:7.15,importance:3,labelSpan:86,detailSpan:[53,107],
    aliases:['Soham Mansion','Yamaha Ranigunj','Havells Ranigunj'],
    fact:'The showroom in Soham Mansion opens onto MG Road, between the Yamaha and Havells signs.',
    footprintIds:['10146bc9-da96-47df-9c42-da0f294ec39f','088d1933-5aec-49a0-9c5c-384501fe6fd0','a8e48efc-0275-4c3b-95aa-49e08ec47d48'],footprintHeights:[1.23,1.19,1.12],
  },
];
