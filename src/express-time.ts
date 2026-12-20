import { regionalServices } from './regional-services.ts';
import { applyRenumbering, datedServices } from './dated-services.ts';
import { additionalHyderabadExpress } from './hyderabad-express-services.ts';
import roster from './express-service-roster.json' with {type:'json'};
import type { ExpressRollingStock } from './secunderabad-rolling-stock.ts';
import corridors from './express-rail-corridors.json' with {type:'json'};
import {DAY_SECONDS, IST_OFFSET_MS, localMidnight, railCallOffset, reportedRailSpeedKmh, type ActiveMetroTrip, type RailProgress} from './metro-time.ts';
import {METRES_PER_MAP_UNIT} from './geo.mjs';

// The reopened Lallaguda chord stitches these two mapped yard approaches.
export const lallagudaChord={p:corridors['east-south-direct'].p.slice(61,74),k:'rail'};

type Corridor=keyof typeof corridors;
type Stop=[station:string,arrival:string,departure?:string];
type OperatingDay=0|1|2|3|4|5|6;
type VandeLivery='white-blue'|'saffron';
const engineNames={
  wap4:'WAP-4',wap7:'WAP-7',wag9:'WAG-9','lhb-wap5':'WAP-5','lhb-wdp4d':'WDP-4D',
  'lhb-amrit-wap5':'WAP-5','lhb-amrit-wap7':'WAP-7',
};
type ExpressEngine=keyof typeof engineNames;
type ExpressEquipment={consist:'icf';engine:ExpressEngine}|
  {consist:'lhb';engine:ExpressEngine;coachLivery?:'shatabdi'|'humsafar'|'amrit'}|
  {consist:'memu'|'demu';formation:readonly ExpressRollingStock[]}|
  {consist:'vande-bharat';livery:VandeLivery};
type TemporaryStops={from:string;through:string;stops:readonly Stop[]};
export type ExpressService=ExpressEquipment&{
  number:string;
  name:string;
  operator?:string;
  kind?:string;
  origin?:string;
  destination?:string;
  formation?:readonly ExpressRollingStock[];
  coaches:number;
  corridor:Corridor;
  days:readonly OperatingDay[];
  from:string;
  through?:string;
  stops:readonly Stop[];
  temporaryStops?:TemporaryStops;
};
export type ExpressRun={
  service:ExpressService;
  trip:ActiveMetroTrip['trip'];
  temporaryTrip?:ActiveMetroTrip['trip'];
  path:readonly number[][];
  direction:1|-1;
};

const daily:[0,1,2,3,4,5,6]=[0,1,2,3,4,5,6];
const exceptTuesday=[0,1,3,4,5,6] as const;
const exceptWednesday=[0,1,2,4,5,6] as const;
const longDistanceReview='2026-12-06';
const [CHZ,SC,BMT,LPI,HYB,KCG]=['charlapalli','secunderabad-junction','begumpet','lingampalli',
  'hyderabad-deccan-nampally','kacheguda'];

