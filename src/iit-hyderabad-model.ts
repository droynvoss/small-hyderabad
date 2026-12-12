import {pointInPolygon} from './geo.mjs';
import {edgeFacing,equipment,poleLight,roofEdge,walls} from './hitec-facade';
import {frame,middle,oval,type Point3,type Ring,type SiteArt} from './site-model-kit';
import {lettering} from './streetscape-model-kit';
import type {MapPoint} from './transit-data';
import survey from './iit-hyderabad-survey.json';
import {iitHyderabadGrounds} from './iit-hyderabad-grounds';
import {iitHyderabadInfill} from './iit-hyderabad-infill';

type SurveyKey=Exclude<keyof typeof survey,'hostels'|'towers'|'seating'|'stops'|'crossings'|'rocks'|'gates'|'streetlights'|'landscape'>;
const data=survey as Record<SurveyKey,Ring> & {
  hostels:Ring[][]; towers:Ring[]; gates:Ring; crossings:[MapPoint,number,number][]; stops:Ring;
  seating:[MapPoint,number][]; rocks:Ring; streetlights:Ring; landscape:Ring;
};
const shape=(key:SurveyKey)=>data[key];
const pale='#d8d6c8',plaster='#c1bdb0',steel='#727e75',pavement='#bdb8a6',ink='#556a68';
const windowColors=['#809b97','#718987','#638180','#8ca6a0'];
const line=(art:SiteArt,points:Ring,width=.026,level=.071,color='#ddd9be')=>art.path(points,width,level,color);
const point=([x,z]:MapPoint,y:number):Point3=>[x,y,z];
const lerp=([x,z]:MapPoint,[a,b]:MapPoint,t:number):MapPoint=>[x+(a-x)*t,z+(b-z)*t];
const base=(art:SiteArt,ring:Ring)=>Math.min(...ring.map(p=>art.floor(...p)))-.07;
const up=(art:SiteArt,x:number,z:number,height:number)=>art.floor(x,z)+height;
const close=(p:Ring)=>[...p,p[0]];

function rectangle(f:ReturnType<typeof frame>,u:number,v:number,w:number,d:number):Ring{
  return [f.at(u-w/2,v-d/2),f.at(u+w/2,v-d/2),f.at(u+w/2,v+d/2),f.at(u-w/2,v+d/2)];
}

function canopy(art:SiteArt,f:ReturnType<typeof frame>,u:number,v:number,w:number,d:number,y:number,height=.37){
  art.box(...f.at(u,v),w,d,.075,y+height,pale,f.angle);
  for(const dx of [-.42,.42]){
    const p=f.at(u+dx*w,v+.37*d);
    art.box(...p,.075,.075,height,y,steel,f.angle);
    art.box(...f.at(u+dx*w,v),.12,.05,.022,y+height-.029,'#ead4a5',f.angle,'lamp');
  }
}

function podium(art:SiteArt,ring:Ring,y:number,color=plaster,cap=pale){
  const low=base(art,ring);
  art.prism(ring,low,Math.max(.032,y-low),color,cap);
}

type FacadeRecipe={levels:number; height:number; color:string; bands?:string; sign?:string; vertical?:boolean; braces?:boolean; face?:[number,number]};
function *facade(art:SiteArt,ring:Ring,recipe:FacadeRecipe){
  const {levels,height,color,bands=pale,vertical=false}=recipe,f=frame(ring);
  const y=art.floor(f.x,f.z)+.13,step=height/(levels+.65);
  podium(art,ring,y,'#a9a48f','#c3beaa');
  art.prism(ring,y,height,color,bands);
  roofEdge(art,ring,y+height+.035,bands,.08);
  const edges=walls(art,ring);
  for(const [i,edge] of edges.entries()){
    if(edge.length<.38)continue;
    const columns=Math.min(13,Math.max(1,Math.round(edge.length/(vertical?.48:.40))));
    for(let row=0;row<levels;row++){
      const sill=y+step*(row+.33),head=sill+step*.62;
      if(!vertical)edge.ledge(.026,.974,sill-.038,sill-.016,.052,bands);
      for(let c=0;c<columns;c++){
        const left=(c+.13)/columns,right=(c+.85)/columns;
        edge.panel(left,right,sill,head,windowColors[(c+row*3+i)%4],'glass');
        if((c*3+row*7+i)%13===2)edge.panel(left+.014/edge.length,right-.014/edge.length,sill+.018,head-.012,'#eacb9a','window-light',.015);
        if(vertical&&row===levels-1)edge.ledge((c+.04)/columns,(c+.13)/columns,y+.025,y+height-.05,.077,bands);
      }
    }
    if(recipe.braces&&edge.length>2.7){
      const frames=Math.ceil(edge.length/2.3);
      for(let i=0;i<frames;i++){
        const a=i/frames+.025,b=(i+1)/frames-.025;
        art.beam(edge.point(a,y+.12,.103),edge.point(b,y+height-.13,.103),.067,'#666861');
        art.beam(edge.point(a,y+height-.13,.111),edge.point(b,y+.12,.111),.067,'#777b70');
      }
    }
    yield;
  }
  const entrance=edgeFacing(edges,...(recipe.face??[0,1]));
  const width=Math.min(.35,.69/entrance.length);
  entrance.panel(.5-width,.5+width,y+.018,y+Math.min(.31,step*.93),'#546b63','glass',.025);
  entrance.ledge(.5-width-.025,.5+width+.025,y+.31,y+.355,.19,bands);
  const [x,h,z]=entrance.point(.5,y+.26,.16);
  art.glow(x,z,h,2.2,3);
  if(recipe.sign)lettering(entrance,recipe.sign,y+height-.075,'#f0ead0',.028,.5,.021);
  if(f.w>1.8&&f.d>1.4){
    equipment(art,f,0,0,Math.min(.71,f.w*.22),Math.min(.4,f.d*.26),y+height,.14);
    const [x2,z2]=f.at(f.w*.23,-f.d*.21);
    if(pointInPolygon(x2,z2,ring))art.box(x2,z2,.30,.32,.15,y+height,'#aaa99b',f.angle);
  }
}

