import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import index from './shamshabad-belt-index.json';

export type BeltPlot=keyof typeof index;
export type ShamshabadBeltKey=`shamshabad-belt:${BeltPlot}`;

// Venue pins checked with WedMeGood, IndianOil's locator and OSM. Industrial
// groups have descriptive names only. A roof shape does not identify a tenant.
const entries:Record<BeltPlot,[string,string,MapPoint,number,number,string,string[],string?]>={
  mallika:['mallika-ac-convention','Mallika AC Convention',[-723,1457.5],1.5,33,
    'Parallel parking aisles shaded by trees lead to the halls and a rectangular garden on the Shamshabad approach.',
    ['Mallika Convention Shamshabad','Mallika Function Hall'],'Event venue'],
  mayfair:['mayfair-convention-shamshabad','Mayfair Convention',[-722,1476],1.04,24,
    'The halls turn around a small court off a side lane on the west side of the Bengaluru highway.',
    ['Mayfair Function Hall Shamshabad'],'Event venue'],
  ss:['ss-convention-shamshabad','S S Convention',[-617,1398.5],.36,22,
    'The main hall sits back from the highway between two service lanes. A smaller building flanks the entrance court.',
    ['SS Convention Shamshabad','S.S. Convention'],'Event venue'],
  padmalaya:['padmalaya-fill-point','IndianOil · Padmalaya Fill Point',[-605.3,1410],-2.65,15,
    'A short loop off the highway brings drivers past the dispensers and back onto the service road.',
    ['Indian Oil Padmalaya','Padmalaya Filling Station Gaganpahad'],'Fuel station'],
  indira:['indira-hospital-shamshabad','Indira Hospital, Shamshabad',[-783.2,1555.2],.87,14,
    'This narrow hospital block faces the service road along the Bengaluru highway.',
    ['Indira Hospital NH 44'],'Hospital'],
  chc:['shamshabad-community-health-centre','Community Health Centre, Shamshabad',[-757.7,1583],-.2,15,
    'A low clinic with a shaded forecourt stands beside the approach to Umdanagar station.',
    ['CHC Shamshabad','Shamshabad Health Centre'],'Public health'],
  chali:['chali-nagar-freight-sheds','Chali Nagar Freight Sheds',[-552,1538],1.21,37,
    'Repeated loading bays run along both sides of the long hall. A smaller shed angles away behind it.',[]],
  solar:['shamshabad-solar-roof-warehouse','Shamshabad Solar Roof Warehouse',[-660.3,1452.9],-2.38,32,
    'A dark bank of solar panels stands out on this large roof between the railway and NH 44.',[]],
  twins:['shamshabad-railside-warehouses','Shamshabad Railside Warehouses',[-647,1440],-2.38,37,
    'Long parallel sheds stretch back from the highway towards the tracks.',[]],
  sidings:['shamshabad-south-loading-courts','Shamshabad South Loading Courts',[-689,1474],-2.38,41,
    'Three long loading sheds turn their narrow ends towards the highway. A fourth runs parallel to the railway.',[]],
  pair:['shamshabad-twin-sheds','Shamshabad Twin Sheds',[-696,1455],.71,23,
    'Two narrow halls stand shoulder to shoulder opposite the railway warehouses.',[]],
  depot:['nh44-shamshabad-depot','NH 44 · Shamshabad Depot Sheds',[-651,1416],1.48,34,
    'A long tapered shed and shorter workshops share a side-road loading yard.',[]],
  junction:['shamshabad-junction-warehouse','Shamshabad Junction Warehouse',[-635,1396],-1.32,22,
    'The main roof and smaller side wing stand at a bend in the lane north of NH 44.',[]],
  workshops:['shamshabad-north-workshops','Shamshabad North Workshops',[-621,1321],.42,20,
    'An industrial shed and a shorter annex face the northern cross street.',[]],
  west:['shamshabad-west-loading-yard','Shamshabad West Loading Yard',[-645,1342],1.75,30,
    'Small workshops and a long warehouse enclose an east-facing service yard.',[]],
  east:['shamshabad-east-factory-court','Shamshabad East Factory Court',[-609,1324],.27,22,
    'A line of sheds faces the bend at the eastern end of the industrial lanes.',[]],
  units:['shamshabad-industrial-lanes','Shamshabad Industrial Lanes',[-619,1336],2.88,34,
    'Long workshops sit at an angle to the lane, separated by smaller work yards and service buildings.',[]],
  halls:['shamshabad-courtyard-halls','Shamshabad Courtyard Halls',[-740,1495],1.13,24,
    'Two parallel covered halls enclose a narrow courtyard on the western approach to Shamshabad.',[],'Courtyard'],
};
export const shamshabadBeltSites:CitySite[]=(Object.keys(entries) as BeltPlot[]).map(key=>{
  const [id,name,center,angle,span,fact,aliases,kind='Industrial buildings']=entries[key];
  const parts=index[key] as [string,number][];
  return {key:`shamshabad-belt:${key}`,id,name,category:`Shamshabad · ${kind}`,center,angle,span,
    radius:span*.62,importance:3,lift:key==='padmalaya'?.74:1.15,labelSpan:kind==='Industrial buildings'?58:79,
    detailSpan:[span*1.6,span*2.7],fact,aliases,
    footprintIds:parts.map(([id])=>id),footprintHeights:parts.map(([,h])=>h)};
});
