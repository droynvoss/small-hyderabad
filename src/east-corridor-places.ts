import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import ids from './east-corridor-footprints.json';

export const corridorAlignment:MapPoint[]=[
  [1022,39.45],[1056.5,39.71],[1096,39.57],[1147.1,38.20],[1172.35,32.12],[1180.48,31.74],
  [1217.12,40.23],[1228.20,43.03],[1237.67,42.05],[1241.6,40.12],[1255.65,24.03],
  [1277.44,9.21],[1295.95,2.81],[1328.55,-7.24],[1367.96,-20.89],[1400,-31.14],
  [1436.66,-42.31],[1470,-56.51],[1508.58,-71.16],[1538.95,-82.99],[1544.71,-82.89],
  [1565.01,-79.91],[1568.31,-80.39],[1594.4,-90.18],[1626.1,-99.75],
];
export const corridorSlices=[
  [1022,1098],[1098,1175],[1175,1246],[1246,1325],[1325,1400],
  [1400,1475],[1475,1555],[1555,1626.1],
] as const;
export const corridorSiteIds=corridorSlices.map((_,i)=>i===5?'uppal-narapally-elevated-corridor':'uppal-narapally-works-'+i);

export type EastCorridorKey='miyapur-metro-depot'|'jbs-metro-depot'|`uppal-east:${'deer'|'shanthi'|'jatayu'|'uppal-bus'|'chengicherla-bus'|'kamans'|'nalla'|'peer'|'chintal'|'work'}`;

function east(part:EastCorridorKey,id:string,name:string,category:string,center:MapPoint,span:number,radius:number,fact:string,
  extra:Partial<CitySite>={}):CitySite {
  return {key:part,id,name,category,center,span,radius,angle:.73,polar:.92,lift:.42,importance:3,
    detailSpan:[Math.max(63,span+15),Math.max(128,span+81)],labelSpan:Math.max(120,span+73),
    fact,footprintIds:[],...extra};
}

const works=corridorSlices.map(([start,end],i)=>{
  const x=(start+end)/2;
  const j=corridorAlignment.findIndex(([u])=>u>=x);
  const [a,b]=corridorAlignment[j-1],[c,d]=corridorAlignment[j];
  return east('uppal-east:work',corridorSiteIds[i],'Uppal–Narapally Elevated Corridor','NH 163 · Under construction',
    [x,b+(x-a)/(c-a)*(d-b)],78,50,
    'The elevated corridor is under construction along the Hyderabad–Warangal highway. Traffic uses the surface carriageways.',
    {detailSpan:[128,202],labelSpan:175,angle:.26,importance:2,lift:1.66,footprintIds:ids.frontages[i],
      aliases:['Uppal Flyover','Uppal Narapally Flyover','Warangal Highway construction']});
});
export const eastCorridorContext=works.filter((_,i)=>i!==5);
export const retiredLakeshoreFootprints=ids['retired-lakeshore'];

