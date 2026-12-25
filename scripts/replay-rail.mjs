// Use the live dispatcher, slot allocation and consist widths without a WebGL context.
import { build } from 'esbuild';
import { reserve } from '../src/rail-traffic.mjs';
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
traffic.update=(moves,now)=>{
  const positions=update(moves,now);
  for(const m of moves){
    const p=positions.get(m.key);
    if(!p){
      if(!deferred.has(m.key))deferred.set(m.key,now);
      summary.entryWait=Math.max(summary.entryWait,(now-deferred.get(m.key))/1000);
      continue;
    }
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
console.log(summary);
if(summary.overlaps||summary.opposing||summary.reversals||summary.signalStops)process.exitCode=1;
