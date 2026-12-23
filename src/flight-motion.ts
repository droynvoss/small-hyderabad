import { taxiTrace, followTaxiLine, type TaxiPosition } from './taxi-centreline.ts';
import { isHelicopter } from './aircraft-kind.ts';
import { pointInPolygon, project } from './geo.mjs';
import type { FlightRoute } from './flight-route';
import type { MapPoint } from './transit-data';

export type FlightFix = [lon:number, lat:number, altitude:number|null, ground:boolean, time:number];
export type FlightSource='adsb.lol'|'adsb.fi'|'flyitalyadsb'|'airlabs';
export type Flight = {
  id:string; lat:number; lon:number; ground:boolean; callsign:string|null;
  aircraftType:string|null; category?:string; altitudeMeters:number|null; heading:number|null;
  speedKnots:number|null; verticalRateFpm?:number|null; observedAt:number;
  route?:FlightRoute; history?:FlightFix[]; source?:FlightSource;
};
export type FlightPhase = 'Cruise'|'Climbing'|'Descending'|'Final approach'|'Landing roll'|'Taking off'|'Runway movement'|'Taxiing'|'Parked'|'On the ground';
export type FlightAirfield = {runways:{p:MapPoint[];width:number}[];taxiways:MapPoint[][];aprons:MapPoint[][]};
export const WORLD_SPEED_PER_KNOT=.0514444;
const M_PER_FOOT=.3048;
const AIRPORT_REACH=1150;
const TAU=Math.PI*2;
const MAX_GAP=75;
export const FLIGHT_LAST_KNOWN_MS=210_000;
export const FLIGHT_FRESH_MS=42_000;

type SurfaceSegment={origin:MapPoint;dx:number;dz:number;length:number};
type Runway=SurfaceSegment&{halfWidth:number};
type TaxiLeg=SurfaceSegment & {trace:ReturnType<typeof taxiTrace>;start:number};
type TrackArea={runways:Runway[];taxiways:TaxiLeg[];aprons:MapPoint[][]};

export function flightTrackArea(field:FlightAirfield):TrackArea {
  function segment(a:MapPoint,b:MapPoint):SurfaceSegment|undefined {
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(length>.01)return {origin:a,dx:(b[0]-a[0])/length,dz:(b[1]-a[1])/length,length};
  }
  const runways=field.runways.flatMap(({p,width})=>{
    const axis=p.length>1?segment(p[0],p.at(-1)!):undefined;
    return axis?[{...axis,halfWidth:width*.5}]:[];
  });
  const taxiways=field.taxiways.flatMap(path=>{
    const trace=taxiTrace(path);
    return trace.legs.map(leg=>({...leg,trace}));
  });
  return {runways,taxiways,aprons:field.aprons};
}

function relative(point:MapPoint,s:SurfaceSegment) {
  const x=point[0]-s.origin[0],z=point[1]-s.origin[1];
  return {along:x*s.dx+z*s.dz,across:Math.abs(x*s.dz-z*s.dx)};
}

// Only classify runway-aligned low approaches and ground reports in the airfield.
// A flight passing over the city is not evidence of a local departure.
export function nearAirfield(track:FlightTrack,field:TrackArea){
  if(track.report.ground)return field.aprons.some(p=>pointInPolygon(...track.position,p))||
    [...field.runways,...field.taxiways].some(s=>{
      const {along,across}=relative(track.position,s);
      return along>=-3&&along<=s.length+3&&across<5;
    });
  if(track.height>850||!['Final approach','Climbing','Taking off'].includes(track.phase))return false;
  return field.runways.some(s=>{
    const {along,across}=relative(track.position,s);
    const beyond=Math.max(0,-along,along-s.length);
    if(track.course===undefined||beyond>=1200||across>=6+beyond*.075)return false;
    const dot=Math.sin(track.course)*s.dx-Math.cos(track.course)*s.dz;
    if(Math.abs(dot)<.89)return false;
    return !beyond||((along<0)===(dot>0))===(track.phase==='Final approach');
  });
}

const clamp=(value:number,min:number,max:number)=>Math.min(max,Math.max(min,value));

function onRunway(position:MapPoint,axis:Runway) {
  const {along,across}=relative(position,axis);
  return across<=axis.halfWidth+1.5&&along>=-3&&along<=axis.length+3;
}

