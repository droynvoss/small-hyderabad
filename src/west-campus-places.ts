
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import index from './west-campus-index.json';
import healthSurvey from './health-city-survey.json';

type Landmark = keyof typeof index;
export type WestCampusKey = `west-campus:${Landmark|'malla-reddy-health-city'}`;
type Info = readonly [name:string, category:string, fact:string, size:number, rank:number, aliases?:string[]];

const places:Record<Landmark,Info>={
  'uoh-idrc':['IDC Building','University of Hyderabad · Research centre',
    'The Interdisciplinary Research Centre opened in 2026. Its circular wings enclose planted courts and the centre houses the HAL–UoH Digital Twin Technology lab.',45,4,
    ['IDRC','Interdisciplinary Research Centre','Interdisciplinary Research Cluster','IDC UoH']],
  'uoh-amphitheatre':['UoH Amphitheatre','University of Hyderabad · South campus',
    'The open-air stone seating bowl sits beside the Vivekananda Students’ Amenities Centre.',29,3,
    ['Amphitheater UoH','South Campus Amphitheatre','Vivekananda Students Amenities Centre']],
  'tifr-hyderabad':['TIFR Hyderabad','Gopanpally · Research campus',
    'The Tata Institute of Fundamental Research moved its Hyderabad research groups to the Gopanpally campus in 2017.',59,4,
    ['TIFR','TIFRH','Tata Institute of Fundamental Research','TCIS']],
  'honer-aquantis':['Honer Aquantis','Gopanpally · Apartments',
    'Six towers face Gopanpally Lake. The clubhouse, pool and gardens sit between the road and lakefront.',59,4,
    ['Honer Towers','Aquantis']],
  'honer-vivantis':['Honer Vivantis','Gopanpally · Apartments',
    'Ten mid-rise blocks line two sides of the gardens just north of Honer Aquantis.',63,3,['Honer Vivantis Towers']],
  'manjeera-diamond-towers':['Manjeera Diamond Towers','Gopanpally · Apartments',
    'Apartment blocks wrap a network of planted drives just north of Honer Vivantis.',54,4,
    ['Manjeera Towers','Manjeera Diamond']],
  'primark-cygnus':['Primark Cygnus','Gopanpally · Apartments',
    'The two blocks have cream balconies and brick-toned facade panels next to Aparna Cyber County.',28,3,
    ['Primarks Cygnus','Primark Gopanpally']],
  'primark-inspira':['Primark Inspira','Miyapur · Apartments',
    'Four 17-storey blocks flank the landscaped spine west of the Miyapur Metro depot.',62,4,
    ['Narenn Primark Inspira','Primarks Inspira','Primark Miyapur']],
  'aparna-sarovar':['Aparna Sarovar','Nallagandla · Apartments',
    'The original Sarovar community wraps around a clubhouse and gardens off Aparna Sarovar Road.',69,4],
  'aparna-sarovar-zenith':['Aparna Sarovar Zenith','Nallagandla · Apartments',
    'Thirteen residential towers flank landscaped courts near the lake and Aparna Neo Mall.',73,4,
    ['Sarovar Zenith','Aparna Zenith']],
  'aparna-sarovar-zicon':['Aparna Sarovar Zicon','Nallagandla · Apartments',
    'Fourteen blocks run along the edge of the university’s wooded grounds.',75,4,
    ['Sarovar Zicon','Aparna Zicon']],
  'aparna-sarovar-towers':['Aparna Sarovar Towers','Nallagandla · Construction',
    'The three-tower development rises beside Nallagandla Road and the older Sarovar complex.',47,4,
    ['Aparna Towers','Sarovar Towers']],
  'aparna-neo-mall':['Aparna Neo Mall','Nallagandla · Shopping mall',
    'The mall fronts Nallagandla Road, near the western edge of the university campus.',43,4,
    ['Neo Mall','Aparna Mall Nallagandla','Aparna Cinemas Nallagandla']],
  'my-home-tridasa':['My Home Tridasa','Tellapur · Apartments',
    'Nine towers form two rows around a long garden beside Radial Road 7.',75,4,['Tridasa','Tridasa Tellapur']],
  'my-home-sayuk':['My Home Sayuk','Tellapur · Apartments',
    'Twelve towers surround a central garden and clubhouse beside Tellapur Road.',77,4,['Sayuk','My Home Sayuk Tellapur']],
  'manthan-school-tellapur':['Manthan School','Tellapur · School',
    'The Tellapur campus has an outdoor running track next to the academic blocks.',41,3,['Manthan International School']],
  'meru-international-school-tellapur':['Meru International School Tellapur','Tellapur · School',
    'The campus stands at the northeast end of My Home Tridasa beside Radial Road 7.',41,3,['Meru Tellapur']],

  'npci-puppalaguda':['NPCI Innovation Office','Puppalaguda · Office',
    'The National Payments Corporation of India’s Puppalaguda campus is beside the Outer Ring Road.',30,4,
    ['NPCI','National Payments Corporation of India','NPCI Hyderabad']],
  'my-home-avatar':['My Home Avatar','Puppalaguda · Apartments',
    'Ten residential towers wrap around a clubhouse, pool and planted courts off the ORR service road.',76,4],
  'hallmark-vicinia':['Hallmark Vicinia','Puppalaguda · Apartments',
    'Two long apartment blocks stand immediately east of My Home Avatar.',42,3],
  'rajapushpa-provincia':['Rajapushpa Provincia','Narsingi · Apartments',
    'The high-rise development stands between the ORR and My Home Avatar.',72,4],
  'my-home-raka':['My Home Raka','Madeenaguda · Apartments',
    'A single 34-storey residential tower stands across Mumbai Highway from GSM Mall.',42,4],
  'my-home-jewel':['My Home Jewel','Madeenaguda · Apartments',
    'Rows of apartment blocks enclose a clubhouse and sports courts north of Manjeera Pipeline Road.',85,4],
  'gsm-mall':['GSM Mall & Multiplex','Miyapur · Shopping mall',
    'The mall fronts Mumbai Highway, opposite My Home Raka. The multiplex and shops share its main entrance.',34,4,
    ['GSM Mall','GSM INOX','GSM Mall Miyapur','INOX GSM Mall','GSM Mall Madinaguda']],
  'meru-international-school-miyapur':['Meru International School','Miyapur · School',
    'The Miyapur campus is south of My Home Raka on RTC Colony Road.',34,2,['Meru Miyapur']],
  'genesis-international-school':['Genesis International School','Madeenaguda · School',
    'The school sits just east of My Home Raka, south of Mumbai Highway.',29,2],
  'malla-reddy-narayana-hospital':['Malla Reddy Narayana Multispeciality Hospital','Suraram · Hospital',
    'The hospital faces Suraram X Roads, with a separate signed emergency entrance.',48,4,['Narayana Hospital Suraram','Malla Reddy Narayana']],
  'malla-reddy-hospital-suraram':['Malla Reddy Hospital','Suraram · Teaching hospital',
    'This teaching hospital is affiliated with Malla Reddy Institute of Medical Sciences. Its central registration is west of the main road.',57,4,['Malla Reddy Institute of Medical Sciences','MRIMS','Malla Reddy Hospital Suraram']],
  'malla-reddy-mother-child-care':['Malla Reddy Mother & Child Care','Suraram · Hospital',
    'The Mother & Child Care block sits at the northern bend of the Health City campus.',38,3],
  'uoh-library':['Indira Gandhi Memorial Library','University of Hyderabad · Library',
    'The white-arched university library overlooks Buffalo Lake from the north campus.',34,3,['IGM Library','UoH Library']],
  'uoh-north-academic':['School of Physics','University of Hyderabad · North campus',
    'The Physics and Engineering Sciences blocks adjoin the northern academic roads and Golden Jubilee Guest House.',50,2,['UoH Physics','UoH School of Engineering Sciences and Technology']],
  'uoh-social-sciences':['School of Social Sciences','University of Hyderabad · Academic campus',
    'The Social Sciences complex is near the lecture halls and Savitribai Phule DST Auditorium.',42,2,['UoH Social Sciences']],
  'uoh-life-sciences':['School of Life Sciences','University of Hyderabad · South campus',
    'The Life Sciences buildings share the south campus with the College for Integrated Studies and Centre for Nanotechnology.',72,3,['UoH South Campus']],
  'uoh-hostel-quarter':['North Campus Hostels','University of Hyderabad · Student housing',
    'The research hostels and the older lettered residence blocks occupy the wooded ground west of administration.',66,2,['UoH NRS Hostel','Hyderabad Central University Hostels']],
  'uoh-arts-communications':['Sarojini Naidu School of Arts & Communication','University of Hyderabad · Arts campus',
    'The arts complex is on the Gachibowli side of the campus, near the Dr. Reddy’s Institute of Life Sciences.',53,2,['SN School UoH']],
};

