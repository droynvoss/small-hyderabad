import { churroltoFascia } from './churrolto-frontage';
import { premiaGrounds } from './mall-grounds';
import type { MapPoint } from './transit-data';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing, facadeMark, equipment, roofEdge, walls, word, type Wall } from './hitec-facade';
import { gable, yard, type Yard } from './heritage-district-kit';
import { addMetroFrontage } from './metro-streetscape';
import data from './venue-survey.json';

type DiningKey=Exclude<keyof typeof data,'hitex'|'vanGogh'>;
type Part={p:Ring;h:number};
const survey=data as unknown as Record<DiningKey,{parts:Part[]}>;
const cream='#e4d7be',glass='#678488',warm='#c9ab7e',leaf='#6d8457';

function sign(face:Wall,label:string,y:number,start:number,end:number,tone:string,text:string,depth=.061) {
  const center=(start+end)/2;
  if(label==='THE COFFEE CUP'){
    // The tall ascenders and long double-f tails extend past the transom.
    face.ledge(start,end,y-.09,y+.09,depth,tone);
    facadeMark(face,label,center,y+.038,(end-start)*face.length*.92,.32,depth+.035,text);
    return;
  }
  face.ledge(start,end,y-.088,y+.093,depth,tone);
  if(label==='KARACHI BAKERY'){
    const width=(end-start)*face.length;
    facadeMark(face,'KB',center-face.textDirection*.39*(end-start),y,width*.19,.15,depth+.007,'#ed668f',true,'KARACHI EMBLEM');
    facadeMark(face,label,center+face.textDirection*.102*(end-start),y,width*.735,.086,depth+.007,text);
    return;
  }
  word(face,label,center,y,Math.min(.032,(end-start)*face.length*.82/(label.length*4-1)),
    text,false,depth+.005);
}
function window(face:Wall,a:number,b:number,low:number,high:number,frameColor:string,lit=false) {
  face.panel(a,b,low,high,lit?warm:glass,lit?'lamp':'glass',.045);
  face.ledge(a,b,low-.019,low+.015,.065,frameColor);
  face.ledge(a,b,high-.015,high+.015,.065,frameColor);
  const d=.025/face.length;
  for(const t of [a,b,(a+b)/2])face.panel(t-d,t+d,low,high,frameColor,'solid',.069);
}
function canopy(art:SiteArt,q:Yard,width:number,depth:number,y:number,color:string,rise=.09) {
  art.surface([q.point(-width/2,0,y+rise),q.point(width/2,0,y+rise),
    q.point(width/2,depth,y),q.point(-width/2,depth,y)],color,'metal');
  q.box(0,depth,width+.025,.048,.047,y-.037,color);
  for(const u of [-.46,-.15,.16,.46]){
    const a=u*width,base=q.grade(a,depth);
    q.box(a,depth,.037,.041,y-.03-base,base,color);
    art.beam(q.point(a,0,y+rise),q.point(a,depth,y),.036,'#666e66');
  }
}
function porchRails(art:SiteArt,q:Yard,width:number,v:number,y:number,color:string,lattice=false) {
  const n=Math.max(2,Math.round(width/.19));
  for(let i=0;i<n;i++){
    const u=(i/n-.5)*width,b=((i+1)/n-.5)*width;
    if(lattice){
      art.beam(q.point(u,v,y+.04),q.point(b,v,y+.23),.013,color);
      art.beam(q.point(u,v,y+.23),q.point(b,v,y+.04),.013,color);
    }else q.box(u,v,.022,.031,.20,y+.024,color);
  }
  q.box(0,v,width+.026,.041,.041,y+.221,color);
  q.box(0,v,width+.027,.037,.023,y+.032,color);
}
function plants(art:SiteArt,q:Yard,x:number,z:number,scale=.18) {
  const y=q.grade(x,z),p=q.at(x,z);
  q.box(x,z,scale,scale*.77,scale*.37,y,'#ad9678');
  q.box(x,z,scale+.016,scale*.82,.023,y+scale*.35,'#c4ab8b');
  art.rock(...p,scale*.51,scale*.78,y+scale*.42,leaf,x+.8);
  art.rock(...q.at(x+.044,z-.023),scale*.34,scale*.55,y+scale*.66,'#829261',x-1.2);
}
function caféTable(art:SiteArt,q:Yard,u:number,v:number,y:number,round=true) {
  const p=q.at(u,v);
  art.cylinder(...p,.021,.074,y,'#635951',8);
  if(round)art.cylinder(...p,.092,.018,y+.074,'#a07a5a',10);
  else q.box(u,v,.146,.137,.022,y+.073,'#a98563');
  for(const s of [-1,1]){
    q.box(u+.139*s,v,.068,.072,.035,y,'#846a54');
    q.box(u+.164*s,v,.016,.071,.072,y+.027,'#897057');
  }
}
function frontYard(art:SiteArt,face:Wall,t=.5,offset=0) {
  const [x,,z]=face.point(t,0,offset);
  return yard(art,x,z,Math.atan2(-face.nx,face.nz));
}
function shell(art:SiteArt,part:Part,paint:string,trim:string,levels:number,direction:MapPoint) {
  const f=frame(part.p),y=art.floor(f.x,f.z);
  const faces=walls(art,part.p),front=edgeFacing(faces,...direction);
  art.prism(part.p,y-.18,part.h+.18,paint,trim);
  roofEdge(art,part.p,y+part.h+.026,trim,.074);
  const level=part.h/levels;
  for(const [i,face] of faces.entries()){
    const bays=Math.round(face.length/.38);
    for(let l=0;l<levels;l++){
      const low=y+l*level;
      face.ledge(0,1,low+level*.84,low+level*.91,.053,trim);
      for(let j=0;j<bays;j++){
        window(face,(j+.14)/bays,(j+.89)/bays,low+level*.17,low+level*.78,trim,
          (i+j+l*3)%7===1);
      }
    }
  }
  if(f.w>1.5&&f.d>.74)equipment(art,f,0,0,Math.min(f.w*.27,.72),Math.min(f.d*.39,.46),y+part.h,.095);
  return {f,y,front,level};
}

