import { stadiumGrounds } from './uppal-grounds';
import { compoundGrounds } from './compound-grounds';
import { sangeethShelters } from './street-margins.mjs';
import { buildFrontage } from './landmark-boundaries';
import { yard } from './heritage-district-kit';
import { edgeFacing, walls, word } from './hitec-facade';
import { exterior, frame, middle, oval, type Ring, type SiteArt, type Point3 } from './site-model-kit';
import type { SiteSurvey } from './heritage-site-models';
import type { MapPoint } from './transit-data';
import { createZooActivity, zooRailCurve, zooSafariCurve } from './zoo-activity';
import { buildZooEnclosures, buildZooEntrance, buildZooPerimeter, buildZooVisitorDetails, zooBoundary } from './zoo-enclosures';
import { zooExhibits, zooHabitats, zooStation } from './zoo-layout';
import { buildZooGrove } from './zoo-planting';
import { createUppalCricket, measureUppalGround } from './uppal-cricket';
import { stadiumMast } from './stadium-lighting';

const pale='#ddd4bd', glass='#617d83';

function *bhooja(art:SiteArt,geo:SiteSurvey) {
  const site=geo.grounds![0];
  art.grade(site,.032,'#aaa992');
  yield* compoundGrounds(art,'bhooja','MY HOME BHOOJA');
  const garden:Ring=[[-936.45,-314.6],[-933.1,-315],[-929.45,-284.9],[-932.98,-284.38]];
  art.grade(garden,.12,'#85966e');
  for(const x of [-935.7,-932.9]){
    art.path([[x,-312.35],[x+2.1,-299.7],[x+3.4,-286.51]],.31,.15,'#e0ccad');
  }
  for(let i=0;i<6;i++){
    const x=-934.9+i*.64,z=-312.3+i*4.67,y=art.floor(x,z);
    art.box(x,z,2.13,2.8,.067,y+.10,i%2===0?'#7e9568':'#8c9c70',-.16);
    for(const side of [-1,1])art.tree(x+side*.99,z+.3,1.03,'#69865f',i%3===0);
  }
  for(const [x,z,w,d] of [[-941.65,-314.9,2.3,.94],[-927.1,-282.71,2.7,1.18]]){
    const y=art.floor(x,z);
    art.box(x,z,w+.21,d+.22,.10,y,'#c6b4a0',-.14);
    art.box(x,z,w,d,.055,y+.10,'#73a2a4',-.14,'glass');
  }
  for(let i=0;i<geo.shapes!.length;i++){
    const footprint=geo.shapes![i], f=frame(footprint);
    const ground=art.floor(f.x,f.z);
    if(i>=6){
      const height=i===6?2.60:i===7?1.2:.65;
      art.prism(footprint,ground-.1,height,'#bdb7a4','#d7d1ba');
      const floors=i===6?4:2;
      for(let floor=0;floor<floors;floor++)for(const side of [-1,1]){
        const [x,z]=f.at(0,side*(f.d*.49+.024));
        art.box(x,z,f.w*.90,.050,height/floors*.59,ground+height/floors*(floor+.22),glass,f.angle,'glass');
        for(let k=-f.w*.41;k<=f.w*.42;k+=.39){
          const [qx,qz]=f.at(k,side*(f.d*.503+.044));
          art.box(qx,qz,.042,.046,height*.98,ground,pale,f.angle);
        }
      }
      yield;
      continue;
    }
    const height=11.30;
    art.prism(footprint,ground-.12,height,pale,'#d8d0bd');
    const ring=exterior(footprint);
    const [cx,cz]=middle(ring);
    for(let j=0;j<ring.length;j++){
      const a=ring[j],b=ring[(j+1)%ring.length];
      const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(length<.43)continue;
      const angle=-Math.atan2(b[1]-a[1],b[0]-a[0]);
      const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5;
      const dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
      const sign=(x-cx)*dz-(z-cz)*dx>0?1:-1;
      const nx=sign*dz,nz=-sign*dx;
      const w=Math.max(.19,length-.082);
      const count=Math.max(1,Math.round(w/.64));
      for(let n=0;n<count;n++){
        const t=w*((n+.5)/count-.5);
        const qx=x+dx*t,qz=z+dz*t;
        art.box(qx+nx*.021,qz+nz*.021,w/count*.70,.037,height*.88,ground+.28,
          n%3===1?'#6f7169':'#66777a',angle,'glass');
        art.box(qx+dx*w/count*.47+nx*.032,qz+dz*w/count*.47+nz*.032,.062,.052,height*.99,ground,
          j%3===0?'#b6a28c':'#e0d5bc',angle);
        if(length>1.16){
          art.arch(qx+nx*.030,qz+nz*.030,ground+height-.96,w/count*.79,.90,angle,'#e9dcc1',false);
          art.arch(qx+nx*.054,qz+nz*.054,ground+height-.89,w/count*.59,.80,angle,'#687b7a',false,'glass');
        }
      }
      for(let level=0;level<36;level++){
        const h=ground+.32+level*.286;
        const offset=length>1.38?.094:.046;
        const edges:Point3[]=[[a[0]+nx*offset,h,a[1]+nz*offset],[b[0]+nx*offset,h,b[1]+nz*offset],
          [b[0]+nx*offset,h+.032,b[1]+nz*offset],[a[0]+nx*offset,h+.032,a[1]+nz*offset]];
        art.surface(edges,level%5===0?'#e6d8bd':'#cfc3a9');
        if(length>1.38){
          art.surface([[a[0],h+.032,a[1]],[b[0],h+.032,b[1]],edges[2],edges[3]],'#dfd2b7');
        }
      }
      if(j%5===0)yield;
    }
    art.prism(ring.map(([x,z])=>[cx+(x-cx)*.94,cz+(z-cz)*.94]),ground+height-.12,.16,'#bcb2a1','#e4ddc6');
    for(const u of [-.31,.31]){
      const [x,z]=f.at(u*f.w,0);
      art.box(x,z,f.w*.24,f.d*.21,.38,ground+height,'#c9c0ac',f.angle);
      art.box(x,z,f.w*.19,f.d*.18,.098,ground+height+.37,'#e3dac2',f.angle);
    }
    yield;
  }
}

