import { shrub } from './alwal-scenery';
import type { Ring, SiteArt } from './site-model-kit';

// The survey leaves the main frontage open for each site's entrance and parking.
// Party walls and narrow streets have no extra strip on the constrained side.
export function districtGrounds(art:SiteArt,site:{beds:number[][][],rails:number[][][],trees:number[][]}){
  for(const bed of site.beds)art.grade(bed as Ring,.032,'#659957');
  for(const rail of site.rails as Ring[]){
    if(import.meta.env.SSR)art.audit?.boundaries.push(rail);
    for(let i=1;i<rail.length;i++){
      const [x,z]=rail[i-1],[u,v]=rail[i];
      const length=Math.hypot(x-u,z-v);
      if(length<.003)continue;
      const a=art.floor(x,z),b=art.floor(u,v);
      art.beam([x,a+.059,z],[u,b+.059,v],.062,'#b7ad97');
      art.beam([x,a+.147,z],[u,b+.147,v],.022,'#405656');
      const n=Math.ceil(length/.83);
      for(let j=0;j<n;j++){
        const t=j/n;
        art.box(x+(u-x)*t,z+(v-z)*t,.042,.042,.156,a+(b-a)*t+.017,'#586464');
      }
    }
  }
  site.trees.forEach(([x,z,h],i)=>{
    if(h<.49)shrub(art,x,z,h*.31,i,i%7===2);
    else art.tree(x,z,h,['#386143','#537842','#286454','#457547'][i%4],false);
  });
}