const healthCityLabelSpan=66;
const campusFocus:Partial<Record<Landmark,{center:MapPoint;span:number;radius:number}>>={
  'uoh-life-sciences':{center:[-1592.18,-569.70],span:50,radius:106},
  'uoh-arts-communications':{center:[-1335.33,-507.53],span:45,radius:48},
};
const healthCityBuildings:Partial<Record<Landmark,string>>={
  'malla-reddy-narayana-hospital':'Narayana Multispeciality',
  'malla-reddy-hospital-suraram':'Teaching Hospital',
  'malla-reddy-mother-child-care':'Mother & Child Care',
};
export const westCampusSites:CitySite[]=[...Object.entries(places).map<CitySite>(([key,info])=>{
  const id=key as Landmark,[name,category,fact,span,importance,aliases]=info;
  const {center,radius,ids,floors,bounds}=index[id];
  const tall= Math.max(...floors)>15;
  const campusText=healthCityBuildings[id];
  return {
    key:'west-campus:'+id as WestCampusKey,id,name,category,fact,span,importance,aliases,
    campusLabel:campusText?{text:campusText,kind:'building',switchSpan:healthCityLabelSpan}:undefined,
    center:center as MapPoint,radius,angle:id==='uoh-library'?1.39:id==='uoh-life-sciences'?-1.8:id==='npci-puppalaguda'?2.82:id==='gsm-mall'?.38:id==='uoh-amphitheatre'?2.45:.7,
    pin:id==='uoh-north-academic'?[-1466.19,-665.91]:id==='malla-reddy-narayana-hospital'?[-337.62,-1547.11]:id==='malla-reddy-hospital-suraram'?[-343.37,-1562.44]:
      id==='uoh-amphitheatre'?[-1538.33,-536.86]:id==='tifr-hyderabad'?[-1702.62,-437.83]:undefined,
    lift:campusText?floors[0]*.39:tall?Math.max(...floors)*.325:Math.max(...floors)*.37,
    detailSpan:tall?[144,290]:[100,203],
    ...campusFocus[id],
    footprintIds:ids,footprintHeights:floors.map(floors=>floors?floors*(campusText?.39:tall?.325:.37):.026),
    clearTrees:id==='uoh-library'?[-1437.8, -536.0, -1432.1, -528.8]:['npci-puppalaguda','gsm-mall','malla-reddy-narayana-hospital','uoh-idrc','uoh-amphitheatre'].includes(id)
      ?bounds as CitySite['clearTrees']:undefined,
  };
}),{
  key:'west-campus:malla-reddy-health-city',id:'malla-reddy-health-city',name:'Malla Reddy Health City',
  category:'Suraram · Hospital and medical campus',center:[-347.8,-1564.5],pin:[-347.1,-1567.6],
  span:71,angle:1.43,polar:.89,lift:1.4,radius:46,importance:4,labelSpan:390,detailSpan:[129,247],
  campusLabel:{text:'Malla Reddy Health City',kind:'campus',switchSpan:healthCityLabelSpan},
  fact:'The Suraram campus brings together the teaching hospital, Narayana Multispeciality Hospital, Mother & Child Care, and the medical and dental colleges.',
  aliases:['Malla Reddy Hospitals','Malla Reddy Medical Campus','Malla Reddy Health City Suraram'],
  clearTrees:[-365.2,-1590.1,-332.7,-1540.2],
  footprintIds:[...healthSurvey.blocks.map(block=>block.id),...healthSurvey.replaced],
  footprintHeights:[...healthSurvey.blocks.map(block=>block.f*.39),...healthSurvey.replaced.map(()=>.026)],
}];
