import {equipment,edgeFacing,roofEdge,walls,word} from './hitec-facade';
import {rectangle} from './bolarum-landscape';
import {frame,middle,type Ring,type SiteArt} from './site-model-kit';
import type {MapPoint} from './transit-data';
import raw from './safilguda-frontage-survey.json';

type Part={p:Ring;h:number};
type FrontageSurvey={
  parts:Record<'waterside'|'big-town'|'lakefront-shops',Part[]>;
  court:Ring;beds:Ring[];pool:Ring;paths:Ring[];trees:MapPoint[];
};
const survey=raw as unknown as FrontageSurvey;

const plaster='#d9d9cf',slab='#c5c5bd',wood='#7f6153',shadow='#54575a';
const blueGlass=['#607980','#748d92','#597178','#819699'];

function shell(art:SiteArt,{p,h}:Part,wall:string,roof:string,base=art.floor(...middle(p))){
  const bottom=Math.min(...p.map(point=>art.floor(...point)),base)-.085;
  art.prism(p,bottom,base+h-bottom,wall,roof);
  return {base,top:base+h,sides:walls(art,p),f:frame(p)};
}

function entranceLight(art:SiteArt,x:number,z:number,h:number,range=1.45){
  const y=art.floor(x,z);
  art.cylinder(x,z,.021,h,y,'#647070',6,.015);
  art.box(x,z,.078,.072,.033,y+h,'#6b706c');
  art.box(x,z,.056,.053,.016,y+h-.008,'#ebc99e',0,'lamp');
  art.glow(x,z,y+h,range,2.2);
}

function* residences(art:SiteArt){
  const wings=survey.parts.waterside;
  for(const [index,part] of wings.entries()){
    const clubhouse=index===wings.length-1;
    const {base,top,sides,f}=shell(art,part,plaster,'#a3a3a0');
    const floors=clubhouse?4:13,step=(part.h-.10)/floors;
    for(const [sideIndex,side] of sides.entries()){
      if(side.length<.39)continue;
      const long=side.length>f.w*.75;
      const count=Math.max(1,Math.round(side.length/(clubhouse?.5:long?.58:.49)));
      const breakAt=Math.min(count-1,Math.round(count*.57));
      if(!clubhouse&&long){
        for(const t of [.06,(breakAt+.01)/count,.94])
          side.ledge(t-.031,t+.031,base+.02,top-.05,.047,plaster);
      }
      for(let floor=0;floor<floors;floor++){
        const y=base+.085+floor*step,band=floor>=floors-3;
        if(y+step>top+.005)continue;
        const main=clubhouse?wood:band?shadow:plaster;
        side.panel(.025,.975,y+.038,y+step-.019,main,'solid',.007);
        for(let i=0;i<count;i++){
          const left=(i+.12)/count,right=(i+.87)/count;
          const balcony=!clubhouse&&floor>0&&(long||i%3!==1);
          const tone=blueGlass[(index+i*3+floor+sideIndex*2)%blueGlass.length];
          side.panel(left,right,y+.044,y+step-.036,tone,'glass',.015);
          if((floor*7+i*13+index*3+sideIndex)%19<3)
            side.panel(left+.02/count,right-.02/count,y+.062,y+step-.052,'#c8a184','window-light',.019);
          if(balcony){
            side.ledge(left-.035/count,right+.035/count,y+.018,y+.05,.094,slab);
            side.panel(left-.019/count,right+.019/count,y+.051,y+.116,'#778d8b','glass',.091);
            side.ledge(left-.026/count,right+.026/count,y+.111,y+.119,.096,plaster);
          }
        }
        if(!clubhouse&&(floor===0||floor===floors-3||floor===floors-1))
          side.ledge(.024,.976,y-.025,y+.016,.13,plaster);
      }
      if(side.length>.6)side.ledge(.014,.986,top-.051,top+.027,.091,plaster);
    }
    roofEdge(art,part.p,top+.054,plaster,.036);
    const pavilionWidth=Math.min(1.16,f.w*.3);
    for(const side of [-1,1]){
      const p=f.at(f.w*.241*side,0);
      art.box(...p,pavilionWidth,f.d*.52,.18,top,plaster,f.angle);
      art.box(...p,pavilionWidth+.066,f.d*.52+.083,.043,top+.18,slab,f.angle);
      if(!clubhouse){
        art.box(...f.at(f.w*.241*side,-f.d*.091),pavilionWidth*.72,f.d*.15,.056,top+.223,'#797e7b',f.angle);
      }
    }
    if(!clubhouse){
      const front=edgeFacing(sides,index<2?0:-1,index<2?1:0);
      const [x,,z]=front.point(.5,base,.094);
      front.panel(.41,.59,base+.035,base+.274,'#526970','glass',.022);
      front.ledge(.37,.63,base+.265,base+.31,.133,plaster);
      art.glow(x,z,base+.245,1.25,2.6);
    }
    yield;
  }
  for(const [i,bed] of survey.beds.entries())art.grade(bed,.024,i%2?'#7f855a':'#6d7854');
  for(const path of survey.paths)art.path(path,.148,.033,'#b7ac96');
  art.grade(survey.pool,.034,'#b9b8a4');
  const [px,pz]=middle(survey.pool);
  art.grade(survey.pool.map(([x,z])=>[px+(x-px)*.80,pz+(z-pz)*.80]),.043,'#527c7a');
  const {w,d,at}=frame(survey.court);
  art.grade(survey.court,.032,'#496764');
  const line=(a:MapPoint,b:MapPoint)=>art.path([a,b],.018,.045,'#cccab2');
  const left=-w*.446,right=-left,back=-d*.363,front=-back;
  for(const v of [back,front])line(at(left,v),at(right,v));
  for(const u of [left,right,-w*.25,w*.25])line(at(u,back),at(u,front));
  line(at(-w*.25,0),at(w*.25,0));
  const [a,b]=[at(0,-d*.43),at(0,d*.43)];
  const y=art.floor(...a)+.12,top=art.floor(...b)+.12;
  art.beam([a[0],y,a[1]],[b[0],top,b[1]],.019,'#e1e0d1');
  for(const p of [a,b])art.cylinder(...p,.019,.16,art.floor(...p),'#6b786d',6);
  for(const [i,p] of survey.trees.entries()){
    const paint=['#597753','#6d8153','#718955','#596d51'][i%4];
    art.tree(...p,.37+(i%5)*.063,paint,i%4===1);
    if(i%6===3)entranceLight(art,...p,.42);
  }
}

