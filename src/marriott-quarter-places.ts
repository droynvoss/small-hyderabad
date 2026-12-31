import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import plan from './marriott-quarter-plan.json';

export type MarriottQuarterKey = `marriott-quarter:${string}`;

// The street wall continues around the corner. Only named public destinations
// and identifiable apartments get pins. Adjacent wings share their parent's art.
const directory:Record<string,[string,string,string,string[]?]>={
  'alpine-towers':['Alpine Towers','Apartments','A cross-shaped residential tower between the Marriott and R Convention.'],
  'r-convention':['R Convention','Function hall','The entrance to this function hall faces Lower Tank Bund Road beside Alpine Towers.'],
  'royal-auto-parts':['Royal Auto Parts','Auto parts','A spare parts shop in the short row of shops south of the Courtyard hotel.'],
  'deccan-car-service':['Bosch Car Service – Deccan Car Service','Workshop','The blue service bays face the junction at the north end of the hotel district.',['Deccan Car Service Kavadiguda']],
  'totalenergies-kavadiguda':['TotalEnergies, Kavadiguda','Fuel station','The forecourt sits on the corner facing Lower Tank Bund Road.'],
  'english-union-boys':['English Union High School, Boys Wing','School','The boys’ wing is tucked into the lanes behind the hotels in Kavadiguda.'],
  'shankara-kranthi':['Shankara Kranthi Apartments','Apartments','The residential wings sit behind the shops on Kavadiguda Road.'],
  'masjid-hazrat-ali-kavadiguda':['Masjid-e-Hazrat Ali','Mosque','A single minaret rises above the walled prayer hall off Kavadiguda Road.',['Shia Mosque Kavadiguda']],
  'star-cafe-kavadiguda':['Star Cafe, Kavadiguda','Café','A café on the Kavadiguda Road side of the mosque.'],
  'gowshala-lower-tank-bund':['Gowshala, Lower Tank Bund','Gowshala','Open galleries overlook the bend opposite DBR Mills.',['Gaushala Lower Tank Bund']],
};

export const marriottQuarterSites:CitySite[]=plan.map(({slug,center:[x,z],parts,ids,angle,wall}):CitySite=>{
  const [name,kind,fact,aliases]=directory[slug]??['','Neighbourhood',''];
  const h=Math.max(...parts.map(p=>p.h));
  const radius=Math.max(...[...wall,...parts.flatMap(p=>p.p)].map(([u,v])=>Math.hypot(u-x,v-z)))+.4;
  return {
    id:slug,key:`marriott-quarter:${slug}`,name,category:'Lower Tank Bund · '+kind,fact,aliases,
    center:[x,z],radius,angle,lift:slug==='totalenergies-kavadiguda'?.77:h+(slug==='masjid-hazrat-ali-kavadiguda'?1.07:.21),
    labelRoof:slug==='totalenergies-kavadiguda'?[[248.82,-217.34],[249.7,-216.58],[248.4,-215.06],[247.52,-215.82]]:parts[0].p as MapPoint[],
    span:Math.max(5.6,2.25*radius,h*3.84),importance:name?2:0,
    labelSpan:!name?0:slug==='alpine-towers'?68:radius<3?25:42,detailSpan:[54,96],
    footprintIds:ids,footprintHeights:ids.map((_,i)=>parts[i]?.h??h),
  };
});
