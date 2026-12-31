import type { CitySite } from './city-site-places';
import survey from './freight-index.json';

type District=keyof typeof survey;
export type FreightKey=`freight:${District}`;

function place(key:District,site:Omit<CitySite,'key'|'footprintIds'|'footprintHeights'>):CitySite{
  const {ids,heights}=survey[key];
  return {...site,key:`freight:${key}`,footprintIds:ids,footprintHeights:heights};
}

// Use geographic descriptions for groups of sheds with no verified occupant.
function district(key:District,id:string,name:string,x:number,z:number,span:number,angle:number,fact:string):CitySite{
  const east=key==='works'||key==='press'||key==='phase';
  return place(key,{id,name,category:east?'Cherlapally · Industrial estate':'Kandlakoya · Warehousing',
    center:[x,z],span,angle,lift:1.16,importance:1,radius:span*.92,labelSpan:Math.min(110,span*2),
    detailSpan:[Math.max(84,span*1.6),Math.max(160,span*2.6)],fact});
}

export const freightSites:CitySite[]=[
  place('cmr',{
    id:'cmr-technical-campus',name:'CMR Technical Campus',category:'Kandlakoya · Engineering college',
    center:[242,-2136],pin:[251,-2143],span:38,radius:31,angle:2.93,lift:2.23,importance:4,
    clearTrees:[222,-2148,261,-2127],labelSpan:206,detailSpan:[108,172],aliases:['CMRTC','CMR Technical Campus Kandlakoya','CMR Technical Campus Kandlakoi'],
    fact:'The main teaching block looks out over the entrance drive near ORR Exit 6. Across the playing field, a row of open courtyards brings daylight into the west wing.',
  }),
  place('klr',{
    id:'klr-industries-cherlapally',name:'KLR Industries',category:'Cherlapally · Drilling equipment',
    center:[1320,-784],pin:[1316.5,-789],span:29,radius:24,angle:-.27,lift:1.25,importance:3,
    labelSpan:152,detailSpan:[93,161],aliases:['KLR Universal','KLR Industries Cherlapalli','KLR drilling rigs'],
    fact:'KLR builds drilling rigs in Cherlapally. Look for the folded masts in the open yard beside the two long assembly halls.',
  }),
  district('outer','kandlakoya-orr-warehouse','Kandlakoya ORR Warehouse',172,-2170,20,-.19,
    'A single wide shed stands between the local approach road and the Outer Ring Road.'),
  district('west','kandlakoya-west-sheds','West Kandlakoya Warehouses',169,-2127,26,.26,
    'The long roofs run parallel to one another in this cluster west of the college.'),
  district('bypass','kandlakoya-north-godowns','Kandlakoya North Godowns',208,-2145,29,.63,
    'A long storage hall and its smaller neighbours sit just west of CMR Technical Campus.'),
  district('road','kandlakoya-highway-godowns','Medchal Road Godowns',330,-2107,21,-.3,
    'A wide warehouse and a narrow loading building share this plot east of the highway.'),
  district('medchal','kandlakoya-three-sheds','Kandlakoya Warehouse Row',186,-2056,26,.41,
    'Three large parallel roofs turn at an angle to the highway, following the local road.'),
  district('south','kandlakoya-south-yards','South Kandlakoya Warehouses',218,-1989,46,-.51,
    'Two groups of warehouses meet here. The eastern sheds follow the diagonal approach to Medchal Road.'),
  district('east','kandlakoya-east-yards','East Kandlakoya Warehouses',386,-2032,56,.43,
    'Narrow loading lanes divide the rows of sheds east of the highway.'),
  place('circle',{
    id:'prabhakar-warehouse-kandlakoya',name:'Prabhakar Warehouse',category:'Kandlakoya · Warehousing',
    center:[211.65,-2109.76],span:17,radius:14,angle:1.07,lift:1.28,importance:2,labelSpan:77,detailSpan:[76,136],
    fact:'A loop road wraps around this long hall west of CMR Technical Campus. Trucks enter at the northeast corner.',
  }),
  place('dispatch',{
    id:'devar-yamjal-dispatch-yard',name:'Devar Yamjal Dispatch Yard',category:'Devar Yamjal · Logistics',
    center:[428.6,-1973.66],span:20,radius:15,angle:.88,lift:1.43,importance:2,labelSpan:80,detailSpan:[82,149],
    aliases:['Devaryamjal Warehouse','Devarayamjal Dispatch Yard'],
    fact:'Three parallel roof ridges run the length of the warehouse. The loading apron opens onto the lane at the southeast corner.',
  }),
  place('row',{
    id:'devar-yamjal-warehouse-rows',name:'Devar Yamjal Warehouse Rows',category:'Devar Yamjal · Warehousing',
    center:[414,-1993],span:49,radius:39,angle:.35,lift:1.2,importance:1,labelSpan:101,detailSpan:[92,166],
    aliases:['Devaryamjal Godowns','Devarayamjal Warehouse Rows'],
    fact:'The roofs change direction at the fork in the service road. Long halls line the northern lane, with smaller sheds clustered around the southern yards.',
  }),
  district('works','cherlapally-north-works','Cherlapally North Workshops',1436,-785,56,.39,
    'The streets in the northern part of the estate swing diagonally around a grid of small workshops and longer production halls.'),
  district('press','cherlapally-east-works','Cherlapally East Workshops',1483,-707,51,-.27,
    'Short parallel streets serve the close rows of production sheds along the eastern edge of the estate.'),
  district('phase','cherlapally-west-works','Cherlapally West Workshops',1340,-704,18,-.38,
    'A compact set of workshops stands on the western approach to the industrial estate.'),
];
