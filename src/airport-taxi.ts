import * as T from 'three';
import { taxiCentreline } from './taxi-centreline.ts';
import { pointInPolygon } from './geo.mjs';
import { clearsTaxiwaySigns, distanceToAirportSegment } from './rgia-airfield.ts';
import type { Airport, MapPoint } from './transit-data';

export type ApronGate={stand:MapPoint;outward:MapPoint}&(
  {remote?:false;bridge:MapPoint;height:number}|{remote:true;wide:boolean;besideBusLane?:boolean}
);

const distance=(a:MapPoint,b:MapPoint)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

export function roundedGroundPath(points:MapPoint[],radius:number) {
  const route=new T.CurvePath<T.Vector2>();
  const waypoints:T.Vector2[]=[];
  for(const p of points){
    const next=new T.Vector2(...p),b=waypoints.at(-1),a=waypoints.at(-2);
    if(b&&b.distanceTo(next)<.001)continue;
    // A redundant point on a straight can reduce the available turn radius
    // to centimetres. Only merge points lying between the two neighbours.
    if(a&&b){
      const ab=b.clone().sub(a),bc=next.clone().sub(b);
      if(ab.dot(bc)>0&&Math.abs(ab.cross(bc))<.05*a.distanceTo(next))waypoints.pop();
    }
    waypoints.push(next);
  }
  if(waypoints.length>3&&waypoints[0].equals(waypoints.at(-1)!)){
    // Start inside the first straight so the closing corner is rounded like every other turn.
    const midpoint=waypoints[0].clone().lerp(waypoints[1],.5);
    waypoints.push(midpoint);
    waypoints[0]=midpoint;
  }
  let prior=waypoints[0];
  for(let i=1;i<waypoints.length-1;i++){
    const [a,b,c]=waypoints.slice(i-1,i+2);
    const trim=Math.min(radius,a.distanceTo(b)*.43,b.distanceTo(c)*.43);
    const entry=b.clone().lerp(a,trim/a.distanceTo(b)),exit=b.clone().lerp(c,trim/b.distanceTo(c));
    route.add(new T.LineCurve(prior,entry));
    route.add(new T.QuadraticBezierCurve(entry,b,exit));
    prior=exit;
  }
  route.add(new T.LineCurve(prior,waypoints.at(-1)!));
  return route;
}

export function planApronShuttles(field:Airport,gate:ApronGate,available:(p:MapPoint)=>boolean=()=>true,wing=2) {
  const {stand,outward:[dx,dz]}=gate;
  const apron=field.aprons.find(ring=>pointInPolygon(...stand,ring));
  if(!apron)return [];
  const at=(u:number,v:number):MapPoint=>[stand[0]+u*dz+v*dx,stand[1]-u*dx+v*dz];
  // Rounded turns stay inside the loop rectangle. Bound both layouts by
  // the widest wing clearance and deepest remote lane, plus the taxi margin.
  const inner=Math.max(3.15,wing+1.05);
  const radius=Math.hypot(inner+4.6,6.9)*Math.hypot(dx,dz)+1.45;
  const taxiSegments:[MapPoint,MapPoint][]=[];
  for(const path of field.taxiways)for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];
    if(distanceToAirportSegment(stand,a,b)<=radius)taxiSegments.push([a,b]);
  }
  const permitted=(p:MapPoint)=>available(p)&&clearsTaxiwaySigns(p)&&pointInPolygon(...p,apron)&&!field.terminals.some(ring=>pointInPolygon(...p,ring))
    &&taxiSegments.every(([a,b])=>distanceToAirportSegment(p,a,b)>1.45)
    &&field.runways.every(({p:runway,width})=>distanceToAirportSegment(p,runway[0],runway.at(-1)!)>width*.5+1);
  if(gate.remote){
    // Loop across the nose, opposite the active taxi lead-in.
    const reach=gate.wide?3.65:2.15;
    const [front,back]=gate.besideBusLane?[2.94,3.83]:gate.wide?[5.1,6.9]:[3.35,4.89];
    const path=[at(-reach,-front),at(reach,-front),at(reach,-back),at(-reach,-back)];
    const loop=roundedGroundPath([...path,path[0]],.83);
    return loop.getSpacedPoints(56).every(p=>permitted([p.x,p.y]))?[loop]:[];
  }
  // A forward-only circuit. Three staggered starting points let each
  // coach dwell without ever backing through the next one.
  for(const lane of [-4.6,-3.7,-2.45,-1.7,-.85,.25,-6.75])for(const side of [-1,1]){
    const near=side*inner,far=side*(inner+4.6);
    const corners=[at(near,lane),at(far,lane),at(far,lane+2.6),at(near,lane+2.6)];
    const route=roundedGroundPath([...corners,corners[0]],1.14);
    if(route.getSpacedPoints(64).every(p=>permitted([p.x,p.y]))){
      return [route,route,route];
    }
  }
  return [];
}

