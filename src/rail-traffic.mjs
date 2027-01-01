import { easeRail, railOffset } from './rail-geometry.mjs';
export { measuredRail } from './rail-geometry.mjs';
import { inPlatformApproach, PlatformDispatch } from './rail-platforms.mjs';
import { surveyedRunningPair } from './rail-pairs.mjs';

// Look up to 1.2 km ahead on the same rail, including round bends.
const followReach=120;
const cellSize=12,searchRadius=1.8,trackSample=1.6;
const yardApproach=9,maximumSlew=.105;
const keyAt=(x,z)=>Math.floor(x/cellSize)+','+Math.floor(z/cellSize);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

export function indexRailTracks(ways) {
  const index=new Map();
  for(const {p} of ways)for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1], [a,b]=p[i];
    const length=Math.hypot(a-x,b-z);
    if(length<.001)continue;
    const segment={x,z,dx:(a-x)/length,dz:(b-z)/length,length};
    for(let u=Math.floor((Math.min(x,a)-searchRadius)/cellSize);u<=Math.floor((Math.max(x,a)+searchRadius)/cellSize);u++){
      for(let v=Math.floor((Math.min(z,b)-searchRadius)/cellSize);v<=Math.floor((Math.max(z,b)+searchRadius)/cellSize);v++){
        const key=u+','+v;
        let entries=index.get(key);
        if(!entries)index.set(key,entries=[]);
        entries.push(segment);
      }
    }
  }
  return index;
}

function railsAt(index,x,z,dx,dz){
  const tracks=[];
  for(const segment of index.get(keyAt(x,z))??[]){
    const along=segment.dx*dx+segment.dz*dz;
    if(Math.abs(along)<.92)continue;
    const distance=((x-segment.x)*dx+(z-segment.z)*dz)/along;
    if(distance<-.025||distance>segment.length+.025)continue;
    const offset=(segment.x+segment.dx*distance-x)*dz-(segment.z+segment.dz*distance-z)*dx;
    if(Math.abs(offset)>searchRadius)continue;
    tracks.push(offset);
  }
  tracks.sort((a,b)=>a-b);
  const distinct=[];
  for(const track of tracks)if(!distinct.length||track-distinct.at(-1)>=.13)distinct.push(track);
  return distinct;
}

function runningPair(a,b){
  const middle=(a+b)*.5,separation=b-a>=.425?b-a:.465;
  return {right:middle-separation*.5,left:middle+separation*.5,
    cost:Math.abs(a)+Math.abs(b)+Math.abs(b-a-.54)*.65};
}

function railPairsAt(index,x,z,dx,dz,routeId){
  const surveyed=surveyedRunningPair(x,z,dx,dz,routeId);
  if(surveyed)return {surveyed:true,pairs:[surveyed]};
  const rails=railsAt(index,x,z,dx,dz);
  const approach=inPlatformApproach(x,z);
  const tracks=approach?rails.filter(rail=>Math.abs(rail)<=1.25):rails;
  const inYard=approach&&tracks.length>2;
  let closest=0,nearest=Infinity;
  for(const track of tracks)if(Math.abs(track)<nearest){closest=track;nearest=Math.abs(track);}
  const pairs=[];
  if(!inYard)for(let i=1;i<tracks.length;i++){
    const a=tracks[i-1],b=tracks[i];
    if(b-a>=.16&&b-a<=1.75&&Math.min(Math.abs(a),Math.abs(b))<.9)pairs.push(runningPair(a,b));
  }
  return {pairs,closest,inYard};
}

function pairChange(a,b){
  return Math.abs(a.left-b.left)+Math.abs(a.right-b.right);
}

// Select both rails together. Penalize lateral jumps through turnouts so a
// brief third track does not replace one of the running lines.
function followRunningPairs(samples,stations){
  const choices=new Array(samples.length);
  let previous;
  const finish=i=>{
    let next=previous?.reduce((best,state)=>state.score<best.score?state:best);
    for(;next;i--){choices[i]=next.pair;next=next.parent;}
    previous=undefined;
  };
  for(let i=0;i<samples.length;i++){
    const {pairs}=samples[i];
    if(!pairs.length){finish(i-1);continue;}
    const weight=Math.min((stations[i]-(stations[i-1]??0))*.2,.32);
    previous=pairs.map(pair=>{
      let score=Infinity,parent;
      for(const state of previous??[]){
        const total=state.score+pairChange(state.pair,pair)*3;
        if(total<score){score=total;parent=state;}
      }
      return {pair,parent,score:(parent?score:0)+pair.cost*weight};
    });
  }
  finish(samples.length-1);
  // A tiny gap between mapped pieces can be interpolated when both running
  // lines agree at either end. Preserve actual merges and station throats.
  for(let i=1;i<choices.length-1;i++){
    if(choices[i]||samples[i].inYard||!choices[i-1])continue;
    const a=choices[i-1];
    let j=i+1;
    while(j<choices.length-1&&!choices[j]&&!samples[j].inYard)j++;
    const b=choices[j],start=stations[i-1],length=stations[j]-start;
    if(!b||length>5||pairChange(a,b)>.42)continue;
    for(;i<j;i++){
      const t=(stations[i]-start)/length;
      choices[i]={left:a.left+(b.left-a.left)*t,right:a.right+(b.right-a.right)*t};
    }
  }
  return choices;
}

// These timetable routes share the same yard leg. Their source points jump
// sideways at the platform ends. Use the rail rendered through the station.
const secunderabadMmts=new Set([
  'mmts-ramachandrapuram','mmts-through-umdanagar','mmts-through-medchal',
  'mmts-through-deccan','mmts-through-deccan-north',
]);
const ramachandrapuramMmts=new Set([
  'mmts-ramachandrapuram','mmts-through-umdanagar','mmts-through-nampally',
  'mmts-through-medchal','mmts-through-ghatkesar',
]);
const junctionOrigin=[403.087,-311.442],angle=1.8281;
const acrossX=Math.cos(angle),acrossZ=-Math.sin(angle),alongX=-acrossZ,alongZ=acrossX;
const localCoordinates=([x,z])=>{
  const dx=x-junctionOrigin[0],dz=z-junctionOrigin[1];
  return [dx*acrossX+dz*acrossZ,dx*alongX+dz*alongZ];
};
const platformRail=[[355.55,-303.26],[367.22,-306.97],[431.81,-324.10]].map(localCoordinates);

function followSecunderabadPlatform(point) {
  const [across,along]=localCoordinates(point);
  if(along<-54||along>49||across<1||across>7)return;
  const [start,bend,end]=platformRail;
  const [a,b]=along<bend[1]?[start,bend]:[bend,end];
  const onRail=a[0]+(b[0]-a[0])*clamp((along-a[1])/(b[1]-a[1]),0,1);
  const t=clamp(Math.min((along+54)/18,(49-along)/18),0,1);
  const shift=(onRail-across)*t*t*(3-2*t);
  point[0]+=shift*acrossX;
  point[1]+=shift*acrossZ;
}

export function alignTrainTrack(path,index,direction,routeId){
  return prepareTrainTrack(path,index,routeId)(direction);
}

