import type {MapPoint, Route, Station} from './transit-data';

type Profile=(station:string,line:string)=>readonly [number,number,number,...unknown[]];

// Build one alignment for viaducts, rails, highlights and rolling stock. Keep
// the original chainages for reading the timetable, including short workings.
export function metroGuideway(route:Route,stations:Station[],profile:Profile):Route {
  if(route.kind!=='metro'||!route.stops.length)return route;
  const distances=[0],points=route.p;
  for(let i=1;i<points.length;i++)distances.push(distances[i-1]+Math.hypot(
    points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  const length=distances.at(-1)!;
  function at(d:number):MapPoint {
    let lo=1,hi=points.length-1;
    while(lo<hi){
      const mid=(lo+hi)>>1;
      if(distances[mid]<d)lo=mid+1;else hi=mid;
    }
    const a=points[lo-1],b=points[lo],t=(d-distances[lo-1])/(distances[lo]-distances[lo-1]||1);
    return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
  }
  const platforms=route.stops.map(stop=>{
    const station=stations.find(s=>s.id===stop.id)!;
    const platform=station.platforms!.find(p=>p.line===route.id)!;
    const [size,,offset]=profile(stop.id,route.id);
    const [x,z]=platform.p,dx=Math.sin(platform.heading),dz=Math.cos(platform.heading);
    const [ax,az]=at(stop.at-1),[bx,bz]=at(stop.at+1);
    const sign=(bx-ax)*dx+(bz-az)*dz<0?-1:1;
    return {x,z,dx:dx*sign,dz:dz*sign,stop,center:stop.at+offset*sign,half:size/2};
  }).sort((a,b)=>a.center-b.center);
  const first=platforms[0],last=platforms.at(-1)!;
  const start=Math.min(0,first.center-first.half-.4),end=Math.max(length,last.center+last.half+.4);
  const p:MapPoint[]=[],stops:Route['stops']=[];
  let cursor=0,total=0;
  function push(point:MapPoint){
    const prev=p.at(-1);
    if(prev){
      const gap=Math.hypot(prev[0]-point[0],prev[1]-point[1]);
      if(gap<.001)return;
      total+=gap;
    }
    p.push(point);
  }
  // Remove digitisation kinks without changing the straight platform faces.
  // Keep samples only where chord error exceeds roughly four centimetres.
  function smooth(d:number):MapPoint{
    const a=at(d-1.5),b=at(d),c=at(d+1.5);
    let x=(a[0]+2*b[0]+c[0])/4,z=(a[1]+2*b[1]+c[1])/4;
    const f=platforms[cursor],v=d-f.stop.at;
    const t=Math.max(0,Math.min(1,1-(Math.abs(d-f.center)-f.half-.5)/6));
    const blend=t*t*(3-2*t);
    x+=(f.x+v*f.dx-x)*blend;
    z+=(f.z+v*f.dz-z)*blend;
    return [x,z];
  }
  push(smooth(start));
  let previous=start;
  for(const target of [...platforms.map(s=>s.center),end]){
    let pending:MapPoint|undefined;
    for(let d=previous+.55;d<target-.01;d+=.55){
      while(cursor+1<platforms.length&&d>(platforms[cursor].center+platforms[cursor+1].center)*.5)cursor++;
      const q=smooth(d);
      if(pending){
        const [x,z]=p.at(-1)!,dx=q[0]-x,dz=q[1]-z;
        if(Math.abs((pending[0]-x)*dz-(pending[1]-z)*dx)>.004*Math.hypot(dx,dz))push(pending);
      }
      pending=q;
    }
    if(pending)push(pending);
    push(smooth(target));
    if(target!==end){
      const {stop}=platforms[cursor];
      stops.push({id:stop.id,at:total,surveyAt:stop.at});
    }
    previous=target;
  }
  return {...route,p,stops};
}