// Stop times are the local Hyderabad calendar day. Inbound Belagavi trains
// cross midnight before reaching the mapped corridor. Edge times approximate
// the crossing from adjacent published timings, and are never advertised stops.
export const expressServices:readonly ExpressService[]=applyRenumbering([
  // Railway Board CC-115 table 3, via the Warangal main line.
  {number:'17045',name:'Charlapalli–Anakapalle Express',consist:'icf',engine:'wap7',coaches:24,
    corridor:'through',days:[6],from:'2026-05-09',stops:[[CHZ,'20:02','20:05'],['east-edge','20:14']]},
  {number:'17046',name:'Anakapalle–Charlapalli Express',consist:'icf',engine:'wap7',coaches:24,
    corridor:'through',days:[1],from:'2026-05-04',stops:[['east-edge','07:11'],[CHZ,'07:20','07:23']]},
  // SCR PR 118. Railway Board CC-115 specifies the LHB consist for this pair.
  {number:'17071',name:'Hyderabad–Belagavi Express',consist:'lhb',engine:'wap7',coaches:22,
    corridor:'nampally',days:[4],from:'2026-05-21',stops:[[HYB,'16:27','16:30'],[BMT,'16:40','16:42'],[LPI,'17:08','17:10'],['west-edge','17:17']]},
  {number:'17072',name:'Belagavi–Hyderabad Express',consist:'lhb',engine:'wap7',coaches:22,
    corridor:'nampally',days:[6],from:'2026-05-16',stops:[['west-edge','05:04'],[LPI,'05:13','05:15'],[BMT,'05:25','05:27'],[HYB,'07:00','07:03']]},
  // SCR PR 119. The dated regularisation circular gives this pair 24 ICF coaches.
  {number:'17073',name:'Secunderabad–Belagavi Express',consist:'icf',engine:'wap4',coaches:24,
    corridor:'through',days:[1],from:'2026-05-18',stops:[[SC,'16:27','16:30'],[BMT,'16:40','16:42'],[LPI,'17:08','17:10'],['west-edge','17:17']]},
  {number:'17074',name:'Belagavi–Secunderabad Express',consist:'icf',engine:'wap4',coaches:24,
    corridor:'through',days:[3],from:'2026-05-20',stops:[['west-edge','05:04'],[LPI,'05:13','05:15'],[BMT,'05:43','05:45'],[SC,'07:15','07:18']]},
  // SCR PR 120 and Railway Board CC-115.
  {number:'17075',name:'Charlapalli–Belagavi Express',consist:'icf',engine:'wap7',coaches:24,
    corridor:'through',days:[6],from:'2026-05-16',stops:[[CHZ,'15:57','16:00'],[SC,'16:25','16:30'],[BMT,'16:40','16:42'],[LPI,'17:08','17:10'],['west-edge','17:17']]},
  {number:'17076',name:'Belagavi–Charlapalli Express',consist:'icf',engine:'wap7',coaches:24,
    corridor:'through',days:[1],from:'2026-05-18',stops:[['west-edge','05:04'],[LPI,'05:13','05:15'],[BMT,'05:43','05:45'],[SC,'06:40','06:45'],[CHZ,'08:45','08:48']]},
  // SCR PR 335 publishes local timings for the daily Intercity pair.
  {number:'12795',name:'Vijayawada–Lingampalli Intercity',consist:'lhb',engine:'wap7',coaches:22,
    corridor:'through',days:daily,from:'2026-09-04',stops:[['east-edge','21:46'],[SC,'22:10','22:15'],[BMT,'22:24','22:25'],[LPI,'23:35','23:38']]},
  {number:'12796',name:'Lingampalli–Vijayawada Intercity',consist:'lhb',engine:'wap7',coaches:22,
    corridor:'through',days:daily,from:'2026-09-04',stops:[[LPI,'04:37','04:40'],[BMT,'04:59','05:00'],[SC,'05:20','05:25'],['east-edge','05:49']]},
  // SCR PR 199 revised this pair; revenue stops south of the map are offscreen.
  {number:'12785',name:'Kacheguda–Ashokapuram Express',consist:'lhb',engine:'wap7',coaches:22,
    corridor:'south',days:daily,from:'2026-08-25',stops:[[KCG,'19:42','19:45'],['south-edge','20:10']]},
  {number:'12786',name:'Ashokapuram–Kacheguda Express',consist:'lhb',engine:'wap7',coaches:22,
    corridor:'south',days:daily,from:'2026-08-27',stops:[['south-edge','04:16'],[KCG,'04:45','04:48']]},
  // Published city stops from the December timetable review. Edge times approximate the pass near the map boundary.
  {number:'20833',name:'Visakhapatnam–Secunderabad Vande Bharat Express',operator:'South Coast Railway',consist:'vande-bharat',livery:'saffron',coaches:20,
    corridor:'through',days:exceptTuesday,from:longDistanceReview,stops:[['east-edge','14:01'],[SC,'14:20','14:23']]},
  {number:'20834',name:'Secunderabad–Visakhapatnam Vande Bharat Express',operator:'South Coast Railway',consist:'vande-bharat',livery:'saffron',coaches:20,
    corridor:'through',days:exceptTuesday,from:longDistanceReview,stops:[[SC,'14:57','15:00'],['east-edge','15:14']]},
  {number:'20101',name:'Nagpur–Secunderabad Vande Bharat Express',operator:'Central Railway',consist:'vande-bharat',livery:'white-blue',coaches:8,
    corridor:'through',days:exceptTuesday,from:longDistanceReview,stops:[['east-edge','11:55'],[SC,'12:15','12:18']]},
  {number:'20102',name:'Secunderabad–Nagpur Vande Bharat Express',operator:'Central Railway',consist:'vande-bharat',livery:'white-blue',coaches:8,
    corridor:'through',days:exceptTuesday,from:longDistanceReview,stops:[[SC,'12:57','13:00'],['east-edge','13:14']]},
  {number:'20703',name:'Kacheguda–Yesvantpur Vande Bharat Express',operator:'South Central Railway',consist:'vande-bharat',livery:'white-blue',coaches:16,
    corridor:'south',days:exceptWednesday,from:longDistanceReview,stops:[[KCG,'05:42','05:45'],['south-edge','06:00']]},
  {number:'20704',name:'Yesvantpur–Kacheguda Vande Bharat Express',operator:'South Central Railway',consist:'vande-bharat',livery:'white-blue',coaches:16,
    corridor:'south',days:exceptWednesday,from:longDistanceReview,stops:[['south-edge','22:38'],[KCG,'23:00','23:03']]},
  {number:'18045',name:'Shalimar–Charlapalli East Coast Express',operator:'South Eastern Railway',consist:'lhb',engine:'wap7',coaches:21,
    corridor:'through',days:daily,from:longDistanceReview,stops:[['east-edge','17:02'],[CHZ,'17:20','17:23']]},
  {number:'18046',name:'Charlapalli–Shalimar East Coast Express',operator:'South Eastern Railway',consist:'lhb',engine:'wap7',coaches:21,
    corridor:'through',days:daily,from:longDistanceReview,stops:[[CHZ,'08:37','08:40'],['east-edge','08:47']]},
  {number:'12603',name:'Chennai Central–Charlapalli Superfast Express',operator:'Southern Railway',consist:'lhb',engine:'wap7',coaches:22,
    corridor:'through',days:daily,from:longDistanceReview,stops:[['east-edge','04:05'],[CHZ,'05:05','05:08']]},
  {number:'12604',name:'Charlapalli–Chennai Central Superfast Express',operator:'Southern Railway',consist:'lhb',engine:'wap7',coaches:22,
    corridor:'through',days:daily,from:longDistanceReview,stops:[[CHZ,'17:22','17:25'],['east-edge','17:31']]},
  {number:'20915',name:'Charlapalli–Indore Humsafar Express',operator:'Western Railway',consist:'lhb',coachLivery:'humsafar',engine:'wap7',coaches:20,
    corridor:'through',days:[0],from:longDistanceReview,stops:[[CHZ,'20:42','20:45'],[SC,'21:10','21:15'],[LPI,'22:03','22:05'],['west-edge','22:12']]},
  {number:'20916',name:'Indore–Charlapalli Humsafar Express',operator:'Western Railway',consist:'lhb',coachLivery:'humsafar',engine:'wap7',coaches:20,
    corridor:'through',days:[0],from:longDistanceReview,stops:[['west-edge','12:02'],[LPI,'12:08','12:10'],[SC,'13:05','13:10'],[CHZ,'14:15','14:18']]},
  ...additionalHyderabadExpress,
  ...roster as unknown as readonly ExpressService[],
  ...regionalServices,
  ...datedServices,
]);

