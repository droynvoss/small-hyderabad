import type { CitySite } from './city-site-places';
import owners from './gundla-footprints.json';

export type GundlaKey = `gundla:${keyof typeof owners}`;

// OSM nodes 4305674495 and 4305729890 identify the two adjacent compounds.
// The distribution centre's listing (17.5787914, 78.4876549) is on the solar
// end of the hall. Frame the full roof, including the northern dispatch yard.
export const gundlaSites:CitySite[]=[
  {key:'gundla:dc',id:'bigbasket-kandlakoya-dc',name:'BigBasket Distribution Centre, Kandlakoya',
    category:'Gundlapochampally · Logistics',aliases:['BigBasket DC Kandlakoya Medchal','Big Basket Warehouse'],
    center:[239.49,-1940.04],pin:[240.32,-1934.81],angle:-.69,span:28,radius:16,lift:1.93,
    labelText:'BigBasket DC',labelSpan:124,importance:4,detailSpan:[52,102],
    clearTrees:[233,-1952.8,246,-1927.4],footprintIds:owners.dc,
    fact:'A service road from the Medchal highway leads to the distribution centre. Solar panels cover the southern end of its long roof.'},
  {key:'gundla:school',id:'zphs-gundlapochampally',name:'Zilla Parishad High School, Gundlapochampally',
    category:'Gundlapochampally · School',aliases:['ZPHS Gundlapochampally','Zilla Parishath High School','PM SHRI ZPHS Gundlapochampally'],
    center:[224.44,-1853.08],pin:[223.75,-1851.08],angle:1.19,span:11,radius:6,lift:1.02,
    labelText:'ZPHS Gundlapochampally',labelSpan:65,importance:3,detailSpan:[38,74],
    clearTrees:[221.2,-1856.65,227.97,-1849.96],footprintIds:owners.school,
    fact:'The school’s two main wings meet at a corner of the assembly ground, just west of the railway line.'},
  {key:'gundla:temple',id:'lakshmi-narayana-gundlapochampally',name:'Sri Lakshmi Narayana Swamy Temple',
    category:'Gundlapochampally · Temple',aliases:['Sri Laxmi Narayana Swamy Temple','Lakshminarayana Temple Gundlapochampally'],
    center:[223.69,-1848.07],pin:[222.11,-1847.91],angle:1.03,span:8.4,radius:4.9,lift:1.4,
    labelText:'Sri Lakshmi Narayana',labelSpan:46,importance:2,detailSpan:[34,65],
    clearTrees:[221.12,-1850.42,227.28,-1845.92],footprintIds:owners.temple,
    fact:'This temple in Laxmi Nagar Colony stands south of the high school, a short walk from Gundla Pochampally station.'},
];
