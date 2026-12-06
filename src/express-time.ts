import corridors from './express-rail-corridors.json' with {type:'json'};
import {DAY_SECONDS, IST_OFFSET_MS, localMidnight, scheduledDistance, type ActiveMetroTrip} from './metro-time.ts';

type Corridor=keyof typeof corridors;
type Stop=[station:string,arrival:string,departure?:string];
type OperatingDay=0|1|2|3|4|5|6;
export type ExpressService={
  number:string;
  name:string;
  consist:'icf'|'lhb';
  engine:'wap4'|'wap7';
  coaches:number;
  corridor:Corridor;
  days:readonly OperatingDay[];
  from:string;
  stops:readonly Stop[];
};
export type ExpressRun={
  service:ExpressService;
  trip:ActiveMetroTrip['trip'];
  path:readonly number[][];
  direction:1|-1;
};

const daily:[0,1,2,3,4,5,6]=[0,1,2,3,4,5,6];
const [CHZ,SC,BMT,LPI,HYB,KCG]=['charlapalli','secunderabad-junction','begumpet','lingampalli',
  'hyderabad-deccan-nampally','kacheguda'];

// Stop times are the local Hyderabad calendar day. Inbound Belagavi trains
// cross midnight before reaching the mapped corridor. Edge times approximate
// the crossing from adjacent published timings, and are never advertised stops.
export const expressServices:readonly ExpressService[]=[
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
];

function seconds([hour,minute]:number[]) {
  return hour*3600+minute*60;
}

export const expressRuns=expressServices.map((service):ExpressRun=>{
  const corridor=corridors[service.corridor],at=corridor.at as Record<string,number>;
  const direction=at[service.stops[1][0]]>at[service.stops[0][0]]?1:-1;
  let dayShift=0,prior=-1;
  const arrivals=service.stops.map(([station,arrival,departure=arrival]):[number,number,number]=>{
    const a=seconds(arrival.split(':').map(Number)),d=seconds(departure.split(':').map(Number));
    if(a<prior)dayShift+=DAY_SECONDS;
    const arrivalAt=a+dayShift;
    if(d<a)dayShift+=DAY_SECONDS;
    const departureAt=d+dayShift;
    prior=d;
    // Stop a full train inside the end wall at Nampally, centred just past
    // the mapped terminus, so every car can sit on the platform.
    const position=station===HYB?29:at[station];
    return [arrivalAt,departureAt,position];
  });
  const start=arrivals[0][0];
  return {service,path:corridor.p,direction,trip:{start,stops:arrivals.map(([a,d,x])=>[a-start,d-start,x])}};
});

function operates(service:ExpressService,day:number) {
  const date=new Date(day);
  return service.days.includes(date.getUTCDay() as OperatingDay)&&date.toISOString().slice(0,10)>=service.from;
}

export function activeExpressRun({service,trip}:ExpressRun,now:number):ActiveMetroTrip|undefined {
  const day=localMidnight(now),end=trip.start+trip.stops[trip.stops.length-1][1];
  for(const candidate of [day,day-DAY_SECONDS*1000]){
    const epochSeconds=(candidate-IST_OFFSET_MS)/1000,elapsed=now/1000-epochSeconds;
    if(elapsed>=trip.start&&elapsed<=end&&operates(service,candidate))return {trip,epochSeconds};
  }
}

export function expressStatus(now:number) {
  const active=expressRuns.filter(run=>activeExpressRun(run,now)).length;
  const today=localMidnight(now);
  let earliest=Infinity;
  for(let i=0;i<8;i++){
    const day=today+i*DAY_SECONDS*1000;
    for(const run of expressRuns){
      const firstStop=run.service.stops[0];
      if(firstStop[0].endsWith('-edge')||!operates(run.service,day))continue;
      const start=day-IST_OFFSET_MS+(run.trip.start+run.trip.stops[0][1])*1000;
      if(start>=now)earliest=Math.min(earliest,start);
    }
    if(Number.isFinite(earliest))break;
  }
  return {active,nextDepartureAt:Number.isFinite(earliest)?earliest:undefined};
}

const scheduleNotices:Readonly<Record<string,number>>={
  '17071':1707,'17072':1707,'17073':1708,'17074':1708,'17075':1709,'17076':1709,
  '12795':1781,'12796':1781,'12785':1723,'12786':1723,
};
const boardCircular='https://rb.indianrailways.gov.in/uploads/directorate/coaching/Coaching_Circulars/2026/CC-115-2026-INTRO-27%20PAIRS-EXTN-02%20PAIRS%20%281%29.pdf#page=2';
const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

export function describeExpress(run:ExpressRun,active:ActiveMetroTrip,now:number) {
  const {service}=run;
  const seconds=now/1000-active.epochSeconds-active.trip.start;
  const calls=service.stops.flatMap(([id,arrival,departure],i)=>{
    if(id.endsWith('-edge'))return [];
    const [a,d]=active.trip.stops[i];
    return [{id,arrival:i===0?undefined:arrival,departure:i===service.stops.length-1?undefined:departure,
      current:seconds>=a&&seconds<=d,a,d}];
  });
  const current=calls.find(call=>call.current);
  const next=calls.find(call=>seconds<call.a);
  const previous=calls.filter(call=>seconds>call.d).at(-1);
  const kmh=Math.round(Math.abs(scheduledDistance(active,now+1000)-scheduledDistance(active,now-1000))*18);
  const notice=scheduleNotices[service.number];
  const [origin,destination]=service.name.replace(/ (Express|Intercity)$/,'').split('–');
  return {
    number:service.number,name:service.name,kind:service.name.endsWith('Intercity')?'Intercity Express':'Express',
    origin,destination,calls,current:current?.id,previous:previous?.id,next:next?.id,speedKmh:current?0:kmh,
    coachCount:service.coaches,coachType:service.consist.toUpperCase(),locomotive:service.engine==='wap4'?'WAP-4':'WAP-7',
    runningDays:service.days.length===7?'Daily':service.days.map(day=>weekdays[day]).join(', '),
    scheduleUrl:notice?'https://scr.indianrailways.gov.in/documents/press-release/preview/'+notice:boardCircular,
  };
}

export type ExpressDetails=ReturnType<typeof describeExpress>;