export const eastCorridorSites:CitySite[]=[
  east('jbs-metro-depot','jbs-metro-rail-depot','JBS Metro Depot','Secunderabad · Green Line stabling',
    [333.2,-471.2],45,31,'The Green Line’s elevated turnback and stabling tracks extend north of the passenger platforms at JBS Parade Ground.',
    {pin:[333.9,-478.7],lift:1.66,importance:3,aliases:['JBS Metro Stabling','Green Line Depot','Parade Ground Metro Depot']}),
  east('miyapur-metro-depot','miyapur-metro-rail-depot','Miyapur Metro Depot','Miyapur · Red Line train yard',
    [-991.2,-1071.4],104,81,
    'The Red Line depot stables, washes and inspects trains. A curved connecting line links the yard to the elevated tracks at Miyapur.',
    {pin:[-999.1,-1082.5],angle:1.02,lift:1.17,importance:4,detailSpan:[140,233],labelSpan:210,footprintIds:ids.miyapur,
      clearTrees:[-1026,-1108,-963,-1063],aliases:['Miyapur Metro Rail Depot','Miyapur Train Yard','Miyapur Red Line Depot','Miyapur Maintenance Depot']}),
  east('uppal-east:deer','bhagyanagar-nandanavanam','Bhagyanagar Nandanavanam Deer Park','Narapally · Urban forest',
    [1670,-101.1],84,69,'The Narepally-I forest park has a canopy walk and a watchtower overlooking the deer park.',
    {pin:[1672.23,-100.09],angle:.80,importance:4,labelSpan:189,aliases:['Narapally Deer Park','Bhagyanagar Nandana Vanam','Bhagyanagar Nandanavanam Park']}),
  east('uppal-east:shanthi','shanthi-vanam-medipally','Shanthi Vanam','Medipally · Urban forest',
    [1493.5,-119.2],65,78,'The Medipally-II forest park has an open-air gym, a children’s play area and an herbal garden.',
    {pin:[1499.87,-118.17],angle:1.1,aliases:['Shanthivanam','Shanthi Vanam Medipally Park','Shanti Vanam']}),
  east('uppal-east:jatayu','jatayu-urban-park','Jatayu Urban Park','Parvathapur · Urban forest',
    [1631,14.8],64,52,'Jatayu Urban Park occupies the Medipally-I forest block. The entrance off CPRI Road is framed by sculpted tree trunks.',
    {pin:[1616.37,28.96],aliases:['Jatayu Park','Medipally I Urban Forest Park']}),
  east('uppal-east:uppal-bus','uppal-tgsrtc-depot','Uppal Bus Depot','Boduppal · TGSRTC depot',
    [1323.7,4.8],27,14,'The TGSRTC depot and its street stops serve city buses along NH 163.',
    {angle:.90,clearTrees:[1317,-3.4,1330,13.5],footprintIds:ids['uppal-bus'],aliases:['Uppal RTC Depot','TGSRTC Uppal Bus Depot','Uppal Depot Bus Stop']}),
  east('uppal-east:chengicherla-bus','chengicherla-tgsrtc-depot','Chengicherla Bus Depot','Chengicherla · TGSRTC depot',
    [1543.3,-157.2],27,14,'City buses start and finish routes at the Chengicherla yard beside the forest edge.',
    {angle:1.09,clearTrees:[1537,-164.6,1548,-150.9],footprintIds:ids['chengicherla-bus'],aliases:['Changicherla Bus Depot','Chengicherla RTC Depot','TGSRTC Chengicherla Depot']}),
  east('uppal-east:kamans','boduppal-kaman','Boduppal Kaman','Boduppal · Bus stops and junction',
    [1295.95,2.81],21,11,'The junction on the Hyderabad–Warangal highway is a stop on the Uppal to Chengicherla bus corridor.',
    {importance:2,aliases:['Boduppal Gateway','Boduppal Kaman Bus Stop','Boduppal X Roads']}),
  east('uppal-east:kamans','peerzadiguda-kaman','Peerzadiguda Kaman','Peerzadiguda · Bus stops and junction',
    [1243.4,42.05],23,13,'Peerzadiguda Kaman Road branches from the highway east of Uppal Nalla Cheruvu.',
    {importance:2,aliases:['Pirzadiguda Kaman','Peerjadiguda Kaman','Peerzadiguda Kaman Road']}),
  east('uppal-east:nalla','uppal-nalla-cheruvu','Uppal Nalla Cheruvu','Uppal · Restored lake',
    [1208,17.6],91,49,'HYDRAA restored this lake beside the highway and added a walking loop, seating and lakeside shelters.',
    {angle:.46,importance:4,labelSpan:197,aliases:['Nallacheruvu Uppal Mini Tank Bund','Uppal Mini Tank Bund','Nalla Cheruvu Uppal']}),
  east('uppal-east:peer','peerzadiguda-cheruvu','Peerzadiguda Cheruvu','Peerzadiguda · Lake',
    [1373.7,78.2],72,40,'The lake sits north of the Musi inside Peerzadiguda, with a narrow edge of open ground between its banks and the surrounding streets.',
    {aliases:['Pirzadiguda Cheruvu','Peerzadiguda Lake']}),
  east('uppal-east:chintal','chintal-cheruvu-chengicherla','Chintal Cheruvu, Chengicherla','Chengicherla · Lake',
    [1520.3,-208.4],75,42,'HMDA records Chintal Cheruvu in Chengicherla as lake 2622. The lake lies just north of the bus depot and west of the forest.',
    {aliases:['Chengicherla Chintal Cheruvu','Chintal Lake Chengicherla','Chengi Cherla Perumala Cheruvu']}),
  works[5],
];