// Both directions need the same centreline samples and turnout decisions.
export function prepareTrainTrack(path,index,routeId){
  if(!index.size)return ()=>path;
  const {points,lengths,length}=path;
  const result=[],stations=[],normals=[],samples=[];
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[x,z]=points[i],size=lengths[i]-lengths[i-1];
    // The two branches of the Necklace Road wye run within a single
    // ordinary sample. Resolve the common lead before choosing a pair.
    const step=Math.abs(x+15)<36&&Math.abs(z+354)<22?.48:trackSample;
    const count=Math.max(1,Math.ceil(size/step));
    for(let n=0;n<count;n++){
      const t=n/count;
      result.push([a+(x-a)*t,b+(z-b)*t]);
      stations.push(lengths[i-1]+size*t);
    }
  }
  result.push([...points.at(-1)]);
  stations.push(length);
  const useRamachandrapuramLink=ramachandrapuramMmts.has(routeId);
  for(let i=0;i<result.length;i++){
    const [x,z]=result[i],a=result[Math.max(0,i-1)],b=result[Math.min(result.length-1,i+1)];
    const norm=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
    const dx=(b[0]-a[0])/norm,dz=(b[1]-a[1])/norm;
    normals.push([dz,-dx]);
    // The mapped branch runs alongside the main line west of Tellapur.
    // Its trains keep the branch until the actual connecting turnout.
    const onBranch=useRamachandrapuramLink&&x<=-1851.93&&x>=-1954&&z<-769&&z>-823;
    samples.push(onBranch?{pairs:[],closest:0}:railPairsAt(index,x,z,dx,dz,routeId));
  }
  const pairs=followRunningPairs(samples,stations);
  const sharedLengths=Float32Array.from(stations);
  return direction=>offsetTrainTrack(path,result,stations,normals,samples,pairs,sharedLengths,direction,routeId);
}

function offsetTrainTrack(path,centerline,stations,normals,samples,pairs,lengths,direction,routeId){
  const offsets=samples.map(({closest,inYard},i)=>{
    const pair=pairs[i];
    return pair?(direction===1?pair.left:pair.right):inYard?null:closest;
  });
  if(offsets.includes(null)){
    // Yards and stations have parallel platform faces, not highway-style lanes.
    // Use the scheduled centreline there and remove the lateral bias on approach.
    const distanceToYard=new Float32Array(stations.length);
    let last=-Infinity;
    for(let i=0;i<stations.length;i++){
      if(offsets[i]===null)last=stations[i];
      distanceToYard[i]=stations[i]-last;
    }
    last=Infinity;
    for(let i=stations.length-1;i>=0;i--){
      if(offsets[i]===null)last=stations[i];
      const t=clamp(Math.min(distanceToYard[i],last-stations[i])/yardApproach,0,1);
      if(!samples[i].surveyed)offsets[i]=(offsets[i]??0)*t*t*(3-2*t);
    }
  }
  // Picked rails can change at a turnout or where survey coverage ends. Limit
  // the approach in both directions, including on tightly spaced source points.
  for(const direction of [1,-1]){
    for(let i=direction===1?1:offsets.length-2;i>0&&i<offsets.length-1;i+=direction){
      const prior=i-direction;
      // Preserve the surveyed centreline between samples on the same running pair.
      if(pairs[i]?.fixed&&pairs[i].fixed===pairs[prior]?.fixed)continue;
      const limit=Math.abs(stations[i]-stations[prior])*maximumSlew;
      offsets[i]=clamp(offsets[i],offsets[prior]-limit,offsets[prior]+limit);
    }
  }
  const usePlatformTrack=secunderabadMmts.has(routeId);
  const points=centerline.map(([x,z],i)=>{
    const [dx,dz]=normals[i],offset=offsets[i];
    const point=[x+dx*offset,z+dz*offset];
    if(usePlatformTrack)followSecunderabadPlatform(point);
    return point;
  });
  easeRail(points,lengths);
  return {...path,points,lengths};
}

function segmentAt(lengths,value) {
  let low=1,high=lengths.length-1;
  while(low<high){
    const middle=(low+high)>>>1;
    if(lengths[middle]<value)low=middle+1;
    else high=middle;
  }
  return low;
}

function pointAt(path,index,distance){
  const {lengths,points}=path, a=points[index-1],b=points[index];
  const t=(distance-lengths[index-1])/(lengths[index]-lengths[index-1]);
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
}

function pointToSegmentSquared(p,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],x=p[0]-a[0],z=p[1]-a[1];
  const t=clamp((x*dx+z*dz)/(dx*dx+dz*dz||1),0,1);
  return (x-t*dx)**2+(z-t*dz)**2;
}

function sectionsTouch(a,b,c,d,gap,sideGap){
  const ux=b[0]-a[0],uz=b[1]-a[1],vx=d[0]-c[0],vz=d[1]-c[1],divider=ux*vz-uz*vx;
  const lengthSquared=ux*ux+uz*uz;
  if(divider*divider<.0225*lengthSquared*(vx*vx+vz*vz)){
    // End-on clearance does not consume the lateral gap between parallel rails.
    const nearSide=ux*(c[1]-a[1])-uz*(c[0]-a[0]),farSide=nearSide+divider;
    const clearance=sideGap*Math.sqrt(lengthSquared);
    if(Math.min(nearSide,farSide)>=clearance||Math.max(nearSide,farSide)<=-clearance)return false;
    // Either running rail can supply a separating axis on a gentle curve.
    // Both reservation orders must agree when two trains pass.
    const reverse=vx*(a[1]-c[1])-vz*(a[0]-c[0]);
    const limit=sideGap*Math.hypot(vx,vz);
    if(Math.min(reverse,reverse-divider)>=limit||Math.max(reverse,reverse-divider)<=-limit)return false;
  }
  if(Math.abs(divider)>1e-8){
    const x=c[0]-a[0],z=c[1]-a[1],u=(x*vz-z*vx)/divider,v=(x*uz-z*ux)/divider;
    if(u>=0&&u<=1&&v>=0&&v<=1)return true;
  }
  const limit=gap*gap;
  return pointToSegmentSquared(a,c,d)<limit||pointToSegmentSquared(b,c,d)<limit||
    pointToSegmentSquared(c,a,b)<limit||pointToSegmentSquared(d,a,b)<limit;
}

function near(a,b,gap){
  return a.maxX+gap>=b.minX&&b.maxX+gap>=a.minX&&a.maxZ+gap>=b.minZ&&b.maxZ+gap>=a.minZ;
}

function conflicts(a,b){
  // Each train's width is already its full running envelope. Keep a small
  // clearance here so adjacent tracks do not consume each other's space.
  const halfWidths=(a.width+b.width)/2,gap=halfWidths+.012;
  if(!near(a,b,gap))return false;
  for(let i=1;i<a.points.length;i++)for(let j=1;j<b.points.length;j++){
    if(sectionsTouch(a.points[i-1],a.points[i],b.points[j-1],b.points[j],gap,halfWidths+.005))return true;
  }
  return false;
}

export function reserve(move,from,to){
  const {path,halfLength,width}=move;
  const start=path.lengths[0];
  const low=clamp(railOffset(path,Math.min(from,to),-halfLength),start,path.length);
  const high=clamp(railOffset(path,Math.max(from,to),halfLength),start,path.length);
  const first=segmentAt(path.lengths,low),last=segmentAt(path.lengths,high);
  const points=[pointAt(path,first,low)];
  for(let i=first;i<last;i++)if(path.lengths[i]>low&&path.lengths[i]<high)points.push(path.points[i]);
  points.push(pointAt(path,last,high));
  let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
  for(const [x,z] of points){minX=Math.min(x,minX);maxX=Math.max(x,maxX);minZ=Math.min(z,minZ);maxZ=Math.max(z,maxZ);}
  return {points,minX,maxX,minZ,maxZ,width,distance:to,path};
}

export const railResetGapMs=8000;
const signalHoldMs=45_000, checkIntervalMs=1_000;
const progressEpsilon=.002, overdueDistance=4;
const approachIntervalMs=1500,approachReach=150,approachSection=10;
const clearMarginMs=3000,forecastSeconds=240;
const passWindowMs=48_000;
const minimumApproachSpeed=.00010,minimumTurnoutSpeed=.000035,maximumRailSpeed=.0042;
const sharedJunctions=[
  {minX:502,maxX:548,minZ:-341,maxZ:-290}, // Lallaguda chord
  {minX:-48,maxX:46,minZ:-376,maxZ:-336}, // Necklace Road triangle
  {minX:-241,maxX:-175,minZ:-652,maxZ:-601}, // Nature Cure Hospital junction
];

