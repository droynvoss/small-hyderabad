import { PlatformDispatch } from './rail-platforms.mjs';
import { surveyedPairOffset } from './rail-pairs.mjs';

const cellSize=12,searchRadius=1.25,trackSample=1.6;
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

function trackOffset(index,x,z,dx,dz,direction){
  let nearest=Infinity,closest=0;
  const tracks=[];
  for(const segment of index.get(keyAt(x,z))??[]){
    const along=segment.dx*dx+segment.dz*dz;
    if(Math.abs(along)<.92)continue;
    const distance=((x-segment.x)*dx+(z-segment.z)*dz)/along;
    if(distance<-.025||distance>segment.length+.025)continue;
    const offset=(segment.x+segment.dx*distance-x)*dz-(segment.z+segment.dz*distance-z)*dx;
    const distanceFromRoute=Math.abs(offset);
    if(distanceFromRoute>searchRadius)continue;
    if(distanceFromRoute<nearest){nearest=distanceFromRoute;closest=offset;}
    if(!tracks.some(track=>Math.abs(offset-track)<.13))tracks.push(offset);
  }
  if(tracks.length>2)return null;
  if(tracks.length<2)return closest;
  const left=Math.max(...tracks),right=Math.min(...tracks);
  const spacing=left-right;
  if(spacing<.16)return closest;
  // Only a clearly mapped pair can be treated as opposite directions.
  const separation=spacing>=.425?spacing:.465;
  return (left+right)*.5+direction*separation*.5;
}

// These timetable routes share the same yard leg. Their source points jump
// sideways at the platform ends. Use the rail rendered through the station.
const secunderabadMmts=new Set([
  'mmts-ramachandrapuram','mmts-through-umdanagar','mmts-through-medchal',
  'mmts-through-deccan','mmts-through-deccan-north',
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
  if(!index.size)return path;
  const {points,lengths,length}=path;
  const result=[],stations=[],normals=[],offsets=[],surveyed=[];
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[x,z]=points[i],size=lengths[i]-lengths[i-1];
    const count=Math.max(1,Math.ceil(size/trackSample));
    for(let n=0;n<count;n++){
      const t=n/count;
      result.push([a+(x-a)*t,b+(z-b)*t]);
      stations.push(lengths[i-1]+size*t);
    }
  }
  result.push([...points.at(-1)]);
  stations.push(length);
  for(let i=0;i<result.length;i++){
    const [x,z]=result[i],a=result[Math.max(0,i-1)],b=result[Math.min(result.length-1,i+1)];
    const norm=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
    const dx=(b[0]-a[0])/norm,dz=(b[1]-a[1])/norm;
    normals.push([dz,-dx]);
    const paired=surveyedPairOffset(x,z,dx,dz,direction);
    surveyed.push(paired!==undefined);
    offsets.push(paired??trackOffset(index,x,z,dx,dz,direction));
  }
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
      if(!surveyed[i])offsets[i]=(offsets[i]??0)*t*t*(3-2*t);
    }
  }
  // Picked rails can change at a turnout or where survey coverage ends. Limit
  // the approach in both directions, including on tightly spaced source points.
  for(const direction of [1,-1]){
    for(let i=direction===1?1:offsets.length-2;i>0&&i<offsets.length-1;i+=direction){
      const prior=i-direction;
      const limit=Math.abs(stations[i]-stations[prior])*maximumSlew;
      offsets[i]=clamp(offsets[i],offsets[prior]-limit,offsets[prior]+limit);
    }
  }
  const usePlatformTrack=secunderabadMmts.has(routeId);
  for(let i=0;i<result.length;i++){
    const offset=offsets[i];
    result[i][0]+=normals[i][0]*offset;
    result[i][1]+=normals[i][1]*offset;
    if(usePlatformTrack)followSecunderabadPlatform(result[i]);
  }
  return {...path,points:result,lengths:Float32Array.from(stations)};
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

