import type { TaxiSign } from './rgia-airfield';
import type { MapPoint } from './transit-data';
import { pointInPolygon, project } from './geo.mjs';
import raw from './begumpet-airfield.json' with {type:'json'};

type Path=MapPoint[];
export const airfield=raw as {
  runway:[MapPoint,MapPoint]; thresholds:[MapPoint,MapPoint]; taxiways:[number,Path][];
  aprons:Path[]; terminals:Path[]; hangars:Path[]; stands:Path[];
};

// Leave the three display aircraft on their original lead-ins. The two
// additional terminal bays use free space on the same apron.
export const terminalBays:Path[]=[
  [airfield.taxiways[0][1][5],[61.08,-508]],
  [airfield.taxiways[0][1][14],[43.32,-508]],
];

// Map units are 10 m. Positions estimated from AAI VOHY AD 2.1-101
// (02 Oct 2025), aligned to the mapped 09/27 centreline and taxiways.
const [west,east]=airfield.runway;
const length=Math.hypot(east[0]-west[0],east[1]-west[1]);
const dx=(east[0]-west[0])/length,dz=(east[1]-west[1])/length;
export function runwayPoint(along:number,across:number):MapPoint {
  return [west[0]+dx*along-dz*across,west[1]+dz*along+dx*across];
}
export const localizer=runwayPoint(-23.5,0);
export const glidePath=runwayPoint(215,-9.9);
// HHY as published on the AAI VOHY ILS RWY 27 instrument approach chart.
export const vor=project(78+27/60+27.11/3600,17+27/60+15.39/3600) as MapPoint;
export const windIndicators=[runwayPoint(19.5,-16),runwayPoint(247,6.2)];
export const papi= [81,214].map((d,i)=>Array.from({length:4},(_,n)=>runwayPoint(d,(i?1:-1)*(3.2+n*.65))));

// Pavement centres at the holding bars, with heading towards the runway.
export const holdingPoints:[string,number,number,number,number][]=[
  ['A',80.31,-528.4,Math.PI,1.8],['B',35.41,-527.6,Math.PI,1.8],
  ['C',-45.22,-541.7,.02,1.8],['D',-19.25,-544.09,.93,1.8],
  ['E',-102.94,-524.8,Math.PI,3],['F',-34.63,-524.82,-2.38,3],
  ['G',-51.8,-542.98,.76,3],
];

export const begumpetTaxiwaySigns:TaxiSign[]=holdingPoints.map(([id,x,z,yaw,width])=>{
  const offset=width/2+.68;
  return [id,x+offset*Math.cos(yaw),z-offset*Math.sin(yaw),yaw,offset,'09-27',width];
});

// Centre each visitor on the straight leg of a surveyed lead-in. Orient
// the noses towards the terminal and leave the parallel taxi lane clear.
function displayStand(index:number) {
  const path=airfield.stands[index];
  let a=path[0],b=path[1];
  for(let i=1;i<path.length;i++){
    const [p,q]=[path[i-1],path[i]];
    if(Math.abs(p[1]-q[1])>Math.abs(a[1]-b[1])){a=p;b=q;}
  }
  if(a[1]<b[1])[a,b]=[b,a];
  const heading=Math.atan2(a[0]-b[0],a[1]-b[1]);
  return {at:[(a[0]+b[0])/2,(a[1]+b[1])/2] as MapPoint,heading};
}
type Parking={type:'C172'|'C152'|'DA42'|'E35L'|'A388'|'B779'; at:MapPoint; heading:number};
export const parking:Parking[]=[
  {type:'C152',at:[-40.79,-557.85],heading:2.57},
  {type:'C172',at:[-37.96,-555.6],heading:2.59},
  {type:'C152',at:[-34.94,-553.39],heading:2.58},
  {type:'C172',at:[-31.87,-551.31],heading:2.53},
  {type:'C172',at:[-39.41,-567.73],heading:-.59},
  {type:'DA42',at:[-37.38,-568.16],heading:-.59},
  {type:'E35L',at:[69.32,-507.2],heading:.012},
  {type:'A388',...displayStand(2)},
  {type:'B779',...displayStand(1)},
  {type:'C172',at:[82.1,-501.47],heading:Math.PI},
  {type:'C152',at:[84.14,-501.48],heading:Math.PI},
];

const sites=[...airfield.terminals,...airfield.hangars,...airfield.aprons].map(ring=>({
  ring,west:Math.min(...ring.map(p=>p[0])),east:Math.max(...ring.map(p=>p[0])),
  north:Math.min(...ring.map(p=>p[1])),south:Math.max(...ring.map(p=>p[1])),
}));

export function begumpetCoversBuilding(x:number,z:number) {
  const d=(x-west[0])*dx+(z-west[1])*dz,across=(z-west[1])*dx-(x-west[0])*dz;
  if(d>=0&&d<=length&&Math.abs(across)<2.8)return true;
  if(Math.hypot(x-vor[0],z-vor[1])<2.1||Math.hypot(x+55.7,z+575.4)<1.4)return true;
  return sites.some(b=>x>=b.west&&x<=b.east&&z>=b.north&&z<=b.south&&pointInPolygon(x,z,b.ring));
}
