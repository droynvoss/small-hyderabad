import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {activeExpressRun, describeExpress, expressRuns, expressStatus, refreshActiveExpress} from '../src/express-time.ts';
import {scheduledDistance,scheduledSpeedKmh} from '../src/metro-time.ts';

const ist=(date,time)=>Date.parse(date+'T'+time+':00+05:30');
const service=number=>expressRuns.find(run=>run.service.number===number);
const at=(number,date,time)=>activeExpressRun(service(number),ist(date,time));

test('express trains use the Hyderabad day even when the source departure was the night before',()=>{
  assert.ok(at('17075','2026-12-05','16:27'));
  assert.equal(at('17075','2026-12-04','16:27'),undefined);
  assert.equal(at('17075','2026-05-09','16:27'),undefined);
  assert.ok(at('17076','2026-12-07','06:42'));
  assert.equal(at('17076','2026-12-06','06:42'),undefined);
  assert.ok(at('12785','2026-12-05','19:58'));
  assert.ok(at('12786','2026-12-06','04:35'));
  assert.equal(at('12786','2026-12-06','05:00'),undefined);
});

test('an express holds at the published platforms and advances without reversing between calls',()=>{
  const run=service('17075');
  const instant=ist('2026-12-05','16:27');
  const active=activeExpressRun(run,instant);
  const platform=run.trip.stops[1];
  assert.equal(scheduledDistance(active,instant),platform[2]);
  assert.equal(scheduledDistance(active,ist('2026-12-05','16:30')),platform[2]);
  let prior=platform[2];
  for(let time=ist('2026-12-05','16:30');time<=ist('2026-12-05','17:17');time+=5000){
    const current=scheduledDistance(active,time);
    assert.ok(current>=prior);
    prior=current;
  }
  assert.equal(prior,run.trip.stops.at(-1)[2]);
  assert.equal(expressStatus(ist('2026-12-05','16:27')).active,1);
  assert.equal(expressStatus(ist('2026-12-05','16:27')).nextDepartureAt,ist('2026-12-05','19:45'));
});

test('express corridors follow the mapped main-line edges without switchbacks',()=>{
  const map=JSON.parse(readFileSync(new URL('../public/data/region.json',import.meta.url),'utf8'));
  const key=(a,b)=>[a.join(','),b.join(',')].sort().join(':');
  const mapped=new Set(map.rail.flatMap(({p})=>p.slice(1).map((point,i)=>key(point,p[i]))));
  const through=service('17075').path;
  assert.ok(through.slice(1).every((p,i)=>mapped.has(key(p,through[i]))));
  for(const path of new Set(expressRuns.map(run=>run.path))){
    for(let i=2;i<path.length;i++){
      const [a,b,c]=path.slice(i-2,i+1);
      const bx=b[0]-a[0],bz=b[1]-a[1],cx=c[0]-b[0],cz=c[1]-b[1];
      assert.ok((bx*cx+bz*cz)/(Math.hypot(bx,bz)*Math.hypot(cx,cz))>.30);
    }
  }
  assert.equal(service('17075').service.coaches,24);
  assert.equal(service('17073').service.engine,'wap4');
  assert.equal(service('17071').service.consist,'lhb');
});

test('express inspector reports published stops, equipment and the current timetable phase',()=>{
  const run=service('17073'),atBegumpet=ist('2026-12-07','16:41');
  const active=activeExpressRun(run,atBegumpet);
  const stopped=describeExpress(run,active,atBegumpet);
  assert.equal(stopped.current,'begumpet');
  assert.equal(stopped.speedKmh,0);
  assert.equal(stopped.previous,'secunderabad-junction');
  assert.equal(stopped.next,'lingampalli');
  assert.equal(stopped.coachType,'ICF');
  assert.equal(stopped.coachCount,24);
  assert.equal(stopped.locomotive,'WAP-4');
  assert.equal(stopped.calls[0].arrival,undefined,'hide the illustrative boarding lead time');
  assert.equal(stopped.calls[0].departure,'16:30');
  assert.equal(stopped.calls.some(stop=>stop.id.endsWith('-edge')),false);
  const moving=describeExpress(run,active,ist('2026-12-07','16:45'));
  assert.equal(moving.current,undefined);
  assert.equal(moving.previous,'begumpet');
  assert.ok(moving.speedKmh>0);
});