function *library(art:SiteArt){
  const ring=shape('library'),f=frame(ring),edges=walls(art,ring),y=art.floor(f.x,f.z)+.115;
  podium(art,ring,y,'#9e9d90','#bdb8a8');
  const recessed=rectangle(f,0,0,f.w*.82,f.d*.82);
  art.prism(recessed,y,1.45,'#587672','#78918a');
  for(const [faceIndex,e] of edges.entries()){
    e.panel(.025,.975,y+.76,y+1.48,'#78958b','glass',-.045);
    for(let i=0;i<16;i++){
      const t=i/16,sep=.020/e.length;
      e.ledge(t,t+sep,y+.76,y+1.48,.008,'#bac2aa');
      if(i%4===2)e.panel(t+.012,t+.048,y+.86,y+.98,'#e7c793','window-light',-.038);
    }
    for(const level of [y+.76,y+.99,y+1.22,y+1.48])e.ledge(0,1,level-.025,level+.021,.017,'#c7c5b5');
    for(let i=0;i<5;i++){
      const sizes=faceIndex%2?[.37,.51,.61,.52,.38]:[.42,.56,.49,.62,.43];
      const t=(i+.5)/5,half=.079+sizes[i]*.023;
      const curve=(u:number)=>y+sizes[i]*(1-u*u)+.035;
      for(let j=0;j<12;j++){
        const a=-1+j/6,b=a+1/6;
        art.beam(e.point(t+a*half,curve(a),.027),e.point(t+b*half,curve(b),.027),.078,'#d9d2be',.079);
      }
      e.ledge(t-half-.012,t-half+.014,y,y+.10,.062,plaster);
      if(i===1||i===3){
        e.panel(t-.030,t+.030,y+.02,y+.30,'#667d74','glass',-.041);
        e.ledge(t-.035,t+.035,y+.296,y+.32,.012,'#b5b5a5');
      }
      e.ledge(t+half-.012,t+half+.014,y,y+.10,.062,plaster);
      if(i%2===1){
        const [x,h,z]=e.point(t,y+.11,.15);
        art.glow(x,z,h,2.6,3.2);
      }
    }
    yield;
  }
  const w=f.w*.5,d=f.d*.5,h=y+1.52,central=.37;
  art.box(f.x,f.z,w*2*central,d*2*central,.071,h+.10,'#bcbeb0',f.angle);
  for(const side of [-1,1])for(const swap of [false,true]){
    const pt=(t:number,u:number):Point3=>{
      const a=t*(central+(1-central)*u),b=side*(central+(1-central)*u);
      return point(f.at((swap?b:a)*w,(swap?a:b)*d),h+.11-.14*u+.29*t*t*u);
    };
    for(let rows=0;rows<4;rows++)for(let i=0;i<9;i++){
      const a=i*2/9-1,b=a+2/9,s=rows/4,t=s+.25;
      art.surface([pt(a,s),pt(b,s),pt(b,t),pt(a,t)],i===0||i===8?'#d0cebd':'#dddace');
    }
    for(let i=0;i<12;i++){
      const a=i/6-1,b=a+1/6;
      art.beam(pt(a,1),pt(b,1),.07,pale);
    }
    yield;
  }
  const face=edgeFacing(edges,0,1);
  for(let step=0;step<4;step++){
    const p=f.at(0,f.d*.5+.09+step*.09);
    art.box(...p,f.w*.61,.20,.042,art.floor(...p)+.102-step*.019,'#bdb9a8',f.angle);
  }
  for(const side of [-1,1]){
    const edge=f.at(side*f.w*.33,f.d*.5+.55);
    art.grade(rectangle(f,side*f.w*.33,f.d*.5+.55,.84,.42),.061,'#858d64');
    art.ellipsoid(...edge,art.floor(...edge)+.12,.29,.12,.155,'#7b8d5b',f.angle);
    poleLight(art,...f.at(side*f.w*.37,f.d*.50+.75),.49);
  }
  lettering(face,'KNOWLEDGE RESOURCE CENTRE',y+.648,'#dfdccc',.025,.50,.096);
}

function ridgeRoof(art:SiteArt,f:ReturnType<typeof frame>,u:number,v:number,w:number,d:number,y:number){
  const low=y+.86;
  const p=(x:number,z:number):Point3=>point(f.at(u+x*w/2,v+z*d/2),low+(1-Math.abs(x))*(.45+.35*(1-z*z))+.13*z*z);
  for(let t=0;t<12;t++){
    const a=t/6-1,b=a+1/6;
    for(const side of [-1,1]){
      art.surface([p(side,a),p(0,a),p(0,b),p(side,b)],t%3?'#d5d2c4':'#ceccbe');
      art.beam(p(side,a),p(side,b),.043,'#d1cdbd');
    }
    art.beam(p(0,a),p(0,b),.060,'#e1decf');
  }
  for(const z of [-.88,.88]){
    const a=p(-.90,z),b=p(0,z),c=p(.90,z),h=y+.08;
    const lowA=point([a[0],a[2]],h),lowC=point([c[0],c[2]],h);
    art.surface([lowA,a,b,c,lowC],'#83928b','glass');
    for(let i=1;i<13;i++){
      const t=i/7-1,roof=p(t,z);
      art.beam(point([roof[0],roof[2]],h),roof,.042,'#c9c7b9');
    }
  }
  const inner=rectangle(f,u,v,w*.91,d*.89);
  podium(art,inner,y+.09,'#aaa797','#b8b4a5');
  for(const i of [-.35,-.16,.16,.35]){
    for(const j of [-.43,.43]){
      const p=f.at(u+i*w,v+j*d);
      art.box(...p,.089,.081,.83,y,'#c4c2b3',f.angle);
    }
  }
  for(const side of [-.40,.40]){
    const p=f.at(u+side*w,v);
    art.box(...p,.11,d*.85,.66,y+.13,'#87948c',f.angle,'glass');
    for(const g of [-.26,0,.26]){
      const q=f.at(u+side*w,v+g*d);
      art.box(...q,.125,.20,.19,y+.14,'#e9d29e',f.angle,'window-light');
    }
  }
  for(const a of [-.38,.38]){
    const q=f.at(u,v+a*d);
    art.glow(...q,y+.73,4.35,3.9);
  }
}

