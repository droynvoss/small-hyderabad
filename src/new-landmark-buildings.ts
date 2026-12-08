import { clock, doorOn, flutedColumn, gable, openArch, yard, type Yard } from './heritage-district-kit';
import { edgeFacing, roofEdge, walls, word } from './hitec-facade';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import { buildFrontage } from './landmark-boundaries';
import { addDistrictTree } from './district-tree-art';

const pale='#dfceae',trim='#eadfc9',oldStone='#a79b83',shadow='#6e6a60';
const masonry={masonry:'#b8a98d',cap:'#cfc1a7',iron:'#595e53',base:.24,rail:0,pitch:1.05};

function* palaceWing(art:SiteArt,q:Yard,u:number,v:number,w:number,d:number,y:number,columns:number) {
  const floor=q.rectangle(u,v,w,d);
  art.prism(floor,y-.14,1.26,pale,'#b5a998',[],'lime-plaster');
  roofEdge(art,floor,y+1.13,trim,.070);
  const faces=walls(art,floor);
  for(const face of faces){
    const bays=Math.max(1,Math.min(columns,Math.round(face.length/.60)));
    for(const at of [.10,.50,.57,1.01])face.ledge(.01,.99,y+at,y+at+.030,.051,trim);
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays,spacing=face.length/bays;
      doorOn(art,face,t,y+.09,spacing*.64,.39,trim,'#756a5e','round',i%5===2);
      doorOn(art,face,t,y+.61,spacing*.56,.36,trim,'#596969','round');
      const [x,,z]=face.point(t-.42/bays,y,.041);
      flutedColumn(art,x,z,y+.113,.398,.028,trim);
      const [u,,v]=face.point(t+.42/bays,y,.041);
      flutedColumn(art,u,v,y+.602,.406,.025,trim);
    }
    yield;
  }
  gable(art,q,u,v,w+.07,d+.09,y+1.10,.15,'#966e59','#826253',Math.min(d*.33,w*.17));
}

export function* sardarMahal(art:SiteArt) {
  const q=yard(art,120.18,490.50,.235),y=q.grade(0,0)+.035;
  const plot=q.rectangle(0,.06,6.08,6.60);
  art.grade(plot,.035,'#b3a38b');
  art.grade(q.rectangle(0,.18,3.48,3.89),.052,'#bdad92');
  for(const u of [-1.31,1.31])art.path([q.at(u,-2.04),q.at(u,2.11)],.036,.061,'#d2c0a4');
  yield* palaceWing(art,q,-2.31,.15,1.18,5.85,y,8);
  yield* palaceWing(art,q,2.34,.23,1.12,5.84,y,8);
  yield* palaceWing(art,q,.02,2.75,3.54,1.08,y,6);

  // A real passage under the north range leads into the court.
  const gateway=yard(art,...q.at(0,-2.66),q.turn);
  openArch(art,gateway,3.58,1.05,y-.01,.70,1.10,.94,pale,trim);
  gateway.box(0,0,3.64,1.02,.043,y+1.093,trim);
  const north=edgeFacing(walls(art,gateway.rectangle(0,0,3.56,.94)),.20,-.98);
  for(const t of [.14,.30,.70,.86]){
    doorOn(art,north,t,y+.117,.235,.40,trim,shadow,'round');
    doorOn(art,north,t,y+.697,.22,.28,trim,'#63716c','round');
  }
  word(north,'SARDAR MAHAL',.50,y+.909,.026,'#877451');
  gable(art,gateway,0,0,3.72,1.06,y+1.139,.14,'#a07860','#876550',.18);
  art.path([q.at(0,-3.70),q.at(0,-2.95),q.at(0,-1.92),q.at(0,1.85)],.98,.064,'#cbb79b');

  // The verandas and perimeter masonry meet the ranges at their corners.
  yield* buildFrontage(art,[[q.at(-3.00,-2.96),q.at(-3.00,3.29),q.at(3.00,3.29),q.at(3.00,-2.94)]],masonry);
  for(const [u,v] of [[-1.08,1.55],[1.12,-1.49]]) {
    const [x,z]=q.at(u,v);
    art.grade(oval(x,z,.30,.32,14),.074,'#8b8d64');
    addDistrictTree(art,x,z,1.31,0,Math.round((u+2)*14),'oldCity');
  }
  for(const v of [-1.70,-.65,.62,1.52])for(const u of [-1.64,1.64]){
    art.glow(...q.at(u,v),y+.43,1.35,1.8);
  }
}