function railFence(art:SiteArt,points:Ring,tint:string,postPitch=1.75,height=.39) {
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i];
    const l=Math.hypot(a-x,b-z);
    if(l<.025)continue;
    const pieces=Math.max(1,Math.ceil(l/postPitch));
    for(let n=0;n<pieces;n++){
      const ux=x+(a-x)*n/pieces,uz=z+(b-z)*n/pieces;
      const vx=x+(a-x)*(n+1)/pieces,vz=z+(b-z)*(n+1)/pieces;
      const y=art.floor(ux,uz),v=art.floor(vx,vz);
      art.beam([ux,y+height,uz],[vx,v+height,vz],.034,tint);
      art.beam([ux,y+height*.45,uz],[vx,v+height*.45,vz],.022,tint);
      art.cylinder(ux,uz,.038,height+.06,y,tint,6);
    }
  }
}

function pavilion(art:SiteArt,x:number,z:number,w:number,d:number,angle=0,color='#819386') {
  const y=art.floor(x,z);
  const f=(u:number,v:number):MapPoint=>[x+u*Math.cos(angle)+v*Math.sin(angle),z-u*Math.sin(angle)+v*Math.cos(angle)];
  art.box(x,z,w,d,.12,y,'#b7a994',angle);
  for(const u of [-.41,.41])for(const v of [-.39,.39]){
    const [px,pz]=f(u*w,v*d);
    art.box(px,pz,.075,.075,.54,y+.12,'#aa9b84',angle);
  }
  art.box(x,z,w*1.1,d*1.14,.095,y+.63,color,angle);
  const [a,b]=f(-w*.5,0),[c,dz]=f(w*.5,0);
  art.beam([a,y+.74,b],[c,y+.74,dz],.067,'#aeb4a3');
}

