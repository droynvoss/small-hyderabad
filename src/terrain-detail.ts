import * as T from 'three';
import { conformSurface, flatMesh, polygon, strip } from './map-geometry';
import { applyIllustratedMaterial } from './illustrated-material';
import type { MapPolygon, Road } from './region';
import type { TerrainField } from './terrain';

const paints:Record<string,string> = {
  apron:'#a6aaa3', sand:'#ddc5a0', pitch:'#8aac8c',
};
const order=['golf_course','meadow','scrub','bare_rock','grass','park','garden','cemetery','forest','wood','pitch','sand','apron'];

function surfaceLayer(batches:Map<string,number[]>,terrain:TerrainField) {
  const group=new T.Group(),grid={bounds:terrain.bounds,segments:terrain.surfaceSegments};
  for(const [color,positions] of batches)if(positions.length){
    const paint=flatMesh(conformSurface(positions,(x,z)=>terrain.sampleSurface(x,z),grid),color);
    if(paint.material instanceof T.MeshStandardMaterial)applyIllustratedMaterial(paint.material,.91);
    group.add(paint);
  }
  return group;
}

export function drawLocalLand(features:MapPolygon[],terrain:TerrainField) {
  // Vegetation and exposed rock are feathered in the terrain atlas.
  const batches=new Map<string,number[]>();
  for(const area of features){
    const kind=area.k??'',color=paints[kind];
    if(!color||area.line||area.p.length<3)continue;
    const xs=area.p.map(([x])=>x),zs=area.p.map(([,z])=>z);
    if(Math.max(...xs)-Math.min(...xs)>180||Math.max(...zs)-Math.min(...zs)>180)continue;
    let positions=batches.get(color);
    if(!positions)batches.set(color,positions=[]);
    polygon(positions,area.p,.004+order.indexOf(kind)*.0015,area.holes);
  }
  const detail=surfaceLayer(batches,terrain);
  detail.name='Vector land cover';
  return detail;
}

/** Secondary airfields use the same mapped vector treatment as streets, at every zoom. */
export function drawSecondaryAirfields(roads:Road[],terrain:TerrainField,builtIn:[number,number,number][]) {
  const runway:number[]=[],taxi:number[]=[],edge:number[]=[],markings:number[]=[];
  for(const road of roads){
    if(road.k!=='runway'&&road.k!=='taxiway')continue;
    if(road.p.length<2||builtIn.some(([x,z,r])=>road.p.every(p=>Math.hypot(p[0]-x,p[1]-z)<r)))continue;
    if(road.k==='taxiway'){
      // The secondary field includes closed pavement outlines as well as
      // centre lines. Stroking the former draws hollow rectangular loops.
      const first=road.p[0],last=road.p.at(-1)!;
      if(road.p.length>3&&first[0]===last[0]&&first[1]===last[1])polygon(taxi,road.p,.062,road.holes);
      else strip(taxi,road.p,1.24,.064,{maxSegment:4});
      continue;
    }
    const a=road.p[0],b=road.p.at(-1)!,length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(length<5)continue;
    const width=length>135?4.2:2.45,dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
    const stroke=(distance:number,side=0)=>[a[0]+dx*distance-dz*side,a[1]+dz*distance+dx*side];
    strip(edge,road.p,width+.62,.158,{maxSegment:5});
    strip(runway,road.p,width,.174,{maxSegment:5});
    for(const side of [-1,1]){
      const offset=side*width*.43;
      strip(markings,[stroke(3,offset),stroke(length-3,offset)],.069,.185,{maxSegment:4});
    }
    for(let along=7;along<length-7;along+=6.2)
      strip(markings,[stroke(along),stroke(Math.min(length-5,along+3.1))],.085,.186);
  }
  return surfaceLayer(new Map([['#989d8e',edge],['#8f9794',taxi],['#777d7b',runway],['#e1e1d1',markings]]),terrain);
}
