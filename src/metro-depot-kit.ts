import * as T from 'three';
import { depotCurve,yardGrade } from './metro-depot-routes';
import { metroCar, metroPitch } from './metro-car';
import { yard } from './heritage-district-kit';
import { walls } from './hitec-facade';
import { frame,type Point3,type Ring,type SiteArt } from './site-model-kit';
import { lettering } from './streetscape-model-kit';

const ballast='#a39d8d',steel='#666c69',siding='#d6d5cb',railRed='#a66554';
const gauge=.07175,light='#efdbb5';

// Each branch ends on the next bay's straight, before that bay turns
// towards the common lead. Only the centre line runs past the last switch.
export function shedFan(f:ReturnType<typeof frame>,bays:number,stem:number,spacing=2.65) {
  const lane=(i:number)=>((i+.5)/bays-.5)*f.d;
  const depth=Math.max(stem,bays-1-stem);
  const at=(u:number,i:number)=>f.at(f.w/2+u,lane(i));
  return Array.from({length:bays},(_,i):Ring=>{
    const path:Ring=[at(.32-f.w,i),at(0,i)];
    const side=Math.sign(stem-i);
    if(!side)return [...path,at(2.4+spacing*depth,i)];
    const start=2.4+spacing*(depth-Math.abs(i-stem));
    return [...path,at(start,i),at(start+spacing*.31,i+side*.17),
      at(start+spacing*.69,i+side*.83),at(start+spacing,i+side)];
  });
}

function railStop(art:SiteArt,a:T.Vector3,tangent:T.Vector3){
  const q=yard(art,a.x,a.z,Math.atan2(tangent.z,tangent.x));
  for(const v of [-gauge,gauge]){
    q.box(0,v,.131,.034,.11,a.y-.012,steel);
    q.box(.023,v,.051,.063,.053,a.y+.078,'#392e2b');
  }
  q.box(0,0,.043,.34,.081,a.y+.121,railRed);
  for(const v of [-.111,.111])q.box(0,v,.046,.062,.059,a.y+.132,light);
}

export function* depotRails(art:SiteArt,points:Ring,grade:(x:number,z:number)=>number=yardGrade,
  join?:Ring,buffer=false){
  const line=depotCurve(points);
  // A branch shares its final span with the running line. Stop at the
  // switch instead of laying a second deck through the first one.
  const count=Math.ceil(line.getLength()/.30);
  const end=join?(points.length-2)/(points.length-1):1;
  const trunk=join&&depotCurve(join);
  const throat=trunk?.getSpacedPoints(Math.ceil(trunk.getLength()/.4));
  const a=new T.Vector3(),axis=new T.Vector3(),prev=new T.Vector3();
  const point=(v:number,h:number):Point3=>[a.x-axis.z*v,a.y+h,a.z+axis.x*v];
  const edge=.213;
  let last:Point3[]=[];
  for(let i=0;i<=count;i++){
    const t=line.getUtoTmapping(i/count,0);
    line.getPoint(Math.min(t,end),a);
    line.getTangent(Math.min(t,end),axis);
    const base=art.floor(a.x,a.z),lift=grade(a.x,a.z);
    a.y=base+lift;
    if(!i&&buffer)railStop(art,a,axis);
    let separation=Infinity;
    if(throat&&lift>=1.549){
      for(let j=1;j<throat.length;j++){
        const p=throat[j-1],q=throat[j],dx=q.x-p.x,dz=q.z-p.z;
        const w=T.MathUtils.clamp(((a.x-p.x)*dx+(a.z-p.z)*dz)/(dx*dx+dz*dz),0,1);
        separation=Math.min(separation,Math.hypot(p.x+dx*w-a.x,p.z+dz*w-a.z));
      }
    }
    const h=separation<.56?-.001:-.006;
    const row=[point(-edge,-.046),point(edge,-.046),point(-edge,-.222),point(edge,-.222),
      point(-gauge-.012,h),point(-gauge+.012,h),point(gauge-.012,h),point(gauge+.012,h)];
    if(i){
      const slab=lift>.22;
      if(separation>.265){
        art.surface([last[0],row[0],row[1],last[1]],slab?'#666d70':ballast);
        if(slab){
          for(const k of [0,1])art.surface([last[k],row[k],row[k+2],last[k+2]],'#93998f');
          art.surface([last[2],row[2],row[3],last[3]],'#8f928b');
          if(i%17===0&&lift>.34&&separation>1.05)
            art.box(a.x,a.z,.27,.27,lift-.195,base,'#a0a298',-Math.atan2(axis.z,axis.x));
        }
      }
      for(const k of [4,6])art.surface([last[k],row[k],row[k+1],last[k+1]],slab?'#c1c7c4':steel,'metal');
      if(separation>.52){
        const tie=(u:number,v:number):Point3=>[
          (a.x+prev.x)*.5+axis.x*u-axis.z*v,(a.y+prev.y)*.5-.023,(a.z+prev.z)*.5+axis.z*u+axis.x*v];
        art.surface([tie(-.018,-.142),tie(-.018,.142),tie(.018,.142),tie(.018,-.142)],i%5?'#c9c2af':'#887d69');
      }
    }
    if(t>=end)break;
    prev.copy(a);
    last=row;
    if(i%96===95)yield;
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
export function parkedTrain(art:SiteArt,f:ReturnType<typeof frame>,bay:number,bays:number,u:number,height:number|((x:number,z:number)=>number)=yardGrade()) {
  const q=yard(art,f.x,f.z,-f.angle),v=((bay+.5)/bays-.5)*f.d;
  for(let i=0;i<3;i++){
    const at=u-i*1.96;
    const face=([1,0,-1] as const)[i];
    if(!parkedCars.has(face))parkedCars.set(face,metroCar(face));
    const scale=1.96/metroPitch;
    const car=parkedCars.get(face)!.clone().scale(scale,scale,scale).rotateY(Math.PI/2-q.turn);
    const y=(u:number)=>typeof height==='number'?q.grade(u,v)+height:height(...q.at(u,v));
    const a=y(at-.65),b=y(at+.65);
    car.rotateY(q.turn).rotateZ(Math.atan2(b-a,1.3)).rotateY(-q.turn);
    art.coloredGeometry(car.translate(...q.point(at,v,(a+b)*.5)),'metal');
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
