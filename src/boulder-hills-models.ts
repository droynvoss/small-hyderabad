import { parkedCar } from './saidabad-art';
import precinctData from './boulder-precincts.json';
import { buildFrontage } from './landmark-boundaries';
import { doorOn, yard } from './heritage-district-kit';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { drawIsbAcademic } from './isb-academic-art';
import { exterior, frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { LakesideAndCityKey } from './lakeside-and-city-sites';
import survey from './lakeside-and-city-survey.json';

const sandstone='#c7b99f', limestone='#ded4bd', wood='#805c47';
const tiles=['#ab755e','#a16954','#ad7d66','#a46f58','#b17a60'];

type Building = {id:string;p:Ring;holes?:Ring[]};
type BuildingKey = Exclude<LakesideAndCityKey,'golf'|'retreat'|'badminton'>;
export const lakesideSurvey=survey as unknown as Record<BuildingKey,Building[]> & {golf:{areas:{p:Ring;k:string}[]}};

function shell(art:SiteArt,record:Building,height:number,paint:string,roof:string) {
  const outline=exterior(record.p),f=frame(outline);
  const level=art.floor(...middle(outline)),base=Math.min(level,...outline.map(p=>art.floor(...p)))-.065;
  const top=level+height;
  art.prism(outline,base,top-base,paint,roof,record.holes);
  return {outline,f,level,top,faces:walls(art,outline)};
}

function hippedRoof(art:SiteArt,outline:Ring,y:number,rise:number,tint:number) {
  const f=frame(outline), center=middle(outline);
  const cos=Math.cos(f.angle),sin=Math.sin(f.angle);
  const hips:Ring=outline.map(([x,z])=>{
    const dx=x-center[0],dz=z-center[1];
    const u=(dx*cos-dz*sin)*.42,v=(dx*sin+dz*cos)*.23;
    return [center[0]+u*cos+v*sin,center[1]-u*sin+v*cos];
  });
  art.prism(hips,y+rise-.028,.028,tiles[tint%tiles.length]);
  for(let i=0;i<outline.length;i++){
    const j=(i+1)%outline.length;
    const a:Point3=[outline[i][0],y,outline[i][1]],b:Point3=[outline[j][0],y,outline[j][1]];
    const c:Point3=[hips[j][0],y+rise,hips[j][1]],d:Point3=[hips[i][0],y+rise,hips[i][1]];
    art.surface([a,b,c,d],tiles[(tint+i%3)%tiles.length]);
    const length=Math.hypot(b[0]-a[0],b[2]-a[2]);
    for(let line=1;line<4&&length>f.d*.45;line++){
      const t=line*.21;
      const row=(low:Point3,high:Point3):Point3=>[
        low[0]+(high[0]-low[0])*t,low[1]+rise*t+.003,low[2]+(high[2]-low[2])*t,
      ];
      art.beam(row(a,d),row(b,c),.011,'#8b5c49');
    }
  }
  roofEdge(art,outline,y,'#805843',.029);
}

function lettered(face:Wall,label:string,height:number,paint:string) {
  word(face,label,.5,height,Math.min(.080,face.length*.65/(label.length*4)),paint,false,.048);
}

export function* boulderClub(art:SiteArt) {
  for(const [index,record] of lakesideSurvey.boulderClub.entries()){
    const big=index<2;
    const {outline,f,level,top,faces}=shell(art,record,[.57,.59,.29,.24,.30][index],'#a39481','#8f7764');
    hippedRoof(art,outline,top,big?.19:.09,index);
    for(const face of faces){
      if(face.length<.30)continue;
      // Quiet sandstone courses and recessed timber glazing under the red-tile eaves.
      for(let layer=0;layer<(big?3:2);layer++){
        const h=level+.074+layer*.10;
        face.panel(.02,.98,h,h+.010,'#baad94','solid',.014);
      }
      if(!big||face.length<.65)continue;
      const count=Math.max(2,Math.round(face.length/.38));
      for(let bay=0;bay<count;bay++){
        const t=(bay+.5)/count,half=.112/face.length;
        face.panel(t-half,t+half,level+.14,top-.09,'#566d69','glass',.034);
        face.panel(t-.013/face.length,t+.013/face.length,level+.14,top-.075,wood,'solid',.048);
        if(bay%3!==1)face.panel(t-half*.82,t+half*.82,level+.18,top-.125,'#d1a069','lamp',.044);
      }
    }
    if(big){
      const entrance=edgeFacing(faces,.46,.89);
      const [x,,z]=entrance.point(.5,level,.32);
      const a=Math.atan2(entrance.nx,entrance.nz),length=Math.min(1.12,entrance.length*.82);
      art.box(x,z,length,.46,.063,top-.078,'#986b55',a);
      for(const t of [.50-length*.42/entrance.length,.50+length*.42/entrance.length]){
        const [u,,v]=entrance.point(t,level,.48);
        art.box(u,v,.083,.082,top-level-.06,level,sandstone,a);
        art.uplight(u,v,1.9,3);
      }
      if(index===1)lettered(entrance,'BOULDER HILLS',top-.073,'#f0dfb6');
      art.box(...f.at(.12,-.1),.19,.19,.14,top+.038,'#958773',f.angle);
    }
    yield;
  }

  yield* clubhouseParking(art);
  const pool:[number,number]=[-1179.2,-293.98];
  const turn=.30;
  const local=(x:number,z:number):[number,number]=>[
    pool[0]+x*Math.cos(turn)+z*Math.sin(turn),pool[1]-x*Math.sin(turn)+z*Math.cos(turn),
  ];
  const y=art.floor(...pool);
  art.box(...pool,3.8,2.38,.085,y,'#bdbb9a',turn);
  art.box(...pool,2.79,1.24,.035,y+.081,'#d7ddd0',turn);
  art.box(...pool,2.66,1.105,.018,y+.102,'#589fa5',turn,'glass');
  art.box(...local(1.19,0),.22,1.05,.011,y+.125,'#80b5b4',turn);
  art.box(...local(-1.19,0),.082,1.06,.010,y+.124,'#75afb4',turn);
  for(let i=0;i<6;i++){
    const x=-1.41+i*.52;
    art.box(...local(x,.91),.24,.40,.043,y+.086,'#b78961',turn);
    art.box(...local(x,.92),.216,.31,.030,y+.127,'#e5d8ac',turn);
    if(i%2===0){
      const [u,v]=local(x,1.13);
      art.cylinder(u,v,.017,.38,y+.09,'#ac9679',7);
      art.cylinder(u,v,.228,.113,y+.424,'#e2d4ad',8,.035);
    }
  }
  for(const x of [-1.76,1.75]){
    const [a,b]=local(x,-.76);
    art.tree(a,b,.79,'#779963',true);
    art.uplight(a,b,2.4,4);
    const [u,v]=local(x*.60,-.515);
    art.glow(u,v,y+.15,1.69,5);
  }
}

export function* boulderVillas(art:SiteArt) {
  const heights=[.61,.58,.63,.60,.54,.49,.46,.49,.75,.59];
  for(const [index,record] of lakesideSurvey.boulderVillas.entries()){
    const colors=['#dfd0ac','#e0d5bb','#d2bc9c','#d8c7a7'];
    const paint=colors[index%colors.length];
    const {outline,level,top,faces}=shell(art,record,heights[index],paint,'#ad7a62');
    hippedRoof(art,outline,top,index===8?.18:.133,index);
    for(const face of faces){
      if(face.length<.48)continue;
      face.ledge(.02,.98,top-.268,top-.241,.025,'#c6ae8e');
      const bays=Math.max(1,Math.round(face.length/.45));
      for(let i=0;i<bays;i++){
        const t=(i+.5)/bays;
        for(const h of [level+.094,top-.215]){
          const windowWidth=Math.min(.158,face.length/bays*.55);
          const half=windowWidth/(2*face.length);
          face.panel(t-half,t+half,h,h+.138,'#6e7770','glass',.031);
          face.ledge(t-half*1.14,t+half*1.14,h-.027,h,.056,limestone);
          if((index+i)%3===0)face.panel(t-half*.78,t+half*.78,h+.017,h+.110,'#dcb680','lamp',.039);
        }
      }
    }
    const front=edgeFacing(faces,index%3===0?.94:.36,index%3===0?-.33:.94);
    if(front.length>.48){
      const width=Math.min(.33,front.length*.52);
      doorOn(art,front,.52,level,.19,.235,'#efdebc','#7d5b40','round',true);
      const [a,,b]=front.point(.52,level,.13);
      const turn=Math.atan2(front.nx,front.nz);
      art.box(a,b,width,.21,.038,level+.015,'#b8aa8d',turn);
      if(index%2===0){
        const t=width*.51/front.length;
        front.ledge(.52-t,.52+t,top-.29,top-.255,.14,'#c5a786');
        front.ledge(.52-t,.52+t,top-.175,top-.159,.135,'#665d50');
        for(const side of [-1,1])front.ledge(.52+side*t-.011,.52+side*t+.011,top-.264,top-.163,.132,'#665d50');
      }
      if(index%2===0)art.uplight(a,b,1.26,1.8);
    }
    yield;
  }
}

export function* golfEdge(art:SiteArt) {
  for(const [index,record] of lakesideSurvey.golfEdge.entries()){
    const tower=index<2, floors=tower?30:14;
    const {outline,f,level,top,faces}=shell(art,record,tower?10:5.56,tower?'#d5d3c6':'#aead9f','#aaa8a0');
    const storey=(top-level-.26)/floors;
    for(const [side,face] of faces.entries()){
      if(face.length<.38)continue;
      const windows=Math.max(2,Math.min(18,Math.round(face.length/.49)));
      for(let levelIndex=0;levelIndex<floors;levelIndex++){
        const y=level+.11+levelIndex*storey, lounge=tower&&(levelIndex===23||levelIndex===24);
        if(lounge){
          face.panel(.012,.988,y+.035,y+storey-.034,'#577877','glass',.031);
          face.panel(.08,.91,y+.10,y+storey-.063,'#cbab70','lamp',.042);
        }else{
          for(let bay=0;bay<windows;bay++){
            const left=(bay+.091)/windows,right=(bay+.91)/windows;
            face.panel(left,right,y+.055,y+storey-.034,bay%3===0?'#607d83':'#728a8d','glass',.034);
            if((index*13+side*3+levelIndex*5+bay*7)%19<2)
              face.panel(left+.005,right-.005,y+.075,y+storey-.060,'#d9b37b','lamp',.041);
            if(tower&&face.length>1.5&&bay%3!==2)
              face.panel(left+.005,right-.005,y+.044,y+.109,'#8fabad','glass',.139);
          }
        }
        face.ledge(0,1,y+.009,y+.048,tower?.145:.046,tower?'#dad5c7':'#bfc4bf');
      }
      if(tower)for(let bay=0;bay<=windows;bay++){
        const t=bay/windows;
        face.panel(Math.max(0,t-.018/face.length),Math.min(1,t+.018/face.length),level+.11,top-.10,'#d7d4ca','solid',.144);
      }
    }
    roofEdge(art,outline,top,'#b7b6ad',.090);
    if(tower){
      const face=edgeFacing(faces,.08,.99);
      lettered(face,'GOLF EDGE',top-.17,'#678a4c');
      const rx=Math.max(.47,f.w*.23),rz=Math.max(.39,f.d*.44);
      art.box(...f.at(.32,0),rx,rz,.41,top,'#b6b2a5',f.angle);
      equipment(art,f,-.34,.03,rx*.64,rz*.75,top,.19);
      const entry=edgeFacing(faces,.85,.45);
      const [u,,v]=entry.point(.59,level,.43);
      art.uplight(u,v,3.8,6);
    }
    yield;
  }
}

export function isbAcademic(art:SiteArt) {
  return drawIsbAcademic(art,lakesideSurvey.isbAcademic);
}

export function* infosysGachibowli(art:SiteArt) {
  yield* precinct(art,'infosysGachibowli');
  infosysHall(art);
  const heights=[2.72,2.56,1.61,2.35];
  for(const [index,record] of lakesideSurvey.infosysGachibowli.entries()){
    const {outline,f,level,top,faces}=shell(art,record,heights[index],'#bbb9ac','#a9a89b');
    const storey=(heights[index]-.20)/6;
    for(const [side,face] of faces.entries()){
      if(face.length<.40)continue;
      const bays=Math.max(2,Math.round(face.length/.51));
      for(let floor=0;floor<6;floor++){
        const y=level+.12+floor*storey;
        face.panel(.004,.996,y+.045,y+storey*.78,side%2===0?'#6d8d90':'#789899','glass',.022);
        for(let bay=0;bay<bays;bay++){
          const u=(bay+.055)/bays;
          face.panel(u,u+.042/face.length,y+.021,y+storey*.89,'#a9ae9e','metal',.033);
          if((index*7+side*11+bay+floor*5)%17===0)
            face.panel(u+.047/face.length,(bay+.88)/bays,y+.11,y+storey*.70,'#d7b17a','lamp',.035);
        }
        face.ledge(.009,.991,y+storey*.88,y+storey,side%4===0?.114:.058,'#b6b8ac');
      }
      yield;
    }
    roofEdge(art,outline,top,'#b6b4a6',.080);
    const entry=edgeFacing(faces,.60,.80);
    const [x,,z]=entry.point(.54,level,.28);
    const angle=Math.atan2(entry.nx,entry.nz);
    art.box(x,z,Math.min(entry.length*.79,1.31),.48,.065,level+.39,'#a5aaa0',angle);
    art.uplight(x,z,2.8,5);
    if(index===2){
      const x=-1224.42,z=-339.65;
      art.cylinder(x,z,2.86,.53,top+.005,'#c9b88d',32,1.04);
      art.cylinder(x,z,1.03,.18,top+.535,'#e0cfaa',24,.49);
      for(let j=0;j<20;j++){
        const u=Math.cos(j*Math.PI/10),v=Math.sin(j*Math.PI/10);
        art.beam([x+2.87*u,top+.02,z+2.87*v],[x+u,top+.55,z+v],.039,'#eeeadc');
      }
    }else equipment(art,f,-.81,.07,.80,.50,top,.16);
    if(index===0)lettered(entry,'INFOSYS',top-.11,'#e0ddd0');
  }
}

type Precinct='golf'|'infosysGachibowli'|'badminton'|'retreat';
type Extension=[Ring,Ring[],number,string,[number,number,number]];
type Grounds={entry:Ring;parking?:Ring;blocks:Extension[];walls:Ring[];walks:Ring[];beds:[Ring,Ring[]][];trees:Ring;lights:Ring};
const parcels=precinctData as unknown as Record<Precinct,Grounds>;

function* precinctBuilding(art:SiteArt,[outline,holes,levels,kind,[x,z,r]]:Extension,index:number){
  const villa=kind==='villa',garage=kind==='parking',office=levels>=5;
  const pitch=garage?.309:villa?.312:.379;
  const samples=outline.map(([u,v])=>art.floor(u,v));
  const base=Math.max(...samples)+.042,low=Math.min(...samples)-.04,roof=base+pitch*levels;
  art.prism(outline,low,base-low,'#857b69','#a69981',holes);
  art.prism(outline,base,pitch*levels,villa?'#d8b893':office?'#a2b0b6':'#ddd3bd',
    villa?'#af7656':kind==='crescent'?'#ece5d3':'#b9b7a8',holes,'architectural');
  if(villa&&outline.length<=7)hippedRoof(art,outline,roof,.142,index);
  else roofEdge(art,outline,roof+.022,villa?'#965c45':'#dfddd4',.045);
  const faces=walls(art,outline);
  const entry=edgeFacing(faces,kind==='hall'?-.91:.65,.7);
  for(const [j,side]of [...faces,...holes.flatMap(p=>walls(art,p,true))].entries()){
    if(side.length<.157)continue;
    const count=Math.max(1,Math.round(side.length/(office?.6:.46)));
    for(let i=0;i<levels;i++){
      const y=base+i*pitch;
      if(office||kind==='drum'){
        side.panel(0,1,y+.044,y+pitch-.032,garage?'#424b4e':i%2?'#507985':'#456774','glass');
        side.ledge(0,1,y,y+.045,.059,garage?'#cac1aa':'#e6e6db');
      }
      for(let n=0;n<count;n++){
        const a=(n+.12)/count,b=(n+.88)/count,lit=(j+i*7+n*3+index)%5===2;
        if(office){
          side.panel(n/count,(n+.081)/count,y+.042,y+pitch,'#c4c5bd','metal',.038);
          if(lit)side.panel(a,b,y+.088,y+pitch*.84,'#e0b573','window-light',.023);
        }else{
          side.panel(a,b,y+.089,y+pitch*.84,lit?'#d8b181':'#597078',lit?'window-light':'glass',.023);
          if(side.length>.53)side.ledge(a,b,y+.069,y+.093,.04,villa?'#9f684e':'#beb8a3');
        }
      }
    }
    if(j%10===9)yield;
  }
  if(entry.length>.65){
    const half=Math.min(.37,.46/entry.length);
    entry.ledge(.5-half,.5+half,base+.268,base+.304,.111,villa?'#995c48':'#ece1cd');
    entry.panel(.5-half*.6,.5+half*.6,base+.018,base+.266,'#304c55','glass',.051);
    entry.panel(.5-half,.5+half,base+.264,base+.277,'#ffe5ac','lamp',.115);
    if(kind==='hall'||kind==='retreat')lettered(entry,kind==='hall'?'GOPICHAND':'SHANTI SAROVAR',roof-.074,'#f9dfad');
  }
  const q=yard(art,x,z,-frame(outline).angle);
  if(kind==='drum'){
    art.cylinder(x,z,r*.89,.074,roof+.008,'#8aa2a5',32,r*.68);
    art.cylinder(x,z,r*.34,.131,roof+.082,'#c6bbaa',24,r*.26);
    art.cylinder(x,z,r*.24,.061,roof+.213,'#68898c',24,r*.18);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      art.beam([x+r*.31*Math.cos(a),roof+.104,z+r*.31*Math.sin(a)],
        [x+r*.86*Math.cos(a),roof+.05,z+r*.86*Math.sin(a)],.042,limestone);
    }
  }else if(kind==='solar'||garage){
    for(let i=-4;i<=4;i++){
      q.box(0,i*r*.15,r*1.25,r*.131,.055,roof+.034,'#374f60','roof-glazing');
      for(let j=-2;j<=2;j++)q.box(j*r*.235,i*r*.15,.012,r*.135,.009,roof+.09,'#95a6ab');
    }
  }else if(!villa&&r>.42){
    const w=Math.min(1.77,r*1.14);
    q.box(0,0,w,w*.58,.142,roof+.012,'#848c8d');
    q.box(0,0,w+.032,w*.62,.022,roof+.154,limestone);
    for(const side of [-1,1])art.cylinder(...q.at(w*.24*side,0),w*.136,.051,roof+.176,'#59696c',10);
  }
  yield;
}

