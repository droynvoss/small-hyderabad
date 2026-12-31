import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import index from './workyard-index.json';
import belt from './industrial-belt-index.json';

export type Workyard='jawahar'|'jeedw'|'fath'|'sham'|'thum'|'tank'|'yousuf'|'imlibun'|'hitec'|'flyover'
  |'icd'|'fci'|'sanath'|'bala'|'kukat'|'jeed'|'cherla'|'nach'|'mall'|'uppal'|'katt'|keyof typeof belt;
export type WorkyardKey=`workyard:${Workyard}`;
export type YardKind='landfill'|'rubble'|'transfer'|'dropoff'|'freight'|'industry'|'heavy';

type Entry=[id:string,name:string,category:string,fact:string,aliases?:string[]];
const entries:Record<Workyard,Entry>={
  jawahar:['jawaharnagar-waste-complex','Jawaharnagar Waste Complex','Jawaharnagar · Legacy landfill and processing',
    'The capped legacy landfill sits beside the municipal waste processing complex. The mound relief is estimated and ground activity is simulated.',
    ['Jawahar Nagar Dump Yard','Jawaharnagar Landfill','Hyderabad Integrated MSW Facility']],
  jeedw:['jeedimetla-debris-recycling','Jeedimetla Construction Waste Recycling','Jeedimetla · Recycling yard',
    'The municipal construction-debris facility washes and screens rubble to recover reusable aggregate and sand.',
    ['Jeedimetla C&D Plant','Ramky C&D Jeedimetla','Construction Debris Plant Jeedimetla']],
  fath:['fathullaguda-debris-recycling','Fathullaguda Construction Waste Recycling','Fathullaguda · Recycling yard',
    'Construction and demolition debris is sorted, crushed and screened here for reuse in products such as paving blocks and road sub-base.',
    ['Fathullaguda C&D Plant','Fathulaguda Waste Plant','Ramky C&D Fathullaguda']],
  sham:['shamshabad-debris-recycling','Shamshabad Construction Waste Recycling','Shamshabad · Recycling yard',
    'The Shamshabad yard serves construction and demolition debris collection points in the south and west of the city.',
    ['Shamshabad C&D Plant','Shamshabad waste processing site']],
  thum:['thumukunta-debris-recycling','Thumukunta Construction Waste Recycling','Thumukunta · Recycling yard',
    'This yard processes construction debris from the northern part of Hyderabad.',
    ['Thumakunta C&D Plant','Tumukunta Waste Plant']],
  tank:['lower-tank-bund-waste-transfer','Lower Tank Bund Waste Transfer Station','Lower Tank Bund · Waste transfer',
    'Municipal collection vehicles bring waste to this compound by the eastern side of Hussain Sagar, where it is consolidated for onward transport.',
    ['GHMC Garbage Tank Bund','Lower Tank Bund Garbage Yard','Tank Bund Transfer Station']],
  yousuf:['yousufguda-waste-transfer','Yousufguda Waste Transfer Station','Yousufguda · Waste transfer',
    'This municipal transfer yard is beside Krishna Kanth Park. Collection trucks unload before the waste is hauled to central processing.',
    ['Yousufguda Dumping Yard','Krishna Kanth Park waste station','Yousufguda Transfer Station']],
  imlibun:['imlibun-waste-transfer','Imlibun Waste Transfer Station','Imlibun · Waste transfer',
    'This transfer station serves the Old City near Imlibun Park. Its mechanised facility consolidated waste for transport to Jawaharnagar.',
    ['Imliban Transfer Station','Old City Garbage Transfer Station','Imblibun waste']],
  hitec:['hitec-city-waste-transfer','HITEC City Waste Transfer Station','Khaithlapur · Waste transfer',
    'A mapped municipal waste compound off the HITEC City rail corridor. Collection vehicles consolidate their loads here for onward transport.',
    ['Hitec City Garbage Yard','Khaithlapur Waste Transfer Station','Kaithalapur Waste Yard']],
  flyover:['hitec-flyover-debris-point','HITEC City Flyover Debris Collection Point','HITEC City · Construction debris',
    'GHMC lists the HITEC City flyover as a decentralised collection point for construction and demolition debris.',
    ['Hitech Flyover C&D','HITEC City Flyover Waste','HITEC Construction Debris']],
  icd:['sanathnagar-inland-container-depot','Sanathnagar Inland Container Depot','Sanathnagar · Rail freight',
    'CONCOR’s inland container depot handles rail and truck freight. Stacking lanes run alongside its warehouses and railway sidings.',
    ['Sanatnagar ICD','CONCOR Inland Container Depot','Moosapet Container Depot','Railway Goods Shed Road']],
  fci:['fci-charlapalli-godowns','FCI Charlapalli Godowns','Charlapalli · Rail freight',
    'The Food Corporation of India depot stores bagged food grains. Freight wagons use the depot sidings, and trucks collect loads from the godowns.',
    ['Food Corporation of India Cherlapally','Cherlapalli FCI Depot','FCI Godown Road','FCIC siding','FCI Charlapalli Freight Yard']],
  // OSM works node 8389412037 and the FTCCI members' directory, panel C, page 9.
  // https://www.ftcci.in/source/downloads/AGM%202024/PANEL-C%202024.pdf#page=9
  laser:['laser-shaving-balanagar','Laser Shaving India','Balanagar · Manufacturing',
    'The Laser Shaving India plant on Narsapur Road makes blades and razors.',
    ['Laser Shaving India Private Limited','Laser Blades Balanagar','Laser Razors']],
  sanathWest:['sanathnagar-west-warehouses','West Sanathnagar Warehouses','Sanathnagar · Storage and industry',
    'A row of long sheds and smaller warehouses occupies the western end of the estate, south of the railway.',
    ['Sanath Nagar Warehouses','Sanatnagar Warehouses']],
  balaEast:['balanagar-east-workshops','East Balanagar Workshops','Balanagar · Industrial estate',
    'Short service streets divide this cluster of industrial halls on the eastern side of Narsapur Road.'],
  balaWest:['balanagar-west-workshops','West Balanagar Workshops','Balanagar · Industrial estate',
    'These workshops line the industrial corridor that runs west from Balanagar towards Kukatpally.'],
  balaSouth:['balanagar-south-workshops','South Balanagar Workshops','Balanagar · Industrial estate',
    'Parallel rows of sheds face the service roads on the southern edge of the estate.'],
  balaRail:['balanagar-railside-workshops','Balanagar Railside Workshops','Balanagar · Industrial estate',
    'These workshops occupy the narrow strip between the main road and the Sanathnagar railway lines.'],
  bolNorth:['bollaram-north-workshops','North Bollaram Workshops','Bollaram · Industrial estate',
    'Large factory roofs mark the northern edge of the industrial area beside Bollaram village.',
    ['Bolaram Industrial Area','Bollaram IDA North']],
  bolCentre:['bollaram-central-workshops','Bollaram Industrial Area','Bollaram · Manufacturing',
    'A grid of diagonal roads separates the long production halls in the centre of the Bollaram estate.',
    ['IDA Bollaram','Bollaram Industrial Estate','Bolaram Industrial Estate']],
  bolWest:['bollaram-west-workshops','West Bollaram Workshops','Bollaram · Industrial estate',
    'The western side of the estate has larger factory plots with space between the production halls.'],
  bolPark:['bollaram-south-workshops','South Bollaram Workshops','Bollaram · Industrial estate',
    'The southern rows of industrial sheds follow the diagonal streets near Teja Plastics.'],
  bolEast:['bollaram-east-workshops','East Bollaram Workshops','Bollaram · Industrial estate',
    'These factory compounds stand on the eastern approach to the estate from Bachupally.',
    ['Bachupally Industrial Road','Bachupalli Industrial Road']],
  bolSouth:['bollaram-bachupally-workshops','Bollaram Road Workshops','Bachupally · Manufacturing',
    'Industrial halls continue along the road from Bollaram towards Bachupally and Miyapur.',
    ['Bachupally Industrial Area','Bachupalli Industrial Area']],
  sanath:['sanathnagar-industrial-estate','Sanathnagar Industrial Estate','Sanathnagar · Manufacturing',
    'One of Hyderabad’s older industrial estates, tucked between the railway corridor and adjoining neighbourhoods.',
    ['Sanath Nagar Industrial Estate','Sanatnagar Industrial Area']],
  bala:['balanagar-industrial-estate','Balanagar Industrial Estate','Balanagar · Manufacturing',
    'The Balanagar estate includes older factory compounds and smaller engineering workshops along its internal streets.',
    ['Balanagar Kukatpally Industrial Belt','IDA Balanagar','Balanagar Industrial Area']],
  kukat:['kukatpally-industrial-estate','Kukatpally Industrial Estate','Kukatpally · Manufacturing',
    'The workshops of the Kukatpally estate are part of the western industrial belt that continues into Balanagar.',
    ['IE Kukatpally','Kukatpally Industrial Area','Prashanti Nagar Industrial Estate']],
  jeed:['jeedimetla-industrial-area','Jeedimetla Industrial Area','Jeedimetla · Manufacturing',
    'The large estate was laid out in phases. Long production sheds and smaller workshops share its branching industrial roads.',
    ['IDA Jeedimetla','Jeedimetla Industrial Estate']],
  cherla:['cherlapally-industrial-area','Cherlapally Industrial Area','Cherlapally · Manufacturing',
    'The estate sits near the eastern railway corridor and was developed in multiple phases.',
    ['IDA Cherlapalli','Industrial Estate Cherlapally','Cherlapally Industrial Park']],
  // Company locations checked against OSM works nodes 8389224216, 8389264117 and 8389264118.
  // https://www.elmotalternators.com/contact.php
  // https://www.voith.com/corp-en/about-us/markets-locations/india.html
  elmot:['elmot-alternators-nacharam','Elmot Alternators','Nacharam · Electrical machinery',
    'Elmot makes rotating electrical machines, including brushless alternators, at its Nacharam estate.',
    ['Elmot Estate','Elmot Alternators Private Limited']],
  voith:['voith-turbo-nacharam','Voith Turbo','Nacharam · Mechanical engineering',
    'Voith Turbo’s Hyderabad works are in the Nacharam industrial estate. The company makes drive systems for transport and industry.',
    ['Voith Turbo Hyderabad','Voith Turbo Private Limited']],
  voith2:['voith-turbo-plant-2','Voith Turbo Plant 2','Nacharam · Mechanical engineering',
    'The second mapped Voith Turbo workshop stands east of Elmot along the same industrial street.',
    ['Voith Turbo Plant II Nacharam']],
  nachWest:['nacharam-west-workshops','West Nacharam Workshops','Nacharam · Industrial estate',
    'Long workshops and smaller sheds line the approach to the railway corridor on the west side of the estate.'],
  nachEast:['nacharam-east-workshops','East Nacharam Workshops','Nacharam · Industrial estate',
    'Factory halls extend east along the industrial road towards Mallapur.'],
  mallNorth:['mallapur-north-workshops','North Mallapur Workshops','Mallapur · Industrial estate',
    'The northern section of the estate has rows of production sheds set back from narrow service lanes.'],
  jeedWest:['jeedimetla-west-workshops','West Jeedimetla Workshops','Jeedimetla · Industrial estate',
    'These manufacturing compounds occupy the western side of the industrial area near the bus depot.'],
  jeedNorth:['jeedimetla-north-workshops','North Jeedimetla Workshops','Jeedimetla · Industrial estate',
    'The northern estate mixes deep industrial halls with smaller workshops on intersecting service roads.'],
  shapur:['shapur-nagar-workshops','Shapur Nagar Workshops','Jeedimetla · Industrial estate',
    'These workshops stand east of Shapur Nagar on the southern side of the Jeedimetla industrial area.',
    ['Shahpur Nagar Industrial Area','Shapur Nagar IDA Jeedimetla']],
  nach:['nacharam-industrial-area','Nacharam Industrial Area','Nacharam · Manufacturing',
    'The Nacharam estate forms part of the eastern industrial belt alongside Mallapur and Cherlapally.',
    ['IDA Nacharam','Nacharam Mallapur Industrial Belt','Nacharam Industrial Estate']],
  mall:['mallapur-industrial-area','Mallapur Industrial Area','Mallapur · Manufacturing',
    'The Mallapur estate’s two phases adjoin the larger industrial districts in eastern Hyderabad.',
    ['IDA Mallapur','Mallapur Industrial Estate','Mallapur Industrial Park']],
  uppal:['uppal-industrial-estate','Uppal Industrial Estate','Uppal · Manufacturing',
    'Production and logistics compounds extend south of the main Uppal road, near the Nagole corridor.',
    ['IDA Uppal','Uppal Industrial Area','Uppal Industrial Park']],
  katt:['kattedan-industrial-estate','Kattedan Industrial Estate','Kattedan · Manufacturing',
    'Industrial sheds and storage yards spread along crossing roads on both sides of the Kattedan industrial belt.',
    ['Katedan Industrial Area','Kattedan Industrial Area','Kattedan Industrial Park']],
};