function *zooTrack(art:SiteArt) {
  const curve=zooRailCurve(), length=curve.getLength(), intervals=Math.ceil(length/.38);
  const samples=curve.getSpacedPoints(intervals);
  const along=(index:number,offset:number):MapPoint=>{
    const a=samples[(index+intervals-1)%intervals],b=samples[(index+1)%intervals],p=samples[index];
    const dx=b.x-a.x,dz=b.z-a.z,span=Math.hypot(dx,dz);
    return [p.x-dz/span*offset,p.z+dx/span*offset];
  };
  for(let i=0;i<intervals;i+=45){
    const count=Math.min(45,intervals-i), points=Array.from({length:count+1},(_,j)=>i+j);
    art.path(points.map(j=>along(j,0)),.41,.141,'#a3957b');
    for(const offset of [-.109,.109])art.path(points.map(j=>along(j,offset)),.037,.171,'#636c64');
    for(const j of points.slice(0,-1)){
      const [x,z]=along(j,0),[a,b]=along(j,.11);
      art.box(x,z,.31,.075,.033,art.floor(x,z)+.145,'#85735d',-Math.atan2(b-z,a-x));
    }
    yield;
  }
  const [x,z]=zooStation;
  pavilion(art,x+1.18,z+.4,2.65,.91,-Math.PI*.44,'#9c6e56');
  art.path([[x+.54,z-1.43],[x+.79,z+1.53]],.70,.148,'#c3b394','floodlit');
  art.lamp(x+.83,z-.64,art.floor(x+.83,z-.64)+.58);
  art.lamp(x+.91,z+1.40,art.floor(x+.91,z+1.40)+.58);
  return samples.filter((_,i)=>i%3===0);
}

function *zoo(art:SiteArt,geo:SiteSurvey) {
  const border=geo.grounds![0],water=geo.water![0];
  for(const [index,trail] of geo.paths!.entries()){
    const main=[0,1,2,3,18,23,24,25,27,28,30].includes(index);
    const safari=index>=4&&index<=8;
    if(main)art.path(trail,.96,.131,'#aaa28b');
    art.path(trail,main?.77:safari?.60:.46,.162,main?'#d1c4a7':safari?'#af9b7c':'#c4b496',main?'floodlit':'ground');
    yield;
  }
  const railPath=yield* zooTrack(art);
  const safariPath=zooSafariCurve(geo.paths!).getSpacedPoints(230);
  const safariRoad=(x:number,z:number,reach:number)=>safariPath.some(p=>(p.x-x)**2+(p.z-z)**2<reach**2);
  art.path(safariPath.map(p=>[p.x,p.z]),.56,.166,'#af9b7c');
  const plaza=middle(exterior(geo.paths![0]));
  const play:MapPoint=[-157.39,608.07],dinosaurSite=zooExhibits['dinosaur-park'][1];
  const jubilee:MapPoint=[-148.79,602.46];
  const structures:MapPoint[]=[[-140.52,604.45],plaza,play,jubilee,zooStation,...Object.values(zooExhibits).map(p=>p[1])];
  const enclosureRings=zooHabitats.map(zooBoundary);
  yield* buildZooEnclosures(art,safariRoad,geo.paths!,railPath);
  buildZooEntrance(art);
  yield* buildZooPerimeter(art,border);
  yield* buildZooVisitorDetails(art,geo.paths!,water,railPath.map(({x,z})=>[x,z]));
  yield* buildZooGrove(art,geo.paths!,railPath,safariRoad,enclosureRings,structures,water);
  const fyPlaza=art.floor(...plaza);
  art.grade(oval(...plaza,1.45,1.10,20),.16,'#c3b496');
  art.cylinder(...plaza,.63,.15,fyPlaza+.14,'#bfad92',24);
  art.cylinder(...plaza,.53,.035,fyPlaza+.29,'#769b9c',24);
  art.cylinder(...plaza,.083,.18,fyPlaza+.28,'#c7bba0',10);
  art.dome(...plaza,.126,.17,fyPlaza+.47,'#b8d7d1',false);
  const [dx,dz]=dinosaurSite,dy=art.floor(dx,dz);
  art.grade(oval(dx,dz,1.75,1.1,24,.22),.12,'#bda980');
  const dinosaur='#84936b';
  art.rock(dx,dz,.42,.22,dy+.28,dinosaur,.34);
  art.beam([dx+.21,dy+.43,dz],[dx+.48,dy+.96,dz+.12],.172,dinosaur);
  art.rock(dx+.52,dz+.13,.135,.103,dy+.94,dinosaur);
  art.beam([dx-.24,dy+.41,dz],[dx-.72,dy+.30,dz-.14],.115,dinosaur);
  for(const u of [-.19,.17])for(const v of [-.11,.11]){
    art.cylinder(dx+u,dz+v,.061,.33,dy,dinosaur,6);
  }
  const [playX,playZ]=play,playY=art.floor(playX,playZ);
  art.grade(oval(playX,playZ,1.35,.86,18),.133,'#b9a27b');
  art.box(playX,playZ,.54,.48,.11,playY+.50,'#b9694f');
  art.beam([playX+.21,playY+.51,playZ],[playX+.91,playY+.08,playZ],.154,'#c69d54');
  for(const u of [-.22,.22])for(const v of [-.18,.18]){
    art.box(playX+u,playZ+v,.046,.046,.60,playY,'#8a9d83');
  }
  for(const [x,z] of [[-153.3,603.2],[-171.2,600.8],[-179,601.1],[-194.2,610.4],[-210.3,609.2]]){
    const y=art.floor(x,z);
    art.box(x,z,.34,.09,.10,y+.12,'#8c7961',.30);
    art.box(x,z,.35,.038,.12,y+.20,'#998464',.30);
    art.cylinder(x-.12,z,.038,.13,y,'#7b796c',6);
    art.cylinder(x+.12,z,.038,.13,y,'#7b796c',6);
  }
  const [cx,cz]=jubilee,angle=-Math.PI*.45,rx=.73;
  const fy=art.floor(cx,cz);
  art.box(cx,cz,2.01,1.05,.16,fy,'#9daba1',angle);
  const point=(a:number):Point3=>[cx+Math.cos(a)*rx*Math.cos(angle),fy+.89+Math.sin(a)*rx,cz-Math.cos(a)*rx*Math.sin(angle)];
  for(let i=0;i<20;i++)art.beam(point(i*Math.PI/10),point((i+1)*Math.PI/10),.095,'#cdd6ce');
  art.cylinder(cx,cz,.054,1.12,fy+.19,'#98a59b',10);
  for(let j=0;j<11;j++){
    const a=j*Math.PI/5.5,m=.30+(j%3)*.054, dx=Math.cos(a)*m,dz=Math.sin(a)*m;
    art.beam([cx,fy+.62+(j%3)*.10,cz],[cx+dx,fy+1.22-(j%4)*.064,cz+dz],.032,'#9da99f');
    art.rock(cx+dx,cz+dz,.094,.067,fy+1.17-(j%4)*.064,'#b9c5b7',a);
  }
  for(const v of [-.55,.55])art.uplight(cx,cz+v,2.65,8);
  for(const [x,z] of [[-158.1,608],[-168,642.6],[-194,597.4],[-244.2,596]])pavilion(art,x,z,1.37,.88,.33);
}