export function observeFlight(report:Flight,prior:Flight|undefined,fields:TrackArea[],terrainMeters:number) {
  const position=project(report.lon,report.lat) as MapPoint;
  const previous=prior&&project(prior.lon,prior.lat) as MapPoint|undefined;
  const interval=prior?(report.observedAt-prior.observedAt)/1000:0;
  const dx=previous?position[0]-previous[0]:0,dz=previous?position[1]-previous[1]:0;
  const measured=interval>=1&&interval<=MAX_GAP?Math.hypot(dx,dz)/interval/WORLD_SPEED_PER_KNOT:0;
  const courseFromFixes=measured>=(report.ground?2.5:30)&&measured<=(report.ground?215:790);
  const helicopter=isHelicopter(report);
  const hasSpeed=report.speedKnots!==null&&(report.ground||helicopter||report.speedKnots>=20);
  const speed=hasSpeed?report.speedKnots!:(courseFromFixes?measured:0);
  const heading=report.heading===null
    ?courseFromFixes?Math.atan2(dx,-dz):undefined
    :(report.heading/360)*TAU;
  const direction=heading===undefined?undefined:[Math.sin(heading),-Math.cos(heading)];
  const height=report.ground?0:Math.max(0,(report.altitudeMeters??terrainMeters)-terrainMeters);
  const vertical=report.verticalRateFpm??(prior?.altitudeMeters!=null&&report.altitudeMeters!=null&&
    interval>=3&&interval<=MAX_GAP?(report.altitudeMeters-prior.altitudeMeters)*60/(interval*M_PER_FOOT):0);
  const runways=fields.flatMap(field=>field.runways);
  const runway=helicopter?undefined:runways.find(axis=>onRunway(position,axis));
  // Training aircraft can be well below 65 kt over the threshold. When
  // reception starts after rotation, require an observed low, aligned climb.
  const takeoff=!helicopter&&!report.ground&&height>2&&height<550&&speed>=38&&vertical>=0&&runways.some(axis=>{
    if(prior?.ground&&previous&&interval>0&&interval<=MAX_GAP&&onRunway(previous,axis))return true;
    if(!direction||height>230||vertical<120)return false;
    const {along,across}=relative(position,axis);
    const headingAlong=direction[0]*axis.dx+direction[1]*axis.dz;
    const advance=headingAlong>0?along:axis.length-along;
    return Math.abs(headingAlong)>.985&&across<axis.halfWidth+height*.06&&advance>axis.length*.15&&advance<axis.length+165;
  });
  const onApproach=!helicopter&&!report.ground&&direction&&height<740&&vertical<-90&&speed>=38&&runways.some(axis=>{
    const {along,across}=relative(position,axis);
    const headingAlong=direction[0]*axis.dx+direction[1]*axis.dz;
    return across<Math.max(16,height*.085)&&(
      (headingAlong>.89&&along>-AIRPORT_REACH&&along<axis.length*.30)||
      (headingAlong<-.89&&along<axis.length+AIRPORT_REACH&&along>axis.length*.70));
  });
  const rolled=report.ground&&runway&&speed>18&&prior&&!prior.ground&&interval>0&&interval<=MAX_GAP&&
    (prior.verticalRateFpm??0)<0&&(prior.altitudeMeters??terrainMeters)-terrainMeters<740;
  const inAirfield=Boolean(runway)||fields.some(field=>field.aprons.some(apron=>pointInPolygon(...position,apron)));
  let taxiAxis:TaxiLeg|undefined,nearest=1.1;
  if(!helicopter&&report.ground&&direction&&!runway&&speed>=2.5&&speed<=42){
    for(const field of fields)for(const segment of field.taxiways){
      const {along,across}=relative(position,segment);
      const distance=Math.hypot(across,along-clamp(along,0,segment.length));
      if(distance>nearest||Math.abs(direction[0]*segment.dx+direction[1]*segment.dz)<.67)continue;
      nearest=distance;taxiAxis=segment;
    }
  }
  const climbThreshold=helicopter?90:400;
  const phase:FlightPhase=report.ground
    ?rolled?'Landing roll':runway&&speed>18?'Runway movement'
      :speed>=2.5&&(taxiAxis||inAirfield)?'Taxiing':inAirfield&&report.speedKnots!==null&&speed<2.5?'Parked':'On the ground'
    :takeoff?'Taking off':onApproach?'Final approach':
      vertical<-climbThreshold?'Descending':vertical>climbThreshold?'Climbing':'Cruise';
  const groundCourse=report.ground?runway??taxiAxis:undefined;
  const course=groundCourse&&direction?Math.atan2(groundCourse.dx,-groundCourse.dz)+
    (direction[0]*groundCourse.dx+direction[1]*groundCourse.dz<0?Math.PI:0):heading;
  // Keep the raw ADS-B fix in position. Display movement on the painted
  // centreline and stop extrapolating at a branch instead of guessing an exit.
  const taxi:TaxiPosition|undefined=taxiAxis&&direction?{
    trace:taxiAxis.trace,along:taxiAxis.start+clamp(relative(position,taxiAxis).along,0,taxiAxis.length),
    direction:direction[0]*taxiAxis.dx+direction[1]*taxiAxis.dz<0?-1:1,
  }:undefined;
  const distanceToEnd=taxi?Math.max(0,(taxi.direction===1?taxi.trace.distance-taxi.along:taxi.along)-.08):
    groundCourse&&course!==undefined?Math.max(0,
    (Math.sin(course)*groundCourse.dx-Math.cos(course)*groundCourse.dz>0
      ?groundCourse.length-relative(position,groundCourse).along:relative(position,groundCourse).along)-.08):0;
  const horizon=heading===undefined||speed<2.5?0:report.ground
    ?groundCourse?Math.min(6,distanceToEnd/(speed*WORLD_SPEED_PER_KNOT)):0
    :onApproach?13:height<750?20:height<1600?34:55;
  // A trainer in a circuit can change heading substantially between reports.
  // Only bank on a measured turn, well clear of the runway. Use the shortest
  // signed angle at north and cap the inferred bank at 25 degrees.
  let turnRate=0;
  if(phase==='Cruise'&&height>90&&speed>=38&&speed<=190&&
    (helicopter||/^(C150|C152|C172|C182|E35L|DA40|DA42|P06T|TWEN)$/.test(report.aircraftType??''))&&
    prior&&!prior.ground&&prior.heading!=null&&report.heading!=null&&interval>=2&&interval<=25){
    const angle=((report.heading-prior.heading+540)%360-180)*TAU/360;
    const limit=9.81*Math.tan(25*TAU/360)/(speed*WORLD_SPEED_PER_KNOT*10);
    if(Math.abs(angle)>.035&&Math.abs(angle)<1.75)turnRate=clamp(angle/interval,-limit,limit);
  }
  // Render measured turns on larger aircraft without extending the
  // extrapolation arc used for training circuits to jet traffic.
  let bank=0;
  if(!report.ground&&!helicopter&&height>120&&speed>65&&prior&&!prior.ground&&
    prior.heading!=null&&report.heading!=null&&interval>=2&&interval<=25&&phase!=='Final approach'){
    const delta=((report.heading-prior.heading+540)%360-180)*TAU/360;
    if(Math.abs(delta)>.035&&Math.abs(delta)<1.4)
      bank=clamp(Math.atan(speed*WORLD_SPEED_PER_KNOT*10*delta/(interval*9.81)),-.42,.42);
  }
  return {report,position,course,phase,horizon,height,speed,vertical,turnRate,bank,taxi};
}