function sectionsTouch(a,b,c,d,limit){
  const ux=b[0]-a[0],uz=b[1]-a[1],vx=d[0]-c[0],vz=d[1]-c[1],divider=ux*vz-uz*vx;
  if(Math.abs(divider)>1e-8){
    const x=c[0]-a[0],z=c[1]-a[1],u=(x*vz-z*vx)/divider,v=(x*uz-z*ux)/divider;
    if(u>=0&&u<=1&&v>=0&&v<=1)return true;
  }
  return pointToSegmentSquared(a,c,d)<limit||pointToSegmentSquared(b,c,d)<limit||
    pointToSegmentSquared(c,a,b)<limit||pointToSegmentSquared(d,a,b)<limit;
}

function conflicts(a,b){
  const gap=(a.width+b.width)/2+.025;
  if(a.maxX+gap<b.minX||b.maxX+gap<a.minX||a.maxZ+gap<b.minZ||b.maxZ+gap<a.minZ)return false;
  for(let i=1;i<a.points.length;i++)for(let j=1;j<b.points.length;j++){
    if(sectionsTouch(a.points[i-1],a.points[i],b.points[j-1],b.points[j],gap*gap))return true;
  }
  return false;
}

function reserve(move,from,to){
  const {path,halfLength,width}=move;
  const start=path.lengths[0];
  const low=clamp(Math.min(from,to)-halfLength,start,path.length),high=clamp(Math.max(from,to)+halfLength,start,path.length);
  const first=segmentAt(path.lengths,low),last=segmentAt(path.lengths,high);
  const points=[pointAt(path,first,low),...path.points.slice(first,last),pointAt(path,last,high)];
  let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
  for(const [x,z] of points){minX=Math.min(x,minX);maxX=Math.max(x,maxX);minZ=Math.min(z,minZ);maxZ=Math.max(z,maxZ);}
  return {points,minX,maxX,minZ,maxZ,width,distance:to,path};
}

const signalHoldMs=45_000, checkIntervalMs=1_000, rejoinDelayMs=2_500;
const progressEpsilon=.002, overdueDistance=4;
const openSignalGraceMs=18_000;

/** Resolve positions on shared rail for Express and MMTS together. The timetable remains the target. */
export class RailTraffic {
  positions=new Map();
  platforms=new PlatformDispatch();
  throatLocks=new Map();
  holds=new Map();
  yielding=new Map();
  awaiting=new Map();
  recoveryCheckAt=0;
  time=undefined;

  update(moves,now){
    const elapsed=this.time===undefined?Infinity:now-this.time;

    if(elapsed<0||elapsed>8000){
      this.positions.clear();
      this.platforms.bookings.clear();
      this.throatLocks.clear();
      this.holds.clear();
      this.yielding.clear();
      this.awaiting.clear();
      this.recoveryCheckAt=now;
    }
    this.time=now;
    const active=new Set(moves.map(move=>move.key));
    for(const states of [this.positions,this.holds,this.yielding,this.awaiting])
      for(const key of states.keys())if(!active.has(key))states.delete(key);
    this.platforms.prune(active,this.positions);
    for(const [id,lock] of this.throatLocks){
      const distance=this.positions.get(lock.key)?.distance;
      if(!active.has(lock.key)||distance===undefined||(distance-lock.stop)*lock.direction<=0||(distance-lock.clear)*lock.direction>0)this.throatLocks.delete(id);
    }
    const ordered=[...moves.filter(move=>this.positions.has(move.key)),...moves.filter(move=>!this.positions.has(move.key))];
    for(const request of ordered){
      const {key}=request;
      const previous=this.positions.get(key),waiting=this.awaiting.get(key);
      if(waiting&&now<waiting.retryAt)continue;
      // A checked rejoin berth is occupied during the brief hidden interval.
      if(previous&&waiting)this.awaiting.delete(key);
      const yielding=this.yielding.get(key);
      if(previous&&yielding&&this.advanceYield(request,previous,yielding,elapsed,now))continue;
      const move=this.platforms.arrange(request,previous,this.positions,
        (path,at)=>this.blocked(key,reserve({...request,path},at,at)));
      if(!move){
        this.deferEntry(key,now,waiting);
        continue;
      }
      const {direction}=move;
      const desired=previous?previous.distance+direction*Math.min(
        Math.max(0,(move.desired-previous.distance)*direction),elapsed*.0042):move.desired;
      const allowed=this.throatTarget(move,previous,desired);
      if(previous){
        const advanced=allowed!==undefined&&(allowed-previous.distance)*direction>1e-6
          ?this.advance(move,previous,allowed):undefined;
        if(advanced){
          this.positions.set(key,advanced);
          if(Math.abs(advanced.distance-previous.distance)>=progressEpsilon){
            this.holds.delete(key);
            continue;
          }
        }
        if((request.desired-previous.distance)*direction>overdueDistance){
          if(!this.holds.has(key))this.holds.set(key,now);
        }else this.holds.delete(key);
        continue;
      }
      const recovery=waiting?.afterPosition;
      if(allowed!==undefined&&this.place(move,allowed,recovery)){
        this.awaiting.delete(key);
      }else this.deferEntry(key,now,waiting);
    }
    if(now>=this.recoveryCheckAt){
      this.recoveryCheckAt=now+checkIntervalMs;
      this.clearStalls(moves,now);
    }
    return this.positions;
  }

