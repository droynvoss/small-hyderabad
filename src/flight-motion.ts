import { corridorKey, type Corridors, establishedFinal, finalProfile, onFinal } from './flight-profile.ts';
import type { TaxiSign } from './rgia-airfield.ts';
import { taxiAt, type TaxiKnot } from './taxi-timing.ts';
import { joinTaxiFixes, scheduleTrace, taxiTrace, followTaxiLine, type TaxiPosition } from './taxi-centreline.ts';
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
export type FlightAirfield = {signs?:readonly TaxiSign[];islands?:MapPoint[][];taxiWidths?:number[];corridors?:Corridors;runways:{p:MapPoint[];width:number}[];taxiways:MapPoint[][];aprons:MapPoint[][]};
export const WORLD_SPEED_PER_KNOT=.0514444;
const M_PER_FOOT=.3048;
const AIRPORT_REACH=1852; // 10 NM
const TAU=Math.PI*2;
const MAX_GAP=75;
export const FLIGHT_LAST_KNOWN_MS=210_000;
export const FLIGHT_FRESH_MS=42_000;

// Keep roughly one provider interval of fixes in reserve. With no history,
// start moving at the first fix and build the buffer without stopping or
// rewinding. Freshness, status and expiry always use the real report time.
export const PLAYBACK_DELAY_MS=14_000;
export function flightPlaybackTime(now:number,started:number,firstFix:number){
  const initialDelay=clamp(started-firstFix,0,PLAYBACK_DELAY_MS);
  return now-Math.min(PLAYBACK_DELAY_MS,initialDelay+Math.max(0,now-started)*.25);
}

type SurfaceSegment={origin:MapPoint;dx:number;dz:number;length:number};
type Runway=SurfaceSegment&{halfWidth:number};
type TaxiLeg=SurfaceSegment & {halfWidth:number;holds:{at:number;direction:number}[];trace:ReturnType<typeof taxiTrace>;start:number};
type TrackArea={islands:MapPoint[][];corridors?:Corridors;runways:Runway[];taxiways:TaxiLeg[];aprons:MapPoint[][]};

