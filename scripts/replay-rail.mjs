// Use the live dispatcher, slot allocation and consist widths without a WebGL context.
import { build } from 'esbuild';
import { reserve, measuredRail } from '../src/rail-traffic.mjs';
import { readFileSync } from 'node:fs';
import { continuousRailways } from '../src/rail-centrelines.mjs';
import { lallagudaChord } from '../src/express-time.ts';

const read=name=>JSON.parse(readFileSync('public/data/'+name+'.json','utf8'));
const {outputFiles}=await build({entryPoints:['src/motion.ts'],bundle:true,platform:'node',format:'esm',
  write:false,define:{'import.meta.env':JSON.stringify({BASE_URL:'/',MAP_ORIGIN:'',MAP_ASSETS:{}})},logLevel:'silent'});
const {CityMotion}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'));
const motion=new CityMotion({roads:[],routes:read('transit').routes,
  railTracks:continuousRailways([...read('region').rail,lallagudaChord])});
motion.setMmtsTimetable(read('mmts-timetable'));
const traffic=motion.railTraffic;
const start=Date.parse((process.argv[2]??'2026-12-21')+'T00:00:00+05:30');
const days=Number(process.argv[3]??7);
const step=Number(process.argv[4]??1);
if(!Number.isInteger(step)||step<1||step>8||!Number.isFinite(start)||!(days>0))throw Error('Expected date, days and 1–8 second interval');
const summary={days,step,runs:0,overlaps:0,opposing:0,queues:0,longest:0,maxOverrun:0,reversals:0,entryWait:0,signalStops:0,maxSignal:0};
// Optional service numbers after the step size report even on-time exits.
const tracked=new Map(process.argv.slice(5).map(id=>[id,null]));
const seen=new Set(),waiting=new Map(),deferred=new Map(),signals=new Map();
const name=m=>m.train.express?.service.number??m.run.trip.trip.id;
const update=traffic.update.bind(traffic);
function heading(m,p){
  const a=p.points[0],b=p.points.at(-1);
  return Math.atan2((b[1]-a[1])*m.direction,(b[0]-a[0])*m.direction);
}
// Check each generated alignment once, including the platform variants
// actually booked this week. One world unit is ten metres.
const inspected=new WeakSet(),lastPath=new Map();
const geometry={paths:0,maxTurn:0,maxSwitchGap:0};
function sample({points,lengths},d){
  let lo=1,hi=points.length-1;
  while(lo<hi){
    const mid=(lo+hi)>>>1;
    if(lengths[mid]<d)lo=mid+1;else hi=mid;
  }
  const a=points[lo-1],b=points[lo];
  const t=(d-lengths[lo-1])/(lengths[lo]-lengths[lo-1]);
  return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
}
function inspect(path,m){
  if(inspected.has(path))return;
  inspected.add(path);
  geometry.paths++;
  const rail=measuredRail(path);
  for(let i=1;i<rail.points.length;i++){
    const d=rail.lengths[i],rate=(d-rail.lengths[i-1])/(path.lengths[i]-path.lengths[i-1]);
    if(!(rate>.5&&rate<1.5))throw Error('Rail discontinuity on '+name(m)+' at '+rail.points[i]);
    if(d<1||d>rail.length-1)continue;
    const [x,z]=rail.points[i],[a,b]=sample(rail,d-1),[c,e]=sample(rail,d+1);
    const turn=Math.abs(Math.atan2((x-a)*(e-z)-(z-b)*(c-x),(x-a)*(c-x)+(z-b)*(e-z)))*180/Math.PI;
    if(turn>geometry.maxTurn){
      geometry.maxTurn=turn;
      geometry.sharpest=[name(m),x,z];
    }
  }
}
function checkSwitch(m,p){
  const last=lastPath.get(m.key);
  lastPath.set(m.key,p);
  if(!last||last.path===p.path)return;
  // Booking occurs before the move. Release occurs after clearing the points.
  const d=p.path===m.path?p.distance:last.distance;
  const a=measuredRail(last.path),b=measuredRail(p.path);
  const start=a.at(d),end=b.at(d);
  const count=Math.ceil(m.halfLength*2);
  for(let i=0;i<=count;i++){
    const offset=m.halfLength*(2*i/count-1);
    if(Math.min(start,end)+offset<0||start+offset>a.length||end+offset>b.length)continue;
    const [x,z]=sample(a,start+offset),[u,v]=sample(b,end+offset);
    const gap=Math.hypot(x-u,z-v);
    if(gap>geometry.maxSwitchGap){
      geometry.maxSwitchGap=gap;
      geometry.switchAt=[name(m),x,z];
    }
  }
}
traffic.update=(moves,now)=>{
  const positions=update(moves,now);
  for(const m of moves){
    const p=positions.get(m.key);
    if(!p){
      if(!deferred.has(m.key))deferred.set(m.key,now);
      summary.entryWait=Math.max(summary.entryWait,(now-deferred.get(m.key))/1000);
      continue;
    }
    inspect(m.path,m);
    inspect(p.path,m);
    checkSwitch(m,p);
    deferred.delete(m.key);
    if(!seen.has(m.key)){seen.add(m.key);summary.runs++;}
    if(traffic.firstBlocker(m.key,p)!==undefined)summary.overlaps++;
    if(p.speed<0)summary.reversals++;
    if(now>m.run.endsAt+summary.maxOverrun*1000)summary.latestTrain=name(m);
    const overrun=(now-m.run.endsAt)/1000;
    summary.maxOverrun=Math.max(summary.maxOverrun,overrun);
    if(tracked.size){
      const id=name(m);
      if(tracked.has(id))tracked.set(id,Math.max(tracked.get(id)??0,overrun));
    }
    const plan=traffic.approaches.get(m.key);
    if(plan?.signal!==undefined&&Math.abs(plan.signal-p.distance)<.01&&p.speed===0&&(m.desired-p.distance)*m.direction>4){
      if(!signals.has(m.key))signals.set(m.key,now);
      const stopped=(now-signals.get(m.key))/1000;
      if(stopped>=10&&stopped<10+step){
        summary.signalStops++;
        const owner=moves.find(o=>o.key===plan.signalBlocker);
        console.log('junction',new Date(now).toISOString(),name(m),owner&&name(owner),Math.round(p.minX),Math.round(p.minZ));
      }
      summary.maxSignal=Math.max(summary.maxSignal,stopped);
    }else signals.delete(m.key);
    if(!traffic.holds.has(m.key)){waiting.delete(m.key);continue;}
    const duration=(now-traffic.holds.get(m.key))/1000;
    if(duration<10)continue;
    const physical={...m,path:p.path};
    const blocker=traffic.firstBlocker(m.key,reserve(physical,p.distance,p.distance+m.direction*.5))??traffic.signalBlocker(physical,p);
    const other=moves.find(o=>o.key===blocker);
    const opposing=other&&Math.cos(heading(m,p)-heading(other,positions.get(blocker)))<-.5;
    if(!waiting.has(m.key)){
      summary.queues++;
      waiting.set(m.key,false);
    }
    if(opposing&&!waiting.get(m.key)){
      summary.opposing++;
      waiting.set(m.key,true);
    }
    summary.longest=Math.max(summary.longest,duration);
    if(duration===120||opposing&&duration===10)console.log(new Date(now).toISOString(),name(m),duration,other&&name(other),opposing);
  }
  return positions;
};
for(let s=0;s<days*86400;s+=step){
  const now=start+s*1000;
  motion.refreshMetro(now);
  motion.dispatchRail(s,now);
  if(s%86400===0)console.log('Day',s/86400+1,summary);
}
if(tracked.size)console.log('Max endpoint overrun (seconds, null if absent)',Object.fromEntries(tracked));
console.log(summary,geometry);
if(geometry.maxTurn>10||geometry.maxSwitchGap>.035)process.exitCode=1;
if(summary.overlaps||summary.opposing||summary.reversals||summary.signalStops)process.exitCode=1;
