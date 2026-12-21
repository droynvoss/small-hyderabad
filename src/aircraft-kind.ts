import type { Flight } from './flight-motion';

export function helicopterCode(code:string) {
  return /^(H140|H160B?|H135|H145|H175|H125|H130|H225|A109|A119|A139|A169|A189|AW09|AS32|AS50|AS55|AS65|B06|B2(06|12|30)|B4(07|12|27|29)|B505|EC(20|30|35|45|55|75)|S76|S92|MI(8|17|26)|ALH|R22|R44|R66|HELI)$/.test(code);
}

export function isHelicopter(report:Flight) {
  return report.aircraftType?helicopterCode(report.aircraftType):report.category==='A7';
}

// An approximate silhouette is never written back to the report or card.
// Keep it through a slow taxi or a transient speed drop on the same track.
export function displayAirframe(report:Flight,previous?:string) {
  if(report.aircraftType)return report.aircraftType;
  if(report.category==='A7')return 'HELI';
  if(report.category==='A1')return 'C172';
  if(report.category==='A2')return 'E35L';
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