  advance(move,previous,desired){
    const from=previous.distance,distance=Math.abs(desired-from);
    if(!this.blocked(move.key,reserve(move,from,desired)))return reserve(move,desired,desired);
    if(distance<.12)return;
    // Stop at the signal clearance even when a replay step spans several metres.
    let low=0,high=1;
    for(let i=0;i<7;i++){
      const t=(low+high)/2;
      if(this.blocked(move.key,reserve(move,from,from+(desired-from)*t)))high=t;
      else low=t;
    }
    if(distance*low>=progressEpsilon){
      const target=from+(desired-from)*low;
      return reserve(move,target,target);
    }
  }

  place(move,allowed,afterPosition){
    const candidate=this.entryPosition(move,allowed,afterPosition);
    if(!candidate)return false;
    this.positions.set(move.key,candidate);
    return true;
  }

  entryPosition(move,allowed,afterPosition){
    const {path,direction,halfLength,key}=move;
    const recovering=afterPosition!==undefined;
    const search=halfLength*2+(recovering?32:1),step=recovering?2:.8;
    const destination=move.destination??(direction===1?path.length:path.lengths[0]);
    const distanceToCover=recovering?(allowed-afterPosition)*direction:search;
    const check=distance=>{
      if(distance<path.lengths[0]||distance>path.length)return;
      const lead=recovering?distance+direction*Math.max(0,
        Math.min(halfLength+5,(destination-distance)*direction)):distance;
      const occupancy=reserve(move,distance,lead);
      if(!this.blocked(key,occupancy))return lead===distance?occupancy:reserve(move,distance,distance);
    };
    for(let setback=0;setback<=Math.min(search,distanceToCover);setback+=step){
      const candidate=check(allowed-setback*direction);
      if(candidate)return candidate;
    }
    // A late train can also rejoin just beyond the obstruction when the
    // scheduled point is occupied, instead of waiting for that point to open.
    if(recovering)for(let advance=0;advance<distanceToCover-search&&advance<=search;advance+=step){
      const candidate=check(afterPosition+advance*direction);
      if(candidate)return candidate;
    }
  }

  releaseRoute(key){
    this.platforms.bookings.delete(key);
    for(const [id,lock] of this.throatLocks)if(lock.key===key)this.throatLocks.delete(id);
  }

  deferEntry(key,now,waiting){
    // Keep a failed entry from reserving a platform or turnout it never reached.
    this.releaseRoute(key);
    this.awaiting.set(key,{afterPosition:waiting?.afterPosition,retryAt:now+checkIntervalMs});
  }