function approach(move,position,path){
  const {direction,halfLength,destination}=move,{distance}=position;
  const end=destination??(direction===1?path.length:path.lengths[0]);
  const limit=Math.min(approachReach,(end-distance)*direction+halfLength);
  if(limit<=0)return;
  const onPath=d=>clamp(distance+direction*d,path.lengths[0],path.length);
  const spanMove={path,width:move.width,halfLength:0};
  const area=reserve(spanMove,onPath(-halfLength),onPath(limit));
  return {area,move,distance,path,limit,onPath,spanMove};
}

function approachSections(probe){
  if(probe.sections)return probe.sections;
  const {onPath,move,limit,spanMove}=probe;
  const sections=[];
  for(let enter=-move.halfLength;enter<limit;enter+=approachSection){
    const exit=Math.min(limit,enter+approachSection),from=onPath(enter),to=onPath(exit);
    if(from===to)continue;
    const section=reserve(spanMove,from,to);
    const ends=section.points;
    const [a,b]=from<to?[ends[0],ends.at(-1)]:[ends.at(-1),ends[0]];
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    sections.push({...section,enter,exit,dx:dx/(length||1),dz:dz/(length||1)});
  }
  probe.sections=sections;
  return sections;
}

function meetOnApproach(a,b){
  if(!near(a.area,b.area,.5))return;
  let enterA=Infinity,exitA=-Infinity,enterB=Infinity,exitB=-Infinity;
  let protectedJunction=false;
  for(const x of approachSections(a))for(const y of approachSections(b)){
    if(x.dx*y.dx+x.dz*y.dz>.15||!conflicts(x,y))continue;
    enterA=Math.min(enterA,x.enter);exitA=Math.max(exitA,x.exit);
    enterB=Math.min(enterB,y.enter);exitB=Math.max(exitB,y.exit);
    if(sharedJunctions.some(junction=>near(x,junction,0)&&near(y,junction,0)))protectedJunction=true;
  }
  if(!Number.isFinite(enterA))return;
  return {a:[enterA-a.move.halfLength,exitA+a.move.halfLength],
    b:[enterB-b.move.halfLength,exitB+b.move.halfLength],protectedJunction};
}

function arrivalTime(probe,offset,now){
  if(offset<=0)return now;
  const {move,distance}=probe,{direction,forecast}=move;
  const at=distance+offset*direction;
  const horizon=Math.min(move.endsAt??Infinity,now+forecastSeconds*1000);
  if((forecast(horizon)-at)*direction<0)return horizon;
  let low=now,high=horizon;
  while(high-low>500){
    const mid=(low+high)*.5;
    if((forecast(mid)-at)*direction>=0)high=mid;
    else low=mid;
  }
  return Math.max(high,now+offset/maximumRailSpeed);
}

function paceBefore(plans,move,distance,entry,blocker,clearAt,now){
  if(entry<=0)return;
  const speed=entry/Math.max(1,clearAt+clearMarginMs-now);
  const prior=plans.get(move.key);
  const {direction,origin,destination}=move;
  let berth;
  // Do not pull out of the starting platform onto an occupied ladder.
  const starting=Math.abs(distance-origin)<.05&&entry<35;
  if((speed<minimumApproachSpeed||starting)&&move.stops){
    const low=Math.min(origin,destination),high=Math.max(origin,destination);
    // Extend the station stop only if its berth is still reachable.
    for(const [, ,at] of move.stops){
      const stop=Number.isFinite(low)?clamp(at,low,high):at;
      const ahead=(stop-distance)*direction;
      if(ahead<-.05||ahead>Math.min(6,entry-1))continue;
      if(berth===undefined||(stop-berth)*direction>0)berth=stop;
    }
  }
  if(berth!==undefined){
    if(prior?.berth===undefined||(berth-prior.berth)*direction<0)
      plans.set(move.key,{...prior,berth,blocker,speed:maximumRailSpeed});
  }else if(prior?.berth===undefined){
    // Allow walking pace only for the last few metres before a shared turnout.
    const rollingSpeed=Math.max(speed,entry<=2?minimumTurnoutSpeed:minimumApproachSpeed);
    if(rollingSpeed<(prior?.speed??Infinity))plans.set(move.key,{...prior,blocker,speed:rollingSpeed});
  }
}

function directionalLimit(desired,limit,direction){
  return direction===1?Math.min(desired,limit):Math.max(desired,limit);
}

function projectedDistance(move,start,elapsed,now){
  const {path,direction}=move;
  const travel=Math.max(0,(move.forecast(now+elapsed)-start)*direction);
  return clamp(start+direction*Math.min(travel,elapsed*maximumRailSpeed),path.lengths[0],path.length);
}

function ownsApproach(probe,[enter,exit],locks){
  const {key,direction}=probe.move,{distance}=probe;
  for(const lock of locks.values()){
    if(lock.parked||lock.key!==key||lock.geometry.path!==probe.path)continue;
    const first=(lock.stop-distance)*direction,last=(lock.clear-distance)*direction;
    if(first<=exit&&last>=enter)return true;
  }
  return false;
}

// The eastern approach to Secunderabad and the Necklace Road triangle
// have shallow merges. Reuse the opposing probes to time the first
// shared block before the two trains are close enough for headway checks.
function forecastMerge(a,b,now,limits){
  if(!near(a.area,b.area,.5))return;
  const west=near(a.area,sharedJunctions[1],0)&&near(b.area,sharedJunctions[1],0);
  if(!west&&(a.area.maxX<405||b.area.maxX<405))return;
  for(const x of approachSections(a))for(const y of approachSections(b)){
    if(x.dx*y.dx+x.dz*y.dz<=.15||!conflicts(x,y))continue;
    const entryA=x.enter-a.move.halfLength,entryB=y.enter-b.move.halfLength;
    const [back,entry,lead,exit]=entryA>entryB?[a,entryA,b,y.exit]:[b,entryB,a,x.exit];
    if(entry<=-approachSection)return;
    const clearance=arrivalTime(lead,exit+lead.move.halfLength+3,now)-now;
    if(clearance>200_000)return;
    // Allow a full block of separation through the station ladder and
    // on the outbound fork. Inbound trains on the open line must clear
    // the chord promptly for the opposing traffic slot.
    const onLadder=Math.min(a.area.maxX,b.area.maxX)<sharedJunctions[0].minX;
    // Follow the route beyond the fork. The Malkajgiri branch also
    // points east here, then turns north across the inbound line.
    const towardCharlapalli=back.path.points[back.move.direction>0?back.path.points.length-1:0][0]>700;
    const margin=west||onLadder||towardCharlapalli ? 45_000 : clearMarginMs;
    const speed=Math.max(.00020,(entry+1)/(clearance+margin));
    if(speed<maximumRailSpeed)limits.set(back.move.key,Math.min(speed,limits.get(back.move.key)??Infinity));
    return;
  }
}

