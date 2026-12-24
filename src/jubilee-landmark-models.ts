import { schoolSign } from './school-signs';
import { apolloBoard } from './hospital-signs';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { pointInPolygon } from './geo.mjs';
import { frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import type { JubileeLandmark, JubileeLandmarkKey } from './jubilee-landmark-places';
import type { MapPoint } from './transit-data';
import survey from './jubilee-landmarks-survey.json';

type Part = {p:Ring;h:number};
type Ground = 'court'|'parking'|'stone'|'yard';
type Site = {parts:Part[];grounds:[Ground,Ring][];paths:Ring[]};
type Builder = (art:SiteArt)=>Generator<void>;
type Finish = 'strip'|'window'|'shed';
type Palette = [wall:string,roof:string,trim:string,glass:string];
const geometry=survey as unknown as Record<JubileeLandmark,Site>;
const white:Palette=['#e4e1d2','#c2c4bd','#efeadb','#4e686c'];
const pink:Palette=['#c49281','#c4b09d','#eee0c8','#536971'];
const red:Palette=['#b98272','#bda995','#e1c4a8','#506468'];
const cream:Palette=['#d6c5a8','#aaada0','#f0e4cb','#536568'];
const apricot:Palette=['#d9af8f','#ad9e92','#ede0c1','#4f6870'];
const gold='#eabf71';
const asphalt='#a69f91';
const stone='#a8a49a';
const grey='#747e80';

function foundation(art:SiteArt,p:Ring) {
  let west=Infinity,east=-Infinity,north=Infinity,south=-Infinity;
  let low=Infinity,high=-Infinity;
  const sample=(x:number,z:number)=>{
    const y=art.floor(x,z);
    low=Math.min(low,y);high=Math.max(high,y);
  };
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[u,v]=p[(i+1)%p.length];
    west=Math.min(west,x);east=Math.max(east,x);
    north=Math.min(north,z);south=Math.max(south,z);
    const count=Math.max(1,Math.ceil(Math.hypot(x-u,z-v)/1.2));
    for(let n=0;n<=count;n++)sample(u+(x-u)*n/count,v+(z-v)*n/count);
  }
  for(let x=west+.6;x<east;x+=1.2)for(let z=north+.6;z<south;z+=1.2){
    if(pointInPolygon(x,z,p))sample(x,z);
  }
  const floor=high+.024;
  art.prism(p,low-.07,floor-low+.068,'#a79e8a','#bcb39d');
  if(floor-low>.34){
    for(const face of walls(art,p)){
      if(face.length<.65)continue;
      for(let y=floor-.14;y>low+.10;y-=.28){
        face.panel(.01,.99,y,y+.017,'#958b79','solid',.011);
      }
    }
  }
  return floor;
}

function shell(art:SiteArt,{p,h}:Part,[body,roof,trim,glass]:Palette,style:Finish='window') {
  const base=foundation(art,p);
  const top=base+h,axes=frame(p),faces=walls(art,p);
  art.prism(p,base,h,body,roof);
  roofEdge(art,p,top+.025,trim,.055);
  const levels=Math.max(1,Math.round(h/.34)), pitch=(h-.07)/levels;
  for(const face of faces){
    if(face.length<.27)continue;
    if(style==='shed'){
      face.panel(.08,.92,top-.15,top-.075,glass,'glass');
      face.ledge(.04,.96,base+.12,base+.16,.028,trim);
      continue;
    }
    const bays=Math.min(22,Math.max(1,Math.round(face.length/(style==='strip'?.49:.47))));
    for(let row=0;row<levels;row++){
      const sill=base+.08+row*pitch;
      face.ledge(.015,.985,sill-.025,sill+.003,.027,trim);
      for(let bay=0;bay<bays;bay++){
        const inset=style==='strip'?.075:.23;
        const a=(bay+inset)/bays,b=(bay+1-inset)/bays;
        const lit=(bay*4+row*7)%13<2;
        face.panel(a,b,sill+.021,sill+pitch*.62,lit?'#ebc890':glass,lit?'lamp':'glass',.032);
      }
    }
  }
  return {axes,faces,base,top};
}

