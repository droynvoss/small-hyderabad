import * as T from 'three';
import { metroTrackLift,platformGrade } from './metro-track-height.ts';
import type { Ring, SiteArt } from './site-model-kit';

export type DepotLine='metro-red'|'metro-blue'|'metro-green';
type Run={points:Ring;grade:(x:number,z:number)=>number;reverse?:boolean;station?:DepotLine};
const elevated=()=>1.55;
const level=(points:Ring):Run=>({points,grade:elevated});
export const yardGrade=()=>.16;

export const blueSiding:Ring=[
  [938.40,206.36],[938.86,202.5],[940.56,190.51],[941.1,186.9],[941.58,182.1],[942.01,177.4],[942.48,172.42],
  [943.63,165.48],[947.10,158.63],[953.55,154.4],[961.7,152.25],[973.7,151.93],[980.76,152.26],
  [985.69,154.18],[989.51,157.97],[991.94,162.93],[992.03,168.16],[992.34,175.13],[992.57,183],[992.42,193.4],
];
export const blueReturn:Ring=[
  [992.42,193.4],[992.57,183],[993.03,176.1],[994.58,170.33],[995.34,166.65],[995.539,164.724],
  [995.981,157.587],[996.51,149.09],[997.06,144.13],[1000.564,109.687],
];
// Keep the turnout level until the branch clears the double-track deck.
// The first bend is also the end of the level yard, well beyond the sheds.
export const blueGrade=(x:number,z:number)=>x<980?yardGrade():
  T.MathUtils.lerp(yardGrade(),elevated(),T.MathUtils.smoothstep(z,152.5,175.1));

export const redSiding:Ring=[
  [-1009.36,-1082.65],[-990.83,-1077.63],[-980.22,-1074.75],[-975.60,-1072.20],[-969.10,-1066.60],
  [-966.40,-1058.50],[-966.75,-1054.7],[-967.47,-1047.7],[-968.33,-1040.52],[-969.55,-1036.28],
  [-970.72,-1031.55],[-973.32,-1027.71],[-978.0,-1025.26],[-984.9,-1024.37],[-1001.15,-1024.26],
  [-1006.85,-1023.33],[-1010.71,-1022.70],
];
export const redMain:Ring=[
  [-1010.71,-1022.7],[-1006.85,-1023.33],[-1005.29,-1023.45],[-1002,-1021.97],[-993.2,-1019.83],
  [-984.18,-1019.49],[-976.773,-1019.42],[-967.974,-1019.339],[-966.71,-1019.364],
  [-965.18,-1019.481],[-962.516,-1019.969],[-960.739,-1020.463],[-950.53,-1023.79],[-939.38,-1026.20],
];
export const redGrade=(x:number,z:number)=>T.MathUtils.lerp(elevated(),yardGrade(),
  T.MathUtils.smoothstep(Math.hypot(x+1010.71,z+1022.70),9.5,35));

export const greenTail:Ring=[
  [334.78,-487.75],[332.2322,-461.9871],[332.1777,-461.0962],[332.1902,-460.2062],
  [332.27,-459.3172],[332.4325,-458.0431],[332.5747,-457.175],[332.7778,-456.3213],
  [333.042,-455.4822],[333.458,-454.3078],[333.7083,-453.7018],[334.0172,-453.1318],
  [334.3846,-452.5976],[334.8107,-452.0993],[346.83,-439.42],[351.1597,-434.5814],
  [351.9209,-433.6598],[352.6042,-432.6837],[353.2094,-431.653],[354.4786,-429.282],
  [354.8561,-428.4832],[355.1474,-427.6588],[355.3524,-426.8089],[355.4711,-425.9334],
  [355.9074,-420.8035],[356.2276,-418.4308],[356.4751,-417.2585],[359.5249,-404.3915],
];

export function offsetMetroLine(points:Ring,offset:number):Ring {
  return points.map(([x,z],i)=>{
    const [a,b]=points[Math.max(0,i-1)],[c,d]=points[Math.min(points.length-1,i+1)];
    const length=Math.hypot(c-a,d-b)||1;
    return [x+(d-b)*offset/length,z-(c-a)*offset/length];
  });
}

// The stabling deck climbs onto the upper level of JBS Parade Ground.
const platform:Record<DepotLine,[number,number]>={
  'metro-green':[346.4353,-439.8363],'metro-red':[-976.77,-1019.19],'metro-blue':[996.32,155.83],
};
function stationRail(art:SiteArt,line:DepotLine,x:number,z:number){
  const [px,pz]=platform[line];
  const grade=Math.hypot(x-px,z-pz)<16?platformGrade(art.floor,x,z,px,pz,art.floor(px,pz)):art.floor(x,z);
  return grade+metroTrackLift(line,x,z)+elevated();
}
export function jbsRail(art:SiteArt,x:number,z:number){
  return stationRail(art,'metro-green',x,z);
}

// Continue both running tracks beyond the first timetable point. Leave
// a full half-train of headroom beyond the centre of the reversing stop.
export function metroDeck(line:string,route:Ring):Ring{
  const lead=line==='metro-red'?redMain:line==='metro-blue'?blueReturn:undefined;
  if(!lead)return route;
  const curve=new T.CatmullRomCurve3(lead.map(([x,z])=>new T.Vector3(x,0,z)));
  const points:Ring=curve.getSpacedPoints(Math.ceil(curve.getLength()/.8)).map(p=>[p.x,p.z]);
  const path=offsetMetroLine(points,-.23);
  // The station pass extends the timetable's first point to the back
  // of the platform. Trim there rather than folding back through it.
  const [[sx,sz],[ex,ez]]=route;
  const dx=ex-sx,dz=ez-sz;
  const join=path.findIndex(([x,z])=>(x-sx)*dx+(z-sz)*dz>=-.6*Math.hypot(dx,dz));
  if(join<2)return route;
  path.length=join;
  const [x,z]=path[0],[a,b]=path[1],scale=3.65/Math.hypot(x-a,z-b);
  return [[x+(x-a)*scale,z+(z-b)*scale],...path,...route];
}

// Parameterise in plan so rendering and wheel positions use the same
// curve. Interpolating sparse 3D heights buried rails on convex ground.
export function depotCurve(points:Ring) {
  const path=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)));
  path.arcLengthDivisions=Math.max(100,Math.ceil(path.getLength()*10));
  return path;
}

export function depotRun(line:DepotLine):[Run,Run] {
  if(line==='metro-blue')return [{points:blueSiding,grade:blueGrade},{...level(blueReturn),reverse:true,station:line}];
  if(line==='metro-red')return [{points:redSiding,grade:redGrade},{...level(redMain),reverse:true,station:line}];
  const tail=offsetMetroLine(greenTail,.23);
  return [{...level(tail.slice(0,4)),station:line},{...level(tail.slice(3)),station:line}];
}

export function prepareDepotRun(art:SiteArt,run:Run) {
  const path=depotCurve(run.points);
  const length=path.getLength();
  return {length,reverse:run.reverse??false,pose(distance:number,position:T.Vector3,heading:T.Vector3){
    const t=T.MathUtils.clamp(distance/length,0,1);
    path.getPointAt(t,position);path.getTangentAt(t,heading);
    const {x,z}=position;
    position.y=run.station?stationRail(art,run.station,x,z):art.floor(x,z)+run.grade(x,z);
  }};
}
