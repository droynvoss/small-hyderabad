import { batchBounds, batchNormals, compactSurface } from './batch-geometry';
import { filmNagarStairs, raisedWalk } from './raised-walk';
import { saidabadFasciaGap } from './saidabad-roads.mjs';
import * as T from 'three';
import type { MapPolygon, Road } from './region';
import { isMainRoad, pavementWidth, roadJunctions, smoothRoad, uniqueRoadEdges } from './road-layout.mjs';
import { gachibowliPiers, gachibowliWidthAt, isGachibowliDeck } from './gachibowli-junction.mjs';
import { flyoverWidthAt } from './hyderabad-flyovers.mjs';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { pointInPolygon } from './geo.mjs';
import { isCharminarPlazaRoad, replacedMarketRoad } from './charminar-pedestrian.mjs';
import { medianPiers } from './flyover-furniture';
import { artDistricts, cityPigment, districtAt, districtWeight, roadPigmentKind } from './district-art-palette';
import { applyIllustratedMaterial } from './illustrated-material';
import { applyFootway, applyRoadFinish } from './road-finish';
import { channelWidth, linkWaterBodies } from './water-joins';
import { applyWaterWash } from './district-water';
import { uppugudaChannel } from './lane-heritage-places';
import { lakeColors,waterProfileFor } from './district-water-palettes';

export function buffer(positions:number[], colors?:number[]) {
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  if(colors)geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  batchNormals(geometry);batchBounds(geometry);
  return geometry;
}
export function triangle(out:number[],a:number[],b:number[],c:number[],y:number) {
  out.push(a[0],y,a[1],b[0],y,b[1],c[0],y,c[1]);
}
function quadTurn(a:number[],b:number[],c:number[]) {
  return (b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);
}
function convexQuad(out:number[],[a,b,c,d]:number[][],y:number) {
  const direction=Math.sign(quadTurn(a,b,c));
  if(!direction||!(quadTurn(b,c,d)*direction>0&&quadTurn(c,d,a)*direction>0&&quadTurn(d,a,b)*direction>0))return false;
  if(direction>0){triangle(out,a,c,b,y);triangle(out,a,d,c,y);}
  else{triangle(out,a,b,c,y);triangle(out,a,c,d,y);}
  return true;
}
export function polygon(out:number[],p:number[][],y:number,holes:number[][][]=[]){
  const noHoles=!holes.length;
  const rawQuad=noHoles&&(p.length===4||(p.length===5&&p[4][0]===p[0][0]&&p[4][1]===p[0][1]));
  if(rawQuad&&convexQuad(out,p,y))return true;
  const clean=(ring:number[][])=>ring.filter((a,i)=>!i||((a[0]!==ring[i-1][0]||a[1]!==ring[i-1][1])&&(i!==ring.length-1||a[0]!==ring[0][0]||a[1]!==ring[0][1])));
  const outer=clean(p);
  if(outer.length<3)return;
  if(!rawQuad&&noHoles&&outer.length===4&&convexQuad(out,outer,y))return;
  const inner=holes.map(clean).filter(ring=>ring.length>=3);
  const points=outer.concat(...inner);
  const vectors=(ring:number[][])=>ring.map(a=>new T.Vector2(a[0],a[1]));
  const indices=T.ShapeUtils.triangulateShape(vectors(outer),inner.map(vectors));
  for(const [a,b,c] of indices)triangle(out,points[a],points[c],points[b],y);
}
type ElevationAt=(x:number,z:number)=>number;
type StreetMouth=(point:number[],next:number[],radius:number,local:boolean)=>number[]|undefined;
type LinkMouth={x:number;z:number;scale:number;kind:string};
type RoadJoins={linkMouths?:WeakMap<Road,LinkMouth[]>;corners?:WeakMap<number[],number[]>};
type RoadWidths=typeof pavementWidth & RoadJoins;
type StripOptions={corners?:RoadJoins['corners'];linkMouths?:LinkMouth[];service?:boolean;mouth?:StreetMouth;elevationAt?:ElevationAt; maxSegment?:number; endPadding?:number; omitAt?:(x:number,z:number)=>boolean;
  marks?:{length:number; spacing:number};widthAt?:(x:number,z:number)=>number};
type StripStation={x:number;z:number;nx:number;nz:number};
type StripFace=(left:number[],right:number[],nextLeft:number[],nextRight:number[])=>void;

// Surveyed driveway mouths override automatic kerb fitting. Each value
// describes the adjoining street by its segment and half pavement width.
const drivewayCurbs:Record<string,number[]>={
  '-1021.76,-397.76':[-1022.61,-398.12,-1019.16,-396.78,.54],
  '-1019.81,-397.04':[-1022.61,-398.12,-1019.16,-396.78,.54],
  '-1013.19,-394.93':[-1019.16,-396.78,-1012.52,-394.74,.54],
  '-1012.17,-394.66':[-1012.52,-394.74,-1000,-391.89,.54],
  '-1008.16,-420.19':[-1005.11,-419.23,-1009.44,-420.69,.435],
  '-1006.03,-419.52':[-1005.11,-419.23,-1009.44,-420.69,.435],
  '-1016.38,-422.59':[-1016.38,-422.59,-1009.44,-420.69,.435],
  '-1379.06,-205.59':[-1380.4,-206.44,-1370.31,-200,.36],
  '-1371.6,-199.51':[-1365.15,-195.5,-1372.4,-200,.36],
  '-1364.14,-194.93':[-1350.04,-186.9,-1365.15,-195.5,.36],
  '-1359.53,-192.3':[-1350.04,-186.9,-1365.15,-195.5,.36],
  '-1351.68,-187.83':[-1350.04,-186.9,-1365.15,-195.5,.36],
  '-933.51,-437.74':[-933.6,-431.67,-933.47,-438.79,.54],
  '-933.38,-439.68':[-933.47,-438.79,-930.91,-456.68,.54],
  '-933.51,-436.38':[-933.6,-431.67,-933.47,-438.79,.54],
};
function meetCurb(station:StripStation,point:number[],next:number[],options:StripOptions,radius:number){
  const curb=(options.service&&drivewayCurbs[point.join(',')])||options.mouth?.(point,next,radius,!!options.service);
  if(!curb)return;
  const [x,z,a,b,r]=curb,dx=next[0]-point[0],dz=next[1]-point[1];
  const length=Math.hypot(a-x,b-z),nx=(z-b)/length,nz=(a-x)/length;
  const approach=dx*nx+dz*nz;
  if(Math.abs(approach)<=r)return;
  // Intersect both edges with the curb, including at oblique junctions.
  const advance=(Math.sign(approach)*r-(station.x-x)*nx-(station.z-z)*nz)/approach;
  const skew=(station.nx*nx+station.nz*nz)/approach;
  station.x+=dx*advance;station.z+=dz*advance;
  station.nx-=dx*skew;station.nz-=dz*skew;
}

