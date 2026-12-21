import { yard, type Yard, flutedColumn, gable } from './heritage-district-kit';
import { walls, word, poleLight, roofEdge } from './hitec-facade';
import { motorbike, auto } from './parked-two-and-three-wheelers';
import type { Ring, SiteArt } from './site-model-kit';
import type { EastLaneKey } from './lane-east-places';

const ivory='#f3e5c2',ochre='#e09b45',gold='#ebb445',stone='#ad9e88',red='#ac4939';
const shirts=['#b34d3c','#407e87','#e9dcbc','#7486a3','#cd953c','#885471'];

function footpath(art:SiteArt,q:Yard,u:number,v:number,to:number,count:number){
  const point=(x:number)=>q.point(x,v,q.grade(x,v)+.064);
  art.passengerWalk(point(u),point(to),count,'stand');
}

function sign(art:SiteArt,q:Yard,v:number,y:number,w:number,text:string,color:string){
  q.box(0,v,w,.043,.105,y,color);
  const face=walls(art,q.rectangle(0,v,w,.043))[2];
  word(face,text,.5,y+.053,Math.min(.014,.22*w/text.length),'#ffedc8',false,.007,'lamp');
}

function* shop(art:SiteArt,q:Yard,w:number,d:number,levels:number,name:string,paint:string,fascia:string){
  const base=q.grade(0,0),top=base+.43+.32*levels,front=d/2;
  q.box(0,0,w,d,top-base+.11,base-.11,paint,'architectural');
  const outline=q.rectangle(0,0,w,d);
  roofEdge(art,outline,top+.025,ivory,.064);
  const bays=Math.max(2,Math.round(w/.42));
  for(let i=0;i<bays;i++){
    const x=w*((i+.5)/bays-.5);
    q.box(x,front,w/bays-.038,.032,.259,base+.047,i%2?'#344948':'#655b4d','glass');
    q.box(x,front+.024,w/bays-.052,.025,.067,base+.06,'#b9af94');
    for(let j=0;j<levels;j++){
      const y=base+.43+j*.32;
      q.box(x,front,w/bays-.067,.031,.2,y+.052,'#596b70','glass');
      q.box(x,front+.015,.014,.023,.2,y+.052,ivory);
      q.box(x,front+.026,w/bays-.028,.105,.025,y+.25,ivory);
      if((i+j)%3===0)q.box(x,front+.028,w/bays-.102,.012,.158,y+.066,'#fac990','window-light');
    }
  }
  for(const face of [walls(art,outline)[1],walls(art,outline)[3]]){
    for(let i=0;i<levels;i++)for(const t of [.22,.55,.80]){
      const low=base+.51+.32*i;
      face.panel(t-.065,t+.065,low,low+.143,'#617478','glass');
      face.ledge(t-.08,t+.08,low+.143,low+.166,.055,ivory);
    }
  }
  sign(art,q,front+.025,base+.313,w,name,fascia);
  for(let j=0;j<bays*2;j++){
    const x=-w/2+j*w/(2*bays),end=x+w/(2*bays);
    art.surface([q.point(x,front,base+.312),q.point(end,front,base+.312),
      q.point(end,front+.135,base+.27),q.point(x,front+.135,base+.27)],j%2?ivory:fascia);
  }
  q.box(-.27*w,-.25*d,.29,.33,.212,top,paint);
  q.box(-.27*w,-.25*d,.32,.36,.022,top+.21,ivory);
  const tank=q.at(.25*w,-.17*d);
  art.cylinder(...tank,.094,.16,top,'#565855',12);
  for(const h of [.04,.112,.16])art.cylinder(...tank,.098,.009,top+h,'#777974',12);
  art.glow(...q.at(0,front+.075),base+.29,1.3,1.9);
  yield;
}

