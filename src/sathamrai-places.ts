import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import index from './sathamrai-index.json';

export type Precinct=keyof typeof index;
export type SathamraiKey=`sathamrai:${Precinct}`;
type Entry=[id:string,name:string,area:string,span:number,fact:string,...aliases:string[]];

// The development is shown at planned build-out, including the internal clubs.
// https://vaishnaoigroup.com/prestige-city
// https://www.prestigeconstructions.com/residential-projects/hyderabad/properties-in-south-hyderabad
// The industrial names describe roof groups visible in the imagery. No operators
// are inferred from a neighbouring address or a highway-side business listing.
const entries:Record<Precinct,Entry>={
  prestige:['prestige-city-rajendra-nagar','The Prestige City, Rajendra Nagar','Rajendra Nagar · Township',82,
    'Thirteen apartment towers rise around garden courts between the Bengaluru highway and the lake. The model shows the planned development.',
    'Prestige City Hyderabad','Prestige Rajendranagar'],
  bellagio:['bellagio-villas','Bellagio Villas','Rajendra Nagar · Township',63,
    'The 119 villas occupy the southern rows of The Prestige City, with shorter lanes towards the highway entrance.',
    'Prestige Bellagio'],
  glitter:['prestige-club-glitter','Club Glitter','Rajendra Nagar · Recreation',21,
    'The western clubhouse of The Prestige City sits at an angle to the apartment rows on the lake side.'],
  zing:['prestige-club-zing','Club Zing','Rajendra Nagar · Recreation',20,
    'This long, low clubhouse faces the central gardens between the two rows of apartment towers.'],
  forum:['forum-mall-rajendra-nagar','Forum Mall, Rajendra Nagar','Rajendra Nagar · Development',36,
    'The mall site follows the angled edge of the highway at the eastern entrance to The Prestige City. Shown under construction.'],
  aloft:['aloft-rajendra-nagar','Aloft, Rajendra Nagar','Rajendra Nagar · Development',22,
    'The hotel site sits south of the entrance roundabout between the villa lanes and the highway. Shown under construction.'],
  windowz:['windowz-plaza','Windowz Plaza','Gagan Pahad · Commercial',18,
    'A broad hall stands back from the east side of the highway, south of the junction for Kattedan.','Windowz Plaza Gaganpahad'],
  junction:['kattedan-junction-sheds','Kattedan Junction Sheds','Gagan Pahad · Industrial',24,
    'Three adjoining roofs fan out above the bend where the road from Kattedan meets the Bengaluru highway.'],
  solar:['gaganpahad-solar-warehouse','Gagan Pahad Solar Warehouse','Gagan Pahad · Industrial',20,
    'A near-square roof covered in dark panel banks overlooks a long parking court beside the highway.'],
  north:['gaganpahad-north-works','Gagan Pahad North Works','Gagan Pahad · Industrial',17,
    'A long pale roof marks the edge of the industrial lanes on the west side of Gagan Pahad.'],
  west:['gaganpahad-west-sheds','Gagan Pahad West Sheds','Gagan Pahad · Industrial',25,
    'A large workshop and two narrower halls form a staggered row west of the highway.'],
  sheds:['gaganpahad-long-shed','Gagan Pahad Long Shed','Gagan Pahad · Industrial',20,
    'This narrow industrial hall follows a north–south lane along the western edge of Gagan Pahad.'],
  east:['sathamrai-east-warehouse','Sathamrai East Warehouse','Sathamrai · Industrial',18,
    'The long pale warehouse sits between the highway and the railway line, with a yard to the south.'],
  westPair:['sathamrai-west-halls','Sathamrai West Halls','Sathamrai · Industrial',22,
    'These two halls run parallel to one another along the western side of the industrial estate.'],
  lake:['sathamrai-pond-workshop','Sathamrai Pond Workshop','Sathamrai · Industrial',18,
    'A workshop north of the pond stands beside the lane that curves around its northern shore.'],
  twin:['sathamrai-works','Sathamrai South Works','Sathamrai · Industrial',18,
    'This long workshop stands south of the pond where a narrow service lane bends through the estate.'],
  estate:['sathamrai-railside-works','Sathamrai Railside Works','Sathamrai · Industrial',16,
    'A compact factory yard lies just east of the tracks as the railway curves towards Shamshabad.'],
  south:['satamrai-highway-hall','Satamrai Highway Hall','Sathamrai · Industrial',20,
    'This wide shed faces the highway near the Satamrai bus stop on the southbound road to Shamshabad.'],
  yards:['sathamrai-south-yard','Sathamrai South Yard','Sathamrai · Industrial',16,
    'The southern yard sits between the railway and the highway, just before the road bends towards Shamshabad.'],
};

export const sathamraiSites:CitySite[]=(Object.keys(entries) as Precinct[]).map(key=>{
  const [id,name,category,span,fact,...aliases]=entries[key];
  const {center,angle,ids,h}=index[key];
  const main=key==='prestige',residential=main||key==='bellagio';
  return {key:`sathamrai:${key}`,id,name,category,center:center as MapPoint,angle,span,fact,aliases,
    radius:span*.64,importance:residential?2:3,lift:Math.max(...h),labelSpan:residential?129:60,
    detailSpan:residential?[110,190]:[span*1.65,span*3],footprintIds:ids,footprintHeights:h};
});