export type FlightTrack=ReturnType<typeof observeFlight>;

export function flightPose(track:FlightTrack,at:number) {
  const {report,position,course,horizon,height,phase}=track;
  const seconds=Math.max(0,(at-report.observedAt)/1000);
  const elapsed=clamp(seconds,0,horizon);
  const speed=track.speed*WORLD_SPEED_PER_KNOT;
  const yaw=course??0;
  let dx=Math.sin(yaw),dz=-Math.cos(yaw);
  let x=position[0]+dx*elapsed*speed,z=position[1]+dz*elapsed*speed;
  if(track.taxi)({x,z,dx,dz}=followTaxiLine(track.taxi,elapsed*speed));
  if(track.turnRate){
    // Limit extrapolation to a short arc. Never manufacture another orbit.
    const duration=Math.min(elapsed,8,.60/Math.abs(track.turnRate));
    const angle=yaw+duration*track.turnRate,radius=speed/track.turnRate;
    dx=Math.sin(angle);dz=-Math.cos(angle);
    x=position[0]+radius*(Math.cos(yaw)+dz)+dx*(elapsed-duration)*speed;
    z=position[1]+radius*(Math.sin(yaw)-dx)+dz*(elapsed-duration)*speed;
  }
  const vertical=track.vertical*M_PER_FOOT/60;
  const agl=report.ground?0:Math.max(Math.min(height,3),height+vertical*elapsed);
  const pitch=report.ground||speed===0?0:clamp(Math.atan2(vertical,speed*10),-.14,.16);
  return {x,z,agl,dx,dz,pitch,phase,
    ground:report.ground,moving:horizon>0&&elapsed<horizon,estimated:elapsed>.35,interpolated:false,
    held:seconds>Math.max(8,horizon)&&(!report.ground||horizon>0),time:report.observedAt+elapsed*1000};
}