// Give one train a clear passage while the other extends its platform stop
// or rolls toward the shared rails at a controlled speed.
function planOpposingApproaches(moves,positions,bookings,locks,previous,now,limits){
  limits.clear();
  const plans=new Map();
  const movesByKey=new Map(moves.map(move=>[move.key,move]));
  const probes=[];
  for(const move of moves){
    const position=positions.get(move.key);
    if(!position||!move.forecast)continue;
    const prior=previous.get(move.key);
    if(prior?.signal!==undefined){
      const owner=movesByKey.get(prior.signalBlocker),at=positions.get(prior.signalBlocker)?.distance;
      // Keep the signal red until the granted formation's rear clears the
      // reserved distance, even as the curved approach samples change.
      if(owner&&at!==undefined&&(prior.signalClear-at)*owner.direction>0)
        plans.set(move.key,{signal:prior.signal,signalBlocker:prior.signalBlocker,signalClear:prior.signalClear});
    }
    const path=bookings.get(move.key)?.path??position.path;
    // A long platform dwell must not claim the next junction. Keep the
    // footprint occupied, but only plan against rails reachable this minute.
    const horizon=projectedDistance(move,position.distance,90_000,now);
    const probe=approach({...move,destination:horizon},position,path);
    if(probe)probes.push(probe);
  }
  for(let i=0;i<probes.length;i++)for(let j=i+1;j<probes.length;j++){
    const a=probes[i],b=probes[j];
    if(a.path===b.path&&a.move.direction===b.move.direction)continue;
    forecastMerge(a,b,now,limits);
    const meet=meetOnApproach(a,b);
    if(!meet)continue;
    const {a:x,b:y,protectedJunction}=meet;
    const startA=arrivalTime(a,x[0],now),startB=arrivalTime(b,y[0],now);
    const endA=arrivalTime(a,x[1],now),endB=arrivalTime(b,y[1],now);
    const priorA=previous.get(b.move.key),priorB=previous.get(a.move.key);
    const haveA=priorA?.signalBlocker===a.move.key||priorA?.blocker===a.move.key&&priorA.berth!==undefined;
    const haveB=priorB?.signalBlocker===b.move.key||priorB?.blocker===b.move.key&&priorB.berth!==undefined;
    const insideA=protectedJunction&&x[0]<=0&&x[1]>0,insideB=protectedJunction&&y[0]<=0&&y[1]>0;
    if(!protectedJunction&&(startA>=endB+clearMarginMs||startB>=endA+clearMarginMs))continue;
    // An established route must clear before a train waiting for that route
    // can enter. Reversing priority here can slow both trains indefinitely.
    const ownsA=insideA||ownsApproach(a,x,locks);
    const ownsB=insideB||ownsApproach(b,y,locks);
    const firstA=ownsA!==ownsB?ownsA:haveA!==haveB?haveA:startA<startB||(startA===startB&&endA<=endB);
    const [yielding,entry,priority,exit,clear]=firstA?[b,y[0],a,x[1],endA]:[a,x[0],b,y[1],endB];
    // Brake for the stop line, allowing for its clearance from the switch.
    const target=protectedJunction?Math.max(.01,entry-2):entry;
    if(entry>0)paceBefore(plans,yielding.move,yielding.distance,target,priority.move.key,clear,now);
    if(protectedJunction&&entry>0){
      // Protect the shared rail until the priority train's rear clears.
      const {key,direction}=yielding.move;
      const plan=plans.get(key);
      const signal=yielding.distance+direction*Math.max(0,entry-2);
      const signalClear=priority.distance+priority.move.direction*(exit+2);
      if(plan?.berth===undefined&&(plan?.signal===undefined||(signal-plan.signal)*direction<0))
        plans.set(key,{...plan,signalBlocker:priority.move.key,signal,signalClear});
    }
  }
  // As the two paths diverge the sampled conflict can disappear before the
  // last coach clears. Continue pacing to the original stop line throughout.
  for(const [key,plan] of plans){
    if(plan.signal===undefined||plan.berth!==undefined)continue;
    const owner=movesByKey.get(plan.signalBlocker),waiting=movesByKey.get(key);
    const lead=positions.get(plan.signalBlocker),train=positions.get(key);
    if(!lead||!train||!owner?.forecast||!waiting)continue;
    const remaining=(plan.signalClear-lead.distance)*owner.direction;
    const distance=(plan.signal-train.distance)*waiting.direction;
    if(remaining<=0||distance<=0)continue;
    let clear=arrivalTime({move:owner,distance:lead.distance},remaining,now);
    // Behind a slower leader the nominal forecast assumes an immediate
    // sprint to recover lost time. Use observed rolling speed until it clears.
    if((owner.forecast(now)-lead.distance)*owner.direction>4&&lead.speed>minimumApproachSpeed){
      clear=Math.max(clear,now+Math.min(forecastSeconds*1000,remaining/lead.speed));
    }
    const pace=Math.max(minimumTurnoutSpeed,distance/(clear-now+clearMarginMs));
    plan.speed=Math.min(plan.speed??maximumRailSpeed,pace);
  }
  return plans;
}

// The surveyed Necklace Road turnout has two separate approaches feeding the
// same eastbound rail toward Secunderabad.
const necklaceWindows=new WeakMap();
function necklaceWindow(path){
  if(necklaceWindows.has(path))return necklaceWindows.get(path);
  let entry,exit,exitZ;
  for(let i=1;i<path.points.length;i++){
    const [x,z]=path.points[i-1],[a,b]=path.points[i];
    if(a===x)continue;
    for(const gate of [-38,0]){
      if(gate<Math.min(x,a)||gate>Math.max(x,a))continue;
      const t=(gate-x)/(a-x),atZ=z+(b-z)*t;
      if(atZ< -377||atZ> -346)continue;
      const distance=path.lengths[i-1]+(path.lengths[i]-path.lengths[i-1])*t;
      if(gate===-38)entry=distance;
      else {exit=distance;exitZ=atZ;}
    }
    if(entry!==undefined&&exit!==undefined)break;
  }
  const window=entry!==undefined&&exit!==undefined?{entry,exit,exitZ}:undefined;
  necklaceWindows.set(path,window);
  return window;
}

// At turnouts the front of a train may have left the running pair while
// its rear is still crossing the follower's rail. Find that occupied section.
function convergingGap(move,position,lead){
  const {direction,halfLength}=move;
  const {path,distance}=position;
  const front=railOffset(path,distance,direction*halfLength);
  const end=clamp(front+direction*followReach,path.lengths[0],path.length);
  const run={path,width:move.width,halfLength:0};
  if(!conflicts(reserve(run,front,end),lead))return;
  let lo=0,hi=(end-front)*direction;
  while(hi-lo>1){
    const mid=(lo+hi)*.5;
    if(conflicts(reserve(run,front,front+mid*direction),lead))hi=mid;
    else lo=mid;
  }
  return lo;
}

// Locate the leading train's rear on this approach. A parallel rail or
// a route only crossing the approach does not provide same-track headway.
function rollingHeadway(move,position,other,lead){
  const {path,distance}=position,{direction,halfLength}=move;
  const begin=clamp(railOffset(path,distance,direction*halfLength),path.lengths[0],path.length);
  const end=clamp(begin+direction*followReach,path.lengths[0],path.length);
  if(begin===end)return;
  const rear=clamp(railOffset(lead.path,lead.distance,-other.direction*other.halfLength),lead.path.lengths[0],lead.path.length);
  const rearIndex=segmentAt(lead.path.lengths,rear);
  const point=pointAt(lead.path,rearIndex,rear);
  const [a,b]=[lead.path.points[rearIndex-1],lead.path.points[rearIndex]];
  const vx=b[0]-a[0],vz=b[1]-a[1],n=Math.hypot(vx,vz);
  let closest,offset=.17;
  for(let i=segmentAt(path.lengths,Math.min(begin,end));i<=segmentAt(path.lengths,Math.max(begin,end));i++){
    const [p,q]=[path.points[i-1],path.points[i]];
    const dx=q[0]-p[0],dz=q[1]-p[1],m=Math.hypot(dx,dz);
    if((dx*vx+dz*vz)*direction*other.direction<=.92*m*n)continue;
    const u=point[0]-p[0],v=point[1]-p[1],t=(u*dx+v*dz)/(m*m);
    if(t<0||t>1)continue;
    const lateral=Math.abs(u*dz-v*dx)/m;
    if(lateral>=offset)continue;
    const along=path.lengths[i-1]+(path.lengths[i]-path.lengths[i-1])*t;
    const gap=(along-begin)*direction;
    if(gap<0||gap>followReach)continue;
    offset=lateral;
    closest=gap;
  }
  return closest;
}

