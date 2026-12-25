// node scripts/replay-flight-gaps.mjs recording.ndjson [directory-containing-baseline-modules]
// Reads local snapshots only. Do not commit provider responses or flight identifiers.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {project} from '../src/geo.mjs';
import * as motion from '../src/flight-motion.ts';
import * as reader from '../src/flight-reader.ts';

const [file,baseline]=process.argv.slice(2);
if(!file)throw Error('Expected an NDJSON file of /api/live-flights snapshots');
const field=JSON.parse(readFileSync(new URL('../public/data/transit.json',import.meta.url))).airport;
// Suppress historical hints for this score. The local recording might have
// contributed to the profile builder and should not predict its own future.
const snapshots=readFileSync(file,'utf8').trim().split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line));
const tracks=new Map();
for(const snapshot of snapshots){
  for(const f of snapshot.flights){
    if(!f.callsign)continue;
    const key=f.id+'/'+f.callsign;
    if(!tracks.has(key))tracks.set(key,new Map());
    tracks.get(key).set(f.observedAt,f);
  }
}
const gaps=[30,60,120,180],cases=[];
for(const data of tracks.values()){
  const fixes=[...data.values()].sort((a,b)=>a.observedAt-b.observedAt);
  for(let i=1;i<fixes.length-1;i++){
    const f=fixes[i],p=fixes[i-1];
    if(f.observedAt-p.observedAt>60_000||f.ground||p.ground)continue;
    for(const seconds of gaps){
      const end=f.observedAt+seconds*1000;
      // Use a genuine held-out fix close to the target, never a synthetic label.
      let next;
      for(let j=i+1;j<fixes.length&&fixes[j].observedAt<=end+8000;j++){
        if(Math.abs(fixes[j].observedAt-end)<Math.abs((next?.observedAt??Infinity)-end))next=fixes[j];
      }
      if(next&&Math.abs(next.observedAt-end)<=8000)cases.push({seconds,next,f,p});
    }
  }
}
const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)];
function replay(model,scheduler){
  const area=model.flightTrackArea(field);
  function plan(f,p){
    // Fixed local reference for both versions. No DEM or network required.
    const track=model.observeFlight(f,p,[area],603);
    return {track,final:model.runwayFinal(track,area)};
  }
  const samples=cases.map(({seconds,next,f,p})=>{
    const {track,final}=plan(f,p);
    const pose=final?model.runwayPose(final,next.observedAt):model.flightPose(track,next.observedAt);
    const [x,z]=project(next.lon,next.lat);
    return {seconds,moving:pose.moving,error:Math.hypot(x-pose.x,z-pose.z)*10};
  });
  const scores=gaps.map(seconds=>{
    const rows=samples.filter(r=>r.seconds===seconds);
    const active=rows.filter(r=>r.moving);
    return {seconds,count:rows.length,moving:active.length,
      medianMetres:rows.length?Math.round(median(rows.map(r=>r.error))):null,
      movingMedianMetres:active.length?Math.round(median(active.map(r=>r.error))):null};
  });
  // Model a foreground regional feed with a 12s origin. Only replay the
  // contiguous recording, and never poll from a snapshot in the future.
  const first=snapshots[0].serverTime;
  let end=first;
  for(const {serverTime} of snapshots){
    if(serverTime-end>30000)break;
    end=serverTime;
  }
  let requests=0,bytes=0,now=first;
  const plans=new Map();
  while(now<end){
    const record=snapshots.findLast(r=>r.serverTime<=now);
    for(const f of record.flights){
      const previous=plans.get(f.id)?.track.report;
      if(previous?.observedAt>=f.observedAt||now-f.observedAt>=60000)continue;
      plans.set(f.id,plan(f,previous));
    }
    const delay=scheduler.trafficCadence?
      scheduler.adaptivePollSchedule(0,12200,0,0,0,scheduler.trafficCadence(plans.values(),now)).network:
      scheduler.flightPollSchedule(0,12200,0,0,0).tracking;
    requests++;
    bytes+=Buffer.byteLength(JSON.stringify(record));
    now+=delay;
  }
  return {scores,modelledNetwork:{durationSeconds:Math.round((end-first)/1000),requests,uncompressedBytes:bytes}};
}
const results={tracks:tracks.size,pairs:cases.length};
if(baseline){
  const load=name=>import(pathToFileURL(resolve(baseline,name)).href);
  results.before=replay(await load('flight-motion.ts'),await load('flight-reader.ts'));
}
results.current=replay(motion,reader);
console.log(JSON.stringify(results,null,2));
