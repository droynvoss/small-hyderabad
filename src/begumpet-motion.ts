import { establishedFinal, finalProfile, onFinal } from './flight-profile.ts';
import { airfield as field, holdingPoints, terminalBays } from './begumpet-layout.ts';
import { taxiAt } from './taxi-timing.ts';
import { scheduleTrace, taxiTrace, followTaxiLine, type TaxiPosition } from './taxi-centreline.ts';
import { WORLD_SPEED_PER_KNOT, type FlightTrack } from './flight-motion.ts';
import type { AirportPosition } from './airport-activity';
import type { MapPoint } from './transit-data';

// Use the displaced thresholds, not the ends of the paved overrun.
const [west,east]=field.thresholds;
const length=Math.hypot(east[0]-west[0],east[1]-west[1]);
const ux=(east[0]-west[0])/length,uz=(east[1]-west[1])/length;
const along=(p:number[])=>(p[0]-west[0])*ux+(p[1]-west[1])*uz;
const lateral=(p:number[])=>(p[1]-west[1])*ux-(p[0]-west[0])*uz;
const axis=(d:number):MapPoint=>[west[0]+d*ux,west[1]+d*uz];

// Follow only surveyed turnoffs towards the southern parallel taxiway.
// Build the shared curves once, ordered in the direction of travel.
const lane=(i:number)=>field.taxiways[i][1];
const same=(a:MapPoint,b:MapPoint)=>a[0]===b[0]&&a[1]===b[1];
function join(path:MapPoint[],branch:MapPoint[]){
  const at=path.findIndex(p=>same(p,branch[0]));
  return at<0?path:path.slice(0,at).concat(branch);
}

function terminalRoutes(lead:MapPoint[]){
  const parallel=lane(0);
  const entry=join(join(lead,lane(26)),lane(31).slice().reverse());
  const at=parallel.findIndex(p=>same(entry.at(-1)!,p));
  if(at<0)return [];
  return terminalBays.map(([turn,stand])=>{
    const to=parallel.indexOf(turn);
    const link=to<at?parallel.slice(to,at).reverse():parallel.slice(at+1,to+1);
    return {stand,trace:taxiTrace([...entry,...link,stand])};
  });
}
function exits(sign:number) {
  const routes=[];
  const lanes=field.taxiways;
  for(const [,points] of lanes){
    const path=lateral(points[0])<lateral(points.at(-1)!)?points:points.slice().reverse();
    const d=along(path[0]);
    if(Math.abs(lateral(path[0]))>.4||path.length<3||lateral(path.at(-1)!)<2||(along(path[1])-d)*sign<=0||d<0||d>length)continue;
    // The western bend joins the middle of a diagonal exit.
    const last=path.at(-1)!;
    let lead=path;
    if(lateral(last)<15){
      for(const [,other] of lanes){
        const i=other.findIndex(p=>p[0]===last[0]&&p[1]===last[1]);
        if(i>0&&lateral(other[0])>15){lead=path.concat(other.slice(0,i).reverse());break;}
      }
    }
    if(lateral(lead.at(-1)!)<15)continue;
    for(const route of terminalRoutes([axis(d-sign*1.5),axis(d),...lead.slice(1)]))routes.push({d:d-sign*1.5,...route});
  }
  return routes.sort((a,b)=>sign*(a.d-b.d));
}
const eastbound=exits(1),westbound=exits(-1);
const taxiPace=13*WORLD_SPEED_PER_KNOT;