function* sistersAtHitex(art:SiteArt) {
  const [host,side]=survey.sisterHitex.parts;
  const {y,front}=shell(art,host,'#afbab5','#c6c8bd',3,[.75,.67]);
  art.prism(side.p,y-.14,.64,'#728686','#7d9b92');
  const q=yard(art,-946.51,-705.96,-.64);
  const width=2.14,porch=q.grade(0,.29)+.105;
  q.box(0,.29,width,.62,.115,porch-.105,'#8a8b78');
  for(let i=0;i<11;i++){
    const z=.041+i*.052;
    q.box(0,z,width-.013,.034,.017,porch,i%3===0?'#8f937c':'#9b9c84');
  }
  canopy(art,q,width+.14,.62,porch+.505,'#406780',.118);
  for(const s of [-1,1]){
    const railing=yard(art,...q.at(s*.628,.61),q.turn);
    porchRails(art,railing,.83,0,porch,'#4b85a1',true);
  }
  for(let i=0;i<13;i++){
    const u=-1.02+i*.169;
    q.box(u,.595,.103,.021,.088,porch+.411,['#aa604e','#cfb15f','#7089a3','#728d66','#b8a99b'][i%5]);
    if(i%2===0)plants(art,q,u,.68,.132);
  }
  for(const u of [-.78,-.26,.42,.86]){
    caféTable(art,q,u,.27,porch+.025,false);
    const [x,z]=q.at(u,.56);
    art.box(x,z,.051,.034,.053,porch+.473,'#e3bf7d',q.angle,'lamp');
    art.glow(x,z,porch+.39,1.12,2.8);
  }
  const m=q.grade(0,.79);
  for(let i=0;i<3;i++)q.box(0,.83-i*.074,.45,.084,Math.max(.024,(porch-m)*(i+1)/3),m,'#a7a08a');
  yield;

  q.box(0,.604,1.18,.072,.21,porch+.47,'#335875');
  const fascia=walls(art,q.rectangle(0,.604,1.18,.072))[2];
  const mark=(x:number,y:number)=>q.point(x,.646,porch+y);
  art.surface([mark(-.58,.636),mark(-.36,.82),mark(-.24,.753),mark(.065,.94),
    mark(.24,.782),mark(.32,.821),mark(.59,.639)],'#47749a');
  for(const [a,b,c,h] of [[-.36,-.24,-.11,.742],[-.10,.065,.24,.790],[.24,.32,.44,.739]]){
    art.surface([mark(a,h-.025),mark(b,h+.086),mark(c,h-.025),mark(b+.014,h+.026)],'#e5d5b7');
  }
  word(fascia,'SEVEN SISTERS',.5,porch+.564,.019,'#eadab8',false,.019,'lamp');
  sign(front,'7 SISTERS',y+.32,.15,.81,'#496785',cream);
  const [x,z]=q.at(1.14,.62);
  art.glow(x,z,porch+.54,1.84,3.2);
}

type OtherSisters='sisterRoad4'|'sisterJubilee'|'sisterKompally';
const sisterStyle:Record<OtherSisters,{
  paint:string;trim:string;floors:number;facing:MapPoint;board:string;at:number;deck:boolean;
}>={
  sisterRoad4:{paint:'#c6bbad',trim:'#b7c3be',floors:5,facing:[-.22,-1],board:'#406784',at:1.79,deck:false},
  sisterJubilee:{paint:'#a89a89',trim:'#a6aca1',floors:5,facing:[.72,-.69],board:'#596e68',at:1.41,deck:true},
  sisterKompally:{paint:'#a49d90',trim:'#c6b9a5',floors:4,facing:[1,.1],board:'#425b68',at:1.19,deck:false},
};