function *iskcon(art:SiteArt,geo:SiteSurvey) {
  // The St John's Road entrance is east of the shrine. Keep the west
  // buildings clear of the curve of the Blue Line.
  const ivory='#f2e4c8',stone='#dfc9ac',gold='#d4a047',trim='#984c32';
  const perimeter:Ring=[[431.73,-413.12],[430.66,-408.52],[429.63,-408.67],[427.31,-412.33],
    [425.2,-414.41],[425.45,-414.9],[427.52,-415.39],[428.05,-415.99],[430.92,-416.82],[432.05,-416.04],[432.01,-414.28]];
  art.grade(perimeter,.036,'#c3b69d');
  yield* buildFrontage(art,[perimeter],{base:.19,rail:.065,cap:ivory,masonry:'#ebdbbf',iron:'#676358',pitch:1.15,picketSpacing:.105});
  art.path([[432.39,-413.57],[431.29,-413.83],[430.08,-413.15]],.64,.064,'#dfc59d');
  const q=yard(art,431.87,-413.7,.235),ground=q.grade(0,0)+.044;
  for(const side of [-1,1]){
    const v=side*.565;
    q.box(0,v,.22,.21,.55,ground,trim);
    for(const h of [.04,.14,.45,.53])q.box(0,v,.26,.24,.033,ground+h,gold);
    art.cylinder(...q.at(0,v),.119,.128,ground+.58,gold,8,.02);
  }
  q.box(0,0,.2,1.34,.16,ground+.56,trim);
  q.box(0,0,.24,1.42,.04,ground+.72,gold);
  word(edgeFacing(walls(art,q.rectangle(0,0,.21,1.34)),1,0),'ISKCON',.5,ground+.64,.021,ivory,false,.01,'lamp');
  art.glow(431.87,-413.7,ground+.69,1.8,3);
  const plan=exterior(geo.shapes![0]),f=frame(plan);
  const y=art.floor(f.x,f.z)+.07;
  art.prism(plan,y-.16,1.31,ivory,'#d0bfa8');
  for(const face of walls(art,plan)){
    const angle=Math.atan2(face.nx,face.nz);
    const bays=Math.round(face.length/.51);
    for(const h of [.04,.55,1.08,1.16]){
      art.box(...xz(face.point(.5,y,.015)),face.length+.06,.064,.042,y+h,h===1.16?gold:stone,angle);
    }
    for(let j=0;j<bays;j++){
      const t=(j+.5)/bays;
      for(const h of [.10,.64]){
        const [x,,z]=face.point(t,y,.037);
        art.arch(x,z,y+h,.34,.397,angle,gold,false);
        const [a,,b]=face.point(t,y,.055);
        art.arch(a,b,y+h,.276,.352,angle,h>.5?'#ffd48b':'#514137',false,h>.5?'lamp':'solid');
      }
      const [a,,b]=face.point(j/bays,y,.045);
      art.cylinder(a,b,.048,1.1,y,ivory,10);
      for(const h of [.07,.53,1.045])art.cylinder(a,b,.067,.054,y+h,stone,10);
      art.box(a,b,.018,.026,.93,y+.095,['#6b80f3','#ef714c','#79d392'][j%3],angle,'lamp');
      art.cylinder(a,b,.047,.124,y+1.2,gold,8,.007);
    }
    yield;
  }
  function xz([x,,z]:Point3):MapPoint{return [x,z];}
  // Assembly hall, corner shrine, shop and the L-shaped commercial neighbour.
  for(const [x,z,w,d,h,turn] of [[427.94,-414.09,1.24,2.53,1.03,.19],
    [430.08,-415.42,1.7,1.06,.69,.12],[429.97,-410.09,.91,1.92,.61,.24],
    [426.45,-414.17,1.38,.54,.83,.03],[426.99,-413.39,.34,1.02,.83,.03]]){
    const b=yard(art,x,z,turn),base=b.grade(0,0);
    b.box(0,0,w,d,h+.12,base-.12,'#d8c9b5');
    b.box(0,0,w+.064,d+.064,.046,base+h,ivory);
    for(const wall of walls(art,b.rectangle(0,0,w,d))){
      if(wall.length<.45)continue;
      for(let level=.1;level<h-.14;level+=.32){
        const [u,,v]=wall.point(.5,0,.009);
        art.box(u,v,wall.length*.86,.019,.164,base+level,glass,Math.atan2(wall.nx,wall.nz),'glass');
      }
    }
  }
  const pavilion=yard(art,427.85,-412.15,.17),top=pavilion.grade(0,0)+.52;
  pavilion.box(0,0,.98,.68,.59,top-.59,ivory);
  for(let i=0;i<7;i++)pavilion.box(0,0,1.11-i*.12,.8-i*.094,.035,top+i*.035,'#f3e8d6');
  for(const [x,z,h] of [[431.47,-415.43,1.24],[431.29,-414.67,.88],[430.61,-414.29,.97],
    [429.24,-414.32,.8],[428.4,-415.89,.87],[427,-414.83,.75],[431.27,-412.77,1.12],
    [431.05,-411.37,1.12],[430.74,-410.67,.83],[429.09,-410.91,.94]])art.tree(x,z,h,'#477458',false,'canopy');
  yield;
  for(const [x,z,turn] of sangeethShelters){
    const stop=yard(art,x,z,turn);
    const levels=stop.rectangle(0,0,1.51,.39).map(p=>art.floor(...p));
    const base=Math.max(...levels)+.095,bottom=Math.min(...levels)-.06;
    stop.box(0,0,1.51,.39,base-bottom,bottom,'#b9b2a1');
    stop.box(0,0,1.43,.38,.05,base+.31,'#247886');
    for(const u of [-.63,0,.63])stop.box(u,.118,.029,.029,.31,base,'#374c57');
    stop.box(0,.124,1.24,.025,.16,base+.1,'#648395','glass');
    stop.box(0,.079,1.29,.1,.036,base+.068,ivory);
    stop.box(0,-.175,1.43,.052,.092,base+.277,'#224c62');
    art.glow(x,z,base+.3,1.16,2);
  }
}