function* bigTown(art:SiteArt){
  const [part]=survey.parts['big-town'];
  const fronts=walls(art,part.p),street=edgeFacing(fronts,-.8,.58);
  const [sx,,sz]=street.point(.52,0,.15);
  const {base,top,f}=shell(art,part,'#78665c','#a5a39b',art.floor(sx,sz)+.12);
  const pitch=(part.h-.20)/7;
  for(const [sideIndex,side] of fronts.entries()){
    const main=side===street,glass=main||side.length>f.w*.84;
    const bays=Math.max(4,Math.round(side.length/.46));
    for(let floor=0;floor<7;floor++){
      const y=base+.093+floor*pitch;
      side.ledge(.018,.982,y-.024,y+.035,.054,floor===0?'#746e64':'#aaa6a0');
      for(let i=0;i<bays;i++){
        const a=(i+.025)/bays,b=(i+.945)/bays;
        const front=(glass&&floor<6)||floor===0||i%4===1;
        const tone=blueGlass[(i*3+floor+sideIndex)%4];
        side.panel(a,b,y+.036,y+pitch-.044,front?tone:wood,front?'glass':'solid',.027);
        if(front&&(i+floor*9+sideIndex)%13<2)
          side.panel(a+.012/bays,b-.012/bays,y+.052,y+pitch-.061,'#b69479','window-light',.034);
        if(glass&&floor<6)side.panel((i+.49)/bays,(i+.53)/bays,y+.034,y+pitch-.036,'#677378','metal',.035);
      }
    }
    for(const t of (glass?[.027,.247,.518,.783,.98]:[.027,.32,.71,.98]))
      side.ledge(Math.max(.012,t-.016),Math.min(.989,t+.016),base+.07,top-.048,.069,wood);
    side.ledge(.012,.989,top-.091,top+.038,.075,wood);
  }
  for(const [t,label,ink,width] of [
    [.20,'ZUDIO','#f0ede5',.102],[.46,'STYLE UNION','#f6eee0',.163],[.75,'MAX','#f2eee5',.090],
  ] as const){
    street.ledge(t-width/2,t+width/2,base+.21,base+.363,.097,'#333b40');
    word(street,label,t,base+.283,label==='STYLE UNION'?.021:.023,ink,false,.100,'lamp');
  }
  street.ledge(.31,.69,base+2.04,base+2.19,.074,'#68564e');
  word(street,'MADHURA BANQUETS',.50,base+2.115,.019,'#edddbd',false,.078,'lamp');
  street.ledge(.065,.91,base+.037,base+.085,.22,'#aa9c90');
  for(const step of [0,1,2]){
    const y=base+.033-step*.032;
    street.ledge(.425,.586,y-.034,y,.203+step*.023,'#b0a195');
  }
  const y=base+.446;
  art.surface([street.point(.27,y,.022),street.point(.73,y,.022),
    street.point(.73,y-.031,.228),street.point(.27,y-.031,.228)],'#859ba0','glass');
  for(const t of [.27,.365,.46,.55,.64,.73]){
    art.beam(street.point(t,y,.022),street.point(t,y-.031,.228),.024,'#7b7468');
    const [x,,z]=street.point(t,0,.187);
    art.glow(x,z,base+.375,1.15,2.0);
  }
  art.beam(street.point(.27,y-.031,.228),street.point(.73,y-.031,.228),.022,'#a6a79c');
  roofEdge(art,part.p,top+.062,'#867f74',.055);
  for(const offset of [-.28,.04,.29]){
    equipment(art,f,f.w*offset,-f.d*.16,1.19,.6,top,.169);
    art.box(...f.at(f.w*offset,f.d*.24),.68,.43,.28,top,'#c1bcb0',f.angle);
    yield;
  }
}