function sign(front:Wall,text:string,y:number,color:string,depth=.034,lit=false,limit=.055,t=.5){
  word(front,text,t,y,Math.min(limit,front.length*.82/(text.length*4)),color,false,depth,lit?'lamp':'solid');
}

function planter(art:SiteArt,x:number,z:number,angle=0,leaf='#697d4f'){
  const ground=art.floor(x,z);
  art.box(x,z,.36,.23,.056,ground+.022,'#c7c2af',angle);
  art.box(x,z,.32,.19,.020,ground+.068,'#695b47',angle);
  for(const u of [-.10,0,.10]){
    art.ellipsoid(x+u*Math.cos(angle),z-u*Math.sin(angle),ground+.126,.084,.077,.075,leaf,angle);
  }
}

function walkUp(art:SiteArt,face:Wall,t:number,landing:number,span:number,bays=6) {
  const half=Math.min(.32,span/face.length/2);
  const yaw=Math.atan2(face.nx,face.nz);
  const [a,,b]=face.point(t,0,.14+bays*.115), approach=art.floor(a,b)+.03;
  for(let i=0;i<bays;i++){
    const depth=.145+i*.115;
    const [x,,z]=face.point(t,0,depth), y=art.floor(x,z);
    const top=landing+(approach-landing)*(i+.24)/bays;
    art.box(x,z,half*face.length*2,.125,Math.max(.022,top-y),y+.013,i%2?'#b9b4a4':'#c7c0ac',yaw);
  }
}

function approachLighting(art:SiteArt,face:Wall,t:number,offset=.7) {
  const [x,,z]=face.point(t,0,offset);
  art.uplight(x,z,2.6,5.7);
}

function accessGrade(art:SiteArt,face:Wall,floor:number,at=.5) {
  const [x,,z]=face.point(at,0,.19);
  return Math.min(floor,art.floor(x,z)+.085);
}

function entry(art:SiteArt,face:Wall,base:number,width:number,depth:number,roof:string,center=.5){
  const t=Math.min(.36,width/(2*face.length)),a=Math.max(.03,center-t),b=Math.min(.97,center+t);
  const y=base+.40;
  face.panel(a,b,base+.04,y+.025,'#45646b','glass',.036);
  face.ledge(a-.02,b+.02,y,y+.08,depth,roof);
  for(const u of [a+.03,b-.03]){
    const [x,,z]=face.point(u,y,depth*.87),grade=art.floor(x,z);
    if(grade<y-.03)art.cylinder(x,z,.030,y-grade,grade,grey,8);
    art.lamp(x,z,y-.046);
  }
  return y+.17;
}

function curvedDropOff(art:SiteArt,front:Wall,base:number) {
  const start=.19,end=.76,depth=1.62,steps=6,soffit=base+.465;
  const point=(t:number,n:number)=>front.point(t,soffit+.19*Math.sin(Math.PI*n/steps),depth*n/steps);
  for(let i=0;i<steps;i++){
    art.surface([point(start,i),point(end,i),point(end,i+1),point(start,i+1)],i%2?'#adb9b5':'#bac4bd','metal');
    art.beam(point(start,i),point(start,i+1),.042,'#87928c');
    art.beam(point(end,i),point(end,i+1),.042,'#87928c');
  }
  front.panel(start,end,base+.045,soffit,'#49656d','glass',.04);
  for(let bay=0;bay<=7;bay++){
    const t=start+(end-start)*bay/7;
    const [x,,z]=front.point(t,soffit,depth*.92), ground=art.floor(x,z);
    if(bay%3===0&&ground<soffit)art.cylinder(x,z,.032,soffit-ground,ground,'#778583',8);
    art.beam(front.point(t,base+.05,.057),front.point(t,soffit,.057),.027,'#d3d1c1');
    if(bay%2===0)art.lamp(x,z,soffit-.042);
  }
  for(const t of [.14,.82]){
    const [x,,z]=front.point(t,0,depth*.76);
    planter(art,x,z,Math.atan2(front.nx,front.nz));
  }
}