test('the express card follows a delayed train beyond its timetable window',()=>{
  const run=service('17073'),atBegumpet=ist('2026-12-07','16:41');
  const active=activeExpressRun(run,atBegumpet);
  const begumpet=active.trip.stops[run.service.stops.findIndex(([id])=>id==='begumpet')][2];
  const afterExpiry=(active.epochSeconds+active.trip.start+active.trip.stops.at(-1)[1]+60)*1000;
  const waiting=describeExpress(run,active,afterExpiry,{distance:begumpet,speedKmh:0,direction:run.direction});
  assert.equal(waiting.speedKmh,0);
  assert.equal(waiting.current,'begumpet');
  assert.equal(waiting.next,'lingampalli');
  const moving=describeExpress(run,active,atBegumpet,{distance:begumpet+2*run.direction,speedKmh:43,direction:run.direction});
  assert.equal(moving.speedKmh,43);
  assert.equal(moving.current,undefined);
  assert.equal(moving.previous,'begumpet');
});

test('long-distance services retain their operating day, local platform calls and operator',()=>{
  const monday='2026-12-07';
  const tuesday='2026-12-08';
  const nagpur=service('20102');
  const now=ist(monday,'12:58');
  const report=describeExpress(nagpur,activeExpressRun(nagpur,now),now);
  assert.equal(report.operator,'Central Railway');
  assert.equal(report.current,'secunderabad-junction');
  assert.equal(report.calls[0].departure,'13:00');
  assert.equal(report.coachType,'Vande Bharat');
  assert.equal(report.coachCount,8);
  assert.equal(report.locomotive,undefined);
  assert.equal(at('20102',tuesday,'12:58'),undefined);
  assert.ok(at('20834',monday,'15:01'));
  assert.equal(at('20834',tuesday,'15:01'),undefined);
  assert.equal(service('20834').service.coaches,20);
  assert.equal(service('20834').service.operator,'South Coast Railway');
  assert.equal(service('20834').service.livery,'saffron');
  assert.equal(nagpur.service.livery,'white-blue');

  const coast=service('18045'),arrival=ist(tuesday,'17:20');
  const eastCoast=describeExpress(coast,activeExpressRun(coast,arrival),arrival);
  assert.equal(eastCoast.operator,'South Eastern Railway');
  assert.equal(eastCoast.current,'charlapalli');
  assert.equal(eastCoast.calls[0].arrival,'17:20');
  assert.ok(at('18046',tuesday,'08:41'));
  assert.ok(at('12604',tuesday,'17:26'));
  assert.ok(at('20915','2026-12-06','21:12'));
  assert.equal(at('20915',monday,'21:12'),undefined);
});

test('the Yesvantpur pair shows both Kacheguda calls and skips Wednesday',()=>{
  const tuesday='2026-12-08',wednesday='2026-12-09';
  for(const [number,time,callField,callTime] of [['20703','05:43','departure','05:45'],['20704','23:01','arrival','23:00']]){
    const run=service(number),now=ist(tuesday,time);
    const trip=activeExpressRun(run,now);
    assert.ok(trip);
    const detail=describeExpress(run,trip,now);
    assert.equal(detail.operator,'South Central Railway');
    assert.equal(detail.coachCount,16);
    assert.equal(detail.current,'kacheguda');
    assert.equal(detail.calls[0][callField],callTime);
    assert.equal(run.service.livery,'white-blue');
    assert.equal(at(number,wednesday,time),undefined);
  }
  assert.ok(at('20703',tuesday,'05:55'));
  assert.ok(at('20704',tuesday,'22:45'));
});