function *lectureHalls(art:SiteArt){
  const ring=shape('lecture'),f=frame(rectangle(frame([[-3642.63,-2088.74],[-3623.48,-2085.59],[-3623.48,-2085.56],[-3642.63,-2088.71]]),0,0,19,7));
  const y=art.floor(f.x,f.z)+.09;
  podium(art,ring,y,'#aaa69a','#c5c0ae');
  const spine=rectangle(f,.01,0,18.55,1.34);
  art.prism(spine,y,1.15,'#a0a59b','#b6b7ad');
  art.box(f.x,f.z,18.15,.31,.078,y+1.16,'#a9bdba',f.angle,'glass');
  for(const face of walls(art,spine).filter(e=>e.length>3)){
    for(let i=0;i<26;i++){
      const a=(i+.20)/26,b=(i+.88)/26;
      face.panel(a,b,y+.36,y+.95,'#677f7b','glass');
      if(i%5===1)face.panel(a+.003,b-.003,y+.40,y+.63,'#e5c794','window-light',.017);
      face.ledge((i+.02)/26,(i+.07)/26,y+.10,y+1.18,.22,pale);
      art.beam(face.point(a,y+1.22,.06),face.point((a+b)/2,y+1.49,.02),.055,pale);
      art.beam(face.point((a+b)/2,y+1.49,.02),face.point(b,y+1.22,.06),.055,pale);
    }
    yield;
  }
  const pods:[number,number,number,number,number][]=[[-6.92,1.72,2.42,1.93,1.44],[-1.86,1.72,2.12,1.86,1.59],[3.45,1.66,2.02,1.68,1.40],[.63,-1.35,1.76,1.43,1.35],[5.75,-1.49,2.05,1.60,1.48]];
  for (const [u,v,w,d,high] of pods){
    const center=f.at(u,v),roof=oval(...center,w,d,18,f.angle);
    art.prism(roof,y,high*.87,'#cccbbf','#deded2');
    for(let i=0;i<roof.length;i++){
      const p=roof[i],next=roof[(i+1)%roof.length],angle=i/roof.length*Math.PI*2;
      const b=angle>Math.PI*.13&&angle<Math.PI*.85;
      const edge=point(p,y+high*((b?1.01:.91)+.10*Math.sin(angle)));
      const q=point(next,y+high*((b?1.01:.91)+.10*Math.sin(angle+Math.PI*2/roof.length)));
      art.surface([point(p,y+.23),point(next,y+.23),q,edge],b?'#e1dfd0':'#d3d1c3');
      art.beam(edge,q,.047,'#e6e3d6');
    }
    const entry=f.at(u,v*.61);
    art.box(...entry,.66,.080,.53,y+.065,ink,f.angle,'glass');
    art.box(...entry,.53,.084,.11,y+.15,'#e8cf98',f.angle,'window-light');
    art.glow(...entry,y+.44,2.9,2.35);
    const [a,b]=[f.at(u-.6,v),f.at(u+.43,v)];
    art.beam(point(a,y+high*.90),point(b,y+high*.90),.09,'#abad9f');
    yield;
  }
  const patio=rectangle(f,-2.8,3.66,11.2,1.13);
  art.grade(patio,.055,'#aaa99b');
  for(let q=0;q<12;q++)art.grade(rectangle(f,-7.95+q*.89,3.66,.22,1.06),.065,'#c8c6b6');
  poleLight(art,...f.at(-8.6,3.7),.53);
  poleLight(art,...f.at(2.7,3.7),.54);
}

function *sportsPavilions(art:SiteArt){
  const ring=shape('sports'),f=frame(ring);
  art.grade(ring,.055,'#b2b5a7');
  for(const key of ['coveredCourt','largeHall','centralHall','southHall'] as const){
    const hall=frame(shape(key)),ground=art.floor(hall.x,hall.z)+.11;
    ridgeRoof(art,hall,0,0,hall.w,hall.d,ground);
    yield;
  }
  const courtyard=rectangle(f,-.5,.33,5.0,3.9);
  art.grade(courtyard,.074,'#c0bca8');
  for(let i=0;i<7;i++)line(art,[f.at(-2.7+i*.8,-1.50),f.at(-2.7+i*.8,2.15)],.024,.079,'#cfcbb8');
  for(const side of [-1,1])poleLight(art,...f.at(side*1.95,1.75),.57);
  const pool=shape('pool'),poolFrame=frame(pool),w=poolFrame.w,d=poolFrame.d;
  art.grade(rectangle(poolFrame,0,0,w+.32,d+.27),.07,'#c5bb9e');
  art.grade(pool,.075,'#6fa5ae');
  for(let i=1;i<8;i++)line(art,[poolFrame.at(-w*.47,d*(i/8-.5)),poolFrame.at(w*.47,d*(i/8-.5))],.021,.084,'#d3e1d6');
  for(const side of [-1,1])for(let j=0;j<4;j++){
    const p=poolFrame.at((j-1.5)*w*.19,side*(d*.52+.03));
    art.box(...p,.09,.13,.012,up(art,...p,.09),'#eee0b7',poolFrame.angle,'lamp');
  }
}

function capsule(f:ReturnType<typeof frame>,radius:number,half:number):Ring {
  const points:Ring=[];
  for(const side of [1,-1])for(let i=0;i<=18;i++){
    const a=i*Math.PI/18;
    points.push(f.at(Math.cos(a)*radius*side,(half+Math.sin(a)*radius)*side));
  }
  return points;
}

function fieldLines(art:SiteArt,f:ReturnType<typeof frame>,w:number,d:number,level=.072){
  line(art,close(rectangle(f,0,0,w*2,d*2)),.023,level);
  line(art,[f.at(-w,0),f.at(w,0)],.022,level);
  line(art,close(oval(f.x,f.z,w*.222,w*.222,20,f.angle)),.023,level);
  for(const side of [-1,1]){
    line(art,[f.at(-w*.42,d*side),f.at(-w*.42,d*.75*side),f.at(w*.42,d*.75*side),f.at(w*.42,d*side)],.022,level);
    const a=f.at(-w*.18,d*side),b=f.at(w*.18,d*side);
    const h=Math.max(art.floor(...a),art.floor(...b))+level;
    for(const p of [a,b])art.box(...p,.035,.037,.22,h,'#e1dfc8',f.angle);
    art.beam(point(a,h+.22),point(b,h+.22),.035,'#e1dfc8');
  }
}

function floodlights(art:SiteArt,sites:Ring,height=.95){
  for(const p of sites){
    const y=art.floor(...p);
    art.cylinder(...p,.027,height,y,steel,7,.018);
    art.box(...p,.11,.050,.039,y+height,'#dedac3',0,'floodlight');
    art.glow(...p,y+height,5.4,5.8);
  }
}

function *athletics(art:SiteArt){
  const ring=shape('track'),a=ring[0],b=ring[4];
  const straight=frame([a,b,[b[0],b[1]+.06],[a[0],a[1]+.06]]);
  const [x,z]=straight.at(0,6.39);
  const f={...straight,x,z,at:(u:number,v:number)=>straight.at(u,v+6.39)};
  const outer=capsule(f,5.36,4.28),inner=capsule(f,4.42,4.29);
  art.grade(ring,.050,'#abb383');
  art.grade(outer,.055,'#af6d57',[inner]);
  art.grade(inner,.057,'#7c9a6c');
  for(let i=0;i<8;i++)line(art,close(capsule(f,4.45+i*.126,4.27)),.017,.063,'#e2cdb1');
  fieldLines(art,f,3.22,6.25,.073);
  for(const side of [-1,1]){
    for(let j=0;j<5;j++){
      const x=side*(5.68+j*.21),p=f.at(x,-.64);
      const y=up(art,...p,.045+j*.070);
      art.box(...p,.24,4.9,.094,y,'#c9c6b2',f.angle);
    }
    yield;
  }
  const start=f.at(4.84,-1.19),finish=f.at(4.91,2.10);
  for(const p of [start,finish]){
    const [tx,tz]=p;
    line(art,[[tx-.48,tz],[tx+.48,tz]],.031,.075);
  }
  for(let lane=0;lane<8;lane++){
    const p=f.at(4.46+lane*.125,2.42),y=art.floor(...p);
    art.box(...p,.042,.087,.028,y+.064,'#d1ad8f',f.angle);
  }
  floodlights(art,[f.at(-5.92,-6.65),f.at(5.89,6.67)],1.48);
}

