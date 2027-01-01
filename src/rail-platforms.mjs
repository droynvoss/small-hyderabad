import { easeRail } from './rail-geometry.mjs';
import survey from './rail-platform-survey.json' with {type:'json'};

// Platform tracks and both approaches are traced through connected OSM rail
// ways. Banks are simulation preferences, independent of advertised platforms.
// Each survey entry stores [order, OSM way ID, direction, usableLength, leads, tails].
const stations=Object.entries(survey).map(([id,{frame:[origin,heading,offset],gates,center,platforms}])=>({
  id,origin,gates,center,platforms,offset,c:Math.cos(heading),s:Math.sin(heading),
}));
const byPath=new WeakMap();
// Eastern relief track from the region rail geometry, in map coordinates.
// Match the two directional approaches without changing the through pair.
const north=[[686.34,-484],[688.82,-492.85],[690.75,-508.52],[696.97,-531.83]];
const south=[[686.34,-484],[682.58,-470.61],[672.29,-444.79],[667.78,-435.88]];
const leads=[
  [[13.75,north],[13.07,[...north.slice(0,-1),[696.29,-531.83]]]],
  [[-15.44,south],[-16.56,[...south.slice(0,-1),[666.66,-435.88]]]],
];
stations.push({
  id:'malkajgiri',recoveryOnly:true,origin:[683.22,-484],gates:[-47.83,48.12],center:0,offset:0,c:1,s:0,
  platforms:[[0,'malkajgiri-loop',0,56,leads,[north,south]]],
});
const join=8;
const clearance=.28;

function local({origin:[x,z],c,s,offset},p){
  const dx=p[0]-x,dz=p[1]-z;
  return [dx*c-dz*s,dx*s+dz*c-offset];
}

export function inPlatformApproach(x,z){
  return stations.some(({recoveryOnly,origin:[a,b],c,s,offset,gates,center})=>{
    if(recoveryOnly)return false;
    const dx=x-a,dz=z-b;
    if(Math.abs(dx)>125||Math.abs(dz)>125)return false;
    const along=dx*s+dz*c-offset;
    return along>=gates[0]-join&&along<=(gates[1]??center+26)+join&&Math.abs(dx*c-dz*s)<12;
  });
}

function position(path,distance){
  const {points,lengths}=path;
  let lo=1,hi=lengths.length-1;
  while(lo<hi){
    const mid=(lo+hi)>>>1;
    if(lengths[mid]<distance)lo=mid+1;
    else hi=mid;
  }
  const t=Math.max(0,Math.min(1,(distance-lengths[lo-1])/(lengths[lo]-lengths[lo-1])));
  const a=points[lo-1],b=points[lo];
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
}

function windowsFor(path){
  const cached=byPath.get(path);
  if(cached)return cached;
  const result=[];
  const ends=[path.points[0],path.points.at(-1)];
  for(const station of stations){
    const {gates,center}=station,planes=[gates[0],center,gates[1]];
    const hits=planes.map(()=>undefined);
    const atEnd=ends.map(p=>local(station,p));
    let a=atEnd[0];
    for(let i=1;i<path.points.length;i++){
      const b=local(station,path.points[i]),dv=b[1]-a[1];
      if(dv&&Math.min(a[1],b[1])<= (gates[1]??center)&&Math.max(a[1],b[1])>=gates[0]){
        for(let j=0;j<planes.length;j++){
          const v=planes[j];
          if(v===null||hits[j])continue;
          const t=(v-a[1])/dv;
          if(t<0||t>1)continue;
          const u=a[0]+(b[0]-a[0])*t;
          if(Math.abs(u)>35)continue;
          hits[j]={across:u,d:path.lengths[i-1]+(path.lengths[i]-path.lengths[i-1])*t,order:Math.sign(dv)};
        }
      }
      a=b;
    }
    const [left,middle,right]=hits;
    if(!left&&!right)continue;
    const order=middle?.order??left?.order??right.order;
    const terminal=atEnd.some(([u,v])=>Math.abs(u)<15&&Math.abs(v-center)<26);
    if(!middle&&!(terminal&&(left||right)))continue;
    // Passing a gate on a neighbouring line beside the station is insufficient.
    if(middle&&Math.abs(middle.across)>12)continue;
    const lo=order===1?left?.d:right?.d,hi=order===1?right?.d:left?.d;
    if(lo!==undefined&&hi!==undefined&&!(lo<hi&&hi-lo<235))continue;
    const start=lo??0,end=hi??path.length;
    const at=middle?.d??(lo===undefined?0:path.length);
    if(at<start||at>end||end-start>245)continue;
    result.push({station,left,right,at,order,start,end,variants:new Map(),options:new Map()});
  }
  byPath.set(path,result);
  return result;
}