function* otherSisters(art:SiteArt,key:OtherSisters) {
  const {parts}=survey[key],e=sisterStyle[key];
  const result=shell(art,parts[0],e.paint,e.trim,e.floors,e.facing);
  const {front,y}=result;
  for(const part of parts.slice(1))shell(art,part,e.paint,e.trim,e.floors,e.facing);
  const q=frontYard(art,front,.53,.062);
  const low=y+e.at-.263,wide=front.length*.76;
  for(let i=0,n=Math.max(2,Math.round(wide/.22));i<n;i++){
    const a=.11+.76*i/n,b=.11+.76*(i+.92)/n;
    window(front,a,b,low,low+.19,e.trim,i%2===0);
  }
  sign(front,'7 SISTERS',y+e.at,.09,.91,e.board,cream,key==='sisterRoad4'?.204:.087);
  const [x,z]=q.at(0,.17);
  art.glow(x,z,low+.13,2.4,4.4);
  if(e.deck){
    q.box(0,.175,wide+.06,.34,.071,low-.09,e.trim);
    porchRails(art,q,wide,.332,low-.028,e.board);
    for(const u of [-.27,.19,.35])caféTable(art,q,u*wide,.145,low-.015);
  }
  if(key==='sisterKompally'){
    sign(front,'FORTUNE TOWERS',y+1.40,.06,.94,'#62665e',cream);
    front.ledge(.14,.88,y+.27,y+.35,.118,'#a4715e');
  }else if(key==='sisterRoad4'){
    const deck=y+e.at-.36;
    front.ledge(.09,.91,y+e.at+.07,y+e.at+.113,.191,'#587b89');
    q.box(0,.12,wide+.07,.235,.049,deck-.045,'#babeaf');
    for(const u of [-.39,0,.39]){
      const a=u*wide;
      q.box(a,.221,.024,.022,.294,deck,'#3f647d');
      q.box(a+.055,.135,.082,.080,.014,deck+.069,'#dfdccb');
      q.box(a+.056,.135,.020,.018,.07,deck,'#9c9b8f');
    }
    q.box(0,.221,wide,.022,.018,deck+.17,'#476c86');
    const [x,z]=q.at(0,.35),entry=q.grade(0,.35);
    art.grade(q.rectangle(0,.20,wide+.05,.42),.038,'#b3a88f');
    art.path([[x,z],[-254.52,-169.03],[-254.68,-170.08]],.25,.041,'#a8a79a');
    for(const u of [-wide*.41,wide*.41]){
      plants(art,q,u,.23,.12);
      q.box(u,.11,.045,.052,.28,entry,'#777d73');
    }
    art.lamp(x,z,entry+.38);
  }
  yield;
}

function* sistersAtBsSpaces(art:SiteArt) {
  const [host]=survey.sisterRoad12.parts,f=frame(host.p),y=art.floor(f.x,f.z);
  const top=y+host.h;
  const faces=walls(art,host.p),front=edgeFacing(faces,.10,-1),side=edgeFacing(faces,1,.10);
  const panel='#985d46',soffit='#b6ab95',trim='#526963';
  const base=Math.min(...host.p.map(p=>art.floor(...p)))-.10;
  art.prism(host.p,base,top-base,panel,'#bdc0b5');
  roofEdge(art,host.p,top+.024,soffit,.099);
  for(const face of faces){
    const primary=face===front||face===side;
    const count=Math.max(2,Math.ceil(face.length/(primary?.19:.27)));
    for(let row=0;row<5;row++){
      const floor=y+.05+row*.325;
      for(let i=0;i<count;i++){
        const a=(i+.045)/count,b=(i+.95)/count;
        if(primary&&row>1&&i===count-1&&face===front)continue;
        const tones=['#749693','#81aaa6','#628a89','#729f9b'];
        face.panel(a,b,floor+.028,floor+.307,tones[(i+row*3)%tones.length],'glass',.028);
        if((i+row*2)%4===1)face.panel(a+.014,b-.013,floor+.058,floor+.148,'#bbaa81','window-light',.035);
        face.panel(a-.005,a+.007,floor+.015,floor+.310,trim,'solid',.037);
      }
      face.ledge(.014,.985,floor-.004,floor+.028,primary&&row===2?.106:.044,primary&&row===2?soffit:trim);
    }
    if(primary){
      face.ledge(0,1,top-.033,top+.019,.152,soffit);
      for(let i=0;i<count;i++){
        const t=(i+.54)/count;
        face.ledge(t-.04/count,t+.04/count,top-.052,top-.035,.119,'#e4d1a5');
      }
    }
    yield;
  }
  sign(front,'7 SISTERS',top-.21,.29,.67,'#344660','#dbd4ac',.065);
  sign(front,'TONI & GUY',y+1.24,.31,.70,'#4c504a','#d7d0bb',.048);
  sign(front,'BANDHAN BANK',y+.59,.09,.62,'#475b78','#e3ddc5',.057);
  sign(front,'MISSPRINT',y+.30,.09,.56,'#364d70','#e2d9c5',.062);
  sign(front,'DAMAN',y+.30,.57,.93,'#b5b494','#3f634d',.062);
  sign(side,'BS SPACES',y+.51,.08,.44,'#aa906b','#ddcbaa',.055);
  const q=frontYard(art,front,.49,.025);
  const curb=q.grade(0,.34);
  const width=front.length;
  art.grade(q.rectangle(0,.23,width*.91,.43),.047,'#b9ae97');
  art.path([q.at(0,.37),[-325.23,-74.76],[-325.28,-75.49]],.68,.043,'#b4ac9b');
  for(const u of [-.31,-.087,.16,.39]){
    const start=q.at(u*width,.22),end=q.at(u*width,.423);
    art.path([start,end],.013,.061,'#d5ccae');
  }
  q.box(0,.068,width*.71,.129,.057,curb+.023,'#8a8576');
  q.box(0,.031,width*.68,.094,.101,curb+.024,'#b8b19d');
  for(const t of [.18,.48,.75]){
    const [x,,z]=front.point(t,y,.085);
    art.lamp(x,z,y+.211);
    art.uplight(x,z,1.24,3.1);
  }
  for(const u of [-.39,.43])plants(art,q,u*width,.15,.145);
  const [rx,rz]=f.at(-f.w*.11,0);
  art.box(rx,rz,f.w*.37,f.d*.55,.32,top,'#c4c3b7',f.angle);
  for(let i=0;i<5;i++){
    const [x,z]=f.at(-f.w*.25+i*f.w*.074,.08);
    art.box(x,z,f.w*.067,f.d*.37,.026,top+.339,'#486368',f.angle,'metal');
  }
}