function *stadium(art:SiteArt,geo:SiteSurvey) {
  yield* stadiumGrounds(art);
  const ring=exterior(geo.shapes![0]);
  const {x,z,rx,rz,ground,footing,pitchY}=measureUppalGround(ring,art.floor);
  const base=oval(x,z,rx,rz,72);
  art.prism(base,footing,ground+.012-footing,'#99968a','#a3a494');
  art.prism(oval(x,z,rx*.703,rz*.703,64),ground+.02,.105,'#839568','#7a9455');
  const lengthAt=(u:number)=>rz*.70*Math.sqrt(Math.max(0,1-(u/(rx*.70))**2));
  for(let i=0;i<18;i++){
    const a=rx*.70*(i/18*2-1),b=rx*.70*((i+1)/18*2-1);
    const l=lengthAt(a),r=lengthAt(b);
    art.surface([[x+a,pitchY,z-l],[x+b,pitchY,z-r],[x+b,pitchY,z+r],[x+a,pitchY,z+l]],
      i%2===0?'#819958':'#799354','floodlit');
  }
  const outer=oval(x,z,rx*.652,rz*.657,72);
  const inner=oval(x,z,rx*.647,rz*.652,72);
  for(let i=0;i<outer.length;i++){
    const j=(i+1)%outer.length;
    art.surface([outer[i],outer[j],inner[j],inner[i]].map(([px,pz]):Point3=>[px,pitchY+.015,pz]),'#d7dcad','floodlit');
  }
  art.box(x,z,.37,2.05,.012,pitchY+.018,'#aa9b68',0,'floodlit');
  for(const side of [-1,1]){
    art.box(x,z+side*.83,.49,.018,.006,pitchY+.03,'#eee1bb',0,'floodlit');
    art.box(x,z+side*.95,.17,.027,.005,pitchY+.031,'#eadcb4',0,'floodlit');
    for(const dx of [-.024,0,.024])
      art.box(x+dx,z+side*.91,.012,.012,.081,pitchY+.031,'#e4d5b2',0,'floodlit');
    art.box(x,z+side*.91,.067,.014,.012,pitchY+.111,'#d1b98f',0,'floodlit');
  }
  const n=80;
  const point=(a:number,r:number,y:number):Point3=>[x+Math.cos(a)*rx*r,y,z+Math.sin(a)*rz*r];
  const red=['#b56b4f','#bd714e','#a95b52','#b15546','#b9624d'];
  for(let i=0;i<n;i++){
    const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,mid=(a+b)*.5;
    const end=Math.abs(Math.sin(mid));
    const height=ground+2.03+end**6*.92;
    const wallBottom=ground+.01;
    const sliceGap=i%10===0;
    for(let tier=0;tier<8;tier++){
      const r=.703+tier*.0305,s=r+.0305;
      const deck=ground+.34+(height-ground-.4)*tier/7;
      art.surface([point(a,r,deck),point(b,r,deck),point(b,s,deck),point(a,s,deck)],
        sliceGap||tier===3?'#cbc2a9':red[(i+Math.floor(tier/2))%red.length]);
      art.surface([point(a,r,deck-.275),point(b,r,deck-.275),point(b,r,deck),point(a,r,deck)],
        sliceGap?'#bbb39f':'#a15d51');
    }
    art.surface([point(a,.98,wallBottom),point(b,.98,wallBottom),point(b,.98,height),point(a,.98,height)],
      i%4===1?'#a99f91':'#b7ad9b');
    art.surface([point(a,.982,height-.73),point(b,.982,height-.73),point(b,.982,height-.45),point(a,.982,height-.45)],
      i%4===0?'#626e69':'#665f59','glass');
    if(end>.86){
      // Glazed hospitality galleries at the two pavilion ends.
      const y=height-1.26;
      art.surface([point(a,.983,y),point(b,.983,y),point(b,.983,y+.37),point(a,.983,y+.37)],'#3f606b','glass');
      art.beam(point(a,.988,y),point(b,.988,y),.074,'#e1d6c3');
      art.beam(point(a,.987,y),point(a,.987,y+.37),.035,'#ebddc6');
    }
    if(i%5===2){
      const l=a+.012,r=b-.012;
      art.surface([point(l,.984,wallBottom),point(r,.984,wallBottom),point(r,.984,ground+.56),point(l,.984,ground+.56)],'#384449');
      art.beam(point(l,.99,ground+.57),point(r,.99,ground+.57),.094,'#c76b3e');
    }
    if(i%2===0){
      const p=point(mid,.982,wallBottom),q=point(mid,.982,height+.18);
      art.beam(p,q,.11,'#879590');
    }
    if(i%8===0)yield;
  }
  const sails=36;
  for(let k=0;k<sails;k++){
    const previous=2*Math.PI*k/sails,next=2*Math.PI*(k+1)/sails,mid=(previous+next)*.5;
    if(k===14||k===3||k===29)continue;
    const y=ground+2.23+Math.abs(Math.sin(mid))**6*.97;
    const ridgeSections=6;
    for(let j=0;j<ridgeSections;j++){
      const pointInBay=(value:number,r:number):Point3=>{
        const t=value/ridgeSections;
        const a=previous+(next-previous)*t;
        const rise=Math.sin(Math.PI*t)*.24+(r-.86)*1.48;
        return point(a,r,y+rise);
      };
      art.surface([pointInBay(j,.822),pointInBay(j+1,.822),pointInBay(j+1,.929),pointInBay(j,.929)],
        k%3===0?'#e1e2d7':'#e9e7db');
      art.surface([pointInBay(j,.929),pointInBay(j+1,.929),pointInBay(j+1,1.021),pointInBay(j,1.021)],
        j%3===0?'#cfd5cc':'#dce0d5');
    }
    const outer=point(previous,1.025,y+.55),inside=point(previous,.821,y+.05);
    art.beam(point(previous,1.02,ground+.22),outer,.074,'#7b8b88');
    art.beam(outer,inside,.037,'#8e9b96');
    if(k%6===0)yield;
  }
  const masts:MapPoint[]=[[912.72,-27.22],[917.69,-22.52],[918.75,-15.49],[912.81,-6.26],[898.53,-10.04],[897.84,-24.12]];
  for(const at of masts)stadiumMast(art,at,[x,z],5.43,.94);
}

