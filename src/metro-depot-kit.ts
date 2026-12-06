import * as T from 'three';
import { yard,type Yard } from './heritage-district-kit';
import { walls } from './hitec-facade';
import { frame,type Point3,type Ring,type SiteArt } from './site-model-kit';
import { lettering } from './streetscape-model-kit';

const ballast='#a39d8d',steel='#666c69',slab='#bbb8aa',siding='#d6d5cb',railRed='#a66554';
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
  const low=Math.min(...q.rectangle(0,0,f.w,f.d).map(p=>art.floor(...p)));
  const y=Math.max(low,art.floor(f.x,f.z));
  const fit=(along:number,across:number,h:number)=>q.point(along,across,y+h);
  art.prism(q.rectangle(0,0,f.w+.08,f.d+.06),low-.07,y-low+.131,slab,'#a5a398');
  q.box(-f.w/2,0,.136,f.d,height,y+.055,'#b6b8ad');
  for(const sign of [-1,1]){
    q.box(0,sign*f.d*.5,f.w,.13,height,y+.055,tint,'metal');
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
    q.box(front,v,.19,.115,height-.17,y+.054,'#e0dfd2');
    q.box(front+.104,v,.016,.118,.088,y+.302,railRed);
    q.box(front+.104,v,.016,.118,.028,y+.327,'#e7d7aa');
  }
  for(let i=0;i<bays;i++){
    const v=((i+.5)/bays-.5)*f.d;
    q.box(front-.25,v,.41,.079,.029,y+height-.237,light,'lamp');
    if(i%2===0){
      const [x,z]=q.at(front-.36,v);
      art.glow(x,z,y+height-.23,2.70,3.0);
    }
    for(const s of [-1,1])q.box(front-.16,v+s*f.d/bays*.34,.33,.027,.014,y+.066,'#d5b972');
    for(const u of [-f.w*.25,.05,f.w*.24]){
      q.box(u,v,.56,.050,.025,y+height-.174,light,'lamp');
      q.box(u,v+.27,.055,.048,.28,y+.074,'#b68b59');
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

function trainCar(q:Yard,at:number,v:number,y:number,end:number){
  const shell='#c4ced1',face='#587f9c',glass='#384e5b';
  q.box(at,v,1.77,.264,.185,y+.060,shell,'metal');
  q.box(at,v,1.75,.228,.044,y+.237,'#d8ded5','metal');
  q.box(at,v,1.78,.274,.032,y+.065,'#6f7e7f');
  for(const side of [-1,1]){
    q.box(at,v+side*.137,1.77,.012,.042,y+.094,'#ac4b43');
    for(let n=0;n<6;n++){
      const u=at+(n-2.5)*.255;
      q.box(u,v+side*.139,.177,.015,.065,y+.158,glass,'glass');
      if(n===1||n===4){
        q.box(u-.087,v+side*.142,.015,.011,.142,y+.092,'#839293');
        q.box(u+.087,v+side*.142,.015,.011,.142,y+.092,'#839293');
      }else if(n%3===0)q.box(u,v+side*.148,.13,.013,.037,y+.169,'#d8c39d','window-light');
    }
    for(const u of [-.59,.59])q.box(at+u,v+side*.095,.26,.065,.067,y+.005,'#535857');
  }
  for(const u of [-.34,.27]){
    q.box(at+u,v,.266,.176,.030,y+.275,'#aab7b7');
    for(let n=0;n<5;n++)q.box(at+u+(n-2)*.031,v,.009,.131,.010,y+.303,'#7a8685');
  }
  if(end){
    q.box(at+end*.89,v,.13,.241,.183,y+.073,face);
    q.box(at+end*.959,v,.017,.218,.071,y+.163,glass,'glass');
    for(const a of [-.065,.065])q.box(at+end*.969,v+a,.019,.039,.024,y+.098,'#e9d19e','lamp');
  }
}

export function parkedTrain(art:SiteArt,f:ReturnType<typeof frame>,bay:number,bays:number,u:number,height=.152) {
  const q=yard(art,f.x,f.z,-f.angle),v=((bay+.5)/bays-.5)*f.d;
  for(let i=0;i<3;i++){
    const at=u-i*1.96;
    trainCar(q,at,v,q.grade(at,v)+height,i===0?1:i===2?-1:0);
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
