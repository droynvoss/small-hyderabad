import * as T from 'three';
import type { CitySite } from './city-site-places';
import { pointInPolygon } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { walls, word, type Wall } from './hitec-facade';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { glazedLevel } from './streetscape-model-kit';
import type { Ring, SiteArt } from './site-model-kit';
import { showroomBikes, showroomKinds, showroomSurveys, type Showroom, type ShowroomKey } from './showroom-places';

type Finish = {sign:string; shell:string; frame:string; fascia:string; letters:string; roof:string; hall:number; entry:number};
const finishes:Record<Showroom,Finish>={
  volkswagen:{sign:'VOLKSWAGEN HITECH CITY',shell:'#dddcd3',frame:'#6a7574',fascia:'#e5e5db',letters:'#515d61',roof:'#b7b3a5',hall:.65,entry:.17},
  bmw:{sign:'BMW KUN EXCLUSIVE',shell:'#a9a9a1',frame:'#444f53',fascia:'#d0d1c9',letters:'#343d41',roof:'#777c76',hall:.51,entry:.23},
  porsche:{sign:'PORSCHE',shell:'#40454a',frame:'#41474b',fascia:'#c4c0b6',letters:'#df473b',roof:'#66696a',hall:.54,entry:.22},
  enfield:{sign:'ROYAL ENFIELD',shell:'#544637',frame:'#383432',fascia:'#332721',letters:'#f2c470',roof:'#7d7469',hall:.34,entry:.25},
  thar:{sign:'MAHINDRA',shell:'#616165',frame:'#303438',fascia:'#272a2e',letters:'#f2eddf',roof:'#64686a',hall:.43,entry:.12},
  mercedes:{sign:'SILVER STAR',shell:'#62696d',frame:'#31393d',fascia:'#222930',letters:'#eeeee3',roof:'#7b8583',hall:.42,entry:.02},
  ducati:{sign:'DUCATI',shell:'#685f59',frame:'#453e3c',fascia:'#b72029',letters:'#fff1da',roof:'#857c76',hall:.38,entry:.04},
  baleno:{sign:'NEXA',shell:'#5a5b60',frame:'#303137',fascia:'#222634',letters:'#e9ebf6',roof:'#797a7a',hall:.36,entry:.02},
  triumph:{sign:'TRIUMPH',shell:'#555959',frame:'#373c3d',fascia:'#262b30',letters:'#e9e9de',roof:'#6e7976',hall:.34,entry:.30},
  honda:{sign:'HONDA BIGWING',shell:'#827769',frame:'#424448',fascia:'#242a31',letters:'#e9ece9',roof:'#978d80',hall:.35,entry:.28},
  toyota:{sign:'FORTUNE TOYOTA',shell:'#b0b0a7',frame:'#545a5c',fascia:'#c5c7bf',letters:'#b8222e',roof:'#90948e',hall:.41,entry:.31},
  audi:{sign:'AUDI',shell:'#9da2a4',frame:'#3f484e',fascia:'#9ba4a8',letters:'#f8f2df',roof:'#a3a6a4',hall:.60,entry:.02},
};

const facesTowardMinusX=new Set<Showroom>(['baleno','ducati','enfield','toyota','triumph']);
const upperClearance:Partial<Record<Showroom,number>>={audi:1.30,thar:1.29,mercedes:.88,baleno:.74};
const outsideParking:Partial<Record<Showroom,readonly [along:number,depth:number,angle:number][]>>={
  volkswagen:[[-.52,.79,Math.PI/2],[.52,.79,Math.PI/2]],
  bmw:[[-.94,1.065,0],[.35,1.065,Math.PI]],
  porsche:[[-.93,1.34,-Math.PI/2],[-.61,1.34,-Math.PI/2]],
  audi:[[-1.32,.47,0],[1.21,.48,Math.PI]],
  toyota:[[-.46,.59,0]],
};