function* junction(art:SiteArt){
  // Follow the two different bearings of the north and south arms. The
  // plinth is on the corner under the tree, clear of the moving traffic.
  const north=yard(art,547.47,-166.37,.204);
  art.grade(north.rectangle(.34,.14,2.19,1.22),.051,'#bba68a');
  yield* shop(art,north,1.41,.95,1,'MUMTAZ','#e0c7a1','#9e4135');
  const east=yard(art,550.54,-166.21,.146);
  art.grade(east.rectangle(.1,.14,1.81,1.55),.052,'#bda789');
  yield* shop(art,east,1.35,1.22,0,'SRI SAI','#c4b498','#546b80');
  gable(art,east,0,-.23,1.39,.77,east.grade(0,0)+.49,.08,'#668eb9','#52789a');
  for(const u of [-.64,.64])east.box(u,-.22,.034,.73,.072,east.grade(0,0)+.426,'#737876');
  const south=yard(art,550.08,-163.34,-2.906);
  art.grade(south.rectangle(0,.15,1.83,1.9),.054,'#bca98a');
  yield* shop(art,south,1.67,1.62,3,'MEDICAL','#e6d5aa','#397866');
  const bakery=yard(art,547.64,-163.89,-2.93);
  art.grade(bakery.rectangle(.095,.02,1.885,1.395),.05,'#bfad99');
  yield* shop(art,bakery,1.44,1.015,1,'MGM BAKERY','#efcc8b','#9b432c');
  yield* shop(art,yard(art,545.99,-164.61,-2.97),1.56,.59,2,'STORES','#b9c5b4','#336075');
  for(let i=0;i<4;i++)motorbike(art,north.at(.92,-.32+i*.15),1.3,shirts[i],.052);
  art.tree(548.72,-166.40,1.01,'#507455');
  art.tree(551.57,-165.85,.94,'#698953');
  art.tree(548.24,-163.42,.68,'#658258');
  footpath(art,bakery,-.485,.634,.432,3);
  footpath(art,north,.47,.64,.78,1);
  const p=yard(art,548.53,-165.65,-.54),base=p.grade(0,0)+.05;
  p.box(0,0,.333,.32,.073,base,stone);
  p.box(0,0,.227,.225,.222,base+.067,'#884535','granite');
  p.box(0,0,.274,.258,.034,base+.282,ivory);
  p.box(0,.114,.164,.013,.094,base+.134,gold,'gold');
  const bronze='#ae7f39',y=base+.316;
  for(const s of [-1,1])art.taperedRod(p.point(.026*s,.018*s,y),p.point(.017*s,0,y+.123),.016,.021,bronze);
  art.cylinder(...p.at(0,0),.049,.097,y+.111,bronze,8,.055);
  art.beam(p.point(-.044,0,y+.196),p.point(-.073,.03,y+.117),.027,bronze);
  art.beam(p.point(.042,0,y+.196),p.point(.099,.05,y+.179),.026,bronze);
  art.beam(p.point(.099,.05,y+.179),p.point(.033,.032,y+.248),.021,bronze);
  art.ellipsoid(...p.at(0,0),y+.237,.033,.041,.035,bronze);
  p.box(0,0,.072,.072,.023,y+.26,bronze);
  art.uplight(...p.at(0,.145),1.5,2.5);
  poleLight(art,551.41,-165.34,.58);
}

function crown(art:SiteArt,q:Yard,y:number,r:number,levels:number,color:string,trim:string){
  for(let j=0;j<levels;j++){
    const w=r*(2-.29*j);
    q.box(0,0,w,w,.027,y,trim);
    q.box(0,0,w*.87,w*.87,.081,y+.027,color);
    for(let k=0;k<4;k++){
      const side=yard(art,...q.at(0,0),q.turn+k*Math.PI/2);
      side.box(0,.44*w,.27*w,.034,.074,y+.027,ivory);
      art.arch(...side.at(0,.44*w+.021),y+.03,.16*w,.064,side.angle,red,false);
      art.dome(...side.at(.38*w,.38*w),.028,.042,y+.078,ochre,false);
    }
    y+=.108;
  }
  const center=q.at(0,0),cap=r*(1-.145*levels);
  art.cylinder(...center,cap,.034,y,trim,8);
  art.dome(...center,cap,.14,y+.032,color,false);
  art.profile(...center,y+.167,[[.022,0],[.032,.025],[.015,.049],[.006,.088],[0,.094]],gold,10,'gold');
}