function mallGlazing(art:SiteArt,part:Part,wallColor:string,trim:string,direction:MapPoint,levels:number) {
  const {y,front,f}=shell(art,part,wallColor,trim,levels,direction);
  for(const face of walls(art,part.p)){
    if(face.length<1.1)continue;
    const n=Math.max(3,Math.floor(face.length/.33)),step=part.h/levels;
    for(let i=0;i<n;i++)for(let level=1;level<levels;level++){
      const low=y+level*step+.055,b=(i+.94)/n,a=(i+.048)/n;
      face.panel(a,b,low,low+step-.136,level%3===0?'#58767f':'#7d9899','glass',.053);
      if(i%3===1)face.panel(a,b,low+.033,low+.136,'#a69f84','lamp',.061);
    }
  }
  return {y,front,f};
}

function* prismMall(art:SiteArt) {
  const part=survey.prismMall.parts[0],{y,front,f}=mallGlazing(art,part,'#9da5a0','#c5c1af',[1,0],5);
  const count=14;
  for(let i=0;i<count;i++){
    const a=(i+.02)/count,b=(i+.97)/count,m=(a+b)/2;
    art.surface([front.point(a,y+.48,.09),front.point(m,y+.48,.23),front.point(m,y+2.58,.23),
      front.point(a,y+2.58,.09)],i%2===0?'#829695':'#6e8b94','glass');
    art.surface([front.point(m,y+.48,.23),front.point(b,y+.48,.09),front.point(b,y+2.58,.09),
      front.point(m,y+2.58,.23)],i%2===0?'#a2aba1':'#6e8486','glass');
    if(i%3===0)yield;
  }
  sign(front,'PRISM MALL',y+2.37,.16,.86,'#5b6c73',cream,.26);
  front.ledge(.14,.87,y+.34,y+.43,.35,'#858f88');
  for(const t of [.27,.66]){
    const [x,,z]=front.point(t,0,.45);
    art.glow(x,z,y+.57,3.0,5.5);
  }
  equipment(art,f,-f.w*.26,-f.d*.13,1.11,.53,y+part.h,.126);
  equipment(art,f,f.w*.24,f.d*.15,1.15,.57,y+part.h,.142);
}