export function flightTrackArea(field:FlightAirfield):TrackArea {
  function segment(a:MapPoint,b:MapPoint):SurfaceSegment|undefined {
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(length>.01)return {origin:a,dx:(b[0]-a[0])/length,dz:(b[1]-a[1])/length,length};
  }
  const runways=field.runways.flatMap(({p,width})=>{
    const axis=p.length>1?segment(p[0],p.at(-1)!):undefined;
    return axis?[{...axis,halfWidth:width*.5}]:[];
  });
  const taxiways=field.taxiways.flatMap((path,i)=>{
    const trace=taxiTrace(path);
    // Recover the painted bar from its offset sign. Only stop traffic
    // approaching the runway, never aircraft vacating it.
    const holds:{at:number;direction:number}[]=[];
    for(const [,x,z,yaw,offset,strip] of field.signs??[]){
      if(!strip)continue;
      const point:MapPoint=[x-offset*Math.cos(yaw),z+offset*Math.sin(yaw)];
      let nearest=.35,at=0,direction=0;
      for(const leg of trace.legs){
        const {along,across}=relative(point,leg),d=clamp(along,0,leg.length);
        const gap=Math.hypot(across,along-d);
        if(gap>=nearest)continue;
        nearest=gap;
        at=leg.start+d;
        direction=Math.sign(leg.dx*Math.sin(yaw)+leg.dz*Math.cos(yaw));
      }
      if(direction)holds.push({at,direction});
    }
    const halfWidth=(field.taxiWidths?.[i]??1.9)*.5;
    return trace.legs.map(leg=>({...leg,trace,holds,halfWidth}));
  });
  return {runways,taxiways,islands:field.islands??[],aprons:field.aprons,corridors:field.corridors};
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
  // A reused transponder or a changed flight identity is not a second
  // observation. Reject it before deriving course, bank or vertical speed.
  if(prior&&(prior.id!==report.id||prior.observedAt>=report.observedAt||
      (prior.callsign&&report.callsign&&prior.callsign!==report.callsign)))prior=undefined;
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
  const measuredRate=prior?.altitudeMeters!=null&&report.altitudeMeters!=null&&
    interval>=3&&interval<=MAX_GAP?(report.altitudeMeters-prior.altitudeMeters)*60/(interval*M_PER_FOOT):0;
  const cells=fields[0]?.corridors?.cells;
  const hint=(rate:number)=>cells&&!report.ground&&!helicopter&&report.heading!=null&&report.altitudeMeters!=null
    ?cells[corridorKey(position[0],position[1],report.heading,report.altitudeMeters,rate)]:undefined;
  // Some feeds quantize a descending report to zero. Only recover the
  // measured descent in a corroborated straight corridor, never on a climb.
  const vertical=report.verticalRateFpm===0&&measuredRate<-300&&measuredRate>-1500&&
    prior&&!prior.ground&&prior.verticalRateFpm!=null&&prior.verticalRateFpm<-250&&
    hint(measuredRate)?.[0]===0?measuredRate:report.verticalRateFpm??measuredRate;
  const runways=fields.flatMap(field=>field.runways);
  let runway=helicopter?undefined:runways.find(axis=>onRunway(position,axis));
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
  const onApproach=!helicopter&&!report.ground&&direction&&height<1100&&vertical<-90&&speed>=38&&runways.some(axis=>{
    const {along,across}=relative(position,axis);
    const headingAlong=direction[0]*axis.dx+direction[1]*axis.dz;
    return across<Math.max(16,height*.085)&&(
      (headingAlong>.89&&along>-AIRPORT_REACH&&along<axis.length*.30)||
      (headingAlong<-.89&&along<axis.length+AIRPORT_REACH&&along>axis.length*.70));
  });
  const rolled=report.ground&&runway&&speed>18&&prior&&!prior.ground&&interval>0&&interval<=MAX_GAP&&
    (prior.verticalRateFpm??0)<0&&(prior.altitudeMeters??terrainMeters)-terrainMeters<740;
  let surface=report.ground?fields.find(field=>runway?field.runways.includes(runway):
    field.aprons.some(apron=>pointInPolygon(...position,apron))):undefined;
  const inAirfield=Boolean(surface);
  let taxiAxis:TaxiLeg|undefined,nearest=1.1;
  // A turning jet can be inside the runway footprint while its nose is
  // still following the curved entry. Keep matching the lead-in until lined up.
  if(!helicopter&&report.ground&&direction&&speed>=2.5&&speed<=42&&
    (!runway||!rolled&&speed<=22&&relative(position,runway).across>.35)){
    for(const field of fields)for(const segment of field.taxiways){
      const {along,across}=relative(position,segment);
      const distance=Math.hypot(across,along-clamp(along,0,segment.length));
      if(distance>nearest||Math.abs(direction[0]*segment.dx+direction[1]*segment.dz)<.67)continue;
      nearest=distance;taxiAxis=segment;surface=field;
    }
  }
  if(taxiAxis&&runway&&nearest<relative(position,runway).across)runway=undefined;
  else if(runway)taxiAxis=undefined;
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
  let distanceToEnd=taxi?Math.max(0,(taxi.direction===1?taxi.trace.distance-taxi.along:taxi.along)-.08):
    groundCourse&&course!==undefined?Math.max(0,
    (Math.sin(course)*groundCourse.dx-Math.cos(course)*groundCourse.dz>0
      ?groundCourse.length-relative(position,groundCourse).along:relative(position,groundCourse).along)-.08):0;
  if(taxi&&taxiAxis)for(const hold of taxiAxis.holds){
    const remaining=(hold.at-taxi.along)*taxi.direction;
    if(hold.direction===taxi.direction&&remaining>=-.02)distanceToEnd=Math.min(distanceToEnd,Math.max(0,remaining));
  }
  const pace=speed*WORLD_SPEED_PER_KNOT;
  // Include braking distance past the prediction window so a bend just
  // beyond it is approached at a consistent speed when the next fix arrives.
  const lookahead=6*pace+pace*pace/.32+1;
  const taxiStops=taxi?scheduleTrace(taxi,Math.min(distanceToEnd,lookahead),pace,false,distanceToEnd<=lookahead):undefined;
  const horizon=heading===undefined||speed<2.5?0:report.ground
    ?groundCourse?Math.min(6,taxiStops?.at(-1)?.time??distanceToEnd/pace):0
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
  // Bank from the measured heading change, independently of prediction.
  let bank=0;
  if(!report.ground&&!helicopter&&height>120&&speed>65&&prior&&!prior.ground&&
    prior.heading!=null&&report.heading!=null&&interval>=2&&interval<=25&&phase!=='Final approach'){
    const delta=((report.heading-prior.heading+540)%360-180)*TAU/360;
    if(Math.abs(delta)>.035&&Math.abs(delta)<1.4)
      bank=clamp(Math.atan(speed*WORLD_SPEED_PER_KNOT*10*delta/(interval*9.81)),-.42,.42);
  }
  const change=prior?.heading==null||report.heading==null?undefined:
    ((report.heading-prior.heading+540)%360-180)*TAU/360;
  // Trust measured track over a route hint. A cached duplicate or an
  // old sighting with the same transponder is not independent evidence.
  const consistent=Boolean(prior&&!prior.ground&&!report.ground&&interval>=4&&interval<=MAX_GAP&&
    course!==undefined&&speed>0&&measured>speed*.72&&measured<speed*1.32&&
    (dx*Math.sin(course)-dz*Math.cos(course))>Math.hypot(dx,dz)*.993&&
    (change==null||Math.abs(change)<.105));
  const steady=consistent&&Math.abs(change??0)<.036&&
    (prior?.speedKnots==null||Math.abs(prior.speedKnots-speed)<12);
  const local=/^(HYD|BPM|VOHS|VOHY)$/.test(report.route?.destination?.code??'');
  let duration=horizon;
  if(horizon&&!report.ground){
    if(helicopter||turnRate||speed<80)duration=Math.min(duration,helicopter?15:20);
    else if(phase==='Taking off'&&vertical>120)duration=consistent?90:60;
    else if(phase==='Cruise'&&height>4600&&speed>=270&&Math.abs(vertical)<280&&!local&&steady)
      duration=height>=7600&&Math.abs(vertical)<120?240:120;
    else if(change!=null&&Math.abs(change)>.105)duration=Math.min(duration,28);
    else if(consistent&&height>700&&(phase==='Climbing'||phase==='Descending'))
      duration=phase==='Climbing'?90:Math.min(75,Math.max(20,(height-280)/(-vertical*M_PER_FOOT/60)));
    else if(consistent&&height>1600)duration=65;
  }
  // On the RGIA initial climb, hold the observed heading through the
  // straight leg. AAI LURGI 7/5 (09/27) supply conservative visual gates
  // only. Never force a particular SID or turn without observed evidence.
  const initialClimb=vertical>120&&direction&&report.altitudeMeters!=null&&
    report.altitudeMeters<(direction[0]>0?3600:3000)*M_PER_FOOT&&
    fields[0]?.runways.some(axis=>{
      if(axis.length<350)return false;
      const {along,across}=relative(position,axis);
      const dot=direction[0]*axis.dx+direction[1]*axis.dz;
      const advance=dot<0?axis.length-along:along;
      return Math.abs(dot)>.995&&advance>=0&&advance<axis.length+600&&across<12;
    });
  const turning=!initialClimb&&change!=null&&interval>=4&&interval<=45&&Math.abs(change)>.045&&
    measured>speed*.65&&measured<speed*1.35&&course!==undefined&&
    dx*Math.sin(course)-dz*Math.cos(course)>.65*Math.hypot(dx,dz)&&
    Math.abs(change)<1.4&&height>140&&phase!=='Final approach'&&!report.ground&&!helicopter&&speed>=100;
  if(turning){
    const limit=9.81*.42/(speed*.514444);
    turnRate=clamp(change/interval,-limit,limit);
    duration=Math.min(duration,38);
  }
  // A corridor is a weak prior. Never start a turn from historical data
  // alone or infer rotation from a fast ground roll.
  const template=hint(vertical);
  const turnSeconds=turning&&template&&template[0]*turnRate>0&&
    Math.abs(template[0]*TAU/360000-turnRate)<.006?16:8;
  const departing=(takeoff||phase==='Climbing'&&height<1200)&&vertical>200&&!helicopter&&speed>=105&&speed<245;
  const acceleration=departing&&prior?.speedKnots!=null&&!prior.ground&&consistent?
    clamp((speed-prior.speedKnots)/interval,0,1.8):0;
  let gain=departing&&template&&template[1]>0&&Math.abs(template[1]/1000-acceleration)<.7?
    .75*acceleration+.25*template[1]/1000:acceleration;
  let accelerationTime=gain>0?Math.min(18,(250-speed)/gain):0;

  // Extrapolation is a fallback for missing data. It must not defer the next
  // scheduled fix. Require independent velocity and displacement evidence.
  const pollHorizon=duration;
  // A confirmed accelerating roll can continue on the strip through a short
  // outage. Never rotate on speed alone or run past the pavement.
  if(phase==='Runway movement'&&runway&&prior?.ground&&prior.speedKnots!=null&&
    interval>=2&&interval<25&&speed>prior.speedKnots+4&&speed>=35&&
    measured>speed*.45&&measured<speed*1.2&&course!==undefined&&direction&&
    Math.abs(direction[0]*runway.dx+direction[1]*runway.dz)>.99&&
    dx*Math.sin(course)-dz*Math.cos(course)>.98*Math.hypot(dx,dz)){
    duration=Math.min(18,distanceToEnd/(speed*WORLD_SPEED_PER_KNOT));
  }
  let verticalTrend=vertical;
  let northScale=1;
  if(consistent&&!helicopter&&!turnRate&&speed>=130&&interval>=6&&change!=null&&
    Math.abs(change)<.035&&prior?.speedKnots!=null&&report.speedKnots!=null&&
    Math.abs(measured-speed)<speed*.15&&direction&&
    dx*direction[0]+dz*direction[1]>Math.hypot(dx,dz)*.9994){
    // A level segment can be the intercept before final. Hold its track only
    // short of the threshold, without inferring descent or a landing.
    if(phase==='Cruise'&&steady&&height>300&&height<2400){
      let bestOffset=Infinity;
      for(const axis of runways){
        const {along,across}=relative(position,axis);
        const dot=direction[0]*axis.dx+direction[1]*axis.dz;
        const ahead=dot>0?-along:along-axis.length;
        if(Math.abs(dot)>.999&&ahead>0&&across<6+ahead*.03&&across<bestOffset){
          bestOffset=across;
          const limit=vertical<0?(height-150)/(-vertical*M_PER_FOOT/60):185;
          duration=Math.max(pollHorizon,Math.min(185,limit,(ahead-45)/(speed*WORLD_SPEED_PER_KNOT)));
        }
      }
    }
    if(phase==='Cruise'&&steady&&height>=2400&&!local&&speed>=220)
      duration=Math.max(duration,height>4600?190:120);
    if((phase==='Climbing'&&height>950&&measuredRate>150&&vertical<5500)||
       (phase==='Descending'&&height>2400&&measuredRate<-150&&vertical>-4500)){
      const climb=vertical>0;
      if(Math.abs(measuredRate-vertical)<1600)verticalTrend=vertical*.65+measuredRate*.35;
      const room=climb?13500-(report.altitudeMeters??height):height-1200;
      duration=Math.max(duration,Math.min(190,room/(Math.abs(verticalTrend)*M_PER_FOOT/60)));
      // Ground speed typically changes through the climb/descent. Carry a
      // damped trend briefly, then hold speed rather than accelerating forever.
      const trend=(speed-prior.speedKnots)/interval;
      if(speed>=245&&speed<455&&Math.abs(trend)<1.5){
        gain=climb?clamp(trend*.55,0,.48):clamp(trend*.55,-.4,0);
        accelerationTime=gain?Math.min(90,Math.abs(((climb?465:215)-speed)/gain)):0;
      }
    }
    // A knot measures distance on Earth. The map's north-south axis uses
    // 111320 metres/degree (locally about 110670 on the ellipsoid).
    if(duration>=120&&speed>=250)northScale=111320/110670;
  }
  return {report,position,course,phase,horizon:duration,pollHorizon,height,speed,northScale,vertical,verticalTrend,turnRate,turnSeconds,
    gain,accelerationTime,bank,taxi,taxiStops,surface,onStrip:Boolean(runway),consistent,steady};
}