// Positive local v points towards the entrance. The wall runs from one
// gatepost around the entire property and returns to the other post.
function court(art:SiteArt,q:Yard,w:number,d:number,front:number,label:string,trim:string){
  const half=w/2,back=front-d;
  art.grade(q.rectangle(0,front-d/2,w,d),.056,'#d6bc91');
  for(const side of [-1,1]){
    for(const [u,v,width,depth] of [[side*half,front-d/2,.039,d+.034],
        [side*(half+.178)/2,front,half-.178,.042]]){
      const y=q.grade(u,v);
      q.box(u,v,width,depth,.22,y-.029,ivory,'lime-plaster');
      q.box(u,v,width+.009,depth+.01,.021,y+.186,trim);
    }
    const n=Math.floor((half-.19)/.092);
    for(let i=0;i<n;i++)q.box(side*(.219+i*.092),front,.039,.051,.135,q.grade(0,front)+.055,red);
  }
  q.box(0,back,w,.04,.244,q.grade(0,back)-.026,ivory);
  const y=q.grade(0,front)+.056;
  for(const side of [-1,1]){
    flutedColumn(art,...q.at(side*.178,front),y,.298,.027,ochre,trim);
    q.box(side*.178,front-.093,.017,.188,.145,y,'#5c6458');
  }
  sign(art,q,front,y+.291,.48,label,trim);
  for(const s of [-1,0,1]){
    art.dome(...q.at(s*.16,front),s?.051:.083,s?.068:.104,y+.396,ivory,false);
    art.cylinder(...q.at(s*.16,front),.014,.045,y+(s?.46:.491),gold,9,.004,'gold');
  }
  art.uplight(...q.at(.202,front-.08),1.35,1.7);
}

function shrine(art:SiteArt,q:Yard,w:number,d:number,color:string,trim:string){
  const y=q.grade(0,0)+.056;
  q.box(0,0,w,d,.138,y-.085,stone,'granite');
  q.box(0,-.115,w-.047,d-.23,.335,y+.05,color,'lime-plaster');
  const wall=d/2-.23;
  q.box(0,wall,.237,.038,.298,y+.053,ochre);
  q.box(0,wall+.02,.177,.018,.266,y+.053,'#614431');
  for(const side of [-1,1]){
    flutedColumn(art,...q.at(side*(w/2-.071),d/2-.06),y+.05,.338,.03,ivory,trim);
    art.cylinder(...q.at(side*.134,wall+.068),.013,.092,y+.054,gold,8,.009,'gold');
    art.rock(...q.at(side*.134,wall+.068),.017,.027,y+.15,'#ffcf65',0,'lamp');
  }
  q.box(0,0,w+.029,d+.025,.05,y+.381,trim);
  q.box(0,0,w+.079,d+.075,.028,y+.427,ivory);
  for(let j=0;j<3;j++)q.box(0,d/2+.027+j*.05,.31,.051,.054-.017*j,y,stone);
  return y+.455;
}

function* sai(art:SiteArt){
  const q=yard(art,484.42,-90.88,1.01);
  court(art,q,1.016,1.427,.548,'SAI BABA','#ac5c34');
  art.path([q.at(0,.21),q.at(0,.651)],.31,.061,'#c3a67f');
  const hall=yard(art,...q.at(0,-.337),q.turn);
  const top=shrine(art,hall,.871,.944,'#f6e5bb','#d29340');
  yield;
  const center=hall.at(0,-.13);
  art.cylinder(...center,.256,.125,top,ivory,12,.211);
  for(let i=0;i<12;i++){
    const a=Math.PI*i/6;
    art.cylinder(...hall.at(.225*Math.cos(a),-.13+.225*Math.sin(a)),.019,.117,top,'#d99954',8,.011);
  }
  art.cylinder(...center,.229,.035,top+.112,ochre,16);
  art.dome(...center,.203,.247,top+.147,'#fff1d5');
  art.profile(...center,top+.387,[[.039,0],[.024,.042],[.037,.063],[.018,.089],[0,.162]],gold,12,'gold');
  for(const side of [-1,1]){
    const tip=hall.at(.348*side,.371);
    art.cylinder(...tip,.073,.082,top,ochre,8,.061);
    art.dome(...tip,.067,.098,top+.081,ivory);
  }
  art.tree(...q.at(-.418,.321),.717,'#638952');
  footpath(art,q,.126,.302,.314,1);
  art.flag(q.point(.391,-.26,top+.38),.177,.104,.4,'pennant','#e78631');
  art.cylinder(...q.at(.391,-.26),.008,.38,top,gold,7);
}