function stripStations(points:number[][],radius:number,padding:number):StripStation[] {
  const unique=points.filter((point,index)=>index===0 || Math.hypot(point[0]-points[index-1][0],point[1]-points[index-1][1])>.001);
  if(unique.length<2)return [];
  const first=unique[0],last=unique.at(-1)!;
  const closed=unique.length>3&&first[0]===last[0]&&first[1]===last[1];
  const directions=unique.slice(1).map((point,index)=>{
    const dx=point[0]-unique[index][0],dz=point[1]-unique[index][1];
    const length=Math.hypot(dx,dz);
    return {dx:dx/length,dz:dz/length,length};
  });
  return unique.map(([x,z],index)=>{
    const next=directions[index]??directions[closed?0:directions.length-1];
    const previous=directions[index-1]??(closed?directions.at(-1)!:next);
    const nx=-previous.dz-next.dz,nz=previous.dx+next.dx;
    const sum=Math.hypot(nx,nz);
    const dot=previous.dx*next.dx+previous.dz*next.dz;
    const miter=Math.min(1.65*radius,2*radius/Math.max(.01,sum));
    const endpoint=!closed&&(index===0||index===unique.length-1);
    const shift=endpoint?Math.min(next.length*.25,padding)*(index===0?-1:1):0;
    // Bounded joins keep a sharp curve from spilling into the neighbouring lane.
    return {x:x+next.dx*shift,z:z+next.dz*shift,
      nx:dot>-.985?nx/sum*miter:-previous.dz*radius,
      nz:dot>-.985?nz/sum*miter:previous.dx*radius};
  });
}

// The face callback reads four borrowed vertices before the next face is sampled.
export function visitStrip(points:number[][],width:number,y:number,options:StripOptions,face:StripFace) {
  const {elevationAt,maxSegment=Infinity,endPadding=0,omitAt,marks,widthAt}=options;
  const stations=stripStations(points,width*.5,endPadding);
  if(options.corners&&stations.length){
    for(const index of [0,-1]){
      const point=points.at(index)!,corner=options.corners.get(point);
      if(!corner)continue;
      const end=stations.at(index)!;
      const scale=(end.nx*corner[0]+end.nz*corner[1]<0?-.5:.5)*width;
      end.x=point[0];end.z=point[1];
      end.nx=corner[0]*scale;end.nz=corner[1]*scale;
    }
  }
  if((options.service||options.mouth)&&stations.length>1&&
      (points[0][0]!==points.at(-1)![0]||points[0][1]!==points.at(-1)![1])){
    meetCurb(stations[0],points[0],points[1],options,width/2);
    meetCurb(stations.at(-1)!,points.at(-1)!,points.at(-2)!,options,width/2);
  }
  const totalLength=marks?stations.reduce((length,b,i)=>i?length+Math.hypot(b.x-stations[i-1].x,b.z-stations[i-1].z):0,0):0;
  let travelled=0;
  let left=[0,0,0],right=[0,0,0],nextLeft=[0,0,0],nextRight=[0,0,0];
  for(let index=1;index<stations.length;index++){
    const a=stations[index-1],b=stations[index];
    const length=Math.hypot(b.x-a.x,b.z-a.z);
    if(length<.001)continue;
    const at=(t:number,side:number,vertex:number[])=>{
      const centerX=T.MathUtils.lerp(a.x,b.x,t),centerZ=T.MathUtils.lerp(a.z,b.z,t);
      const scale=side*(widthAt?.(centerX,centerZ)??1);
      const x=centerX+scale*T.MathUtils.lerp(a.nx,b.nx,t);
      const z=centerZ+scale*T.MathUtils.lerp(a.nz,b.nz,t);
      vertex[0]=x;
      vertex[1]=y+(elevationAt?.(x,z)??0);
      vertex[2]=z;
    };
    // Consecutive faces within this segment share their sampled edge.
    let previousAt=-1;
    const emit=(from:number,to:number)=>{
      if(from!==previousAt){
        at(from,1,left);
        at(from,-1,right);
      }
      at(to,1,nextLeft);
      at(to,-1,nextRight);
      face(left,right,nextLeft,nextRight);
      previousAt=to;
      const spareLeft=left,spareRight=right;
      left=nextLeft;
      right=nextRight;
      nextLeft=spareLeft;
      nextRight=spareRight;
    };
    const hidden=(t:number)=>omitAt?.(T.MathUtils.lerp(a.x,b.x,t),T.MathUtils.lerp(a.z,b.z,t))??false;
    const clip=(from:number,to:number,startHidden:boolean,endHidden:boolean)=>{
      if(startHidden===endHidden){if(!startHidden)emit(from,to);return;}
      let min=from,max=to;
      for(let step=0;step<8;step++){
        const middle=(min+max)*.5;
        if(hidden(middle)===startHidden)min=middle;else max=middle;
      }
      const cut=(min+max)*.5;
      if(startHidden)emit(cut,to);else emit(from,cut);
    };
    const drawPart=(from:number,to:number)=>{
      if(!omitAt){emit(from,to);return;}
      // Test the midpoint too when a replacement structure begins and ends in the same interval.
      const middle=(from+to)*.5;
      const startHidden=hidden(from),middleHidden=hidden(middle),endHidden=hidden(to);
      if(startHidden===middleHidden&&middleHidden===endHidden){
        if(!middleHidden)emit(from,to);
      }else{
        clip(from,middle,startHidden,middleHidden);clip(middle,to,middleHidden,endHidden);
      }
    };
    if(marks){
      const end=travelled+length;
      const clearance=Math.min(.26,totalLength*.15);
      for(let d=Math.floor(travelled/marks.spacing)*marks.spacing;d<end;d+=marks.spacing){
        const from=Math.max(d,travelled,clearance),to=Math.min(d+marks.length,end,totalLength-clearance);
        if(to-from>.015)drawPart((from-travelled)/length,(to-travelled)/length);
      }
    }else{
      const count=Math.max(1,Math.ceil(length/maxSegment));
      for(let part=0;part<count;part++)drawPart(part/count,(part+1)/count);
    }
    travelled+=length;
  }
}
export function strip(out:number[],points:number[][],width:number,y:number,options:StripOptions={}) {
  visitStrip(points,width,y,options,(left,right,nextLeft,nextRight)=>{
    out.push(...left,...nextLeft,...nextRight,...left,...nextRight,...right);
  });
}
export function flatMesh(out:number[],color:string,lit=true) {
  const material=lit?new T.MeshStandardMaterial({color,roughness:1,side:T.DoubleSide}):new T.MeshBasicMaterial({color,side:T.DoubleSide});
  return new T.Mesh(buffer(out),material);
}