const layout={...index,...belt} as unknown as Record<Workyard,{kind:YardKind;c:MapPoint;span:number;radius:number;footprints:[string,number][]}>;
export const workyardSites:CitySite[]=(Object.entries(entries) as [Workyard,Entry][]).map(([key,[id,name,category,fact,aliases]])=>{
  const {kind,c,span,radius,footprints}=layout[key];
  const named=key==='laser'||key==='elmot'||key==='voith'||key==='voith2';
  const large=kind==='industry'||kind==='heavy'||kind==='landfill'||kind==='freight';
  return {
    key:`workyard:${key}`,id,name,category,fact,aliases,center:c,span,radius,
    angle:key==='laser'?1.297:key==='elmot'?-1.06:key==='voith'?1.998:key==='voith2'?2.19:key==='icd'?.62:key==='jawahar'?.19:.43,polar:.89,
    lift:named?.8:kind==='landfill'?3.6:kind==='heavy'?2.3:large?1.7:1,
    importance:large?4:2,labelSpan:named?49:large?195:125,detailSpan:named?[42,86]:large?[Math.max(116,span*1.07),Math.max(245,span*1.83)]:[75,144],
    footprintIds:footprints.map(([id])=>id),footprintHeights:footprints.map(([,h])=>h),
  };
});
export const workyardKinds=layout;