const bodyPaint:Partial<Record<Showroom,{color:string;matches:(r:number,g:number,b:number)=>boolean}>>={
  bmw:{color:'#9a5251',matches:(r,g,b)=>b>g*1.38&&g>r*1.5&&r>.026&&b>.15},
  porsche:{color:'#446b91',matches:(r,g,b)=>r>.42&&g>.22&&r-g>.09&&g-b>.19},
  audi:{color:'#b5bcbe',matches:(r,g,b)=>r>.20&&g>.065&&r-g>.12&&g>b*2.5},
  mercedes:{color:'#ad4549',matches:(r,g,b)=>b>.024&&r<.016&&g<.021&&b>r*2.4&&b>g*1.6},
  baleno:{color:'#9b4254',matches:(r,g,b)=>g>.12&&b>.24&&r<.10&&b>g*1.20},
  toyota:{color:'#4e7182',matches:(r,g,b)=>r>.30&&r<.58&&Math.abs(r-g)<.055&&Math.abs(r-b)<.125},
};

function alternatePaint(source:T.BufferGeometry,paint:NonNullable<(typeof bodyPaint)[Showroom]>){
  const geometry=source.clone(),colors=geometry.getAttribute('color'),p=geometry.getAttribute('position');
  const color=new T.Color(paint.color);
  for(let i=0;i<colors.count;i++){
    const r=colors.getX(i),g=colors.getY(i),b=colors.getZ(i);
    if(p.getY(i)<.22||!paint.matches(r,g,b))continue;
    const shade=.64+Math.max(r,g,b)*.38;
    colors.setXYZ(i,color.r*shade,color.g*shade,color.b*shade);
  }
  return geometry;
}

function layout(art:SiteArt,kind:Showroom){
  const survey=showroomSurveys[kind];
  const [a,b]=survey.front;
  const width=Math.hypot(b[0]-a[0],b[1]-a[1]),turn=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const q=yard(art,(a[0]+b[0])*.5,(a[1]+b[1])*.5,turn);
  const shell=q.rectangle(0,-survey.depth/2,width,survey.depth);
  const ground=[...shell,...(survey.host??[])].map(p=>art.floor(...p));
  const base=Math.min(...ground)-.028;
  const y=Math.max(...shell.slice(2).map(p=>art.floor(...p)),q.grade(0,-Math.min(.32,survey.depth*.35)))+.125;
  const style=finishes[kind],left=-width/2,right=width/2,edge=Math.min(.075,width*.065);
  const door=Math.min(showroomBikes.has(kind)?.23:.29,width*.25),doorCenter=Math.min(right-edge-door*.53,width*style.entry);
  const paneCuts=[left+edge,doorCenter-door*.5,doorCenter+door*.5,right-edge];
  const panes=[paneCuts[0]];
  for(let i=1;i<paneCuts.length;i++){
    const start=paneCuts[i-1],end=paneCuts[i],count=i===2?2:Math.max(1,Math.round((end-start)/.32));
    for(let k=1;k<=count;k++)panes.push(start+(end-start)*k/count);
  }
  return {q,survey,shell,base,y,width,style,left,right,door,doorCenter,panes};
}

function displaySpots(kind:Showroom,width:number,depth:number){
  const bike=showroomBikes.has(kind);
  const count=bike?Math.min(3,Math.max(1,Math.floor(width/.43))):Math.min(3,Math.max(1,Math.floor(width/.68)));
  return Array.from({length:count},(_,i)=>{
    const u=width*((i+.5)/count-.5)*.83;
    const ahead=-Math.min(depth*.52,bike?.21:.36)-(i%2)*Math.min(depth*.12,.09);
    const angle=(i%2 ? .94 : .51)*(facesTowardMinusX.has(kind)?1:-1);
    return {u,ahead,angle};
  });
}

function boundary(art:SiteArt,path:Ring,kind:Showroom){
  const color=kind==='porsche'?'#51595b':'#777570';
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,b]=path[i];
    const length=Math.hypot(a-x,b-z);
    const sections=Math.max(1,Math.ceil(length/1.25));
    for(let j=0;j<sections;j++){
      const p=[x+(a-x)*j/sections,z+(b-z)*j/sections] as const;
      const n=[x+(a-x)*(j+1)/sections,z+(b-z)*(j+1)/sections] as const;
      const y=art.floor(...p),top=art.floor(...n);
      art.beam([p[0],y+.063,p[1]],[n[0],top+.063,n[1]],.108,color,.061);
      art.beam([p[0],y+.184,p[1]],[n[0],top+.184,n[1]],.019,'#4d5351');
      art.box(...p,.055,.055,.20,y+.016,color);
      for(let s=1;s<5;s++){
        const t=s*.2, u=p[0]+(n[0]-p[0])*t,v=p[1]+(n[1]-p[1])*t;
        art.box(u,v,.012,.012,.105,y+(top-y)*t+.082,'#565952');
      }
    }
    art.box(a,b,.063,.063,.204,art.floor(a,b)+.016,color);
  }
}