function seconds([hour,minute]:number[]) {
  return hour*3600+minute*60;
}

function scheduleTrip(stops:readonly Stop[],at:Record<string,number>):ActiveMetroTrip['trip'] {
  let dayShift=0,prior=-1;
  const arrivals=stops.map(([station,arrival,departure=arrival]):[number,number,number]=>{
    const a=seconds(arrival.split(':').map(Number)),d=seconds(departure.split(':').map(Number));
    if(a<prior)dayShift+=DAY_SECONDS;
    const arrivalAt=a+dayShift;
    if(d<a)dayShift+=DAY_SECONDS;
    const departureAt=d+dayShift;
    prior=d;
    // The platform variant supplies its own buffer extension at Nampally.
    // Adding a second inset here stretches rear coaches across the switches.
    const position=at[station];
    return [arrivalAt,departureAt,position];
  });
  const start=arrivals[0][0];
  const calls=arrivals.map(([a,d,x]):[number,number,number]=>[a-start,d-start,x]);
  const motionStops=[calls[0]];
  let recoveryStation:string|undefined;
  // Recovery time at a large station belongs on a booked platform. A train
  // occupying the running line for the full allowance can block an entire bank.
  const platforms=[SC,HYB,KCG,CHZ,LPI,'falaknuma'];
  for(let i=1;i<calls.length;i++){
    const [,depart,from]=calls[i-1], [arrive,,to]=calls[i];
    const travel=Math.ceil(Math.abs(to-from)*METRES_PER_MAP_UNIT*3.6/32);
    // Move excessive running-time padding onto the relief rail at Malkajgiri.
    // Preserve the public calls and the scheduled departure for both tracks.
    const loop=stops[i][0]==='malkajgiri'&&arrive-depart>Math.max(900,travel*2);
    if(loop)recoveryStation=stops[i][0];
    if(loop||(platforms.includes(stops[i][0])&&arrive-depart>Math.max(600,travel*1.65))){
      // Clear the westbound line for the 15:xx through expresses. Use
      // ~43 km/h to Lingampalli and take the allowance at the terminus.
      // The late-evening bank needs its slower path behind stopping trains.
      const hour=Math.floor((start+depart)%DAY_SECONDS/3600);
      const afternoonTerminus=hour===15&&i===calls.length-1&&stops[i-1][0]===BMT&&stops[i][0]===LPI;
      // Both directions between Secunderabad and Charlapalli have calls
      // padded to nearly an hour or more. Run at about 54 km/h and take
      // recovery on a platform, clear of faster traffic on the main line.
      const easternBank=(stops[i-1][0]===CHZ&&stops[i][0]===SC||stops[i-1][0]===SC&&stops[i][0]===CHZ)
        &&arrive-depart>=3300;
      const runningTime=Math.round(travel*(easternBank ? .59 : afternoonTerminus ? .75 : 1.45));
      motionStops.push([depart+Math.max(300,runningTime),calls[i][1],to]);
      continue;
    }
    if(travel>0&&arrive-depart>=Math.max(600,travel*2)){
      // Spread timetable padding over the approach without stopping two
      // trains at the same invented signal point.
      const slowAt=depart+Math.round(travel*.4),resumeAt=arrive-Math.round(travel*.24);
      motionStops.push([slowAt,slowAt,from+(to-from)*.4],[resumeAt,resumeAt,from+(to-from)*.76]);
    }
    motionStops.push(calls[i]);
  }
  return {start,stops:calls,motionStops,recoveryStation};
}