function *theatre(art:SiteArt){
  const ring=shape('amphitheatre'),f=frame(ring),y=art.floor(f.x,f.z)+.095;
  art.grade(ring,.055,'#af9d86');
  const stage=oval(f.x,f.z+.94,2.06,1.1,24,.22);
  podium(art,stage,y+.073,'#9a8e7e','#c5bea5');
  for(let t=0;t<7;t++){
    const rad=1.9+t*.26, height=y+.055+t*.070;
    for(let s=0;s<24;s++){
      const start=Math.PI*.08+s*Math.PI*.084,end=start+Math.PI*.0845;
      const p=(r:number,a:number,h:number):Point3=>[f.x+r*Math.cos(a),h,f.z-r*Math.sin(a)+.35];
      art.surface([p(rad,start,height),p(rad,end,height),p(rad+.255,end,height),p(rad+.255,start,height)],s%8===0?'#c9c3ad':'#aa8f75');
      art.surface([p(rad,start,height-.076),p(rad,end,height-.076),p(rad,end,height),p(rad,start,height)],'#907c69');
    }
    yield;
  }
  floodlights(art,[[f.x-2.65,f.z+1.25],[f.x+2.64,f.z+1.16]],.68);
}

function *outdoorCourts(art:SiteArt){
  for(const key of ['football','hockey'] as const){
    const ring=shape(key),f=frame(ring);
    art.grade(ring,.053,key==='football'?'#849963':'#909e66');
    const fw=Math.min(f.w,f.d)*.456,fd=Math.max(f.w,f.d)*.457;
    const field=f.w>f.d?frame([f.at(-f.w/2,-f.d/2),f.at(-f.w/2,f.d/2),f.at(f.w/2,f.d/2),f.at(f.w/2,-f.d/2)]):f;
    const paint=field.w>field.d?{...field,at:(u:number,v:number)=>field.at(v,u)}:field;
    for(let i=0;i<8;i++){
      const a=paint.at(-fw,-fd+i*fd/4),b=paint.at(fw,-fd+i*fd/4);
      line(art,[a,b],.025,.064,key==='football'?'#95a670':'#a2ae76');
    }
    fieldLines(art,paint,fw,fd,.074);
    yield;
  }
  for(const [i,key] of (['badminton','tennis','volleyball','basketball'] as const).entries()){
    const ring=shape(key),f=frame(ring),w=f.w*.43,d=f.d*.43;
    const floor=['#969d82','#6e9a8c','#a17f65','#829e91'][i];
    art.grade(ring,.064,floor);
    line(art,close(rectangle(f,0,0,w*2,d*2)),.024,.076);
    line(art,[f.at(0,-d),f.at(0,d)],.021,.077);
    for(const side of [-1,1]){
      const p=f.at(side*w*.86,-d);
      poleLight(art,...p,.62);
      const net=f.at(0,d*side);
      const y=up(art,...net,.073);
      if(key!=='basketball')art.cylinder(...net,.018,.22,y,steel,6);
      else{
        const hoop=f.at(w*.89*side,0);
        art.box(...hoop,.041,.057,.29,y,'#d6d4ba',f.angle);
        art.box(...hoop,.052,.17,.10,y+.22,'#ebe4c8',f.angle);
        line(art,close(oval(f.x,f.z,.27,.27,17,f.angle)),.020,.08);
      }
    }
    if(key!=='basketball'){
      const a=f.at(0,-d),b=f.at(0,d);
      art.beam(point(a,up(art,...a,.28)),point(b,up(art,...b,.28)),.025,'#dddbc1');
    }
    yield;
  }
}

function *sportsFields(art:SiteArt){
  const cricket=shape('cricket'),circle=frame(cricket);
  const ground=oval(circle.x,circle.z,circle.w*.485,circle.d*.49,40,circle.angle);
  art.grade(ground,.055,'#809267');
  line(art,close(ground),.096,.061,'#b1af92');
  const pitch=rectangle(circle,0,0,1.95,.56);
  art.grade(pitch,.069,'#aa9b77');
  line(art,close(rectangle(circle,0,0,1.68,.44)),.028,.080,'#d7c9a6');
  for(const side of [-1,1]){
    const [x,z]=circle.at(side*.79,0),h=up(art,x,z,.081);
    for(let i=-1;i<=1;i++)art.box(x,z+i*.015,.012,.011,.085,h,'#c6b584');
  }
  yield;
  const field=shape('sportsFootball'),f=frame(field);
  const football={...f,at:(u:number,v:number)=>f.at(v,u)};
  art.grade(field,.058,'#85966c');
  fieldLines(art,football,f.d*.447,f.w*.445,.071);
  yield;
  const courts=shape('upperCourts'),c=frame(courts);
  art.grade(courts,.065,'#789688');
  for(let i=0;i<3;i++){
    const u=(i-1)*c.w/3,w=c.w*.153,d=c.d*.454;
    const court=rectangle(c,u,0,w*2,d*2);
    art.grade(court,.070,i===1?'#608b87':'#6a8e82');
    line(art,close(court),.022,.080);
    line(art,[c.at(u-w,-d*.20),c.at(u+w,-d*.20)],.020,.081);
    line(art,[c.at(u-w,d*.20),c.at(u+w,d*.20)],.020,.081);
    const [a,b]=[c.at(u-w,0),c.at(u+w,0)];
    art.beam(point(a,up(art,...a,.203)),point(b,up(art,...b,.203)),.025,'#d9d5bc');
  }
  yield;
}

