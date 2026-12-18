import { yard } from './heritage-district-kit';
import { walls, word } from './hitec-facade';
import type { Ring, SiteArt } from './site-model-kit';

const stone='#e6ddc9',iron='#404f50';

// Break long runs into level bays so both the plinth and coping follow the grade.
export function estateWall(art:SiteArt,points:Ring,railing=false) {
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[ex,ez]=points[i];
    const q=yard(art,x,z,Math.atan2(ez-z,ex-x));
    const length=Math.hypot(ex-x,ez-z),n=Math.ceil(length/1.28),span=length/n;
    for(let j=0;j<n;j++){
      const u=span*(j+.5),a=q.grade(j*span,0),b=q.grade((j+1)*span,0);
      const base=Math.min(a,b)-.05,top=Math.max(a,b)+(railing?.195:.277);
      q.box(u,0,span+.01,.087,top-base,base,railing?'#e3decd':'#bdb398');
      q.box(u,0,span+.01,.111,.032,top,stone);
      if(railing){
        q.box(u,0,span,.027,.019,top+.138,iron);
        const bars=Math.ceil(span/.098);
        for(let k=1;k<bars;k++)q.box(span*(j+k/bars),0,.013,.013,.118,top+.026,iron);
      }
      if(i>1||j>0){
        q.box(j*span,0,.135,.135,.407,a-.036,stone);
        q.box(j*span,0,.164,.164,.034,a+.37,'#d5c8ae');
      }
    }
  }
}

// Gate endpoints are also the ends of the adjoining walls. Positive v faces the street.
export function estateGate(art:SiteArt,[a,b]:Ring,caption?:string) {
  const q=yard(art,(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[1]-a[1],b[0]-a[0]));
  const half=Math.hypot(a[0]-b[0],a[1]-b[1])/2,y=q.grade(0,0);
  for(const sign of [-1,1]){
    const u=sign*half,base=q.grade(u,0);
    q.box(u,0,.161,.17,y+.55-base,base-.04,stone);
    q.box(u,0,.206,.204,.052,y+.49,'#cabb9e');
    q.box(u,-.21,.028,.41,.24,y+.096,iron);
    art.lamp(...q.at(u,0),y+.556);
  }
  if(!caption)return;
  const arch=(t:number)=>q.point(half*t,0,y+.6+.19*(1-t*t));
  for(let i=-6;i<6;i++)art.beam(arch(i/6),arch((i+1)/6),.036,iron);
  q.box(0,0,half*2,.056,.136,y+.53,iron);
  const face=walls(art,q.rectangle(0,0,half*2,.056))[2];
  word(face,caption,.5,y+.598,Math.min(.018,half/(caption.length*2+1)),'#ffedbe',false,.007,'lamp');
}