export function railServicePriority(service){
  if(!service)return 0;
  const {name,kind='',consist}=service;
  if(consist==='vande-bharat'||/vande bharat/i.test(name))return 6;
  if(/rajdhani/i.test(name)||/rajdhani/i.test(kind))return 5;
  if(/shatabdi/i.test(name)||/shatabdi/i.test(kind))return 4;
  if(/superfast|super fast|\bSF\b/i.test(name+' '+kind))return 3;
  if(consist==='memu'||consist==='demu')return 1;
  return 2;
}

/** Resolve positions on shared rail for Express and MMTS together. The timetable remains the target. */
export class RailTraffic {
  positions=new Map();
  platforms=new PlatformDispatch();
  throatLocks=new Map();
  departureWindows=new Map();
  mergeLimits=new Map();
  passing=new Map();
  mergeClaims=new Set();
  mergeStops=new Map();
  holds=new Map();
  yielding=new Map();
  awaiting=new Map();
  approaches=new Map();
  approachCheckAt=0;
  recoveryCheckAt=0;
  time=undefined;

  update(moves,now){
    const elapsed=this.time===undefined?Infinity:now-this.time;

    if(elapsed<0||elapsed>railResetGapMs){
      this.positions.clear();
      this.platforms.bookings.clear();
      this.throatLocks.clear();
      this.departureWindows.clear();
      this.passing.clear();
      this.mergeClaims.clear();
      this.mergeStops.clear();
      this.holds.clear();
      this.yielding.clear();
      this.awaiting.clear();
      this.approaches.clear();
      this.approachCheckAt=now;
      this.recoveryCheckAt=now;
    }
    this.time=now;
    const active=new Set(moves.map(move=>move.key));
    for(const states of [this.positions,this.holds,this.yielding,this.awaiting,this.departureWindows,this.passing])
      for(const key of states.keys())if(!active.has(key))states.delete(key);
    this.platforms.prune(active,this.positions);
    let requests;
    for(const [id,lock] of this.throatLocks){
      const distance=this.positions.get(lock.key)?.distance;
      if(!active.has(lock.key)||distance===undefined||(distance-lock.stop)*lock.direction<=0||(distance-lock.clear)*lock.direction>0){
        this.throatLocks.delete(id);
        continue;
      }
      const berth=this.platforms.bookings.get(lock.key)?.at;
      if(berth===undefined||Math.abs(distance-berth)>8||(distance-lock.entry)*lock.direction>=0)continue;
      requests??=new Map(moves.map(move=>[move.key,move]));
      const request=requests.get(lock.key);
      // A dwell on a berth protects its occupied rail. The unused exit is
      // available until the train requests it on departure.
      const controlledBerth=this.approaches.get(lock.key)?.berth;
      const scheduledDwell=request?.forecast&&Math.abs(request.desired-distance)<.05&&Math.abs(request.forecast(now+6000)-distance)<.05;
      if(scheduledDwell||controlledBerth!==undefined&&Math.abs(controlledBerth-distance)<.05)lock.parked=true;
    }
    if(now>=this.approachCheckAt){
      const previousApproaches=this.approaches;
      this.approaches=planOpposingApproaches(moves,this.positions,this.platforms.bookings,this.throatLocks,previousApproaches,now,this.mergeLimits);
      if(this.throatLocks.size)this.paceTurnouts(moves,now);
      this.holdPlatformDepartures(moves,previousApproaches,now);
      this.planPlatformPasses(moves,now);
      this.queueNecklaceMerge(moves);
      this.paceSameDirectionFollowers(moves,now);
      this.approachCheckAt=now+approachIntervalMs;
    }
    const entering=moves.filter(move=>!this.positions.has(move.key));
    // Simultaneous timetable entries at one portal must give the fast
    // through service the first slot before either occupies the approach.
    if(entering.length>1)entering.sort((a,b)=>(b.priority??0)-(a.priority??0));
    const ordered=[...moves.filter(move=>this.positions.has(move.key)),...entering];
    for(const request of ordered){
      const {key}=request;
      const previous=this.positions.get(key),waiting=this.awaiting.get(key);
      if(waiting&&now<waiting.retryAt)continue;
      const yielding=this.yielding.get(key);
      if(previous&&yielding&&this.advanceYield(request,previous,yielding,elapsed,now))continue;
      const move=this.platforms.arrange(request,previous,this.positions,
        (path,at)=>this.blocked(key,reserve({...request,path},at,at)),
        (station,travel,path,berth)=>this.stationRouteCost(station,travel,{...request,path},
          previous?.distance??request.desired,berth,now,requests??=new Map(moves.map(move=>[move.key,move]))));
      if(!move){
        this.deferEntry(key,now);
        continue;
      }
      const {direction}=move;
      const approach=this.approaches.get(key);
      const berth=approach?.berth;
      const merge=this.mergeStops.get(key);
      let target=move.desired;
      if(berth!==undefined)target=directionalLimit(target,berth,direction);
      if(approach?.signal!==undefined)target=directionalLimit(target,approach.signal,direction);
      if(merge!==undefined)target=directionalLimit(target,merge,direction);
      // When every eligible platform is occupied, brake on the approach
      // at 25 km/h instead of racing to the end of the free block.
      const speed=Math.min(move.waitingForPlatform ? .0007 : maximumRailSpeed,approach?.speed??maximumRailSpeed);
      const desired=previous?previous.distance+direction*Math.min(
        Math.max(0,(target-previous.distance)*direction),elapsed*speed):target;
      const allowed=this.throatTarget(move,previous,desired);
      if(previous){
        const advanced=allowed!==undefined&&(allowed-previous.distance)*direction>1e-6
          ?this.advance(move,previous,allowed):undefined;
        if(advanced){
          advanced.speed=Math.max(0,(advanced.distance-previous.distance)*direction/elapsed);
          this.positions.set(key,advanced);
          if(Math.abs(advanced.distance-previous.distance)>=progressEpsilon||
            approach&&advanced.distance===desired){
            this.holds.delete(key);
            continue;
          }
        }
        if(!advanced)previous.speed=0;
        const stop=berth??approach?.signal;
        const atPlannedStop=stop!==undefined&&(stop-previous.distance)*direction<=progressEpsilon;
        if(!atPlannedStop&&(request.desired-previous.distance)*direction>overdueDistance){
          if(!this.holds.has(key))this.holds.set(key,now);
        }else this.holds.delete(key);
        continue;
      }
      if(allowed!==undefined&&this.place(move,allowed)){
        this.awaiting.delete(key);
      }else this.deferEntry(key,now);
    }
    if(now>=this.recoveryCheckAt){
      this.recoveryCheckAt=now+checkIntervalMs;
      this.clearStalls(moves,now);
    }
    return this.positions;
  }