const farmTones=['#828f76','#839278','#8d977f','#929e87'];
export function landStyle(feature:MapPolygon):[string,number] {
  const x=feature.p[0]?.[0]??0,z=feature.p[0]?.[1]??0;
  const variant=Math.floor(Math.abs(x*77+z*41))%4;
  switch(feature.k){
    case 'residential':return ['#a4a9a5',.013];
    case 'industrial':case 'commercial':return ['#9c9d99',.016];
    case 'farmland':case 'orchard':return [farmTones[variant],.014];
    case 'forest':case 'wood':return ['#4f8054',.023];
    case 'park':case 'garden':case 'nature_reserve':return ['#63905c',.025];
    case 'golf_course':case 'pitch':return ['#74936e',.026];
    case 'aerodrome':return ['#8b9b82',.018];
    case 'apron':return ['#8f9294',.035];
    default:return ['#97a190',.019];
  }
}
export function drawLand(features:MapPolygon[],parent:T.Group,override=0) {
  const batches=new Map<string,number[]>();
  for(const feature of features) {
    const [color,level]=landStyle(feature);
    if(!batches.has(color))batches.set(color,[]);
    polygon(batches.get(color)!,feature.p,level+override,feature.holes);
  }
  for(const [color,points] of batches)if(points.length)parent.add(flatMesh(points,color));
}

const roadPaint:Record<string,{width:number;priority:number;color:string}>={
  runway:{width:4.5,priority:4,color:'#737c82'},
  taxiway:{width:1.65,priority:2,color:'#778084'},
  motorway:{width:1.42,priority:4,color:'#6c747a'},
  trunk:{width:1.12,priority:4,color:'#6c747a'},
  primary:{width:1.08,priority:3,color:'#777f83'},
  secondary:{width:.87,priority:3,color:'#848b8c'},
  tertiary:{width:.72,priority:2,color:'#909796'},
  residential:{width:.54,priority:1,color:'#a1a6a2'},
  service:{width:.41,priority:1,color:'#a6aba5'},
  footway:{width:.18,priority:0,color:'#acb1a6'},
  cycleway:{width:.24,priority:0,color:'#9da99d'},
  path:{width:.17,priority:0,color:'#a8aea0'},
  track:{width:.25,priority:0,color:'#ab987e'},
};

// The same surface is sampled at the centre, axles and sides of every car.
const roadLifts=new Map<string,number>();
for(const [kind,{priority}] of Object.entries(roadPaint)){
  const lift=.094+priority*.008;
  roadLifts.set(kind,lift);
  roadLifts.set(kind+'_link',lift);
}
const residentialLift=roadLifts.get('residential')!;
export function roadSurfaceLift(road:{k?:string}) {
  return roadLifts.get(road.k??'residential')??residentialLift;
}

export type RoadDetail={streets:SiteCoverage;paths:SiteCoverage;markings:SiteCoverage};
const roadTints=new Map<string,T.Color>();


export function regionalRoadBatches(drivable:Road[],[low,high]:readonly[number,number]) {
  const group=(roads:Road[],size:number)=>{
    const cells=new Map<string,Road[]>();
    for(const road of roads){
      const [x,z]=road.p[road.p.length>>1],key=Math.floor(x/size)+','+Math.floor(z/size);
      const cell=cells.get(key);
      if(cell)cell.push(road);else cells.set(key,[road]);
    }
    return cells.values();
  };
  const regionalSize=650;
  const mainRoads=uniqueRoadEdges(drivable.filter(isMainRoad)) as Road[];
  const batches=[...group(mainRoads,regionalSize)].flatMap(roads=>roads.length>400
    ?[...group(roads,regionalSize/2)]:[roads]);
  return batches.map(roads=>{
    const bounds=new T.Box3(),{min,max}=bounds;
    for(const road of roads){
      const pad=pavementWidth(road)+.2;
      for(const [u,v] of road.p){
        min.x=Math.min(min.x,u-pad);max.x=Math.max(max.x,u+pad);
        min.z=Math.min(min.z,v-pad);max.z=Math.max(max.z,v+pad);
      }
      // Include raised decks, embankments and the surveyed underpass in the culling envelope.
      min.y=Math.min(min.y,low-2);max.y=Math.max(max.y,high+3+Math.max(0,road.y??0)*.54);
    }
    return {roads,bounds};
  });
}