function brandedFascia(art:SiteArt,wall:Wall,top:number,style:Finish,kind:'bmw'|'volkswagen'){
  const volkswagen=kind==='volkswagen';
  const badge=volkswagen?.119:.877;
  const centerY=top-.040;
  const radius=Math.min(.095,wall.length*.078);
  const [start,end]=volkswagen?[.235,.942]:[.065,.755];
  const textCell=Math.min(.023,wall.length*(end-start)/(style.sign.length*4-1));
  wall.ledge(0,1,top-.145,top+.061,.035,style.fascia);
  word(wall,style.sign,(start+end)*.5,centerY,textCell,volkswagen?'#223449':style.letters,false,.038);

  const point=(x:number,y:number,depth:number)=>wall.point(badge+x*radius*wall.textDirection/wall.length,centerY+y*radius,depth);
  const arc=(size:number,start:number,steps:number,depth:number)=>
    Array.from({length:steps+1},(_,i)=>{
      const angle=(start+i)*Math.PI/12;
      return point(size*Math.cos(angle),size*Math.sin(angle),depth);
    });
  art.surface(arc(1,0,23,.043),'#e2e4e2');
  if(volkswagen){
    art.surface(arc(.875,0,23,.046),'#173653');
    for(const glyph of [[[-.53,.60],[0,.02],[.53,.60]],
        [[-.74,-.10],[-.36,-.66],[0,-.20],[.36,-.66],[.74,-.10]]]){
      for(let i=1;i<glyph.length;i++){
        const [a,b]=glyph[i-1],[x,y]=glyph[i];
        const length=Math.hypot(x-a,y-b);
        const dx=(b-y)*.105/length,dy=(x-a)*.105/length;
        art.surface([point(a-dx,b-dy,.057),point(x-dx,y-dy,.057),
          point(x+dx,y+dy,.057),point(a+dx,b+dy,.057)],'#f4f4eb','lamp');
      }
    }
    return;
  }
  art.surface(arc(.91,0,23,.046),'#1c242a');
  for(let quarter=0;quarter<4;quarter++){
    art.surface([point(0,0,.048),...arc(.61,quarter*6,6,.048)],quarter%2===0?'#f2f2ea':'#458fc4');
  }
  for(const [i,letter] of [...'BMW'].entries()){
    const t=badge+(i-1)*radius*.36*wall.textDirection/wall.length;
    word(wall,letter,t,centerY+radius*(i===1?.757:.675),radius*.055,'#f2f2ea',false,.050);
  }
}