function* coffeeSainikpuri(art:SiteArt) {
  const part=survey.cupSainikpuri.parts[0];
  const axis=frame(part.p),y=art.floor(axis.x,axis.z),brick='#986852';
  const faces=walls(art,part.p);
  const entrance=edgeFacing(faces,1,.28);
  art.prism(part.p,y-.12,.52,'#d5ccb3','#b2a990');
  entrance.ledge(.05,.64,y+.018,y+.342,.032,'#9b755d');
  for(const [a,b] of [[.10,.26],[.286,.442],[.467,.62]])window(entrance,a,b,y+.056,y+.297,'#bda993',true);
  entrance.ledge(.108,.618,y+.286,y+.368,.087,'#503829');
  entrance.ledge(.662,.945,y+.034,y+.332,.075,'#c8b497');
  entrance.panel(.706,.908,y+.055,y+.300,'#4c5046','glass',.081);
  for(const t of [.13,.40,.62,.96])entrance.ledge(t-.023,t+.024,y+.024,y+.403,.106,brick);
  for(let j=0;j<9;j++){
    const h=y+.049+j*.036;
    for(const t of [.13,.40,.62,.96])entrance.panel(t-.02,t+.020,h,h+.005,'#bd8f72','solid',.109);
  }
  roofEdge(art,part.p,y+.403,'#b2a68f',.052);
  const q=yard(art,924.17,-869.24,1.445);
  const deck=y+.43,w=2.67;
  q.box(0,0,w,1.15,.098,deck-.075,'#a8a391');
  q.box(0,-.260,w-.07,.63,.397,deck,'#a8755b');
  const wall=walls(art,q.rectangle(0,-.260,w-.07,.63))[2];
  for(let i=0;i<8;i++){
    const a=(i+.10)/8,b=(i+.91)/8;
    window(wall,a,b,deck+.065,deck+.335,'#a0a89a',i%3===1);
  }
  // The tables and steps face the garden. Put the single script sign on
  // the street side, below the lip of the metal roof above the entrance.
  const fascia=edgeFacing(walls(art,q.rectangle(0,-.65,w+.13,.048)),1,.28);
  sign(fascia,'THE COFFEE CUP',deck+.249,.23,.77,'#40332e','#fffdfa',.025);
  wall.ledge(.417,.565,deck+.018,deck+.268,.068,'#e0d1b8');
  for(let i=0;i<3;i++)for(const t of [.437,.501])
    wall.panel(t,t+.047,deck+.123+i*.043,deck+.151+i*.043,'#678080','glass',.074);
  for(const t of [.097,.323,.586,.831])for(let row=0;row<7;row++){
    const h=deck+.039+row*.042;
    wall.panel(t-.016,t+.018,h,h+.006,'#c99c7b','solid',.083);
  }
  q.box(0,-.269,w+.13,.78,.053,deck+.399,'#657c71','metal');
  const shade=yard(art,...q.at(0,.05),q.turn);
  canopy(art,shade,w+.19,.53,deck+.361,'#788980',.08);
  for(let i=0;i<17;i++){
    const u=(i-8)*.153;
    art.beam(shade.point(u,.012,deck+.443),shade.point(u,.51,deck+.367),.008,'#65776d');
  }
  for(const u of [-1.032,-.62,.61,1.04]){
    const [x,z]=q.at(u,.48);
    q.box(u,.48,.013,.013,.076,deck+.251,'#685a4c');
    art.cylinder(x,z,.057,.032,deck+.22,'#9f7958',8,.067);
    art.ellipsoid(x,z,deck+.205,.066,.036,.052,'#607c50');
  }
  for(let i=0;i<11;i++)q.box(0,.14+i*.036,w-.08,.004,.005,deck+.025,'#786651');
  porchRails(art,q,w,.55,deck,'#6c8078');
  for(let i=0;i<7;i++){
    const u=-1.14+i*.384;
    if(i!==0)caféTable(art,q,u,.31,deck+.022,i%2===1);
    q.box(u,.38,.012,.012,.053,deck+.305,'#5b5044');
    art.cylinder(...q.at(u,.38),.039,.023,deck+.277,'#b18661',10,.027);
    art.cylinder(...q.at(u,.38),.024,.007,deck+.273,'#eec68d',8,.019,'lamp');
    if(i%2===0)plants(art,q,u,.605,.143);
  }
  yield;

  // Stairs rise alongside the veranda, with a landing under the entry awning.
  const stair=yard(art,...q.at(-1.18,.70),q.turn-Math.PI/2);
  const start=stair.grade(0,.79);
  for(let i=0;i<12;i++){
    const at=.75-i*.059,height=Math.max(.033,(deck-start)*(i+1)/12);
    stair.box(0,at,.342,.060,height,start,'#a39d87');
  }
  stair.box(0,.041,.355,.174,.073,deck-.077,'#a8a086');
  for(const s of [-1,1]){
    const u=s*.18;
    art.beam(stair.point(u,.805,start+.13),stair.point(u,.027,deck+.14),.020,'#72877e');
    for(let i=0;i<6;i++)stair.box(u,.80-i*.151,.022,.023,.134,start+(deck-start)*i/5,'#718279');
  }
  for(const [u,v] of [[-.71,.82],[.02,.89],[.61,.79],[1.28,.54],[1.38,-.34]])plants(art,q,u,v,.175);
  for(const [u,v,h] of [[-1.65,-.27,1.20],[-1.28,-.69,.78],[1.43,.38,.79],[1.69,-.28,1.08],[.62,-.88,.78]]){
    const p=q.at(u,v);
    art.tree(...p,h,'#6e875e');
  }
  art.path([stair.at(0,.85),q.at(-.22,.78),q.at(-.06,.97)],.26,.031,'#b5a68c');
  art.path([[925.14,-868.08],[924.85,-868.16],[924.37,-868.26],[923.83,-868.53]],.20,.033,'#b3a88f');
  for(const u of [-.50,.18,.82]){
    const [x,z]=q.at(u,.47);
    art.glow(x,z,deck+.25,1.45,2.45);
  }
  const [px,pz]=q.at(-.08,.77);
  art.uplight(px,pz,2.0,4.0);
}
function* clubEmporio(art:SiteArt) {
  const {p,h}=survey.clubEmporio.parts[0];
  const y=art.floor(345,-548),bronze='#78533f',frameColor='#312f2f';
  art.prism(p,y-.21,h+.21,'#766760','#c3b8a7');
  roofEdge(art,p,y+h+.016,frameColor,.049);
  // The shopfronts wrap the corner from Club Road onto the highway.
  const tenants:Record<number,[string,string][]> = {
    1:[['THE COFFEE CUP','#634735'],['LABONEL','#413840']],
    2:[['SNITCH','#22242a'],['KARACHI BAKERY','#493d40']],
    3:[['CLUB EMPORIO','#544539'],['KORA','#2d343a']],
    4:[['MEND','#585347'],['','#554a3b']],
    5:[['','#544539']],
  };
  for(const [i,face] of walls(art,p).entries()){
    const shops=tenants[i];
    if(!shops){
      for(let j=0;j<2;j++)face.ledge(0,1,y+.46+j*.45,y+.52+j*.45,.042,'#a09887');
      continue;
    }
    const q=frontYard(art,face),w=face.length;
    q.box(0,.125,w,.25,.139,y-.028,'#b6a99a');
    q.box(0,.271,w,.073,.067,y-.009,'#cfc2ae');
    face.ledge(0,1,y+h-.09,y+h,.09,bronze);
    face.ledge(0,1,y+1.005,y+1.04,.135,frameColor);
    for(const [j,[name,color]] of shops.entries()){
      const count=shops.length,l=(j+.021)/count,r=(j+.979)/count;
      const lit=(i+j)%2===0;
      face.panel(l,r,y+.118,y+.807,'#374e53','glass',.022);
      face.panel(l,r,y+1.04,y+h-.09,'#667476','glass',.029);
      face.panel(l,r,y+.448,y+.49,'#ada794','solid',.039);
      for(let k=0;k<6;k++){
        const t=l+(r-l)*k/6;
        face.panel(t,t+.004,y+.113,y+.807,frameColor,'metal',.056);
        if(k===2||k===3)face.panel(t+.006,t+(r-l)/6-.004,y+.126,y+.41,'#243f45','glass',.048);
        else if(lit)face.panel(t+.007,t+(r-l)/6-.006,y+.169,y+.377,'#b99263','window-light',.042);
      }
      for(const t of [l,r])face.ledge(t-.009,t+.009,y+.091,y+h,.103,bronze);
      face.ledge((l+r)/2-.006,(l+r)/2+.006,y+1.04,y+h,.097,bronze);
      if(name)sign(face,name,y+.908,l,r,color,'#fff0cd',.082);
      const [x,,z]=face.point((l+r)*.5,y,.23);
      art.glow(x,z,y+.57,1.17,1.82);
    }
    yield;
  }
  const roof=yard(art,344.39,-549.7,.107);
  roof.box(0,0,2.32,.94,.237,y+h,'#a19785');
  for(const u of [-.78,0,.78]){
    roof.box(u,0,.62,.72,.089,y+h+.238,'#697376','metal');
    art.cylinder(...roof.at(u,0),.199,.022,y+h+.328,'#404e51',10);
  }
  for(const v of [1.19,1.54,1.89])roof.box(0,v,2.28,.293,.062,y+h+.012,'#7a9391','glass');
}
function* coffeeKompally(art:SiteArt) {
  const part=survey.cupKompally.parts[0],{y,front,f}=shell(art,part,'#b5aa96','#aaa090',1,[-.26,-1]);
  const q=frontYard(art,front,.49,.012);
  const w=front.length*.92,v=.51;
  q.box(0,.20,w,.50,.081,y-.020,'#9d977d');
  gable(art,q,0,.20,w+.13,.58,y+.485,.253,'#a48260','#745d48',.16);
  for(const s of [-1,1]){
    q.box(s*w*.45,v,.064,.069,.494,y,'#866d55');
    plants(art,q,s*w*.52,.42,.180);
    caféTable(art,q,s*w*.26,.29,y+.070);
  }
  const caption=walls(art,q.rectangle(0,.52,w,.055))[2];
  sign(caption,'THE COFFEE CUP',y+.540,.13,.87,'#483024',cream,.035);
  art.glow(...q.at(0,.38),y+.41,2.05,5.3);
  q.box(0,.44,w*.91,.035,.031,y+.425,warm,'lamp');
  for(const u of [-.5,-.03,.48])plants(art,q,u*w,.65,.149);
  if(f.d>.73)equipment(art,f,0,-.14,.36,.27,y+part.h,.073);
  yield;
}