  stationRouteCost(station,travel,move,start,berth,now,requests){
    if(!move.forecast)return 0;
    if(this.throatLocks.size&&(station==='secunderabad-junction'||station==='lingampalli')){
      const ahead=projectedDistance(move,start,40_000,now);
      if(ahead!==start&&this.turnoutBlocker(move.key,{station,travel},reserve(move,start,ahead)))return 2;
    }
    // Use another berth when a booked train will occupy rails through this
    // stopping area. Allow for parallel tracks that converge at a berth end.
    const edge=(path,at,delta)=>clamp(at+delta,path.lengths[0],path.length);
    let area;
    for(const [key,booking] of this.platforms.bookings){
      if(booking.station!==station||key===move.key)continue;
      const position=this.positions.get(key),other=requests.get(key);
      if(!position||!other||(position.distance-booking.clear)*booking.direction>=0)continue;
      area??=reserve(move,edge(move.path,berth,-12),edge(move.path,berth,12));
      const otherPath=booking.path;
      const footprint=reserve({...other,path:otherPath},edge(otherPath,booking.at,-12),edge(otherPath,booking.at,12));
      // A standing formation across the approach matters more than a
      // possible conflict in the padded berth, even on parallel platforms.
      if(station==='hyderabad-deccan-nampally'&&Math.abs(position.distance-booking.at)<1&&
        conflicts(reserve(move,start,berth),position))return 2;
      if(conflicts(area,footprint))return 1;
    }
    // A through service can be established on its running rail before a
    // platform route is booked. Check actual traffic before picking a berth,
    // especially for trains appearing at the origin of a station route.
    area??=reserve(move,edge(move.path,berth,-12),edge(move.path,berth,12));
    for(const [key,position] of this.positions){
      if(key===move.key||this.platforms.bookings.get(key)?.station===station||!near(area,position,66))continue;
      const other=requests.get(key);
      if(!other)continue;
      const route={...other,path:position.path};
      const ahead=other.forecast?projectedDistance(route,position.distance,55_000,now):position.distance;
      if(conflicts(area,reserve(route,position.distance,ahead)))return 1;
    }
    return 0;
  }

  advance(move,previous,desired){
    const from=previous.distance,distance=Math.abs(desired-from);
    const freeAt=target=>{
      if(this.blocked(move.key,reserve(move,from,target)))return;
      const end=reserve(move,target,target);
      if(!this.blocked(move.key,end))return end;
    };
    const clear=freeAt(desired);
    if(clear)return clear;
    if(distance<.12)return;
    // Stop at the signal clearance even when a replay step spans several metres.
    let low=0,high=1;
    for(let i=0;i<7;i++){
      const t=(low+high)/2;
      if(!freeAt(from+(desired-from)*t))high=t;
      else low=t;
    }
    if(distance*low>=progressEpsilon){
      const target=from+(desired-from)*low;
      return reserve(move,target,target);
    }
  }

  place(move,allowed){
    const {path,direction,halfLength,key}=move;
    for(let setback=0;setback<=halfLength*2+1;setback+=.8){
      const distance=allowed-setback*direction;
      if(distance<path.lengths[0]||distance>path.length)continue;
      const candidate=reserve(move,distance,distance);
      if(this.blocked(key,candidate))continue;
      this.positions.set(key,candidate);
      return true;
    }
    return false;
  }

  releaseRoute(key){
    this.platforms.bookings.delete(key);
    for(const [id,lock] of this.throatLocks)if(lock.key===key)this.throatLocks.delete(id);
  }

  deferEntry(key,now){
    // Keep a failed entry from reserving a platform or turnout it never reached.
    this.releaseRoute(key);
    this.awaiting.set(key,{retryAt:now+checkIntervalMs});
  }

  advanceYield(move,previous,yielding,elapsed,now){
    const blocker=this.positions.get(yielding.blocker);
    if(!blocker||Math.abs(blocker.distance-yielding.blockerDistance)>16){
      this.yielding.delete(move.key);
      return false;
    }
    const {target,started}=yielding,distance=previous.distance;
    const limit=Math.min(Math.abs(target-distance),elapsed*.0012);
    previous.speed=0;
    if(limit>=progressEpsilon&&Math.abs(target-distance)>progressEpsilon){
      const backedTo=distance+Math.sign(target-distance)*limit;
      const shifted=this.advance({...move,path:previous.path},previous,backedTo);
      if(shifted){
        shifted.speed=-Math.abs(shifted.distance-distance)/elapsed;
        this.positions.set(move.key,shifted);
      }
    }
    if(now-started>=signalHoldMs)this.yielding.delete(move.key);
    return true;
  }

  clearStalls(moves,now){
    const stale=moves.filter(({key})=>now-(this.holds.get(key)??now)>=signalHoldMs&&!this.yielding.has(key));
    if(!stale.length)return;
    const waiting=new Map(stale.map(move=>[move.key,move]));
    const checked=new Set(),requests=new Map(moves.map(move=>[move.key,move]));
    for(const start of stale){
      let key=start.key;
      const chain=new Map();
      while(waiting.has(key)&&!checked.has(key)&&!chain.has(key)){
        const move=waiting.get(key);
        const position=this.positions.get(key);
        const physical={...move,path:position.path};
        const toward=clamp(position.distance+move.direction*.5,physical.path.lengths[0],physical.path.length);
        const blocker=this.firstBlocker(key,reserve(physical,position.distance,toward))
          ??this.signalBlocker(physical,position);
        chain.set(key,{move,position,blocker});
        key=blocker;
      }
      for(const id of chain.keys())checked.add(id);
      if(!chain.size||(!chain.has(key)&&(checked.has(key)||this.yielding.has(key))))continue;
      const cycle=chain.has(key);
      if(!cycle)continue;
      const candidates=[...chain.values()].slice([...chain.keys()].indexOf(key));
      const yielded=candidates.find(({move,position,blocker})=>
        this.yieldAtSignal({...move,path:position.path},position,requests.get(blocker),now));
      if(yielded)this.holds.delete(yielded.move.key);
    }
  }

  yieldAtSignal(move,position,request,now){
    const other=request&&this.positions.get(request.key);
    if(!other)return false;
    const blocker=request.key;
    const rail={...request,path:other.path};
    const passages=[70,16].map(reach=>{
      const ahead=clamp(other.distance+request.direction*reach,other.path.lengths[0],other.path.length);
      return reserve(rail,other.distance,ahead);
    });
    const {direction,path,halfLength,key}=move;
    const distance=position.distance,limit=direction===1?path.lengths[0]:path.length;
    // Look for a reachable siding or divergence on the same path, with space
    // for the other formation to pull past the original conflict point.
    for(const passage of passages)for(let setback=4;setback<=64;setback+=4){
      const target=distance-direction*setback;
      if((target-limit)*direction<0)break;
      if(this.blocked(key,reserve(move,distance,target)))break;
      if(conflicts(reserve(move,target,target),passage))continue;
      this.yielding.set(key,{target,blocker,blockerDistance:other.distance,started:now});
      return true;
    }
    return false;
  }

  signalBlocker(move,position){
    const booking=this.platforms.bookings.get(move.key);
    if(!booking)return;
    const {path,direction,width,halfLength,key}=move;
    for(const [i,[low,high]] of booking.sections.entries()){
      const lock=this.throatLocks.get(key+':'+i);
      if(lock&&!lock.parked)continue;
      const entry=direction===1?low:high;
      const exit=direction===1?high:low;
      if((entry-position.distance)*direction>halfLength+.82||(position.distance-exit)*direction>halfLength)continue;
      const next=clamp(position.distance+direction*.8,path.lengths[0],path.length);
      const blocked=this.turnoutBlocker(key,booking,reserve({path,width,halfLength:halfLength+.25},position.distance,next));
      if(blocked)return blocked.key;
    }
  }

