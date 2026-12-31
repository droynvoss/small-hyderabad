import * as T from 'three';
import type { RailDisplay } from './rail-display';
import { buffer, conformSurface, flatMesh, strip, visitStrip } from './map-geometry';
import type { SurfaceBatch } from './regional-surface-preparation';
import type { TerrainField } from './terrain';
import { crossesNeredmetRailBridge, neredmetRailBridgeLift } from './rk-puram';

type RailPath={p:number[][]};
export type RailwayPath=RailPath&{kind:'track'|'route';start:number;source:RailPath};
type RailwayBands={width:number;lift:number;color:string;lit?:boolean}[];

const mappedTrack:RailwayBands=[{width:.29,lift:.145,color:'#7a8180'}];
const routeBands:RailwayBands=[
  {width:.95,lift:.08,color:'#a5a9ab'},
  {width:.62,lift:.11,color:'#666d70'},
  {width:.24,lift:.132,color:'#9d8c75'},
];

export function railwayHighlightBands(width:number,near:boolean):RailwayBands {
  return [
    {width:width*1.48,lift:near?.065:.22,color:'#f9fcf6',lit:false},
    {width,lift:near?.127:.295,color:'#755478',lit:false},
  ];
}

export function batchRailways(mapped:RailPath[],routes:RailPath[],[low,high]:readonly[number,number],
  cellSize=650,sectionLength=360) {
  const batches=new Map<string,SurfaceBatch<RailwayPath>>();
  const group=(p:number[][],kind:RailwayPath['kind'],start:number,source:RailPath)=>{
    const middle=p[Math.floor(p.length/2)],key=`${Math.floor(middle[0]/cellSize)}:${Math.floor(middle[1]/cellSize)}`;
    let batch=batches.get(key);
    if(!batch)batches.set(key,batch={features:[],bounds:new T.Box3()});
    batch.features.push({p,kind,start,source});
    const {min,max}=batch.bounds;
    for(const [x,z] of p){
      min.x=Math.min(min.x,x-8);max.x=Math.max(max.x,x+8);
      min.z=Math.min(min.z,z-8);max.z=Math.max(max.z,z+8);
    }
    min.y=low-1;max.y=high+1;
  };
  const add=(path:RailPath,kind:RailwayPath['kind'])=>{
    if(path.p.length<2)return;
    let section=[path.p[0]],length=0,start=0;
    for(let i=1;i<path.p.length;i++){
      const [x,z]=path.p[i-1],b=path.p[i],leg=Math.hypot(b[0]-x,b[1]-z);
      let used=0;
      while(length+leg-used>sectionLength){
        used+=sectionLength-length;
        const split=[T.MathUtils.lerp(x,b[0],used/leg),T.MathUtils.lerp(z,b[1],used/leg)];
        section.push(split);
        group(section,kind,start,path);
        start+=sectionLength;
        section=[split];
        length=0;
      }
      length+=leg-used;
      section.push(b);
    }
    group(section,kind,start,path);
  };
  for(const path of mapped)add(path,'track');
  for(const path of routes)add(path,'route');
  return [...batches.values()];
}