function* premiaMall(art:SiteArt) {
  const part=survey.premiaMall.parts[0],f=frame(part.p),base=art.floor(f.x,f.z);
  yield* premiaGrounds(art,part.p);
  const station:MapPoint=[-99,-179];
  art.prism(part.p,base-.26,part.h+.26,'#aaada5','#bcbcb1');
  addMetroFrontage(art,part.p,station,'retail',base,base+part.h,'Next Premia');
  const front=edgeFacing(walls(art,part.p),1,-.4);
  for(const t of [.24,.68]) {
    const [x,,z]=front.point(t,base,.32);
    art.glow(x,z,base+.52,2.8,5.2);
  }
  yield;
}

function* churrolto(art:SiteArt) {
  const host=survey.churrolto.parts[0],f=frame(host.p),y=art.floor(f.x,f.z);
  const faces=walls(art,host.p),front=edgeFacing(faces,-.87,-.50);
  const red='#982f37',brick='#bd9874',trim='#f0e6d4';
  art.prism(host.p,y-.14,host.h+.14,'#ded9ca','#bab6a8',[],'architectural');
  for(const face of faces)for(const level of [1.02,1.36]) {
    face.ledge(.09,.91,y+level-.025,y+level+.022,.11,trim);
    for(const [a,b] of [[.13,.43],[.56,.86]])window(face,a,b,y+level+.05,y+level+.235,trim);
  }
  front.ledge(.035,.965,y+.026,y+.981,.052,red);
  front.ledge(.079,.921,y+.079,y+.935,.058,brick);
  for(let row=0;row<15;row++) {
    const low=y+.087+row*.054;
    front.panel(.081,.919,low,low+.004,'#a98766','solid',.061);
    for(let col=0;col<8;col++) {
      const t=.11+col*.103+(row%2)*.043;
      if(t<.92)front.panel(t,t+.004,low,low+.054,'#a98766','solid',.061);
    }
  }
  const opening=y+.086,angle=Math.atan2(front.nx,front.nz);
  for(const [width,height,offset,color] of [[.68,.71,.064,trim],[.54,.626,.069,'#292f31']] as const) {
    const [x,,z]=front.point(.50,opening,offset);
    art.arch(x,z,opening,width*front.length,height,angle,color,false);
  }
  front.panel(.257,.743,opening+.031,opening+.39,'#476267','glass',.084);
  for(const t of [.26,.42,.50,.58,.74])front.panel(t-.008,t+.008,opening,opening+.43,'#48373b','solid',.09);
  front.panel(.30,.71,opening+.065,opening+.13,'#f3cf8f','window-light',.091);
  churroltoFascia(front,y+.899,.193,.094);
  const q=frontYard(art,front,.5,.10),signX=front.length*.45;
  art.grade(q.rectangle(0,.13,front.length*.96,.32),.038,'#b0a194');
  q.box(0,.077,front.length*.60,.17,.028,y+.038,'#c2ad92');
  q.box(signX,.17,.034,.034,.51,y+.03,red);
  art.surface(Array.from({length:18},(_,i)=>{
    const a=i*Math.PI/9;
    return q.point(signX+.105*Math.cos(a),.181,y+.55+.105*Math.sin(a));
  }),red);
  const signFace=edgeFacing(walls(art,q.rectangle(signX,.175,.15,.047)),front.nx,front.nz);
  facadeMark(signFace,'Churrolto',.5,y+.55,.144,.144,.012,trim,true,'CHURROLTO BADGE');
  roofEdge(art,host.p,y+host.h,'#e1d9c8',.041);
  for(const u of [-.37,.37])art.box(...f.at(u,.11),.051,.054,.28,y+host.h,'#816c53',f.angle);
  for(const v of [-.18,-.04,.10,.24,.38])art.box(...f.at(0,v),.81,.045,.04,y+host.h+.265,'#886e50',f.angle);
  art.glow(...q.at(0,.12),y+.32,1.45,4.2);
  yield;
}