function roadLights(art:SiteArt,p:Ring){
  const [a,b]=p;
  const dx=b[0]-a[0],dz=b[1]-a[1],span=Math.hypot(dx,dz);
  if(span<.7)return;
  const [x,z]=a;
  poleLight(art,x+dx*.55-dz/span*.39,z+dz*.55+dx/span*.39,.60);
}

function boundaryRails(art:SiteArt,p:Ring,height=.24){
  for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1],[u,v]=p[i];
    const a=art.floor(x,z),b=art.floor(u,v);
    art.beam([x,a+height,z],[u,b+height,v],.028,'#687773');
    art.cylinder(x,z,.026,height,a,'#747a69',6);
  }
}

function gate(art:SiteArt,a:MapPoint,b:MapPoint,width:number,caption:string,stone:string,trim:string) {
  const yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
  const ux=Math.cos(yaw),uz=-Math.sin(yaw),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
  const at=(u:number,v:number=0):MapPoint=>[x+ux*u-uz*v,z+uz*u+ux*v];
  const top=art.floor(x,z)+.80;
  for(const side of [-1,1]){
    const [u,v]=at(side*width*.50);
    const base=art.floor(u,v);
    art.box(u,v,.20,.22,top-base,base,stone,yaw);
    art.box(u,v,.26,.28,.06,top-.08,trim,yaw);
    art.lamp(u,v,top+.12);
  }
  art.box(x,z,width+.21,.16,.17,top-.02,stone,yaw);
  const board=walls(art,[at(-width*.5,-.082),at(width*.5,-.082),at(width*.5,.082),at(-width*.5,.082)]);
  sign(edgeFacing(board,uz,-ux),caption,top+.063,trim,.012,false,.025);
}

function paintedBounds(art:SiteArt,p:Ring,color:string,tennis=false,offset=.105){
  const a=frame(p),w=a.w*.45,d=a.d*.44;
  art.path([a.at(-w,-d),a.at(w,-d),a.at(w,d),a.at(-w,d),a.at(-w,-d)],.017,offset,color);
  art.path([a.at(0,-d),a.at(0,d)],.019,offset,color);
  if(tennis){
    for(const u of [-.51,0,.51])art.path([a.at(u*w,-d*.76),a.at(u*w,d*.76)],.016,offset,color);
    for(const side of [-1,1])art.path([a.at(-w,side*d*.76),a.at(w,side*d*.76)],.015,offset,color);
    const [x,z]=a.at(0,-d),[u,v]=a.at(0,d);
    art.beam([x,art.floor(x,z)+.11,z],[u,art.floor(u,v)+.11,v],.018,'#c5c2b3');
    boundaryRails(art,p,.30);
  }else if(w>1&&d>1){
    const ring=oval(a.x,a.z,Math.min(w,d)*.20,Math.min(w,d)*.20,20);
    art.path([...ring,ring[0]],.016,offset,color);
  }
}

function paintGround(art:SiteArt,[use,p]:[Ground,Ring],key:JubileeLandmark){
  if(use==='yard'||use==='court'){
    art.grade(p,.073,use==='yard'?'#ac9b7a':'#718987');
    if(use==='court')paintedBounds(art,p,'#e4ddd1',key==='fncc');
    if(use==='yard'){
      const f=frame(p),w=f.w*.36,d=f.d*.34;
      for(const side of [-1,1]){
        const [x,z]=f.at(side*w,0),[a,b]=f.at(side*w,-d*.23),[u,v]=f.at(side*w,d*.23);
        const y=art.floor(x,z);
        art.beam([a,y+.028,b],[a,y+.23,b],.017,'#ece7d7');
        art.beam([u,y+.028,v],[u,y+.23,v],.017,'#ece7d7');
        art.beam([a,y+.23,b],[u,y+.23,v],.018,'#ece7d7');
      }
      for(const side of [-1,1]){
        const [x,z]=f.at(0,side*d);
        if(pointInPolygon(x,z,p))poleLight(art,x,z,.61);
      }
    }
  }else if(use==='parking'){
    art.grade(p,.052,asphalt);
    const axis=frame(p),spaces=Math.floor(axis.w/.30);
    for(let n=1;n<Math.min(spaces,48);n++){
      const u=(n/spaces-.5)*axis.w*.8;
      const v=axis.d*.32;
      art.path([axis.at(u,v),axis.at(u,v-.34)],.016,.074,'#d7d1bf');
    }
  }else art.grade(p,.079,'#c0b8a3');
}