export type FlightTrack=ReturnType<typeof observeFlight>;

export function flightPose(track:FlightTrack,at:number) {
  const {report,position,course,horizon,height,phase}=track;
  const seconds=Math.max(0,(at-report.observedAt)/1000);
  const elapsed=clamp(seconds,0,horizon);
  const accelerating=Math.min(elapsed,track.accelerationTime);
  let speedKnots=track.speed+track.gain*accelerating;
  const speed=speedKnots*WORLD_SPEED_PER_KNOT;
  const travel=speed*elapsed-.5*track.gain*accelerating*accelerating*WORLD_SPEED_PER_KNOT;
  const yaw=course??0;
  let dx=Math.sin(yaw),dz=-Math.cos(yaw);
  let x=position[0]+dx*travel,z=position[1]+dz*travel*track.northScale;
  if(track.taxi&&track.taxiStops){
    const progress=taxiAt(track.taxiStops,elapsed);
    speedKnots=progress.speed/WORLD_SPEED_PER_KNOT;
    ({x,z,dx,dz}=followTaxiLine(track.taxi,progress.distance));
  }
  if(track.turnRate&&elapsed>0){
    // Limit extrapolation to a short arc. Never manufacture another orbit.
    const duration=Math.min(elapsed,track.turnSeconds,.60/Math.abs(track.turnRate));
    const gainTime=Math.min(duration,track.accelerationTime);
    const arc=(duration*track.speed+gainTime*(duration-gainTime*.5)*track.gain)*WORLD_SPEED_PER_KNOT;
    const angle=yaw+duration*track.turnRate,radius=arc/(duration*track.turnRate);
    dx=Math.sin(angle);dz=-Math.cos(angle);
    x=position[0]+radius*(Math.cos(yaw)+dz)+dx*(travel-arc);
    z=position[1]+radius*(Math.sin(yaw)-dx)+dz*(travel-arc);
  }
  const vertical=track.verticalTrend*M_PER_FOOT/60;
  const agl=report.ground?0:Math.max(Math.min(height,3),height+vertical*elapsed);
  const pitch=report.ground||speed===0?0:clamp(Math.atan2(vertical,speed*10),-.14,.16);
  return {x,z,agl,dx,dz,pitch,speedKnots,phase:phase==='Taking off'&&agl>230?'Climbing' as const:phase,
    ground:report.ground,moving:horizon>0&&elapsed<horizon,estimated:elapsed>.35,interpolated:false,
    held:seconds>Math.max(8,horizon)&&(!report.ground||horizon>0),time:report.observedAt+elapsed*1000};
}

