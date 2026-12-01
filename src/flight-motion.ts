import { pointInPolygon, project } from './geo.mjs';
import type { FlightRoute } from './flight-route';
import type { MapPoint } from './transit-data';

export type FlightFix = [lon:number, lat:number, altitude:number|null, ground:boolean, time:number];
export type FlightSource='adsb.lol'|'adsb.fi'|'flyitalyadsb'|'airlabs';
export type Flight = {
  id:string; lat:number; lon:number; ground:boolean; callsign:string|null;
  aircraftType:string|null; altitudeMeters:number|null; heading:number|null;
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
type TrackArea={runways:Runway[];taxiways:SurfaceSegment[];aprons:MapPoint[][]};

export function flightTrackArea(field:FlightAirfield):TrackArea {
  function segment(a:MapPoint,b:MapPoint):SurfaceSegment|undefined {
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(length>.01)return {origin:a,dx:(b[0]-a[0])/length,dz:(b[1]-a[1])/length,length};
  }
  const runways=field.runways.flatMap(({p,width})=>{
    const axis=p.length>1?segment(p[0],p.at(-1)!):undefined;
    return axis?[{...axis,halfWidth:width*.5}]:[];
  });
  const taxiways=field.taxiways.flatMap(path=>path.slice(1).flatMap((point,i)=>segment(path[i],point)??[]));
  return {runways,taxiways,aprons:field.aprons};
}

function relative(point:MapPoint,s:SurfaceSegment) {
  const x=point[0]-s.origin[0],z=point[1]-s.origin[1];
  return {along:x*s.dx+z*s.dz,across:Math.abs(x*s.dz-z*s.dx)};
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
  const hasSpeed=report.speedKnots!==null&&(report.ground||report.speedKnots>=20);
  const speed=hasSpeed?report.speedKnots!:(courseFromFixes?measured:0);
  const heading=report.heading===null
    ?courseFromFixes?Math.atan2(dx,-dz):undefined
    :(report.heading/360)*TAU;
  const direction=heading===undefined?undefined:[Math.sin(heading),-Math.cos(heading)];
  const height=report.ground?0:Math.max(0,(report.altitudeMeters??terrainMeters)-terrainMeters);
  const vertical=report.verticalRateFpm??0;
  const runways=fields.flatMap(field=>field.runways);
  const runway=runways.find(axis=>onRunway(position,axis));
  const takeoff=!report.ground&&prior?.ground&&previous&&interval>0&&interval<=MAX_GAP&&height>2&&height<550&&
    speed>=55&&vertical>=0&&runways.some(axis=>onRunway(previous,axis));
  const onApproach=!report.ground&&direction&&height<740&&vertical<-180&&speed>65&&runways.some(axis=>{
    const {along,across}=relative(position,axis);
    const headingAlong=direction[0]*axis.dx+direction[1]*axis.dz;
    return across<Math.max(16,height*.085)&&(
      (headingAlong>.89&&along>-AIRPORT_REACH&&along<axis.length*.30)||
      (headingAlong<-.89&&along<axis.length+AIRPORT_REACH&&along>axis.length*.70));
  });
  const rolled=report.ground&&runway&&speed>18&&prior&&!prior.ground&&interval>0&&interval<=MAX_GAP&&
    (prior.verticalRateFpm??0)<0&&(prior.altitudeMeters??terrainMeters)-terrainMeters<740;
  const inAirfield=Boolean(runway)||fields.some(field=>field.aprons.some(apron=>pointInPolygon(...position,apron)));
  let taxiAxis:SurfaceSegment|undefined,nearest=2.0;
  if(report.ground&&direction&&!runway&&speed>=2.5&&speed<=42){
    for(const field of fields)for(const segment of field.taxiways){
      const {along,across}=relative(position,segment);
      const distance=Math.hypot(across,along-clamp(along,0,segment.length));
      if(distance>nearest||Math.abs(direction[0]*segment.dx+direction[1]*segment.dz)<.67)continue;
      nearest=distance;taxiAxis=segment;
    }
  }
  const phase:FlightPhase=report.ground
    ?rolled?'Landing roll':runway&&speed>18?'Runway movement'
      :speed>=2.5&&(taxiAxis||inAirfield)?'Taxiing':inAirfield&&report.speedKnots!==null&&speed<2.5?'Parked':'On the ground'
    :takeoff?'Taking off':onApproach?'Final approach':vertical<-400?'Descending':vertical>400?'Climbing':'Cruise';
  const groundCourse=report.ground?runway??taxiAxis:undefined;
  const course=groundCourse&&direction?Math.atan2(groundCourse.dx,-groundCourse.dz)+
    (direction[0]*groundCourse.dx+direction[1]*groundCourse.dz<0?Math.PI:0):heading;
  const distanceToEnd=groundCourse&&course!==undefined?Math.max(0,
    (Math.sin(course)*groundCourse.dx-Math.cos(course)*groundCourse.dz>0
      ?groundCourse.length-relative(position,groundCourse).along:relative(position,groundCourse).along)-.08):0;
  const horizon=heading===undefined||speed<2.5?0:report.ground
    ?groundCourse?Math.min(6,distanceToEnd/(speed*WORLD_SPEED_PER_KNOT)):0
    :onApproach?13:height<750?20:height<1600?34:55;
  return {report,position,course,phase,horizon,height,speed};
}

export type FlightTrack=ReturnType<typeof observeFlight>;

export function flightPose(track:FlightTrack,at:number) {
  const {report,position,course,horizon,height,phase}=track;
  const seconds=Math.max(0,(at-report.observedAt)/1000);
  const elapsed=clamp(seconds,0,horizon);
  const speed=track.speed*WORLD_SPEED_PER_KNOT;
  const distance=elapsed*speed;
  const yaw=course??0;
  const dx=Math.sin(yaw),dz=-Math.cos(yaw);
  const vertical=(report.verticalRateFpm??0)*M_PER_FOOT/60;
  const agl=report.ground?0:Math.max(Math.min(height,3),height+vertical*elapsed);
  const pitch=report.ground?0:clamp(Math.atan2(vertical,speed*10),-.14,.16);
  return {x:position[0]+dx*distance,z:position[1]+dz*distance,agl,dx,dz,pitch,phase,
    ground:report.ground,moving:horizon>0&&elapsed<horizon,estimated:elapsed>.35,interpolated:false,
    held:seconds>Math.max(8,horizon)&&(!report.ground||horizon>0),time:report.observedAt+elapsed*1000};
}

export function flightPoseBetween(previous:FlightTrack,current:FlightTrack,at:number) {
  const start=previous.report.observedAt,end=current.report.observedAt;
  const interval=(end-start)/1000;
  const [x,z]=previous.position,[toX,toZ]=current.position;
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
  return {x:x+vx*t,z:z+vz*t,agl,dx,dz,pitch,phase,ground:groundOnly,
    moving:distance>.04||Math.abs(current.height-previous.height)>.10,
    estimated:true,interpolated:true,held:false,time:at};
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

