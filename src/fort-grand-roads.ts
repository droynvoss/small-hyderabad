import type { MapPolygon, Road } from './region';
import survey from './outer-landmark-survey.json';

// The reservoir survey cuts off both approaches on the same tile edge.
// Snap those ends exactly so road joins and moving traffic share one graph.
const {origin:[x,z],turn}=survey.find(site=>site.key==='escape')!;
const c=Math.cos(turn),s=Math.sin(turn);
export const fortGrandPoint=(u:number,v:number):[number,number]=>[x+c*u-s*v,z+s*u+c*v];
export const fortGrandTurn=turn;

// Keep the service bridge and its connecting tracks on the same layer as the approaches.
export function isInletApproach({p,k}:Road){
  return (k==='service'||k==='track')&&p.some(([a,b])=>a>=-1106&&a<=-1056&&b>=1358&&b<=1378);
}
const approach=(p:number[][],start?:number[]):Road=>{
  const points:number[][]=p.map(([u,v])=>fortGrandPoint(u,v));
  if(start)points.unshift(start);
  return {p:points,k:'tertiary',n:'Fort Grand Road'};
};
export const fortGrandRoads=[
  approach([[-22.59,-10.15],[-22.42,-4.18],[-22.02,-3.81],[-7.64,-3.74],[6.21,-3.74],
    [11.33,-3.74],[33.62,-3.48],[34.35,-3.26],[34.56,-2.55],[34.61,3.07],
    [34.86,14.98],[34.37,27.3],[33.67,32.73],[33.91,33.32],[44.33,33.37],[53.26,29.91],
    [60.81,24.6],[64.75,21.69],[67.43,17.47]],[-1056.19,1413.76]),
  approach([[-7.64,-3.74],[-7.67,2.3],[-7.71,10.45],[-7.74,20.72],[-7.83,26.63],
    [-7.79,41.76],[-8.04,52.89],[-8.55,53.74],[-20.55,53.92],[-41.06,54.47],[-43.16,54.88],[-45.72,56.07],[-50.28,60.46],[-56.31,68.41],[-64.43,79.87]]),
  approach([[55.44,-12.1],[58.77,-8.18],[61.31,-3.1],[66.75,8.54],[68.87,13.69],
    [67.43,17.47]],[-982.7,1413.76]),
];

const inlet=[
  [-54.02,-84.06],[-53.41,-82.71],[-52.93,-79.17],[-50.91,-76.9],[-48.83,-74.73],
  [-46.67,-74.51],[-43.45,-73.45],[-40.75,-71.24],[-39.8,-68.04],[-36.62,-66.92],
  [-32.53,-66.31],[-29.7,-64.79],[-28.92,-62.98],[-28.68,-58.51]];
const bend=[[-28.63,-57.78],[-28.54,-56.15],[-27.04,-54.88],[-23.27,-53.51],[-21.34,-53.54]];
const stream=[[-20.53,-53.55],
  [-18.98,-53.57],[-13.07,-52.29],[-9.87,-52.72],[-6.16,-50.73],[-1.62,-46.57],
  [-0.77,-43.5],[-1.45,-38.55],[-1.53,-30.09],[-1.41,-23.61],[-3.12,-18.17],
  [-2.95,-16.32],[-1.29,-15.39],[3.76,-15.18],[5.44,-14.96],[7.45,-13.78],
  [9.21,-10.61],[10.92,-8.84],[11.33,-4.11]];
const channel=[
  [11.33,-3.37],[11.62,1.9],[11.28,5.87],[11.63,8.91],[10.76,16.27],
  [9.07,25.31],[7.72,37.18],[7.24,44.52],[5.22,62.78],[4.17,66.3],
  [2.71,68.05],[1.84,71.53],[2.04,76.88],[1.56,79.31],[0.23,82.06],
  [0.4,87.2],[1.17,89.62],[1.68,94.12],[0.86,99.76],[-0.98,105.91],
  [-3.16,109.56]];
const tail=[[-3.16,109.56,1.2],[-4.52,115.42,1.09],[-6.24,124.39,.81],
  [-7.42,127.32,.68],[-10.48,131.94,.49],[-10.83,137.13,.34],[-11.68,140.24,.18],[-13.03,143.91,.018]];
