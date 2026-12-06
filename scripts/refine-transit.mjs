/** Refine mapped curves and platform positions before importing the timetable. */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { project } from '../src/geo.mjs';

const stationPositions = {
  // Passenger platform coordinates PRG1/2 and PRG4 from HMRL's January 2026 GTFS.
  'metro-parade-grounds': project(78.4974687, 17.4431943),
  'metro-jbs': project(78.4975840, 17.4444775),
};
const mmtsLinks = JSON.parse(await readFile(new URL('./mmts-track-links.json',import.meta.url),'utf8'));
const offMapStations = new Set(['rail-gowdavalli','rail-medchal']);
const round = (value, digits=2) => Number(value.toFixed(digits));
const roundPoint = point => point.map(coord => round(coord, 4));
const distance = (a,b) => Math.hypot(b[0]-a[0], b[1]-a[1]);
const between = (a,b,t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];

function lineMetrics(points) {
  const lengths = [0];
  for(let i=1;i<points.length;i++) lengths.push(lengths[i-1]+distance(points[i-1],points[i]));
  return {points,lengths};
}

function samplePath({points,lengths}, at) {
  const index = lengths.findIndex((length,i) => i>0 && length>=at);
  if(index<0) return points.at(-1);
  return between(points[index-1], points[index], (Math.max(0,at)-lengths[index-1])/(lengths[index]-lengths[index-1]||1));
}

function snapToPath({points,lengths}, position) {
  let best = {at:0,p:points[0],error:Infinity};
  for(let i=1;i<points.length;i++) {
    const a=points[i-1], b=points[i], dx=b[0]-a[0], dz=b[1]-a[1];
    const squared=dx*dx+dz*dz;
    if(squared<1e-8) continue;
    const t=Math.max(0,Math.min(1,((position[0]-a[0])*dx+(position[1]-a[1])*dz)/squared));
    const p=between(a,b,t);
    const error=distance(p,position);
    if(error<best.error) best={at:lengths[i-1]+Math.sqrt(squared)*t,p,error};
  }
  return best;
}

function smoothPath(points) {
  const clean=points.filter((p,i)=>i===0||distance(p,points[i-1])>.001);
  const result=[clean[0]];
  for(let i=1;i<clean.length-1;i++) {
    const a=clean[i-1], b=clean[i], c=clean[i+1];
    const incoming=distance(a,b), outgoing=distance(b,c);
    const cosine=((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))/(incoming*outgoing);
    const turn=Math.acos(Math.max(-1,Math.min(1,cosine)));
    if(turn<.045||turn>2.65) {result.push(b);continue;}
    const allowance=Math.min(1.8,incoming*.34,outgoing*.34,.36/Math.sin(turn*.5));
    const begin=between(b,a,allowance/incoming), end=between(b,c,allowance/outgoing);
    const steps=Math.max(3,Math.ceil(turn/.12));
    for(let step=0;step<=steps;step++) {
      const t=step/steps;
      result.push(roundPoint(between(between(begin,b,t),between(b,end,t),t)));
    }
  }
  result.push(clean.at(-1));
  return result.filter((p,i)=>i===0||distance(p,result[i-1])>.001);
}

function addMmtsLinks(data) {
  if(data.meta.mmtsLinks===1)return data;
  data.stations.push(mmtsLinks.station);
  data.routes.push(...mmtsLinks.routes);
  const stations=new Map(data.stations.map(station=>[station.id,station]));
  for(const id of offMapStations)stations.get(id).offMap=true;
  for(const route of mmtsLinks.routes)for(const {id} of route.stops){
    const station=stations.get(id);
    if(!station.lines.includes(route.id))station.lines.push(route.id);
  }
  data.meta.mmtsLinks=1;
  data.meta.notes.push(mmtsLinks.source);
  return data;
}

export function refineTransit(data) {
  if(data.meta.platformGeometry===1) return addMmtsLinks(data);
  const stations=new Map(data.stations.map(station=>[station.id,station]));
  const parade=stations.get('metro-parade-grounds');
  if(parade) parade.name='Parade Ground';
  const jbs=stations.get('metro-jbs')??{id:'metro-jbs',kind:'metro',p:stationPositions['metro-jbs']};
  jbs.name='JBS Parade Ground';
  stations.set(jbs.id,jbs);

  for(const station of stations.values()) {station.platforms=[];station.lines=[];}
  for(const route of data.routes) {
    const original=lineMetrics(route.p);
    // The Green relation can include the interchange's Blue stop as well as a track marker farther north.
    if(route.id==='metro-green') {
      route.stops=route.stops.filter(stop=>stop.id!=='metro-parade-grounds'&&stop.id!=='metro-jbs');
      route.stops.unshift({id:'metro-jbs',at:0});
    }
    route.p=smoothPath(route.p);
    const fitted=lineMetrics(route.p);
    for(const stop of route.stops) {
      const station=stations.get(stop.id);
      if(!station) throw new Error(`${route.id}: missing station ${stop.id}`);
      const anchor=stationPositions[stop.id] ?? samplePath(original,stop.at);
      const {p,at,error}=snapToPath(fitted,anchor);
      if(stationPositions[stop.id]&&error>3) throw new Error(`${station.name} platform is ${error.toFixed(1)} units from ${route.id}.`);
      const before=samplePath(fitted,at-2.5),after=samplePath(fitted,at+2.5);
      const heading=round(Math.atan2(after[0]-before[0],after[1]-before[1]),5);
      stop.at=round(at);
      station.lines.push(route.id);
      station.platforms.push({line:route.id,p:roundPoint(p),heading});
      if(stationPositions[stop.id]) station.p=roundPoint(stationPositions[stop.id]);
    }
    if(route.stops.some((stop,i)=>i>0&&stop.at<=route.stops[i-1].at)) throw new Error(`${route.id} has unordered platforms.`);
  }
  data.stations=[...stations.values()].filter(station=>station.lines.length);
  data.meta.platformGeometry=1;
  data.meta.notes.push('Parade Ground and JBS Parade Ground use separate platforms corroborated by the January 2026 Hyderabad Metro Rail Ltd. GTFS, stops PRG1/2 and PRG4.');
  data.meta.notes.push('Mapped rail bends are rounded within the surveyed alignment and platforms are snapped along each route.');
  return addMmtsLinks(data);
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const file=new URL('../public/data/transit.json',import.meta.url);
  const data=refineTransit(JSON.parse(await readFile(file,'utf8')));
  await writeFile(file,JSON.stringify(data)+'\n');
}
