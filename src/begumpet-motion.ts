import field from './begumpet-airfield.json' with {type:'json'};
import { roundedGroundPath } from './airport-taxi.ts';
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
function exits(sign:number) {
  const routes=[];
  const lanes=field.taxiways as [number,MapPoint[]][];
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
    const taxi=roundedGroundPath([axis(d-sign),...lead],.65);
    routes.push({d:d-sign,taxi,span:taxi.getLength()});
  }
  return routes.sort((a,b)=>sign*(a.d-b.d));
}
const eastbound=exits(1),westbound=exits(-1);
const taxiPace=13*WORLD_SPEED_PER_KNOT;

// A short gap in ADS-B coverage on final is common. Extend only a
// descending short final or a confirmed landing roll, never a circuit,
// a runway crossing, an outbound roll or a generic flight near the airport.
export function begumpetArrival(track:FlightTrack) {
  const {position,course,report,phase,speed,height}=track;
  const airborne=phase==='Final approach';
  if((!airborne&&phase!=='Landing roll')||course===undefined||height>310||speed<19||speed>195)return;
  const destination=report.route?.destination.code.toUpperCase();
  if(destination&&destination!=='BPM'&&destination!=='VOHY')return;
  const dot=Math.sin(course)*ux-Math.cos(course)*uz;
  if(Math.abs(dot)<.97)return;
  const sign=dot>0?1:-1;
  const start=along(position),offset=lateral(position);
  const pace=speed*WORLD_SPEED_PER_KNOT;
  const target=sign>0?0:length;
  const forward=airborne?Math.max(3,(target-start)*sign+(speed<90?14:28)):0;
  if(Math.abs(offset)>Math.min(15,2.5+forward*.075)||forward>475||forward/pace>88)return;
  if(airborne&&(report.altitudeMeters===null||height>forward*.95+22||(start-target)*sign>45))return;
  const touchdown=start+sign*forward;
  // Leave room to brake before the turn (about 3.75 m/s² maximum).
  const route=(sign>0?eastbound:westbound).find(exit=>(exit.d-touchdown)*sign>Math.max(3,pace*pace/.75));
  if(!route)return;
  const approach=forward/pace;
  const distance=(route.d-touchdown)*sign;
  // Carry speed to a distant exit, leaving sufficient distance for braking.
  const coast=Math.min(17,Math.max(0,distance-pace*pace/.75)/pace*.72);
  const roll=coast+2*(distance-coast*pace)/(pace+taxiPace);
  return {track,sign,start,offset,pace,touchdown,approach,coast,roll,route};
}

export type BegumpetArrival=NonNullable<ReturnType<typeof begumpetArrival>>;

export function begumpetPose(a:BegumpetArrival,at:number):AirportPosition {
  const {track,sign,start,offset,pace,touchdown,approach,coast,roll,route}=a;
  const t=Math.max(0,(at-track.report.observedAt)/1000);
  // Long finals can still be airborne when the usual report timeout
  // expires. Always clear the strip before retiring a lost track.
  const end=Math.min(Math.max(55,approach+roll+5),approach+roll+route.span/taxiPace);
  const elapsed=Math.min(t,end);
  let dx=sign*ux,dz=sign*uz,x,z,agl=0,pitch=0,speed=pace;
  let phase:AirportPosition['phase'];
  if(elapsed<approach){
    const u=elapsed/approach,across=offset*(1-u)**2;
    const d=start+elapsed*pace*sign;
    x=west[0]+ux*d-uz*across;z=west[1]+uz*d+ux*across;
    agl=track.height*(1-u)**1.22;
    pitch=.045*Math.max(0,1-(approach-elapsed)/3);
    phase='Final approach';
  }else if(elapsed<approach+roll){
    const seconds=elapsed-approach;
    const braking=Math.max(0,seconds-coast);
    speed=pace-(pace-taxiPace)*braking/(roll-coast);
    const d=touchdown+sign*(pace*seconds-(pace-speed)*braking*.5);
    const across=approach?0:offset*Math.max(0,1-seconds/3)**2;
    x=west[0]+ux*d-uz*across;z=west[1]+uz*d+ux*across;
    pitch=approach ? .045*Math.max(0,1-seconds/2):0;
    phase='Landing roll';
  }else{
    const u=Math.min(1,(elapsed-approach-roll)*taxiPace/route.span);
    const p=route.taxi.getPoint(u),v=route.taxi.getTangent(u);
    x=p.x;z=p.y;dx=v.x;dz=v.y;speed=taxiPace;phase='Taxiing';
  }
  return {x,z,dx,dz,agl,pitch,phase,ground:phase!=='Final approach',estimated:true,interpolated:false,
    time:track.report.observedAt+elapsed*1000,held:t>=end,moving:t<end,speedKnots:speed/WORLD_SPEED_PER_KNOT};
}
