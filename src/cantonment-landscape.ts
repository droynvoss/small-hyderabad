import type {Ring,SiteArt} from './site-model-kit';
import belts from './cantonment-belts.json';

// Surveyed planting strips exclude paved approaches, pitches and buildings.
const foliage=['#486342','#557149','#476953','#677e4e','#537455'];
export function* treeBelt(art:SiteArt,key:keyof typeof belts){
  for(const [i,[x,z]] of belts[key].entries()){
    art.tree(x,z,1.39+((i*17)%31)*.031,foliage[i%foliage.length],false,'canopy');
    if(i%28===27)yield;
  }
}

export function boundary(art:SiteArt,line:Ring,height=.31){
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],steps=Math.ceil(Math.hypot(a-x,b-z)/.94);
    for(let j=0;j<steps;j++){
      const u=x+(a-x)*j/steps,v=z+(b-z)*j/steps,p=u+(a-x)/steps,q=v+(b-z)/steps;
      const y=art.floor(u,v),h=art.floor(p,q);
      const length=Math.hypot(p-u,q-v),angle=-Math.atan2(q-v,p-u),base=Math.min(y,h)-.04;
      const top=(y+h)*.5+height;
      art.box((u+p)/2,(v+q)/2,length+.01,.069,top-base,base,'#ba997c',angle);
      art.box((u+p)/2,(v+q)/2,length+.015,.09,.038,top,'#e0d1af',angle);
      if(j===0)art.cylinder(u,v,.066,height+.06,y,'#d8c099',6);
    }
  }
}