function *parade(art:SiteArt,geo:SiteSurvey) {
  const [field]=geo.grounds!;
  art.grade(field,.092,'#aaa687');
  // Tree belts stay at the edges so both grounds remain open from above.
  const fp=exterior(field);
  for(let i=0;i<fp.length;i++){
    const p=fp[i];
    if(i%2===0&&p[1]<-438)art.tree(p[0]-.35,p[1],1.1+(i%5)*.14,'#6e875d');
  }
  yield;
  const side:Ring=[[287.6,-428.96],[302.76,-429.50],[322.67,-430.69]];
  art.path(side,.48,.198,'#b8af90');
  for(const [x,z] of [[275.25,-435.3],[274.75,-437.4],[325.8,-431.8],[316.7,-457.57]]){
    pavilion(art,x,z,.89,.63,.03,'#b2b2a0');
  }
  railFence(art,[[272.9,-437.25],[279.3,-446.4],[283.84,-452]],'#878c77',1.8,.31);
  railFence(art,[[317.5,-456.3],[326.7,-455.4],[328.2,-446.5]],'#878c77',1.8,.31);
}

function tileRoof(art:SiteArt,f:ReturnType<typeof frame>,y:number,rx:number,rz:number,rise:number,
  frontGable:boolean) {
  const [a,b]=f.at(-rx,-rz),[c,d]=f.at(rx,-rz),[e,g]=f.at(rx,rz),[h,j]=f.at(-rx,rz);
  const [k,l]=frontGable?f.at(0,-rz):f.at(-rx,0);
  const [m,n]=frontGable?f.at(0,rz):f.at(rx,0);
  const peakA:Point3=[k,y+rise,l],peakB:Point3=[m,y+rise,n];
  const A:Point3=[a,y,b],B:Point3=[c,y,d],C:Point3=[e,y,g],D:Point3=[h,y,j];
  if(frontGable){
    art.surface([A,B,peakA],'#d9d6c9');
    art.surface([C,D,peakB],'#cec9b7');
    art.surface([A,peakA,peakB,D],'#9c7563');
    art.surface([B,C,peakB,peakA],'#ac8169');
    art.beam(A,peakA,.049,'#eddfca');art.beam(B,peakA,.049,'#eddfca');
  }else{
    art.surface([A,B,peakB,peakA],'#ae806b');
    art.surface([D,peakA,peakB,C],'#9a6e60');
    art.surface([B,C,peakB],'#c9c3b2');
    art.surface([D,A,peakA],'#d2c9b7');
  }
  art.beam(peakA,peakB,.065,'#bb9075');
}