export function* grandHotel(art:SiteArt) {
  const q=yard(art,127.02,189.99,-2.081),y=q.grade(0,0);
  const outline:Ring=[[127.41,191.59],[128.57,190.93],[127.21,188.51],[125.37,189.56],
    [125.78,190.29],[126.46,189.91]];
  art.prism(outline,y-.12,.99,'#c8bb9f','#817868',[],'architectural');
  const front=edgeFacing(walls(art,outline),.88,-.49);
  front.panel(.012,.988,y+.063,y+.416,'#4e4c41','glass');
  front.panel(.01,.99,y+.439,y+.601,'#c6c3ac','solid',.043);
  front.panel(.02,.98,y+.632,y+.831,'#44473d','glass',.012);
  for(const t of [.19,.36,.54,.72,.88]){
    front.panel(t-.018,t+.018,y+.032,y+.455,'#9f8f77','solid',.065);
    front.panel(t-.024,t+.024,y+.111,y+.259,'#8f504d','solid',.075);
    front.ledge(t-.036,t+.038,y+.069,y+.101,.079,'#c6b599');
  }
  front.ledge(.01,.99,y+.598,y+.627,.091,'#80715c');
  front.ledge(.01,.99,y+.719,y+.741,.091,'#a1947f');
  for(let i=0;i<16;i++){
    const a=i/16,b=(i+1)/16;
    art.beam(front.point(a,y+.606,.095),front.point(b,y+.731,.095),.012,'#ad9c83');
    art.beam(front.point(a,y+.731,.097),front.point(b,y+.606,.097),.012,'#ad9c83');
  }
  word(front,'GRAND HOTEL',.54,y+.520,.039,'#ddab37',false,.061);
  word(front,'EST 1935',.17,y+.480,.017,'#82504b',false,.060);
  const side=edgeFacing(walls(art,outline),.49,.88);
  side.panel(.05,.95,y+.439,y+.594,'#b9b9a8','solid',.035);
  word(side,'GRAND HOTEL',.50,y+.518,.026,'#e0ae43',false,.049);
  word(side,'FAMILY DINING',.50,y+.457,.013,'#435f79',false,.049);
  for(const at of [.13,.31,.52,.72,.91]){
    const [x,,z]=front.point(at,y,.10);
    art.lamp(x,z,y+.432);
    art.glow(x,z,y+.357,1.13,2.35);
  }

  // The corrugated roof and the smaller gable over the long shaded veranda.
  gable(art,q,0,-.36,2.79,1.17,y+.866,.119,'#7b6b59','#615c50',.18);
  const a=front.point(.01,y+.891,.005),b=front.point(.99,y+.891,.005);
  const c=front.point(.99,y+.794,.269),d=front.point(.01,y+.794,.269);
  art.surface([a,b,c,d],'#71604e');
  art.beam(d,c,.027,'#a0856e');
  for(let i=0;i<22;i++){
    const f=(i+.5)/22;
    art.beam(front.point(f,y+.891,.010),front.point(f,y+.795,.268),.008,'#98816b');
  }
  const stepLine:Ring=[front.point(.05,0,.036),front.point(.97,0,.036)].map(([x,,z])=>[x,z]);
  const paving:Ring=[...stepLine, ...[front.point(.97,0,.18),front.point(.05,0,.18)].map(([x,,z])=>[x,z] as [number,number])];
  art.grade(paving,.038,'#a9a08c');
  art.path(stepLine,.16,.034,'#a8a292');
  yield;
}