// A fix after a reception gap starts a new segment. Keep older points for
// the trail, but never spend the playback buffer displaying a frozen pose.
export function flightBufferStart(fixes:readonly FlightTrack[]){
  let i=fixes.length-1;
  const threshold=fixes[i].report.observedAt-PLAYBACK_DELAY_MS;
  while(i>0&&fixes[i].report.observedAt>threshold){
    const a=fixes[i-1],b=fixes[i];
    if(!flightPoseBetween(a,b,a.report.observedAt))break;
    i--;
  }
  return fixes[i].report.observedAt;
}

// Each pair of confirmed fixes shares one curve clock across video frames
// and trail samples. Fit it to the report interval without moving either fix.
type TaxiInterval={taxi:TaxiPosition;stops:TaxiKnot[];startYaw:number;endYaw:number};
// Key by the older fix so removing it from the history also frees its curve.
// A newer fix must never retain the entire chain of previous reports.
const taxiIntervals=new WeakMap<FlightTrack,{to:FlightTrack;plan?:TaxiInterval;blocked:boolean}>();

// A missing connection in the survey is not permission to draw a chord
// across grass. Check the fallback once per report pair, including aprons
// whose paved footprint contains raised turf islands.
export function pavedLink(field:TrackArea,x:number,z:number,u:number,v:number){
  const steps=Math.ceil(Math.hypot(u-x,v-z)/.35);
  function contains(leg:Runway|TaxiLeg,px:number,pz:number){
    const a=px-leg.origin[0],b=pz-leg.origin[1];
    const along=clamp(a*leg.dx+b*leg.dz,0,leg.length);
    return (a-along*leg.dx)**2+(b-along*leg.dz)**2<=leg.halfWidth**2;
  }
  for(let i=1;i<steps;i++){
    const px=x+(u-x)*i/steps,pz=z+(v-z)*i/steps;
    if(field.islands.some(r=>pointInPolygon(px,pz,r)))return false;
    if(!field.runways.some(l=>contains(l,px,pz))&&!field.aprons.some(r=>pointInPolygon(px,pz,r))&&
       !field.taxiways.some(l=>contains(l,px,pz)))return false;
  }
  return true;
}