export const expressRuns=expressServices.map((service):ExpressRun=>{
  const corridor=corridors[service.corridor],at=corridor.at as Record<string,number>;
  const direction=at[service.stops[1][0]]>at[service.stops[0][0]]?1:-1;
  return {service,path:corridor.p,direction,trip:scheduleTrip(service.stops,at),
    temporaryTrip:service.temporaryStops&&scheduleTrip(service.temporaryStops.stops,at)};
});

// Both approaches share one Malkajgiri loop. Plan early arrivals once,
// in departure order, leaving five minutes to clear the turnout. Never
// move the advertised arrival or departure. Live bookings still arbitrate
// delayed trains and protect the switches.
function spaceRecoveryCalls(runs:ExpressRun[]){
  const calls=runs.flatMap(({service,trip,temporaryTrip})=>{
    const plans=[{trip,stops:service.stops}];
    if(temporaryTrip&&service.temporaryStops)plans.push({trip:temporaryTrip,stops:service.temporaryStops.stops});
    return plans.flatMap(({trip,stops})=>{
      if(!trip.recoveryStation)return [];
      const [arrival,departure,at]=trip.stops[stops.findIndex(([id])=>id===trip.recoveryStation)];
      const call=trip.motionStops?.find(([,d,x])=>x===at&&d===departure);
      return call?[{call,start:trip.start,arrival,end:trip.start+departure}]:[];
    });
  }).sort((a,b)=>a.end-b.end);
  for(let i=1;i<calls.length;i++){
    const {call,start,arrival}=calls[i];
    const clear=calls[i-1].end+300-start;
    call[0]=Math.min(arrival,Math.max(call[0],clear));
  }
}
spaceRecoveryCalls(expressRuns);

