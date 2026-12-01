import type { MapPoint } from './transit-data';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing, equipment, roofEdge, walls, word, type Wall } from './hitec-facade';
import { gable, yard, type Yard } from './heritage-district-kit';
import { addMetroFrontage } from './metro-streetscape';
import data from './venue-survey.json';

type DiningKey=Exclude<keyof typeof data,'hitex'|'vanGogh'>;
type Part={p:Ring;h:number};
const survey=data as unknown as Record<DiningKey,{parts:Part[]}>;
const cream='#e4d7be',glass='#678488',warm='#c9ab7e',blue='#466e90',ink='#3e4543',leaf='#6d8457';

function sign(face:Wall,label:string,y:number,start:number,end:number,tone:string,text:string,depth=.061) {
  const center=(start+end)/2;
  face.ledge(start,end,y-.088,y+.093,depth,tone);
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

type OtherSisters='sisterRoad4'|'sisterRoad12'|'sisterJubilee'|'sisterKompally';
const sisterStyle:Record<OtherSisters,{
  paint:string;trim:string;floors:number;facing:MapPoint;board:string;at:number;deck:boolean;
}>={
  sisterRoad4:{paint:'#c6bbad',trim:'#b7c3be',floors:2,facing:[-.4,.9],board:'#4f7c8a',at:.68,deck:false},
  sisterRoad12:{paint:'#d2c8b5',trim:'#d9d4c0',floors:3,facing:[.96,.18],board:'#517b9a',at:.68,deck:true},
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
  sign(front,'7 SISTERS',y+e.at,.09,.91,e.board,cream,.087);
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
    front.ledge(.09,.91,y+.78,y+.823,.14,'#7a939b');
  }else if(key==='sisterRoad12'){
    const [x,z]=q.at(.29,.172);
    art.cylinder(x,z,.087,.015,y+.44,'#dccba8',18);
    plants(art,q,-.35,.18,.142);
  }
  yield;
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
  const {y}=shell(art,{...part,h:.40},'#c6c5ad','#b4baa3',1,[-1,-.55]);
  const q=yard(art,924.17,-869.24,1.445);
  const deck=y+.43,w=2.67;
  q.box(0,0,w,1.15,.098,deck-.075,'#a8a391');
  q.box(0,-.260,w-.07,.63,.397,deck,'#c7c8b1');
  const wall=walls(art,q.rectangle(0,-.260,w-.07,.63))[2];
  for(let i=0;i<8;i++){
    const a=(i+.10)/8,b=(i+.91)/8;
    window(wall,a,b,deck+.065,deck+.335,'#a0a89a',i%3===1);
  }
  sign(wall,'THE COFFEE CUP',deck+.367,.15,.84,'#655742','#e5d5b8',.080);
  q.box(0,-.269,w+.13,.78,.053,deck+.399,'#657c71','metal');
  const shade=yard(art,...q.at(0,.05),q.turn);
  canopy(art,shade,w+.19,.53,deck+.361,'#84958a',.08);
  porchRails(art,q,w,.55,deck,'#6c8078');
  for(let i=0;i<7;i++){
    const u=-1.14+i*.384;
    if(i!==0)caféTable(art,q,u,.31,deck+.022,i%2===1);
    q.box(u,.38,.045,.046,.064,deck+.257,'#cda67c','lamp');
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
  art.path([stair.at(0,.85),q.at(-.22,.78),q.at(-.06,.97)],.29,.027,'#b5a68c');
  for(const u of [-.50,.18,.82]){
    const [x,z]=q.at(u,.47);
    art.glow(x,z,deck+.25,1.45,2.45);
  }
  const [px,pz]=q.at(-.08,.77);
  art.uplight(px,pz,2.0,4.0);
}
function* coffeeSecunderabad(art:SiteArt) {
  const part=survey.cupSecunderabad.parts[0],{y,front}=shell(art,part,'#aca596','#bdb39d',2,[-.91,-.32]);
  const q=frontYard(art,front,.48,.06);
  const frontWall=walls(art,q.rectangle(0,.105,1.94,.27))[2];
  q.box(0,.091,1.97,.19,.53,y+.010,'#82705b');
  q.box(0,.125,2.085,.492,.068,y+.53,'#746453');
  for(let i=0;i<5;i++)window(frontWall,i/5+.019,(i+1)/5-.021,y+.075,y+.396,'#e0d6bc',i%2===0);
  sign(frontWall,'THE COFFEE CUP',y+.48,.062,.938,'#635b4c','#e5d7b9',.028);
  for(const u of [-.88,.50,.94])plants(art,q,u,.31,.163);
  const [x,z]=q.at(0,.47);
  art.glow(x,z,y+.44,2.4,5.4);
  yield;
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
  sign(caption,'COFFEE CUP',y+.540,.13,.87,'#795b44',cream,.035);
  art.glow(...q.at(0,.38),y+.41,2.05,5.3);
  q.box(0,.44,w*.91,.035,.031,y+.425,warm,'lamp');
  for(const u of [-.5,-.03,.48])plants(art,q,u*w,.65,.149);
  if(f.d>.73)equipment(art,f,0,-.14,.36,.27,y+part.h,.073);
  yield;
}

function* premiaMall(art:SiteArt) {
  const part=survey.premiaMall.parts[0],f=frame(part.p),base=art.floor(f.x,f.z);
  const station:MapPoint=[-99,-179];
  art.prism(part.p,base-.26,part.h+.26,'#aaada5','#bcbcb1');
  addMetroFrontage(art,part.p,station,'retail',base,base+part.h,'Next Galleria Mall');
  const front=edgeFacing(walls(art,part.p),1,-.4);
  sign(front,'NEXT PREMIA',base+part.h*.67,.34,.80,'#5b6e6d',cream,.096);
  for(const t of [.24,.68]) {
    const [x,,z]=front.point(t,base,.32);
    art.glow(x,z,base+.52,2.8,5.2);
  }
  yield;
}

type Builder=(art:SiteArt)=>Generator;
export const diningBuilders={
  'venue:sisterHitex':sistersAtHitex,
  'venue:sisterRoad4':(art:SiteArt)=>otherSisters(art,'sisterRoad4'),
  'venue:sisterRoad12':(art:SiteArt)=>otherSisters(art,'sisterRoad12'),
  'venue:sisterJubilee':(art:SiteArt)=>otherSisters(art,'sisterJubilee'),
  'venue:sisterKompally':(art:SiteArt)=>otherSisters(art,'sisterKompally'),
  'venue:prismMall':prismMall,
  'venue:cupSainikpuri':coffeeSainikpuri,
  'venue:cupSecunderabad':coffeeSecunderabad,
  'venue:cupKompally':coffeeKompally,
  'venue:premiaMall':premiaMall,
} satisfies Record<`venue:${DiningKey}`,Builder>;