function *club(art:SiteArt,geo:SiteSurvey) {
  const [main,annex]=geo.shapes!;
  const f=frame(main),y=art.floor(f.x,f.z);
  const white='#d9dacb',trim='#ebe6d2',dark='#68756b';
  art.prism(main,y-.115,1.13,white,'#bdb9a6');
  tileRoof(art,f,y+1.01,f.w*.53,f.d*.53,.64,true);
  const [x,z]=f.at(0,-f.d*.48);
  art.box(x,z,f.w*.85,.73,.67,y,white,f.angle);
  art.box(x,z,f.w*.92,.76,.11,y+.65,trim,f.angle);
  for(let i=0;i<3;i++){
    const offset=(i-1)*f.w*.257;
    const [ax,az]=f.at(offset,-f.d*.48-.374);
    const [bx,bz]=f.at(offset,-f.d*.48-.392);
    const width=f.w*(i===1?.31:.21);
    art.arch(ax,az,y+.052,width,.55,f.angle,trim,false);
    art.arch(bx,bz,y+.077,width*.77,.46,f.angle,dark,false);
    art.lamp(ax,az,y+.49);
  }
  for(const side of [-1,1]){
    const [bx,bz]=f.at(side*f.w*.38,-f.d*.48-.42);
    art.box(bx,bz,.087,.13,.68,y,trim,f.angle);
    art.box(bx,bz,.147,.16,.056,y+.61,trim,f.angle);
    const [wx,wz]=f.at(side*f.w*.34,-f.d*.48-.46);
    art.box(wx,wz,.36,.16,.12,y-.007,'#bbaa88',f.angle);
  }
  for(let i=0;i<5;i++){
    const [px,pz]=f.at(0,-f.d*.49-.52-i*.073);
    art.box(px,pz,f.w*.76,.118,.068,y+.21-i*.046,'#c2b497',f.angle);
  }
  const side=frame(annex);
  const ay=art.floor(side.x,side.z);
  art.prism(annex,ay-.07,.74,'#c8cbbd','#b8b9a6');
  tileRoof(art,side,ay+.70,side.w*.53,side.d*.53,.35,false);
  yield;
  const tx=-76.46,tz=-354.56,ty=art.floor(tx,tz);
  art.prism(oval(tx,tz,1.58,1.27,22,.20),ty-.041,.12,'#c9bca2');
  art.prism(oval(tx,tz,1.38,1.06,24,.20),ty+.079,.029,'#6b9da1');
  for(let i=0;i<3;i++){
    const x=tx-.95+i*.61,z=tz+1.42, y=art.floor(x,z);
    art.cylinder(x,z,.025,.29,y,'#969078',7);
    art.dome(x,z,.19,.095,y+.28,trim,false);
  }
  for(const [x,z] of [[-84.9,-361],[-81.6,-359],[-78.2,-353.4],[-76.95,-356.28]])art.tree(x,z,.93,'#6c895e',true);
}

export { createUppalCricket, createZooActivity };
export const publicSiteBuilders={bhooja,zoo,iskcon,stadium,parade,club};

