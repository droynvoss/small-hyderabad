import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import { southeast } from './city-site-footprint-index.json';

type Landmark=keyof typeof southeast;
export type SoutheastKey=`southeast:${Landmark}`;

function place(key:Landmark,id:string,name:string,category:string,center:MapPoint,span:number,angle:number,lift:number,
  radius:number,fact:string,extra:Partial<CitySite>):CitySite {
  const parts=southeast[key];
  return {key:`southeast:${key}`,id,name,category,center,span,angle,lift,radius,fact,polar:.90,
    importance:4,detailSpan:[77,149],labelSpan:121,
    footprintIds:parts.map(part=>part.id),footprintHeights:parts.map(part=>part.h),...extra};
}

export const southeastSites=[
  place('mosque','hayat-bakshi-begum-mosque','Hayat Bakshi Begum Mosque and Sarai','Hayathnagar · Heritage mosque',
    [1426.93,878.84],31,1.29,2.36,14,
    'The Qutb Shahi mosque has five arches between twin minarets. It stands on a raised terrace inside a caravanserai that sheltered travellers.',{
      pin:[1423.6,878.0],importance:6,detailSpan:[138,208],labelSpan:176,
      clearTrees:[1418.8,873.13,1434.47,883.95],
      aliases:['Hayat Bakshi Mosque','Hayat Bakhshi Masjid','Hayat Bakshi Begum Masjid','Hayathnagar Mosque','Hayathnagar Sarai']}),
  place('junction','lb-nagar-junction','LB Nagar Junction','LB Nagar · Road interchange',
    [912.1,651.7],53,-.48,1.10,58,
    'The Inner Ring Road meets the Vijayawada highway here. Flyovers and paired underpasses carry traffic through the junction near the Red Line terminus.',{
      importance:5,detailSpan:[144,226],labelSpan:174,
      aliases:['LB Nagar X Roads','L B Nagar Circle','LB Nagar Flyover','LB Nagar Underpass','LB Nagar Interchange']}),
  place('lake','mansoorabad-pedda-cheruvu','Mansoorabad Pedda Cheruvu','Mansoorabad · Lake',
    [1032.78,655.77],52,-.35,.20,33,
    'The local tank collects runoff from Mansoorabad. Its shallow shoreline and the amount of visible water change with the seasons.',{
      importance:5,detailSpan:[126,204],labelSpan:190,aliases:['Pedda Cheruvu Mansoorabad','Peddha Cheruvu','Mansoorabad Lake']}),
  place('bus','hayathnagar-bus-station','Hayathnagar Bus Station','Hayathnagar · Bus station',
    [1483.87,864.48],22,.46,.83,24,
    'This passenger stop serves the Vijayawada highway. Hayathnagar’s RTC maintenance and parking yards are farther west.',{
      pin:[1483.88,863.3],importance:5,clearTrees:[1479.52,861.15,1487.25,866.08],
      aliases:['Hayathnagar City Bus Stand','Hayathnagar Bus Stand','Hayatnagar Bus Station']}),
  place('depots','hayathnagar-rtc-depots','Hayathnagar RTC Depots','Hayathnagar · Bus depot',
    [1366.10,884.42],53,.30,.78,30,
    'TGSRTC operates two separate yards in Hayathnagar for dispatch, parking and maintenance.',{
      pin:[1363.99,876.87],importance:4,detailSpan:[112,179],labelSpan:139,
      clearTrees:[1356.02,871.78,1372.33,881.98],aliases:['Hayathnagar Bus Depot','Hayatnagar Depot','TGSRTC Hayathnagar I and II']}),
  place('tkr','tkr-college-meerpet','TKR College of Engineering and Technology','Meerpet · College',
    [757.44,908.29],45,.71,1.67,32,
    'The TKR Educational Society campus extends from the engineering college’s two courtyards to the courts, cricket ground and teaching blocks off Meerpet Road.',{
      pin:[747.9,909.3],importance:5,detailSpan:[127,212],labelSpan:160,
      clearTrees:[737.8,900.85,774.35,919.22],
      footprintIds:[...southeast.tkr.map(part=>part.id),'a6ece758-54ed-43df-9f1b-d32bfb9e494d'],
      footprintHeights:[...southeast.tkr.map(part=>part.h),.23],aliases:['TKR College','TKRCET','Teegala Krishna Reddy College','TKR Educational Society','TKR Engineering College']}),
  place('hospital','gleneagles-aware-hospital','Gleneagles AWARE Hospital','Bairamalguda · Hospital',
    [797.68,656.84],22,-1.40,3.30,13,
    'This multispecialty hospital on Nagarjuna Sagar Road was formerly known as AWARE Global Hospital.',{
      pin:[797.87,656.87],importance:5,detailSpan:[99,174],labelSpan:142,
      clearTrees:[792.10,654.17,801.00,660.26],aliases:['Gleneagles Aware Hospital LB Nagar','Aware Global Hospital','Aware Hospital','Aware Gleneagles Global Hospital']}),
  place('cinema','sushma-70mm','Sushma 70MM','Vanasthalipuram · Cinema',
    [1152.72,769.58],19,2.86,1.98,12,
    'The independent single-screen cinema serves Vanasthalipuram from just off the Vijayawada highway.',{
      pin:[1152.69,768.50],clearTrees:[1150.30,765.68,1154.28,772.85],
      aliases:['Sushma Theatre','Sushma Theater','Sushma 70 MM','Sushma 2K Dolby Digital Cinema']}),
  place('park','rajiv-gandhi-park-vanasthalipuram','Rajiv Gandhi Park','Vanasthalipuram · Park',
    [1036.61,893.27],30,1.11,.30,15,
    'The wooded neighbourhood park is one of HMDA’s theme parks. A loop of paths passes the gardens and play spaces.',{
      pin:[1038.11,890.66],clearTrees:[1030.95,887.15,1041.64,899.52],
      aliases:['Rajiv Gandhi Park Vanasthalipuram','Rajiv Gandhi Theme Park','Balaji Colony Park']}),
  place('market','vanasthalipuram-rythu-bazaar','Vanasthalipuram Rythu Bazaar','Vanasthalipuram · Farmers’ market',
    [1170.20,827.10],15,.79,.47,8,
    'The neighbourhood produce market sits off Rythu Bazaar Road near Sampurna Theatre.',{
      pin:[1171.12,827.15],clearTrees:[1167.91,825.25,1172.14,829.02],
      aliases:['Raithu Bazar Vanasthalipuram','Rythu Bazar Vanasthalipuram','Rhythu Bazaar','Vanasthalipuram Farmers Market']}),
  place('temple','sri-trinetra-hanuman-temple','Sri Trinetra Hanuman Temple','Sahebnagar · Temple',
    [1183.16,912.13],18,.34,.96,9,
    'This Sahebnagar shrine is dedicated to Trinetra Hanuman, the three-eyed form of Hanuman.',{
      pin:[1183.37,910.49],clearTrees:[1181.41,908.60,1185.12,914.66],
      aliases:['Trinetra Hanuman Temple','Sahebnagar Hanuman Temple','Trinetra Anjaneya Temple']}),
];