function* commercialContext(art:SiteArt){
  const wall=['#b3b8b0','#c5bbab','#c5c2b6','#bab6a4'];
  const paints=['#657784','#907669','#a66d62','#7e826c'];
  for(const [i,part] of survey.parts['lakefront-shops'].entries()){
    const {base,top,sides,f}=shell(art,part,wall[i%4],'#a7a59d');
    const floors=Math.round(part.h/.29),pitch=part.h/floors;
    const front=edgeFacing(sides,i<2?0:i===2?-1:0,i<2?-1:1);
    for(const [j,side] of sides.entries()){
      if(side.length<.40)continue;
      const count=Math.max(1,Math.round(side.length/.43));
      for(let level=0;level<floors;level++){
        const y=base+level*pitch;
        if(side===front&&level===0&&i<5){
          side.ledge(.018,.982,y+.193,y+.245,.093,paints[i%4]);
        }
        for(let bay=0;bay<count;bay++){
          const a=(bay+.13)/count,b=(bay+.85)/count;
          side.panel(a,b,y+.067,y+(level===0?.189:.179),blueGlass[(j+bay+i)%4],'glass',.02);
          if((bay*5+j+level*7+i)%11===0)
            side.panel(a+.01/count,b-.01/count,y+.078,y+.165,'#c8ab7c','window-light',.026);
        }
      }
      side.ledge(.01,.99,top-.039,top+.039,.043,i===2?'#a36b5f':wall[i%4]);
    }
    if(i===2){
      art.box(...f.at(-f.w*.03,0),f.w*.62,f.d*.61,.047,top+.044,'#657881',f.angle);
      for(let n=0;n<12;n++)
        art.box(...f.at(f.w*(n-5.5)*.050,0),.027,f.d*.62,.015,top+.09,'#829096',f.angle);
    }else{
      art.box(...f.at(f.w*.20,-f.d*.11),Math.min(.55,f.w*.44),Math.min(.38,f.d*.42),.144,top,wall[i%4],f.angle);
    }
    yield;
  }
}

export const safilgudaFrontageBuilders={
  'neredmet:waterside':residences,
  'neredmet:big-town':bigTown,
  'neredmet:lakefront-shops':commercialContext,
};
