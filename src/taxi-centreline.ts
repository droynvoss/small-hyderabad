import { timeTaxi, turnSpeed, type TaxiKnot } from './taxi-timing.ts';
import type { MapPoint } from './transit-data';

// Round each surveyed bend with the same entry and departure tangents as
// roundedGroundPath. Subdivide only the arc, leaving long straights intact.
export function taxiCentreline(points:MapPoint[],radius=2.4) {
  const line:MapPoint[]=[];
  const push=(p:MapPoint)=>{
    const last=line.at(-1);
    if(!last||Math.hypot(p[0]-last[0],p[1]-last[1])>.001)line.push(p);
  };
  for(const [i,p] of points.entries()){
    const a=points[i-1],b=points[i+1];
    if(!a||!b){push(p);continue;}
    const ax=a[0]-p[0],az=a[1]-p[1],bx=b[0]-p[0],bz=b[1]-p[1];
    const u=Math.hypot(ax,az),v=Math.hypot(bx,bz);
    const trim=Math.min(radius,u*.43,v*.43);
    if(trim<.01){push(p);continue;}
    const bend=trim*Math.hypot(ax/u+bx/v,az/u+bz/v);
    if(bend<.026){push(p);continue;}
    const samples=Math.ceil(Math.sqrt(bend/.022));
    for(let n=0;n<=samples;n++){
      const t=n/samples,entry=trim*(1-t)**2/u,exit=trim*t*t/v;
      push([p[0]+ax*entry+bx*exit,p[1]+az*entry+bz*exit]);
    }
  }
  return line;
}

// Surveyed turns often end partway along another line. Match their tips to
// the *rounded* lines and keep edge lights out of the adjoining pavement.
export function taxiJunctions(paths:MapPoint[][],widths:number[]){
  type Segment={i:number;a:MapPoint;dx:number;dz:number;length2:number;radius:number};
  const cells=new Map<number,Segment[]>();
  const key=(x:number,z:number)=>x+z*65536;
  paths.forEach((line,i)=>{
    const radius=widths[i]*.5+.08;
    for(let n=1;n<line.length;n++){
      const a=line[n-1],b=line[n],dx=b[0]-a[0],dz=b[1]-a[1],length2=dx*dx+dz*dz;
      if(!length2)continue;
      const segment={i,a,dx,dz,length2,radius};
      for(let x=Math.floor((Math.min(a[0],b[0])-radius)/6);x<=(Math.max(a[0],b[0])+radius)/6;x++)
        for(let z=Math.floor((Math.min(a[1],b[1])-radius)/6);z<=(Math.max(a[1],b[1])+radius)/6;z++){
          const id=key(x,z);
          if(!cells.has(id))cells.set(id,[]);
          cells.get(id)!.push(segment);
        }
    }
  });
  function nearby([x,z]:MapPoint,own:number,edge=false){
    let best=.32**2,join:MapPoint|undefined;
    for(const {i,a,dx,dz,length2,radius} of cells.get(key(Math.floor(x/6),Math.floor(z/6)))??[]){
      if(i===own)continue;
      const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/length2));
      const u=a[0]+t*dx,v=a[1]+t*dz,gap=(x-u)**2+(z-v)**2;
      if(edge){if(gap<radius*radius)return [u,v] as MapPoint;}
      else if(gap<best){best=gap;join=[u,v];}
    }
    return join;
  }
  return nearby;
}

export function taxiTrace(points:MapPoint[]){
  const line=taxiCentreline(points);
  let distance=0;
  const legs=line.slice(1).map(([x,z],i)=>{
    const origin=line[i],length=Math.hypot(x-origin[0],z-origin[1]);
    const start=distance;
    distance+=length;
    return {origin,dx:(x-origin[0])/length,dz:(z-origin[1])/length,length,start};
  });
  return {legs,distance};
}

export type TaxiPosition={trace:ReturnType<typeof taxiTrace>;along:number;direction:number};

export function followTaxiLine({trace,along,direction}:TaxiPosition,advance=0) {
  const distance=Math.max(0,Math.min(trace.distance,along+direction*advance));
  const legs=trace.legs;
  let i=0,upper=legs.length;
  while(i+1<upper){
    const mid=(i+upper)>>1;
    if(legs[mid].start<distance)i=mid;else upper=mid;
  }
  const leg=legs[i];
  const x=leg.origin[0]+(distance-leg.start)*leg.dx,z=leg.origin[1]+(distance-leg.start)*leg.dz;
  // Read the heading across a short wheelbase. The centre still follows the
  // exact survey, but a new segment no longer rotates the whole jet at once.
  const before=Math.max(0,distance-.65),after=Math.min(trace.distance,distance+.65);
  let lo=i,hi=i;
  while(lo>0&&before<legs[lo].start)lo--;
  while(hi+1<legs.length&&after>legs[hi+1].start)hi++;
  if(lo===hi)return {x,z,dx:leg.dx*direction,dz:leg.dz*direction};
  const a=legs[lo],b=legs[hi];
  const dx=b.origin[0]+(after-b.start)*b.dx-a.origin[0]-(before-a.start)*a.dx;
  const dz=b.origin[1]+(after-b.start)*b.dz-a.origin[1]-(before-a.start)*a.dz;
  const length=Math.hypot(dx,dz);
  return {x,z,dx:direction*(length?dx/length:leg.dx),dz:direction*(length?dz/length:leg.dz)};
}

