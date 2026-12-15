import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import { lowerTankBund } from './city-site-footprint-index.json';
import { lumbiniFootprints } from './lumbini-layout';

type Landmark='lumbini'|'park'|'snow'|'stadium'|'math'|'sandhya'|'devi'|'sudarshan'|'saptagiri'|'mayuri'|'odeon';
export type LowerTankBundKey=`lower-tank-bund:${Landmark}`;

function place(key:Landmark,id:string,name:string,category:string,center:MapPoint,span:number,angle:number,
  lift:number,radius:number,fact:string,extra:Partial<CitySite>={}):CitySite {
  const footprints=key==='lumbini'?lumbiniFootprints:key==='park'||key==='stadium'?[]:lowerTankBund[key];
  return {key:`lower-tank-bund:${key}`,id,name,category,center,span,angle,lift,radius,polar:.89,
    importance:3,detailSpan:[46,110],labelSpan:105,fact,footprintIds:footprints,...extra};
}

export const lowerTankBundSites=[
  place('lumbini','lumbini-park','Lumbini Park','Hussain Sagar · Park',[82.75,-55.0],42,-2.30,1.15,19,
    'T. Anjaiah Lumbini Park has a lakeside laser auditorium and two boat landings for trips to the Buddha statue.',{
      pin:[82.2,-57.2],importance:5,detailSpan:[93,190],labelSpan:195,clearTrees:[69.3,-64.2,95.9,-47.1],
      aliases:['T Anjaiah Lumbini Park','Lumbini Park Laser Show','Lumbini Park Boating','Lumbini Park Jetty']}),
  place('park','indira-park','Indira Park','Lower Tank Bund · Park',[188,-109],84,.94,1.15,45,
    'The public park has a rock garden, a boating pond, a skating rink and the Panchatatva therapeutic walking garden.',{
      pin:[199,-98],importance:5,detailSpan:[105,190],labelSpan:240,clearTrees:[183.5,-104.1,208.4,-85.1],
      aliases:['Indira Park Lake','Panchatatva Garden','Indira Park Skating Rink']}),
  place('snow','snow-world','Snow World','Lower Tank Bund · Indoor snow park',[169,-104],22,-2.14,1.2,8,
    'The indoor snow park beside Indira Park opened in 2004. Its main snow chamber has ice slides and artificial snowfall.',{
      clearTrees:[165.2,-108,172.5,-100.2],importance:4,footprintHeights:[1.45]}),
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