function projectTo(p:MapPoint,a:MapPoint,b:MapPoint):{along:number;point:MapPoint} {
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const along=length>0?((p[0]-a[0])*dx+(p[1]-a[1])*dz)/length:0;
  const fraction=length>0?Math.max(0,Math.min(1,along/length)):0;
  return {along,point:[a[0]+fraction*dx,a[1]+fraction*dz]};
}

type Stand=Pick<ApronGate,'stand'|'outward'>;

// Use one connector for the stand marking, simulated taxi and lost-report
// arrivals. Both the lead and the joining bend must lie on the same apron.
function gateConnection(aprons:MapPoint[][],gate:Stand,nodes:MapPoint[],segments:(readonly [number,number])[]) {
  const gateLead:MapPoint=[gate.stand[0]+gate.outward[0]*5.2,gate.stand[1]+gate.outward[1]*5.2];
  const available=aprons.filter(p=>pointInPolygon(...gate.stand,p)&&pointInPolygon(...gateLead,p));
  if(!available.length)return;
  let link:{a:number;b:number;point:MapPoint;gateLead:MapPoint}|undefined,best=30;
  for(const [a,b] of segments){
    const u=nodes[a],v=nodes[b];
    if(gateLead[0]<Math.min(u[0],v[0])-best||gateLead[0]>Math.max(u[0],v[0])+best||
      gateLead[1]<Math.min(u[1],v[1])-best||gateLead[1]>Math.max(u[1],v[1])+best)continue;
    const {point}=projectTo(gateLead,u,v),span=distance(point,gateLead);
    if(span>=best||!available.some(r=>[.20,.48,.76,1].every(t=>pointInPolygon(
      gateLead[0]+(point[0]-gateLead[0])*t,gateLead[1]+(point[1]-gateLead[1])*t,r))))continue;
    best=span;link={a,b,point,gateLead};
  }
  return link;
}

export function standGuidance(aprons:MapPoint[][],taxiways:MapPoint[][]) {
  const nodes:MapPoint[]=[],segments:[number,number][]=[];
  for(const line of taxiways)for(const [i,p] of line.entries()){
    if(i)segments.push([nodes.length-1,nodes.length]);
    nodes.push(p);
  }
  return (gate:Stand)=>{
    const link=gateConnection(aprons,gate,nodes,segments);
    if(!link)return [];
    const {a,b,point,gateLead}=link;
    // Add only the joining arcs and spur, not a second copy of the through line.
    return [a,b].flatMap(i=>{
      // Close-in bays can meet the line before the nominal lead point.
      // Round directly into the bay instead of painting past the turn.
      const along=(point[0]-gate.stand[0])*gate.outward[0]+(point[1]-gate.stand[1])*gate.outward[1];
      const path=taxiCentreline(along<=5.3?[nodes[i],point,gate.stand]:[nodes[i],point,gateLead,gate.stand]).slice(1);
      return path.length>1?[path]:[];
    });
  };
}

// The survey topology is immutable. Reuse it when a stand is occupied
// or a new report revises the rollout.
const graphs=new WeakMap<Airport,ReturnType<typeof buildTaxiGraph>>();
function taxiGraph(field:Airport){
  let graph=graphs.get(field);
  if(!graph){graph=buildTaxiGraph(field);graphs.set(field,graph);}
  return graph;
}
// Index padded bounds once. A point lookup sees candidates in survey order,
// preserving the first matching junction and tie-breaking of the route solver.
function taxiIndex<T>(size:number){
  const cells=new Map<number,T[]>();
  const cell=(n:number)=>Math.floor(n/size);
  const key=(x:number,z:number)=>z*65536+x;
  return {
    add(a:MapPoint,b:MapPoint,pad:number,value:T){
      const endX=cell(Math.max(a[0],b[0])+pad),endZ=cell(Math.max(a[1],b[1])+pad);
      for(let x=cell(Math.min(a[0],b[0])-pad);x<=endX;x++){
        for(let z=cell(Math.min(a[1],b[1])-pad);z<=endZ;z++){
          const id=key(x,z),bucket=cells.get(id);
          if(bucket)bucket.push(value);
          else cells.set(id,[value]);
        }
      }
    },
    at:([x,z]:MapPoint)=>cells.get(key(cell(x),cell(z)))??[],
  };
}