// A short gap in ADS-B coverage on final is common. Extend only a
// descending short final or a confirmed landing roll, never a circuit,
// a runway crossing, an outbound roll or a generic flight near the airport.
type Available=(stand:MapPoint)=>boolean;
export function begumpetArrival(track:FlightTrack,available:Available=()=>true,rolling=false) {
  const {position,course,report,phase,speed,height}=track;
  const airborne=phase==='Final approach';
  if((!airborne&&phase!=='Landing roll'&&!rolling)||course===undefined||height>900||speed<13||speed>195)return;
  const destination=report.route?.destination.code.toUpperCase();
  if(destination&&destination!=='BPM'&&destination!=='VOHY')return;
  const dot=Math.sin(course)*ux-Math.cos(course)*uz;
  if(Math.abs(dot)<.97)return;
  const sign=dot>0?1:-1;
  const start=along(position),offset=lateral(position);
  const initial=speed*WORLD_SPEED_PER_KNOT;
  const target=sign>0?0:length;
  const forward=airborne?Math.max(3,(target-start)*sign+(speed<90?14:28)):0;
  if(Math.abs(offset)>Math.min(15,2.5+forward*.075)||forward>1450||forward/initial>195)return;
  if(airborne&&(height>310||forward>475||forward/initial>88)&&
    !establishedFinal(height,forward,speed,track.vertical,Math.abs(dot),Math.abs(offset),track.consistent))return;
  if(airborne&&(report.altitudeMeters===null||height>forward*.95+22||(start-target)*sign>45))return;
  const touchdown=start+sign*forward;
  const profile=finalProfile(position,axis(touchdown),sign*ux,sign*uz,initial);
  const pace=airborne?profile.landing:initial;
  // Leave room to brake before the turn (about 3.75 m/s² maximum).
  const route=(sign>0?eastbound:westbound).find(exit=>(exit.d-touchdown)*sign>Math.max(3,pace*pace/.75)&&available(exit.stand));
  if(!route)return;
  const approach=airborne?profile.duration:0;
  const distance=(route.d-touchdown)*sign;
  // Carry speed to a distant exit, leaving sufficient distance for braking.
  const coast=Math.min(17,Math.max(0,distance-pace*pace/.75)/pace*.72);
  const plan=taxiPlan(route.trace,0,route.stand,taxiPace);
  const roll=coast+2*(distance-coast*pace)/(pace+plan.paceTaxi);
  return {track,sign,start,offset,pace,profile,touchdown,approach,coast,roll,...plan};
}

// Brake to a stop over the final few metres. The same clock is used for
// estimates beginning on final and reports received partway along a taxiway.
function taxiPlan(trace:TaxiPosition['trace'],along:number,stand:MapPoint|undefined,pace:number,direction=1,end=trace.distance){
  const distance=Math.abs(end-along);
  const taxi:TaxiPosition={trace,along,direction};
  const stops=scheduleTrace(taxi,distance,pace);
  return {taxi,stand,stops,paceTaxi:stops[0].speed,stop:stops.at(-1)!.time};
}

// Northern general aviation apron, reached from C, D or G. Stay on the
// same side of the runway. The last bend is on the unoccupied apron loop.
const north=lane(1),bend=lane(39);
const bay=bend[7];
const fromC=north.slice(north.findIndex(p=>same(p,lane(2).at(-1)!)));
const northRoutes=[
  join([...lane(2).slice(0,-1),...fromC],bend.slice(3,8)),
  join([...lane(28).slice(1).reverse(),...north.slice().reverse()],bend.slice(7).reverse()),
  join([...lane(20).slice(0,-1),...lane(7).slice(0,2),...lane(29),...north.slice(1,north.indexOf(fromC[0])-1),...fromC.slice(1)],bend.slice(3,8)),
].map(path=>({stand:bay,trace:taxiTrace(path)}));
// Match the actual painted bar, including where it bisects a long segment.
function holdDistance(trace:TaxiPosition['trace']){
  for(const leg of trace.legs){
    for(const [,x,z] of holdingPoints){
      const u=x-leg.origin[0],v=z-leg.origin[1];
      const d=Math.max(0,Math.min(leg.length,u*leg.dx+v*leg.dz));
      if(Math.hypot(u-d*leg.dx,v-d*leg.dz)<.25)return leg.start+d;
    }
  }
}
// E lies beyond the displaced threshold. Only use it for a taxi report.
const viaE=terminalRoutes(join(lane(19).slice().reverse(),lane(30).slice(0,11).reverse()));
const taxiRoutes=[...eastbound,...westbound,...viaE,...northRoutes].map(route=>({
  ...route,hold:holdDistance(route.trace),
}));

