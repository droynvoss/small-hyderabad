import type { CitySite } from './city-site-places';
import survey from './madhapur-campus-survey.json';

export type MadhapurBlock=keyof typeof survey;
export type MadhapurKey=`madhapur-campus:${MadhapurBlock}`;

type Description=[id:string,name:string,aliases:string[],fact:string];
const places:Record<MadhapurBlock,Description>={
  '2b':['mindspace-maximus-building-2b','Mindspace Maximus, Building 2B',['Maximus 2B','Mindspace Building 2B','Raheja Mindspace 2B'],
    'Maximus 2B stands west of its twin, Maximus 2A, on the northern edge of Mindspace Madhapur.'],
  '3a':['mindspace-building-3a','Mindspace Building 3A',['Smartworks Mindspace 3A','Raheja Mindspace 3A'],
    'Smartworks runs managed offices across Buildings 3A and 3B. The angled eastern wing of 3A faces the centre of the park.'],
  '3b':['mindspace-building-3b','Mindspace Building 3B',['Smartworks Mindspace 3B','Raheja Mindspace 3B'],
    'The western half of the Smartworks complex faces the internal road leading towards Raidurg Metro.'],
  '9':['mindspace-building-9','Mindspace Building 9',['Raheja Mindspace 9','Mindspace 9'],
    'Four parking floors sit beneath the office floors of this broad block south of the Mindspace gardens.'],
  '10':['mindspace-building-10','Mindspace Building 10',['Titus Building 10','Raheja Mindspace 10'],
    'The Titus office block stands on the southern side of the Mindspace campus, towards the Software Units Layout.'],
  '21':['mindspace-building-21','Mindspace Building 21',['Raheja Mindspace 21','Mindspace 21'],
    'This six-storey office block lies between Building 1 and the Westin hotel on the east side of Mindspace.'],
  capital:['capital-park-madhapur','Capital Park',['Jain Sadguru Image Capital Park','Capital Park HITEC City'],
    'Jain Sadguru Image developed Capital Park as an eleven-storey office and retail building with four basement parking levels.'],
  ktc:['ktc-illumination','KTC Illumination',['KTC Illumination Madhapur','Unispace Business Center Madhapur'],
    'The offices on Image Hospital Lane occupy two wings joined along the eastern side of the building.'],
  plot12:['software-units-plot-12','Software Units Layout · Plot 12',['ICSA India','ICSA Madhapur'],
    'ICSA India previously listed Plot 12 as its registered office in the Software Units Layout.'],
  rent:['rent-a-desk-madhapur','Rent A Desk · Madhapur',['Rent A Desk Vittal Rao Nagar','Rent A Desk Madhapur'],
    'The coworking office is beside the neighbourhood park in Vittal Rao Nagar.'],
  phoenix:['phoenix-tower-hitec-city','Phoenix Tower',['Phoenix Tower Madhapur'],
    'This small commercial building stands beside the approach to the ibis hotel in HITEC City.'],
  trendz:['trendz-avenue-madhapur','Trendz Avenue',['Jigya Software Services','Jigya Madhapur'],
    'Jigya Software Services lists a second-floor office at 31 Trendz Avenue in Gafoor Nagar.'],
  mwebware:['mwebware-madhapur','MWebWare',['MWebWare Software Services','MWebWare Hyderabad'],
    'The software office is in VIP Hills in the Jai Hind Enclave area of Madhapur.'],
  inovies:['inovies-madhapur','Inovies',['Inovies Hyderabad','Inovies HUDA Techno Enclave'],
    'This five-storey commercial building sits on a side street in HUDA Techno Enclave.'],
};

export const madhapurSites:CitySite[]=(Object.keys(places) as MadhapurBlock[]).map(key=>{
  const [id,name,aliases,fact]=places[key];
  const {center,angle,height,span,ids}=survey[key];
  const mind=id.startsWith('mindspace-');
  return {
    key:`madhapur-campus:${key}`,id,name,aliases,fact,angle,span,
    category:mind?'Mindspace · Offices':'Madhapur · Offices',
    center:[center[0],center[1]],lift:height+.22,radius:span*.51,
    importance:span>13?3:2,labelSpan:mind?115:span>13?176:93,
    detailSpan:span>13?[66,134]:[43,92],
    campusLabel:mind?{kind:'building',switchSpan:115,text:'Building '+key.toUpperCase()}:undefined,
    footprintIds:ids,footprintHeights:ids.map(()=>height),
  };
});