  advanceYield(move,previous,yielding,elapsed,now){
    const blocker=this.positions.get(yielding.blocker);
    if(!blocker||Math.abs(blocker.distance-yielding.blockerDistance)>16){
      this.yielding.delete(move.key);
      return false;
    }
    const {target,started}=yielding,distance=previous.distance;
    const limit=Math.min(Math.abs(target-distance),elapsed*.0012);
    if(limit>=progressEpsilon&&Math.abs(target-distance)>progressEpsilon){
      const backedTo=distance+Math.sign(target-distance)*limit;
      const shifted=this.advance({...move,path:previous.path},previous,backedTo);
      if(shifted)this.positions.set(move.key,shifted);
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
      let candidates=[...chain.values()];
      if(cycle)candidates=candidates.slice([...chain.keys()].indexOf(key));
      else {
        candidates.reverse();
        // Give a moving train time to clear the signal normally.
        if(key!==undefined&&now-this.holds.get(start.key)<signalHoldMs+openSignalGraceMs)continue;
      }
      const yielded=cycle&&candidates.find(({move,position,blocker})=>
        this.yieldAtSignal({...move,path:position.path},position,requests.get(blocker),now));
      if(yielded){
        this.holds.delete(yielded.move.key);
        continue;
      }
      const ready=candidates.some(({move,position})=>this.stageRejoin(move,position,now));
      if(ready||!cycle)continue;
      const {move,position}=candidates.at(-1);
      this.positions.delete(move.key);
      this.releaseRoute(move.key);
      this.holds.delete(move.key);
      this.awaiting.set(move.key,{afterPosition:position.distance,retryAt:now+rejoinDelayMs});
    }
  }

  stageRejoin(move,position,now){
    const {key}=move;
    const former=this.platforms.bookings.get(key);
    this.platforms.bookings.delete(key);
    const routed=this.platforms.arrange(move,undefined,this.positions,
      (path,at)=>this.blocked(key,reserve({...move,path},at,at)));
    const next=routed&&this.entryPosition(routed,routed.desired,position.distance);
    if(!next){
      this.platforms.bookings.delete(key);
      if(former)this.platforms.bookings.set(key,former);
      return false;
    }
    const booking=this.platforms.bookings.get(key);
    this.releaseRoute(key);
    if(booking)this.platforms.bookings.set(key,booking);
    this.holds.delete(key);
    this.positions.set(key,next);
    this.awaiting.set(key,{afterPosition:position.distance,retryAt:now+rejoinDelayMs});
    return true;
  }

  yieldAtSignal(move,position,request,now){
    const other=request&&this.positions.get(request.key);
    if(!other)return false;
    const blocker=request.key;
    const ahead=clamp(other.distance+request.direction*70,other.path.lengths[0],other.path.length);
    const passage=reserve({...request,path:other.path},other.distance,ahead);
    const {direction,path,halfLength,key}=move;
    const distance=position.distance,limit=direction===1?path.lengths[0]:path.length;
    // Look for a reachable siding or divergence on the same path, with space
    // for the other formation to pull past the original conflict point.
    for(let setback=halfLength+8;setback<=64;setback+=5){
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
      if(this.throatLocks.has(key+':'+i))continue;
      const entry=direction===1?low:high;
      if(Math.abs(entry-direction*(halfLength+.32)-position.distance)>.5)continue;
      return this.turnoutBlocker(key,booking, reserve({path,width,halfLength:0},low,high));
    }
  }

  turnoutBlocker(key,booking,geometry){
    for(const held of this.throatLocks.values()){
      if(held.key===key||held.travel===booking.travel||held.station!==booking.station)continue;
      if(conflicts(geometry,held.geometry))return held.key;
    }
  }

  throatTarget(move,previous,desired){
    const {key,path,direction,halfLength,width}=move;
    const booking=this.platforms.bookings.get(key);
    if(!booking)return desired;
    for(const [i,[low,high]] of booking.sections.entries()){
      const entry=direction===1?low:high,exit=direction===1?high:low;
      const stop=entry-direction*(halfLength+.32),clear=exit+direction*halfLength;
      const reference=previous?.distance??desired;
      if((reference-clear)*direction>0||(desired-stop)*direction<=0)continue;
      const id=key+':'+i;
      if(this.throatLocks.has(id))continue;
      const geometry=reserve({path,width,halfLength:0},low,high);
      if(this.turnoutBlocker(key,booking,geometry)!==undefined){
        if(!previous&&move.origin===desired)return;
        return stop;
      }
      this.throatLocks.set(id,{key,stop,clear,direction,travel:booking.travel,geometry,station:booking.station});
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


