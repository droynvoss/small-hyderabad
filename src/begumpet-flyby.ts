import { airfield, parking, runwayPoint } from './begumpet-layout.ts';
import type { MapPoint } from './transit-data';

// Signed seconds from the nearest 03:14 IST. Independent of browser timezone,
// frame rate, date boundaries and the map's day/night lighting selector.
export function flybySeconds(epochMs:number){
  return ((epochMs/1000+(5*60+30-3*60-14)*60+43200)%86400+86400)%86400-43200;
}

const [west,east]=airfield.runway;
const length=Math.hypot(east[0]-west[0],east[1]-west[1]);
const axis=Math.atan2(east[0]-west[0],east[1]-west[1]);
const stand=parking.find(p=>p.type==='A388')!;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function smooth(v:number){const t=clamp(v);return t*t*(3-2*t);}
function path(points:MapPoint[]){
  const distances=[0];
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1];
    distances.push(distances[i-1]+Math.hypot(points[i][0]-x,points[i][1]-z));
  }
  const total=distances.at(-1)!;
  function point(d:number):MapPoint{
    let i=1;
    while(i<points.length-1&&distances[i]<d)i++;
    const [x,z]=points[i-1],[u,v]=points[i],f=clamp((d-distances[i-1])/(distances[i]-distances[i-1]));
    return [x+f*(u-x),z+f*(v-z)];
  }
  return {total,point};
}

// Follow the stand lead-in in reverse, then the westbound parallel taxiway
// and the curved runway entry. Use the same pavement on the way home.
const taxiway=(i:number)=>airfield.taxiways[i][1];
const spur=airfield.stands[2];
const push=path([stand.at,...spur.slice(0,11).reverse()]);
const lane=taxiway(0),entry=taxiway(19);
const lineUp=24-length/2;
const laneStart=lane.findIndex(p=>p[0]===spur[0][0]&&p[1]===spur[0][1]);
const taxiPoints=[...lane.slice(laneStart),...taxiway(30).slice(1,11),...entry.slice(1),runwayPoint(22,0),runwayPoint(24,0)];
const taxi=path(taxiPoints);
// Arrive from the west. The original east-facing branch is for pushback,
// so use a tangent right turn rather than reversing the nose at the junction.
export const standReturn:MapPoint[]=[lane[laneStart+2],[35.2,-516.50],[35.6,-516.39],
  [35.96,-516.20],[36.25,-515.96],[36.48,-515.66],[36.67,-515.30],[36.79,-514.89],spur[10]];
const inbound=path([...taxiPoints.slice(3).reverse(),...standReturn,stand.at]);
// Distances in 10 m units. Take off on 09, fly a left circuit, pass eastbound
// at 90 m, then make a 45/225 reversal to return on 27.
const speed=7.6,r=118,leg=260,turn=Math.PI*r,rotation=39,touchdown=65,away=350;
const lift=-(4*leg+2*turn-rotation),reverseEnd=away+(1.5*Math.PI+2)*r;
const touch=reverseEnd+away+2*Math.SQRT2*r-touchdown;
const rollStart=lift/speed-2*(rotation-lineUp)/speed;
const rollEnd=touch/speed+2*(touchdown-lineUp)/speed;
const taxiTime=taxi.total/.83+6,pushTime=push.total/.29+4;
export const flybyStart=rollStart-taxiTime-pushTime-5;
export const flybyEnd=rollEnd+inbound.total/.8+8;

function ground(t:number,departing:boolean){
  const elapsed=t-flybyStart;
  const onSpur=departing&&elapsed<=pushTime+5;
  const track=onSpur?push:departing?taxi:inbound;
  const duration=onSpur?pushTime:departing?taxiTime:flybyEnd-rollEnd,ramp=onSpur?4:departing?6:8;
  const time=clamp((onSpur?elapsed:departing?elapsed-pushTime-5:t-rollEnd)/duration)*duration;
  const edge=Math.min(time,duration-time);
  const travelled=(edge<ramp?.5*edge*edge/ramp:edge-.5*ramp)*track.total/(duration-ramp);
  const d=time<duration/2?travelled:track.total-travelled;
  const [x,z]=track.point(d),[a,b]=track.point(d-.6),[u,v]=track.point(d+.6);
  let heading=onSpur?Math.atan2(a-u,b-v):Math.atan2(u-a,v-b);
  if(onSpur)heading+=(axis-Math.PI-heading)*smooth((d-track.total+1.3)/1.3);
  return {x,z,heading,altitude:0,pitch:0,bank:0,gear:true};
}

// Parametrise straight legs and constant-radius turns by distance along the
// track. The two semicircles meet the runway axis exactly at each tangent.
function course(d:number){
  let along=d,across=0,yaw=0;
  if(d < -leg){
    const back=-leg-d;
    if(back<turn){
      yaw=back/r;along=-leg-r*Math.sin(yaw);across=r*(Math.cos(yaw)-1);
    }else if(back<turn+2*leg){
      yaw=Math.PI;along=-leg+back-turn;across=-2*r;
    }else if(back<2*turn+2*leg){
      yaw=(2*turn+2*leg-back)/-r;along=leg-r*Math.sin(yaw);across=r*(Math.cos(yaw)-1);
    }else along=leg-(back-2*turn-2*leg);
  }else if(d>away){
    const a=Math.PI/4,arc=r*a,offset=d-away;
    if(offset<=arc){
      yaw=-offset/r;along=away-r*Math.sin(yaw);across=r*(Math.cos(yaw)-1);
    }else if(offset<=arc+2*r){
      yaw=-a;along=away+r*Math.sin(a)+(offset-arc)*Math.cos(a);
      across=r*(Math.cos(a)-1)-(offset-arc)*Math.sin(a);
    }else{
      yaw=Math.min(Math.PI,-a+(offset-arc-2*r)/r);
      along=away+2*Math.SQRT2*r+r*Math.sin(yaw)-Math.max(0,d-reverseEnd);
      across=-r*(1+Math.cos(yaw));
    }
  }
  const [x,z]=runwayPoint(length/2+along,across);
  return {x,z,heading:axis-yaw};
}

function height(d:number){
  if(d<0)return 9+44*smooth((-d-60)/700)-53*(1-smooth((d-lift)/660));
  return 9+22*smooth((d-65)/435)-31*smooth((d-touch+640)/640);
}

export function flybyPose(t:number){
  if(t<=flybyStart||t>=flybyEnd)return;
  if(t<rollStart)return ground(t,true);
  if(t>rollEnd)return ground(t,false);
  if(t<lift/speed||t>touch/speed){
    const departing=t<0;
    const f=departing?(t-rollStart)/(lift/speed-rollStart):(rollEnd-t)/(rollEnd-touch/speed);
    const [x,z]=runwayPoint(length/2+lineUp+((departing?rotation:touchdown)-lineUp)*f*f,0);
    return {x,z,heading:axis+(departing?0:Math.PI),altitude:0,bank:0,
      pitch:(departing?.083:.053)*smooth((f-.91)/.09),gear:true};
  }
  const d=t*speed,pose=course(d);
  const turnRate=course(d+15).heading-course(d-15).heading;
  const curvature=Math.atan2(Math.sin(turnRate),Math.cos(turnRate))/30;
  return {...pose,altitude:height(d),gear:d<lift+110||d>touch-440,
    pitch:Math.atan((height(d+2)-height(d-2))/4)+.025+.058*(1-smooth((d-lift)/110))+.028*smooth((d-touch+80)/80),
    bank:-Math.atan(speed*speed*curvature/.981)};
}
