import * as T from 'three';
import { conformSurface, flatMesh, strip } from './map-geometry';
import type { SurfaceBatch } from './regional-surface-preparation';
import type { TerrainField } from './terrain';

type RailPath={p:number[][]};
export type RailwayPath=RailPath&{kind:'track'|'route'};
type RailwayBands={width:number;lift:number;color:string;lit?:boolean}[];

const mappedTrack:RailwayBands=[{width:.29,lift:.145,color:'#7a8180'}];
const routeBands:RailwayBands=[
  {width:.95,lift:.08,color:'#a5a9ab'},
  {width:.62,lift:.11,color:'#666d70'},
  {width:.24,lift:.132,color:'#9d8c75'},
];

export function railwayHighlightBands(width:number):RailwayBands {
  return [
    {width:width*1.54,lift:.22,color:'#f9fcf6',lit:false},
    {width,lift:.295,color:'#755478',lit:false},
  ];
}

export function batchRailways(mapped:RailPath[],routes:RailPath[],[low,high]:readonly[number,number]) {
  const batches=new Map<string,SurfaceBatch<RailwayPath>>();
  const group=(p:number[][],kind:RailwayPath['kind'])=>{
    const middle=p[Math.floor(p.length/2)],key=`${Math.floor(middle[0]/650)}:${Math.floor(middle[1]/650)}`;
    let batch=batches.get(key);
    if(!batch)batches.set(key,batch={features:[],bounds:new T.Box3()});
    batch.features.push({p,kind});
    const {min,max}=batch.bounds;
    for(const [x,z] of p){
      min.x=Math.min(min.x,x-8);max.x=Math.max(max.x,x+8);
      min.z=Math.min(min.z,z-8);max.z=Math.max(max.z,z+8);
    }
    min.y=low-1;max.y=high+1;
  };
  const add=(path:RailPath,kind:RailwayPath['kind'])=>{
    if(path.p.length<2)return;
    let section=[path.p[0]],length=0;
    for(let i=1;i<path.p.length;i++){
      const a=path.p[i-1],b=path.p[i],leg=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(length+leg>360&&leg>.01){
        const midpoint=[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
        section.push(midpoint);
        group(section,kind);
        section=[midpoint];
        length=leg*.5;
      }else length+=leg;
      section.push(b);
    }
    group(section,kind);
  };
  for(const path of mapped)add(path,'track');
  for(const path of routes)add(path,'route');
  return [...batches.values()];
}

export function* buildRailwaySurfaces(paths:RailwayPath[],group:T.Group,terrain:TerrainField,override?:RailwayBands) {
  const materialBatches=new Map<RailwayBands[number],number[]>();
  const ground=(x:number,z:number)=>terrain.sampleSurface(x,z);
  const grids=terrain.surfaceGrids;
  for(const {p,kind} of paths){
    for(const band of override??(kind==='track'?mappedTrack:routeBands)){
      let positions=materialBatches.get(band);
      if(!positions)materialBatches.set(band,positions=[]);
      const stripTriangles:number[]=[];
      strip(stripTriangles,p,band.width,band.lift,{maxSegment:8});
      for(const grid of grids){
        const surface=conformSurface(stripTriangles,ground,grid);
        for(const vertex of surface)positions.push(vertex);
      }
      yield;
    }
  }
  for(const [band,positions] of materialBatches){
    if(!positions.length)continue;
    const mesh=flatMesh(positions,band.color,band.lit);
    mesh.name=override?'railway-highlight':mappedTrack.includes(band)?'mapped-railway-track':'railway-route-track';
    group.add(mesh);
    yield;
  }
}