  turnoutBlocker(key,booking,geometry){
    for(const held of this.throatLocks.values()){
      if(held.key===key||held.travel===booking.travel||held.station!==booking.station)continue;
      const position=this.positions.get(held.key);
      if(!position)continue;
      if(held.parked){
        if(conflicts(geometry,position))return held;
        continue;
      }
      if(!near(geometry,held.geometry,.5))continue;
      const {direction,entry,exit,halfLength,width}=held;
      const rear=position.distance-direction*(halfLength+.32);
      if((rear-exit)*direction>=0)continue;
      const remaining=(rear-entry)*direction<=0?held.geometry:
        reserve({path:held.geometry.path,width,halfLength:0},rear,exit);
      if(conflicts(geometry,remaining))return held;
    }
  }

  // Use the mapped running rail and its leader before a following train
  // reaches a signal at full speed. Platform and turnout plans take priority.
  paceSameDirectionFollowers(moves,now){
    const running=[];
    for(const move of moves){
      const position=this.positions.get(move.key);
      if(!position||!move.forecast)continue;
      let nextStop=Infinity;
      for(const [, ,at] of move.stops??[]){
        const offset=(at-position.distance)*move.direction;
        if(offset>=-.25&&offset<nextStop)nextStop=Math.max(0,offset);
      }
      const clearance=nextStop<followReach?arrivalTime({move,distance:position.distance},nextStop+6,now)-now:Infinity;
      running.push({move,position,nextStop,clearance});
    }
    for(const {move,position} of running){
      if(this.approaches.has(move.key)||this.mergeStops.has(move.key))continue;
      let speed=this.mergeLimits.get(move.key)??maximumRailSpeed;
      for(const leader of running){
        if(leader.move.key===move.key||!near(position,leader.position,followReach))continue;
        let gap=rollingHeadway(move,position,leader.move,leader.position);
        if(gap===undefined){
          const a=this.platforms.bookings.get(move.key),b=this.platforms.bookings.get(leader.move.key);
          if(a&&b&&a.station===b.station&&a.travel===b.travel)
            gap=convergingGap(move,position,leader.position);
        }
        if(gap===undefined)continue;
        const booking=this.platforms.bookings.get(move.key);
        if(booking&&booking.station===this.platforms.bookings.get(leader.move.key)?.station)
          speed=Math.min(speed,Math.max(.00026,gap/36_000));
        const observed=leader.position.speed??0;
        // Ease towards the leader's speed while retaining a 50 m buffer.
        // For a stationary leader allow for a restart even between stops.
        if(gap<9&&observed<.00035)speed=Math.min(speed,.00024);
        if(observed>=.00035)speed=Math.min(speed,observed+Math.max(0,gap-5)/22_000);
        else if(gap>=9)speed=Math.min(speed,Math.max(.00035,(gap-4)/30_000));
        // Check the next scheduled dwell as well as a train already stopped.
        if(leader.clearance>225_000||leader.clearance<=4000)continue;
        // Keep rolling at a minimum of 7.2 km/h until the normal
        // occupancy checks require braking to a stop.
        const approachSpeed=(gap+leader.nextStop-4)/(leader.clearance+6000);
        speed=Math.min(speed,Math.max(.0002,approachSpeed));
      }
      if(speed<maximumRailSpeed)this.approaches.set(move.key,{speed});
    }
  }

  queueNecklaceMerge(moves){
    this.mergeStops.clear();
    const groups=[];
    for(const move of moves){
      const position=this.positions.get(move.key);
      if(!position||position.maxX<-160||position.minX>70||position.maxZ<-457||position.minZ>-302)continue;
      const route=necklaceWindow(position.path);
      const {direction,halfLength,key}=move;
      if(!route||(route.exit-route.entry)*direction<=0)continue;
      const front=(position.distance-route.entry)*direction+halfLength;
      if(front< -85||((position.distance-route.exit)*direction-halfLength)>.35)continue;
      const stop=route.entry-direction*(halfLength+.75);
      const candidate={key,front,stop,route,halfLength};
      let group=groups.find(group=>Math.abs(group[0].route.exitZ-route.exitZ)<.43);
      if(!group){group=[];groups.push(group);}
      group.push(candidate);
    }
    const claims=new Set();
    for(const group of groups){
      const existing=group.find(train=>this.mergeClaims.has(train.key));
      const first=existing??group.reduce((lead,train)=>train.front>lead.front?train:lead);
      claims.add(first.key);
      for(const candidate of group){
        if(candidate===first||candidate.front>.12)continue;
        this.mergeStops.set(candidate.key,candidate.stop);
        if(!this.approaches.has(candidate.key)){
          const remaining=Math.abs(first.route.exit-first.route.entry)-first.front+2*first.halfLength+1;
          const eta=Math.max(15,remaining/Math.max(.24,(this.positions.get(first.key)?.speed??0)*1000));
          this.approaches.set(candidate.key,{speed:Math.max(.00024,(-candidate.front-.75)/(eta*1000))});
        }
      }
    }
    this.mergeClaims=claims;
  }

  planPlatformPasses(moves,now){
    const arrivals=[];
    for(const move of moves){
      const booking=this.platforms.bookings.get(move.key),position=this.positions.get(move.key);
      if(!booking||!position||!move.forecast||!booking.through||!booking.sections.length)continue;
      arrivals.push({move,booking,position,distance:position.distance});
    }
    for(const slower of arrivals){
      const {move,booking,distance}=slower;
      const {key,direction,priority=0}=move;
      if(this.approaches.has(key)||!move.stops?.some(([, ,at])=>Math.abs(at-distance)<=.14)
        ||(move.forecast(now+6000)-distance)*direction<.08)continue;
      const exitRail=reserve({...move,path:booking.path},distance,booking.leave);
      const current=this.passing.get(key);
      if(current?.booking===booking){
        const lead=arrivals.find(({move})=>move.key===current.train);
        if(lead&&now<current.until&&(current.clear-lead.distance)*lead.move.direction>.04
          &&this.passClear(lead,slower,moves,now,current.clear,current.until))
          this.approaches.set(key,{berth:distance,blocker:current.train,speed:maximumRailSpeed});
        continue;
      }
      // The full station ladder takes longer than the normal passing
      // horizon. Keep a slower service at its platform while a faster
      // train with a clear separate route finishes its scheduled call.
      const window=booking.station==='secunderabad-junction'||booking.station==='charlapalli'?215_000:passWindowMs;
      let candidate,clearBy=now+window;
      for(const faster of arrivals){
        const {move:express,booking:other,distance:at}=faster;
        if((express.priority??0)<=priority||other.travel!==booking.travel
          ||other.station!==booking.station||other.track===booking.track
          ||other.bank!==0&&other.bank!==other.travel||this.approaches.has(express.key))continue;
        const toBerth=(other.at-at)*express.direction,toClear=(other.leave-at)*express.direction;
        if(toClear<=0||toBerth< -express.halfLength||toBerth>approachReach)continue;
        const clearAt=arrivalTime(faster,toClear,now);
        if(clearAt>=clearBy||!conflicts(exitRail,reserve({...express,path:other.path},at,other.leave)))continue;
        if(!this.passClear(faster,slower,moves,now,other.leave,clearAt))continue;
        clearBy=clearAt;
        candidate=faster;
      }
      if(candidate){
        const train=candidate.move.key;
        this.passing.set(key,{booking,train,clear:candidate.booking.leave,until:now+window});
        this.approaches.set(key,{berth:distance,blocker:train,speed:maximumRailSpeed});
      }
    }
  }

