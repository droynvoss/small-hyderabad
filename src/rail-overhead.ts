import * as T from 'three';
import type { Road } from './region';
import type { Route } from './transit-data';
import type { TerrainField } from './terrain';
import { batchRailways, buildRailwayDetail, type RailwayPath } from './rail-surfaces';
import { neredmetRailBridgeLift } from './rk-puram';
import { railContactHeight, railHeadLift } from './rail-electrification';

type Track={p:number[][]};
type Point=[number,number,number];
type Segment<T>={track:T;x:number;z:number;dx:number;dz:number;length:number};
type Member={a:Point;b:Point;width:number;color:string};

const spanLength=5.8,cellSize=12,trackReach=6.8;
const cell=(x:number,z:number)=>`${Math.floor(x/cellSize)},${Math.floor(z/cellSize)}`;

function* segmentIndex<T extends Track>(tracks:readonly T[],margin:(track:T)=>number,
  useful:(x:number,z:number)=>boolean=()=>true) {
  const index=new Map<string,Segment<T>[]>();
  let indexed=0;
  for(const track of tracks){
    const pad=margin(track);
    for(let i=1;i<track.p.length;i++){
      if(++indexed%180===0)yield;
      const [x,z]=track.p[i-1],[u,v]=track.p[i];
      const length=Math.hypot(u-x,v-z);
      if(length<.001)continue;
      const segment={track,x,z,dx:(u-x)/length,dz:(v-z)/length,length};
      for(let a=Math.floor((Math.min(x,u)-pad)/cellSize);a<=Math.floor((Math.max(x,u)+pad)/cellSize);a++)
        for(let b=Math.floor((Math.min(z,v)-pad)/cellSize);b<=Math.floor((Math.max(z,v)+pad)/cellSize);b++){
          if(!useful(a,b))continue;
          const key=`${a},${b}`;
          const list=index.get(key);
          if(list)list.push(segment);else index.set(key,[segment]);
        }
    }
  }
  return (x:number,z:number)=>index.get(cell(x,z))??[];
}

function distanceSquared(x:number,z:number,segment:Segment<Track>) {
  const {dx,dz,length}=segment,a=x-segment.x,b=z-segment.z;
  const t=T.MathUtils.clamp(a*dx+b*dz,0,length);
  return (a-t*dx)**2+(b-t*dz)**2;
}

function stripWire(out:number[],a:Point,b:Point,width:number) {
  const dx=b[0]-a[0],dz=b[2]-a[2],run=Math.hypot(dx,dz);
  const u=run?dz/run*width:width,v=run?-dx/run*width:0;
  out.push(a[0]-u,a[1],a[2]-v,b[0]-u,b[1],b[2]-v,b[0]+u,b[1],b[2]+v,
    a[0]-u,a[1],a[2]-v,b[0]+u,b[1],b[2]+v,a[0]+u,a[1],a[2]+v);
  if(run)out.push(a[0],a[1]-width,a[2],b[0],b[1]-width,b[2],b[0],b[1]+width,b[2],
    a[0],a[1]-width,a[2],b[0],b[1]+width,b[2],a[0],a[1]+width,a[2]);
}

function cableMesh(positions:number[],color:string,name:string) {
  const geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(positions,3));
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color,side:T.DoubleSide}));
  mesh.name=name;
  return mesh;
}

function supports(members:Member[]) {
  const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),
    new T.MeshLambertMaterial({color:'#ffffff'}),members.length);
  mesh.name='Railway electrification masts and gantries';
  const matrix=new T.Matrix4(),rotation=new T.Quaternion(),up=new T.Vector3(0,1,0);
  const start=new T.Vector3(),end=new T.Vector3(),offset=new T.Vector3(),scale=new T.Vector3();
  const color=new T.Color();
  for(const [i,{a,b,width,color:tint}] of members.entries()){
    start.set(...a);end.set(...b);offset.subVectors(end,start);
    scale.set(width,offset.length(),width);
    rotation.setFromUnitVectors(up,offset.normalize());
    matrix.compose(start.lerp(end,.5),rotation,scale);
    mesh.setMatrixAt(i,matrix);
    mesh.setColorAt(i,color.set(tint));
  }
  return mesh;
}

