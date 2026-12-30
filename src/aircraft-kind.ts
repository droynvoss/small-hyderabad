import airports from './flight-airports.json' with {type:'json'};
import type { Flight } from './flight-motion';

export function helicopterCode(code:string) {
  return /^(H140|H160B?|H135|H145|H175|H125|H130|H225|A109|A119|A139|A169|A189|AW09|AS32|AS50|AS55|AS65|B06|B2(06|12|30)|B4(07|12|27|29)|B505|EC(20|30|35|45|55|75)|S76|S92|MI(8|17|26)|ALH|R22|R44|R66|HELI)$/.test(code);
}

export function isHelicopter(report:Flight) {
  return report.aircraftType?helicopterCode(report.aircraftType):report.category==='A7';
}

// OurAirports scheduled Indian airports and international hubs. Whole
// degrees suffice for a silhouette, never for plotting an aircraft.
type AirportPosition={lat:number;lon:number;indian:boolean};
const byCode=new Map<string,AirportPosition>();
function routeModel(route:NonNullable<Flight['route']>){
  if(!byCode.size)for(const [iata,row] of Object.entries(airports)){
    const [lat,lon,icao]=row as [number,number,string];
    const point={lat:lat*Math.PI/180,lon:lon*Math.PI/180,indian:/^V[AEOI]/.test(icao)};
    byCode.set(iata,point);
    if(icao)byCode.set(icao,point);
  }
  const a=byCode.get(route.origin?.code),b=byCode.get(route.destination?.code);
  if(!a||!b)return;
  if(a.indian&&b.indian)return 'A321';
  const h=Math.sin((a.lat-b.lat)/2)**2+Math.cos(a.lat)*Math.cos(b.lat)*Math.sin((a.lon-b.lon)/2)**2;
  // Use the great-circle distance only to pick a representative model.
  if(h>=Math.sin(4000/(2*6371))**2)return 'B77W';
}

const equipment:Record<string,string>={
  'C295W':'C295','C-295':'C295','C-295W':'C295','B777':'B77W','777':'B77W',
  'DH4':'DH8D','Q400':'DH8D','AT7':'AT76','AT5':'AT75','AT4':'AT42',
  '737':'B737','738':'B738','739':'B739','73H':'B738','73G':'B737','7M8':'B38M','7M9':'B39M',
  '318':'A318','319':'A319','31N':'A19N','320':'A320','321':'A321','32N':'A20N','32Q':'A21N','330':'A333','332':'A332','333':'A333','339':'A339',
  '744':'B744','748':'B748','752':'B752','753':'B753','763':'B763','76W':'B763','77L':'B77L',
  '77W':'B77W','772':'B772','773':'B773','788':'B788','789':'B789','781':'B78X','359':'A359','351':'A35K','388':'A388',
};
export function airframeCode(type:string){
  const code=type.trim().toUpperCase();
  return equipment[code]??code;
}

// An approximate silhouette is never written back to the report or card.
// Keep it through a slow taxi or a transient speed drop on the same track.
export function displayAirframe(report:Flight,previous?:string) {
  if(report.aircraftType)return airframeCode(report.aircraftType);
  if(report.category==='A7')return 'HELI';
  if(report.category==='A1')return 'C172';
  if(report.category==='A2')return 'E35L';
  // Visual proxies only for the observed services when equipment is missing.
  // Never override a type report or extend the guess across the whole fleet.
  const call=report.callsign?.replaceAll(' ','').toUpperCase();
  if(call==='SWAC1'&&report.category!=='A5')return 'C295';
  if(call==='AFL289'||call==='SU289')return 'B77W';
  const route=report.route&&routeModel(report.route);
  if(route)return route;
  if(report.category==='A5')return 'B77W';
  if(/^(MAS|MH)(?:[A-Z]?\d|$)/i.test(report.callsign??''))return 'B738';
  if(report.category||report.route)return null;
  if(previous==='C172'||previous==='E35L')return previous;
  const nearBegumpet=Math.hypot((report.lat-17.4533)*111,(report.lon-78.463)*106)<12;
  if(!nearBegumpet||(!report.ground&&(report.altitudeMeters??Infinity)>1800))return null;
  // Do not identify a private aircraft by airspeed. Use size only to
  // choose a visual proxy for an otherwise unclassified local movement.
  return report.speedKnots!=null&&report.speedKnots>=38&&report.speedKnots<120?'C172':'E35L';
}

// Share the donor across E-Jets, but keep the dimensions and advertised
// model tied to the reported aircraft type, never the operator or flight.
const eJets=new Map<string,readonly [string,number,number]>([
  ['E170',['E170',29.9,26]],['E70',['E170',29.9,26]],
  ['E75S',['E175',31.68,26]],['E75L',['E175',31.68,28.65]],
  ['E175',['E175',31.68,28.65]],['E75',['E175',31.68,28.65]],['E7W',['E175',31.68,28.65]],
  ['E190',['E190',36.24,28.72]],['E90',['E190',36.24,28.72]],
  ['E195',['E195',38.65,28.72]],['E95',['E195',38.65,28.72]],
]);
export function eJet(code:string){return eJets.get(code)}