function *school(art:SiteArt){
  const ring=shape('school'),f=frame(ring),y=art.floor(f.x,f.z)+.073,top=y+1.02;
  const court=rectangle(f,0,-.07,f.w*.33,f.d*.30);
  podium(art,ring,y,'#96978a','#b4b3a1');
  art.prism(ring,y,top-y,'#c5c6b9','#d6d5c5',[court]);
  art.grade(court,.084,'#a1a78a');
  roofEdge(art,ring,top+.051,'#e0dfd3',.061);
  roofEdge(art,court,top+.025,'#c4c5b8',.045);
  for(const face of walls(art,ring).concat(walls(art,court,true))){
    const columns=Math.ceil(face.length/.30);
    for(let row=0;row<3;row++){
      const sill=y+.08+row*.29;
      for(let n=0;n<columns;n++)face.panel((n+.15)/columns,(n+.81)/columns,
        sill,sill+.14,(n+row)%3===0?'#708583':'#596f6e','glass',.016);
      face.ledge(.03,.97,sill-.038,sill-.011,.036,'#c4c5b7');
    }
    yield;
  }
  const street=edgeFacing(walls(art,ring),0,1);
  street.ledge(.047,.94,y+.31,top-.02,.073,'#9f664e');
  for(let col=0;col<Math.round(street.length/.085);col++){
    const t=(col+.7)*.085/street.length;
    if(t>.901)break;
    for(let row=0;row<8;row++){
      const at=t+(row%2)*.021/street.length,h=y+.37+row*.072;
      street.panel(at,at+.033/street.length,h,h+.036,'#754938','solid',.081);
    }
    if(col%12===11)yield;
  }
  const corner=street;
  const [x,_,z]=corner.point(.44,y,.39);
  const angle=-Math.atan2(-corner.nx,corner.nz);
  art.box(x,z,1.85,.81,.128,y+.30,'#e4e0d0',angle);
  for(const t of [.24,.62]){
    const [a,h,b]=corner.point(t,y,.65);
    art.box(a,b,.094,.094,.33,h,'#d0ccbb',angle);
  }
  corner.panel(.27,.62,y+.012,y+.292,'#6c7570','glass',.031);
  const [a,h,b]=corner.point(.44,y+.256,.65);
  art.glow(a,b,h,2.6,4.2);
  const sign=rectangle({...f,x,z,angle,at:(u,v)=>[x+u*Math.cos(angle)+v*Math.sin(angle),z-u*Math.sin(angle)+v*Math.cos(angle)]},0,0,1.86,.83);
  lettering(edgeFacing(walls(art,sign),0,1),'D.A.V. SCHOOL',y+.344,'#2f4b5a',.023,.5,.006,false);
  const route:Ring=[[x,z],[x,z+.64],[x+.57,z+.73]];
  art.path(route,.42,.097,'#bcb5a3');
  yield;
}

function *diningHall(art:SiteArt,group:0|1){
  const ring=shape(group===0?'oldMess':'newMess'),f=frame(ring);
  const y=art.floor(f.x,f.z)+.085,top=y+(group===0?.88:1.05);
  podium(art,ring,y,'#9c998d','#bfbab0');
  art.prism(ring,y,top-y,'#b8b5a2','#c7c3b2');
  roofEdge(art,ring,top+.055,'#ded9c7',.063);
  const shell=walls(art,ring);
  for(const face of shell){
    const count=Math.ceil(face.length/.30);
    face.panel(.038,.962,y+.085,top-.078,'#617777','glass',.016);
    for(let i=0;i<count;i++){
      const a=(i+.06)/count,b=(i+.18)/count;
      face.ledge(a,b,y+.018,top-.018,group===1?.095:.060,group===1?'#b3a879':'#d1c8b1');
      if(i%3===1)face.panel((i+.29)/count,(i+.87)/count,y+.159,top-.16,'#f2d5a4','window-light',.024);
    }
    face.ledge(.025,.975,top-.057,top-.024,.18,pale);
    if(group===0)face.ledge(.026,.974,y+.42,y+.477,.091,pale);
    yield;
  }
  const front=edgeFacing(shell,0,group===0?1:-1);
  lettering(front,group===0?'MESS A':'STUDENT DINING',top-.11,'#eee8d4',.029,.5,.094);
  for(const t of [.23,.50,.77]){
    const [x,h,z]=front.point(t,top-.16,.17);
    art.glow(x,z,h,3.5,4.8);
  }
  for(const u of [-.27,0,.27])equipment(art,f,u*f.w,-f.d*.15,.55,.35,top,.14);
}

function *hostelBlocks(art:SiteArt,group:0|1){
  for(const [i,ring] of data.hostels[group].entries()){
    const levels=group===1?10:i===11?5:6;
    const height=group===1?3.53:levels*.31+.17;
    const f=frame(ring),y=art.floor(f.x,f.z)+.14;
    const wall=group===1?'#d8d2bc':'#a86e61',inset=group===1?'#b57962':'#9f6254';
    const floor=base(art,ring);
    art.prism(ring,floor,Math.max(.13,y-floor),inset,'#b3aa95');
    art.prism(ring,y,height,wall,'#c4c0ae');
    for(const [j,e] of walls(art,ring).entries()){
      if(e.length<.27)continue;
      const bays=Math.max(1,Math.min(8,Math.round(e.length/.41))),step=(height-.15)/levels;
      for(let row=0;row<levels;row++){
        const s=y+row*step+.074;
        for(let b=0;b<bays;b++){
          const from=(b+.13)/bays,to=(b+.86)/bays;
          e.panel(from,to,s,s+step*.51,windowColors[(b+j)%4],'glass',.010);
          if((i+j+b*5+row*3)%17===0)e.panel(from+.008/e.length,to-.010/e.length,s+.016,s+step*.48,'#dbb57d','window-light',.015);
        }
        if(group===0||j%2===0)e.ledge(.014,.986,s-.065,s-.012,.047,group===0?'#e4d9c1':'#ddd1b8');
      }
      if(group===0){
        if(j%4===0)e.ledge(.09,.19,y+.03,y+height-.04,.108,inset);
      }else{
        for(let b=0;b<bays;b++){
          const a=(b+.03)/bays,c=(b+.13)/bays;
          e.ledge(a,c,y+.03,y+height-.04,.096,inset);
        }
      }
    }
    const edge=edgeFacing(walls(art,ring),0,1);
    edge.ledge(.35,.65,y+.24,y+.29,.23,pale);
    const [x,h,z]=edge.point(.5,y+.22,.22);
    art.glow(x,z,h,2.7,3.4);
    if(i%3===1){
      const p=f.at(f.w*.17,-f.d*.15);
      if(pointInPolygon(...p,ring))art.box(...p,.46,.50,.19,y+height,inset,f.angle);
    }
    yield;
  }
  yield* diningHall(art,group);
}

function *towers(art:SiteArt){
  for(let i=0;i<data.towers.length-1;i++){
    yield* facade(art,data.towers[i],{levels:18,height:5.62,color:i%2===0?'#b9a58d':'#c7b298',bands:'#d8ccb3',vertical:true});
  }
}

function *exactBlocks(art:SiteArt,blocks:readonly (readonly [SurveyKey,FacadeRecipe])[]){
  for(const [key,recipe] of blocks)yield* facade(art,shape(key),recipe);
}