function taxiInterval(from:FlightTrack,to:FlightTrack,distance:number):TaxiInterval|undefined {
  const a=from.taxi,limit=distance*1.9+.2;
  let b=to.taxi;
  if(!b&&to.onStrip&&to.course!==undefined){
    const [x,z]=to.position;
    const trace=taxiTrace([[x-limit*Math.sin(to.course),z+limit*Math.cos(to.course)],to.position]);
    b={trace,direction:1,along:trace.distance};
  }
  if(!a||!b)return;
  const taxi=a.trace===b.trace?a:joinTaxiFixes(a,b,limit,to.onStrip);
  if(!taxi)return;
  const span=taxi===a?(b.along-a.along)*a.direction:taxi.trace.distance;
  if(span<0||span>limit)return;
  const pace=Math.max(from.speed,to.speed)*WORLD_SPEED_PER_KNOT;
  const stops=scheduleTrace(taxi,span,pace,false,false);
  const yawOffset=(fix:TaxiPosition,d:number)=>{
    const p=followTaxiLine(taxi,d),q=followTaxiLine(fix);
    return Math.atan2(p.dx*q.dz-p.dz*q.dx,p.dx*q.dx+p.dz*q.dz);
  };
  return {taxi,stops,startYaw:yawOffset(a,0),endYaw:yawOffset(b,span)};
}

