import type { Station } from './transit-data';
import survey from './metro-station-survey.json';

export type MetroPlatform=NonNullable<Station['platforms']>[number];
export type StationArm=[across:number,along:number,direction:number];
type Profile=[length:number,width:number,offset:number,arms:StationArm[]];
export type Frontage=[station:string,style:'retail'|'office'|'glass'|'civic'|'cinema'|'apartment'|'row'|'market',name:string];

const platforms=survey.stations as unknown as Record<string,Record<string,Profile>>;
export const metroFootprintIds=survey.replace;
export const metroFrontages=survey.frontages as unknown as Record<string,Frontage>;
const defaultProfile:Profile=[13.4,2.24,0,[]];

export function metroProfile(stationId:string,line:string) {
  return platforms[stationId]?.[line]??defaultProfile;
}

export const metroStationNotes:Record<string,string> = {
  'metro-miyapur':'Red Line terminus with depot and bus connections.',
  'metro-ameerpet':'Change between the Red and Blue lines. The Red Line platforms sit above the Blue Line and share a concourse.',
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