export function* jamesStreet(art:SiteArt) {
  const outline:Ring=[[248.81,-346.09],[248.96,-348.67],[247.14,-348.77],[246.99,-346.20]];
  const q=yard(art,247.97,-347.43,-1.513),y=q.grade(0,0)+.036;
  const cream='#e0d7c2',dress='#eae4d4',blue='#65788a';
  art.prism(outline,y-.12,.978,cream,'#aba697',[],'lime-plaster');
  const faceSet=walls(art,outline),front=edgeFacing(faceSet,1,0);
  for(const face of faceSet){
    const n=face===front?5:3;
    for(const h of [.05,.494,.911])face.ledge(0,1,y+h,y+h+.039,.051,h===.494?blue:dress);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      doorOn(art,face,t,y+.077,.302,.332,dress,'#6f665a','round',face===front);
      doorOn(art,face,t,y+.554,.279,.301,dress,'#596d70','round');
      for(let l=0;l<4;l++)face.ledge(t-.082/face.length,t+.082/face.length,y+.576+l*.041,y+.586+l*.041,.053,blue);
    }
    yield;
  }
  q.box(0,.55,.88,.61,.40,y+.961,cream);
  q.box(0,.55,.98,.72,.062,y+1.348,dress);
  q.box(0,.55,.59,.53,.076,y+1.404,cream);
  const faces=walls(art,q.rectangle(0,.55,.88,.61));
  for(const face of faces){clock(art,face,.50,y+1.231,.115);face.ledge(.05,.95,y+1.292,y+1.318,.045,dress);}
  word(front,'JAMES STREET',.50,y+.877,.027,'#80605a',false,.055);
  word(front,'POLICE STATION',.50,y+.424,.018,'#766350');
  art.path([q.at(-1.19,1.07),q.at(1.19,1.07)],.24,.047,'#b9af9d');
  art.path([q.at(.14,.91),q.at(.14,1.35)],.31,.056,'#c7bcad');
  for(const u of [-.94,.96]){
    const [x,z]=q.at(u,.98);art.lamp(x,z,y+.578);art.glow(x,z,y+.39,1.37,2.25);
  }
}

export function* khazana(art:SiteArt) {
  // The heritage park condition report records an eastern entrance and vaults on all sides.
  const q=yard(art,-611.42,260.56,.482),y=q.grade(0,0)+.039;
  const plot=q.rectangle(0,0,7.60,5.92),court=q.rectangle(0,0,4.91,3.22);
  art.grade(plot,.037,'#a89e85');
  art.grade(court,.054,'#8a9165');
  const wings=[
    {u:0,v:-2.28,w:7.55,d:1.18},{u:0,v:2.26,w:7.55,d:1.19},
    {u:-3.20,v:0,w:1.20,d:3.39},{u:3.19,v:-1.19,w:1.15,d:1.08},{u:3.19,v:1.19,w:1.15,d:1.06},
  ];
  for(const {u,v,w,d} of wings){
    const ring=q.rectangle(u,v,w,d);
    art.prism(ring,y-.1,.67,'#b1a48c','#aa9f88',[],'granite');
    roofEdge(art,ring,y+.585,'#c6bba0',.061);
    const inside=edgeFacing(walls(art,ring),-u,-v),bays=Math.max(1,Math.floor(inside.length/.69));
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays;
      doorOn(art,inside,t,y+.038,Math.min(.49,inside.length/bays*.69),.405,'#c5b79d','#776c5b','pointed');
      if(i%3===1)inside.panel(t-.035,t+.035,y+.182,y+.231,'#a89d84','solid',.057);
    }
    yield;
  }
  const east=yard(art,...q.at(3.24,0),q.turn+Math.PI*.5);
  openArch(art,east,1.37,.87,y-.055,.73,.91,1.06,'#b6aa94','#d0c1a5');
  const entrance=edgeFacing(walls(art,east.rectangle(0,0,1.37,1.06)),.88,.46);
  word(entrance,'KHAZANA',.5,y+.842,.027,'#685945');
  art.path([q.at(3.93,0),q.at(3.69,0),q.at(2.55,0),q.at(-2.41,0)],.68,.069,'#c2b190');
  art.path([...court,court[0]],.26,.060,'#b2aa85');
  for(const [i,[u,v]] of [[-1.7,-.99],[-1.7,.95],[1.26,-.92],[1.28,.91]].entries()){
    addDistrictTree(art,...q.at(u,v),1.10,i%2,33+i,'oldCity');
    const level=q.grade(u,v);
    for(const j of [-1,1])q.box(u+j*.25,v,.32,.063,.052,level+.08,'#aba387');
  }
}