function* nayaab(art:SiteArt) {
  const [host,neighbor]=survey.nayaab.parts;
  const f=frame(host.p),y=art.floor(f.x,f.z),faces=walls(art,host.p);
  const front=edgeFacing(faces,-.86,-.52),red='#7b2c30',cream='#dbcfb9',blue='#838f89';
  art.prism(host.p,y-.15,host.h+.15,'#bbb2a0','#b2a085',[],'architectural');
  art.prism(neighbor.p,y-.13,neighbor.h+.13,'#a9a79b','#ac9e87',[],'architectural');
  for(const face of faces) {
    for(const level of [.48,.82]){
      face.ledge(.025,.98,y+level+.20,y+level+.256,.053,'#b99b71');
      for(const [a,b] of [[.11,.43],[.53,.90]])window(face,a,b,y+level,y+level+.18,face===front?blue:cream);
    }
  }
  front.ledge(.02,.98,y+.041,y+.43,.037,red);
  front.panel(.08,.92,y+.052,y+.263,'#473631','solid',.048);
  front.panel(.12,.88,y+.092,y+.226,'#c79760','window-light',.053);
  for(const t of [.075,.42,.69,.925])front.ledge(t-.015,t+.015,y+.03,y+.27,.065,'#e1d1b8');
  front.ledge(.04,.96,y+.265,y+.43,.083,red);
  word(front,'HOTEL NAYAAB',.50,y+.354,.018,'#eadcb8',false,.089);
  const q=frontYard(art,front,.5,.068);
  q.box(0,.085,front.length*.98,.19,.041,y+.013,'#bbb19c');
  q.box(0,.18,front.length*.94,.059,.019,y+.002,'#9b907b');
  q.box(0,.10,front.length*.99,.30,.025,y+.27,'#755653');
  for(const u of [-.34,0,.34])q.box(u*front.length,.158,.039,.041,.021,y+.25,'#e6bd80','lamp');
  roofEdge(art,host.p,y+host.h,'#c9b99b',.047);
  equipment(art,f,0,.10,.28,.27,y+host.h,.085);
  art.glow(...q.at(0,.11),y+.18,1.2,4.0);
  yield;
}