// The two central halls have distinct roofs, a ribbed circular lantern and a curved triangular shell.
function infosysHall(art:SiteArt){
  const shell:Ring=[[-1216.9,-337],[-1216,-336.64],[-1214.8,-335.5],[-1213.73,-334.12],
    [-1213.45,-333.35],[-1215.15,-332.8],[-1217.52,-332.49],[-1218.89,-332.93],
    [-1218.76,-334.45],[-1218,-336.09]];
  const center=middle(shell);
  const floor=shell.map(p=>art.floor(...p)),base=Math.min(...floor)-.06,top=Math.max(...floor)+.92;
  art.prism(shell,base,top-base,'#587684','#d5d0bd');
  for(const side of walls(art,shell)){
    const n=Math.ceil(side.length/.32);
    for(let j=0;j<n;j++)side.panel(j/n,(j+.075)/n,base,top,limestone,'metal',.024);
    side.ledge(0,1,top-.09,top,.064,'#e6dfcc');
    side.panel(0,1,top-.134,top-.098,'#f5d294','window-light',.026);
  }
  const vertex=(i:number,t:number):Point3=>{
    const [x,z]=shell[i%shell.length];
    return [x+(center[0]-x)*t,top+1.03*t*(2-t),z+(center[1]-z)*t];
  };
  for(let i=0;i<shell.length;i++){
    for(let n=0;n<5;n++){
      const a=n/5,b=(n+1)/5;
      const panel=[vertex(i,a),vertex(i+1,a),vertex(i+1,b)];
      if(n<4)panel.push(vertex(i,b));
      art.surface(panel,i%2?'#ede7d6':'#f4eee1');
      art.beam(vertex(i,a),vertex(i,b),.027,'#d0ccb9');
    }
  }
}