function editTaxiGraph(base:{nodes:MapPoint[];edges:Map<number,number>[]}={nodes:[],edges:[]}){
  const nodes=base.nodes.slice(),edges=base.edges.slice();
  // Per-route edits only add a gate and an entry. Index the full survey once.
  const index=nodes.length?undefined:taxiIndex<number>(.5);
  function node(p:MapPoint) {
    const existing=index?index.at(p).find(i=>distance(p,nodes[i])<.12)
      :nodes.findIndex(q=>Math.abs(p[0]-q[0])<.12&&distance(p,q)<.12);
    if(existing!==undefined&&existing>=0)return existing;
    index?.add(p,p,.12,nodes.length);
    nodes.push(p);edges.push(new Map());return nodes.length-1;
  }
  function connect(a:number,b:number) {
    if(a===b)return;
    if(edges[a]===base.edges[a])edges[a]=new Map(edges[a]);
    if(edges[b]===base.edges[b])edges[b]=new Map(edges[b]);
    const span=distance(nodes[a],nodes[b]);
    edges[a].set(b,span);edges[b].set(a,span);
  }
  return {nodes,edges,node,connect};
}

function buildTaxiGraph(field:Airport){
  const {nodes,edges,node,connect}=editTaxiGraph();
  const segments=field.taxiways.flatMap(path=>path.slice(1).map((b,i)=>[node(path[i]),node(b)] as const));
  const nearby=taxiIndex<readonly [number,number]>(4);
  for(const segment of segments){
    const [a,b]=segment;
    connect(a,b);
    nearby.add(nodes[a],nodes[b],.18,segment);
  }
  const pathNodeCount=nodes.length;
  // Surveyed ways often end against a point in the middle of another way.
  for(let i=0;i<pathNodeCount;i++)for(const [a,b] of nearby.at(nodes[i])){
    if(a===i||b===i)continue;
    const [x,z]=nodes[i],u=nodes[a],v=nodes[b];
    if(x<Math.min(u[0],v[0])-.18||x>Math.max(u[0],v[0])+.18||
       z<Math.min(u[1],v[1])-.18||z>Math.max(u[1],v[1])+.18)continue;
    const {point}=projectTo(nodes[i],u,v);
    if(distance(nodes[i],point)>.18)continue;
    const junction=node(point);connect(i,junction);connect(junction,a);connect(junction,b);
  }
  return {nodes,edges,segments,pathNodeCount};
}

