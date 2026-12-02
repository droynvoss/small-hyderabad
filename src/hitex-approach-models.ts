import { gable, yard } from './heritage-district-kit';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { hitexApproachCenter, meydanCenter, meydanRoof } from './hitex-approach-places';
import type { Point3, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const ochre='#cfac3c',lightGold='#debb49',gold='#b69037',blue='#486282';

function gatewayArch(art:SiteArt,a:MapPoint,b:MapPoint,y:number,label:boolean) {
  const width=Math.hypot(b[0]-a[0],b[1]-a[1]),angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const q=yard(art,(a[0]+b[0])/2,(a[1]+b[1])/2,angle);
  const reach=width/2-.085,depth=.111,height=y+1.62;
  const curve=(t:number)=>y+.855+.56*Math.sqrt(Math.max(0,1-t*t));
  for(let i=0;i<24;i++){
    const u=i/12-1,v=(i+1)/12-1,x=u*reach,z=v*reach;
    const low=curve(u),next=curve(v);
    for(const side of [-1,1]){
      art.surface([q.point(x,side*depth,low),q.point(z,side*depth,next),
        q.point(z,side*depth,height),q.point(x,side*depth,height)],side===1?lightGold:ochre);
      art.beam(q.point(x,side*depth,low),q.point(z,side*depth,next),.018,'#735c36');
    }
    art.surface([q.point(x,-depth,low),q.point(x,depth,low),
      q.point(z,depth,next),q.point(z,-depth,next)],'#886e3b');
  }
  q.box(0,0,reach*2,depth*2,.027,height,lightGold);
  if(label){
    const faces=walls(art,q.rectangle(0,0,reach*2,depth*2));
    for(const face of [faces[0],faces[2]]){
      word(face,'HITEX',.5,y+1.526,.017,'#3d413a',false,.008);
      word(face,'HYDERABAD',.5,y+1.454,.009,'#705c41',false,.008);
    }
  }
}

function *goldenCharminar(art:SiteArt) {
  const q=yard(art,...hitexApproachCenter,.068);
  const y=q.grade(0,0)+.17,w=1.96,d=1.08;
  for(const u of [-w,w])for(const v of [-d,d]){
    const [x,z]=q.at(u,v),base=art.floor(x,z)-.018;
    art.cylinder(x,z,.169,y+.18-base,base,'#3f597d',16);
    art.cylinder(x,z,.144,1.50,y+.14,lightGold,18,.135);
    for(let seam=0;seam<7;seam++){
      const h=y+.26+seam*.193;
      art.cylinder(x,z,.147-seam*.0014,.007,h,ochre,18);
    }
    art.cylinder(x,z,.174,.14,y+1.61,blue,18);
    art.cylinder(x,z,.146,.042,y+1.57,gold,18,.172);
    art.cylinder(x,z,.107,.74,y+1.75,lightGold,18,.096);
    art.cylinder(x,z,.128,.147,y+2.46,blue,16,.121);
    art.cylinder(x,z,.089,.075,y+2.60,lightGold,16,.074);
    art.dome(x,z,.104,.136,y+2.66,'#886f44');
    art.cylinder(x,z,.012,.067,y+2.783,'#7d6547',8,.003);
    for(let motif=0;motif<12;motif++){
      const a=motif*Math.PI/6,dx=Math.cos(a),dz=Math.sin(a);
      const center:Point3=[x+dx*.174,base+.193,z+dz*.174];
      art.beam([center[0],center[1]-.028,center[2]],[center[0],center[1]+.028,center[2]],.010,'#c6a978');
      art.beam([center[0]-dz*.021,center[1],center[2]+dx*.021],
        [center[0]+dz*.021,center[1],center[2]-dx*.021],.010,'#ceb182');
    }
    const [sx,sz]=q.at(u+Math.sign(u)*.15,v);
    art.box(sx,sz,.064,.082,.052,base+.09,'#e4c682',0,'lamp');
    art.glow(sx,sz,base+.25,3,10);
  }
  for(const sign of [-1,1]){
    gatewayArch(art,q.at(-w,sign*d),q.at(w,sign*d),y,true);
    gatewayArch(art,q.at(sign*w,-d),q.at(sign*w,d),y,false);
  }
  yield;

  const expo=yard(art,...meydanCenter,meydanRoof.turn),{width,depth}=meydanRoof;
  const ground=expo.rectangle(0,0,width,depth).map(p=>art.floor(...p));
  const base=Math.min(...ground)-.039,eave=Math.max(...ground)+.506;
  expo.box(0,0,width,depth,eave-base,base,'#bfbdb0');
  for(let bay=0;bay<5;bay++){
    const unit=width/5,u=(bay-2)*unit;
    gable(art,expo,u,0,unit+.015,depth+.12,eave,.23,'#e5e2d8','#cfcfc4');
    expo.box(u,-depth/2,.038,.058,eave-base,base,'#b2b3ac');
    expo.box(u,depth/2,.038,.058,eave-base,base,'#b2b3ac');
  }
  expo.box(width*.37,depth/2+.075,1.18,.29,.084,eave-.09,'#966b68');
  expo.box(width*.37,depth/2+.013,.91,.032,.32,eave-.44,'#596e70','glass');
  expo.box(width*.37,depth/2+.244,1.08,.023,.032,eave-.082,'#edc98c','lamp');
  const face=edgeFacing(walls(art,expo.rectangle(0,0,width,depth)),0,1);
  word(face,'MEYDAN EXPO CENTER',.66,eave-.092,.025,'#6e5850');
  for(const u of [-2.82,.20,3.46]){
    const [x,z]=expo.at(u,depth/2+.23);
    const fy=art.floor(x,z);
    art.cylinder(x,z,.058,.082,fy,'#977254',8,.072);
    art.ellipsoid(x,z,fy+.143,.11,.10,.108,'#77835c');
  }
  for(const u of [-3.42,3.75]){
    const [x,z]=expo.at(u,depth/2+.29);
    poleLight(art,x,z,.51);
  }
  yield;
}

export const hitexApproachBuilders={'hitex-approach:golden-charminar':goldenCharminar};
