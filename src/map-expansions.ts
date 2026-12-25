import { pointInPolygon, project, unproject } from './geo.mjs';
import type { Place } from './places';
import westLayout from './west-map-layout.json';

export type ExpansionId = 'reservoirs' | 'ramoji' | 'iit-hyderabad';
export type MapBounds = [number, number, number, number];
type Coordinate = [number, number];
export type Expansion = {id:ExpansionId; bounds:MapBounds; opening:Coordinate[]; feather:number; extendsTerrain?:boolean};

function outline(points:Coordinate[]) {
  return points.map(([lon,lat])=>project(lon,lat) as Coordinate);
}

function bounds(west:number,south:number,east:number,north:number):MapBounds {
  return [...project(west,north),...project(east,south)] as MapBounds;
}

export const westPaintBounds=bounds(...westLayout.paintBounds as [number,number,number,number]);
export const iitCampusBounds=bounds(78.103,17.565,78.145,17.621);

export const expansions:Expansion[]=[
  {
    id:'reservoirs',
    feather:2.25,
    bounds:bounds(78.224,17.263,78.428,17.423),
    // Inset from the road survey with room around the complete shorelines.
    opening:outline([[78.2463,17.3923],[78.2509,17.3857],[78.2493,17.3792],[78.2539,17.3735],
      [78.2539,17.346],[78.2766,17.3393],[78.3022,17.3225],[78.3047,17.3176],
      [78.3072,17.2898],[78.3321,17.2881],[78.3368,17.2808],[78.3421,17.2789],
      // Follow the Kothwalguda approach around Escape Water Park within the
      // same feathered reservoir outline. No separate cutout in the clouds.
      [78.3532,17.2779],[78.3579,17.2738],[78.3624,17.2686],[78.3697,17.2669],
      [78.3753,17.2694],[78.3806,17.2781],[78.3878,17.2874],
      [78.3981,17.3174],[78.3962,17.4082],[78.3644,17.4186],[78.3041,17.4186],
      [78.2815,17.4089],[78.2539,17.4049],[78.2532,17.4022],[78.2485,17.4000],[78.2461,17.3963]]),
  },
  {
    id:'ramoji',
    feather:4.2,
    bounds:bounds(78.593,17.217,78.713,17.334),
    opening:outline([[78.587,17.352],[78.622,17.343],[78.653,17.334],[78.694,17.332],
      [78.706,17.301],[78.704,17.245],[78.697,17.220],[78.659,17.214],
      [78.621,17.239],[78.613,17.284],[78.585,17.310]]),
  },
  {
    id:'iit-hyderabad',
    feather:4.3,
    bounds:bounds(...westLayout.bounds as [number,number,number,number]),
    opening:outline(westLayout.opening as Coordinate[]),
    extendsTerrain:true,
  },
];

export function expansionAt(x:number,z:number) {
  return expansions.find(({bounds:[west,north,east,south]})=>x>=west&&x<=east&&z>=north&&z<=south);
}

export function inExpansion(x:number,z:number) {
  return expansions.some(({opening})=>pointInPolygon(x,z,opening));
}

const reservoirBounds:Record<string,MapBounds>={
  'osman-sagar':[-2268.24,63.1,-1496.21,611.39],
  'himayat-sagar':[-1410.57,666.5,-955.02,1372.25],
};

export function reservoirSpan(id:string,aspect:number,azimuth:number,polar:number) {
  const extent=reservoirBounds[id];
  if(!extent)return 0;
  const [west,north,east,south]=extent;
  const w=east-west,h=south-north,c=Math.abs(Math.cos(azimuth)),s=Math.abs(Math.sin(azimuth));
  return Math.max((w*c+h*s)*1.12/Math.max(.2,aspect),(w*s+h*c)*Math.cos(polar)*1.27);
}

export const ramojiLondonPosition:Coordinate=[2276.35,1753.73];
const [londonLon,londonLat]=unproject(...ramojiLondonPosition);

export const expansionEntrances:Place[]=[
  {id:'osman-sagar',name:'Osman Sagar',category:'Gandipet · Reservoir',lat:17.37470,lon:78.28776,span:690,angle:-.73,
    description:'',fact:'Osman Sagar is the reservoir formed by damming the Musi at Gandipet.',
    aliases:['Gandipet Lake','Osmansagar','Gandipet']},
  {id:'himayat-sagar',name:'Himayat Sagar',category:'Himayat Sagar · Reservoir',lat:17.31343,lon:78.35362,span:750,angle:.65,
    description:'',fact:'This reservoir on the Esi is one of Hyderabad’s twin historic reservoirs.',
    aliases:['Himayatsagar','Himayat Sagar Lake']},
  {id:'iit-hyderabad',name:'IIT Hyderabad',category:'Kandi · Campus',lat:17.59401,lon:78.12338,labelSpan:17000,span:64,angle:.26,
    description:'',fact:'The campus at Kandi brings together academic buildings, research facilities, student housing, and sports grounds.',
    aliases:['IITH','Indian Institute of Technology Hyderabad','IIT H campus','Kandi IIT']},
  {id:'gitam-hyderabad',name:'GITAM Hyderabad',category:'Rudraram · Campus',lat:17.55045,lon:78.16583,labelSpan:1850,span:126,angle:-.68,lift:3,
    description:'',fact:'The Rudraram campus brings together a curved academic complex, the Knowledge Resource Center, separate residence blocks and sports grounds.',
    aliases:['GITAM University','Gandhi Institute of Technology and Management','GITAM Rudraram']},
  {id:'ramoji-film-city',name:'Ramoji Film City',category:'Abdullapurmet · Film studios',lat:17.2508,lon:78.6825,span:410,
    description:'',fact:'The working studio complex also offers guided tours through film sets and gardens.',
    aliases:['RFC','Ramoji','Ramoji Studios']},
  {id:'ramoji-london-street',name:'London Street',category:'Ramoji Film City · European street set',
    lat:londonLat,lon:londonLon,span:36,angle:.72,description:'',
    fact:'The crescent of European-style facades sits southwest of the Airport Set. Its screen fronts face the curved street, with simpler service elevations behind them.',
    aliases:['European Street','Foreign Street','Paris Street','Princess Street','London Street Ramoji Film City']},
];

const entranceIds=new Set(expansionEntrances.map(place=>place.id));
const placeLoaders={
  reservoirs:()=>import('./lakes-places').then(module=>module.lakeExpansionPlaces),
  ramoji:()=>import('./ramoji-places').then(module=>module.ramojiPlaces),
  'iit-hyderabad':()=>Promise.all([import('./iit-hyderabad-places'),import('./nh65-places')])
    .then(([campus,corridor])=>[...campus.iitHyderabadPlaces,...corridor.nh65Places]),
};

export async function loadExpansionPlaces(id:ExpansionId) {
  return (await placeLoaders[id]()).filter(place=>!entranceIds.has(place.id));
}