// A fork can span regional batches. Only compare arms meeting at a
// surveyed vertex on the same deck, never roads crossing underneath.
export function flyoverForks(roads:Road[],widthOf=pavementWidth){
  const ends=new Map<string,Road[]>();
  const key=(road:Road,p:number[])=>road.y+':'+p[0]+','+p[1];
  for(const road of roads){
    if(!road.y||road.y<0||!isMainRoad(road)||road.p.length<2)continue;
    for(const p of [road.p[0],road.p.at(-1)!]){
      const id=key(road,p),arms=ends.get(id);
      if(arms)arms.push(road);else ends.set(id,[road]);
    }
  }
  for(const [id,arms] of ends)if(arms.length<3)ends.delete(id);
  return (road:Road)=>{
    const edges:{x:number;z:number;dx:number;dz:number;length:number;r:number}[]=[];
    for(const p of [road.p[0],road.p.at(-1)!]){
      const arms=ends.get(key(road,p));
      if(!arms)continue;
      for(const arm of arms){
        if(arm.p[0]===road.p[0]&&arm.p.at(-1)===road.p.at(-1))continue;
        const line=smoothRoad(arm.p,pavementWidth(arm));
        if(line[0][0]!==p[0]||line[0][1]!==p[1])line.reverse();
        let distance=0;
        for(let j=1;j<line.length&&distance<16;j++){
          const [x,z]=line[j-1],dx=line[j][0]-x,dz=line[j][1]-z,length=Math.hypot(dx,dz);
          if(!length)continue;
          const r=widthOf(arm)*.5*(arm.mergeAt?flyoverWidthAt(arm,x,z):1);
          edges.push({x,z,dx:dx/length,dz:dz/length,length,r});
          distance+=length;
        }
      }
    }
    if(!edges.length)return;
    return (u:number,v:number)=>edges.some(({x,z,dx,dz,length,r})=>{
      const along=(u-x)*dx+(v-z)*dz;
      return along>=-.02&&along<=length+.02&&Math.abs((u-x)*dz-(v-z)*dx)<r-.008;
    });
  };
}

