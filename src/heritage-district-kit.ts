import { frame, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import { type Wall, walls } from './hitec-facade';

export function yard(art:SiteArt,x:number,z:number,turn=0) {
  const c=Math.cos(turn),s=Math.sin(turn);
  const at=(u:number,v:number):MapPoint=>[x+c*u-s*v,z+s*u+c*v];
  const point=(u:number,v:number,y:number):Point3=>[x+c*u-s*v,y,z+s*u+c*v];
  const grade=(u:number,v:number)=>art.floor(...at(u,v));
  const rectangle=(u:number,v:number,w:number,d:number):Ring=>[
    at(u-w/2,v-d/2),at(u+w/2,v-d/2),at(u+w/2,v+d/2),at(u-w/2,v+d/2),
  ];
  const box=(u:number,v:number,w:number,d:number,h:number,y:number,color:string,finish?:Parameters<SiteArt['box']>[8])=>{
    art.box(...at(u,v),w,d,h,y,color,-turn,finish);
  };
  return {at,point,rectangle,box,grade,angle:-turn,turn};
}
export type Yard=ReturnType<typeof yard>;

export function flutedColumn(art:SiteArt,x:number,z:number,base:number,height:number,r:number,color:string,cap=color) {
  art.box(x,z,r*2.45,r*2.45,height*.075,base,cap);
  art.cylinder(x,z,r,height*.84,base+height*.081,color,12,r*.78);
  art.cylinder(x,z,r*.80,height*.072,base+height*.873,cap,12,r*1.18);
  art.box(x,z,r*2.38,r*2.38,height*.061,base+height*.942,cap);
}

export function doorOn(art:SiteArt,face:Wall,t:number,y:number,w:number,h:number,trim:string,inner:string,
  style:'pointed'|'round'|'scallop'='pointed',lit=false) {
  const [x,,z]=face.point(t,y,.027),[gx,,gz]=face.point(t,y+.025,.049);
  const angle=Math.atan2(face.nx,face.nz);
  if(style==='scallop'){
    const p=(u:number,v:number,d:number):Point3=>face.point(t+u/face.length,y+v,d);
    const cut=(rw:number,rh:number,offset:number)=>{
      const start=.42*rh;
      const a:Point3[]=[p(-rw/2,0,offset),p(rw/2,0,offset)];
      // Seven equal lobes meet vertical jambs at both spring points.
      for(let i=0;i<=28;i++){
        const th=Math.PI*i/28;
        const scallop=1+.083*Math.abs(Math.sin(th*7));
        a.push(p(Math.cos(th)*rw*.5*scallop,start+Math.sin(th)*rh*.535*scallop,offset));
      }
      return a;
    };
    art.surface(cut(w,h,.025),trim);
    art.surface(cut(w*.72,h*.87,.068),inner);
  }else{
    art.arch(x,z,y,w,h,angle,trim,style==='pointed');
    art.arch(gx,gz,y+.024,w*.73,h*.83,angle,inner,style==='pointed',lit?'lamp':'glass');
  }
  const sillW=w*.54/face.length;
  face.ledge(t-sillW,t+sillW,y-.029,y+.027,.062,trim);
}

export function gable(art:SiteArt,s:Yard,u:number,v:number,w:number,d:number,y:number,rise:number,
  tiles:string,shadow:string,hip=0) {
  const a=s.point(u-w/2,v-d/2,y),b=s.point(u+w/2,v-d/2,y);
  const c=s.point(u+w/2,v+d/2,y),e=s.point(u-w/2,v+d/2,y);
  const west=s.point(u-w/2+hip,v,y+rise),east=s.point(u+w/2-hip,v,y+rise);
  art.surface([a,b,east,west],tiles);
  art.surface([west,east,c,e],shadow);
  art.surface([a,west,e],shadow);
  art.surface([b,c,east],tiles);
  art.beam(west,east,.042,tiles);
  for(let i=1;i<Math.ceil(w/.33);i++){
    const x=-w/2+i*w/Math.ceil(w/.33);
    if(Math.abs(x)>w/2-hip)continue;
    art.beam(s.point(u+x,v,y+rise+.003),s.point(u+x,v+d/2,y+.003),.014,tiles);
  }
}

export function cross(_art:SiteArt,s:Yard,u:number,v:number,y:number,h:number,color:string) {
  s.box(u,v,h*.10,h*.12,h,y,color);
  s.box(u,v,h*.65,h*.13,h*.104,y+h*.58,color);
}

export function wideSteps(_art:SiteArt,s:Yard,u:number,v:number,width:number,climb:number,run:number,
  start:number,color:string,count=8) {
  for(let i=0;i<count;i++){
    const h=climb*(i+1)/count;
    s.box(u,v-i*run/count,width,run/count+.01,h,start,color);
  }
}

export function clock(art:SiteArt,face:Wall,t:number,y:number,r:number,d=.056) {
  const point=(u:number,v:number,offset:number)=>face.point(t+u/face.length,y+v,offset);
  const ring=(rad:number,depth:number)=>Array.from({length:28},(_,i)=>{
    const th=i/28*Math.PI*2;
    return point(rad*Math.cos(th),rad*Math.sin(th),depth);
  });
  art.surface(ring(r,d),'#564e48');
  art.surface(ring(r*.84,d+.006),'#e1dac9');
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,dx=Math.cos(a),dz=Math.sin(a);
    art.beam(point(r*.63*dx,r*.63*dz,d+.012),point(r*.78*dx,r*.78*dz,d+.012),r*.052,'#625a4d');
  }
  art.beam(point(0,0,d+.014),point(-r*.31,r*.37,d+.014),r*.061,'#625347');
  art.beam(point(0,0,d+.016),point(r*.19,r*.66,d+.016),r*.051,'#514b43');
}