export function flightPoseBetween(previous:FlightTrack,current:FlightTrack,at:number) {
  if(previous.report.id!==current.report.id||
    (previous.report.callsign&&current.report.callsign&&previous.report.callsign!==current.report.callsign))return;
  const start=previous.report.observedAt,end=current.report.observedAt;
  const interval=(end-start)/1000;
  const {x,z}=previous.taxi?followTaxiLine(previous.taxi):{x:previous.position[0],z:previous.position[1]};
  const {x:toX,z:toZ}=current.taxi?followTaxiLine(current.taxi):{x:current.position[0],z:current.position[1]};
  const vx=toX-x,vz=toZ-z,distance=Math.hypot(vx,vz);
  const groundOnly=previous.report.ground&&current.report.ground;
  if(interval<=0||interval>MAX_GAP||at<start||at>=end||distance/interval>(groundOnly?13:43))return;
  let taxiPlan:TaxiInterval|undefined;
  const surface=previous.surface??current.surface;
  if(groundOnly&&surface){
    let cached=taxiIntervals.get(previous);
    if(cached?.to!==current){
      const plan=taxiInterval(previous,current,distance);
      const blocked=!plan&&!pavedLink(surface,x,z,toX,toZ);
      cached={to:current,plan,blocked};
      taxiIntervals.set(previous,cached);
    }
    if(cached.blocked)return;
    taxiPlan=cached.plan;
  }
  const t=(at-start)/(end-start);
  if(t===0)return flightPose(previous,start);
  const changingSurface=previous.report.ground!==current.report.ground;
  const rise=previous.report.ground?t*t:1-(1-t)**2;
  const heightMix=changingSurface?rise:t;
  const speedKnots=previous.speed+(current.speed-previous.speed)*t;
  const agl=previous.height+(current.height-previous.height)*heightMix;
  const yaw=current.course??previous.course??0;
  const dx=distance>.04?vx/distance:Math.sin(yaw);
  const dz=distance>.04?vz/distance:-Math.cos(yaw);
  const pitch=groundOnly?0:clamp(Math.atan2(current.height-previous.height,Math.max(4,distance*10)),-.14,.16);
  const phase=changingSurface&&current.report.ground?previous.phase:current.phase;
  // On a coherent airborne leg, match tangent velocity at the two fixes.
  // Keep the straight segment for doubtful headings, long gaps and ground
  // transitions. In particular never round a corner across the taxiway.
  if(!previous.report.ground&&!current.report.ground&&interval<=60&&distance>1&&
     previous.course!==undefined&&current.course!==undefined){
    const scale=interval*WORLD_SPEED_PER_KNOT/distance;
    const from=previous.speed*scale,to=current.speed*scale;
    const ux=Math.sin(previous.course),uz=-Math.cos(previous.course);
    const wx=Math.sin(current.course),wz=-Math.cos(current.course);
    if(from>.65&&from<1.35&&to>.65&&to<1.35&&ux*dx+uz*dz>.85&&wx*dx+wz*dz>.85){
      const a=t*(1-t)*(1-t),b=t*t*(t-1);
      const da=(1-t)*(1-3*t),db=t*(3*t-2);
      const ax=ux*from-dx,az=uz*from-dz,bx=wx*to-dx,bz=wz*to-dz;
      const tx=dx+da*ax+db*bx,tz=dz+da*az+db*bz,norm=Math.hypot(tx,tz);
      return {x:x+vx*t+distance*(a*ax+b*bx),z:z+vz*t+distance*(a*az+b*bz),
        dx:tx/norm,dz:tz/norm,agl,speedKnots,pitch,phase,ground:false,moving:true,
        estimated:true,interpolated:true,held:false,time:at};
    }
  }
  let pose={x:x+vx*t,z:z+vz*t,dx,dz};
  if(taxiPlan){
    const {taxi,stops,startYaw,endYaw}=taxiPlan;
    const last=stops.at(-1)!;
    const progress=taxiAt(stops,t*last.time);
    pose=followTaxiLine(taxi,progress.distance);
    // Match the adjoining tangents when a fix sits exactly on a fork.
    if(startYaw||endYaw){
      const angle=startYaw*Math.max(0,1-3*t)**2+endYaw*Math.max(0,3*t-2)**2;
      const c=Math.cos(angle),s=Math.sin(angle),{dx,dz}=pose;
      pose.dx=c*dx-s*dz;pose.dz=s*dx+c*dz;
    }
  }
  return {...pose,agl,speedKnots,pitch,phase,ground:groundOnly,
    moving:distance>.04||Math.abs(current.height-previous.height)>.10,
    estimated:true,interpolated:true,held:false,time:at};
}