function* anjaneya(art:SiteArt){
  const q=yard(art,499.82,-99.31,2.316);
  const courtAxis=yard(art,...q.at(.52,0),q.turn);
  court(art,courtAxis,1.471,1.294,.578,'HANUMAN',red);
  art.path([courtAxis.at(0,.233),courtAxis.at(0,.659)],.326,.065,'#caab8c');
  const hall=yard(art,...courtAxis.at(-.021,-.22),q.turn);
  const top=shrine(art,hall,1.022,.757,'#ecb366',red);
  crown(art,yard(art,...hall.at(0,-.117),q.turn),top,.218,3,'#da8042',red);
  yield;
  // The roadside mandapa has a red sheet roof running along the lane.
  const porch=yard(art,...courtAxis.at(0,.25),q.turn);
  const roof=porch.grade(0,0)+.466;
  for(const side of [-1,1])for(const u of [-.578,-.29,.29,.578]){
    const p=porch.at(u,side*.174),base=art.floor(...p)+.055;
    flutedColumn(art,...p,base,roof-base,.023,ivory,ochre);
  }
  gable(art,porch,0,0,1.261,.447,roof,.076,'#c46250','#a94f41');
  art.cylinder(...courtAxis.at(.654,.36),.012,.898,courtAxis.grade(.654,.36),gold,8,.008,'gold');
  art.flag(courtAxis.point(.654,.36,courtAxis.grade(.654,.36)+.898),.235,.122,.35,'pennant','#f57529');
  art.tree(...courtAxis.at(-.615,.461),.59,'#70935c');
  footpath(art,courtAxis,-.207,.306,.195,2);
}

function* durga(art:SiteArt){
  const q=yard(art,558.76,-147.9,.295);
  court(art,q,2.006,1.736,.92,'DURGA','#ae4230');
  art.path([q.at(0,.177),q.at(0,1.125)],.394,.064,'#b89e7f');
  const hall=yard(art,...q.at(0,-.224),q.turn);
  const top=shrine(art,hall,1.136,.958,'#f9cc75','#a54435');
  crown(art,yard(art,...hall.at(0,-.155),q.turn),top,.274,4,'#f2a34c','#a94d3f');
  yield;
  const gate=yard(art,...q.at(0,.168),q.turn);
  for(const u of [-.433,.433])crown(art,yard(art,...gate.at(u,0),q.turn),top,.109,1,ivory,'#5a9289');
  const mast=q.at(.309,.534),base=art.floor(...mast)+.057;
  art.cylinder(...mast,.069,.097,base,red,8);
  art.cylinder(...mast,.019,.949,base+.086,gold,10,.011,'gold');
  art.flag(q.point(.309,.534,base+1.031),.255,.127,.62,'pennant','#d96131');
  for(const [u,v,h] of [[-.802,.321,.978],[.79,.58,1.12],[-.66,.845,.808]]){
    art.cylinder(...q.at(u,v),.155,.103,q.grade(u,v)+.018,stone,12);
    art.tree(...q.at(u,v),h,'#507950');
  }
  for(let i=0;i<3;i++)motorbike(art,q.at(-.374-.229*i,1.035),1.4,shirts[i],.054);
  footpath(art,q,-.241,.651,.159,2);
}