function *mainGate(art:SiteArt){
  const house=shape('gate'),cabin=frame(house);
  yield* facade(art,house,{levels:1,height:.31,color:'#c3bdaf',bands:'#d9d2c0',face:[1,0]});
  canopy(art,cabin,0,-.10,cabin.w*.84,.31,art.floor(cabin.x,cabin.z)+.031,.30);

  // The highway-facing precast panels stand between the two slip lanes.
  const west:MapPoint=[-3655.68,-1948.36],east:MapPoint=[-3648.10,-1946.70];
  const heading=-Math.atan2(east[1]-west[1],east[0]-west[0]);
  const mid=lerp(west,east,.5);
  const local={...cabin,x:mid[0],z:mid[1],angle:heading,at:(u:number,v:number):MapPoint=>[
    mid[0]+u*Math.cos(heading)+v*Math.sin(heading),mid[1]-u*Math.sin(heading)+v*Math.cos(heading),
  ]};
  const length=Math.hypot(east[0]-west[0],east[1]-west[1]);
  const rail=rectangle(local,0,0,length,.105);
  const front=edgeFacing(walls(art,rail),0,1);
  const divisions=15;
  for(let i=0;i<divisions;i++){
    const a=i/divisions,b=(i+1)/divisions;
    const [x,z]=lerp(west,east,(a+b)/2);
    const ground=art.floor(x,z)-.025;
    art.box(x,z,length/divisions,.111,.283,ground,'#bcb6a5',heading);
    art.box(x,z,length/divisions,.127,.028,ground+.280,'#d1ccba',heading);
    for(const t of [.3,.7]){
      const center=a+(b-a)*t,w=(b-a)*.138;
      art.surface([front.point(center-w,ground+.193,.008),front.point(center+w,ground+.193,.008),
        front.point(center,ground+.107,.008)],i%2===0?'#969482':'#a19b89');
    }
    if(i%3===0){
      const q=lerp(west,east,a);
      art.box(...q,.109,.137,.321,art.floor(...q)-.023,'#c0baa7',heading);
    }
    if(i%5===4)yield;
  }

  const sign:MapPoint=local.at(0,-.18);
  const signGround=art.floor(...sign);
  const panel=rectangle(local,0,-.18,2.48,.177);
  art.prism(panel,signGround,.44,'#6b6d5d','#c9c4b0');
  const signFace=edgeFacing(walls(art,panel),0,1);
  signFace.panel(.033,.967,signGround+.267,signGround+.42,'#5d6357','solid',.007);
  lettering(signFace,'IIT HYDERABAD',signGround+.30,'#eee9d6',.025,.50,.014,false);

  const island:Ring=[[-3654.93,-1948.45],[-3653.52,-1950.58],[-3652.68,-1950.72],
    [-3650.15,-1949.96],[-3648.70,-1947.40]];
  art.grade(island,.031,'#81935f');
  art.path(close(island),.092,.051,'#b9b49e');
  const axis:Ring=[[-3653.01,-1951.89],[-3652.74,-1954.29],[-3652.62,-1956.75],[-3652.52,-1958.21]];
  art.path(axis,.19,.069,'#c7c0ad');
  for(const u of [-2.08,-1.45,1.38,2.06]){
    const p=local.at(u,-.43);
    art.tree(...p,.60,'#718b56',true,'canopy');
    art.rock(...local.at(u+.19,-.27),.11,.13,art.floor(...p)+.029,'#777d4b',heading,'canopy');
  }
  for(const p of [[-3652.91,-1952.65],[-3650.40,-1954.42],[-3647.63,-1949.65]] as Ring)
    poleLight(art,...p,.63);

  // The small exit cabin sits outside the east lane, behind the frontage.
  const exit:MapPoint=[-3647.87,-1948.29];
  const y=art.floor(...exit);
  art.box(...exit,.46,.34,.32,y,'#c6c1af',heading);
  art.box(...exit,.53,.41,.061,y+.32,'#d7d2c3',heading);
  art.box(exit[0]-.19,exit[1],.038,.239,.133,y+.114,'#6e8783',heading,'glass');
  art.box(exit[0],exit[1]+.144,.295,.046,.135,y+.11,'#718983',heading,'glass');
  art.glow(exit[0]-.20,exit[1],y+.2,2.2,3.7);

  const mast:MapPoint=[-3647.35,-1953.66];
  const mastGround=art.floor(...mast);
  art.grade(oval(...mast,.72,.68,22),.043,'#a1a383');
  art.cylinder(...mast,.23,.12,mastGround,'#c1bba3',12);
  art.cylinder(...mast,.043,3.05,mastGround+.09,'#aeb5b1',9,.017);
  art.flag([mast[0],mastGround+3.11,mast[1]],.915,.61,.30,'india');
  art.uplight(mast[0]+.26,mast[1],3.7,6.2);
  yield;
}

function *solar(art:SiteArt){
  const ring=shape('solar1'),f=frame(ring);
  art.grade(ring,.045,'#9a9b7f');
  for(let row=0;row<11;row++){
    for(let col=0;col<17;col++){
      const u=(-.46+col*.057)*f.w,v=(-.46+row*.086)*f.d,p=f.at(u,v);
      if(!pointInPolygon(...p,ring))continue;
      const y=art.floor(...p),w=.51,d=.30;
      art.box(...p,.040,.042,.13,y+.012,steel,f.angle);
      const at=(a:number,b:number):Point3=>point(f.at(u+a*w,v+b*d),y+.13+(b+.5)*.075);
      art.surface([at(-.5,-.5),at(.5,-.5),at(.5,.5),at(-.5,.5)],(row+col)%3===0?'#405f75':'#44677b','metal');
      for(const side of [-.49,.49])art.beam(at(-.5,side),at(.5,side),.017,'#8fa3a5');
    }
    yield;
  }
  const q=f.at(f.w*.31,f.d*.44),y=art.floor(...q);
  art.box(...q,.55,.34,.25,y,'#b8b6a2',f.angle);
  art.box(...q,.59,.38,.056,y+.25,'#95a095',f.angle);
}

function busShelter(art:SiteArt,[x,z]:MapPoint){
  const y=art.floor(x,z),w=.47,d=.21;
  const p:MapPoint=[x,z];
  art.box(...p,w,d,.045,y,pavement);
  for(const u of [-.189,.189])for(const v of [-.078,.078])art.box(x+u,z+v,.023,.023,.245,y+.03,steel);
  art.box(x,z,w+.033,d+.029,.034,y+.269,'#7b9185');
  art.box(x,z+.066,w*.84,.018,.14,y+.086,'#8ca7a1',0,'glass');
  art.box(x,z+.045,w*.67,.049,.021,y+.107,'#a28d6c');
  art.box(x,z,.13,.026,.012,y+.263,'#e8d4a3',0,'lamp');
}

