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

test('all regular express numbers activate and advance inside the map on their operating day',()=>{
  assert.equal(expressRuns.length,321);
  const start=Date.parse('2026-12-06T00:00:00+05:30');
  const dayMs=86_400_000;
  for(const run of expressRuns){
    const {service,trip,direction}=run;
    const day=start+Math.min(...service.days)*dayMs;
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
  assert.ok(scheduledSpeedKmh(active,moving)>=25);
  assert.ok(scheduledDistance(active,padded+60_000)<scheduledDistance(active,padded));
  assert.equal(scheduledDistance(active,arrival),run.trip.stops.at(-1)[2]);
  const info=describeExpress(run,active,padded);
  assert.equal(info.next,'secunderabad-junction');
  assert.equal(info.calls.at(-1).arrival,'07:15');
  assert.equal(info.speedKmh,scheduledSpeedKmh(active,padded));
  const oneKilometre={epochSeconds:0,trip:{start:0,stops:[[0,0,0],[90,90,100]],motionStops:[[0,0,0],[90,90,100]]}};
  assert.equal(scheduledSpeedKmh(oneKilometre,45_000),48);
  assert.equal(scheduledSpeedKmh(oneKilometre,45_000,distance=>Math.max(70,distance)),0);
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

test('an express keeps moving during a padded approach and stops at its published time',()=>{
  const run=service('17009');
  const date='2026-12-07';
  const departure=ist(date,'09:40'),arrival=ist(date,'10:15');
  const active=activeExpressRun(run,departure);
  assert.equal(scheduledDistance(active,departure),run.trip.stops.at(-2)[2]);
  const approach=['09:44','09:50','10:00','10:10'].map(time=>scheduledDistance(active,ist(date,time)));
  for(let i=1;i<approach.length;i++)assert.ok(approach[i]<approach[i-1]);
  const terminal=run.trip.stops.at(-1)[2];
  assert.equal(scheduledDistance(active,arrival),terminal);
  assert.equal(scheduledDistance(active,ist(date,'10:17')),terminal);
});
