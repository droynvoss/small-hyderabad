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
  const leg=trace.legs.find(l=>distance<=l.start+l.length)??trace.legs.at(-1)!;
  return {x:leg.origin[0]+(distance-leg.start)*leg.dx,z:leg.origin[1]+(distance-leg.start)*leg.dz,
    dx:leg.dx*direction,dz:leg.dz*direction};
}
