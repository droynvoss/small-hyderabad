import { walls, word } from './hitec-facade';
import type { Point3, Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

export function parkingLane(art:SiteArt,points:Ring,width:number,direction=0) {
  art.path(points,width+.12,.052,'#b7b2a5');
  art.path(points,width,.066,'#686e6c');
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i];
    const distance=Math.hypot(a-x,b-z);
    if(distance<.55)continue;
    const dx=(a-x)/distance,dz=(b-z)/distance;
    const at=(along:number,across:number):MapPoint=>[x+dx*along-dz*across,z+dz*along+dx*across];
    for(const side of [-1,1]){
      art.path([at(.035,side*width*.40),at(distance-.035,side*width*.40)],.023,.077,'#b8b0a0');
    }
    if(direction===0)continue;
    for(let n=.63;n<distance-.28;n+=1.20){
      const tip=at(n+.15*direction,0),left=at(n-.10*direction,-.12),right=at(n-.10*direction,.12);
      art.path([at(n-.27*direction,0),tip],.033,.087,'#eee3c3');
      art.path([left,tip,right],.034,.087,'#eee3c3');
    }
  }
}

export function parkingPortal(art:SiteArt,outline:Ring,point:MapPoint,width:number,label:string,trim:string) {
  const [x,z]=point;
  const faces=walls(art,outline);
  const position=(face:typeof faces[number])=>{
    const [a,,b]=face.point(0,0),[c,,d]=face.point(1,0);
    const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/(face.length*face.length)));
    const [px,,pz]=face.point(t,0);
    return {t,distance:Math.hypot(px-x,pz-z)};
  };
  const face=faces.filter(edge=>edge.length>width*1.3).reduce((best,edge)=>
    position(edge).distance<position(best).distance?edge:best);
  const half=width/face.length*.5;
  const t=Math.min(.97-half,Math.max(.03+half,position(face).t));
  const a=t-half,b=t+half;
  const [px,,pz]=face.point(t,0,.09),y=art.floor(px,pz)+.065;
  face.ledge(a-.03,b+.03,y+.33,y+.53,.234,trim);
  face.panel(a,b,y-.06,y+.35,'#293234','solid',.065);
  face.panel(a+.013,b-.013,y+.269,y+.321,'#67746c','metal',.083);
  for(const side of [a,b]){
    const [u,,v]=face.point(side,y,.20);
    art.box(u,v,.079,.079,.371,y-.005,trim);
    art.box(u,v,.086,.086,.053,y+.235,'#d9b661');
  }
  word(face,label,t,y+.440,Math.min(.032,width/(label.length*4.5)),'#f0e5c8',false,.245,'lamp');
  const [lx,,lz]=face.point(t,y,.249);
  art.glow(lx,lz,y+.30,2.2,4.1);
}

export function parkingSpaces(art:SiteArt,start:MapPoint,end:MapPoint,count:number,side:number,offset=.073) {
  const [x,z]=start,[a,b]=end,len=Math.hypot(a-x,b-z);
  const dx=(a-x)/len,dz=(b-z)/len;
  for(let i=0;i<=count;i++){
    const t=i/count*len,u=x+dx*t,v=z+dz*t;
    const p:MapPoint=[u-dz*.43*side,v+dx*.43*side];
    art.path([[u,v],p],.019,offset,'#ede1c6');
  }
}

export function glazedCanopy(art:SiteArt,edge:Ring,height:number,n=18) {
  const [a,control,b]=edge;
  const at=(t:number,f:number):Point3=>{
    const v=1-t,x=a[0]*v+b[0]*t,z=a[1]*v+b[1]*t;
    const ox=2*v*t*(control[0]-(a[0]+b[0])*.5),oz=2*v*t*(control[1]-(a[1]+b[1])*.5);
    return [x+ox*f,height+.042+Math.sin(Math.PI*t)*(.125+.075*(1-f)),z+oz*f];
  };
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n;
    art.surface([at(a,0),at(a,1),at(b,1),at(b,0)],i%2?'#718d93':'#91a5a5','roof-glazing');
    art.beam(at(a,.03),at(a,.98),.034,'#e0dfcd');
    art.beam(at(a,1),at(b,1),.034,'#d7d9cc');
    art.beam(at(a,0),at(b,0),.044,'#d4d6c7');
  }
}
