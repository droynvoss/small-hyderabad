import type { SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

export function stadiumMast(art:SiteArt,at:MapPoint,toward:MapPoint,height:number,width:number) {
  const [x,z]=at,y=art.floor(x,z),angle=Math.atan2(toward[0]-x,toward[1]-z);
  const s=Math.sin(angle),c=Math.cos(angle);
  const steel='#84908b',bracket='#687877',base=width*.31,tip=width*.125;
  const braceWidth=(t:number)=>(base+(tip-base)*t)*.5;
  art.box(x,z,base*1.56,base*1.56,.18,y,'#b0aa96',angle);
  for(const side of [-1,1])for(const depth of [-1,1]){
    const foot=braceWidth(0),end=braceWidth(1);
    art.beam([x+foot*(side*c+depth*s),y+.16,z+foot*(-side*s+depth*c)],
      [x+end*(side*c+depth*s),y+height,z+end*(-side*s+depth*c)],width*.045,steel);
  }
  for(let i=0;i<8;i++){
    const a=i/8,b=(i+1)/8,wa=braceWidth(a),wb=braceWidth(b);
    for(const side of [-1,1]){
      const d=i%2===0?1:-1;
      art.beam([x+wa*(d*c+side*s),y+.17+(height-.17)*a,z+wa*(-d*s+side*c)],
        [x+wb*(-d*c+side*s),y+.17+(height-.17)*b,z+wb*(d*s+side*c)],width*.026,steel);
      art.beam([x-wb*c+side*wb*s,y+.17+(height-.17)*b,z+wb*s+side*wb*c],
        [x+wb*c+side*wb*s,y+.17+(height-.17)*b,z-wb*s+side*wb*c],width*.029,steel);
    }
  }
  const panel=y+height-.075,rows=3,columns=6;
  art.box(x,z,width,.104,.40,panel,bracket,angle);
  for(let row=0;row<rows;row++)for(let i=0;i<columns;i++){
    const u=width*(i+.5-columns/2)/columns,forward=.066+row*.012;
    art.box(x+c*u+s*forward,z-s*u+c*forward,width*.129,.036,.087,panel+.052+row*.116,'#f4efd9',angle,'floodlight');
  }
  art.glow(x+s*.42,z+c*.42,panel+.055,13,31);
}