// Accept only an inbound descent on the extended centreline. Keep this
// independent of terminal geometry, which might still be downloading.
export function runwayFinal(track:FlightTrack,area:TrackArea) {
  const {course,speed,height,position,report,phase}=track;
  const destination=report.route?.destination.code.toUpperCase();
  if(phase!=='Final approach'||course===undefined||report.altitudeMeters==null||
     height>1100||speed<38||speed>210||(destination&&destination!=='HYD'&&destination!=='VOHS'))return;
  let best;
  for(const axis of area.runways){
    const dot=Math.sin(course)*axis.dx-Math.cos(course)*axis.dz;
    if(Math.abs(dot)<.97)continue;
    const {along,across}=relative(position,axis);
    const sign=dot<0?-1:1,start=sign>0?along:axis.length-along;
    const forward=Math.max(5,axis.length*.11-start),pace=speed*WORLD_SPEED_PER_KNOT;
    const extended=height>340||forward>500||forward/pace>90;
    if(extended&&(forward>1900||forward/pace>240||
      !establishedFinal(height,forward,speed,track.vertical,Math.abs(dot),across,track.consistent)))continue;
    if(start>axis.length*.23||height>forward*.96+32||
       across>Math.min(14,axis.halfWidth+forward*.065)||best&&best.across<=across)continue;
    const dx=axis.dx*sign,dz=axis.dz*sign;
    const x=axis.origin[0]+axis.dx*along+dx*forward,z=axis.origin[1]+axis.dz*along+dz*forward;
    const profile=finalProfile(position,[x,z],dx,dz,pace);
    const distance=Math.min(axis.length-start-forward-9,Math.max(42,profile.landing**2/.47));
    best={x,z,dx,dz,across,pace:profile.landing,profile,approach:profile.duration,roll:2*distance/profile.landing,track};
  }
  return best;
}