function matchLead(leads,hit){
  if(!hit)return;
  let best,delta=.72;
  for(const [across,points] of leads){
    const gap=Math.abs(across-hit.across);
    if(gap>=delta)continue;
    best=points;delta=gap;
  }
  return best&&{points:best,delta};
}

function chainLength(points){
  let total=0;
  for(let i=1;i<points.length;i++)total+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);
  return total;
}

function fitBerth(sides,tailSide,shift){
  const entry=sides[1-tailSide],tail=sides[tailSide];
  let remaining=shift;
  for(let i=1;i<entry.length;i++){
    const a=entry[i-1],b=entry[i];
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(remaining>=length){remaining-=length;continue;}
    const t=remaining/length;
    const stop=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    const approach=[stop,...entry.slice(i)];
    const overrun=t>0?entry.slice(0,i):entry.slice(0,i-1);
    const departure=[stop,...overrun.reverse(),...tail.slice(1)];
    return tailSide===0?[departure,approach]:[approach,departure];
  }
}

function variant(path,window,option,mode,at){
  const key=option.track+':'+mode+':'+at+':'+option.shift;
  if(window.variants.has(key))return window.variants.get(key);
  // Lay the replacement rail in increasing timetable-distance order, preserving
  // the original distances outside the junction and the scheduled point of call.
  const sides=window.order===1?option.sides:[...option.sides].reverse();
  const ends=window.order===1?[window.left,window.right]:[window.right,window.left];
  const low=mode==='start'?at-chainLength(sides[0]):Math.max(0,ends[0].d-join);
  const high=mode==='end'?at+chainLength(sides[1]):Math.min(path.length,ends[1].d+join);
  const points=[],distances=[];
  const push=(p,d)=>{
    if(distances.length&&d-distances.at(-1)<.0003)return;
    // Some surveyed platform lines have only endpoints tens of metres
    // apart. Give the easing kernel samples either side of their turnouts,
    // without resampling the shared approach outside this booking.
    const start=distances.at(-1);
    if(start>=low&&d<=high&&d-start>1){
      const a=points.at(-1),steps=Math.ceil(d-start);
      for(let i=1;i<steps;i++){
        const t=i/steps;
        const sample=[a[0]+(p[0]-a[0])*t,a[1]+(p[1]-a[1])*t];
        // Match the running line tangent at each booking boundary. The
        // cubic correction vanishes with zero slope at the surveyed lead.
        const entry=start===low&&mode!=='start',exit=d===high&&mode!=='end';
        if(entry||exit){
          const sign=entry?1:-1,u=entry?t:1-t,anchor=entry?a:p;
          const outside=position(path,entry?low-1:high+1);
          const dx=anchor[0]-outside[0],dz=anchor[1]-outside[1],span=Math.hypot(dx,dz);
          if(span>.01){
            const weight=u*(1-u)**2;
            sample[0]+=weight*(dx*(d-start)/span-sign*(p[0]-a[0]));
            sample[1]+=weight*(dz*(d-start)/span-sign*(p[1]-a[1]));
          }
        }
        points.push(sample);
        distances.push(start+(d-start)*t);
      }
    }
    points.push(p);distances.push(d);
  };
  const append=(line,left,right)=>{
    const length=chainLength(line);
    if(!length){push(line[0],left);return;}
    let traveled=0;
    for(let i=0;i<line.length;i++){
      if(i)traveled+=Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);
      push(line[i],left+(right-left)*traveled/length);
    }
  };
  if(mode!=='start'){
    let i=0;
    while(i<path.lengths.length&&path.lengths[i]<low){
      push(path.points[i],path.lengths[i]);i++;
    }
    push(position(path,low),low);
  }
  const lower=[...sides[0]].reverse();
  append(lower,mode==='start'?low:ends[0].d,at);
  append(sides[1],at,mode==='end'?high:ends[1].d);
  if(mode!=='end'){
    push(position(path,high),high);
    for(let i=path.lengths.length-1;i>=0;i--)if(path.lengths[i]<=high){
      for(let j=i+1;j<path.lengths.length;j++)push(path.points[j],path.lengths[j]);
      break;
    }
  }
  if(points.length<2)return path;
  const route={...path,points,lengths:Float32Array.from(distances),length:distances.at(-1)};
  easeRail(points,route.lengths,low,high);
  window.variants.set(key,route);
  return route;
}