function instituteGrounds(art:SiteArt) {
  const x=-617.84,z=-430.78;
  const stage=oval(x-.24,z,.69,.52,24);
  art.grade(stage,.075,'#a59a83');
  for(let tier=0;tier<4;tier++){
    const radius=.65+tier*.17;
    const seating:Ring=Array.from({length:13},(_,i)=>{
      const angle=(i/12-.50)*Math.PI;
      return [x+Math.cos(angle)*radius,z+Math.sin(angle)*radius];
    });
    for(let i=1;i<seating.length;i++){
      const [a,b]=seating[i-1],[u,v]=seating[i];
      const h=.095+tier*.035;
      art.beam([a,art.floor(a,b)+h,b],[u,art.floor(u,v)+h,v],.077,'#c1b69f',.12);
    }
  }
  poleLight(art,x-.44,z-.72,.50);
  poleLight(art,x-.42,z+.70,.50);

  const hx=-618.43,hz=-437.34, pad=oval(hx,hz,1.85,1.85,36);
  art.grade(pad,.052,'#5f645d');
  art.path([...pad,pad[0]],.036,.071,'#d2c7a4');
  for(const side of [-1,1])art.path([[hx+side*.26,hz-.31],[hx+side*.26,hz+.31]],.092,.072,'#e8e3ca');
  art.path([[hx-.26,hz],[hx+.26,hz]],.086,.072,'#e8e3ca');
}

function district(key:JubileeLandmark,feature:(art:SiteArt,part:Part,i:number)=>void):Builder{
  return function*(art){
    const {parts,grounds,paths}=geometry[key];
    for(const ground of grounds){paintGround(art,ground,key);yield;}
    for(const [i,part] of parts.entries()){feature(art,part,i);yield;}
    for(const path of paths)roadLights(art,path);
    if(key==='braou'){
      gate(art,paths[0][0],paths[0][1],1.18,'AMBEDKAR OPEN UNIVERSITY','#bb8d7f','#f3dfb7');
    }else if(key==='mcr'){
      gate(art,paths[0][0],paths[0][1],1.52,'MCR HRD INSTITUTE','#827768','#f1dec0');
      instituteGrounds(art);
    }else if(key==='rama'){
      const drive=paths[0];
      gate(art,drive.at(-2)!,drive.at(-3)!,1.26,'RAMANAIDU STUDIOS','#6f6661','#f1e3ca');
    }else if(key==='padma'){
      const drive=paths[1];
      gate(art,drive[1],drive[2],1.23,'PADMALAYA STUDIOS','#a78d6f','#f3e4c4');
    }else if(key==='ttd'){
      const p=grounds[0][1];
      for(let i=0;i<p.length-1;i++){
        const [x,z]=p[i],[u,v]=p[i+1];
        const height=.24;
        art.beam([x,art.floor(x,z)+height,z],[u,art.floor(u,v)+height,v],.12,'#a9a394',.20);
      }
      const [x,z]=[-508.9,-107.86],low=art.floor(x,z);
      art.cylinder(x,z,.095,.07,low+.085,gold,12);
      art.cylinder(x,z,.026,.84,low+.15,gold,8,.022);
      art.lamp(x,z,low+.935);
    }
  };
}