export function planAirportTaxi(field:Airport,gate:ApronGate,start:MapPoint,heading:MapPoint,surface:'air'|'runway'|'taxi'='air',brakingRoom=1.2) {
  const crossTrack=(a:MapPoint,b:MapPoint)=>Math.abs((start[0]-a[0])*(b[1]-a[1])-(start[1]-a[1])*(b[0]-a[0]))/distance(a,b);
  const runway=field.runways.map(({p})=>{
    const a=p[0],b=p.at(-1)!;
    return heading[0]*(b[0]-a[0])+heading[1]*(b[1]-a[1])<0?[b,a] as const:[a,b] as const;
  }).filter(([a,b])=>surface==='taxi'||Math.abs((heading[0]*(b[0]-a[0])+heading[1]*(b[1]-a[1]))/distance(a,b))>.88)
    .sort(([a,b],[c,d])=>crossTrack(a,b)-crossTrack(c,d))[0];
  if(!runway||(surface!=='taxi'&&crossTrack(...runway)>(surface==='runway'?4.7:14)))return;
  const [threshold,far]=runway,length=distance(threshold,far);
  const [east,south]=[(far[0]-threshold[0])/length,(far[1]-threshold[1])/length];
  const alongStart=projectTo(start,threshold,far).along;
  if(surface==='runway'&&(alongStart<0||alongStart>length))return;
  // A late report may already be over the normal touchdown point.
  if(surface==='air'&&alongStart>length*.23)return;
  const aim=Math.max(length*.11,alongStart+5);
  const touchdown:MapPoint=surface==='air'?[threshold[0]+east*aim,threshold[1]+south*aim]:start;
  // Per-route gate and entry connections cannot leak into the next query.
  const base=taxiGraph(field);
  const {pathNodeCount,segments}=base;
  const {nodes,edges,node,connect}=editTaxiGraph(base);
  const link=gateConnection(field.aprons,gate,nodes,segments);
  if(!link)return;
  const {gateLead}=link;
  // Surveyed links may have several junctions between their endpoints.
  // Join those directly so the route never overshoots a stand and doubles back.
  function attach({point,a,b}:{point:MapPoint;a:number;b:number}){
    const id=node(point);
    for(let j=0;j<nodes.length;j++){
      if(distanceToAirportSegment(nodes[j],nodes[a],nodes[b])<.18)connect(id,j);
    }
    return id;
  }
  const goal=attach(link);
  const cost=nodes.map(()=>Infinity),last=nodes.map(()=>-1),open=new Set<number>();
  const exits=new Map<number,MapPoint>();
  if(surface==='taxi'){
    let nearest:{a:number;b:number;point:MapPoint}|undefined;
    let best=Infinity;
    for(const [a,b] of segments){
      const {point}=projectTo(start,nodes[a],nodes[b]);
      const gap=distance(point,start);
      if(gap<best){nearest={a,b,point};best=gap;}
    }
    if(!nearest||best>4.4)return;
    const entry=attach(nearest);
    while(cost.length<nodes.length){cost.push(Infinity);last.push(-1);}
    cost[entry]=0;open.add(entry);exits.set(entry,start);
  }else for(let i=0;i<pathNodeCount;i++){
    const {along,point}=projectTo(nodes[i],threshold,far);
    const gap=distance(nodes[i],point);
    if(along<Math.max(length*.38,surface==='runway'?alongStart+brakingRoom:0)||along>length*.99||gap>.32)continue;
    // Leave on the surveyed lead-out, never jump to a later vertex across
    // a shoulder or take a high-speed exit against its direction of travel.
    if(!Array.from(edges[i].keys()).some(j=>{
      const dx=nodes[j][0]-nodes[i][0],dz=nodes[j][1]-nodes[i][1];
      return dx*east+dz*south>=-.15*Math.hypot(dx,dz);
    }))continue;
    exits.set(i,point);cost[i]=along*.17+gap;open.add(i);
  }
  while(open.size){
    let i=-1;
    for(const next of open)if(i<0||cost[next]<cost[i])i=next;
    open.delete(i);
    if(i===goal)break;
    const from=nodes[last[i]],at=nodes[i];
    const dx=from?at[0]-from[0]:heading[0],dz=from?at[1]-from[1]:heading[1];
    const length=Math.hypot(dx,dz);
    for(const [next,span] of edges[i]){
      if(next===last[i]||cost[i]+span>=cost[next])continue;
      // A high-speed exit and its opposite lead-out can share a node.
      // Prefer a forward turn to the shorter route through a hairpin.
      const to=nodes[next];
      const dot=length?((to[0]-at[0])*dx+(to[1]-at[1])*dz)/(span*length):1;
      const turn=dot<-.25?80:0;
      const candidate=cost[i]+span+turn;
      if(candidate>=cost[next])continue;
      cost[next]=candidate;last[next]=i;open.add(next);
    }
  }
  if(!Number.isFinite(cost[goal]))return;
  const path=[gate.stand,gateLead];
  let i=goal;
  for(;last[i]>=0;i=last[i])path.push(nodes[i]);
  // The surveyed exit and its projection on the runway are the same
  // junction. Traversing the short lateral offset as a leg creates a kink.
  if(surface==='taxi'&&distance(nodes[i],start)>.32)path.push(nodes[i]);
  path.push(exits.get(i)!);
  path.reverse();
  // At a fork the graph can follow the other arm for a few metres before
  // coming back. Stay inside the paved junction and round the joining chord.
  for(let j=1;j<path.length-1;){
    const a=path[j-1],b=path[j],c=path[j+1];
    const back=(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])<0;
    if(back&&distanceToAirportSegment(b,a,c)<1.25)path.splice(j,1);
    else j++;
  }
  return {touchdown,path};
}