const lanes=[
  [[-22.59,-10.15],[-33.47,-10.58],[-39.12,-15.91],[-43.07,-20.14]],
  [[-22.58,-19.11],[-24.37,-19.74],[-28.68,-20.11]],
  [[34.56,-2.55],[34.52,-3.83],[34.08,-9.61],[33.42,-10.57],[29.75,-16.49]],
  [[46.14,-15.67],[43.68,-12.51],[40.63,-10.15],[34.08,-9.61]],
  [[-15.37,26.43],[-15.3,37.17],[-15.89,47.44],[-15.92,53.86]],
  [[-7.79,41.76],[-15.58,41.86],[-26.56,41.64],[-26.81,54.12]],
  [[-7.83,26.63],[2.63,26.6],[5.75,26.37],[7.04,25.59],[7.22,24.32],[7.27,22.25]],
  [[-22.59,-10.15],[-7.61,-10.15],[3.68,-10.05],[4.53,-9.72],[5.19,-8.59],[6.21,-3.74]],
  [[-7.61,-10.15],[-7.64,-3.74]],
  [[-22.42,-4.18],[-22.55,2.23],[-15.11,2.27],[-7.67,2.3]],
  [[-15.11,2.27],[-15.13,15.81],[-15.37,26.43],[-7.83,26.63]],
  [[-7.74,20.72],[-10.72,20.75],[-15.24,20.66]],
  [[34.61,3.07],[16.87,3.21],[16.23,3.78],[16.12,14.76],[16.75,15.22],[34.86,14.98]],
  [[22.71,3.16],[22.72,15.13]],[[29.12,3.12],[29.32,15.05]],
  [[34.61,3.07],[38.35,3.07],[39.12,3.47],[42.68,12.91],[44.54,14.78],[48.37,20.36],[53.26,29.91]],
  [[34.86,14.98],[42.68,12.91]],[[34.37,27.3],[50.89,25.27]],
  [[34.37,27.3],[14.52,27.48],[14.5,33.61],[33.91,33.32]],
];

export const fortGrandLandscape={inlet,bend,stream,channel,tail,lanes};
export const fortGrandLanes:Road[]=lanes.map(line=>({
  p:line.map(([u,v])=>fortGrandPoint(u,v)),k:'service',pavement:.412,
}));

// Cut the corners of the survey rings without moving their end anchors.
function roundBanks(points:number[][],closed=false){
  const rounded:number[][]=[];
  if(!closed)rounded.push(points[0]);
  for(let i=0;i<(closed?points.length:points.length-1);i++){
    const [a,b]=points[i],[u,v]=points[(i+1)%points.length];
    rounded.push([.75*a+.25*u,.75*b+.25*v],[.25*a+.75*u,.25*b+.75*v]);
  }
  if(!closed)rounded.push(points[points.length-1]);
  return rounded;
}

// One continuous shoreline shares the reservoir's depth wash and highlights.
// The western pool remains separate on the other side of the causeway.
export function joinFortGrandInlet(water:MapPolygon[]){
  const lake=water.find(feature=>feature.n==='Himayat Sagar');
  if(!lake)return [];
  const start=lake.p.findIndex(([a,b])=>a===-1108.06&&b===1335.55);
  const end=lake.p.findIndex(([a,b])=>a===-1090.96&&b===1344.28);
  if(start<0||end<=start)return [];
  const course=[...inlet.slice(1),...bend,...stream,...channel,...tail.slice(1)];
  const bank=(side:number)=>course.map(([u,v,width],i)=>{
    const [a,b]=course[Math.max(0,i-1)],[m,n]=course[Math.min(course.length-1,i+1)];
    const half=width?width*.5:i===0?1.03:i===1?.75:.61+.054*Math.sin(i*1.71);
    const offset=side*half/Math.hypot(m-a,n-b);
    return [u-(n-b)*offset,v+(m-a)*offset];
  });
  const shore=roundBanks([
    [-68.25,-92.29],[-66.94,-83.48],[-66.56,-79.14],[-65.94,-77.97],[-64.57,-77.69],
    [-62.38,-78.49],[-62.26,-80.13],[-63.7,-91.97],[-62.99,-99.1],[-62.39,-99.62],
    [-61.68,-99.47],[-58.07,-87.24],[-56.79,-85.21],[-55.04,-83.72],
    ...bank(1),...bank(-1).reverse(),
    [-51.8,-82.94],[-49.7,-82.6],[-47,-82.8],[-45.74,-83.67],[-47.37,-84.47],
    [-49.92,-84.89],[-51.97,-86.11],[-53.13,-87.98],
  ]);
  const inletEdge=shore.map(([u,v])=>fortGrandPoint(u,v));
  lake.p.splice(start+1,end-start-1,...inletEdge);
  const pond=water.find(({p})=>p[0]?.[0]===-1098.98&&p[0][1]===1358.83);
  if(pond){
    pond.p=roundBanks(roundBanks(pond.p.slice(0,-1),true),true);
    pond.p.push(pond.p[0]);
  }
  return pond?[inletEdge,pond.p]:[inletEdge];
}