function apollo(art:SiteArt,part:Part,i:number) {
  const block=shell(art,part,i===7?cream:white,i===7?'shed':'strip');
  if(i===0){
    const front=edgeFacing(block.faces,-.10,-1);
    const base=accessGrade(art,front,block.base);
    curvedDropOff(art,front,base);
    apolloBoard(front,.485,base+.827,front.length*.57,.378,.082);
    front.ledge(.77,.99,base+.37,base+.54,.15,'#963b3f');
    sign(front,'EMERGENCY',base+.455,'#fff1da',.159,true,.029,.88);
    for(const t of [.15,.84]){
      const [a,,b]=front.point(t,block.base,.53);
      art.uplight(a,b,3.9,8.8);
    }
  }else if(i===1){
    const face=edgeFacing(block.faces,0,-1);
    const base=accessGrade(art,face,block.base);
    sign(face,'APOLLO COLLEGE',entry(art,face,base,2,.49,'#d5d3c1'),'#49616a');
    walkUp(art,face,.5,base,1.66,4);
  }else if(i>2){
    equipment(art,block.axes,0,0,.65,.45,block.top,.11);
  }
}

function compoundTower(art:SiteArt,part:Part,sand:boolean){
  const {p,h}=part,f=frame(p),[x,z]=middle(p);
  const y=foundation(art,p),base=h*.24;
  const w=Math.max(.55,Math.min(1.57,f.w)),d=Math.max(.46,Math.min(1.11,f.d));
  const mid=sand?'#928d84':'#c7a16a',edge=sand?'#aaa398':'#e4bf79';
  art.box(x,z,w*1.18,d*1.22,base,y,stone,f.angle);
  const entrance=walls(art,p);
  const portal=edgeFacing(entrance,-1,0);
  portal.panel(.32,.68,y+.045,y+base-.023,'#524e42','solid',.085);
  const [doorX,,doorZ]=portal.point(.5,y,.091);
  const doorAngle=Math.atan2(portal.nx,portal.nz);
  const doorWidth=Math.min(portal.length*.40,.49);
  art.arch(doorX,doorZ,y+.025,doorWidth+.09,base*.91,doorAngle,'#bfb19a',false);
  art.arch(doorX+portal.nx*.012,doorZ+portal.nz*.012,y+.028,doorWidth,base*.77,doorAngle,'#4e453b',false);
  const bays=sand?5:7;
  for(let tier=0;tier<6;tier++){
    const step=tier*h*.115,k=1-tier*.102,level=y+base+step;
    art.box(x,z,w*k,d*k,h*.105,level,mid,f.angle);
    art.box(x,z,w*(k+.05),d*(k+.06),.038,level,edge,f.angle);
    for(const side of [-1,1]){
      const faceAngle=f.angle+(side<0?Math.PI:0);
      const tierWidth=w*k;
      for(let bay=0;bay<bays;bay++){
        const along=(bay+.5-bays/2)*tierWidth*.88/bays;
        const [u,v]=f.at(along,side*(d*k*.50+.006));
        const [outX,outZ]=f.at(along,side*(d*k*.50+.018));
        art.arch(u,v,level+.035,tierWidth*.64/bays,h*.057,faceAngle,sand?'#817c70':'#a98952',false);
        art.ellipsoid(outX,outZ,level+h*.048,.021*k,h*.022,.015*k,edge,f.angle);
      }
      for(const sidePost of [-1,1]){
        const [u,v]=f.at(sidePost*tierWidth*.47,side*d*k*.48);
        art.cylinder(u,v,.035*k,h*.087,level+.03,edge,7,.024*k);
      }
    }
  }
  const summit=y+base+h*.69;
  art.box(x,z,w*.47,d*.44,.08,summit,edge,f.angle);
  for(let n=-2;n<=2;n++)art.cylinder(...f.at(n*w*.08,0),.034,.10,summit+.072,edge,8,.015);
  art.uplight(...f.at(0,d*.72),2.9,8.5);
  art.uplight(...f.at(0,-d*.71),2.9,8.5);
}