function* build(art:SiteArt,kind:Showroom){
  const {q,survey,shell,base,y,width,style,left,right,door,doorCenter,panes}=layout(art,kind);
  const depth=survey.depth,top=y+style.hall,storey=Math.max(.12,top-y-.084);
  const bike=showroomBikes.has(kind);
  if(survey.approach?.length){
    const forecourt=survey.approach;
    const pavers=kind==='audi'||kind==='ducati'||kind==='volkswagen';
    art.grade(forecourt,kind==='bmw'?.085:.104,kind==='porsche'?'#777b7e':kind==='volkswagen'?'#b7ae99':pavers?'#a58d80':'#a2a09a');
    if(pavers){
      for(let v=.06;v<1.35;v+=.082){
        let start:number|undefined;
        for(let u=left+.023;u<=right+.057;u+=.07){
          if(u<right-.017&&pointInPolygon(...q.at(u,v),forecourt)){
            start??=u;
          }else if(start!==undefined){
            if(u-start>.08)art.path([q.at(start,v),q.at(u-.07,v)],.008,.107,'#887d73');
            start=undefined;
          }
        }
      }
    }
    if(kind==='porsche'){
      for(let u=left-.50;u<right+.58;u+=.27){
        const edge=q.at(u,1.03),back=q.at(u,1.54);
        if(pointInPolygon(...edge,forecourt)&&pointInPolygon(...back,forecourt))art.path([edge,back],.013,.110,'#d5d0bd');
      }
    }
  }
  for(const trace of survey.walls??[])boundary(art,trace,kind);
  art.prism(survey.host??shell,base,y-base,style.shell,bike?'#aca697':'#aaa9a0');
  if(survey.host){
    const [ax,az]=q.at(0,0),[bx,bz]=q.at(0,1);
    for(const face of walls(art,survey.host)){
      const distance=(p:number[])=>p[0]*(bx-ax)+p[2]*(bz-az)-ax*(bx-ax)-az*(bz-az);
      if(Math.abs(distance(face.point(0,y)))<.035&&Math.abs(distance(face.point(1,y)))<.035)continue;
      face.panel(0,1,y,top,style.shell,'solid',.001);
    }
  }else{
    q.box(0,-depth+.041,width,.082,style.hall,y,style.shell);
    for(const side of [-1,1]){
      const u=side*(width*.5-.035);
      q.box(u,-depth*.5,.07,depth,style.hall,y,style.shell);
      if(kind==='porsche'||kind==='thar'){
        for(let v=-depth+.23;v<-.14;v+=.37)q.box(u+side*.023,v,.038,.023,style.hall*.88,y+.03,style.frame);
      }
    }
  }
  q.box(0,-depth*.49,width,depth*.98,.042,top-.045,'#d2c7b1');
  const wall=walls(art,shell)[2];
  if(kind==='bmw'||kind==='volkswagen'){
    brandedFascia(art,wall,top,style,kind);
  }else{
    wall.ledge(0,1,top-.100,top+.015,.035,style.fascia);
    const size=Math.min(.019,width*.72/Math.max(1,style.sign.length*4.4));
    const wordPosition=kind==='porsche'?.70:kind==='mercedes'?.61:kind==='audi'?.53:.5;
    word(wall,style.sign,wordPosition,top-.046,size,style.letters,false,.039,'lamp');
  }
  if(kind==='mercedes')word(wall,'MAYBACH',.28,top-.046,.014,'#e6e2d5',false,.039,'lamp');
  if(kind==='baleno')word(wall,'MARUTI SUZUKI',.73,top-.047,.008,'#c2c8d0',false,.039,'lamp');
  if(kind==='thar')word(wall,'AUTOMOTIVE',.50,top-.142,.008,'#e6dfd2',false,.014);
  for(const u of panes)q.box(u,.001,.016,.03,storey,y,style.frame);
  q.box(0,.007,width,.024,.018,y+.006,style.frame);
  q.box(0,.005,width,.022,.015,y+.071,style.frame);
  for(const d of [-1,1])q.box(doorCenter+d*door*.31,.023,.008,.01,.049,y+.12,'#b4b7b3','metal');
  if(survey.approach?.length){
    const ground=q.grade(doorCenter,.08)+.106;
    const stair=kind==='ducati'||kind==='audi'||kind==='baleno';
    const stairWidth=stair?Math.min(width*.44,1.15):door+.045;
    if(y>ground+.008){
      const color=stair?'#666863':'#a4a09a';
      q.box(doorCenter,.033,stairWidth,.066,y-ground,ground,color);
      if(kind!=='honda')q.box(doorCenter,.074,stairWidth+.014,.031,(y-ground)*.46,ground,color);
    }
    if(kind==='ducati'||kind==='audi'){
      for(const side of [-1,1]){
        const u=doorCenter+side*(stairWidth*.53+.018);
        art.beam(q.point(u,.052,y+.108),q.point(u,.15,ground+.095),.012,'#939b97');
        for(const v of [.052,.15])q.box(u,v,.014,.015,.111,ground,'#89938e','metal');
      }
    }
  }
  yield;

  const upper=survey.host??shell;
  const upperHeight=survey.hostHeight??upperClearance[kind]??style.hall;
  if(upperHeight>style.hall+.055){
    art.prism(upper,top-.01,upperHeight-style.hall,style.shell,style.roof);
    for(const [faceIndex,face] of walls(art,upper).entries()){
      if(kind==='bmw'&&faceIndex===2){
        const glass={band:'curtain' as const,pitch:.22,colors:['#627982','#748d94','#52727e'],frame:'#454e50'};
        const low=top+.11,high=y+upperHeight-.07;
        for(let level=0;level<3;level++){
          const height=(high-low)/3;
          glazedLevel(face,level,low+height*level,low+height*(level+1),glass);
        }
        for(const fraction of [.03,.27,.51,.75,.97]){
          face.ledge(fraction-.022,fraction+.022,low-.07,high+.032,.075,'#907464');
        }
        face.ledge(0,1,low-.074,low-.018,.075,'#c7c7bb');
        face.ledge(0,1,high,high+.05,.069,'#c7c7bb');
        continue;
      }
      for(let floor=top+.104;floor+.16<y+upperHeight;floor+=.29){
        const count=Math.max(1,Math.floor(face.length/.34));
        for(let i=0;i<count;i++){
          const start=(i+.14)/count,end=(i+.81)/count;
          face.panel(start,end,floor,floor+.127,'#567078','glass',.012);
          if((i+Math.round(floor*5))%3===0)face.panel(start+.017/count,end,floor+.018,floor+.11,'#dfbb85','window-light',.014);
        }
      }
    }
    if(kind==='ducati'||kind==='audi'||kind==='mercedes'||kind==='thar'){
      const high=y+upperHeight-.09;
      const spacing=kind==='ducati'?.071:kind==='thar'?.12:.25;
      const panelStart=top+.044,panelEnd=Math.max(panelStart+.08,high);
      const bandWidth=kind==='thar'?width*.72:width*.88;
      const bandTint=kind==='thar'?'#8f6656':kind==='mercedes'?'#425b63':'#9ca7a8';
      q.box(0,.005,bandWidth,.021,panelEnd-panelStart,panelStart,bandTint,kind==='mercedes'?'metal':'solid');
      for(let u=-bandWidth*.5;u<bandWidth*.5;u+=spacing)
        q.box(u,.028,kind==='ducati'?.015:.022,.028,panelEnd-panelStart,panelStart,kind==='thar'?'#b17b5d':'#bec5c2','metal');
      q.box(0,.032,bandWidth+.035,.025,.025,panelEnd,style.frame);
      if(kind==='audi')q.box(0,.028,bandWidth,.041,.019,top-.25,'#b6bab6','metal');
    }
  }else art.prism(shell,top-.01,.060,style.shell,style.roof);
  const roof=y+Math.max(upperHeight,style.hall+.05);
  const roofSkin=kind==='audi'?'#b1b6b8':style.shell;
  if(!survey.host){
    for(const u of [left+.03,right-.03])q.box(u,-depth*.5,.052,depth,.049,roof,roofSkin);
    for(const v of [-.028,-depth+.028])q.box(0,v,width,.056,.049,roof,roofSkin);
    if(width>1.65&&depth>1.1){
      q.box(width*.19,-depth*.71,width*.36,.24,.075,roof,'#777c7b');
      for(let j=0;j<5;j++)q.box(width*.19-width*.12+j*width*.055,-depth*.71,.017,.208,.008,roof+.075,'#5d696d');
      q.box(-width*.24,-depth*.49,width*.28,.24,.024,roof,'#829293','metal');
    }
  }
  if(kind==='volkswagen'){
    q.box(left+.046,.016,.058,.048,style.hall-.04,y,'#e5e4da');
    q.box(right-.045,.016,.062,.048,style.hall-.04,y,'#e5e4da');
    const neighbor:Ring=[[-1055.39,-728.35],[-1055.87,-728.00],[-1055.34,-726.91],
      [-1053.67,-727.67],[-1054.198,-728.893]];
    const low=Math.min(...neighbor.map(p=>art.floor(...p)))-.025;
    const high=top-.025;
    art.prism(neighbor,low,high-low,'#666b65','#a9a99f');
    const next=walls(art,neighbor)[1];
    next.ledge(0,1,high-.151,high+.019,.035,'#3f4340');
    for(let i=0;i<5;i++){
      const a=(i+.06)/5,b=(i+.94)/5;
      next.panel(a,b,low+.111,high-.153,'#617875','glass',.023);
      if(i<3)next.panel(a+.009,b-.009,low+.127,high-.188,'#c4ad82','window-light',.026);
    }
    word(next,'KIA',.52,high-.067,.026,'#e2e1d6',false,.040);
  }
  if(kind==='bmw'){
    for(const [along,offset] of outsideParking.bmw??[]){
      for(const edge of [-.14,.14])art.path([q.at(along-.29,offset+edge),q.at(along+.29,offset+edge)],.013,.093,'#dad5bc');
    }
    q.box(.82,1.02,.067,.066,.139,q.grade(.82,1.02)+.085,'#e4e5db');
    q.box(.82,1.053,.05,.012,.037,q.grade(.82,1.02)+.170,'#317968','lamp');
  }
  if(kind==='audi'){
    for(let i=0;i<4;i++){
      const u=-width*.28+i*.046;
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6,b=(j+1)*Math.PI/6;
        art.beam(q.point(u+Math.cos(a)*.028,.039,top-.046+Math.sin(a)*.028),
          q.point(u+Math.cos(b)*.028,.039,top-.046+Math.sin(b)*.028),.007,'#ecebe1');
      }
    }
  }
  if(kind==='mercedes'){
    const u=width*.416,v=.041,r=.033,h=top-.046;
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
      art.beam(q.point(u+Math.cos(a)*r,v,h+Math.sin(a)*r),q.point(u+Math.cos(b)*r,v,h+Math.sin(b)*r),.006,'#f4eee3');
      if(i%4===1)art.beam(q.point(u,v,h),q.point(u+Math.cos(a)*r,v,h+Math.sin(a)*r),.006,'#f4eee3');
    }
  }
  if(kind==='porsche'||kind==='thar'){
    q.box(0,.017,width,.087,.025,top+.016,style.frame);
    for(let i=0;i<5;i++)q.box(width*(i/5-.4),.025,.019,.056,.012,top-.112,'#ffe5ba','lamp');
  }
  if(kind==='porsche'){
    for(let v=-depth+.60;v<-.85;v+=.64){
      for(const u of [-width*.29,width*.28])q.box(u,v,.15,.165,.022,roof,'#8c9392');
    }
  }
  if(kind==='honda'){
    for(const u of [left+.075,right-.075])q.box(u,-.034,.061,.041,storey,y,'#b72c33');
  }
  const lamps=Math.max(2,Math.min(8,Math.round(width/.29)));
  for(let i=0;i<lamps;i++){
    const u=width*((i+.5)/lamps-.5),v=-Math.min(depth*.39,.52);
    q.box(u,v,.026,Math.min(depth*.50,.48),.010,top-.060,'#fff0d6','lamp');
    if(i%2===0)art.glow(...q.at(u,v-.10),y+.075,Math.max(.65,width*.22),2.15);
  }
  art.glow(...q.at(doorCenter,.018),y+.089,.58,1.6);
  const back=-depth+.13, fixtureWidth=Math.min(width*.28,.44);
  if(depth>.56){
    q.box(left+fixtureWidth*.65,back,fixtureWidth,.16,.109,y,style.fascia);
    q.box(left+fixtureWidth*.65,back,fixtureWidth+.027,.18,.014,y+.109,'#cfc2ab');
    q.box(right-.15,back,.15,.071,.211,y,'#777774');
    q.box(right-.15,back+.039,.129,.010,.123,y+.058,style.letters,'metal');
  }
  for(const {u,ahead,angle} of displaySpots(kind,width,depth)){
    const [x,z]=q.at(u,ahead);
    const matColor=kind==='toyota'?'#9e3c33':kind==='ducati'?'#942f2f':'#626567';
    art.box(x,z,bike?.212:.493,bike?.108:.258,.011,y,matColor,-q.turn+angle);
  }
}