function *furniture(art:SiteArt,minimum:number,maximum:number){
  const within=(p:MapPoint)=>p[1]>=minimum&&p[1]<maximum;
  for(const [p,formal] of data.seating.filter(([p])=>within(p))){
    const y=art.floor(...p);
    if(formal){
      art.box(...p,.264,.111,.032,y+.058,'#a39478');
      for(const side of [-1,1])art.box(p[0]+side*.10,p[1],.031,.074,.062,y,'#9d9e8b');
      art.box(p[0],p[1]-.035,.26,.017,.047,y+.076,'#a39478');
    }else{
      for(const offset of [-.095,0,.095])art.cylinder(p[0]+offset,p[1],.027,.056,y,'#b6b39f',7);
    }
  }
  for(const p of data.stops.filter(within))busShelter(art,p);
  for(const p of data.rocks.filter(within)){
    const y=art.floor(...p);
    art.rock(...p,.51,.34,y,'#9b9382',p[0]*.4);
    art.rock(p[0]+.29,p[1]+.21,.20,.13,y,'#a9a28d');
  }
  yield;
  for(const p of data.streetlights.filter(within))poleLight(art,...p,.63);
  for(const [p,angle,w] of data.crossings.filter(([p])=>within(p))){
    const x=Math.cos(angle),z=Math.sin(angle);
    for(let i=-2;i<=2;i++){
      const from:MapPoint=[p[0]+x*i*.095+z*w*.43,p[1]+z*i*.095-x*w*.43];
      const to:MapPoint=[p[0]+x*i*.095-z*w*.43,p[1]+z*i*.095+x*w*.43];
      line(art,[from,to],.034,.124,'#dedbc6');
    }
  }
  yield;
  for(const [i,p] of data.landscape.filter(within).entries()){
    const height=.38+(i*9%13)*.021;
    art.tree(...p,height,['#718b64','#839265','#657f5d','#7d9062'][i%4],i%7===3);
    if(i%14===13)yield;
  }
}

function *conventionCentre(art:SiteArt){
  const ring=shape('convention'),f=frame(ring),y=art.floor(f.x,f.z)+.075;
  podium(art,ring,y,'#908c7f','#bfbaaa');
  // The halls read as separate roof volumes over a paved interior street.
  const halls=[
    [-.21,-.23,.46,.41,1.48],[.258,-.285,.39,.34,1.05],
    [-.32,.185,.26,.25,.81],[-.005,.13,.26,.23,1.02],
    [-.29,.407,.29,.15,.68],[.019,.397,.23,.15,.77],
    [.283,.09,.23,.17,.86],[.339,-.108,.17,.13,.70],
    [.027,-.455,.19,.075,.94],[-.356,-.443,.15,.095,.72],
    [.046,-.144,.10,.13,.64],[-.278,.024,.15,.11,.71],
  ];
  for(const [u,v,a,b,h] of halls){
    const w=f.w*a,d=f.d*b,x=u*f.w,z=v*f.d;
    const shell=rectangle(f,x,z,w,d);
    if(!shell.every(p=>pointInPolygon(...p,ring)))continue;
    art.prism(shell,y,h,'#b5b0a1','#d5cfc0');
    const faces=walls(art,shell);
    for(const edge of faces){
      const count=Math.ceil(edge.length/.37);
      edge.panel(.07,.93,y+.08,y+.29,'#66827d','glass');
      for(let col=1;col<count;col++){
        edge.ledge(col/count-.014,col/count+.014,y+.064,y+.33,.042,'#bfb8a6');
        if((col+count)%3===1)edge.panel((col-.69)/count,(col-.18)/count,y+.12,y+.25,'#eacb99','window-light',.017);
      }
    }
    // Deep eaves and separate stepped headhouses break up the pale concrete roof.
    for(const level of [.43,h-.035]){
      art.box(...f.at(x,z),w+.15,d+.15,.048,y+level,'#d1cabb',f.angle);
    }
    if(h>.9)art.box(...f.at(x,z-d*.15),w*.51,d*.49,.10,y+h,'#cbc5b7',f.angle);
    yield;
  }
  const face=edgeFacing(walls(art,ring),0,1);
  lettering(face,'CONVENTION CENTRE',y+.29,'#f6e6c4',.022,.45,.05);
  const [x,h,z]=face.point(.52,y+.24,.11);
  art.glow(x,z,h,2.5,3);
}

function *guestHousePond(art:SiteArt){
  const pond:Ring=[[-3681.36,-2038.66],[-3670.83,-2038.70],[-3670.84,-2030.98],
    [-3674.00,-2030.98],[-3674.10,-2031.62],[-3678.85,-2031.64],[-3678.85,-2032.04],[-3681.36,-2032.04]];
  art.water(pond,.025,'#598584');
  art.path(close(pond),.19,.054,'#bbb7a6');
  const approach:Ring=[[-3681.6,-2039.14],[-3670.48,-2039.14],[-3670.48,-2030.90]];
  art.path(approach,.38,.065,'#b6ae96');
  for(const z of [-2037.4,-2035,-2032.7])poleLight(art,-3670.53,z,.48);
  yield;
}

function *guestHouse(art:SiteArt){
  const ring=shape('guest'),f=frame(ring),y=art.floor(f.x,f.z)+.095;
  const length=f.w*.90,depth=f.d*.86,wing=1.07;
  const courts:Ring[]=[
    rectangle(f,-length*.09,-depth*.216,length*.19,depth*.26),
    rectangle(f,-length*.09,depth*.216,length*.19,depth*.26),
    rectangle(f,length*.258,0,length*.18,depth*.34),
  ];
  const runs=[
    [-length*.25,0,wing,depth], [length*.09,0,wing,depth*.92],
    [length*.42,-depth*.23,wing,depth*.43], [length*.42,depth*.25,wing,depth*.42],
    [0,-depth*.42,length,wing],[-length*.13,0,length*.52,wing],[0,depth*.42,length*.86,wing],
  ];
  for(const [i,[u,v,w,d]] of runs.entries()){
    const shell=rectangle(f,u,v,w,d),height=i%3===1?1.36:1.20;
    podium(art,shell,y,'#938475','#b5a99a');
    art.prism(shell,y,height,'#c3b5a4','#cac2af');
    for(const edge of walls(art,shell)){
      const count=Math.round(edge.length/.31);
      if(count<4)continue;
      for(let floor=0;floor<4;floor++){
        const slab=y+.065+floor*.27;
        edge.ledge(.022,.978,slab,slab+.05,.11,floor%2===i%2?'#9e584c':'#ad6958');
        for(let col=0;col<count;col++){
          if((col+2*floor+i)%9===0)continue;
          const a=(col+.14)/count,b=(col+.84)/count;
          edge.panel(a,b,slab+.065,slab+.208,'#60736d','glass');
          if((col+3*floor+i)%6===0)edge.panel(a+.016/edge.length,b-.016/edge.length,slab+.081,slab+.192,'#eccd99','window-light',.021);
        }
      }
    }
    art.box(...f.at(u,v),w+.035,d+.035,.052,y+height,'#d0c8b7',f.angle);
    yield;
  }
  for(const [i,court] of courts.entries()){
    const [x,z]=middle(court);
    art.grade(court,.043,i===0?'#859268':'#ada48b');
    if(i===0)art.tree(x,z,.77,'#708c5c');
    else art.box(x,z,.56,.47,.09,art.floor(x,z)+.025,'#a19c80',f.angle);
  }
}

