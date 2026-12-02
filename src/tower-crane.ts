import type { Point3, SiteArt } from './site-model-kit';

export function towerCrane(art:SiteArt,x:number,z:number,h:number,angle:number,color='#d7a456',reach=3.75,rise=0) {
  const y=art.floor(x,z),c=Math.cos(angle),s=Math.sin(angle);
  art.box(x,z,.54,.54,.1,y,'#ac9e88');
  for(const k of [-.069,.069])for(const l of [-.069,.069])art.box(x+k,z+l,.032,.032,h,y,color);
  for(let i=0;i<h-.21;i+=.28){
    art.beam([x-.08,y+i,z-.087],[x+.08,y+i+.27,z-.087],.022,color);
    art.beam([x+.08,y+i,z+.087],[x-.08,y+i+.27,z+.087],.022,color);
  }
  const a:Point3=[x-c*1.28,y+h,z+s*1.28],b:Point3=[x+c*reach,y+h+rise,z-s*reach];
  art.beam(a,b,.079,color);
  for(const p of [a,b])art.beam([x,y+h+.53,z],p,.021,color);
  art.beam([b[0],b[1],b[2]],[b[0],b[1]-.92,b[2]],.013,'#6e6656');
  art.box(x,z,.31,.24,.16,y+h-.04,'#596f6d',angle,'glass');
  art.glow(x,z,y+h,3.8,8);
}