function temple(art:SiteArt,part:Part,i:number){
  if(i===2||i===6){compoundTower(art,part,i===2);return;}
  const {p,h}=part,f=frame(p),y=foundation(art,p);
  art.prism(p,y,h,stone,'#c9c0a9');
  roofEdge(art,p,y+h+.035,'#bcb3a1');
  for(const face of walls(art,p)){
    const bays=Math.round(face.length/.26);
    for(let n=0;n<bays;n++){
      face.ledge((n+.15)/bays,(n+.27)/bays,y+.035,y+h-.026,.046,'#c5bba5');
    }
    if(face.length>.58)face.ledge(.06,.94,y+h*.12,y+h*.20,.043,'#817d72');
  }
  if(i===3){
    const [x,z]=f.at(0,f.d*.7);
    const low=Math.min(art.floor(x,z),y);
    for(let step=0;step<7;step++){
      const [u,v]=f.at(0,f.d*(.55+step*.09));
      art.box(u,v,f.w*.78,.18,Math.max(.065,y-low+.20-step*.023),low,'#b6ad9b',f.angle);
    }
    art.uplight(x,z,3.4,10);
  }
}

function studio(name:string,primary:Palette,frontAngle:MapPoint){
  return (art:SiteArt,part:Part,i:number)=>{
    const block=shell(art,part,i===0?primary:cream,i===0||i===3?'shed':'strip');
    if(i===0){
      const front=edgeFacing(block.faces,...frontAngle);
      const low=accessGrade(art,front,block.base);
      front.panel(.29,.71,low+.07,low+part.h*.62,'#535955','metal',.027);
      for(let n=1;n<10;n++){
        const y=low+.07+part.h*.55*n/10;
        front.ledge(.31,.69,y,y+.014,.032,'#9c9d91');
      }
      sign(front,name,low+part.h*.76,'#f3e7c8',.034,true,.064);
      const loadingY=low+.115;
      front.ledge(.14,.86,loadingY,loadingY+.075,.30,'#aeaa9b');
      front.ledge(.17,.84,low+part.h*.64,low+part.h*.67,.16,'#9da39b');
      for(const bay of [.22,.78]){
        const [x,,z]=front.point(bay,0,.37), y=art.floor(x,z);
        art.cylinder(x,z,.032,.25,y,'#938052',8);
        art.cylinder(x,z,.033,.067,y+.15,'#584d43',8);
      }
      for(const t of [.16,.84]){
        const [x,,z]=front.point(t,low,.38);
        art.uplight(x,z,3.2,8.3);
      }
      const a=block.axes;
      for(const fraction of [-.22,.22]){
        art.box(...a.at(fraction*a.w,0),.12,a.d*.75,.04,block.top+.045,'#cfd0bd',a.angle,'metal');
      }
      if(name==='RAMANAIDU STUDIOS')equipment(art,a,0,a.d*.24,.66,.32,block.top,.10);
    }else if(i===1){
      const office=edgeFacing(block.faces,...frontAngle);
      const base=accessGrade(art,office,block.base);
      const y=entry(art,office,base,1.4,.38,primary[2]);
      walkUp(art,office,.5,base,1.24,4);
      sign(office,name==='RAMANAIDU STUDIOS'?'SURESH PRODUCTIONS':'PADMALAYA FILMS',y,'#635342',.035);
    }
  };
}

function academic(art:SiteArt,part:Part,i:number,palette:Palette,title:string,facing:MapPoint){
  const block=shell(art,part,palette);
  if(i!==0)return block;
  const front=edgeFacing(block.faces,...facing);
  const base=accessGrade(art,front,block.base);
  const y=entry(art,front,base,2.6,.54,palette[2]);
  if(!schoolSign(front,title,y,.065,Math.min(3.72,front.length*.79),.28))
    sign(front,title,y,palette===cream?'#6b5145':'#4d4d4b',.049);
  walkUp(art,front,.5,base,1.65,5);
  for(const t of [.21,.79]){
    const [x,,z]=front.point(t,y,.8);
    planter(art,x,z,Math.atan2(front.nx,front.nz));
    approachLighting(art,front,t,.47);
  }
  return block;
}

