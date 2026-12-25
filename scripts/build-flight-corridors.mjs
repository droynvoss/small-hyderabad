// node scripts/build-flight-corridors.mjs .cache/recording.ndjson > src/flight-corridors.json
// Input is one local /api/live-flights snapshot per line. Do not publish the
// recording. Keep only medians from independent FlyItalyADSB tracks.
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { project } from '../src/geo.mjs';
import { corridorKey } from '../src/flight-profile.ts';

const cells=new Map(),prior=new Map();
for(const file of process.argv.slice(2)){
  prior.clear();
  for await(const line of createInterface({input:createReadStream(file)})){
    if(!line.trim())continue;
    for(const f of JSON.parse(line).flights){
      if(f.source!=='flyitalyadsb'||f.ground||!f.id||f.speedKnots<80||f.heading==null||f.altitudeMeters==null)continue;
      const p=prior.get(f.id);
      if(p&&p.observedAt>=f.observedAt)continue;
      prior.set(f.id,f);
      if(!p||p.callsign!==f.callsign)continue;
      const dt=(f.observedAt-p.observedAt)/1000;
      if(dt<5||dt>55)continue;
      const [x,z]=project(p.lon,p.lat),[u,v]=project(f.lon,f.lat);
      const measured=Math.hypot(u-x,v-z)/dt/.0514444;
      const turn=((f.heading-p.heading+540)%360-180)/dt,accel=(f.speedKnots-p.speedKnots)/dt;
      if(Math.abs(turn)>3||Math.abs(accel)>2||Math.abs(measured-p.speedKnots)>Math.max(30,p.speedKnots*.25))continue;
      const key=corridorKey(x,z,p.heading,p.altitudeMeters,p.verticalRateFpm??0);
      if(!cells.has(key))cells.set(key,new Map());
      cells.get(key).set(f.id,[turn,accel]);
    }
  }
}
const median=values=>values.sort((a,b)=>a-b)[values.length>>1];
const cellsOut={};
for(const key of [...cells.keys()].sort()){
  const values=[...cells.get(key).values()];
  if(values.length<3)continue;
  const turn=median(values.map(v=>v[0])),accel=median(values.map(v=>v[1]));
  const agree=values.filter(([t,a])=>Math.abs(t-turn)<.25&&Math.abs(a-accel)<.4);
  if(agree.length<3||agree.length<values.length*.75)continue;
  cellsOut[key]=[Math.round(turn*1000),Math.round(accel*1000)];
}
if(!Object.keys(cellsOut).length)throw Error('No corroborated paths in this recording');
console.log(JSON.stringify({source:'FlyItalyADSB https://flyitalyadsb.com/',license:'https://creativecommons.org/licenses/by-sa/4.0/',cells:cellsOut},null,2));
