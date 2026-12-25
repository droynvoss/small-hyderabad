import type { MapPoint } from './transit-data';

// Map animation only. AAI VOHS AD 2 ILS 09R (5.24% descent), 09L and
// VOHY AD 2 aerodrome thresholds. Positions come from the surveyed strips,
// not magnetic bearings. Do not infer a clearance from a flight number.
const gradient=.0524;
export function establishedFinal(height:number,forward:number,speed:number,vertical:number,
  alignment:number,offset:number,confirmed:boolean){
  const expected=forward*10*gradient;
  const rate=-vertical/Math.max(1,speed*5.30);
  return confirmed&&speed>=70&&alignment>.9975&&offset<10&&
    Math.abs(height-expected)<Math.max(65,expected*.27)&&rate>.35&&rate<1.85;
}

// Constant slope until a short quadratic flare, continuous height and
// vertical speed at the join. Preserve the exact altitude of the last fix.
export function glideHeight(height:number,duration:number,elapsed:number){
  if(elapsed>=duration)return 0;
  const flare=Math.min(4,duration*.5),left=duration-elapsed;
  return height*(left<flare?left*left/(2*flare):left-flare*.5)/(duration-flare*.5);
}

// Ease onto the centreline with zero lateral velocity at touchdown. Integrate
// a gradual reduction in ground speed instead of braking in a single frame.
export function finalProfile(start:MapPoint,end:MapPoint,dx:number,dz:number,pace:number){
  const x=end[0]-start[0],z=end[1]-start[1];
  const distance=x*dx+z*dz,offset=z*dx-x*dz;
  const landing=Math.min(pace,Math.max(7.05,pace-Math.max(0,distance-260)*.002));
  return {dx,dz,pace,landing,distance,offset,duration:2*distance/(pace+landing)};
}
export type FinalProfile=ReturnType<typeof finalProfile>;
export function onFinal(start:MapPoint,height:number,f:FinalProfile,elapsed:number){
  const t=Math.max(0,Math.min(f.duration,elapsed)),u=t/f.duration;
  const pace=f.pace+(f.landing-f.pace)*u;
  const d=(pace+f.pace)*.5*t,cross=f.offset*u*u*(3-2*u);
  const lateral=f.offset*6*u*(1-u)/f.duration;
  return {x:start[0]+f.dx*d-f.dz*cross,z:start[1]+f.dz*d+f.dx*cross,
    dx:f.dx-f.dz*lateral/pace,dz:f.dz+f.dx*lateral/pace,
    agl:glideHeight(height,f.duration,t),pace,phase:'Final approach' as const};
}

// A small error gets a quick blend. For larger errors, bound the peak
// smoothstep correction speed to keep the aircraft moving forward.
export function correctionDuration(distance:number,speedKnots:number){
  const seconds=Math.max(distance<10?3:distance<50?6:10,distance*3/Math.max(1,speedKnots*.0514444));
  return seconds<=65?seconds:0;
}
export function remainingCorrection(t:number){
  const u=Math.min(1,Math.max(0,t));
  return 1-u*u*(3-2*u);
}


// Five-kilometre cells separated by altitude, track sector and phase.
// Values are median turn (millidegrees/s) and acceleration (milliknots/s).
export type Corridors={cells:Record<string,number[]>};
export function corridorKey(x:number,z:number,heading:number,msl:number,vertical:number){
  const phase=vertical<-250?'in':vertical>250?'out':'level';
  return [Math.round(x/500),Math.round(z/500),Math.floor(msl/1500),Math.round(heading/15)%24,phase].join('/');
}