function* shahGhouse(art:SiteArt) {
  const [host]=survey.shahGhouse.parts;
  const f=frame(host.p),y=art.floor(f.x,f.z),faces=walls(art,host.p);
  const front=edgeFacing(faces,.61,-.79),white='#dbe0dc',graphite='#515a61',navy='#304f66';
  const height=host.h;
  art.prism(host.p,y-.21,height+.21,graphite,'#9ca599');
  for(const face of faces) {
    const bays=Math.max(1,Math.round(face.length/.31));
    for(let level=0;level<4;level++) {
      const low=y+.37+level*(height-.48)/4,high=low+(height-.48)/4-.035;
      face.panel(.013,.987,low,high,level%2?'#3d5c73':navy,'glass',.043);
      face.ledge(.01,.99,high,high+.036,.071,level%2?white:graphite);
      for(let j=0;j<=bays;j++){
        const t=.014+.972*j/bays,half=(j%3===0?.034:.009)/face.length;
        face.panel(t-half,t+half,low,high,j%3===0?white:'#6a8087','solid',.057);
        if(j<bays&&(j+level*2)%5===0)face.panel(t+.038/bays,t+.50/bays,low+.06,high-.052,'#d0a777','window-light',.049);
      }
    }
    if(face!==front)face.ledge(.015,.985,y+.285,y+.365,.064,graphite);
  }
  front.panel(.035,.965,y+.051,y+.30,'#3e5257','glass',.050);
  for(const t of [.05,.20,.35,.50,.65,.80,.95])front.ledge(t-.011,t+.011,y+.04,y+.31,.087,white);
  front.panel(.24,.76,y+.092,y+.23,'#ddae76','window-light',.057);
  front.ledge(.01,.99,y+.275,y+.40,.101,'#e1ded2');
  facadeMark(front,'SG',.5-front.textDirection*.407,y+.338,.109,.109,.11,'#18653b',true,'SHAH GHOUSE EMBLEM');
  facadeMark(front,'SHAH GHOUSE',.5+front.textDirection*.056,y+.34,front.length*.732,.092,.11,'#962b30');
  const q=frontYard(art,front,.5,.12);
  art.grade(q.rectangle(0,.19,front.length*.99,.53),.042,'#aba797');
  q.box(0,.065,front.length*.96,.26,.038,y+.024,'#bfb6a6');
  q.box(0,.14,front.length*.99,.32,.031,y+.258,'#c5c9c3');
  for(const t of [-.36,-.12,.12,.36]){
    const u=t*front.length;
    q.box(u,.245,.045,.037,.015,y+.249,'#edc889','lamp');
    art.glow(...q.at(u,.26),y+.17,1.56,3.5);
  }
  roofEdge(art,host.p,y+height,white,.067);
  equipment(art,f,0,-.17,.59,.24,y+height,.16);
  yield;
}


type Builder=(art:SiteArt)=>Generator;
export const diningBuilders={
  'venue:sisterHitex':sistersAtHitex,
  'venue:sisterRoad4':(art:SiteArt)=>otherSisters(art,'sisterRoad4'),
  'venue:sisterRoad12':sistersAtBsSpaces,
  'venue:sisterJubilee':(art:SiteArt)=>otherSisters(art,'sisterJubilee'),
  'venue:sisterKompally':(art:SiteArt)=>otherSisters(art,'sisterKompally'),
  'venue:prismMall':prismMall,
  'venue:cupSainikpuri':coffeeSainikpuri,
  'venue:clubEmporio':clubEmporio,
  'venue:cupKompally':coffeeKompally,
  'venue:premiaMall':premiaMall,
  'venue:churrolto':churrolto,
  'venue:nayaab':nayaab,
  'venue:shahGhouse':shahGhouse,
} satisfies Record<`venue:${DiningKey}`,Builder>;