test('Shatabdi and Hussainsagar use their dated HITEC City calls in the Hyderabad calendar',()=>{
  const serviceNumbers=['12025','12026','12701','12702'];
  const terminalTimes=['14:13','14:38','12:06','14:54'];
  for(const [i,number] of serviceNumbers.entries()){
    const run=service(number);
    for(const [date,station] of [['2026-12-07','hitec-city'],['2027-01-31','hitec-city'],['2027-02-01','lingampalli']]){
      const now=ist(date,terminalTimes[i]);
      const active=activeExpressRun(run,now);
      assert.ok(active,number+' '+date);
      const calls=describeExpress(run,active,now).calls;
      assert.ok(calls.some(call=>call.id===station));
      assert.equal(calls.some(call=>call.id==='lingampalli'),station==='lingampalli');
    }
  }
  assert.equal(at('12025','2026-12-08','14:13'),undefined);
});

test('named expresses include their full local passenger sequence and maintain monotonic rail positions',()=>{
  assert.equal(new Set(expressRuns.map(run=>run.service.number)).size,expressRuns.length);
  const fixtures=[['12703','10:31',['secunderabad-junction']],
    ['12723','06:22',['hyderabad-deccan-nampally','secunderabad-junction']],
    ['17057','14:57',['bolarum','secunderabad-junction','begumpet','lingampalli']],
    ['17063','08:49',['bolarum','malkajgiri','kacheguda']]];
  for(const [number,time,stations] of fixtures){
    const now=ist('2026-12-06',time),run=service(number),active=activeExpressRun(run,now);
    assert.ok(active,number);
    assert.deepEqual(describeExpress(run,active,now).calls.map(call=>call.id),stations);
  }
  for(const run of expressRuns){
    for(const trip of [run.trip,run.temporaryTrip].filter(Boolean)){
      assert.ok(trip.stops.every(([a,d,position],i)=>Number.isFinite(position)&&d>=a&&
        (!i||(position-trip.stops[i-1][2])*run.direction>=0)),run.service.number);
    }
  }
  assert.equal(at('12437','2026-12-07','12:51'),undefined);
  assert.ok(at('12438','2026-12-07','13:40'));
  assert.equal(at('20707','2026-12-07','05:00'),undefined);
});

test('regular and limited services activate and advance inside the map on their operating day',()=>{
  assert.ok(expressRuns.length>=321);
  const dayMs=86_400_000;
  for(const run of expressRuns){
    const {service,trip,direction}=run;
    const start=ist(service.from,'00:00');
    const weekday=new Date(start+19800000).getUTCDay();
    const day=start+Math.min(...service.days.map(d=>(d-weekday+7)%7))*dayMs;
    if(service.through){
      assert.ok(day<=ist(service.through,'00:00'),service.number+' runs within validity');
      assert.equal(activeExpressRun(run,ist(service.through,'00:00')+8*dayMs+(trip.start+1)*1000),undefined);
    }
    const now=day+(trip.start+1)*1000;
    const active=activeExpressRun(run,now);
    assert.ok(active,service.number+' activates');
    const detail=describeExpress(run,active,now);
    assert.ok(detail.origin&&detail.destination&&detail.calls.length,service.number+' has passenger information');
    assert.ok(detail.calls.every(call=>!call.id.endsWith('-edge')),service.number+' hides extent estimates');
    for(const schedule of [trip,run.temporaryTrip].filter(Boolean)){
      assert.ok(schedule.stops.at(-1)[1]<4*3600,service.number+' stays in a plausible local window');
      for(const [[,departure,position],[nextArrival,,nextPosition]] of schedule.stops.slice(0,-1).map((stop,i)=>[stop,schedule.stops[i+1]])){
        assert.ok(departure<nextArrival,service.number+' has ordered movement');
        assert.ok((nextPosition-position)*direction>0,service.number+' follows the track continuously');
      }
    }
    const end=active.epochSeconds*1000+(active.trip.start+active.trip.stops.at(-1)[1])*1000;
    assert.ok((scheduledDistance(active,end)-scheduledDistance(active,now))*direction>0,service.number+' advances');
  }
});

