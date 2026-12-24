import {yard,type Yard} from './heritage-district-kit';
import type {SiteArt} from './site-model-kit';
export {motorbike} from './heritage-district-kit';

export function auto(art:SiteArt,q:Yard,u:number,v:number,variant:number,offset=.075){
  const at=q.at(u,v),a=yard(art,...at,q.turn+Math.PI/2),y=a.grade(0,0)+offset;
  const paint=variant%3===1?'#d9ad4d':'#c99f43',shade='#484d45';
  a.box(0,0,.278,.145,.077,y+.034,paint);
  a.box(.104,0,.092,.123,.076,y+.063,paint);
  a.box(-.032,0,.211,.151,.045,y+.151,shade);
  a.box(-.106,0,.047,.15,.088,y+.078,shade);
  a.box(.082,0,.018,.117,.060,y+.100,'#8daba6','glass');
  for(const s of [-1,1]){
    a.box(.071,s*.071,.023,.015,.078,y+.082,'#a88e52');
    art.taperedRod(a.point(-.093,s*.070,y+.035),a.point(-.093,s*.085,y+.035),.036,.036,'#363c38',7);
  }
  art.taperedRod(a.point(.130,-.018,y+.037),a.point(.130,.018,y+.037),.030,.030,'#373b37',7);
  a.box(.15,0,.013,.029,.022,y+.077,'#f2e1b7', 'lamp');
}
