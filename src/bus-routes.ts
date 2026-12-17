import type { Road } from './region';
import { unpackGzip } from './map-data.mjs';
import metadata from './bus-routes.json' with {type:'json'};

export type BusLeg = {
  minX:number;minZ:number;maxX:number;maxZ:number;
  points:number[]; // interleaved absolute x,z in hundredths, used directly by overview pins
  path: [number,number][];
  roads: Road[]; // segment i connects path[i] to path[i+1]
  lengths: Float64Array;
};

export type BusRoute = {
  number: string;
  pushpak: boolean;
  parkAfterArrival: boolean;
  name: string;
  direction: 1 | -1;
  departures: number[]; // minutes since midnight, IST
  stops: {name:string; minutes:number; dwell?:number}[];
  legs: BusLeg[];
};

// Contains data provided by TGSRTC, release 20260201. Estimated stop
// timings and road matches are built offline by scripts/build-bus-routes.mjs.
// https://www.tgsrtc.telangana.gov.in/open-data
// RGIA lists AA, AC, AJ, AK and AL. AM is also in the TGSRTC airport
// timetable. Exclude non-airport depot runs using the same codes.
// https://www.hyderabad.aero/to-and-from-airport
// https://www.tgsrtc.telangana.gov.in/pdf/airport1.pdf
const airportCodes=new Set(['AA','AC','AJ','AK','AL','AM']);
const {classes,names}=metadata;
const pickup='RGIA Aero Plaza';
type Network={
  legs:[number,number,number[],number[]][];
  routes:[string,1|-1,number[],number[]][];
};

async function loadNetwork(south:boolean){
  const url=south?new URL('./bus-south.gz',import.meta.url):new URL('./bus-routes.gz',import.meta.url);
  // Tests run directly under Node. In the app Vite fingerprints the asset
  // and it is only fetched when the bus layer is requested.
  const fileReader='node:fs/promises';
  const response=url.protocol==='file:'
    ? new Response(await (await import(/* @vite-ignore */ fileReader)).readFile(url))
    : await fetch(url);
  if(!response.ok)throw Error('Could not load bus routes');
  return (await unpackGzip(response)).json() as Promise<Network>;
}

// Yield between CPU-bound chunks so map gestures and frames can run while
// the timetable and vehicle batches are being prepared.
export function yieldBusTask(){
  const scheduler=(globalThis as typeof globalThis & {scheduler?:{yield?:()=>Promise<void>}}).scheduler;
  return scheduler?.yield?.()??new Promise<void>(resolve=>setTimeout(resolve,0));
}

// Decode coordinates in place. Only the handful of vehicles close enough
// to render need road descriptors and nested point arrays for road heights.
function indexLeg([,,points,runs]:Network['legs'][number]):BusLeg{
  const lengths=new Float64Array(points.length/2);
  let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
  for(let i=0,x=0,z=0;i<points.length;i+=2){
    const dx=points[i],dz=points[i+1];
    points[i]=x+=dx;points[i+1]=z+=dz;
    if(i)lengths[i/2]=lengths[i/2-1]+Math.hypot(dx,dz)/100;
    minX=Math.min(x,minX);maxX=Math.max(x,maxX);
    minZ=Math.min(z,minZ);maxZ=Math.max(z,maxZ);
  }
  let path:BusLeg['path']|undefined,roads:Road[]|undefined;
  return {minX:minX/100,minZ:minZ/100,maxX:maxX/100,maxZ:maxZ/100,points,lengths,
    get path(){
      if(!path){
        path=[];
        for(let i=0;i<points.length;i+=2)path.push([points[i]/100,points[i+1]/100]);
      }
      return path;
    },
    get roads(){
      if(!roads){
        roads=new Array<Road>(lengths.length-1);
        for(let i=0;i<runs.length;i+=2){
          const start=runs[i],end=runs[i+2]??roads.length;
          const [k,y,profile]=classes[runs[i+1]] as [string,number,string];
          roads.fill({p:this.path.slice(start,end+1),k,y,profile:profile||undefined},start,end);
        }
      }
      return roads;
    }};
}

export type BusNetwork={busLegs:BusLeg[];busRoutes:BusRoute[]};

async function decode(data:Network,previous?:BusNetwork):Promise<BusNetwork>{
  // Keep the southern legs already in use, including their decoded coordinates.
  const busLegs=previous?.busLegs.slice()??[];
  const busRoutes=previous?.busRoutes.slice()??[];
  await yieldBusTask();
  let deadline=performance.now()+5;
  for(let i=busLegs.length;i<data.legs.length;i++){
    busLegs.push(indexLeg(data.legs[i]));
    if(i%64===0&&performance.now()>=deadline){await yieldBusTask();deadline=performance.now()+5;}
  }
  for(const [number,direction,departures,sequence] of data.routes){
    if(busRoutes.length%64===0&&performance.now()>=deadline){await yieldBusTask();deadline=performance.now()+5;}
    const legs:BusLeg[]=[];
    const first=sequence[0];
    const stops:BusRoute['stops']=[{name:names[data.legs[first][0]],minutes:0}];
    for(let i=0,t=0;i<sequence.length;i+=2){
      const index=sequence[i];
      t+=sequence[i+1];
      legs.push(busLegs[index]);
      stops.push({name:names[data.legs[index][1]],minutes:t/60});
    }
    const pushpak=airportCodes.has(number)&&(stops[0].name===pickup||stops.at(-1)!.name===pickup);
    const parkAfterArrival=pushpak&&stops.at(-1)!.name===pickup;
    if(pushpak){
      stops[parkAfterArrival?stops.length-2:1].dwell=7;
      if(!parkAfterArrival)stops[0].dwell=6;
    }
    const destination=stops.at(parkAfterArrival?-2:-1)!;
    busRoutes.push({number,pushpak,parkAfterArrival,direction,departures,legs,stops,name:stops[0].name+' → '+destination.name});
  }
  return {busLegs,busRoutes};
}

let south:Promise<{legs:Network['legs'];network:BusNetwork}>|undefined;
export async function loadBusNetwork(southOnly=false){
  const base=south??=loadNetwork(true).then(async data=>({legs:data.legs,network:await decode(data)}))
    .catch(error=>{south=undefined;throw error;});
  if(southOnly)return (await base).network;
  const [{legs,network},rest]=await Promise.all([base,loadNetwork(false)]);
  return decode({legs:legs.concat(rest.legs),routes:rest.routes},network);
}

