import { doorOn,yard,type Yard } from './heritage-district-kit';
import { edgeFacing,walls,word } from './hitec-facade';
import { gardenGatePoint,secondGardenGate } from './nampally-layout';
import type { Point3,SiteArt } from './site-model-kit';

const cream='#e5dfcd',rim='#eee6d2',shadow='#c4bca9',iron='#596953';
const curve=[[-.83,0],[-.83,.38],[-.72,.48],[-.79,.61],[-.77,.75],[-.66,.89],
  [-.49,1.00],[-.25,1.13],[-.07,1.25],[0,1.37],[.07,1.25],[.25,1.13],[.49,1.00],
  [.66,.89],[.77,.75],[.79,.61],[.72,.48],[.83,.38],[.83,0]] as const;

function masonryArch(art:SiteArt,q:Yard,u:number,w:number,h:number,cap:number,y:number){
  const v=.15;
  const at=(i:number,side:number):Point3=>q.point(u+curve[i][0]*w,side*v,y+curve[i][1]*h);
  for(let i=1;i<curve.length;i++){
    const a=u+curve[i-1][0]*w,b=u+curve[i][0]*w;
    if(a===b)continue;
    for(const side of [-1,1]){
      art.surface([at(i-1,side),at(i,side),q.point(b,side*v,y+cap),q.point(a,side*v,y+cap)],side>0?cream:shadow);
      art.beam(q.point(a,side*(v+.008),y+curve[i-1][1]*h),
        q.point(b,side*(v+.008),y+curve[i][1]*h),.016,rim);
    }
    art.surface([at(i-1,-1),at(i-1,1),at(i,1),at(i,-1)],shadow);
  }
}

function tower(art:SiteArt,q:Yard,u:number,y:number,tall:boolean){
  const w=tall?.32:.23,d=tall?.36:.28,h=tall?1.20:.76;
  const base=q.rectangle(u,0,w,d);
  art.prism(base,y-.055,h+.055,cream,shadow);
  for(const face of walls(art,base)){
    for(const [a,b] of [[.07,.095],[h*.60,h*.64],[h-.036,h-.016]]){
      face.ledge(0,1,y+a,y+b,.029,rim);
    }
    face.panel(.20,.80,y+.129,y+h*.54,'#d9d0bd','solid',.008);
    if(tall)doorOn(art,face,.5,y+.805,.122,.23,rim,'#6d675a','scallop');
  }
  q.box(u,0,w+.09,d+.09,.053,y+h-.035,rim);
  for(const a of [-1,1])for(const b of [-1,1]){
    q.box(u+a*(w/2-.026),b*(d/2-.027),.064,.058,.064,y+h+.020,cream);
  }
}

function innerGate(art:SiteArt,q:Yard,u:number,y:number){
  masonryArch(art,q,u,.245,.285,.55,y);
  q.box(u,0,.43,.315,.065,y+.50,cream);
  for(const n of [-1,0,1]){
    q.box(u+n*.126,.155,.063,.019,.084,y+.450,'#d2c8b3');
  }
}

export function publicGardensGate(art:SiteArt){
  const q=yard(art,...gardenGatePoint,-2.34),y=q.grade(0,0)+.031;
  art.path([q.at(0,.69),q.at(0,0),q.at(0,-1.28)],.89,.055,'#b8b0a1');
  for(const u of [-.58,.58])tower(art,q,u,y,true);
  for(const u of [-1.27,1.27])tower(art,q,u,y,false);
  masonryArch(art,q,0,.50,.516,.916,y);
  for(const u of [-.923,.923])innerGate(art,q,u,y);
  q.box(0,0,.89,.31,.060,y+.91,cream);
  q.box(0,0,.99,.37,.042,y+.965,rim);
  q.box(0,0,1.01,.37,.046,y+1.151,rim);
  const gallery=walls(art,q.rectangle(0,0,.94,.31));
  for(const face of gallery.filter(face=>face.length>.80)){
    for(const t of [.20,.35,.5,.65,.80]){
      doorOn(art,face,t,y+.997,.085,.131,rim,'#60594e','scallop');
    }
  }
  const bay=q.rectangle(0,.157,.216,.169);
  art.prism(bay,y+.956,.227,cream,shadow);
  for(const face of walls(art,bay)){
    doorOn(art,face,.5,y+1.003,.092,.122,rim,'#554e45','scallop');
  }
  q.box(0,.159,.248,.187,.027,y+1.165,rim);
  const front=edgeFacing(gallery,-Math.sin(q.turn),Math.cos(q.turn));
  front.panel(.18,.82,y+.741,y+.825,'#ced1bd','solid',.011);
  word(front,'PUBLIC GARDENS',.5,y+.768,.018,'#8b5149',false,.022,'lamp');
  for(const u of [-.61,.61,-1.26,1.26]){
    art.uplight(...q.at(u,.41),1.65,u*u>.5?3.1:5.8);
  }
}

export function sideGardenGate(art:SiteArt){
  const q=yard(art,...secondGardenGate,-1.40),y=q.grade(0,0)+.028;
  art.path([q.at(0,-1.32),q.at(0,0),q.at(0,.66)],.56,.055,'#bcb3a2');
  for(const u of [-.46,.46]){
    q.box(u,0,.182,.194,.50,y,cream);
    q.box(u,0,.229,.237,.043,y+.489,rim);
    q.box(u,0,.176,.189,.036,y+.530,shadow);
    const v=-.21;
    for(let n=0;n<8;n++)q.box(u-n*Math.sign(u)*.033,v,.014,.017,.36,y+.049,iron);
    q.box(u-Math.sign(u)*.12,v,.26,.023,.038,y+.355,iron);
    art.uplight(...q.at(u,.36),1.55,4.1);
  }
}