export function* drawRoads(roads:Road[],parent:T.Group,detail:RoadDetail|undefined,elevationAt?:ElevationAt,
  cutForRoad?:(road:Road)=>StripOptions['omitAt'],
  surfaceAt?:(x:number,z:number,road:Road)=>number,roadWidth:RoadWidths=pavementWidth,districtOverview=false,fineGrade?:(road:Road)=>boolean,forks?:ReturnType<typeof flyoverForks>,mouth?:StreetMouth) {
  const batches=new Map<string,{points:number[];indices:number[];colors:number[];color:string;bias:number;coverage?:SiteCoverage}>();
  const kerbs:number[]=[];
  const junction=detail&&!districtOverview?roadJunctions(roads):undefined;
  const add=(name:string,color:string,bias:number,road:Road,width:number,y:number,options:StripOptions,coverage?:SiteCoverage)=>{
    const kind=roadPigmentKind(name);
    if(kind)color=cityPigment.roads[kind];
    const paint=detail&&!districtOverview||name==='shoulder'?undefined:roadTints.get(color)??new T.Color(color);
    if(paint&&!roadTints.has(color))roadTints.set(color,paint);
    const districts=paint&&kind?artDistricts.filter(({bounds:[west,north,east,south]})=>
      road.p.some(([x,z])=>x>west&&x<east&&z>north&&z<south)):[];
    if((!detail||districtOverview)&&name!=='shoulder'){name='pavement';bias=1;}
    let batch=batches.get(name);
    if(!batch)batches.set(name,batch={points:[],indices:[],colors:[],color,bias,coverage});
    const {points,indices,colors}=batch;
    const writeColor=(vertex:number[])=>{
      if(!paint)return;
      if(options.linkMouths&&kind!=='shoulder'){
        for(const mouth of options.linkMouths){
          const d=Math.hypot(vertex[0]-mouth.x,vertex[2]-mouth.z);
          if(d>=2)continue;
          const family=roadPigmentKind(mouth.kind);
          const tone=family?cityPigment.roads[family]:roadPaint[mouth.kind].color;
          const host=roadTints.get(tone)??new T.Color(tone);
          roadTints.set(tone,host);
          const t=T.MathUtils.smoothstep(d,.55,2);
          colors.push(T.MathUtils.lerp(host.r,paint.r,t),T.MathUtils.lerp(host.g,paint.g,t),T.MathUtils.lerp(host.b,paint.b,t));
          return;
        }
      }
      if(!kind||!districts.length){colors.push(paint.r,paint.g,paint.b);return;}
      const x=vertex[0],z=vertex[2],district=districtAt(x,z,districts);
      const weight=district?districtWeight(district,x,z):0;
      const ink=district?.roads[kind]??paint;
      colors.push(
        T.MathUtils.lerp(paint.r,ink.r,weight),
        T.MathUtils.lerp(paint.g,ink.g,weight),
        T.MathUtils.lerp(paint.b,ink.b,weight),
      );
    };
    // Expand only ordinary at-grade streets. Keep the original cut
    // geometry, junction height and narrow distant shoulders intact.
    const extra=name!=='shoulder'||road.y||road.profile||road.pavement||road.k.endsWith('_link')?0:
      /^(primary|secondary|tertiary)$/.test(road.k)&&width>=pavementWidth(road)?.239:
      /^(residential|unclassified)$/.test(road.k)&&width>=pavementWidth(road)?.148:0;
    let distance=0;
    const appendEdge=(left:number[],right:number[])=>{
      if(name==='shoulder'){
        const dx=left[0]-right[0],dz=left[2]-right[2],length=Math.hypot(dx,dz);
        const scale=extra/Math.max(width,length*.8,.001);
        const u=dx*scale,v=dz*scale,r=length*.5;
        kerbs.push(u,v,r,distance,-u,-v,r,distance);
      }
      points.push(left[0],left[1],left[2],right[0],right[1],right[2]);
      writeColor(left);
      writeColor(right);
    };
    let previousLeftX=NaN,previousLeftZ=NaN,previousRightX=NaN,previousRightZ=NaN;
    visitStrip(road.p,width,y,options,(left,right,nextLeft,nextRight)=>{
      const joined=left[0]===previousLeftX&&left[2]===previousLeftZ
        &&right[0]===previousRightX&&right[2]===previousRightZ;
      if(!joined)appendEdge(left,right);
      const a=points.length/3-2;
      if(name==='shoulder')distance+=.5*Math.hypot(nextLeft[0]+nextRight[0]-left[0]-right[0],
        nextLeft[2]+nextRight[2]-left[2]-right[2]);
      appendEdge(nextLeft,nextRight);
      indices.push(a,a+2,a+3,a,a+3,a+1);
      previousLeftX=nextLeft[0];
      previousLeftZ=nextLeft[2];
      previousRightX=nextRight[0];
      previousRightZ=nextRight[2];
    });
  };
  const addFlyoverSides=(road:Road,width:number,options:StripOptions,insideFork?:((x:number,z:number)=>boolean))=>{
    const saidabad=road.profile?.startsWith('saidabad-');
    const name=saidabad?'Saidabad crash barriers':'flyover fascia',color=saidabad?'#c4b99f':'#aeb1a5';
    let batch=batches.get(name);
    if(!batch)batches.set(name,batch={points:[],indices:[],colors:[],color,bias:6,coverage:detail?.streets});
    const {points,indices}=batch;
    const wall=(a:number[],b:number[],insideA:number[],insideB:number[])=>{
      if(insideFork?.((a[0]+b[0])*.5,(a[2]+b[2])*.5))return;
      const high=(p:number[])=>p[1]-(elevationAt?.(p[0],p[2])??0)-.126;
      const lift=(p:number[])=>T.MathUtils.smoothstep(high(p),.02,.18);
      const start=lift(a),end=lift(b);
      if(start+end<.02)return;
      const top=saidabad ? .115 : .093;
      const inset=saidabad ? .10 : .07;
      const upper=(p:number[],i:number[],factor:number)=>[p[0]+(i[0]-p[0])*inset,p[1]+factor*top,p[2]+(i[2]-p[2])*inset];
      const index=points.length/3;
      points.push(a[0],a[1]-.119*start,a[2],b[0],b[1]-.119*end,b[2],
        a[0],a[1]+top*start,a[2],b[0],b[1]+top*end,b[2],...upper(a,insideA,start),...upper(b,insideB,end),
        ...upper(a,insideA,0),...upper(b,insideB,0));
      indices.push(index,index+1,index+3,index,index+3,index+2,
        index+2,index+3,index+5,index+2,index+5,index+4,
        index+4,index+5,index+7,index+4,index+7,index+6);
    };
    visitStrip(road.p,width,roadSurfaceLift(road),options,(a,b,c,d)=>{
      if(road.profile==='saidabad-deck'){
        // The center barrier spans both directions. Only the outer side
        // belongs to this pavement strip, and only the southbound side forks.
        if(road.p[0][1]>road.p.at(-1)![1]||!saidabadFasciaGap((b[0]+d[0])*.5,(b[2]+d[2])*.5,road))wall(b,d,a,c);
        return;
      }
      if(saidabad&&saidabadFasciaGap((a[0]+b[0]+c[0]+d[0])*.25,(a[2]+b[2]+c[2]+d[2])*.25,road))return;
      if(!saidabad){
        const i=points.length/3;
        for(const p of [a,b,c,d])points.push(p[0],p[1]-.117,p[2]);
        indices.push(i,i+1,i+2,i+1,i+3,i+2);
      }
      wall(a,c,b,d);
      wall(b,d,a,c);
    });
  };
  if(!detail&&elevationAt&&surfaceAt){
    const supports=roads.flatMap(road=>(gachibowliPiers(road)??medianPiers(road,parent,surfaceAt)??[]).map(([x,z,heading,span])=>{
      const base=elevationAt(x,z),deck=surfaceAt(x,z,road);
      return {x,z,heading,span,base,height:deck-base-.10};
    })).filter(({height})=>height>.17);
    if(supports.length){
      const concrete=new T.MeshStandardMaterial({color:'#9b9d95',roughness:.87});
      const columns=new T.InstancedMesh(new T.CylinderGeometry(.12,.15,1,8),concrete,supports.length);
      const caps=new T.InstancedMesh(new T.BoxGeometry(1,.095,1),concrete,supports.length);
      columns.name='Gachibowli flyover columns';caps.name='Gachibowli flyover pier caps';
      const form=new T.Object3D();
      for(const [i,{x,z,heading,span,base,height}] of supports.entries()){
        form.position.set(x,base+height*.5,z);form.scale.set(1,height,1);form.updateMatrix();
        columns.setMatrixAt(i,form.matrix);
        form.position.y=base+height;
        form.rotation.y=-heading;
        form.scale.set(.28,1,span);form.updateMatrix();
        caps.setMatrixAt(i,form.matrix);
        form.rotation.y=0;
      }
      parent.add(columns,caps);
    }
  }
  let visited=0;
  const roadsPerSlice=detail?64:12;
  for(const road of detail?uniqueRoadEdges(roads):roads){
    const centerline:Road=road.centerline??road;
    if(++visited%roadsPerSlice===0)yield;
    const kind=road.k.replace(/_link$/,'');
    const paint=roadPaint[kind]??roadPaint.residential;
    const main=isMainRoad(road);
    if(!detail&&!main)continue;
    const grade=road.y??0;
    const y=.055;
    const width=roadWidth(centerline);
    if(replacedMarketRoad(centerline)||replacedMarketRoad(road))continue;
    const pavedSquare=isCharminarPlazaRoad(road);
    const path=paint.priority===0;
    if(districtOverview&&(main||path))continue;
    const surfaceY=roadSurfaceLift(road);
    const sampleRoad:ElevationAt=(x,z)=>surfaceAt
      ?surfaceAt(x,z,centerline)-surfaceY
      :(elevationAt?.(x,z)??0)+grade*.54;
    const shaped={...road,p:smoothRoad(road.p,pavementWidth(road))};
    const bridge=grade>0&&(main||kind==='unclassified'||kind==='residential');
    const saidabad=road.profile?.startsWith('saidabad-');
    const gachibowli=isGachibowliDeck(road);
    const omitAt=cutForRoad?.(road);
    // Short residential ramps can drop half a unit within a single bend.
    // Follow the trench bed closely enough for the asphalt to cover it.
    const maxSegment=fineGrade?.(centerline)?(kind==='residential'?.28:.62):
      bridge?1.4:districtOverview&&!road.profile&&!grade&&!omitAt?5.4:detail?2.2:3.8;
    const options:StripOptions={elevationAt:sampleRoad,maxSegment,service:kind==='service'&&!grade,
      mouth:!grade&&!road.profile&&!road.pavement&&/^(service|residential|unclassified|footway|path|cycleway)$/.test(road.k)?mouth:undefined,
      endPadding:Math.min(.095,width*.14),
      widthAt:road.mergeAt?(x,z)=>flyoverWidthAt(centerline,x,z):
        centerline.profile==='rgia-departures'?(x)=>T.MathUtils.lerp(.72/.94,1,T.MathUtils.smoothstep(Math.min(x+410.29,-351.5-x),0,5)):
        centerline.profile?.startsWith('gachibowli-')?(x,z)=>gachibowliWidthAt(centerline,x,z)??1:undefined,omitAt};
    if(!detail&&!grade&&!road.profile)options.corners=roadWidth.corners;
    const mouths=!detail&&road.k.endsWith('_link')&&roadWidth.linkMouths?.get(centerline);
    if(mouths&&!options.widthAt){
      options.linkMouths=mouths;
      options.endPadding=0;
      options.widthAt=(x,z)=>{
        let scale=1;
        for(const m of mouths){
          const d=Math.hypot(x-m.x,z-m.z);
          if(d<2)scale=Math.min(scale,T.MathUtils.lerp(m.scale,1,T.MathUtils.smoothstep(d,0,2)));
        }
        return scale;
      };
    }
    if(grade>0&&path&&kind!=='track'){
      const name='Footbridges';
      let batch=batches.get(name);
      if(!batch)batches.set(name,batch={points:[],indices:[],colors:[],color:'#ffffff',bias:2,coverage:detail?.paths});
      const walk=raisedWalk(batch);
      const filmNagar=road.p[0]?.[0]===filmNagarStairs[0][0]&&road.p[0][1]===filmNagarStairs[0][1];
      visitStrip(shaped.p,width,surfaceY,{...options,endPadding:0,maxSegment:filmNagar?Infinity:maxSegment},
        (a,b,c,d)=>walk.deck(a,b,c,d,filmNagar));
      if(filmNagar&&elevationAt){
        for(const [x,z,u,v] of filmNagarStairs){
          walk.stair(x,z,u,v,sampleRoad(x,z)+surfaceY,elevationAt(u,v)+.065);
        }
      }
      continue;
    }
    const raised=grade>0&&(kind==='secondary'||gachibowli);
    // The primary network has one precise pavement at every zoom. Tiles add only
    // side streets, paths and painted details to that same network.
    if(!detail||!main){
      const coverage=path?detail?.paths:detail?.streets;
      if(!districtOverview&&!path&&!pavedSquare&&!bridge&&!(road.pavement&&road.y))add('shoulder','#b2b5ac',0,shaped,width+(detail?.102:width<pavementWidth(road)?.055:.123),y,options,coverage);
      // The outer edge of the narrow shoulder is below a pixel at district scale.
      const pavementWidthAtZoom=districtOverview&&!pavedSquare?width+.075:width;
      add(saidabad?'Saidabad asphalt':pavedSquare?'Charminar pavers':raised?'raised secondary':kind,
        saidabad?'#46545d':pavedSquare?'#b0a69a':raised?'#717a80':paint.color,paint.priority+1,shaped,pavementWidthAtZoom,surfaceY,options,coverage);
    }
    if((!detail||(!main&&!districtOverview))&&bridge&&(!road.mergeAt||saidabad)&&road.profile!=='rk-puram-flyover'){
      const overlaps=saidabad?undefined:forks?.(road);
      addFlyoverSides(shaped,width,overlaps?{...options,maxSegment:.20}:options,overlaps);
    }
    if(detail&&!districtOverview&&main&&!pavedSquare&&(!road.k.endsWith('_link')||gachibowli)&&paint.priority>=3&&width>=.55){
      add(raised?'bridge markings':'lane markings',raised?'#dde6e5':'#d2d9d6',9,shaped,raised?.036:.027,surfaceY+.012,
        {...options,endPadding:0,omitAt:(x,z)=>Boolean(options.omitAt?.(x,z)||junction?.(x,z,road)),
          marks:{length:raised?.57:.43,spacing:raised?1.5:1.18}},detail.markings);
    }
  }
  for(const [name,{points,indices,colors,color,bias,coverage}] of batches){
    if(!points.length)continue;
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
    if(colors.length)geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    if(name==='shoulder')geometry.setAttribute('kerb',new T.Float32BufferAttribute(kerbs,4));
    geometry.setIndex(indices);
    batchNormals(geometry);batchBounds(geometry);
    // These batches can span an entire district. Release the source arrays
    // as soon as their typed copies are built, even if the next batch waits.
    batches.delete(name);
    if(name==='shoulder')kerbs.length=0;
    const kind=roadPigmentKind(name);
    if(!colors.length&&kind&&detail){
      const nearby=artDistricts.filter(zone=>zone.sphereBounds.intersectsSphere(geometry.boundingSphere!));
      if(nearby.length){
        const base=new T.Color(color);
        const data=new Float32Array(points.length);
        let changed=false;
        for(let i=0;i<points.length;i+=3){
          const x=points[i],z=points[i+2],district=districtAt(x,z,nearby);
          if(district){
            const tone=district.roads[kind],weight=districtWeight(district,x,z);
            data[i]=base.r+(tone.r-base.r)*weight;
            data[i+1]=base.g+(tone.g-base.g)*weight;
            data[i+2]=base.b+(tone.b-base.b)*weight;
            changed=true;
          }else{
            data[i]=base.r;data[i+1]=base.g;data[i+2]=base.b;
          }
        }
        if(changed)geometry.setAttribute('color',new T.BufferAttribute(data,3));
      }
    }
    yield* compactSurface(geometry);
    const vertexColors=geometry.hasAttribute('color');
    const paint={color:vertexColors?'#ffffff':color,vertexColors,side:T.DoubleSide};
    const material=districtOverview?new T.MeshLambertMaterial(paint):new T.MeshStandardMaterial({...paint,roughness:1});
    if(!districtOverview){
      const main=name==='pavement'||kind==='main';
      if(name==='shoulder'){
        geometry.boundingSphere!.radius+=.31;
        geometry.boundingBox!.expandByScalar(.31);
        applyFootway(material);
      }else if(main||kind||name==='unclassified')applyRoadFinish(material,kind!=='path',main);
      else if(name==='flyover fascia')applyIllustratedMaterial(material,.46);
    }
    if(coverage)applySiteCoverage(material,coverage,true);
    const mesh=new T.Mesh(geometry,material);
    mesh.name=`Road ${name}`;
    mesh.material.polygonOffset=true;
    mesh.material.polygonOffsetFactor=-1;
    mesh.material.polygonOffsetUnits=-bias;
    mesh.userData.coverage=coverage;
    parent.add(mesh);
    yield;
  }
}