function* clubhouseParking(art:SiteArt){
  const angle=Math.atan2(3.94,6.22);
  const paint=['#dadbd6','#52616a','#8e524a','#e9e8df','#7e939a','#475669'];
  for(const [i,[x,z]] of (parcels.golf.parking??[]).entries()){
    const q=yard(art,x,z,angle);
    art.grade(q.rectangle(0,0,.5,.28),.056,'#989383');
    art.path([q.at(-.24,.125),q.at(.24,.125)],.011,.068,'#dedbc9');
    if(i%12===4)art.tree(x,z,.83,'#57814c',false,'canopy');
    else if((i*7)%13<6)parkedCar(art,x,z,angle+(i%3?0:Math.PI),paint[i%paint.length]);
    if(i%10===0)yield;
  }
}

function infosysGrounds(art:SiteArt){
  const ring=oval(-1205.18,-325.23,5.12,4.92,48);
  art.grade(ring,.093,'#809957');
  art.path([...ring,ring[0]],.033,.113,'#f0e7d6');
  const q=yard(art,-1205.18,-325.23,.5);
  art.grade(q.rectangle(0,0,2.25,.39),.109,'#bead85');
  for(const end of [-1,1]){
    art.path([q.at(end*.89,-.27),q.at(end*.89,.27)],.027,.123,limestone);
    for(const dz of [-.023,0,.023])art.cylinder(...q.at(end*1.01,dz),.007,.081,q.grade(end*1.01,dz)+.122,'#ddc694',6);
  }
  const tennis=yard(art,-1219.7,-344.33,.483);
  art.grade(tennis.rectangle(0,0,3.46,3.34),.082,'#73987c');
  for(const v of [-.78,.78]){
    const line=tennis.rectangle(0,v,2.45,1.06);
    art.grade(tennis.rectangle(0,v,2.78,1.32),.092,'#517e93');
    art.path([...line,line[0]],.018,.109,limestone);
    for(const u of [-.62,.62])art.path([tennis.at(u,v-.52),tennis.at(u,v+.52)],.017,.109,limestone);
    art.beam(tennis.point(0,v-.56,tennis.grade(0,v-.56)+.2),tennis.point(0,v+.56,tennis.grade(0,v+.56)+.2),.025,limestone);
  }
  const pool=yard(art,-1227.2,-334.05,.53);
  art.grade(pool.rectangle(0,0,3.04,1.46),.095,'#ded8c3');
  art.grade(pool.rectangle(0,0,2.78,1.19),.11,'#4595ad');
  for(const v of [-.33,0,.33])art.path([pool.at(-1.37,v),pool.at(1.37,v)],.016,.127,'#c0e2e8');
}