export function begumpetTaxi(track:FlightTrack,available:Available=()=>true){
  if(!track.taxi||track.phase!=='Taxiing'||track.course===undefined||track.speed>28||
     Math.abs(lateral(track.position))<2.3||Math.abs(lateral(track.position))>60||
     Math.abs(along(track.position)-length/2)>180)return;
  const dx=Math.sin(track.course),dz=-Math.cos(track.course);
  const destination=track.report.route?.destination.code.toUpperCase();
  let best=Infinity,result:Parameters<typeof taxiPlan>|undefined;
  for(const {stand,trace,hold} of taxiRoutes){
    for(const leg of trace.legs){
      const alignment=leg.dx*dx+leg.dz*dz;
      if(Math.abs(alignment)<.84)continue;
      const x=track.position[0]-leg.origin[0],z=track.position[1]-leg.origin[1];
      const d=Math.max(0,Math.min(leg.length,x*leg.dx+z*leg.dz));
      const gap=Math.hypot(x-d*leg.dx,z-d*leg.dz);
      if(gap>1.1)continue;
      const at=leg.start+d,arriving=alignment>0;
      if(arriving&&(!available(stand)||destination&&destination!=='BPM'&&destination!=='VOHY'))continue;
      // Outbound aircraft wait short of the strip until a new report
      // confirms runway entry. Do not extrapolate a takeoff clearance.
      const end=arriving?trace.distance:hold;
      if(end===undefined||(!arriving&&at<=end))continue;
      const distance=Math.abs(end-at);
      const cost=gap+1-Math.abs(alignment)+distance*.0001;
      if(distance<.3||cost>=best)continue;
      best=cost;
      result=[trace,at,arriving?stand:undefined,
        Math.min(track.speed,16)*WORLD_SPEED_PER_KNOT,arriving?1:-1,end];
    }
  }
  if(result)return {track,approach:0,roll:0,...taxiPlan(...result)};
}

export type BegumpetArrival=NonNullable<ReturnType<typeof begumpetArrival>|ReturnType<typeof begumpetTaxi>>;

export function begumpetPose(a:BegumpetArrival,at:number):AirportPosition {
  const {track,approach,roll,stop,stops,paceTaxi}=a;
  const t=Math.max(0,(at-track.report.observedAt)/1000);
  const end=approach+roll+stop;
  const elapsed=Math.min(t,end);
  let dx,dz,x,z,agl=0,pitch=0,speed;
  let phase:AirportPosition['phase'];
  if('profile' in a&&elapsed<approach){
    const p=onFinal(track.position,track.height,a.profile,elapsed);
    ({x,z,dx,dz,agl,pace:speed}=p);
    pitch=.045*Math.max(0,1-(approach-elapsed)/3);
    phase='Final approach';
  }else if('profile' in a&&elapsed<approach+roll){
    const {coast,pace,touchdown,sign,offset}=a;
    dx=sign*ux;dz=sign*uz;
    const seconds=elapsed-approach;
    const braking=Math.max(0,seconds-coast);
    speed=pace-(pace-paceTaxi)*braking/(roll-coast);
    const d=touchdown+sign*(pace*seconds-(pace-speed)*braking*.5);
    const across=approach?0:offset*Math.max(0,1-seconds/3)**2;
    x=west[0]+ux*d-uz*across;z=west[1]+uz*d+ux*across;
    pitch=approach ? .045*Math.max(0,1-seconds/2):0;
    phase='Landing roll';
  }else{
    const seconds=elapsed-approach-roll;
    const progress=taxiAt(stops,seconds);
    speed=t>=end?0:progress.speed;
    ({x,z,dx,dz}=followTaxiLine(a.taxi,progress.distance));
    phase=t>=end&&a.stand?'Parked':'Taxiing';
  }
  return {x,z,dx,dz,agl,pitch,phase,ground:phase!=='Final approach',estimated:true,interpolated:false,
    time:track.report.observedAt+elapsed*1000,held:t>=end,moving:t<end,speedKnots:speed/WORLD_SPEED_PER_KNOT};
}
