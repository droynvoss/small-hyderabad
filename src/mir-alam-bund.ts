import type { MapPoint } from './transit-data';
import type { Point3, Ring, SiteArt } from './site-model-kit';
import survey from './civic-and-school-survey.json';

const shore=survey.miralam.shore as Ring;
const seams=[1,5,8,11,14,17,20,24,27,30,33,36,39,41,43,47,49,51,54];
const springing:Ring=[[-278.19,599.68],[-277,604.87],...seams.map(i=>shore[i]),[-209.54,652.58]];
const masonry=['#8e8270','#9c8e78','#a29782','#918672'];
const joints='#776c5c';

function arch(a:MapPoint,b:MapPoint,depth:number,along:number):MapPoint {
  const dx=b[0]-a[0],dz=b[1]-a[1],span=Math.hypot(dx,dz);
  const offset=span*.5*Math.sin(along)-depth;
  const u=(1-Math.cos(along))*.5;
  return [a[0]+dx*u-dz/span*offset,a[1]+dz*u+dx/span*offset];
}

function level(art:SiteArt,p:MapPoint,y:number):Point3 {
  return [p[0],art.floor(...p)+y,p[1]];
}

export function* mirAlamBund(art:SiteArt) {
  for(let bay=0;bay<springing.length-1;bay++){
    const a=springing[bay],b=springing[bay+1];
    const width=.40+Math.min(.16,Math.hypot(b[0]-a[0],b[1]-a[1])*.028);
    const steps=12,crest=.58;
    const inside=Array.from({length:steps+1},(_,i)=>arch(a,b,width-.035,Math.PI*i/steps));
    art.grade(inside,.115,bay%4===0?'#9b9f79':'#9ca77e');
    for(let section=0;section<steps;section++){
      const angle=Math.PI*section/steps,next=Math.PI*(section+1)/steps;
      const p=arch(a,b,0,angle),q=arch(a,b,0,next);
      const r=arch(a,b,width,next),s=arch(a,b,width,angle);
      for(let row=0;row<5;row++){
        const low=-.48+row*.205,high=row===4?crest:low+.188;
        const tint=masonry[(bay*7+row*3+Math.floor((section+row%2)/2))%masonry.length];
        art.surface([level(art,p,low),level(art,q,low),level(art,q,high),level(art,p,high)],tint);
        if(row<4)art.surface([level(art,p,high),level(art,q,high),level(art,q,high+.017),level(art,p,high+.017)],joints);
      }
      art.surface([level(art,r,-.32),level(art,s,-.32),level(art,s,crest),level(art,r,crest)],masonry[(bay+section)%4]);
      art.surface([level(art,s,crest),level(art,p,crest),level(art,q,crest),level(art,r,crest)],section%3===0?'#b2a58e':'#a69a84');
    }
    const dx=b[0]-a[0],dz=b[1]-a[1],span=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx);
    const x=a[0]+dz/span*.31,z=a[1]-dx/span*.31,grade=art.floor(x,z);
    art.box(x,z,.37,1.23,.89,grade-.37,'#918472',angle);
    art.box(x,z,.34,.88,.19,grade+.38,'#a39983',angle);
    art.box(x,z,.32,.64,.075,grade+.55,'#b2a38b',angle);
    yield;
  }
  for(const [x,z] of [[-277.1,599.45],[-209.59,651.9]] as Ring){
    const y=art.floor(x,z);
    art.box(x,z,.68,.86,.38,y-.11,'#a99a81',-.42);
    art.box(x,z,.73,.91,.072,y+.27,'#b7aa92',-.42);
    for(let n=0;n<5;n++)art.rock(x+.30+Math.sin(n*2.3)*.52,z-.39-n*.21,.12+n*.037,.16,y,'#998f7c',n);
  }
  art.uplight(-275.91,599.08,2.2,2.7);
  art.uplight(-208.83,651.46,2.0,2.4);
}