  passClear(faster,slower,moves,now,clear,until){
    const route={...faster.move,path:faster.booking.path};
    if((projectedDistance(route,faster.distance,until-now,now)-clear)*route.direction<-.06)return false;
    const passingRail=reserve(route,faster.distance,clear);
    if(conflicts(passingRail,slower.position)||this.turnoutBlocker(route.key,faster.booking,passingRail))return false;
    const horizon=until-now+clearMarginMs;
    for(const move of moves){
      if(move.key===route.key||move.key===slower.move.key)continue;
      const position=this.positions.get(move.key);
      if(position&&!near(position,passingRail,horizon*maximumRailSpeed))continue;
      if(position&&conflicts(passingRail,position))return false;
      const path=position?.path??this.platforms.bookings.get(move.key)?.path??move.path;
      const at=position?.distance??move.desired;
      const ahead=move.forecast?projectedDistance({...move,path},at,horizon,now):at;
      if(conflicts(passingRail,reserve({...move,path},at,ahead)))return false;
    }
    return true;
  }

  holdPlatformDepartures(moves,previous,now){
    const candidates=[],stations=new Set();
    for(const move of moves){
      if(!move.forecast)continue;
      const booking=this.platforms.bookings.get(move.key),position=this.positions.get(move.key);
      if(!booking?.sections.length||!position)continue;
      const {direction}=move,{distance}=position;
      const wait=move.stops?.find(([, ,at])=>{
        const berth=move.origin===undefined||move.destination===undefined?at:
          clamp(at,Math.min(move.origin,move.destination),Math.max(move.origin,move.destination));
        return Math.abs(berth-distance)<=1.4;
      });
      const ready=wait&&(move.forecast(now+5000)-distance)*direction>.08;
      if(ready)stations.add(booking.station);
      candidates.push({move,booking,distance,berth:ready?distance:undefined,sections:[]});
    }
    if(!stations.size)return;
    const routes=[];
    for(const route of candidates){
      const {move,booking,distance}=route;
      if(!stations.has(booking.station))continue;
      const {direction,halfLength}=move,{path}=booking;
      const moveAt={move,distance},ahead=projectedDistance({...move,path},distance,102_000,now);
      for(const [i,[low,high]] of booking.sections.entries()){
        const entry=direction===1?low:high,exit=direction===1?high:low;
        const toClear=(exit-distance)*direction+halfLength;
        if(toClear<=0)continue;
        const held=this.throatLocks.get(move.key+':'+i);
        const offset=(entry-distance)*direction-halfLength-.32;
        const enter=held&&!held.parked?now:arrivalTime(moveAt,offset,now);
        if(enter>now+50_000)continue;
        const clear=arrivalTime(moveAt,toClear,now);
        const nearest=clamp(Math.min(distance,ahead)-halfLength,low,high);
        const farthest=clamp(Math.max(distance,ahead)+halfLength,low,high);
        if(farthest-nearest<.01)continue;
        const geometry=reserve({path,width:move.width,halfLength:0},nearest,farthest);
        route.sections.push({enter,clear,geometry,held:held&&!held.parked});
      }
      if(route.sections.length)routes.push(route);
    }
    for(let i=0;i<routes.length;i++)for(let j=i+1;j<routes.length;j++){
      const a=routes[i],b=routes[j];
      if(a.booking.station!==b.booking.station)continue;
      // Parallel departures can share an exit crossover. Reserve it for
      // one formation before either leaves its platform, and keep the
      // follower at the berth until the rear of the leader clears.
      if(a.booking.travel===b.booking.travel){
        if(a.booking.station!=='secunderabad-junction')continue;
        if((a.distance-a.booking.at)*a.move.direction< -10||(b.distance-b.booking.at)*b.move.direction< -10)continue;
      }
      if(a.berth===undefined&&b.berth===undefined)continue;
      for(const x of a.sections)for(const y of b.sections){
        if(x.enter>=y.clear+clearMarginMs||y.enter>=x.clear+clearMarginMs||!conflicts(x.geometry,y.geometry))continue;
        const keepA=previous.get(b.move.key)?.blocker===a.move.key;
        const keepB=previous.get(a.move.key)?.blocker===b.move.key;
        const aIsUnderway=a.berth===undefined||x.held;
        const bIsUnderway=b.berth===undefined||y.held;
        const firstA=aIsUnderway!==bIsUnderway?aIsUnderway:keepA!==keepB?keepA:
          x.enter<y.enter||x.enter===y.enter&&a.move.key<b.move.key;
        const [wait,go]=firstA?[b,a]:[a,b];
        if(wait.berth===undefined||this.approaches.get(wait.move.key)?.berth!==undefined)continue;
        let window=this.departureWindows.get(wait.move.key);
        if(!window||Math.abs(wait.berth-window.berth)>.4){
          window={berth:wait.berth,until:now+100_000};
          this.departureWindows.set(wait.move.key,window);
        }
        if(now<window.until)
          this.approaches.set(wait.move.key,{berth:wait.berth,blocker:go.move.key,speed:maximumRailSpeed});
      }
    }
  }

  paceTurnouts(moves,now){
    const byKey=new Map(moves.map(move=>[move.key,move]));
    for(const {key,direction,halfLength,width,forecast} of moves){
      const booking=this.platforms.bookings.get(key),position=this.positions.get(key);
      if(!booking||!position||!forecast)continue;
      const {path}=booking;
      for(const [i,[low,high]] of booking.sections.entries()){
        const entry=direction===1?low:high;
        const distance=(entry-position.distance)*direction-halfLength-.32;
        const lock=this.throatLocks.get(key+':'+i);
        if(distance<=0||distance>approachReach||lock&&!lock.parked)continue;
        const held=this.turnoutBlocker(key,booking,reserve({path,width,halfLength:0},low,high));
        if(!held)continue;
        const other=byKey.get(held.key),otherDistance=this.positions.get(held.key).distance;
        if(!other?.forecast)continue;
        const clearAt=arrivalTime({move:other,distance:otherDistance},(held.clear-otherDistance)*held.direction,now);
        paceBefore(this.approaches,byKey.get(key),position.distance,distance,held.key,clearAt,now);
      }
    }
  }

  throatTarget(move,previous,desired){
    const {key,path,direction,halfLength,width}=move;
    const booking=this.platforms.bookings.get(key);
    if(!booking)return desired;
    if(previous&&(desired-previous.distance)*direction<=1e-6)return desired;
    for(const [i,[low,high]] of booking.sections.entries()){
      const entry=direction===1?low:high,exit=direction===1?high:low;
      const stop=entry-direction*(halfLength+.32),clear=exit+direction*halfLength;
      const reference=previous?.distance??desired;
      if((reference-clear)*direction>0||(desired-stop)*direction<=0)continue;
      const id=key+':'+i;
      const lock=this.throatLocks.get(id);
      if(lock&&!lock.parked)continue;
      const geometry=reserve({path,width,halfLength:0},low,high);
      if(this.turnoutBlocker(key,booking,geometry)!==undefined){
        if(!previous)return move.origin===desired?undefined:stop;
        if(lock?.parked)return reference;
        // A route owns the shared switch, not the independent rail before it.
        // Advance only as far as the reserved rail allows, without claiming it.
        const rail={path,width,halfLength:halfLength+.25};
        if(!this.turnoutBlocker(key,booking,reserve(rail,reference,desired)))continue;
        if(this.turnoutBlocker(key,booking,reserve(rail,reference,reference)))return reference;
        let free=0,blocked=1;
        for(let n=0;n<7;n++){
          const t=(free+blocked)*.5;
          const target=reference+(desired-reference)*t;
          if(this.turnoutBlocker(key,booking,reserve(rail,reference,target)))blocked=t;
          else free=t;
        }
        return reference+(desired-reference)*free;
      }
      this.throatLocks.set(id,{key,stop,clear,direction,entry,exit,halfLength,width,
        travel:booking.travel,geometry,station:booking.station});
    }
    return desired;
  }

  firstBlocker(key,candidate){
    for(const [other,placed] of this.positions)if(key!==other&&conflicts(candidate,placed))return other;
  }

  blocked(key,candidate){
    return this.firstBlocker(key,candidate)!==undefined;
  }
}