function university(art:SiteArt,part:Part,i:number){
  const block=academic(art,part,i,i%3===0?red:pink,'STUDENT SERVICES',[.88,.61]);
  if(i!==0)return;
  const face=edgeFacing(block.faces,.88,.61), {top}=block;
  const base=accessGrade(art,face,block.base);
  face.ledge(.30,.70,base+.49,base+.60,.57,'#e0c8a8');
  const direction=Math.atan2(face.nx,face.nz);
  for(const t of [.32,.41,.59,.68]){
    const [x,,z]=face.point(t,base,.49), y=art.floor(x,z);
    art.box(x,z,.09,.10,Math.max(.08,base+.54-y),y,'#d7b798',direction);
  }
  const [x,,z]=face.point(.5,top,-.20);
  art.cylinder(x,z,.014,.46,top,'#8d8881',6);
  for(const [n,tint] of ['#cf7949','#f2e6c9','#628054'].entries()){
    art.box(x+.08,z,.16,.013,.028,top+.36-n*.028,tint);
  }
}

function institute(art:SiteArt,part:Part,i:number){
  const block=academic(art,part,i,i===3?white:cream,'MCR HRD INSTITUTE',[.16,1]);
  if(i===0){
    const front=edgeFacing(block.faces,.16,1);
    const base=accessGrade(art,front,block.base);
    for(const t of [.27,.4,.6,.73]){
      const [x,,z]=front.point(t,0,.31), y=art.floor(x,z);
      art.cylinder(x,z,.055,Math.max(.26,base+.44-y),y,'#e6d9c1',10);
    }
    front.ledge(.26,.74,base+.43,base+.51,.40,'#d8c6a7');
  }else if(i===3){
    const front=edgeFacing(block.faces,-.8,.25);
    sign(front,'TUNGABHADRA',entry(art,front,block.base,1.8,.43,'#cbbda7'),'#685d4d');
    equipment(art,block.axes,0,0,.65,.36,block.top,.12);
  }
}

function solarRoof(art:SiteArt,p:Ring,y:number) {
  const f=frame(p);
  for(let along=-3;along<=3;along++)for(let row=-1;row<=1;row++){
    const u=along*.50,v=row*.36;
    if(![-.26,.26].every(dx=>[-.16,.16].every(dz=>pointInPolygon(...f.at(u+dx,v+dz),p))))continue;
    const [x,z]=f.at(u,v);
    art.box(x,z,.43,.26,.034,y+.052,'#2f5269',f.angle,'glass');
    const [u1,z1]=f.at(u-.212,v),[u2,z2]=f.at(u+.212,v);
    art.beam([u1,y+.092,z1],[u2,y+.092,z2],.009,'#91a7a8');
  }
}

function school(jubilee:boolean) {
  return (art:SiteArt,part:Part,i:number)=>{
    const palette=jubilee?apricot:pink;
    const direction:MapPoint=jubilee?[.65,1]:[.9,.65];
    const name=jubilee?'JUBILEE HILLS PUBLIC SCHOOL':'BHARATIYA VIDYA BHAVAN';
    const block=academic(art,part,i,palette,name,direction);
    if(i!==0)return;
    const front=edgeFacing(block.faces,...direction);
    const y=block.base,top=block.top;
    if(jubilee){
      const f=front.point(.5,top,-.29), [x,,z]=f;
      const yaw=Math.atan2(front.nx,front.nz),width=Math.min(1.96,front.length*.38);
      art.box(x,z,width,.58,.43,top,'#b77c66',yaw);
      const middle=.5,half=width/(2*front.length);
      for(let band=0;band<4;band++){
        const a=middle-half+band*half*.50,b=a+half*.5,c=(a+b)/2;
        art.surface([front.point(a,top+.071,.006),front.point(b,top+.071,.006),front.point(c,top+.36,.006)],band%2?'#e3e0d1':'#69879c');
        art.surface([front.point(a,top+.36,.008),front.point(c,top+.071,.008),front.point(b,top+.36,.008)],band%2?'#68849a':'#d7daca');
      }
      solarRoof(art,part.p,top);
    }else{
      const [x,,z]=front.point(.5,y,1.07);
      art.cylinder(x,z,.018,.84,art.floor(x,z),'#9b9386',8);
      for(const t of [.12,.26,.73,.87]){
        const [u,,v]=front.point(t,y,.50);
        planter(art,u,v,Math.atan2(front.nx,front.nz),'#657f56');
      }
    }
  };
}

