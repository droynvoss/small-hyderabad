import { roadKey } from '../src/hyderabad-flyovers.mjs';

export function roadIndex(roads) {
  const index=new Map();
  for(const road of roads){
    for(const at of [road.p[0],road.p.at(-1)]){
      const key=roadKey(at);
      if(!index.has(key))index.set(key,[]);
      index.get(key).push(road);
    }
  }
  return index;
}

export function roadBetween(index,from,to) {
  const start=roadKey(from),end=roadKey(to);
  return index.get(start)?.find(road=>{
    const a=roadKey(road.p[0]),b=roadKey(road.p.at(-1));
    return (a===start&&b===end)||(a===end&&b===start);
  });
}

export function crossingPoint(a,b,c,d) {
  const dx=b[0]-a[0],dz=b[1]-a[1],ex=d[0]-c[0],ez=d[1]-c[1];
  const deltaX=c[0]-a[0],deltaZ=c[1]-a[1];
  const determinant=dx*ez-dz*ex;
  if(Math.abs(determinant)<1e-9)return;
  const t=(deltaX*ez-deltaZ*ex)/determinant;
  const u=(deltaX*dz-deltaZ*dx)/determinant;
  if(t<0||t>1||u<0||u>1)return;
  return [a[0]+t*dx,a[1]+t*dz];
}

export function intersectingPaths(a,b) {
  for(let i=1;i<a.length;i++){
    for(let j=1;j<b.length;j++){
      const crossing=crossingPoint(a[i-1],a[i],b[j-1],b[j]);
      if(crossing)return crossing;
    }
  }
}

export function inBoxFootprint(polygon,center,angle,width,depth) {
  const c=Math.cos(angle),s=Math.sin(angle);
  let points=polygon.map(([x,z])=>{
    const dx=x-center[0],dz=z-center[1];
    return [c*dx-s*dz,s*dx+c*dz];
  });
  for(const [axis,edge,sign] of [[0,width,1],[0,-width,-1],[1,depth,1],[1,-depth,-1]]){
    if(!points.length)return;
    const clipped=[];
    let previous=points.at(-1),distance=(edge-previous[axis])*sign;
    for(const point of points){
      const next=(edge-point[axis])*sign;
      if((next>=0)!==(distance>=0)){
        const t=distance/(distance-next);
        clipped.push(previous.map((value,i)=>value+(point[i]-value)*t));
      }
      if(next>=0)clipped.push(point);
      previous=point;
      distance=next;
    }
    points=clipped;
  }
  let twiceArea=0,xsum=0,zsum=0;
  for(const [i,[x,z]] of points.entries()){
    const [u,v]=points[(i+1)%points.length];
    const cross=x*v-z*u;
    twiceArea+=cross;xsum+=(x+u)*cross;zsum+=(z+v)*cross;
  }
  if(Math.abs(twiceArea)<.0002)return;
  const x=xsum/(3*twiceArea),z=zsum/(3*twiceArea);
  return {area:Math.abs(twiceArea)/2,point:[center[0]+c*x+s*z,center[1]-s*x+c*z]};
}
