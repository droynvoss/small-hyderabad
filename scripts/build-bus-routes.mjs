// Regenerate with node scripts/build-bus-routes.mjs <unpacked GTFS folder>
// Source: Contains data provided by TGSRTC. No shapes are supplied.
// https://www.tgsrtc.telangana.gov.in/open-data
// https://mobilitydatabase.org/feeds/gtfs/mdb-3361 (feed_version 20260201)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { writeBusPacks } from './pack-buses.mjs';
import { join } from 'node:path';
import { MinHeap } from './route-heap.mjs';
import { addPushpakLoop } from './rgia-bus-loop.mjs';
import { project } from '../src/geo.mjs';
import { alignHyderabadFlyovers } from '../src/hyderabad-flyovers.mjs';
import { alignLakefrontRoads } from '../src/lakefront-roads.mjs';
import { splitRoadJunctions } from '../src/road-traffic.mjs';

const folder=process.argv[2];
if(!folder)throw Error('Expected extracted TGSRTC GTFS folder');
const json=name=>JSON.parse(readFileSync('public/data/'+name+'.json','utf8'));
const csv=name=>readFileSync(join(folder,name+'.txt'),'utf8').trim().split(/\r?\n/).slice(1);
const nameIndex=new Map(),names=[];
function nameId(name){
  name=name.replace(/\bIsckon\b/gi,'ISKCON').replace(/\bBanjarahills\b/gi,'Banjara Hills').replace(/\bJamai Osmania\b/gi,'Jamia Osmania');
  const key=name.trim().replace(/ Hyd_D$/i,'').replace(/\s+/g,' ').replace(/\b(ecil|jbs|hps|mgbs|iiit|gpo|kphb|rtc|bhel|hcu)\b/gi,s=>s.toUpperCase());
  if(!nameIndex.has(key)){nameIndex.set(key,names.length);names.push(key);}
  return nameIndex.get(key);
}
// Two different stops share the feed label "Rgi Airport". Keep through
// services on the access road, separate from the airport liner pickup loop.
const airportRoad='3IjVrdPo',pickup='EFXc6VgR';
const stops=new Map();
for(const line of csv('stops')){
  const [id,name,,lat,lon]=line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/);
  let [x,z]=project(+lon,+lat);
  // Use the through-road boarding points when the temporary Neredmet diversion ends.
  if(name==='Neredmet'&&x<780&&z<-760)[x,z]=[780.02,-767.45];
  if(name==='Vajpayee Nagar'&&x>773&&x<780&&z<-800)[x,z]=[769.22,-810.67];
  const label=id===airportRoad?'RGIA Airport Road':id===pickup?'RGIA Pickup':name;
  stops.set(id,{id,name:nameId(label.replace(/^"|"$/g,'').replaceAll('""','"')),x,z});
}

// Build a connected graph of drivable roads, retaining deck profiles for
// the same bridge and tunnel elevations as ordinary road traffic.
const nodes=new Map(),classes=[],classIds=new Map(),edges=[];
function node(x,z){
  const id=x+','+z;
  if(!nodes.has(id))nodes.set(id,{x,z,adj:[]});
  return nodes.get(id);
}
const impedance={motorway:1.5,trunk:1,primary:1,secondary:1.04,tertiary:1.12,
  residential:1.48,living_street:1.6,service:1.9,unclassified:1.35};
