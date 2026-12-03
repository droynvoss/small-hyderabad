import { project, seededRandom } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { roadSurfaceLift } from './map-geometry';
import { createRoadGrades } from './road-layout.mjs';
import { along, bench, litWalk, railings, walk } from './southeast-art';
import { trace } from './lakes-parks';
import type { Point3, Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

type Spillway={
  road:Ring;
  approaches:[MapPoint,MapPoint];
  gates:[MapPoint,MapPoint];
  count:number;
  edge:number;
  rock:boolean;
};

const geographic=(lon:number,lat:number)=>project(lon,lat) as MapPoint;
const osmanPlan=trace([78.3148,17.3739,78.3203,17.3776],1300,875);
const himayatPlan=trace([78.3622,17.3289,78.3681,17.3339],1300,1102);
const osman:Spillway={
  road:[[-1574.54,318.28],[-1569.54,333.40]],
  approaches:[[-1578.25,307.64],[-1568.77,334.71]],
  gates:[geographic(78.3167588,17.3763357),geographic(78.3169619,17.3757859)],
  count:15,edge:.435,rock:true,
};
const himayat:Spillway={
  road:[[-1073.50,814.42],[-1064.53,828.62]],
  approaches:[[-1075.53,810.20],[-1040.73,866.78]],
  gates:[geographic(78.3639246,17.3317902),geographic(78.3647188,17.3305924)],
  count:17,edge:.435,rock:false,
};
const granite=['#9d9384','#b5a792','#a49a89','#a59b8e','#c2b49d'];
const metal='#777e78';

function curb(art:SiteArt,at:(a:number,v:number,h:number)=>Point3,length:number,edge:number,top:number,paint:string) {
  const parts=Math.ceil(length/.42);
  for(let i=0;i<parts;i++){
    const l=-length/2+length*i/parts,r=-length/2+length*(i+1)/parts;
    const A=at(l,edge-.055,top),B=at(r,edge-.055,top),C=at(r,edge+.055,top),D=at(l,edge+.055,top);
    art.surface([A,B,C,D],paint);
    art.surface([A,at(l,edge-.055,top-.11),at(r,edge-.055,top-.11),B],'#9d998d');
    art.surface([D,at(l,edge+.055,top-.11),at(r,edge+.055,top-.11),C],'#a09b8d');
  }
}

function archMasonry(art:SiteArt,at:(u:number,v:number,h:number)=>Point3,center:number,side:number,bay:number,
  spring:number,rise:number,crown:number,rock:boolean,tint:number) {
  const r=bay*.38,parts=9;
  const colors=rock?granite:['#b1aca1','#b8b4a9','#aaa598','#c2bcad'];
  for(let i=0;i<parts;i++){
    const a=i*Math.PI/parts,b=(i+1)*Math.PI/parts;
    const scale=r+(rock?.067:.047),span=(q:number,radius:number)=>center+Math.cos(q)*radius;
    const inner=(q:number)=>at(span(q,r),side,spring+Math.sin(q)*rise);
    const outer=(q:number)=>at(span(q,scale),side,spring+Math.sin(q)*(rise+.064));
    const A=inner(a),B=inner(b),C=outer(b),D=outer(a);
    art.surface([A,B,C,D],colors[(i+tint)%colors.length]);
    art.surface([D,C,at(span(b,scale),side,crown),at(span(a,scale),side,crown)],colors[(tint+2)%colors.length]);
    art.surface([A,at(span(a,r),side+.13,spring+Math.sin(a)*rise),
      at(span(b,r),side+.13,spring+Math.sin(b)*rise),B],'#8b8577');
  }
}

function* spillway(art:SiteArt,spec:Spillway) {
  const [a,b]=spec.road,[x,z]=a,[u,v]=b,dx=u-x,dz=v-z,roadLength=Math.hypot(dx,dz);
  const turn=Math.atan2(dz,dx);
  const dot=(px:number,pz:number)=>(px-x)*Math.cos(turn)+(pz-z)*Math.sin(turn);
  const axis=spec.gates.map(p=>dot(...p));
  const gateLength=axis[1]-axis[0],half=gateLength/2;
  const fromStart=(axis[0]+axis[1])/2;
  const q=yard(art,x+dx/roadLength*fromStart,z+dz/roadLength*fromStart,turn);
  const bridge={k:'tertiary',p:spec.road,y:1};
  const grade=createRoadGrades([bridge,{k:'tertiary',p:[spec.approaches[0],a]},
    {k:'tertiary',p:[b,spec.approaches[1]]}]);
  const deck=(along:number,side=0)=>{
    const p=q.at(along,side);
    return art.floor(...p)+roadSurfaceLift(bridge)+grade(...p,bridge);
  };
  const at=(along:number,side:number,height:number)=>q.point(along,side,deck(along,side)+height);
  const bay=gateLength/spec.count;
  const upstream=spec.rock?.60:.65,downstream=-.53;
  const wallPaint=spec.rock?'#a69780':'#b1aa9d';
  const capPaint=spec.rock?'#bdb2a0':'#c7c2b5';

  for(let i=0;i<spec.count;i++){
    const l=-half+i*bay,r=l+bay,mid=(l+r)/2,y=deck(mid);

    // The generic road owns the driving surface. Masonry and machinery stop at its edges.
    art.surface([at(l,-spec.edge,-.033),at(r,-spec.edge,-.033),at(r,spec.edge,-.033),at(l,spec.edge,-.033)],wallPaint);
    art.surface([at(l,-spec.edge,-.033),at(r,-spec.edge,-.033),at(r,-spec.edge,-.26),at(l,-spec.edge,-.26)],wallPaint);
    art.surface([at(l,spec.edge,-.035),at(r,spec.edge,-.035),at(r,upstream+.14,-.03),at(l,upstream+.14,-.03)],capPaint);
    art.surface([at(l,downstream,-.08),at(r,downstream,-.08),at(r,downstream,-.24),at(l,downstream,-.24)],wallPaint);
    const foot=Math.min(y-1.25,art.floor(...q.at(l,downstream-.18))-.16);
    q.box(l,downstream+.049,bay*.29,.29,deck(l)-foot-.13,foot,granite[i%granite.length]);
    if(i===spec.count-1)q.box(r,downstream+.05,bay*.30,.29,deck(r)-foot-.13,foot,wallPaint);
    if(spec.rock){
      for(let seam=0;seam<8;seam++){
        const hs=foot+.10+seam*.13;
        q.box(l,downstream-.105,bay*.296,.021,.014,hs,granite[(i+seam+2)%granite.length]);
      }
    }
    archMasonry(art,at,mid,downstream,bay,-.67,spec.rock?.36:.38,-.09,spec.rock,i);

    const [sx,sz]=q.at(mid,upstream-.01),bottom=y-.94;
    q.box(mid,upstream-.015,bay*.797,.052,.80,bottom,'#7d898b','metal');
    q.box(mid,upstream+.021,bay*.716,.028,.74,bottom+.027,spec.rock?'#627887':'#768b92','metal');
    for(let seam=0;seam<5;seam++)
      q.box(mid,upstream+.039,bay*.704,.014,.024,bottom+.081+seam*.125,spec.rock?'#8c999b':'#b0b0aa','metal');
    q.box(l,upstream+.035,bay*.24,.24,.42,deck(l)-.16,capPaint);
    q.box(l,upstream+.04,bay*.29,.27,.037,deck(l)+.253,wallPaint);
    art.cylinder(sx,sz,.026,.35,y+.19,'#777869',7,.019);
    q.box(mid,upstream+.031,bay*.36,.104,.073,y+.50,'#a69e8b','metal');
    q.box(mid,upstream+.037,bay*.30,.043,.042,y+.536,'#6d756d','metal');
    if(i%5===1){
      const [lx,lz]=q.at(mid,-spec.edge-.13);
      const lamp=at(mid,-spec.edge-.13,.47);
      art.cylinder(lx,lz,.029,.48,y-.04,metal,7,.018);
      art.box(lamp[0],lamp[2],.104,.087,.057,lamp[1],'#e2cfa2',0,'lamp');
      art.glow(lamp[0],lamp[2],lamp[1],3.6,5);
    }
    if(i%4===3)yield;
  }

  curb(art,at,gateLength+.27,-spec.edge,.099,capPaint);
  curb(art,at,gateLength+.27,upstream+.14,.104,capPaint);
  for(const side of [-spec.edge-.040,upstream+.16]){
    const n=Math.ceil(gateLength/.37);
    for(let i=0;i<n;i++){
      const l=-half+gateLength*i/n,r=-half+gateLength*(i+1)/n;
      art.beam(at(l,side,.098),at(l,side,.224),.024,metal);
      for(const h of [.119,.215])art.beam(at(l,side,h),at(r,side,h),.021,metal);
    }
  }
  for(const tip of [-1,1]){
    const f=tip*(half+.17),base=deck(f)-.10;
    q.box(f,upstream+.057,.32,.26,.45,base,wallPaint);
    q.box(f,upstream+.057,.41,.31,.067,base+.438,capPaint);
  }
}

export function* osmanDam(art:SiteArt) {
  yield* spillway(art,osman);
  const walkline:Ring=[[395,144],[373,139],[343,132],[294,132],[253,140],[210,135],[157,129],[106,101]]
    .map(([x,z])=>osmanPlan(x,z));
  walk(art,walkline,.24,'#b8a58a',.123);
  litWalk(art,walkline,2.3,.27);
  along(walkline,1.53,([x,z],angle,i)=>{
    if(i%3===1)bench(art,x+Math.sin(angle)*.25,z-Math.cos(angle)*.25,angle);
  });
  const [x,z]=osmanPlan(77,105);
  const q=yard(art,x,z,1.2);
  const y=q.grade(0,0)+.11;
  q.box(0,0,.92,.71,.056,y,'#b9ae9b');
  railings(art,[q.at(-.49,-.41),q.at(.48,-.41),q.at(.48,.39)],.18,'#8b8e82');
  along(walkline,.98,([x,z],heading,i)=>{
    const n=i%3===1?.32:.37,p:MapPoint=[x-Math.sin(heading)*n,z+Math.cos(heading)*n];
    const y=art.floor(...p);
    art.rock(...p,.16+i%4*.044,.11+i%3*.05,y-.045,granite[i%granite.length],heading);
    if(i%5===2)art.box(...p,.25,.161,.075,y+.074,'#b8ad95',-heading);
  });
}

export function* himayatDam(art:SiteArt) {
  yield* spillway(art,himayat);
  const stones=seededRandom(347);
  const shelf:Ring=[[423,478],[510,473],[574,497],[617,532],[681,573],[635,616],[573,623],[531,657],[498,609]]
    .map(([x,z])=>himayatPlan(x,z));
  along(shelf,1.24,([x,z],angle,i)=>{
    const r=.18+stones()*.37;
    art.rock(x,z,r,r*(.17+stones()*.34),art.floor(x,z)+.044,granite[i%granite.length],angle);
  });
  const approach:Ring=[[600,450],[624,465],[661,481],[710,502],[762,527]].map(([x,z])=>himayatPlan(x,z));
  along(approach,.52,([x,z],angle,i)=>{
    const p:MapPoint=[x-Math.sin(angle)*.15,z+Math.cos(angle)*.15],y=art.floor(...p);
    art.box(...p,.44,.20,.087,y-.04,granite[i%granite.length],-angle);
    if(i%3===0)art.rock(...p,.20,.11,y+.035,'#a99a83',angle);
  });
}