function expressDay(midnight:number) {
  const day=new Date(midnight);
  return {date:day.toISOString().slice(0,10),weekday:day.getUTCDay() as OperatingDay,
    epochSeconds:(midnight-IST_OFFSET_MS)/1000};
}

function tripOn(run:ExpressRun,date:string) {
  const temporary=run.service.temporaryStops;
  if(run.temporaryTrip&&temporary&&date>=temporary.from&&date<=temporary.through)return run.temporaryTrip;
  return run.trip;
}

function operates(service:ExpressService,{date,weekday}:ReturnType<typeof expressDay>) {
  return service.days.includes(weekday)&&date>=service.from&&(!service.through||date<=service.through);
}

function activeOn(run:ExpressRun,day:ReturnType<typeof expressDay>,seconds:number):ActiveMetroTrip|undefined {
  const trip=tripOn(run,day.date);
  const elapsed=seconds-day.epochSeconds;
  if(elapsed>=trip.start&&elapsed<=trip.start+trip.stops.at(-1)![1]&&operates(run.service,day)){
    return {trip,epochSeconds:day.epochSeconds};
  }
}

export function activeExpressRun(run:ExpressRun,now:number):ActiveMetroTrip|undefined {
  const day=localMidnight(now),seconds=now/1000;
  return activeOn(run,expressDay(day),seconds)??activeOn(run,expressDay(day-DAY_SECONDS*1000),seconds);
}

/** Refresh the map once per tick, sharing the two Hyderabad service dates across the roster. */
export function refreshActiveExpress(active:Map<ExpressRun,ActiveMetroTrip>,now:number) {
  const midnight=localMidnight(now),seconds=now/1000;
  const today=expressDay(midnight),yesterday=expressDay(midnight-DAY_SECONDS*1000);
  active.clear();
  for(const run of expressRuns){
    const trip=activeOn(run,today,seconds)??activeOn(run,yesterday,seconds);
    if(trip)active.set(run,trip);
  }
}

// Use the dispatch calendar, including temporary calls and yesterday's overnight trains.
export function* expressCalls(station:string,now:number){
  for(const shift of [-1,0,1]){
    const day=expressDay(localMidnight(now)+shift*DAY_SECONDS*1000);
    for(const run of expressRuns){
      if(!operates(run.service,day))continue;
      const trip=tripOn(run,day.date);
      const calls=trip===run.temporaryTrip?run.service.temporaryStops!.stops:run.service.stops;
      for(let i=0;i<calls.length-1;i++){
        if(calls[i][0]!==station||!calls[i][2])continue;
        const at=(day.epochSeconds+trip.start+trip.stops[i][1])*1000;
        if(at>=now&&at<now+86400000)yield {run,trip,at,epochSeconds:day.epochSeconds};
      }
    }
  }
}