export function* buildRailwaySurfaces(paths:RailwayPath[],group:T.Group,terrain:TerrainField,override?:RailwayBands,display?:RailDisplay) {
  const materialBatches=new Map<RailwayBands[number],number[]>();
  const ground=(x:number,z:number)=>terrain.sampleSurface(x,z)+neredmetRailBridgeLift(x,z);
  const grids=terrain.surfaceGrids;
  for(const {p,kind} of paths){
    const maxSegment=crossesNeredmetRailBridge(p)?.75:8;
    for(const band of override??(kind==='track'?mappedTrack:routeBands)){
      let positions=materialBatches.get(band);
      if(!positions)materialBatches.set(band,positions=[]);
      const stripTriangles:number[]=[];
      strip(stripTriangles,p,band.width,band.lift,{maxSegment});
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
  // Publish only on generator completion. An interrupted batch is disposed
  // before reaching here. Index one band per line, not every painted stripe.
  if(display){
    const mapped=group.children.find(mesh=>mesh.name==='mapped-railway-track'||mesh.name==='railway-highlight');
    const routes=group.children.find(mesh=>mesh.name==='railway-route-track');
    for(const {kind,p} of paths){
      const mesh=kind==='track'?mapped:routes;
      if(mesh instanceof T.Mesh)display.add(mesh,p);
    }
  }
}

const trackWidth=.50,trackLift=.164,sleeperSpacing=.067;
const railGauge=.1676;

export function createRailwayDetailTexture() {
  const width=128,height=32,pixels=new Uint8Array(width*height*4);
  for(let row=0;row<height;row++)for(let col=0;col<width;col++){
    const u=(col+.5)/width,v=(row+.5)/height,side=Math.abs(u-.5);
    const grain=((col*43+row*127+col*row*17)%41)-20;
    const ballast=122+grain-side*25;
    const sleeper=side<.31&&Math.abs(v-.5)<.20;
    const fromRail=Math.abs(side-railGauge/(2*trackWidth));
    const rail=fromRail<.031;
    const ties=sleeper?[157+grain*.22,151+grain*.22,136+grain*.22]:[ballast+8,ballast+4,ballast-4];
    const tint=rail?(fromRail<.016?[214,215,208]:[164,168,166]):fromRail<.046?[79,81,76]:ties;
    const pixel=(row*width+col)*4;
    pixels.set([...tint,255],pixel);
  }
  const texture=new T.DataTexture(pixels,width,height);
  texture.name='Ballast, concrete sleepers and broad-gauge railheads';
  texture.colorSpace=T.SRGBColorSpace;
  texture.wrapT=T.RepeatWrapping;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.magFilter=T.LinearFilter;
  texture.generateMipmaps=true;
  texture.anisotropy=4;
  texture.needsUpdate=true;
  return texture;
}

export function* buildRailwayDetail(paths:RailwayPath[],group:T.Group,terrain:TerrainField,texture:T.Texture) {
  const positions:number[]=[],uvs:number[]=[];
  const ground=(x:number,z:number)=>terrain.sampleSurface(x,z)+neredmetRailBridgeLift(x,z);
  const grids=terrain.surfaceGrids;

  // Terrain clipping adds vertices. Interpolate their UVs in the original triangle
  // so the two rails and the sleeper interval stay aligned across terrain tiles.
  const triangle=(a:number[],b:number[],c:number[],side:[number,number,number],from:number,to:number)=>{
    const abx=b[0]-a[0],abz=b[2]-a[2],acx=c[0]-a[0],acz=c[2]-a[2];
    const determinant=abx*acz-abz*acx;
    if(Math.abs(determinant)<1e-8)return;
    for(const grid of grids){
      const shaped=conformSurface([...a,...b,...c],ground,grid);
      for(let i=0;i<shaped.length;i+=3){
        const x=shaped[i]-a[0],z=shaped[i+2]-a[2];
        const u=(x*acz-z*acx)/determinant,v=(abx*z-abz*x)/determinant;
        const forward=side[1]===side[0]?u+v:u;
        uvs.push(side[0]+(side[1]-side[0])*u+(side[2]-side[0])*v,from+(to-from)*forward);
        positions.push(shaped[i],shaped[i+1],shaped[i+2]);
      }
    }
  };
  for(const {p,start} of paths){
    let station=start/sleeperSpacing;
    visitStrip(p,trackWidth,trackLift,{maxSegment:crossesNeredmetRailBridge(p)?.75:7},(left,right,endLeft,endRight)=>{
      const next=station+.5*Math.hypot(endLeft[0]+endRight[0]-left[0]-right[0],
        endLeft[2]+endRight[2]-left[2]-right[2])/sleeperSpacing;
      triangle(left,endLeft,endRight,[0,0,1],station,next);
      triangle(left,endRight,right,[0,1,1],station,next);
      station=next;
    });
    yield;
  }
  if(!positions.length)return;
  const geometry=buffer(positions).setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({map:texture,roughness:1}));
  mesh.name='Mainline rail and sleeper detail';
  group.add(mesh);
}
