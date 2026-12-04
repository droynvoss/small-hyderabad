import type { MapPoint, Station } from './transit-data';
import survey from './metro-station-survey.json';

export type MetroPlatform=NonNullable<Station['platforms']>[number];
export type StationArm=[across:number,along:number,direction:number];
type Profile=[length:number,width:number,offset:number,arms:StationArm[]];
export type Frontage=[station:string,style:'retail'|'office'|'glass'|'civic'|'cinema'|'apartment'|'row'|'market',name:string];

const platforms=survey.stations as unknown as Record<string,Record<string,Profile>>;
export const metroFootprintIds=survey.replace;
export const metroFrontages:Record<string,Frontage>={
  ...survey.frontages as unknown as Record<string,Frontage>,
  '744ba94b-a3ec-466a-a6db-e511eb706726':['metro-ameerpet','retail','South India Shopping Mall'],
  'bc89e6a5-e8ed-4ee7-8a73-120fda9aef94':['metro-ameerpet','retail',''],
  '557cd990-95f5-471c-96ee-554fd216876b':['metro-ameerpet','market',''],
};
export const uppalIsland:MapPoint[]=[
  [1009.86,38.77],[1010.48,39.71],[1011.24,39.85],[1012.20,39.14],[1012.26,38.31],
  [1011.78,37.63],[1010.97,37.41],[1010.26,37.72],[1009.86,38.77],
];
export const uppalIslandCenter:MapPoint=[1011.06,38.63];
const defaultProfile:Profile=[13.4,2.24,0,[]];

export function metroProfile(stationId:string,line:string) {
  return platforms[stationId]?.[line]??defaultProfile;
}

export const metroStationNotes:Record<string,string> = {
  'metro-miyapur':'Red Line terminus with depot and bus connections.',
  'metro-ameerpet':'Change between the Red and Blue lines. The Red Line platforms sit above the Blue Line, with stairs and lifts linking the concourses.',
  'metro-panjagutta':'The Red Line station has a pedestrian skywalk to Next Galleria Mall.',
  'metro-irrum-manzil':'A covered skywalk connects the station to Next Galleria Mall near the Civil Supplies Bhavan.',
  'metro-mahatma-gandhi-bus-station':'Change between the Red and Green lines. The Green Line platforms sit above the Red Line, and skywalks connect the bus terminal and Chaderghat.',
  'metro-uppal':'The circular skywalk links the Blue Line station and the streets around Uppal Junction.',
  'metro-secunderabad-east':'This Blue Line stop has four station arms. Arm C is the railway-station side and Arm D serves Sangeet Crossroads.',
  'metro-hitec-city':'The station’s skywalk connects toward the Cyber Towers side of HITEC City.',
  'metro-raidurg':'Blue Line terminus. A skywalk crosses HITEC City Road to the Mindspace campus.',
  'metro-rtc-cross-roads':'The Green Line station serves the RTC Cross Roads cinema district, including Sandhya and Sree Mayuri.',
  'metro-begumpet':'The Blue Line stop connects with Begumpet railway station nearby.',
  'metro-l-b-nagar':'Red Line terminus at the junction of Inner Ring Road and the Vijayawada highway.',
};