export function* precinct(art:SiteArt,key:Precinct){
  const plan=parcels[key];
  const [[x,z],[u,v]]=plan.entry;
  const entrance=yard(art,x,z,Math.atan2(v-z,u-x)-Math.PI/2);
  const setback=key==='infosysGachibowli'?.83:.55;
  art.path(plan.entry,.75,.083,'#c2b397');
  for(const s of [-setback,setback]){
    const y=entrance.grade(s,0);
    entrance.box(s,0,.127,.142,.39,y,sandstone);
    entrance.box(s,0,.16,.16,.045,y+.39,'#ffe6ae','lamp');
    art.glow(...entrance.at(s,0),y+.42,1.3,3.4);
  }
  yield* buildFrontage(art,plan.walls,{base:key==='golf'?.147:.188,rail:.109,
    cap:limestone,masonry:'#ab9a82',iron:'#405e57',pitch:key==='golf'?2.22:1.45,picketSpacing:key==='golf'?.241:.166});
  for(const [ring,holes]of plan.beds)art.grade(ring,.041,key==='retreat'?'#8ea665':'#849c61',holes);
  for(const path of plan.walks)art.path(path,.293,.076,'#cdbda5');
  for(const [i,b]of plan.blocks.entries())yield* precinctBuilding(art,b,i);
  for(const [i,[a,b]]of plan.trees.entries()){
    art.tree(a,b,.752+(i%8)*.077,['#487553','#3e6c49','#5e894b','#6c894f'][i%4],i%19===0,'canopy');
    if(i%18===0)yield;
  }
  for(const [i,[a,b]]of plan.lights.entries()){
    poleLight(art,a,b,.54);
    if(i%3===1)art.glow(a,b,art.floor(a,b)+.55,1.45,2.8);
  }
  if(key==='infosysGachibowli')infosysGrounds(art);
}
