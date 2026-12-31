import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import { lowerTankBund } from './city-site-footprint-index.json';
import { chaiPoint, lumbiniFootprints, reflowPoint, reflowTurn } from './lumbini-layout';

type Landmark='club'|'bund'|'point'|'rajiv'|'reflow'|'lumbini'|'park'|'snow'|'stadium'|'math'|'sandhya'|'devi'|'sudarshan'|'saptagiri'|'mayuri'|'odeon';
export type LowerTankBundKey=`lower-tank-bund:${Landmark}`;

function place(key:Landmark,id:string,name:string,category:string,center:MapPoint,span:number,angle:number,
  lift:number,radius:number,fact:string,extra:Partial<CitySite>={}):CitySite {
  const footprints=key==='lumbini'?lumbiniFootprints:key==='rajiv'?['c06c6039-1e9c-459d-bdfe-73c077f61d44']:key==='club'||key==='bund'||key==='point'||key==='reflow'||key==='park'||key==='stadium'?[]:lowerTankBund[key];
  return {key:`lower-tank-bund:${key}`,id,name,category,center,span,angle,lift,radius,polar:.89,
    importance:3,detailSpan:[46,110],labelSpan:105,fact,footprintIds:footprints,...extra};
}

function kioskRoof([x,z]:MapPoint,width:number,depth:number):MapPoint[] {
  const s=Math.sin(reflowTurn),c=Math.cos(reflowTurn);
  return [[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>[x+(s*width*u-c*depth*v)/2,z+(c*width*u+s*depth*v)/2]);
}

export const lowerTankBundSites=[
  place('lumbini','lumbini-park','Lumbini Park','Hussain Sagar · Park',[82.75,-55.0],42,-2.30,1.15,19,
    'Walk past the floral clock and fountains of T. Anjaiah Lumbini Park to the lakeside laser auditorium and the boats to the Buddha statue.',{
      pin:[82.2,-57.2],importance:5,detailSpan:[93,190],labelSpan:195,clearTrees:[69.3,-66.6,96.45,-47.1],
      aliases:['T Anjaiah Lumbini Park','Lumbini Park Laser Show','Lumbini Park Boating','Lumbini Park Jetty']}),
  place('club','hyderabad-boat-club','The Hyderabad Boat Club','Hussain Sagar · Boat club',[93.77,-57.91],5.9,-.40,.79,10,
    'Founded in 1932, the club has a ship-shaped clubhouse with curved balconies overlooking Hussain Sagar.',{
      detailSpan:[93,190],labelSpan:68,aliases:['HBC','Hyderabad Boat Club']}),
  place('bund','sarvai-papanna-goud','Sardar Sarvai Papanna Goud Statue','Tank Bund · Memorial',[93.61,-39.07],3.7,1.28,.54,11,
    'An equestrian monument to Sardar Sarvai Papanna Goud stands between the entrance lane and the lake.',{
      aliases:['Sardar Sarvayi Papanna','Papadu'],labelSpan:35,detailSpan:[93,190],clearTrees:[92.1,-47.86,103.26,-37.72],
      footprintIds:['f24ce2a4-6489-436d-9b9c-99b630c91f10','71d17a1f-7dea-4842-aed1-abbf5f5df355',
        '9ac49f1b-2b3c-4d2e-8dfb-a1a196c8419c','61edbd4c-dd4e-47d3-8c29-5dfa3b32091d',
        '25775c33-ddba-4316-b8fe-9b5550948f91','fb874164-ca42-4280-8bfc-724d445bb0b7',
        'd574d0bd-8028-419c-8b8f-8720b696f5c9','2ffa237c-ffd7-4e2c-b984-ccb31c1ca3cd']}),
  place('bund','konda-laxman-bapuji','Konda Laxman Bapuji Statue','Tank Bund · Memorial',[96.18,-39.54],3.8,-.26,.45,1.4,
    'This lakeside memorial honours freedom fighter and Telangana statehood campaigner Konda Laxman Bapuji.',{
      artworkSiteId:'sarvai-papanna-goud',labelSpan:22,aliases:['Konda Lakshman Bapuji']}),
  place('point','g-venkatswamy-statue','G. Venkatswamy Statue','Tank Bund · Memorial garden',[107.66,-46.66],5.6,.72,.54,10,
    'A bronze statue of Gaddam Venkataswamy, known as Kaka, stands in a wooded garden overlooking the inlet.',{
      aliases:['Kaka statue','G Venkataswamy','Gaddam Venkataswamy'],detailSpan:[93,190],labelSpan:65,
      clearTrees:[100.2,-53.64,112.98,-40.52]}),
  place('rajiv','rajiv-gandhi-statue','Rajiv Gandhi Statue','NTR Marg · Memorial garden',[71.77,-41.80],4.5,-2.74,.58,10,
    'A bronze statue of former Prime Minister Rajiv Gandhi stands at the southern end of the formal lawns opposite the Secretariat.',{
      clearTrees:[69.65,-51.5,76.62,-39.43],detailSpan:[93,190],labelSpan:74,
      aliases:['Rajiv Gandhi Statue Park','Rajiv Gandhi Memorial NTR Marg']}),
  place('reflow','reflow-lumbini','ReFlow','NTR Marg · Public restroom',reflowPoint,4.6,-1.19,.475,2.2,
    'This solar-powered public restroom treats water on site for reuse. Look for the orange trim under the trees in the parking area outside Lumbini Park.',{
      detailSpan:[78,112],labelSpan:46,offsetLabel:true,labelRoof:kioskRoof(reflowPoint,1.24,.28),aliases:['LooCafe','Loo Cafe','ReFlow Water Systems','ReFlow public bathroom','Lumbini Park toilets']}),
  place('reflow','hyderabad-chai-adda','Hyderabadi Chai Adda','NTR Marg · Tea kiosk',chaiPoint,4.6,-1.46,.535,.45,
    'This tea counter faces the Secretariat across NTR Marg, beside ReFlow in the parking area near Gate 3 of Lumbini Park.',{
      artworkSiteId:'reflow-lumbini',labelSpan:46,labelRoof:kioskRoof(chaiPoint,.49,.29),offsetLabel:true,aliases:['Hyderabad Chai Adda','Chai Adda Lumbini Park']}),
  place('park','indira-park','Indira Park','Lower Tank Bund · Park',[188,-109],84,.94,1.15,45,
    'The public park has a rock garden, a boating pond, a skating rink and the Panchatatva therapeutic walking garden.',{
      pin:[199,-98],importance:5,detailSpan:[105,190],labelSpan:240,clearTrees:[183.5,-104.1,208.4,-85.1],
      aliases:['Indira Park Lake','Panchatatva Garden','Indira Park Skating Rink']}),
  place('snow','snow-world','Snow World','Lower Tank Bund · Indoor snow park',[169,-104],22,-2.14,1.2,8,
    'The indoor snow park beside Indira Park opened in 2004. Its main snow chamber has ice slides and artificial snowfall.',{
      clearTrees:[160,-111.5,175,-98],importance:4,footprintHeights:[1.45]}),
  place('stadium','ntr-stadium','NTR Stadium','Lower Tank Bund · Grounds',[224,-78],45,-.71,.58,21,
    'These open grounds opposite Dharna Chowk host the Hyderabad National Book Fair.',{
      detailSpan:[79,146],labelSpan:160,importance:4,clearTrees:[216.5,-89.1,229.6,-66.1],
      aliases:['NTR Grounds','NTR Stadium Grounds','Telangana Kala Bharathi','Hyderabad Book Fair']}),
  place('math','ramakrishna-math','Ramakrishna Math','Domalguda · Temple and campus',[177,-69],30,1.27,1.2,16,
    'The Universal Temple welcomes visitors for prayer and meditation. The campus also houses a library and the Vivekananda Institute of Languages.',{
      pin:[174.5,-64.8],importance:4,detailSpan:[55,124],labelSpan:143,clearTrees:[172.2,-66.65,179.0,-62.55],
      aliases:['Ramakrishna Math Hyderabad','Universal Temple of Sri Ramakrishna','Ramakrishna Mutt'],footprintHeights:[1.45,.62,1.04,1.52,.96]}),
  place('sandhya','sandhya-cinemas','Sandhya Cinemas','RTC Cross Roads · Cinema',[343.36,-21.57],13,-.24,.80,6,
    'The same complex at RTC Cross Roads houses the Sandhya 70mm and Sandhya 35mm single screens.',{
      aliases:['Sandhya 70mm','Sandhya 35mm','Sandhya Theatre','RTC X Roads'],footprintHeights:[1.83]}),
  place('devi','devi-70mm','Devi 70mm','RTC Cross Roads · Cinema',[318.45,-13.6],13,1.33,.98,5,
    'The red and cream Devi auditorium shares an entrance court with Sudarshan 35mm.',{
      aliases:['Devi Theatre','Devi 70 mm'],footprintHeights:[1.94]}),
  place('sudarshan','sudarshan-35mm','Sudarshan 35mm','RTC Cross Roads · Cinema',[319.6,-17.4],13,1.16,.96,6,
    'Pastel turquoise bays frame the landmark single-screen cinema beside Devi.',{
      aliases:['Sudharshan 35mm','Sudarshan Theatre','Sudarshan 35 mm'],footprintHeights:[1.82,.39]}),
  place('saptagiri','saptagiri-70mm','Saptagiri 70mm','RTC Cross Roads · Cinema',[336.8,-34.6],15,1.10,1.0,6,
    'Repeated scalloped bays and a gridded red facade distinguish this single-screen auditorium.',{
      aliases:['Sapthagiri 70mm','Saptagiri Theatre'],footprintHeights:[1.79]}),
  place('mayuri','sree-mayuri','Sree Mayuri','RTC Cross Roads · Former cinema',[331.1,-26.5],15,2.72,.83,6,
    'The former Sree Mayuri single screen sat behind Saptagiri. It closed in 2021.',{
      importance:2,detailSpan:[30,76],labelSpan:73,aliases:['Sri Mayuri 70mm','Sree Mayuri Theatre'],footprintHeights:[1.35]}),
  place('odeon','odeon-mall','Odeon Mall','RTC Cross Roads · Cinema and shopping',[335.1,-7],16,-1.77,2.06,7,
    'PVR INOX opened an eight-screen multiplex at Odeon Mall in 2026, on the RTC Cross Roads stretch of Chikkadpally.',{
      importance:4,detailSpan:[58,125],labelSpan:145,
      aliases:['INOX Odeon','PVR INOX RTC X Roads','Odeon Cinema','Odeon Theatre'],footprintHeights:[4.15]}),
];