export function archedWing(art:SiteArt,outline:Ring,y:number,h:number,stone:string,trim:string,flrs=2,roof?:string) {
  art.prism(outline,y-.15,h+.15,stone,roof??trim,[],roof?'architectural':'solid');
  for(const [side,face] of walls(art,outline).entries()){
    const n=Math.max(1,Math.round(face.length/.51));
    const level=(h-.14)/flrs;
    face.ledge(0,1,y+h-.128,y+h-.057,.048,trim);
    face.ledge(0,1,y-.04,y+.065,.025,trim);
    for(let f=0;f<flrs;f++){
      const low=y+f*level;
      if(f>0)face.ledge(0,1,low+.01,low+.051,.041,trim);
      for(let i=0;i<n;i++){
        const w=Math.min(face.length/n*.57,.34),ht=level*.66;
        if(w<.105)continue;
        doorOn(art,face,(i+.5)/n,low+level*.178,w,ht,trim,'#58665f','pointed',(i+f*7+side*5)%31===2);
      }
    }
  }
  return frame(outline);
}

export function openArch(art:SiteArt,s:Yard,width:number,opening:number,bottom:number,archHeight:number,top:number,depth:number,stone:string,trim:string) {
  const r=opening/2,spring=archHeight*.65;
  for(const side of [-1,1]){
    const pier=(width-opening)/2;
    s.box(side*(r+pier/2),0,pier,depth,top,bottom,stone,'lime-plaster');
    s.box(side*(r+pier/2),0,pier+.09,depth+.08,.088,bottom,trim);
  }
  const aperture=(theta:number):[number,number]=>[Math.cos(theta)*r,bottom+spring+Math.sin(theta)*(archHeight-spring)];
  for(let i=0;i<14;i++){
    const u=aperture(i*Math.PI/14),v=aperture((i+1)*Math.PI/14);
    for(const side of [-1,1]){
      const d=side*depth/2;
      art.surface([s.point(u[0],d,u[1]),s.point(v[0],d,v[1]),s.point(v[0],d,bottom+top),s.point(u[0],d,bottom+top)],stone,'lime-plaster');
      const rim=d+side*.013;
      art.surface([s.point(u[0],rim,u[1]),s.point(v[0],rim,v[1]),
        s.point(v[0]*1.065,rim,v[1]+.067),s.point(u[0]*1.065,rim,u[1]+.067)],i%3===0?stone:trim);
    }
    art.surface([s.point(u[0],-depth/2,u[1]),s.point(u[0],depth/2,u[1]),
      s.point(v[0],depth/2,v[1]),s.point(v[0],-depth/2,v[1])],trim);
  }
  s.box(0,0,width+.11,depth+.13,.065,bottom+top,trim);
}

export function motorbike(art:SiteArt,at:MapPoint,turn:number,body:string,offset=.106) {
  const q=yard(art,...at,turn),y=q.grade(0,0)+offset;
  for(const d of [-.076,.079]){
    art.taperedRod(q.point(-.009,d,y+.026),q.point(.009,d,y+.026),.026,.026,'#303736',8);
  }
  q.box(0,0,.054,.12,.037,y+.031,body);
  q.box(0,-.027,.051,.065,.015,y+.063,'#3f4440');
  q.box(0,.062,.018,.018,.048,y+.04,'#666c69');
  q.box(0,.074,.028,.015,.019,y+.072,'#e9dab6');
  q.box(0,.061,.074,.018,.016,y+.081,'#84908a');
}