function scheduledWindow(move,window){
  const {start,end,at}=window;
  const {origin,destination,direction}=move;
  const inStation=d=>d!==undefined&&d>=start-.05&&d<=end+.05&&Math.abs(d-at)<24;
  const originHere=inStation(origin),destinationHere=inStation(destination);
  if(originHere&&!destinationHere)return {mode:direction===1?'start':'end',at:origin};
  if(destinationHere&&!originHere)return {mode:direction===1?'end':'start',at:destination};
  if(!window.left||!window.right){
    if(origin===undefined||destination===undefined)return;
    const missingLower=window.order===1?!window.left:!window.right;
    return {mode:missingLower?'start':'end',at:missingLower?0:move.path.length};
  }
  return {mode:'through',at};
}

function optionsFor(move,window,{mode}){
  const key=mode+':'+move.halfLength+':'+move.direction;
  if(window.options.has(key))return window.options.get(key);
  const {station,left,right,order}=window;
  const hits=[left,right],withTail=mode==='through'?-1:((mode==='start')===(order===1)?0:1);
  const terminal=station.id==='hyderabad-deccan-nampally';
  const eastern=station.id==='charlapalli'&&order*move.direction===1;
  const relief=eastern&&withTail===1;
  const alternate=eastern||station.id==='falaknuma'||station.id==='lingampalli';
  const options=[];
  const best=[Infinity,Infinity];
  for(const [number,track,bank,usable,leads,tails] of station.platforms){
    if(usable+1<move.halfLength*2)continue;
    const matches=hits.map((hit,i)=>i===withTail?undefined:matchLead(leads[i],hit));
    if(matches.some((item,i)=>!item&&i!==withTail))continue;
    let sides=matches.map((item,i)=>item?.points??tails[i]),shift=0;
    if(withTail>=0){
      shift=Math.max(0,move.halfLength+clearance-chainLength(tails[withTail]));
      // A terminal train can stop a little short of the survey's reference
      // point to fit the full formation on the platform.
      // At Nampally, draw forward towards the buffers. Leaving the spare
      // length at the throat keeps the switches clear for the next arrival.
      const spare=chainLength(tails[withTail])-move.halfLength-clearance;
      if(terminal&&spare>0){
        shift=-spare;
        sides=fitBerth(sides,1-withTail,spare);
      }else if(shift>0)sides=fitBerth(sides,withTail,shift);
      if(!sides)continue;
    }
    for(let i=0;i<2;i++)if(matches[i])best[i]=Math.min(best[i],matches[i].delta);
    options.push({number,track,bank,matches,sides,shift,stub:!leads[0].length||!leads[1].length});
  }
  // A neutral relief rail may use the next parallel lead at the 80 m
  // transition. The dispatcher still checks the swept crossovers at both ends.
  const reachable=options.filter(option=>option.matches.every((match,i)=>
    !match||match.delta<=best[i]+.22||alternate&&option.bank===0));
  const travel=order*move.direction;
  const rank=bank=>bank===travel?0:bank===0?1:2;
  // Keep full through routes free when a terminal train fits on a stub.
  // At Lingampalli, platform 3's east lead gives platform 1 arrivals more room.
  const outbound=station.id==='lingampalli'&&withTail===0&&travel===1;
  const preferStubs=station.id!=='lingampalli'||outbound;
  // Charlapalli's west arrivals can terminate on the relief pair at 6.
  // Keep 4 available for the only continuous eastbound express lead.
  const priority=option=>{
    // Long formations overhang the short Nampally platforms into the
    // shared throat. Prefer the deep berths when the approach allows.
    if(terminal&&move.halfLength>13)return option.number>=4?0:1;
    if(station.id==='lingampalli'&&travel<0&&mode==='end'&&option.stub)return 0;
    if(relief)return option.number===6?0:1;
    if(eastern&&mode==='through'&&option.number===3)return 0;
    return 1;
  };
  reachable.sort((a,b)=>Number(preferStubs)*(Number(b.stub)-Number(a.stub))||
    priority(a)-priority(b)||rank(a.bank)-rank(b.bank)||
    Number(outbound)*(Number(b.number===3)-Number(a.number===3))||a.number-b.number);
  window.options.set(key,reachable);
  return reachable;
}

/** Assign a platform before the first coach reaches a turnout. Hold it until
 * the rear has cleared the platform, and keep the same geometry to the exit. */
export class PlatformDispatch {
  bookings=new Map();