export function flightPoseBetween(previous:FlightTrack,current:FlightTrack,at:number) {
  const start=previous.report.observedAt,end=current.report.observedAt;
  const interval=(end-start)/1000;
  const {x,z}=previous.taxi?followTaxiLine(previous.taxi):{x:previous.position[0],z:previous.position[1]};
  const {x:toX,z:toZ}=current.taxi?followTaxiLine(current.taxi):{x:current.position[0],z:current.position[1]};
  const vx=toX-x,vz=toZ-z,distance=Math.hypot(vx,vz);
  const groundOnly=previous.report.ground&&current.report.ground;
  if(interval<=0||interval>MAX_GAP||at<start||at>=end||distance/interval>(groundOnly?13:43))return;
  const t=(at-start)/(end-start);
  if(t===0)return flightPose(previous,start);
  const changingSurface=previous.report.ground!==current.report.ground;
  const rise=previous.report.ground?t*t:1-(1-t)**2;
  const heightMix=changingSurface?rise:t;
  const agl=previous.height+(current.height-previous.height)*heightMix;
  const yaw=current.course??previous.course??0;
  const dx=distance>.04?vx/distance:Math.sin(yaw);
  const dz=distance>.04?vz/distance:-Math.cos(yaw);
  const pitch=groundOnly?0:clamp(Math.atan2(current.height-previous.height,Math.max(4,distance*10)),-.14,.16);
  const phase=changingSurface&&current.report.ground?previous.phase:current.phase;
  const delta=previous.taxi&&current.taxi&&previous.taxi.trace===current.taxi.trace
    ?(current.taxi.along-previous.taxi.along)*previous.taxi.direction:-1;
  const pose=previous.taxi&&delta>=0&&delta<=distance*1.9+.2
    ?followTaxiLine(previous.taxi,delta*t):{x:x+vx*t,z:z+vz*t,dx,dz};
  return {...pose,agl,pitch,phase,ground:groundOnly,
    moving:distance>.04||Math.abs(current.height-previous.height)>.10,
    estimated:true,interpolated:true,held:false,time:at};
}

// Accept only an inbound descent on the extended centreline. Keep this
// independent of terminal geometry, which might still be downloading.
export function runwayFinal(track:FlightTrack,area:TrackArea) {
  const {course,speed,height,position,report,phase}=track;
  const destination=report.route?.destination.code.toUpperCase();
  if(phase!=='Final approach'||course===undefined||report.altitudeMeters==null||
     height>340||speed<38||speed>210||(destination&&destination!=='HYD'&&destination!=='VOHS'))return;
  let best;
  for(const axis of area.runways){
    const dot=Math.sin(course)*axis.dx-Math.cos(course)*axis.dz;
    if(Math.abs(dot)<.97)continue;
    const {along,across}=relative(position,axis);
    const sign=dot<0?-1:1,start=sign>0?along:axis.length-along;
    const forward=Math.max(5,axis.length*.11-start),pace=speed*WORLD_SPEED_PER_KNOT;
    if(start>axis.length*.23||forward>500||forward/pace>90||height>forward*.96+32||
       across>Math.min(14,axis.halfWidth+forward*.065)||best&&best.across<=across)continue;
    const dx=axis.dx*sign,dz=axis.dz*sign;
    const x=axis.origin[0]+axis.dx*along+dx*forward,z=axis.origin[1]+axis.dz*along+dz*forward;
    const distance=Math.min(axis.length-start-forward-9,Math.max(42,pace*pace/.47));
    best={x,z,dx,dz,across,pace,approach:forward/pace,roll:2*distance/pace,track};
  }
  return best;
}

// With no safe taxi path or while loading the terminal, finish the
// approach and brake on the actual runway. Never extrapolate across town.
export function runwayPose(plan:NonNullable<ReturnType<typeof runwayFinal>>,at:number){
  const {x,z,dx,dz,pace,approach,roll,track}=plan;
  const t=Math.max(0,(at-track.report.observedAt)/1000);
  const u=Math.min(1,t/approach),v=clamp((t-approach)/roll,0,1);
  const offset=pace*roll*v*(1-v*.5);
  const phase:FlightPhase=u<1?'Final approach':'Landing roll';
  const pitch=.05*clamp((t-approach+4)/4,0,1)*clamp(1-(t-approach)/3,0,1);
  return {x:x+(track.position[0]-x)*(1-u)+dx*offset,z:z+(track.position[1]-z)*(1-u)+dz*offset,
    dx,dz,phase,pitch,agl:track.height*(1-u)**1.3,speedKnots:track.speed*(1-v),ground:u===1,
    moving:v<1,held:v===1,estimated:true,interpolated:false,time:Math.min(at,track.report.observedAt+(approach+roll)*1000)};
}

export function flightOpacity(track:FlightTrack,at:number,retainLastKnown=false) {
  const age=Math.max(0,(at-track.report.observedAt)/1000);
  const stationaryGround=track.report.ground&&track.speed<2.5;
  const until=stationaryGround?78:60;
  const t=clamp((until-age)/7,0,1);
  const recent=t*t*(3-2*t);
  const reserve=retainLastKnown ? .40*clamp((FLIGHT_LAST_KNOWN_MS/1000-age)/22,0,1) : 0;
  return Math.max(recent,reserve);
}

