import {yard,type Yard} from './heritage-district-kit';
import type {SiteArt} from './site-model-kit';
import type {MapPoint} from './transit-data';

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

export function motorbike(art:SiteArt,at:MapPoint,turn:number,body:string,offset=.106) {
  const q=yard(art,...at,turn),y=q.grade(0,0)+offset;
  for(const d of [-.076,.079]){
    const [x,z]=q.at(0,d);
    art.ellipsoid(x,z,y+.026,.017,.025,.027,'#414946',q.angle);
  }
  q.box(0,0,.054,.12,.037,y+.031,body);
  q.box(0,-.027,.051,.065,.015,y+.063,'#3f4440');
  q.box(0,.061,.074,.018,.016,y+.081,'#84908a');
}