function counter(art:SiteArt,q:Yard,i:number,shade:boolean){
  const y=q.grade(0,0)+.058;
  // Open insulated boxes, a bed of ice and individual silvery fish.
  q.box(0,0,.297,.141,.083,y,i%2?'#357d91':'#c88549');
  q.box(0,0,.278,.128,.015,y+.082,'#e1ebe3');
  for(let j=0;j<5;j++){
    const fish=yard(art,...q.at(.049*(j-2),0),q.turn+(j%2?.18:-.17));
    art.rock(...fish.at(0,0),.012,.016,y+.099,'#b9c4bf');
    art.taperedRod(fish.point(0,-.035,y+.107),fish.point(0,.029,y+.108),.016,.005,j%2?'#759598':'#8a969b',6);
    art.surface([fish.point(0,.024,y+.109),fish.point(-.015,.052,y+.111),fish.point(.014,.051,y+.11)],'#718689');
  }
  const tub=q.at(.202,0);
  art.cylinder(...tub,.044,.066,y,'#8cabc5',9,.055);
  art.cylinder(...tub,.049,.007,y+.067,'#526f7b',9);
  if(i%3!==0)footpath(art,q,-.082,.182,.079,1);
  if(!shade)return;
  const h=y+.271;
  art.cylinder(...q.at(.019,-.108),.007,h-y+.036,y,'#77644b',6);
  const rim=(j:number)=>q.point(.019+.234*Math.cos(j*Math.PI/4),-.108+.234*Math.sin(j*Math.PI/4),h-.045);
  for(let j=0;j<8;j++){
    const color=j%2===0?shirts[i%6]:i%3===0?'#e7bb72':'#f9dfbf';
    art.surface([rim(j),rim(j+1),q.point(.019,-.108,h+.036)],color);
  }
}

function* fishMarket(art:SiteArt){
  // The trading ground is an open triangle. Leave passages at the ends
  // of the three kerbs and a clear aisle between the two rows of sellers.
  const apron:Ring=[[416.68,-116.93],[420.58,-115.54],[416.68,-113.944]];
  art.grade(apron,.052,'#a19684');
  for(const edge of [
    [[417.2,-116.73],[419.92,-115.76]],
    [[417.12,-114.15],[419.94,-115.29]],
    [[416.70,-116.4],[416.70,-115.83]],
    [[416.70,-115.16],[416.70,-114.52]],
  ] as Ring[])art.path(edge,.064,.068,'#d9c8af');
  yield* shop(art,yard(art,415.50,-116.20,-1.45),.98,.845,1,'FISH CLEANERS','#dabe94','#387482');
  yield* shop(art,yard(art,414.87,-115.24,-1.486),.64,1.831,0,'SML FISH','#d9d0b2','#b25040');
  yield* shop(art,yard(art,417.489,-112.811,Math.PI),1.071,.962,1,'FISH MERCHANTS','#dfccac','#3b6370');
  art.tree(417.39,-116.32,.789,'#55764e');
  art.tree(416.92,-114.34,.535,'#789051');
  for(let i=0;i<6;i++){
    const x=417.058+.493*i;
    counter(art,yard(art,x,-114.531-.186*i,-.36+Math.PI),i,[0,2,5].includes(i));
    if(i===0||i>=2)counter(art,yard(art,x,-116.449+.179*i,.332),i+6,i===2||i===4);
    yield;
  }
  footpath(art,yard(art,417.013,-115.492),0,0,1.947,6);
  // Metal pan balance suspended from a yoke beside the ice boxes.
  const scales=yard(art,417.501,-115.972,.354),y=scales.grade(0,0)+.054;
  scales.box(0,0,.018,.018,.264,y,'#575d57');
  scales.box(0,0,.338,.012,.013,y+.244,'#827057');
  for(const s of [-1,1]){
    const u=s*.132,h=y+.106+s*.009;
    art.cylinder(...scales.at(u,0),.046,.016,h,'#b7bdbb',12,.061,'metal');
    for(const side of [-1,1])art.beam(scales.point(u,0,y+.245),scales.point(u+.053*side,0,h+.015),.004,'#63686a');
  }
  const load=yard(art,417.9,-115.85,.222);
  for(let i=0;i<3;i++){
    for(let j=0;j<=i;j++)load.box(i*.103,0,.095,.14,.051,load.grade(i*.103,0)+.054+j*.054,j%2?'#c96336':'#4793b5');
  }
  auto(art,yard(art,416.88,-115.58),0,0,1,.055);
  for(let i=0;i<3;i++)motorbike(art,[417.53+.163*i,-113.428-.018*i],2.28,shirts[i],.05);
  poleLight(art,416.78,-116.76,.54);
  poleLight(art,419.99,-115.54,.47);
}

export const eastLaneBuilders:Record<EastLaneKey,(art:SiteArt)=>Generator<void>>={
  'east-lane:warasiguda':junction,
  'east-lane:durga':durga,
  'east-lane:sai':sai,
  'east-lane:anjaneya':anjaneya,
  'east-lane:fish':fishMarket,
};