function *arrivalTower(art:SiteArt){
  const x=-3651.18,z=-1955.42,y=art.floor(x,z),angle=-.06;
  const f={angle,at:(u:number,v:number):MapPoint=>[x+u*Math.cos(angle)+v*Math.sin(angle),z-u*Math.sin(angle)+v*Math.cos(angle)]};
  const at=f.at;
  art.box(...at(0,0),.81,.56,.145,y,'#a7a89b',angle);
  art.box(...at(0,0),.62,.21,2.45,y+.13,'#d2cec0',angle);
  art.box(...at(-.242,-.09),.13,.21,2.58,y+.13,'#c1beaf',angle);
  art.box(...at(.193,.116),.13,.038,1.95,y+.48,'#b1aca0',angle);
  for(let i=0;i<6;i++){
    art.box(...at(.14-i*.041,.122),.078,.023,.31,y+.51+i*.19,i%2===0?'#89948c':'#aab3a1',angle);
  }
  const plaque:Ring=[at(-.34,.24),at(.34,.24),at(.34,.38),at(-.34,.38)];
  art.prism(plaque,y+.11,.14,'#555751','#787971');
  const face=edgeFacing(walls(art,plaque),0,1);
  lettering(face,'I   IITH',y+.151,'#ede8d1',.012,.50,.015);
  const [hx,hy,hz]=face.point(.415,y+.179,.018);
  art.box(hx, hz,.058,.012,.040,hy,'#aa4b42',angle);
  for(const side of [-1,1]){
    const p=at(side*.58,-.36);
    art.tree(...p,1.05,'#677e52',false,'canopy');
    art.uplight(...at(side*.33,.31),2.2,3.9);
  }
  yield;
}

type Model={
  id:string; center:MapPoint; near:number; far:number; build:(art:SiteArt)=>Generator<void>; masks?:Ring[]; radius?:number;
};
const scene=(id:string,anchor:MapPoint,[near,far]:[number,number],radius:number,build:Model['build'],masks?:Ring[]):Model=>({id,center:anchor,near,far,radius,build,masks});
const place=(id:string,key:SurveyKey,radius:number,build:Model['build'],masks=true)=>scene(id,middle(shape(key)),[77,128],radius,build,masks?[shape(key)]:undefined);
const offices:readonly (readonly [string,SurveyKey,FacadeRecipe])[]=[
  ['iith-admin','admin',{levels:5,height:1.90,color:'#bab9a8',vertical:true,sign:'ADMIN BLOCK'}],
  ['iith-design','design',{levels:4,height:1.55,color:'#abaa9b',bands:'#c8c7b8',vertical:true,sign:'DEPARTMENT OF DESIGN'}],
  ['iith-research-centre','research',{levels:4,height:1.56,color:'#a9ad9f',vertical:true,sign:'RESEARCH CENTRE'}],
  ['iith-computer-science','computer',{levels:5,height:1.92,color:'#bdbaaa',bands:'#d0cebe',vertical:true,sign:'CSE AND EE'}],
  ['iith-technology-research-park','trp',{levels:5,height:2.07,color:'#acb1a4',bands:'#d9d6c7',vertical:true,sign:'TECHNOLOGY RESEARCH PARK'}],
  ['iith-technology-incubation-park','tip',{levels:5,height:1.94,color:'#b4afa4',bands:'#c2c7b4',vertical:true,sign:'iTIC'}],
  ['iith-hospital','health',{levels:2,height:.88,color:'#c4bfac',sign:'IIT HYDERABAD HOSPITAL'}],
];
const teaching:readonly (readonly [SurveyKey,FacadeRecipe])[]=[
  ['oldA',{levels:7,height:2.62,color:'#aba99c',vertical:true,sign:'ACADEMIC BLOCK A'}],
  ['oldB',{levels:6,height:2.34,color:'#a6a79c',vertical:true,braces:true,sign:'ACADEMIC BLOCK B'}],
  ['oldC',{levels:7,height:2.60,color:'#b4afa0',vertical:true,sign:'ACADEMIC BLOCK C'}],
  ['oldAnnex',{levels:4,height:1.47,color:'#bdb6a6',vertical:true}],
  ['maths',{levels:5,height:1.88,color:'#c2bfb2',vertical:true,sign:'MATHEMATICS AND PHYSICS'}],
  ['chemistry',{levels:4,height:1.56,color:'#b4b6a7',vertical:true,sign:'CHEMISTRY'}],
  ['msme',{levels:5,height:1.80,color:'#bfbdae',vertical:true,sign:'MSME'}],
  ['biomed',{levels:5,height:1.82,color:'#c7c2b2',vertical:true,sign:'BIOTECHNOLOGY'}],
];
export const iitHyderabadModels:Model[]=[
  place('iith-library','library',9,library),
  place('iith-convention-centre','convention',13,conventionCentre),
  place('iith-guest-house','guest',13,guestHouse),
  scene('iith-guest-house-pond',[-3676,-2035],[53,149],11,guestHousePond),
  scene('iith-arrival-tower',[-3651.18,-1955.42],[48,109],5,arrivalTower),
  place('iith-lecture-halls','lecture',14,lectureHalls),
  place('iith-dav-school','school',10,school),
  place('iith-sports-complex','sports',15,sportsPavilions),
  scene('iith-north-sports-fields',middle(shape('cricket')),[67,129],24,sportsFields),
  place('iith-athletics-track','track',14,athletics,false),
  place('iith-open-air-theatre','amphitheatre',6,theatre,false),
  place('iith-solar-farm','solar1',12,solar,false),
  scene('iith-main-gate',[-3651.7,-1948.7],[46,101],11,mainGate,[shape('gate')]),
  scene('iith-outdoor-courts',[-3575.8,-2137],[60,139],14,outdoorCourts),
  scene('iith-academic-quadrant',[-3627.4,-2109],[69,144],25,art=>exactBlocks(art,teaching),teaching.map(([key])=>shape(key))),
  scene('iith-hostel-circle',[-3605.9,-2154.4],[74,148],37,art=>hostelBlocks(art,0),[...data.hostels[0],shape('oldMess')]),
  scene('iith-north-hostels',[-3632.5,-2155.8],[74,146],19,art=>hostelBlocks(art,1),[...data.hostels[1],shape('newMess')]),
  scene('iith-faculty-towers',[-3662,-2006],[63,140],25,towers,data.towers.slice(0,-1)),
  scene('iith-married-housing',middle(data.towers.at(-1)!),[30,90],10,art=>facade(art,data.towers.at(-1)!,{levels:7,height:2.56,color:'#c9baaa',bands:'#d7c8b3'}),data.towers.slice(-1)),
  ...offices.map(([id,key,recipe])=>place(id,key,12,art=>facade(art,shape(key),recipe))),
  ...iitHyderabadInfill,
  ...iitHyderabadGrounds,
  ...[[-2240,-2150],[-2150,-2060],[-2060,-2000],[-2000,-1914]].map(([min,max],i)=>
    scene('iith-campus-furniture-'+i,[-3635,(min+max)/2],[27,104],105,art=>furniture(art,min,max))),
];
