import * as T from 'three';
import { metroCar, metroPitch } from './metro-car';
import { yard } from './heritage-district-kit';
import { walls } from './hitec-facade';
import { frame,type Point3,type Ring,type SiteArt } from './site-model-kit';
import { lettering } from './streetscape-model-kit';

const ballast='#a39d8d',steel='#666c69',siding='#d6d5cb',railRed='#a66554';
const gauge=.082,light='#efdbb5';

export function* depotRails(art:SiteArt,line:T.Curve<T.Vector3>,elevated: (x:number,z:number)=>boolean = ()=>false){
  const n=Math.max(1,Math.ceil(line.getLength()/.60));
  const a=new T.Vector3(),tangent=new T.Vector3(),b=new T.Vector3();
  const point=(offset:number,height:number):Point3=>[a.x-tangent.z*offset,a.y+height,a.z+tangent.x*offset];
  let last:Record<number,Point3>={};
  const edge=.205;
  const offsets=[-edge,-gauge-.011,-gauge+.011,gauge-.011,gauge+.011,edge];
  for(let nudge=0;nudge<=n;nudge++){
    const t=nudge/n;
    line.getPointAt(t,a);line.getTangentAt(t,tangent);
    const p=Object.fromEntries(offsets.map(o=>[o,point(o,Math.abs(o)>.2?-.074:.032)]));
    if(nudge>0){
      const raised=elevated(a.x,a.z);
      art.surface([last[-edge],p[-edge],p[edge],last[edge]],raised?'#a4a79e':ballast);
      if(raised){
        for(const side of [-edge,edge])art.beam(last[side],p[side],.155,'#a9ada5',.075);
        if(nudge%9===1)art.box(a.x,a.z,.25,.25,a.y-art.floor(a.x,a.z)-.12,art.floor(a.x,a.z),
          '#a0a298',-Math.atan2(tangent.z,tangent.x));
      }
      for(const side of [-1,1]){
        const x=side*gauge-.011,z=side*gauge+.011;
        art.surface([last[x],p[x],p[z],last[z]],steel,'metal');
      }
      for(const alpha of [.30,.71]){
        line.getPointAt((nudge-1+alpha)/n,b);
        const edge=(along:number,across:number):Point3=>[
          b.x+tangent.x*along-tangent.z*across,b.y+.017,b.z+tangent.z*along+tangent.x*across,
        ];
        art.surface([edge(-.015,-.142),edge(-.015,.142),edge(.015,.142),edge(.015,-.142)],
          nudge%5===0?'#887d69':'#c9c2af');
      }
    }
    last=p;
    if(nudge%51===50)yield;
  }
}

