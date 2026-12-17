import {yard} from './heritage-district-kit';
import type {Ring,SiteArt} from './site-model-kit';

const ivory='#e9dfc8';
export function fence(art:SiteArt,line:Ring){
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],n=Math.ceil(Math.hypot(u-x,v-z)/.9);
    for(let j=0;j<n;j++){
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n,c=a+(u-x)/n,d=b+(v-z)/n;
      const y=art.floor(a,b),h=art.floor(c,d);
      art.box(a,b,.083,.086,.29,y,ivory);
      art.beam([a,y+.097,b],[c,h+.097,d],.157,'#ab987e',.074);
      art.beam([a,y+.235,b],[c,h+.235,d],.028,'#45595b');
    }
  }
}
export function parking(art:SiteArt,x:number,z:number,angle:number,count:number){
  const q=yard(art,x,z,angle);
  art.grade(q.rectangle(0,0,count*.32,.62),.074,'#84857c');
  for(let i=0;i<count;i++){
    const u=(i-(count-1)/2)*.32,y=q.grade(u,0);
    q.box(u-.15,0,.013,.57,.012,y+.082,'#e1d7b9');
    if(i%5===1)continue;
    const paint=['#e4dfd6','#637585','#b44f43','#baa782'][i%4];
    q.box(u,0,.198,.434,.096,y+.093,paint);
    q.box(u,0,.184,.255,.058,y+.189,'#42575c');
    q.box(u,0,.177,.19,.017,y+.247,paint);
  }
}