// Two consecutive reports can straddle a junction. Trace forward from the
// first and back from the second. Only splice where the surveys actually meet.
export function joinTaxiFixes(from:TaxiPosition,to:TaxiPosition,limit:number,strip=false){
  function section(pos:TaxiPosition,sign:number){
    const start=followTaxiLine(pos);
    const points:MapPoint[]=[[start.x,start.z]];
    const {trace,direction,along}=pos;
    const forward=direction*sign>0;
    for(let i=0;i<trace.legs.length;i++){
      const leg=trace.legs[forward?i:trace.legs.length-1-i];
      const d=(leg.start+(forward?leg.length:0)-along)*direction*sign;
      if(d<=.001)continue;
      const {x,z}=followTaxiLine(pos,sign*Math.min(limit,d));
      points.push([x,z]);
      if(d>=limit)break;
    }
    return points;
  }
  const a=section(from,1),b=section(to,-1);
  function splice(left:MapPoint[],right:MapPoint[]){
    for(const [i,[x,z]] of left.entries()){
      for(let j=1;j<right.length;j++){
        const [u,v]=right[j-1],dx=right[j][0]-u,dz=right[j][1]-v;
        const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
        if(Math.hypot(x-u-t*dx,z-v-t*dz)<.2)
          return [...left.slice(0,i+1),...right.slice(0,j).reverse()];
      }
    }
  }
  // Runway leads can end at the edge of the strip. Continue to the
  // centreline only when the following fix confirms the runway and direction.
  if(strip&&b.length===2){
    const [x,z]=a.at(-1)!,[u,v]=b[0],{dx,dz}=followTaxiLine(to);
    const ahead=(u-x)*dx+(v-z)*dz;
    const across=(x-u)*dz-(z-v)*dx;
    if(ahead<0||ahead>limit||Math.abs(across)>3.3)return;
    if(Math.abs(across)>.2)a.push([u-dx*ahead,v-dz*ahead]);
  }
  const points=splice(a,b)??splice(b,a)?.reverse();
  if(!points)return;
  const trace=taxiTrace(points);
  if(trace.distance>limit||!trace.legs.length)return;
  return {trace,direction:1,along:0};
}

// Sample the change in the wheelbase heading along the painted line, in
// travel order. A partial route can start at a fix and end at a holding bar.
// Straight spans need no extra heading samples away from their ends.
export function scheduleTrace(taxi:TaxiPosition,distance:number,pace:number,startStopped=false,endStopped=true){
  const stops:TaxiKnot[]=[{distance:0,speed:startStopped?0:pace,time:0}];
  let prior=followTaxiLine(taxi);
  function sample(at:number){
    const last=stops.at(-1)!,span=at-last.distance;
    if(span<=1e-8)return;
    const next=followTaxiLine(taxi,at);
    const angle=Math.abs(Math.atan2(prior.dx*next.dz-prior.dz*next.dx,prior.dx*next.dx+prior.dz*next.dz));
    const speed=angle<1e-6?pace:turnSpeed(span/angle,pace);
    last.speed=Math.min(last.speed,speed);
    stops.push({distance:at,speed,time:0});
    prior=next;
  }
  function add(at:number){
    while(at-stops.at(-1)!.distance>1.5)sample(stops.at(-1)!.distance+1);
    sample(at);
  }
  const {trace,along,direction}=taxi;
  const legs=trace.legs;
  for(let n=0;n<legs.length;n++){
    const leg=legs[direction>0?n:legs.length-1-n];
    const corner=(leg.start+(direction>0?leg.length:0)-along)*direction;
    if(corner<-.65)continue;
    if(corner>distance+.65)break;
    for(let j=-5;j<=5;j++)add(Math.min(distance,corner+j*.13));
  }
  add(distance);
  if(endStopped)stops.at(-1)!.speed=0;
  if(stops.length===2&&!stops[0].speed&&!stops[1].speed)stops.splice(1,0,{distance:distance/2,speed:pace,time:0});
  return timeTaxi(stops);
}