export const showroomBuilders=Object.fromEntries(showroomKinds.map(kind=>[
  `showroom:${kind}`,(art:SiteArt)=>build(art,kind),
])) as Record<ShowroomKey,(art:SiteArt)=>Generator<void>>;

export async function addShowroomDetails(model:T.Group,art:SiteArt,coverage:SiteCoverage,signal:AbortSignal,site:CitySite){
  const kind=site.key.slice('showroom:'.length) as Showroom;
  const {q,y,style,panes}=layout(art,kind);
  const glassVertices:number[]=[];
  const corner=(u:number,h:number)=>{
    const [x,,z]=q.point(u,.012,h);
    return [x-model.position.x,h,z-model.position.z];
  };
  for(let i=1;i<panes.length;i++){
    const a=panes[i-1]+.006,b=panes[i]-.006;
    const bl=corner(a,y+.017),br=corner(b,y+.017);
    const tl=corner(a,y+style.hall-.092),tr=corner(b,y+style.hall-.092);
    glassVertices.push(...bl,...br,...tr,...bl,...tr,...tl);
  }
  const glass=new T.BufferGeometry();
  glass.setAttribute('position',new T.Float32BufferAttribute(glassVertices,3));
  const tint=new T.MeshBasicMaterial({color:'#8cb4bf',transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide});
  applySiteCoverage(tint,coverage,true);
  const windows=new T.Mesh(glass,tint);
  windows.name='showroom-glazing';
  model.add(windows);
  model.userData.closeArtwork={span:30,load:()=>loadShowroomVehicles(model,art,coverage,signal,kind)};
}