  prune(active,positions){
    for(const [key,booking] of this.bookings){
      const {distance}=positions.get(key)??{};
      if(!active.has(key)||(distance-booking.leave)*booking.direction>0)this.bookings.delete(key);
    }
  }

  arrange(move,previous,positions,blocked,routeCost){
    const booked=this.bookings.get(move.key);
    if(booked)return {...move,path:booked.path};
    const reference=previous?.distance??move.desired;
    for(const window of windowsFor(move.path)){
      const {start,end}=window;
      const notice=window.station.id==='charlapalli'?118:window.station.id==='secunderabad-junction'||window.station.id==='kacheguda'?32:8;
      if(reference<start-join-move.halfLength-notice-4||reference>end+join+move.halfLength+notice+4)continue;
      if(window.station.recoveryOnly&&window.station.id!==move.recoveryStation)continue;
      const call=scheduledWindow(move,window);
      if(!call)continue;
      const ahead=move.direction===1?start-join:end+join;
      const behind=move.direction===1?end+join:start-join;
      const hold=ahead-move.direction*(move.halfLength+clearance);
      const leave=behind+move.direction*move.halfLength;
      if((move.desired-hold)*move.direction< -notice||(reference-leave)*move.direction>=0)continue;
      // A train already established on its original rail stays there. A new
      // train, including after a clock seek, is placed on an available route.
      if(previous&&(reference-hold)*move.direction>.12)continue;
      const options=optionsFor(move,window,call);
      if(!options.length)continue;
      const {id:station}=window.station,travel=window.order*move.direction;
      let selected,score=Infinity;
      for(const option of options){
        let following=false;
        const occupied=[...this.bookings].some(([key,booking])=>{
          if(booking.track!==option.track)return false;
          const position=positions.get(key)?.distance;
          if(position===undefined)return true;
          if((position-booking.clear)*booking.direction>=0)return false;
          if(!previous||booking.travel!==travel||station==='lingampalli')return true;
          const gap=(position-booking.at)*booking.direction-(reference-call.at)*move.direction;
          // Admit a same-direction follower with a free block ahead. The
          // swept train footprint still controls movement on the shared rail.
          if(gap<move.halfLength+(booking.halfLength??Infinity)+8)return true;
          following=true;
          return false;
        });
        if(occupied)continue;
        const path=variant(move.path,window,option,call.mode,call.at);
        if(blocked?.(path,call.at)||(!previous&&blocked?.(path,move.desired)))continue;
        // Keep the adjoining rail at a shared platform clear for a through service.
        const sharedPlatform=call.mode!=='through'&&[...this.bookings.values()].some(booking=>
          booking.station===station&&booking.platform===option.number&&booking.through);
        const cost=(routeCost?.(station,travel,path,call.at)??0)+(following||sharedPlatform?1:0);
        if(cost>=score)continue;
        selected={option,path};
        score=cost;
        if(score===0)break;
      }
      if(selected){
        const {option,path}=selected;
        const {direction}=move;
        const clear=call.at+direction*(Math.min(29,(end-start)*.40)+move.halfLength);
        const sections=[];
        // The eastern turnouts at Lingampalli begin nearer the platform
        // ends, inside the standard berth clearance.
        const lingampalli=window.station.id==='lingampalli';
        const before=lingampalli&&window.order<0?18:27,after=lingampalli&&window.order>0?18:27;
        // The long eastern ladder spans multiple switches. A train entering
        // its first block should not reserve the distant, independent blocks.
        const splitEast=station==='secunderabad-junction';
        const addSection=(low,high,east)=>{
          const count=splitEast&&east?Math.max(1,Math.ceil((high-low)/28)):1;
          for(let i=0;i<count;i++)sections.push([low+(high-low)*i/count,low+(high-low)*(i+1)/count]);
        };
        if(call.mode!=='start'&&call.at-start>35)addSection(Math.max(path.lengths[0],start-join),call.at-before,window.order<0);
        if(call.mode!=='end'&&end-call.at>35)addSection(call.at+after,Math.min(path.length,end+join),window.order>0);
        if(direction<0)sections.reverse();
        this.bookings.set(move.key,{path,direction,travel,station,bank:option.bank,track:option.track,
          platform:option.number,at:call.at,through:call.mode==='through',halfLength:move.halfLength,clear,leave,sections});
        return {...move,path};
      }
      if(!previous&&move.origin===call.at)return;
      return {...move,desired:directionalLimit(move.desired,hold,move.direction),waitingForPlatform:true};
    }
    return move;
  }
}

function directionalLimit(desired,limit,direction){
  return direction===1?Math.min(desired,limit):Math.max(desired,limit);
}