function road({p,k,y=0,profile='',oneway=0}){
  const kind=k?.replace(/_link$/,'');
  if(!impedance[kind])return;
  const id=k+':'+y+':'+profile;
  if(!classIds.has(id)){classIds.set(id,classes.length);classes.push([k,y,profile]);}
  const cls=classIds.get(id),factor=impedance[kind];
  let a=node(...p[0]);
  for(let i=1;i<p.length;i++){
    const b=node(...p[i]);
    if(a===b)continue;
    const edge={a,b,cls,factor,oneway};
    edges.push(edge);
    a.adj.push(b);
    b.adj.push(a);
    a=b;
  }
}
const major=[...json('road-centerlines'),...json('road-connectors')];
for(const r of splitRoadJunctions(alignLakefrontRoads(alignHyderabadFlyovers(major))))road(r);
const tiles='public/data/tiles';
for(const tile of readdirSync(tiles).sort()){
  if(!tile.endsWith('.json.gz'))continue;
  for(const r of JSON.parse(gunzipSync(readFileSync(join(tiles,tile)))).roads){
    if(['residential','living_street','service','unclassified'].includes(r.k))road(r);
  }
}
// Use only the largest road component. Otherwise a stop can snap to a
// closed drive beside the correct road, making the whole route unreachable.
let largest=0,component=0,size=0;
for(const start of nodes.values()){
  if(start.component)continue;
  start.component=++component;
  const stack=[start];
  for(let i=0;i<stack.length;i++){
    for(const b of stack[i].adj)if(!b.component){b.component=component;stack.push(b);}
  }
  if(stack.length>size){largest=component;size=stack.length;}
}
const grid=new Map(),cell=x=>Math.floor(x/20),key=(u,v)=>u*10000+v;
for(const edge of edges){
  const {a,b,cls}=edge;
  if(a.component!==largest||classes[cls][1]!==0)continue;
  for(let i=cell(Math.min(a.x,b.x));i<=cell(Math.max(a.x,b.x));i++){
    for(let j=cell(Math.min(a.z,b.z));j<=cell(Math.max(a.z,b.z));j++){
      const k=key(i,j);
      if(!grid.has(k))grid.set(k,[]);
      grid.get(k).push(edge);
    }
  }
}
for(const stop of stops.values()){
  const {x,z}=stop;
  let best=20,target,at;
  for(let i=cell(x)-1;i<=cell(x)+1;i++)for(let j=cell(z)-1;j<=cell(z)+1;j++){
    for(const edge of grid.get(key(i,j))??[]){
      const {a,b,factor}=edge,dx=b.x-a.x,dz=b.z-a.z;
      const t=Math.min(1,Math.max(0,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
      const score=Math.hypot(x-a.x-dx*t,z-a.z-dz*t)+(factor-1)*2.5;
      if(score>=best)continue;
      best=score;target=edge;at=t;
    }
  }
  if(!target)continue;
  const {a,b}=target;
  stop.at=node(+(a.x+(b.x-a.x)*at).toFixed(2),+(a.z+(b.z-a.z)*at).toFixed(2));
  if(stop.at!==a&&stop.at!==b)(target.splits??=[]).push([at,stop.at]);
  // A single GTFS stop can serve both sides of a median. Add a second
  // boarding point only on the opposite, parallel carriageway of this class.
  if(!target.oneway)continue;
  const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
  let pair,nearest=3.2;
  for(let i=cell(stop.at.x)-1;i<=cell(stop.at.x)+1;i++)for(let j=cell(stop.at.z)-1;j<=cell(stop.at.z)+1;j++){
    for(const edge of grid.get(key(i,j))??[]){
      if(!edge.oneway||edge.cls!==target.cls)continue;
      const {a:u,b:v}=edge,sx=v.x-u.x,sz=v.z-u.z,l=Math.hypot(sx,sz);
      if((sx*dx+sz*dz)*target.oneway*edge.oneway>-.9*len*l)continue;
      const ox=stop.at.x-u.x,oz=stop.at.z-u.z,t=(ox*sx+oz*sz)/(l*l);
      if(t<-.001||t>1.001)continue;
      const d=Math.hypot(ox-t*sx,oz-t*sz);
      if(d<.45||d>=nearest)continue;
      nearest=d;pair={edge,t:Math.max(0,Math.min(1,t))};
    }
  }
  if(pair){
    const {edge,t}=pair,{a:u,b:v}=edge;
    const other=node(+(u.x+(v.x-u.x)*t).toFixed(2),+(u.z+(v.z-u.z)*t).toFixed(2));
    if(other!==u&&other!==v)(edge.splits??=[]).push([t,other]);
    stop.opposite={id:stop.id+'~',name:stop.name,x:other.x,z:other.z,at:other};
  }
}
// A road can end on the interior of a long carriageway segment (e.g.
// Neredmet). Split that segment before routing, preserving its direction.
for(const n of nodes.values()){
  if(n.component!==largest||n.adj.length!==1)continue;
  const a=n.adj[0];
  let best=.65,target,at;
  for(let i=cell(n.x)-1;i<=cell(n.x)+1;i++)for(let j=cell(n.z)-1;j<=cell(n.z)+1;j++){
    for(const edge of grid.get(key(i,j))??[]){
      const u=edge.a,v=edge.b;
      if(u===n||v===n||u===a||v===a)continue;
      const dx=v.x-u.x,dz=v.z-u.z;
      const t=((n.x-u.x)*dx+(n.z-u.z)*dz)/(dx*dx+dz*dz);
      if(t<=0||t>=1)continue;
      const x=u.x+t*dx-n.x,z=u.z+t*dz-n.z,d=Math.hypot(x,z);
      if(d>=best||x*(a.x-n.x)+z*(a.z-n.z)>d*.3*Math.hypot(a.x-n.x,a.z-n.z))continue;
      best=d;target=edge;at=t;
    }
  }
  if(target)(target.splits??=[]).push([at,n]);
}
for(const n of nodes.values())n.adj.length=0;
for(const {a,b,cls,factor,splits,oneway} of edges){
  if(a.component!==largest)continue;
  let prev=a;
  for(const next of [...(splits??[]).sort((x,y)=>x[0]-y[0]).map(s=>s[1]),b]){
    if(prev===next)continue;
    const cost=Math.hypot(next.x-prev.x,next.z-prev.z)*factor;
    if(oneway!==-1)prev.adj.push({to:next,cls,cost});
    if(oneway!==1)next.adj.push({to:prev,cls,cost});
    prev=next;
  }
}
console.log('Nodes',size,'snapped stops',[...stops.values()].filter(s=>s.at).length);
// Platform 1 has two parked rows and a through lane on their south side.
// Put the shared stop on that lane, and link its exit to Station Road.
// Connect the two Chilkalguda roundabout stubs beyond the rail overbridge.
function joinStreet(ax,az,bx,bz){
 const a=nodes.get(ax+','+az),b=nodes.get(bx+','+bz),cost=Math.hypot(ax-bx,az-bz);
 if(!a||!b)throw Error('Check bus junction '+ax+','+az);
 // A one-way edge can leave the first node with only inbound traffic.
 const cls=a.adj[0]?.cls??b.adj[0]?.cls;
 if(cls===undefined)throw Error('Missing road class at bus junction '+ax+','+az);
 a.adj.push({to:b,cost,cls});b.adj.push({to:a,cost,cls});
}
joinStreet(396.52,-327.06,396.93,-328);
joinStreet(396.93,-328,398.16,-328.43);
joinStreet(396.93,-328,399.47,-327.53);
const stand=stops.get('u3bvsFOc');
const throat=nodes.get('385.12,-323.87'),east=nodes.get('393.7,-325.2');
throat.adj=throat.adj.filter(e=>e.to!==nodes.get('387.93,-324.93'));
east.adj=east.adj.filter(e=>e.to!==nodes.get('393.1,-326.08'));
stand.at=nodes.get('387.27,-323.56');
joinStreet(438.9,-314.12,438.53,-314.55);
joinStreet(438.06,-314.87,437.48,-315.08);
// Join dangling road ends at the same grade to a nearby junction.
// Split carriageways and roundabouts often terminate just shy of a vertex.
const junctions=new Map();
const bucket=(i,j)=>i*100000+j;
for(const n of nodes.values()){
  if(!n.adj.some(e=>classes[e.cls][1]===0))continue;
  const key=bucket(Math.floor(n.x/2),Math.floor(n.z/2));
  if(!junctions.has(key))junctions.set(key,[]);
  junctions.get(key).push(n);
}
for(const n of nodes.values()){
  if(n.adj.length!==1||classes[n.adj[0].cls][1]!==0)continue;
  const a=n.adj[0].to;
  let near,best=1.3;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    for(const v of junctions.get(bucket(Math.floor(n.x/2)+i,Math.floor(n.z/2)+j))??[]){
      if(v===n||v===a||v.adj.some(e=>e.to===n||e.to===a))continue;
      const distance=Math.hypot(v.x-n.x,v.z-n.z);
      if(distance>=best||(v.x-n.x)*(a.x-n.x)+(v.z-n.z)*(a.z-n.z)>distance*.42*Math.hypot(a.x-n.x,a.z-n.z))continue;
      near=v;best=distance;
    }
  }
  if(near)joinStreet(n.x,n.z,near.x,near.z);
}

// Directed A* with a class penalty to discourage detours through housing.
let token=0;
function trace(a,b){
  token++;
  const heap=new MinHeap();
  a.cost=0;a.seen=token;a.prev=undefined;
  heap.push([0,a,0]);
  const limit=Math.hypot(a.x-b.x,a.z-b.z)*2.5+68;
  while(heap.values.length){
    const [score,n,cost]=heap.pop();
    if(score>limit)break;
    if(cost>n.cost)continue;
    if(n===b){
      const result=[];
      for(let v=n;v;v=v.prev)result.push([v.x,v.z,v.cls]);
      return result.reverse();
    }
    for(const edge of n.adj){
      const v=edge.to,d=cost+edge.cost;
      if(v.seen===token&&v.cost<=d)continue;
      v.cost=d;v.seen=token;v.prev=n;v.cls=edge.cls;
      heap.push([d+Math.hypot(v.x-b.x,v.z-b.z),v,d]);
    }
  }
}
// Keep the kerbside stop in the middle of the drive aisle between
// the construction wall and the first shelter. Clear the HP forecourt.
function stationLane(x,z){
  if(x<375||x>400||z<-340||z>-321)return [x,z];
  const c=Math.cos(1.8281),s=Math.sin(1.8281);
  let u=c*(x-403.087)-s*(z+311.442),v=s*(x-403.087)+c*(z+311.442);
  if(u>15.2&&u<16.4&&v>=-13.48&&v<=-4.1)u=16.04;
  else if(u>24&&u<29.5&&v<-15.6&&v>-18) v=Math.max(v,-15.9-(u-24)*.122);
  else return [x,z];
  return [403.087+u*c+v*s,-311.442-u*s+v*c];
}

// Use a left-hand running offset tapered to the common stop coordinate.
function lane(path,i){
  const [x,z]=path[i];
  if(i===0||i===path.length-1)return [x,z];
  const [ax,az]=path[i-1],[bx,bz,cls]=path[i+1];
  const dx=bx-ax,dz=bz-az;
  const width=classes[cls][0]==='service' ? .09 : .15;
  const scale=width/(Math.hypot(dx,dz)||1);
  return [x+dz*scale,z-dx*scale];
}

const legs=[],cached=new Map(),times=[],tripInfo=new Map(),patterns=new Map();
const catalogue=new Set();
function leg(a,b){
  const key=a.id+':'+b.id;
  if(cached.has(key))return cached.get(key);
  const path=trace(a.at,b.at);
  if(!path){cached.set(key,null);return null;}
  const points=[],runs=[];
  let x=0,z=0,length=0;
  for(let i=0;i<path.length;i++){
    const [px,pz]=stationLane(...lane(path,i)),cls=path[i][2];
    const u=Math.round(px*100),v=Math.round(pz*100);
    if(i&&x===u&&z===v)continue;
    if(i&&runs.at(-1)!==cls)runs.push(points.length/2-1,cls);
    if(i)length+=Math.hypot(u-x,v-z)*.1;
    points.push(u-x,v-z);x=u;z=v;
  }
  const item={id:legs.length,length};
  legs.push([a.name,b.name,points,runs]);
  cached.set(key,item);
  return item;
}
for(const line of csv('trips')){
  const [number,id,,dir,name]=line.split(',');
  catalogue.add(number);
  tripInfo.set(id,[number,dir==='1'?-1:1,name.replace(/^"/,'').split(/[- ]/)[0]]);
}
const canonical=new Set([...tripInfo.values()].filter(([route,,code])=>route===code).map(([route])=>route));
const sec=t=>{const [h,m,s]=t.split(':');return h*3600+m*60+ +s;};
// Minimize the whole journey, keeping the arrival and departure at
// each stop on the same pavement. A small tie-break favours the feed.
function boardingPoints(sequence,cost){
  let states=[];
  for(let i=0;i<sequence.length;i++){
    const stop=sequence[i];
    states=(stop.opposite?[stop,stop.opposite]:[stop]).map(point=>{
      let best=Infinity,prev;
      for(const prior of states){
        const score=prior.score+cost(i-1,prior.point,point);
        if(score<best){best=score;prev=prior;}
      }
      return {point,prev,score:(prev?best:0)+(point===stop?0:6)};
    });
  }
  let state=states.sort((a,b)=>a.score-b.score)[0];
  const result=[];
  for(;state;state=state.prev)result.push(state.point);
  return result.reverse();
}

function add(id){
  const [route,direction,code]=tripInfo.get(id);
  // Some trip IDs are filed against unrelated route numbers, e.g. a 107VR
  // short name under 16A. Prefer the short name only for recognised numbers.
  const number=canonical.has(route)&&canonical.has(code)?code:route;
  // Inbound Secunderabad patterns sometimes use the through stop despite
  // following the same Shamshabad approach as other Pushpak trips.
  if((number==='AA'||number==='AM')&&times.at(-1)[0].id===airportRoad){
    times.at(-1)[0]=stops.get(pickup);
  }
  const boarding=boardingPoints(times.map(([stop])=>stop),(_,a,b)=>{
    if(!a.at||!b.at||a.at===b.at)return 0;
    return leg(a,b)?.length??1e8;
  });
  let start,prev,offset,part=[],longest=[],dep,total=0,length=0;
  // GTFS values in this release add cumulative elapsed time at each stop.
  // First differences give offsets from departure, not single-leg times.
  for(let i=0;i<times.length;i++){
    const stop=boarding[i],time=times[i][1],elapsed=i?time-times[i-1][1]:0;
    const link=prev&&stop.at&&prev.at!==stop.at?leg(prev,stop):null;
    if(prev&&prev.at===stop.at)continue;
    if(!stop.at&&prev&&Math.hypot(prev.x-stop.x,prev.z-stop.z)<140)continue;
    if(link){
      const seconds=Math.max(1,elapsed-offset,Math.ceil(link.length/18));
      length+=link.length;
      part.push(link.id,seconds);
      if(length>total){total=length;longest=part;dep=start;}
    }else{
      start=(Math.round((times[0][1]+elapsed)/60)%1440+1440)%1440;
      part=[];length=0;
    }
    prev=stop.at?stop:null;
    offset=elapsed;
  }
  if(!longest.length)return;
  // direction_id is inconsistent across some depot exports. The sequence
  // of directed legs already identifies direction, so don't duplicate a
  // service if its route, path and departure minute agree.
  const key=number+':'+longest.filter((_,i)=>!(i%2)).join(',');
  if(!patterns.has(key))patterns.set(key,[number,direction,new Set(),longest]);
  patterns.get(key)[2].add(dep);
}
let last;
for(const row of csv('stop_times')){
  const [id,,stop,t]=row.split(',');
  if(last!==id&&last){add(last);times.length=0;}
  last=id;times.push([stops.get(stop),sec(t)]);
}
if(last)add(last);
const routes=[...patterns.values()].map(([n,d,deps,legs])=>[n,d,[...deps].sort((a,b)=>a-b),legs]);
const numbers=new Set(routes.map(r=>r[0]));
// A trip may extend beyond the map or have disconnected suburban
// branches. Keep its longest continuous city section and pack only
// the stops and directed legs actually used by these services.
const indices=new Map(),labelIds=new Map(),used=[],labels=[];
function label(i){
  if(!labelIds.has(i)){labelIds.set(i,labels.length);labels.push(names[i]);}
  return labelIds.get(i);
}
for(const [,,,sequence] of routes){
  for(let i=0;i<sequence.length;i+=2){
    const index=sequence[i];
    if(!indices.has(index)){
      indices.set(index,used.length);
      const [a,b,points,runs]=legs[index];
      used.push([label(a),label(b),points,runs]);
    }
    sequence[i]=indices.get(index);
  }
}
addPushpakLoop({legs:used,routes,names:labels,classes});
const {bytes,patterns:packedPatterns,trips:packedTrips,legs:packedLegs}=writeBusPacks({legs:used,routes});
console.log(numbers.size,'route numbers',packedPatterns,'patterns',packedTrips,'trips',packedLegs,'legs');
console.log('Missing codes',[...catalogue].filter(x=>!numbers.has(x)),bytes,'gzip bytes');
writeFileSync('src/bus-routes.json',JSON.stringify({classes,names:labels})+'\n');