test('rail speed follows map distance and long schedule gaps preserve the published arrival',()=>{
  const run=service('17074');
  const day='2026-12-09';
  const depart=ist(day,'05:45'),arrival=ist(day,'07:15');
  const active=activeExpressRun(run,depart);
  assert.ok(active);
  const moving=depart+120_000,padded=depart+1_800_000;
  assert.ok(scheduledSpeedKmh(active,moving)>=20);
  assert.equal(scheduledDistance(active,padded),run.trip.stops.at(-1)[2]);
  assert.equal(scheduledSpeedKmh(active,padded),0,'recovery time is taken at the terminal');
  assert.equal(scheduledDistance(active,arrival),run.trip.stops.at(-1)[2]);
  const info=describeExpress(run,active,padded);
  assert.equal(info.next,'secunderabad-junction');
  assert.equal(info.calls.at(-1).arrival,'07:15');
  assert.equal(info.speedKmh,scheduledSpeedKmh(active,padded));
  const oneKilometre={epochSeconds:0,trip:{start:0,stops:[[0,0,0],[90,90,100]],motionStops:[[0,0,0],[90,90,100]]}};
  assert.equal(scheduledSpeedKmh(oneKilometre,45_000),48);
  assert.equal(scheduledSpeedKmh(oneKilometre,45_000,distance=>Math.max(70,distance)),0);
});

test('regional and express cards constrain catch-up speeds on every mapped leg',()=>{
  const checked=new Set();
  for(const run of expressRuns){
    const {service}=run;
    const local=['memu','demu'].includes(service.consist)||service.kind==='Passenger';
    const fast=['lhb','vande-bharat'].includes(service.consist);
    for(const trip of [run.trip,run.temporaryTrip].filter(Boolean)){
      const active={trip,epochSeconds:0};
      for(let i=1;i<trip.stops.length;i++){
        const [a,,to]=trip.stops[i],[,d,from]=trip.stops[i-1];
        const now=(trip.start+(a+d)/2)*1000;
        const progress={distance:(from+to)/2,direction:run.direction,speedKmh:151};
        for(const info of [describeExpress(run,active,now),describeExpress(run,active,now,progress)]){
          assert.ok(info.speedKmh>=0&&info.speedKmh<=(local?55:fast?130:110),service.number);
        }
        checked.add(service.consist);
      }
    }
  }
  for(const kind of ['memu','demu','icf','lhb','vande-bharat'])assert.ok(checked.has(kind));
});

test('seasonal stops avoid combining incompatible running times',()=>{
  for(const run of expressRuns){
    const trip=run.temporaryTrip;
    if(!trip)continue;
    for(let i=1;i<trip.stops.length;i++){
      const [arrival,,distance]=trip.stops[i], [,departure,previous]=trip.stops[i-1];
      const at=(trip.start+(arrival+departure)*.5)*1000;
      assert.ok(scheduledSpeedKmh({trip,epochSeconds:0},at)<130,run.service.number);
      assert.ok(Number.isFinite(distance-previous));
    }
  }
});

test('through running, midnight calls and the new coach families use the published service identity',()=>{
  const midnight=ist('2026-12-09','00:00');
  const rajdhani=service('12976');
  const active=activeExpressRun(rajdhani,midnight);
  assert.ok(active);
  const info=describeExpress(rajdhani,active,midnight);
  assert.equal(info.current,'kacheguda');
  assert.deepEqual(info.calls.map(({arrival,departure})=>[arrival,departure]),[['23:55','00:05']]);
  assert.equal(rajdhani.service.corridor,'east-south-direct');
  assert.equal(service('17253').service.corridor,'west-south');
  assert.equal(service('17065').service.formation[0],'lhb-amrit-wap5');
  assert.equal(service('17065').service.formation.at(-1),'lhb-amrit-wap5');
  assert.equal(service('17065').service.formation.length,service('17065').service.coaches+2);
  assert.ok(service('12735').service.formation.includes('lhb-economy'));
  assert.equal(service('17693').service.formation.at(-1),'memu-cab');
  assert.equal(service('17435').service.formation[0],'demu-cab');
});

test('batched express refresh matches individual runs across midnight and clears old trains',()=>{
  const active=new Map();
  for(const now of [ist('2026-12-06','23:59'),ist('2026-12-07','00:00'),ist('2026-12-07','00:20'),
    ist('2026-12-06','13:36'),ist('2026-12-14','13:36'),ist('2026-12-15','13:36')]){
    refreshActiveExpress(active,now);
    const expected=new Map(expressRuns.flatMap(run=>{
      const trip=activeExpressRun(run,now);
      return trip?[[run,trip]]:[];
    }));
    assert.deepEqual(active,expected);
  }
});