export function* createRailOverhead(tracks:Track[],routes:readonly Route[],roads:readonly Road[],
  terrain:TerrainField,roadHeight:(x:number,z:number,road:Road)=>number,roadWidth:(road:Road)=>number) {
  const nearTrack=yield* segmentIndex(tracks,()=>trackReach);
  const ground=(x:number,z:number)=>terrain.sampleSurface(x,z)+neredmetRailBridgeLift(x,z);
  const [west,north,east,south]=terrain.bounds;
  // Route centerlines only fill gaps in the mapped physical rail. Several
  // services can share a track without duplicating its wire.
  const gaps:Track[]=[];
  for(const route of routes){
    if(route.kind!=='rail'||route.trackOnly)continue;
    let line:number[][]=[];
    for(let i=1;i<route.p.length;i++){
      if(i%140===0)yield;
      const a=route.p[i-1],b=route.p[i],x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5;
      if(x>=west&&x<=east&&z>=north&&z<=south&&
        !nearTrack(x,z).some(segment=>distanceSquared(x,z,segment)<.82**2)){
        if(!line.length)line.push(a);
        line.push(b);
      }else if(line.length){
        gaps.push({p:line});line=[];
      }
    }
    if(line.length)gaps.push({p:line});
  }
  const usableGaps:Track[]=[];
  const knownGaps=new Set<string>();
  for(const gap of gaps){
    const key=[gap.p[0],gap.p.at(-1)!].map(p=>p.map(v=>v.toFixed(1)).join(',')).sort().join(':');
    if(knownGaps.has(key))continue;
    knownGaps.add(key);
    usableGaps.push(gap);
  }
  const nearGap=yield* segmentIndex(usableGaps,()=>3);
  const streets:{road:Road;p:number[][];edge:number}[]=[];
  for(const [i,road] of roads.entries()){
    if(i%200===0)yield;
    streets.push({road,p:road.p,edge:roadWidth(road)*.5+.10});
  }
  const nearRoad=yield* segmentIndex(streets,street=>street.edge+.34,(a,b)=>{
    const x=(a+.5)*cellSize,z=(b+.5)*cellSize;
    return nearTrack(x,z).length>0||nearGap(x,z).length>0;
  });
  yield;

  const passage=(x:number,z:number,rail:number)=>{
    let ceiling=Infinity;
    for(const segment of nearRoad(x,z)){
      const {road,edge}=segment.track;
      if(!(road.y&&road.y>0)||distanceSquared(x,z,segment)>edge**2)continue;
      const y=roadHeight(x,z,road);
      if(y>rail+.51)ceiling=Math.min(ceiling,y-.09);
    }
    return ceiling;
  };

  function addSupport(members:Member[],x:number,z:number,dx:number,dz:number,wireY:number) {
    // Pick a stable side for shared supports even where two mapped ways have
    // opposite drawing directions.
    const sign=dx<0||dx===0&&dz<0?-1:1,nx=-dz*sign,nz=dx*sign;
    const beside=[0];
    for(const seg of nearTrack(x,z)){
      const along=seg.dx*dx+seg.dz*dz;
      if(Math.abs(along)<.94)continue;
      const t=((x-seg.x)*dx+(z-seg.z)*dz)/along;
      if(t<-.04||t>seg.length+.04)continue;
      const v=(seg.x+seg.dx*t-x)*nx+(seg.z+seg.dz*t-z)*nz;
      if(Math.abs(v)<=trackReach&&!beside.some(other=>Math.abs(other-v)<.22))beside.push(v);
    }
    beside.sort((a,b)=>a-b);
    let first=beside.indexOf(0),last=first;
    while(first>0&&beside[first]-beside[first-1]<1.8)first--;
    while(last+1<beside.length&&beside[last+1]-beside[last]<1.8)last++;
    const gantry=last-first>=2;
    if(gantry&&first!==beside.indexOf(0))return;
    const ends=gantry?[beside[first]-.49,beside[last]+.49]:[last===beside.indexOf(0)?.51:-.51];
    const top=wireY+(gantry?.315:.245);
    const at=(v:number,y:number):Point=>[x+v*nx,y,z+v*nz];
    const feet=ends.map(v=>at(v,ground(x+v*nx,z+v*nz)));
    if(feet.some(([a,,b])=>
      nearTrack(a,b).some(segment=>distanceSquared(a,b,segment)<.28**2)||
      nearRoad(a,b).some(segment=>distanceSquared(a,b,segment)<(segment.track.edge+.13)**2)))return;
    const member=(a:Point,b:Point,width:number,color='#778381')=>members.push({a,b,width,color});
    for(const [i,foot] of feet.entries()){
      const [a,y,b]=foot;
      member([a,y-.025,b],[a,y+.079,b],.145,'#a6a69b');
      member([a,y+.047,b],at(ends[i],top+.055),gantry?.086:.067);
    }
    if(gantry){
      const [a,b]=ends;
      member(at(a,top),at(b,top),.045);
      member(at(a,top+.075),at(b,top+.075),.037);
      const panels=Math.ceil((b-a)/.5);
      for(let i=0;i<panels;i++){
        const u=T.MathUtils.lerp(a,b,i/panels),v=T.MathUtils.lerp(a,b,(i+1)/panels);
        member(at(u,top+(i%2)*.075),at(v,top+((i+1)%2)*.075),.026);
      }
      for(const offset of beside.slice(first,last+1))
        member(at(offset,top),at(offset,wireY+.02),.028,'#7e7d70');
    }else{
      member(at(ends[0],top),at(0,wireY+.13),.038);
      member(at(ends[0],wireY+.043),at(0,wireY+.073),.027);
      member(at(0,wireY+.137),at(0,wireY+.007),.022,'#8a8877');
    }
  }

  function* build(paths:RailwayPath[],group:T.Group,texture:T.Texture) {
    yield* buildRailwayDetail(paths.filter(path=>path.kind==='track'),group,terrain,texture);
    const contacts:number[]=[],messengers:number[]=[],members:Member[]=[];
    for(const {p,start} of paths){
      let distance=start;
      let prior:{contact:Point;messenger:Point}|undefined;
      const place=(x:number,z:number,dx:number,dz:number,station:number)=>{
        const progress=station/spanLength,phase=progress-Math.floor(progress);
        const sag=4*phase*(1-phase);
        const uncovered=ground(x,z)+railHeadLift,ceiling=passage(x,z,uncovered);
        const contactY=uncovered+railContactHeight-.005*sag;
        const lower=Math.min(contactY,Math.max(uncovered+.465,ceiling-.025));
        const upper=Math.min(lower+.132-.095*sag,Math.max(lower,ceiling-.012));
        const contact:Point=[x,lower,z],messenger:Point=[x,upper,z];
        if(prior){
          stripWire(contacts,prior.contact,contact,.012);
          if(prior.messenger[1]-prior.contact[1]>.019&&upper-lower>.019)
            stripWire(messengers,prior.messenger,messenger,.009);
        }
        prior={contact,messenger};
        const quarter=Math.round(progress*4);
        if(Math.abs(progress*4-quarter)>.00005)return;
        if(quarter%4===0&&ceiling===Infinity)addSupport(members,x,z,dx,dz,lower);
        else if(upper-lower>.03)stripWire(messengers,contact,messenger,.007);
      };
      for(let i=1;i<p.length;i++){
        const [x,z]=p[i-1],[a,b]=p[i],leg=Math.hypot(a-x,b-z);
        if(leg<.0001)continue;
        const dx=(a-x)/leg,dz=(b-z)/leg,step=spanLength/8;
        if(!prior)place(x,z,dx,dz,distance);
        for(let at=(Math.floor((distance+.0001)/step)+1)*step;at<distance+leg-.0001;at+=step)
          place(x+dx*(at-distance),z+dz*(at-distance),dx,dz,at);
        distance+=leg;
        place(a,b,dx,dz,distance);
      }
      yield;
    }
    if(contacts.length)group.add(cableMesh(contacts,'#66716d','Railway contact wire'));
    if(messengers.length)group.add(cableMesh(messengers,'#86908b','Railway messenger wires and droppers'));
    if(members.length)group.add(supports(members));
  }
  return {batches:batchRailways(tracks,usableGaps,terrain.elevationRange,165,94),build};
}