export function* depotShed(art:SiteArt,f:ReturnType<typeof frame>,bays:number,height:number,label:string,tint:string) {
  const q=yard(art,f.x,f.z,-f.angle);
  const floor=q.rectangle(0,0,f.w+.08,f.d+.06);
  const {low,high}=art.gradeRange(floor);
  // The rails and parked trains follow grade. Drape the shed floor at the
  // same offset, keeping a level roof with full clearance at its uphill end.
  const y=high;
  const fit=(along:number,across:number,h:number)=>q.point(along,across,y+h);
  art.grade(floor,.061,'#a5a398');
  q.box(-f.w/2,0,.136,f.d,height+y-low+.105,low-.05,'#b6b8ad');
  for(const sign of [-1,1]){
    q.box(0,sign*f.d*.5,f.w,.13,height+y-low+.105,low-.05,tint,'metal');
    for(let i=0;i<Math.floor(f.w/.34);i++){
      const u=-f.w*.5+.21+i*.34;
      q.box(u,sign*(f.d*.5+.073),.024,.014,height*.91,y+.074,i%5===0?'#a2aaa1':'#bbbcaf','metal');
      if(i%6===2){
        q.box(u,sign*(f.d*.5+.082),.23,.013,height*.22,y+.47,'#819395','glass');
        if(i%2===0)q.box(u+.012,sign*(f.d*.5+.090),.075,.014,height*.16,y+.48,light,'window-light');
      }
    }
  }
  const edge=walls(art,q.rectangle(0,0,f.w,f.d))[1];
  const front=f.w*.5;
  q.box(front,0,.144,f.d+.13,.27,y+height-.22,siding,'metal');
  q.box(front+.075,0,.05,f.d+.17,.047,y+height+.055,'#939d96');
  lettering(edge,label,y+height-.067,'#4b6569',Math.min(.028,f.d/(label.length*4.35)),.50,.081);
  for(let i=0;i<=bays;i++){
    const v=(i/bays-.5)*f.d;
    q.box(front,v,.19,.115,height-.17+y-low,low+.054,'#e0dfd2');
    q.box(front+.104,v,.016,.118,.088,y+.302,railRed);
    q.box(front+.104,v,.016,.118,.028,y+.327,'#e7d7aa');
  }
  for(let i=0;i<bays;i++){
    const v=((i+.5)/bays-.5)*f.d;
    q.box(front-.25,v,.41,.079,.029,y+height-.237,light,'lamp');
    // Recessed inspection channel, painted keep-clear strips and bay signals.
    art.path([q.at(-f.w*.375,v),q.at(f.w*.375,v)],.115,.071,'#585f61');
    for(const side of [-1,1]){
      const walk=v+side*f.d/bays*.40;
      art.path([q.at(-f.w*.48,walk),q.at(f.w*.48,walk)],.027,.074,'#e3bd5f');
      for(let j=0;j<4;j++)q.box(front-.16-j*.104,walk,.038,.098,.012,q.grade(front-.16-j*.104,walk)+.078,j%2?'#353f40':'#f3ce6a');
    }
    q.box(front+.084,v-.19,.048,.071,.12,y+.56,'#344146');
    q.box(front+.112,v-.19,.012,.046,.039,y+.621,i%3===0?'#65c387':'#d55c45','accent-lamp');
    if(i%2===0){
      const [x,z]=q.at(front-.36,v);
      art.glow(x,z,y+height-.23,2.70,3.0);
    }
    for(const s of [-1,1])q.box(front-.16,v+s*f.d/bays*.34,.33,.027,.014,q.grade(front-.16,v+s*f.d/bays*.34)+.066,'#d5b972');
    for(const u of [-f.w*.25,.05,f.w*.24]){
      q.box(u,v,.56,.050,.025,y+height-.174,light,'lamp');
      q.box(u,v+.27,.055,.048,.28,q.grade(u,v+.27)+.074,'#b68b59');
    }
  }
  yield;
  for(const s of [-1,1]){
    art.surface([fit(-f.w*.51,0,height+.20),fit(f.w*.508,0,height+.20),
      fit(f.w*.515,s*(f.d*.5+.09),height+.066),fit(-f.w*.515,s*(f.d*.5+.09),height+.066)],tint,'metal');
    for(let i=0;i<Math.round(f.w/.29);i++){
      const u=-f.w*.49+i*.29;
      art.beam(fit(u,0,height+.206),fit(u,s*(f.d*.5+.09),height+.076),.012,i%4===0?'#abada5':'#b6bcb5');
    }
  }
  for(const pos of [-.34,-.11,.14,.36]){
    const u=pos*f.w;
    q.box(u,0,.18,f.d*.73,.040,y+height+.177,'#9caaaa','glass');
    q.box(u,.0,.053,f.d*.76,.045,y+height+.208,'#b6beba','metal');
  }
  art.beam(fit(-f.w*.515,0,height+.22),fit(f.w*.518,0,height+.22),.047,'#a8afa8');
}

// SiteArt consumes geometry while batching. Clone from the three parked poses.
const parkedCars=new Map<number,T.BufferGeometry>();
export function parkedTrain(art:SiteArt,f:ReturnType<typeof frame>,bay:number,bays:number,u:number,height=.152) {
  const q=yard(art,f.x,f.z,-f.angle),v=((bay+.5)/bays-.5)*f.d;
  for(let i=0;i<3;i++){
    const at=u-i*1.96;
    const face=([1,0,-1] as const)[i];
    if(!parkedCars.has(face))parkedCars.set(face,metroCar(face));
    const scale=1.96/metroPitch;
    const car=parkedCars.get(face)!.clone().scale(scale,scale,scale).rotateY(Math.PI/2-q.turn);
    art.coloredGeometry(car.translate(...q.point(at,v,q.grade(at,v)+height)),'metal');
  }
}

export function solarRows(art:SiteArt,ring:Ring) {
  const f=frame(ring),s=yard(art,f.x,f.z,-f.angle);
  for(let row=0;row<Math.max(2,Math.floor(f.d/.54));row++){
    const v=-f.d*.46+.21+.54*row;
    for(let col=0;col<Math.floor(f.w/.67);col++){
      const u=-f.w*.48+.28+col*.67,y=s.grade(u,v);
      const p=(x:number,z:number,h:number)=>s.point(u+x,v+z,y+h);
      art.surface([p(-.299,-.172,.145),p(.3,-.172,.145),p(.3,.178,.225),p(-.299,.178,.225)],
        ['#566c7c','#5d7181','#536a78'][col%3],'glass');
      art.beam(p(-.30,-.173,.149),p(.30,-.173,.149),.014,'#a4ada5');
      art.beam(p(0,-.173,.149),p(0,.18,.227),.010,'#869698');
      if(col%3===0)art.beam(p(0,.10,.069),p(0,.10,.21),.027,steel);
    }
  }
}