test('an express clears the running line and remains at the terminal through its published time',()=>{
  const run=service('17009');
  const date='2026-12-07';
  const departure=ist(date,'09:40'),arrival=ist(date,'10:15');
  const active=activeExpressRun(run,departure);
  assert.equal(scheduledDistance(active,departure),run.trip.stops.at(-2)[2]);
  const approach=['09:44','09:48','09:52','09:54'].map(time=>scheduledDistance(active,ist(date,time)));
  for(let i=1;i<approach.length;i++)assert.ok(approach[i]<approach[i-1]);
  const terminal=run.trip.stops.at(-1)[2];
  assert.equal(scheduledDistance(active,arrival),terminal);
  assert.equal(scheduledDistance(active,ist(date,'10:17')),terminal);
});

test('festival extras run only on their local dates and renumbered services never double up',()=>{
  assert.ok(at('07063','2026-12-24','19:40'));
  assert.equal(at('07063','2026-12-31','19:40'),undefined);
  assert.ok(at('07064','2026-12-26','07:50'));
  for(const [oldId,newId] of [['12785','17685'],['17047','12729'],['15674','17084']]){
    const old=service(oldId),next=service(newId);
    assert.equal(Date.parse(next.service.from)-Date.parse(old.service.through),86400000);
    assert.equal(old.service.corridor,next.service.corridor);
  }
});

test('passenger workings use connected corridors and powered ends on multiple units',()=>{
  assert.equal(new Set(expressRuns.map(run=>run.service.number)).size,expressRuns.length);
  for(const {service,trip,direction} of expressRuns){
    if(['memu','demu'].includes(service.consist)){
      assert.equal(service.formation[0],service.consist+'-cab');
      assert.equal(service.formation.at(-1),service.consist+'-cab');
    }
    for(let i=1;i<trip.stops.length;i++){
      const [arrival,,at]=trip.stops[i],[,prior,from]=trip.stops[i-1];
      assert.ok((at-from)*direction>0&&arrival>prior,service.number);
    }
  }
});

test('17608 clears the shared approach before 20809 catches up, preserving public calls',()=>{
  const date='2026-12-26',now=ist(date,'07:53');
  const local=at('17608',date,'07:53'),through=at('20809',date,'07:53');
  const {trip}=local;
  const [arrival,departure,loop]=trip.stops[2];
  assert.equal(trip.recoveryStation,'malkajgiri');
  assert.equal(trip.start+arrival,8*3600+21*60);
  assert.equal(trip.start+departure,8*3600+23*60);
  assert.equal(scheduledDistance(local,now),loop);
  assert.equal(scheduledDistance(local,ist(date,'08:23')),loop);
  assert.ok(scheduledDistance(local,ist(date,'08:24'))>loop);
  assert.equal(through.trip.recoveryStation,undefined);
  assert.equal(scheduledDistance(through,ist(date,'08:14')),through.trip.stops.at(-1)[2]);
});

test('Sunday recovery calls allow the preceding train to leave the shared loop',()=>{
  const date='2026-12-27';
  const first=at('77650',date,'21:57'),second=at('17059',date,'21:57');
  const loop=second.trip.stops[1][2];
  assert.ok(scheduledDistance(second,ist(date,'22:07'))<loop);
  assert.ok(scheduledDistance(first,ist(date,'22:12'))>first.trip.stops[3][2]);
  assert.equal(scheduledDistance(second,ist(date,'22:15')),loop);
});

test('the afternoon westbound express bank clears Begumpet without speeding up the night local path',()=>{
  const afternoon=service('17057').trip,evening=service('12795').trip;
  const runSeconds=trip=>trip.motionStops.at(-1)[0]-trip.stops.at(-2)[1];
  assert.ok(runSeconds(afternoon)<27*60);
  assert.ok(runSeconds(evening)>40*60);
  for(const trip of [afternoon,evening])assert.equal(trip.motionStops.at(-1)[1],trip.stops.at(-1)[1]);
});