export function expressStatus(now:number) {
  const active=new Map<ExpressRun,ActiveMetroTrip>();
  refreshActiveExpress(active,now);
  const midnight=localMidnight(now);
  let earliest=Infinity;
  for(let i=0;i<8;i++){
    const day=expressDay(midnight+i*DAY_SECONDS*1000);
    for(const run of expressRuns){
      const firstStop=run.service.stops[0];
      if(firstStop[0].endsWith('-edge')||!operates(run.service,day))continue;
      const trip=tripOn(run,day.date);
      const start=(day.epochSeconds+trip.start+trip.stops[0][1])*1000;
      if(start>=now)earliest=Math.min(earliest,start);
    }
    if(Number.isFinite(earliest))break;
  }
  return {active:active.size,nextDepartureAt:Number.isFinite(earliest)?earliest:undefined};
}

const scheduleNotices:Readonly<Record<string,number>>={
  '17071':1707,'17072':1707,'17073':1708,'17074':1708,'17075':1709,'17076':1709,
  '12795':1781,'12796':1781,'12785':1723,'12786':1723,
};
const boardCircular='https://rb.indianrailways.gov.in/uploads/directorate/coaching/Coaching_Circulars/2026/CC-115-2026-INTRO-27%20PAIRS-EXTN-02%20PAIRS%20%281%29.pdf#page=2';
const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

export function describeExpress(run:ExpressRun,active:ActiveMetroTrip,now:number,progress?:RailProgress) {
  const {service}=run;
  const seconds=now/1000-active.epochSeconds-active.trip.start;
  const stops=active.trip===run.temporaryTrip?service.temporaryStops!.stops:service.stops;
  const calls=stops.flatMap(([id,arrival,departure],i)=>{
    if(id.endsWith('-edge'))return [];
    const [a,d,at]=active.trip.stops[i];
    const offset=progress&&railCallOffset(progress,at);
    return [{id,arrival:i===0?undefined:arrival,departure:i===stops.length-1?undefined:departure,
      current:offset===undefined?seconds>=a&&seconds<=d:progress?.speedKmh===0&&Math.abs(offset)<=1,a,d,offset}];
  });
  const current=calls.find(call=>call.current);
  const next=calls.find(call=>call.offset===undefined?seconds<call.a:call.offset>1);
  const previous=calls.filter(call=>call.offset===undefined?seconds>call.d:call.offset< -1).at(-1);
  const local=service.consist==='memu'||service.consist==='demu'||service.kind==='Passenger';
  const fast=(service.consist==='lhb'||service.consist==='vande-bharat')&&stops.some(([id])=>id==='east-edge');
  const kmh=current?0:reportedRailSpeedKmh(active,now,local?'local':fast?'fast':'express',progress);
  const notice=scheduleNotices[service.number];
  const [namedOrigin,namedDestination]=service.name.replace(/ (?:(?:Vande Bharat|East Coast|Superfast|Humsafar|Shatabdi|Falaknuma|Rajdhani|Telangana|Dakshin|Godavari|Charminar|Hussainsagar|Devagiri|Ajanta) )?(?:Express|Intercity)$/,'').split('–');
  return {
    number:service.number,name:service.name,operator:service.operator??'South Central Railway',
    kind:service.kind??(service.consist==='vande-bharat'?'Vande Bharat Express':service.name.endsWith('Intercity')?'Intercity Express':
      service.name.match(/(?:Shatabdi|Rajdhani|Humsafar) Express$/)?.[0]??'Express'),
    origin:service.origin??namedOrigin,destination:service.destination??namedDestination,calls,current:current?.id,previous:previous?.id,next:next?.id,speedKmh:kmh,
    coachCount:service.coaches,coachType:service.consist==='vande-bharat'?'Vande Bharat':service.consist.toUpperCase(),
    locomotive:'engine' in service?engineNames[service.engine]:undefined,
    runningDays:service.days.length===7?'Daily':service.days.map(day=>weekdays[day]).join(', '),
    scheduleUrl:(service.operator||service.kind==='Festival special')?'https://erail.in/train-enquiry/'+service.number
      :notice?'https://scr.indianrailways.gov.in/documents/press-release/preview/'+notice:boardCircular,
  };
}

export type ExpressDetails=ReturnType<typeof describeExpress>;
