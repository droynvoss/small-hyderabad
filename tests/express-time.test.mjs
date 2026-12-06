import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {activeExpressRun, describeExpress, expressRuns, expressStatus} from '../src/express-time.ts';
import {scheduledDistance} from '../src/metro-time.ts';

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