// With no safe taxi path or while loading the terminal, finish the
// approach and brake on the actual runway. Never extrapolate across town.
export function runwayPose(plan:NonNullable<ReturnType<typeof runwayFinal>>,at:number){
  const {x,z,dx,dz,pace,approach,roll,track}=plan;
  const t=Math.max(0,(at-track.report.observedAt)/1000);
  const v=clamp((t-approach)/roll,0,1);
  const final=t<approach?onFinal(track.position,track.height,plan.profile,t):undefined;
  const offset=pace*roll*v*(1-v*.5);
  const phase:FlightPhase=final?'Final approach':'Landing roll';
  const pitch=.05*clamp((t-approach+4)/4,0,1)*clamp(1-(t-approach)/3,0,1);
  return {x:final?.x??x+dx*offset,z:final?.z??z+dz*offset,
    dx:final?.dx??dx,dz:final?.dz??dz,phase,pitch,agl:final?.agl??0,
    speedKnots:(final?.pace??pace*(1-v))/WORLD_SPEED_PER_KNOT,ground:!final,
    moving:v<1,held:v===1,estimated:true,interpolated:false,time:Math.min(at,track.report.observedAt+(approach+roll)*1000)};
}

export function flightOpacity(track:FlightTrack,at:number,retainLastKnown=false) {
  const age=Math.max(0,(at-track.report.observedAt)/1000);
  const stationaryGround=track.report.ground&&track.speed<2.5;
  const until=stationaryGround?78:Math.max(60,track.horizon+PLAYBACK_DELAY_MS/1000);
  const t=clamp((until-age)/7,0,1);
  const recent=t*t*(3-2*t);
  const reserve=retainLastKnown ? .40*clamp((FLIGHT_LAST_KNOWN_MS/1000-age)/22,0,1) : 0;
  return Math.max(recent,reserve);
}