function bloodBank(art:SiteArt,part:Part){
  const block=shell(art,part,white,'strip');
  const face=edgeFacing(block.faces,1,.20),y=accessGrade(art,face,block.base);
  const signY=entry(art,face,y,1.19,.34,white[2]);
  face.panel(.18,.82,signY-.066,signY+.11,'#f3efe3','solid',.048);
  sign(face,'CHIRANJEEVI',signY+.047,'#584641',.054,false,.034);
  sign(face,'EYE AND BLOOD BANK',signY-.028,'#584641',.053,false,.025);
  const [u,,v]=face.point(.50,y,.57);
  art.uplight(u,v,2.8,6.8);
  const [x,,z]=face.point(.45,0,.57);
  planter(art,x,z,Math.atan2(face.nx,face.nz),'#6c8457');
  const side=edgeFacing(block.faces,.3,1);
  const landing=side.point(.47,0,.47);
  const axis=Math.atan2(side.nx,side.nz);
  const low=art.floor(landing[0],landing[2]);
  art.box(landing[0],landing[2],Math.min(side.length*.73,1.28),.23,.064,low+.022,'#c8c3b8',axis);
  const rail=side.point(.18,low+.22,.61),end=side.point(.79,low+.29,.61);
  art.beam(rail,end,.022,'#8b9693');
  for(const pos of [.18,.49,.79]){
    const [x,,z]=side.point(pos,0,.61), ground=art.floor(x,z);
    art.cylinder(x,z,.021,.27,ground,'#9ba6a1',7);
  }
}

function culture(art:SiteArt,part:Part,i:number){
  if(i===5){
    const f=frame(part.p);
    for(const sign of [-1,1])poleLight(art,...f.at(sign*f.w*.45,f.d*.46),.62);
    return;
  }
  const block=shell(art,part,pink,'strip');
  if(i===0||i===1){
    const facing=edgeFacing(block.faces,1,.3);
    const base=accessGrade(art,facing,block.base);
    const y=entry(art,facing,base,2.35,.53,'#9fb8b7');
    if(i===0){
      facing.ledge(.06,.94,base+.49,base+.60,.095,'#e4d6bd');
      sign(facing,'FILM NAGAR CULTURAL CENTRE',y,'#54484b',.105,false,.047);
      walkUp(art,facing,.5,base,1.44,4);
    }
  }
}

export const jubileeLandmarkBuilders:Record<JubileeLandmarkKey,Builder>={
  'jubilee-landmark:apollo':district('apollo',apollo),
  'jubilee-landmark:ttd':district('ttd',temple),
  'jubilee-landmark:rama':district('rama',studio('RAMANAIDU STUDIOS',['#b1a491','#979b93','#d2c8b3','#586863'],[1,-.1])),
  'jubilee-landmark:padma':district('padma',studio('PADMALAYA STUDIOS',['#cab38d','#b3ac9a','#e0ccac','#627678'],[-1,.2])),
  'jubilee-landmark:braou':district('braou',university),
  'jubilee-landmark:blood':district('blood',bloodBank),
  'jubilee-landmark:mcr':district('mcr',institute),
  'jubilee-landmark:fncc':district('fncc',culture),
  'jubilee-landmark:bhavan':district('bhavan',school(false)),
  'jubilee-landmark:jhps':district('jhps',school(true)),
};