export function waterwayWidth(water:MapPolygon) {
  return channelWidth(water);
}

type SurfaceGrid={bounds:readonly[number,number,number,number];segments:number;exclusions?:readonly (readonly[number,number,number,number])[];waterMaterial?:T.MeshBasicMaterial};

function drapeWaterTriangle(out:number[],a:number[],b:number[],c:number[],elevationAt:ElevationAt,lift:number) {
  const ab=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const bc=Math.hypot(c[0]-b[0],c[1]-b[1]);
  const ca=Math.hypot(a[0]-c[0],a[1]-c[1]);
  if(Math.max(ab,bc,ca)<=8){
    for(const [x,z] of [a,b,c])out.push(x,elevationAt(x,z)+lift,z);
    return;
  }
  // Bisect the longest edge so broad lakes conform to the same terrain as their banks.
  if(bc>ab&&bc>=ca){drapeWaterTriangle(out,b,c,a,elevationAt,lift);return;}
  if(ca>ab){drapeWaterTriangle(out,c,a,b,elevationAt,lift);return;}
  const middle=[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
  drapeWaterTriangle(out,a,middle,c,elevationAt,lift);
  drapeWaterTriangle(out,middle,b,c,elevationAt,lift);
}

function clipHalfPlane(ring:number[][],nx:number,nz:number,limit:number) {
  if(!ring.length)return ring;
  const clipped:number[][]=[];
  let previous=ring.at(-1)!;
  let distance=previous[0]*nx+previous[1]*nz-limit;
  for(const point of ring){
    const next=point[0]*nx+point[1]*nz-limit;
    if((distance>0)!==(next>0)){
      const t=distance/(distance-next);
      clipped.push([T.MathUtils.lerp(previous[0],point[0],t),T.MathUtils.lerp(previous[1],point[1],t)]);
    }
    if(next<=0)clipped.push(point);
    previous=point;distance=next;
  }
  return clipped;
}

function waterTriangleDraper(elevationAt:ElevationAt,grid?:SurfaceGrid) {
  if(!grid)return (out:number[],a:number[],b:number[],c:number[],lift:number)=>drapeWaterTriangle(out,a,b,c,elevationAt,lift);
  const [west,north,east,south]=grid.bounds;
  const stepX=(east-west)/grid.segments,stepZ=(south-north)/grid.segments;
  const col=(x:number)=>T.MathUtils.clamp(Math.floor((x-west)/stepX),0,grid.segments-1);
  const row=(z:number)=>T.MathUtils.clamp(Math.floor((z-north)/stepZ),0,grid.segments-1);
  const nx=1/stepX,nz=1/stepZ;
  const holes=grid.exclusions??[];
  const emit=(out:number[],ring:number[][],lift:number)=>{
    if(ring.length<3)return;
    const a=ring[0],ay=elevationAt(a[0],a[1])+lift;
    for(let i=2;i<ring.length;i++){
      const b=ring[i-1],c=ring[i];
      if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<1e-8)continue;
      out.push(a[0],ay,a[1],b[0],elevationAt(b[0],b[1])+lift,b[1],c[0],elevationAt(c[0],c[1])+lift,c[1]);
    }
  };
  return (out:number[],a:number[],b:number[],c:number[],lift:number)=>{
    const minX=Math.min(a[0],b[0],c[0]),maxX=Math.max(a[0],b[0],c[0]);
    const minZ=Math.min(a[1],b[1],c[1]),maxZ=Math.max(a[1],b[1],c[1]);
    if(maxX<=west||minX>=east||maxZ<=north||minZ>=south)return;
    const triangle=[a,b,c];
    const firstCol=col(minX),lastCol=col(maxX);
    const firstRow=row(minZ),lastRow=row(maxZ);
    for(let i=firstCol;i<=lastCol;i++){
      const left=west+i*stepX;
      const column=minX>=left&&maxX<=left+stepX?triangle:
        clipHalfPlane(clipHalfPlane(triangle,-1,0,-left),1,0,left+stepX);
      if(column.length<3)continue;
      for(let j=firstRow;j<=lastRow;j++){
        const top=north+j*stepZ;
        if(holes.length&&holes.some(hole=>left>=hole[0]&&left<hole[2]&&top>=hole[1]&&top<hole[3]))continue;
        const cell=minZ>=top&&maxZ<=top+stepZ?column:
          clipHalfPlane(clipHalfPlane(column,0,-1,-top),0,1,top+stepZ);
        if(cell.length<3)continue;
        // Split on the terrain's diagonal too. Each water triangle shares one ground plane.
        const diagonal=left*nx+top*nz+1;
        if(cell===triangle){
          const da=a[0]*nx+a[1]*nz-diagonal,db=b[0]*nx+b[1]*nz-diagonal,dc=c[0]*nx+c[1]*nz-diagonal;
          // A face already on one ground plane needs no polygon clipping.
          if(Math.max(da,db,dc)<=0||Math.min(da,db,dc)>=0){emit(out,cell,lift);continue;}
        }
        emit(out,clipHalfPlane(cell,nx,nz,diagonal),lift);
        emit(out,clipHalfPlane(cell,-nx,-nz,-diagonal),lift);
      }
    }
  };
}

