import type { MapPoint } from './transit-data';
import type { Point3, Ring, SiteArt } from './site-model-kit';
import { arch, archSteps, springing } from './mir-alam-shore';
import { reservoirGardens } from './mir-alam-gardens';

const masonry=['#8e8270','#9c8e78','#a29782','#918672'];
const joints='#776c5c';

function level(art:SiteArt,p:MapPoint,y:number):Point3 {
  return [p[0],art.floor(...p)+y,p[1]];
}

export function* mirAlamBund(art:SiteArt) {
  for(let bay=0;bay<springing.length-1;bay++){
    const a=springing[bay],b=springing[bay+1];
    const width=.40+Math.min(.16,Math.hypot(b[0]-a[0],b[1]-a[1])*.028);
    const steps=archSteps,crest=.58;
    const inside=Array.from({length:steps+1},(_,i)=>arch(a,b,width-.023,Math.PI*i/steps));
    art.grade(inside,.133,bay%4===0?'#829d56':'#79924e');
    const count=(bay*7)%5;
    for(let n=0;n<count;n++){
      const angle=.64+n*.47+.37*Math.sin(bay);
      const [x,z]=arch(a,b,width+.29+.14*(n%2),angle);
      const r=.12+.067*(n%3);
      art.ellipsoid(x,z,art.floor(x,z)+.172,r,r*.86,r*1.21,n%2?'#507b43':'#688c48');
    }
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
  yield* reservoirGardens(art);
  art.uplight(-275.91,599.08,2.2,2.7);
  art.uplight(-208.83,651.46,2.0,2.4);
}
