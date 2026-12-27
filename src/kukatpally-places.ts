import { replacedStreetFootprints } from './city-life-places';
import type { CitySite } from './city-site-places';
import type { Building } from './region';
import type { MapPoint } from './transit-data';
import index from './kukatpally-index.json';
import replacement from './kukatpally-massing.json';

type Entry = [id:string,name:string,category:string,fact:string,aliases:string[],span:number,angle:number,lift:number];
const favourites={
  bellezza:['lodha-bellezza','Lodha Bellezza','KPHB · Residences',
    'The Bellezza towers stand beside the railway approach to HITEC City. The tallest reaches roughly 153 metres.',
    ['Lodha Belleza','Lodha Belezza','Lodha Kukatpally','Bellezza Tower'],39,-1.94,11.6],
  meridian:['lodha-meridian','Lodha Meridian','KPHB · Residences',
    'The stepped Meridian towers share the Eden Square development with Lodha Bellezza, just north of the MMTS corridor.',
    ['Meridian Eden Square','Lodha Meridian Kukatpally'],33,-1.37,8.4],
  one:['indis-one-city','INDIS One City','KPHB · Residences',
    'Five towers rise above a shared pedestrian podium on the KPHB–HITEC City road. The towers range from 28 to 33 storeys.',
    ['One City','Incor One City','INDIS One City Kukatpally'],35,-1.29,8.1],
  township:['malaysian-township','Malaysian Township','KPHB · Residential neighbourhood',
    'Raintree Park is commonly called Malaysian Township. Its apartment blocks line garden courts and internal roads behind Nexus Hyderabad.',
    ['Raintree Park','Malaysian Township KPHB','Rain Tree Park Kukatpally'],79,-1.03,3.4],
  nexus:['nexus-hyderabad','Nexus Hyderabad','KPHB Phase VI · Shopping centre',
    'The former Forum Sujana Mall opened in 2014. The curved façade faces the KPHB road opposite Malaysian Township.',
    ['Nexus Hyderabad Mall','Forum Sujana Mall','Sujana Mall','Nexus Mall Kukatpally'],28,1.68,2.2],
  lulu:['lulu-mall-hyderabad','LuLu Mall and Manjeera Trinity','KPHB · Shopping and offices',
    'LuLu opened in the former Manjeera mall in 2023. The glazed Trinity Corporate tower stands beside it.',
    ['LuLu Mall Hyderabad','LuLu Mall','LuLu Kukatpally','Manjeera Mall','Manjeera Trinity Corporate','Manjeera Trinity'],40,-1.64,3.0],
  rainbow:['rainbow-vistas-rock-garden','Rainbow Vistas at Rock Garden','Moosapet · Residences',
    'The Rock Garden phase has 13 high-rise blocks. The adjoining first phase is closer to the railway.',
    ['Cybercity Rainbow Vistas','Rainbow Vistas Kukatpally','Rainbow Vistas @ Rock Garden','Rainbow Vistas'],58,.97,6.6],
  indu:['indu-fortune-fields','Indu Fortune Fields Gardenia','KPHB Phase XIII · Residences',
    'Gardenia’s six 13-storey towers sit around landscaped grounds in the larger Indu Fortune Fields development.',
    ['Indu Fortune Fields','Gardenia Apartments KPHB','Indu Windsor Club'],51,1.89,3.8],
  swan:['emami-swanlake','Emami Swanlake','Sangeet Nagar · Residences',
    'The two long residential wings meet at an angle around a landscaped court off the Mumbai Highway.',
    ['Swanlake Apartments','Emami Swan Lake','Emami Swanlake Kukatpally'],31,-1.13,3.8],
  court:['kukatpally-court-complex','Kukatpally Court Complex','Khanamet · Courthouse',
    'The court complex serves the Ranga Reddy and Medchal–Malkajgiri districts. Its public approach is off the Khanamet road.',
    ['Kukatpally Courts','Kukatpally District Court','Kukatpally Court Khanamet'],26,-.68,2.0],
} satisfies Record<string,Entry>;

type Landmark=keyof typeof favourites;
export type KukatpallyBlock=Landmark|`blocks-${number}-${number}-${number}`;
export type KukatpallyKey=`kukatpally:${KukatpallyBlock|'chutneys'}`;
type IndexEntry={center:MapPoint;radius:number;footprints:[string,number][]};
const layout=index as unknown as Record<KukatpallyBlock,IndexEntry>;

// The KPHB restaurant promotes one existing retail shell to a selectable site.
// Keep the survey index and the large anonymous block from owning it twice.
export const chutneysBlock='blocks-8-11-0';
export const chutneysIndex=layout[chutneysBlock].footprints.findIndex(([id])=>id==='ed778989-64e6-4971-8d22-8133f3a5ce08');

export function retiredBlock(key:KukatpallyBlock,i:number){
  if(key===chutneysBlock&&i===chutneysIndex)return true;
  return replacedStreetFootprints.has(layout[key].footprints[i]?.[0]);
}

function siteInfo(key:KukatpallyBlock) {
  const {center,radius}=layout[key];
  const footprints=layout[key].footprints.filter((_,i)=>!retiredBlock(key,i));
  return {key:`kukatpally:${key}` as KukatpallyKey,center,radius,
    footprintIds:footprints.map(([id])=>id),footprintHeights:footprints.map(([,h])=>h)};
}

export const kukatpallySites:CitySite[]=(Object.entries(favourites) as [Landmark,Entry][])
  .map(([key,[id,name,category,fact,aliases,span,angle,lift]])=>({
    ...siteInfo(key),id,name,category,fact,aliases,span,angle,lift,importance:key==='bellezza'||key==='nexus'?5:4,
    labelSpan:Math.max(150,span*3.1),detailSpan:[Math.max(85,span*1.25),Math.max(157,span*2.7)],
  }));

const [restaurantId,restaurantHeight]=layout[chutneysBlock].footprints[chutneysIndex];
kukatpallySites.push({
  id:'chutneys-kukatpally',key:'kukatpally:chutneys',name:'Chutneys, Kukatpally',labelText:'Chutneys',
  category:'KPHB · Restaurant',aliases:['Chutneys KPHB','Chutneys JNTU','Chutneys Kukatpally'],
  fact:'The Kukatpally branch of Chutneys serves South Indian vegetarian dishes on the main road near JNTU.',
  center:[-724.02,-1016.985],pin:[-725.88,-1017.51],radius:2.59,
  angle:-1.85,span:6.7,lift:.87,importance:2,labelSpan:41,detailSpan:[76,154],
  footprintIds:[restaurantId],footprintHeights:[restaurantHeight],
});

export const kukatpallyBlocks:CitySite[]=Object.keys(layout).filter(key=>key.startsWith('blocks-'))
  .map(key=>({ ...siteInfo(key as KukatpallyBlock),id:`kukatpally-${key}`,name:'Kukatpally',category:'',
    fact:'',span:52,angle:0,lift:0,importance:1,detailSpan:[76,154],
  }));

export const kukatpallyMassing=replacement.models as {tilePoint:MapPoint;building:Building}[];
export const supersededKukatpallyFootprints=replacement.retired;