/** Conform already triangulated surface strips to the same planes as the terrain. */
export function conformSurface(points:number[],elevationAt:ElevationAt,grid:SurfaceGrid) {
  const steps=conformSurfaceBatches(points,elevationAt,grid);
  let step=steps.next();
  while(!step.done)step=steps.next();
  return step.value;
}

export function* conformSurfaceBatches(points:number[],elevationAt:ElevationAt,grid:SurfaceGrid) {
  const result:number[]=[];
  const drape=waterTriangleDraper(elevationAt,grid);
  const [west,north,east,south]=grid.bounds;
  for(let i=0;i<points.length;i+=9){
    if(i&&i%(9*192)===0)yield;
    const ax=points[i],az=points[i+2],bx=points[i+3],bz=points[i+5],cx=points[i+6],cz=points[i+8];
    if(ax<=west&&bx<=west&&cx<=west||ax>=east&&bx>=east&&cx>=east||
      az<=north&&bz<=north&&cz<=north||az>=south&&bz>=south&&cz>=south)continue;
    drape(result,[ax,az],[bx,bz],[cx,cz],points[i+1]);
  }
  return result;
}

const raisedLakes=new Set(['Singos Tank','Mir Alam Tank','Saroor Nagar Lake','Malakam Cheruvu','Khajaguda Lake',
  'Khajaguda Talab','Bum Rukn-ud-Daula Lake','Ramakrishnapuram Cheruvu','Banda Cheruvu']);

