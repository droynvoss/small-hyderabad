import * as T from 'three';
import { project } from './geo.mjs';
import { frame } from './site-model-kit';
import type { MapPoint } from './transit-data';
import { infrastructureSurvey as survey } from './infrastructure-places';

export const infrastructurePoint=(lon:number,lat:number):MapPoint=>project(lon,lat) as MapPoint;

type Elevation=(x:number,z:number)=>number;

export function healthwayFrames(path:MapPoint[],step=1.45) {
  const cumulative=[0];
  for(let i=1;i<path.length;i++){
    cumulative.push(cumulative[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
  }
  const length=cumulative.at(-1)!;
  const count=Math.max(1,Math.ceil(length/step));
  let segment=1;
  const at=(s:number):MapPoint=>{
    s=T.MathUtils.clamp(s,0,length);
    while(segment<cumulative.length-1&&cumulative[segment]<s)segment++;
    while(segment>1&&cumulative[segment-1]>s)segment--;
    const [x,z]=path[segment-1],[a,b]=path[segment];
    const mix=(s-cumulative[segment-1])/Math.max(.0001,cumulative[segment]-cumulative[segment-1]);
    return [T.MathUtils.lerp(x,a,mix),T.MathUtils.lerp(z,b,mix)];
  };
  return Array.from({length:count+1},(_,i)=>{
    const s=i/count*length,center=at(s);
    const [x,z]=at(s-step*.40),[a,b]=at(s+step*.40);
    const d=Math.hypot(a-x,b-z)||1,dx=(a-x)/d,dz=(b-z)/d;
    return {center,tangent:[dx,dz] as MapPoint,offset:(side:number):MapPoint=>[center[0]-dz*side,center[1]+dx*side]};
  });
}

export function groundCurve(points:MapPoint[],floor:Elevation,lift:number,closed=false) {
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,floor(x,z)+lift,z)),closed,'centripetal');
  curve.arcLengthDivisions=Math.max(200,points.length*9);
  return curve;
}

export function toyRailCurve(floor:Elevation) {
  return groundCurve(survey.toyRail,floor,.143,true);
}

const wash=frame(survey.washOutline);
const end=(distance:number):MapPoint=>[wash.x+Math.cos(wash.angle)*distance,wash.z-Math.sin(wash.angle)*distance];
export const depotWashPath:MapPoint[]=[end(-5.8),end(-wash.w*.48),end(wash.w*.48),end(6.0)];
export const depotWashCenter:MapPoint=[wash.x,wash.z];
export const depotWashAngle=-wash.angle;
export const depotWashLength=wash.w;

export const yachtPier=infrastructurePoint(78.475968,17.42881);
export const lakeLevelAt=():MapPoint=>infrastructurePoint(78.4756,17.4228);
export const yachtCourses:MapPoint[][]=[
  [[78.47638,17.42812],[78.47732,17.42824],[78.47697,17.42706],[78.47564,17.42713],[78.47537,17.42819]].map(([x,z])=>infrastructurePoint(x,z)),
  [[78.47550,17.42826],[78.47544,17.42682],[78.47718,17.42675],[78.47758,17.42794],[78.47690,17.42805]].map(([x,z])=>infrastructurePoint(x,z)),
];
export const marketTruckPath:MapPoint[]=[
  [-13.05,1.6],[-11.6,.46],[0,.46],[13.4,.46],[15.1,1.3],[15.32,5.94],
  [15.1,7.75],[13.7,8.59],[0,8.59],[-11.7,8.59],[-13.05,7.3],[-13.17,3.32],
].map(([u,v])=>{
  const [x,z]=survey.centers.market,s=Math.sin(.12),c=Math.cos(.12);
  return [x+c*u-s*v,z+s*u+c*v];
});

