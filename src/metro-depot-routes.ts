import * as T from 'three';
import type { Ring, SiteArt } from './site-model-kit';

export type DepotLine='metro-red'|'metro-blue'|'metro-green';
type Run={points:Ring;elevations:number[];reverse?:boolean};
const level=(points:Ring,height:number):Run=>({points,elevations:points.map(()=>height)});

export const blueSiding:Ring=[
  [938.86,202.5],[940.56,190.51],[941.1,186.9],[941.58,182.1],[942.01,177.4],[942.48,172.42],
  [943.63,165.48],[947.10,158.63],[953.55,154.4],[961.7,152.25],[973.7,151.93],[980.76,152.26],
  [985.69,154.18],[989.51,157.97],[991.94,162.93],[993.08,168.16],[992.62,175.13],[992.57,183],[992.42,193.4],
];
export const blueReturn:Ring=[
  [992.42,193.4],[992.57,183],[993.03,176.1],[993.90,170.33],[995.22,165.48],[996.05,159.64],
  [996.55,155.84],[996.89,150.35],[997.98,139.68],[999.30,126.70],[1001.04,109.54],[1001.28,107.54],
];
const blueHeight=(z:number)=>.125+1.425*T.MathUtils.smoothstep(z,152.5,179);
export const blueGrade=(x:number,z:number)=>x<980?.125:blueHeight(z);

export const redSiding:Ring=[
  [-997.10,-1079.59],[-992.35,-1078.33],[-987.04,-1076.93],[-979.61,-1074.84],[-975.60,-1072.20],[-969.10,-1066.60],
  [-966.40,-1058.50],[-966.75,-1054.7],[-967.47,-1047.7],[-968.33,-1040.52],[-969.55,-1036.28],
  [-970.72,-1031.55],[-973.32,-1027.71],[-978.0,-1025.26],[-984.9,-1024.37],[-1001.15,-1024.26],
  [-1010.71,-1022.70],
];
const redMain:Ring=[
  [-1010.71,-1022.7],[-1006.85,-1020.7],[-1002,-1019.68],[-993.2,-1019.66],
  [-981.2,-1019.61],[-976.773,-1019.42],[-967.974,-1019.339],[-966.71,-1019.364],
  [-965.18,-1019.481],[-962.516,-1019.969],[-960.739,-1020.463],[-950.53,-1023.79],[-939.38,-1026.20],
];
export const redGrade=([x,z]:number[])=>.125+1.425*(1-T.MathUtils.smoothstep(
  Math.hypot(x+1010.71,z+1022.70),0,27));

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

export function depotCurve(art:SiteArt,points:Ring,height:(x:number,z:number)=>number) {
  const path=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,art.floor(x,z)+height(x,z),z)),false,'centripetal');
  path.arcLengthDivisions=Math.max(100,Math.ceil(path.getLength()*10));
  return path;
}

export function depotRun(line:DepotLine):[Run,Run] {
  if(line==='metro-blue')return [
    {points:blueSiding,elevations:blueSiding.map(([x,z])=>blueGrade(x,z))},
    {...level(blueReturn,1.55),reverse:true},
  ];
  if(line==='metro-red')return [
    {points:redSiding,elevations:redSiding.map(redGrade)},{...level(redMain,1.55),reverse:true},
  ];
  const tail=offsetMetroLine(greenTail,.23);
  return [level(tail.slice(0,4),1.55),level(tail.slice(3),1.55)];
}

export function prepareDepotRun(art:SiteArt,run:Run) {
  const path=new T.CatmullRomCurve3(run.points.map(([x,z],i)=>new T.Vector3(x,run.elevations[i],z)),false,'centripetal');
  path.arcLengthDivisions=Math.max(100,Math.ceil(path.getLength()*11));
  const length=path.getLength();
  return {length,reverse:run.reverse??false,pose(distance:number,position:T.Vector3,heading:T.Vector3){
    const t=T.MathUtils.clamp(distance/length,0,1);
    path.getPointAt(t,position);path.getTangentAt(t,heading);
    position.y+=art.floor(position.x,position.z);
  }};
}