type WaterSurfaceBatch={points:number[];positions?:Float32Array};
const WATER_BATCH_SIZE=650;
export const profiledWaterLift=.055;

export function drawWaterDetails(features:MapPolygon[],parent:T.Group,elevationAt:ElevationAt,grid?:SurfaceGrid) {
  if(features.some(f=>!f.line))linkWaterBodies(features);
  const areas=new Map<string,WaterSurfaceBatch>(),channels=new Map<string,WaterSurfaceBatch>();
  const marsh:WaterSurfaceBatch={points:[]};
  const ranges=new WeakMap<MapPolygon,{batch:WaterSurfaceBatch;start:number;end:number}>();
  const districtSurfaces=new Map<string,WaterSurfaceBatch>();
  const batchAt=(batches:Map<string,WaterSurfaceBatch>,key:string)=>{
    let batch=batches.get(key);
    if(!batch)batches.set(key,batch={points:[]});
    return batch;
  };
  const drape=waterTriangleDraper(elevationAt,grid);
  const mainLake=features.find(feature=>!feature.line&&feature.n?.toLowerCase().includes('hussain'));
  const lakeBounds=new T.Box2();
  for(const [x,z] of mainLake?.p??[])lakeBounds.expandByPoint(new T.Vector2(x,z));
  const insideLake=mainLake?(x:number,z:number)=>{
    const {min,max}=lakeBounds;
    return x>=min.x&&x<=max.x&&z>=min.y&&z<=max.y&&pointInPolygon(x,z,mainLake.p)
      &&!mainLake.holes?.some(hole=>pointInPolygon(x,z,hole));
  }:undefined;
  for(const feature of features){
    const isHussain=feature.n?.toLowerCase().includes('hussain');
    if(!feature.p.length||isHussain&&!grid?.waterMaterial)continue;
    const flat:number[]=[];
    const isMarsh=feature.n==='Ramakrishnapuram Cheruvu'||feature.n==='Banda Cheruvu';
    const profile=waterProfileFor(feature);
    // Keep each feature's tessellation intact and let WebGL cull its local batch.
    const [x,z]=feature.p[feature.p.length>>1];
    const cell=Math.floor(x/WATER_BATCH_SIZE)+','+Math.floor(z/WATER_BATCH_SIZE);
    const batch=profile?batchAt(districtSurfaces,profile.name):!feature.line&&isMarsh?marsh:batchAt(feature.line?channels:areas,cell);
    const positions=batch.points;
    if(feature.line){
      const channel=uppugudaChannel(feature);
      strip(flat,channel?.points??feature.p,waterwayWidth(feature),0,{maxSegment:7,omitAt:insideLake,widthAt:channel?.widthAt});
    }else if(feature.p.length>=3)polygon(flat,feature.p,0,feature.holes);
    const raisedLake=(profile&&!isHussain)||raisedLakes.has(feature.n??'')||feature.n==='Peddha cheruvu'&&feature.p[0]?.[0]>1010&&feature.p[0][0]<1050;
    const lift=raisedLake?profiledWaterLift:feature.line?-.04:-.02;
    const start=positions.length;
    for(let i=0;i<flat.length;i+=9){
      drape(positions,[flat[i],flat[i+2]],[flat[i+3],flat[i+5]],[flat[i+6],flat[i+8]],lift);
    }
    if(!profile&&!feature.line&&start<positions.length)ranges.set(feature,{batch,start,end:positions.length});
  }
  const surfaces=new Map<string,T.Mesh<T.BufferGeometry,T.Material>>();
  const addSurface=(name:string,batch:WaterSurfaceBatch,material:T.Material)=>{
    const {points}=batch;
    const geometry=new T.BufferGeometry();
    const position=new T.Float32BufferAttribute(points,3);
    geometry.setAttribute('position',position);
    batch.positions=position.array as Float32Array;
    // Elevation data includes shoreline and hydrographic artefacts. The painted surface reads as one body of water.
    const normals=new Int8Array(points.length);
    for(let i=1;i<normals.length;i+=3)normals[i]=127;
    geometry.setAttribute('normal',new T.BufferAttribute(normals,3,true));
    geometry.computeBoundingSphere();
    points.length=0;
    const mesh=new T.Mesh(geometry,material);
    mesh.name=name;
    parent.add(mesh);
    return mesh;
  };
  // One solar colour and texture at every zoom, including streams and small ponds
  // that never get a dedicated high-resolution shoreline.
  const material=grid?.waterMaterial??createWater().material;
  for(const batch of areas.values())if(batch.points.length)addSurface('Water areas',batch,material);
  for(const batch of channels.values())if(batch.points.length)addSurface('Waterways',batch,material);
  if(marsh.points.length)addSurface('Neredmet wetlands',marsh,material);
  for(const [name,batch] of districtSurfaces){
    if(batch.points.length)surfaces.set(name,addSurface(name,batch,material));
  }
  const lakeGeometry=(feature:MapPolygon)=>{
    const range=ranges.get(feature);
    if(!range)return;
    const positions=range.batch.positions;
    if(!positions)return;
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(positions.subarray(range.start,range.end),3));
    return geometry;
  };
  return {surfaces,lakeGeometry};
}

export function createWater(time={value:0}) {
  const material=new T.MeshBasicMaterial({color:lakeColors.day.deep,side:T.DoubleSide,toneMapped:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const solar=applyWaterWash(material,time);
  return {material,time,solar};
}
