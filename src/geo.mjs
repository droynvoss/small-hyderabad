export const ORIGIN = [78.465, 17.405];
export const METRES_PER_MAP_UNIT = 10;
export function project(lon, lat) { return [(lon - ORIGIN[0]) * 10620, (ORIGIN[1] - lat) * 11132]; }
export function unproject(x, z) { return [x / 10620 + ORIGIN[0], ORIGIN[1] - z / 11132]; }
export function simplify(points, tolerance = 0.4) {
  if (points.length <= 3) return points;
  const sq = tolerance*tolerance;
  const dist = (p,a,b) => {
    let x=a[0],y=a[1],dx=b[0]-x,dy=b[1]-y;
    if(dx||dy) {const t=((p[0]-x)*dx+(p[1]-y)*dy)/(dx*dx+dy*dy);if(t>1){x=b[0];y=b[1];}else if(t>0){x+=dx*t;y+=dy*t;}}
    return (p[0]-x)**2+(p[1]-y)**2;
  };
  function step(first,last,result) {
    let max=sq,index=0;
    for(let i=first+1;i<last;i++){const d=dist(points[i],points[first],points[last]);if(d>max){max=d;index=i;}}
    if(max>sq){if(index-first>1)step(first,index,result);result.push(points[index]);if(last-index>1)step(index,last,result);}
  }
  const result=[points[0]];step(0,points.length-1,result);result.push(points.at(-1));return result;
}
export function pointInPolygon(x,z,points) {
  let inside=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++) {
    const a=points[i],b=points[j];
    if(((a[1]>z)!==(b[1]>z)) && x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]) inside=!inside;
  }
  return inside;
}
export function seededRandom(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