async function loadShowroomVehicles(model:T.Group,art:SiteArt,coverage:SiteCoverage,signal:AbortSignal,kind:Showroom){
  const {loadPaintedAsset,disposePaintedAsset}=await import('./painted-asset');
  const group=new T.Group();
  group.name='showroom-vehicles';
  if(signal.aborted)return group;
  const {q,survey,y,width}=layout(art,kind);
  const spots=displaySpots(kind,width,survey.depth)
    .map(spot=>({...spot,parked:false}));
  for(const [u,ahead,angle] of outsideParking[kind]??[])spots.push({u,ahead,angle,parked:true});
  const indoorCount=spots.filter(spot=>!spot.parked).length;
  const names=kind==='thar'?['thar','scorpio'] as const:kind==='bmw'?['bmw','bmw-x5'] as const:
    kind==='volkswagen'?['vw-golf','vw-beetle'] as const:[kind];
  await Promise.all(names.map(async variant=>{
    const name=`showroom-${variant}` as const;
    const asset=await loadPaintedAsset(name).catch(()=>undefined);
    if(!asset)return;
    if(signal.aborted){disposePaintedAsset(asset);return;}
    const assigned=names.length>1?spots.filter((_,i)=>names[i%names.length]===variant):spots;
    const paint=variant===kind?bodyPaint[kind]:undefined;
    const batches=paint?[
      {geometry:asset.geometry,spots:assigned.filter((_,i)=>i%2===0)},
      {geometry:alternatePaint(asset.geometry,paint),spots:assigned.filter((_,i)=>i%2===1)},
    ]:[{geometry:asset.geometry,spots:assigned}];
    const box=asset.geometry.boundingBox!;
    const length=(box.max.x-box.min.x)*.1,wide=(box.max.z-box.min.z)*.1;
    applySiteCoverage(asset.material,coverage,true);
    const pose=new T.Object3D();
    for(const [batch,{geometry,spots}] of batches.entries()){
      const mesh=new T.InstancedMesh(geometry,asset.material,spots.length);
      for(const [i,{u,ahead,angle,parked}] of spots.entries()){
        const [x,z]=q.at(u,ahead);
        const depthExtent=Math.abs(Math.sin(angle))*length+Math.abs(Math.cos(angle))*wide;
        const scale=parked?.1:Math.min(1,(survey.depth-.12)/depthExtent,(width/indoorCount-.05)/length)*.1;
        const ground=parked?art.floor(x,z)+(kind==='bmw'?.092:.111):y+.011;
        pose.scale.setScalar(scale);
        pose.position.set(x-model.position.x,ground-box.min.y*scale,z-model.position.z);
        pose.rotation.y=-q.turn+angle+(variant==='scorpio'?Math.PI:0);
        pose.updateMatrix();
        mesh.setMatrixAt(i,pose.matrix);
      }
      mesh.instanceMatrix.needsUpdate=true;
      mesh.computeBoundingSphere();
      mesh.name=batch===0?name:name+'-paint';
      group.add(mesh);
    }
  }));
  return group;
}
