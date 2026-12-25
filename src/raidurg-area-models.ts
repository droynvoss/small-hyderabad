import { edgeFacing, facadeMark, equipment, poleLight } from './hitec-facade';
import { pointInPolygon } from './geo.mjs';
import type { Ring, SiteArt } from './site-model-kit';
import { buildFrontage } from './landmark-boundaries';
import { block, bollard, curtain, footpath, glazedLevel, lettering, nightEntry, porchStrip, raisedPlanter, roof, street, type Exterior, type StreetscapeSurvey } from './streetscape-model-kit';
import type { RaidurgAreaKey } from './western-streetscape-places';
import surveyData from './raidurg-area-survey.json';

type Key = RaidurgAreaKey extends `raidurg-area:${infer Name}` ? Name : never;
type Builder = (art:SiteArt,survey:StreetscapeSurvey)=>Generator<void>;
const surveys=surveyData as unknown as Record<Key,StreetscapeSurvey>;
const blueGlass=['#477a88','#568493','#678f98','#476975','#799da3'];
const greenGlass=['#4f7573','#5e8988','#6d998f','#467473','#7fa39b'];

function forecourt(art:SiteArt,outer:Exterior,caption:string,tint:string,depth=.71,at=.50){
  const {front,axis}=outer;
  const y=nightEntry(art,front,tint,depth,.58,'#597a79',at);
  porchStrip(art,front,.14,.87,0,depth+.18,'#b2b2a5');
  if(caption)lettering(front,caption,y+.429,'#ffefd0',.052,at,depth+.012);
  for(const [i,t] of [.13,.25,.74,.86].entries()){
    const [x,,z]=front.point(t,0,depth+.08);
    if(i===0||i===3)raisedPlanter(art,x,z,axis.angle,.46,true);
    else bollard(art,x,z);
  }
  return y;
}

function roofSign(art:SiteArt,outer:Exterior,text:string,start:number,end:number,ink:string,back:string){
  const {front,top}=outer;
  const a=front.point(start,top,0),b=front.point(end,top,0);
  const y=top+.20;
  art.beam(a,[a[0],y+.09,a[2]],.028,'#626e63');
  art.beam(b,[b[0],y+.09,b[2]],.028,'#626e63');
  front.panel(start,end,y-.082,y+.081,back,'solid',.079);
  const cell=Math.min(.036,front.length*(end-start)*.94/(text.length*4));
  lettering(front,text,y,ink,cell,(start+end)/2,.087);
}

function solarBanks(art:SiteArt,outer:Exterior,cols:number,rows:number){
  const {axis,top,part}=outer;
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const u=(col+.5-cols/2)*axis.w*.70/cols,v=(row+.5-rows/2)*axis.d*.50/rows;
    const [x,z]=axis.at(u,v),w=axis.w*.61/cols,d=axis.d*.42/rows;
    const corners=[axis.at(u-w/2,v-d/2),axis.at(u+w/2,v-d/2),axis.at(u+w/2,v+d/2),axis.at(u-w/2,v+d/2)];
    if(corners.some(point=>!pointInPolygon(...point,part.p)))continue;
    art.box(x,z,w,d,.049,top+.055,'#35464f',axis.angle,'metal');
    art.box(x,z,w*.94,d*.035,.010,top+.105,'#6e8a8b',axis.angle);
    art.box(...axis.at(u-w*.13,v),w*.012,d*.95,.010,top+.105,'#8a9a93',axis.angle);
  }
}

function* lemon(art:SiteArt,{parts}:StreetscapeSurvey){
  const outer=block(art,parts[0],'#e6e0d4','#bcb7aa',[1,.03]);
  const {front,grade,top,axis}=outer;
  yield* curtain(outer,10,{band:'punched',pitch:.365,frame:'#b8b2a7',colors:['#526466','#5c7374','#728789','#5d737c']},.55,.15);
  for(const face of outer.faces){
    for(const t of [.08,.44,.50,.90]){
      face.ledge(t-.014,t+.014,grade+.46,top-.08,.044,'#d2d1c3');
    }
  }
  front.ledge(.076,.229,grade+.49,top-.042,.065,'#a9a69c');
  front.ledge(.694,.834,grade+.52,top-.044,.077,'#807b75');
  front.panel(.714,.811,grade+.61,top-.21,'#74665e','metal',.081);
  for(let level=0;level<9;level++){
    const y=grade+.79+level*(top-grade-.86)/10;
    front.panel(.738,.785,y,y+.146,'#60777b','glass',.092);
    if(level%3!==0)front.panel(.744,.779,y+.016,y+.123,'#c8b387','window-light',.099);
  }
  forecourt(art,outer,'LEMON TREE PREMIER','#d3cbb6',.34,.68);
  const other=nightEntry(art,front,'#aaa89d',.29,.28,'#597479',.18);
  lettering(front,'LEMON TREE HOTEL',other+.43,'#d5e2ba',.016,.18,.31);
  roofSign(art,outer,'LEMON TREE PREMIER',.072,.49,'#d4e5ba','#486b46');
  roofSign(art,outer,'LEMON TREE HOTEL',.55,.934,'#e3edcf','#596e4c');
  roof(art,outer,'#ded8c9');
  const [x,z]=axis.at(0,-axis.d*.13);
  const w=axis.w*.25,d=axis.d*.31;
  art.box(x,z,w+.19,d+.15,.055,top+.019,'#c4b7a2',axis.angle);
  art.box(x,z,w,d,.023,top+.075,'#3f8b9d',axis.angle,'glass');
  for(const t of [-1,1]){
    const [u,v]=axis.at(t*w*.49,-axis.d*.13);
    art.box(u,v,.040,d,.020,top+.099,'#ebe3cc',axis.angle);
  }
  const [u,v]=axis.at(axis.w*.31,axis.d*.08);
  art.box(u,v,axis.w*.14,axis.d*.46,.19,top,'#afa995',axis.angle);
  for(const t of [.18,.81]){
    const [a,,b]=front.point(t,0,.49);
    art.uplight(a,b,3.3,8.5);
  }
  const wall={masonry:'#8e8980',cap:'#bdb4a3',iron:'#4a5451',base:.16,rail:.12,pitch:.89,picketSpacing:.043};
  const boundary:Ring[]=[
    [[-935.47,-424.88],[-935.58,-426.05],[-936.57,-426.55],[-937.42,-426.68]],
    [[-938.32,-426.44],[-940.75,-426.91],[-941.38,-426.73],[-941.40,-422.34]],
    [[-941.43,-421.54],[-936.04,-420.22],[-935.29,-420.57],[-935.34,-421.77]],
    [[-935.36,-422.86],[-935.47,-423.74]],
  ];
  yield* buildFrontage(art,boundary,wall);
  const drives:Ring[]=[
    [[-935.36,-422.31],[-935.61,-422.48],[-936.02,-422.61]],
    [[-935.47,-424.28],[-936.02,-424.36]],
    [[-937.89,-426.54],[-938.03,-426.26]],
  ];
  for(const drive of drives){
    art.path(drive,.52,.038,'#a4a6a0');
    for(const [x,z] of drive.slice(0,1))poleLight(art,x-.26,z,.37);
  }
}

function* tata(art:SiteArt,{parts}:StreetscapeSurvey){
  const outer=block(art,parts[0],'#a4a59a','#868e86',[-.85,.65]);
  const {front,axis,grade,top}=outer;
  yield* curtain(outer,5,{band:'ribbon',pitch:.37,frame:'#acb1a4',colors:['#455e63','#5c7577','#637c7c','#506e77']},.43,.19);
  for(const face of outer.faces){
    if(face.length<1)continue;
    face.ledge(.032,.096,grade+.33,top+.07,.072,'#c6c5b5');
    face.ledge(.89,.961,grade+.33,top+.07,.072,'#c6c5b5');
    face.ledge(.02,.98,top-.17,top-.07,.047,'#b9bcb0');
  }
  const y=forecourt(art,outer,'TATA COMMUNICATIONS','#a5aca0',.53);
  front.panel(.18,.83,y+.51,y+.70,'#4f605d','solid',.048);
  lettering(front,'TATA COMMUNICATIONS',y+.60,'#d4e5dc',.031,.51,.055);
  roof(art,outer,'#a6ad9d',false);
  solarBanks(art,outer,5,4);
  const [x,z]=axis.at(-axis.w*.30,axis.d*.20);
  art.cylinder(x,z,.032,.55,top,'#8c9690',7,.017);
  art.beam([x-.15,top+.40,z],[x+.15,top+.40,z],.021,'#aeb2a6');
}

function* four(art:SiteArt,{parts}:StreetscapeSurvey){
  const outer=block(art,parts[0],'#596f70','#a6a797',[1,.32]);
  const {grade,top,front,axis,faces}=outer;
  for(let row=0;row<9;row++){
    const low=grade+.48+row*(top-grade-.63)/9,high=grade+.48+(row+1)*(top-grade-.63)/9;
    for(const face of faces){
      if(face.length<.37)continue;
      const [x,,z]=face.point(.5,0);
      const split=Math.abs(x-axis.x)+Math.abs(z-axis.z)*.45;
      glazedLevel(face,row,low,high,{band:'curtain',pitch:.46,
        frame:split>2.4?'#658e93':'#687f76',colors:split>2.4?blueGlass:greenGlass});
      face.panel(.018,.982,low+.029,low+.058,'#919e94','metal',.035);
    }
    if(row%2===1)yield;
  }
  for(const t of [.09,.48,.54,.90]){
    front.ledge(t-.016,t+.016,grade+.45,top+.07,.082,'#b6beb2');
  }
  const side=edgeFacing(faces,-.17,1);
  forecourt(art,outer,'4A','#95a59c',.69,.30);
  const y=nightEntry(art,side,'#9da8a0',.51,.46,'#5f8681');
  lettering(side,'4B',y+.429,'#e7ead7',.075,.50,.524);
  for(const t of [.23,.77]){
    const [x,,z]=side.point(t,0,.64);
    raisedPlanter(art,x,z,axis.angle,.66,true);
  }
  roof(art,outer,'#8f9d90',false);
  solarBanks(art,outer,7,4);
}

function* five(art:SiteArt,{parts}:StreetscapeSurvey){
  const outer=block(art,parts[0],'#b4b9af','#9ca69c',[-.7,-.4]);
  const {front,top,grade,axis}=outer;
  yield* curtain(outer,8,{band:'ribbon',pitch:.47,frame:'#a9b0a5',colors:['#517782','#618a91','#4e6f79','#6a9296']},.42,.20);
  for(const face of outer.faces){
    const width=face.length>.9?.13:.035;
    face.ledge(.035,.035+width,grade+.36,top-.08,.07,'#c1c4b6');
    face.ledge(.46,.52,grade+.41,top-.06,.069,'#b5b9ad');
  }
  const angle=Math.atan2(front.nx,front.nz);
  for(const t of [.12,.87]){
    const [x,,z]=front.point(t,0,.73);
    raisedPlanter(art,x,z,angle,.66);
    art.uplight(x,z,3.6,10);
  }
  const entry=forecourt(art,outer,'','#34536a',.67);
  // Keep the caption inside the canopy lip and clear of the projecting 4B wing.
  const center=.5+front.textDirection*.33/front.length;
  const half=.68/front.length;
  front.panel(center-half,center+half,entry+.35,entry+.51,'#30495b','solid',.678);
  lettering(front,'MINDSPACE 5A',entry+.43,'#ffefd0',.026,center,.688);
  roof(art,outer,'#b4bdb1');
  equipment(art,axis,axis.w*.20,axis.d*.13,Math.min(.8,axis.w*.23),Math.min(.62,axis.d*.21),top,.17);
}

function* pearl(art:SiteArt,{parts}:StreetscapeSurvey){
  for(const [i,part] of parts.entries()){
    const outer=block(art,part,i===2?'#a9a698':'#b98068','#b4a28e',i===0?[.24,1]:[.48,1]);
    const {front,faces,grade,top,axis}=outer;
    if(i===2){
      yield* curtain(outer,3,{band:'ribbon',pitch:.55,frame:'#b3b3a3',colors:['#65685f','#757a70']},.19,.14);
      roof(art,outer,'#b5b19e',false);
      continue;
    }
    yield* curtain(outer,6,{band:'punched',pitch:.47,frame:'#9d6f62',colors:['#587579','#4c666d','#789e9b','#506b6e']},.36,.23);
    const outerGlaze=edgeFacing(faces,i===0?1:-1,0);
    for(let row=0;row<6;row++){
      const y=grade+.50+row*(top-grade-.80)/6,step=(top-grade-.80)/6;
      for(let col=0;col<12;col++){
        const a=.17+.66*(col+.04)/12,b=.17+.66*(col+.95)/12;
        outerGlaze.panel(a,b,y+.031,y+step-.006,blueGlass[(col+row)%5],'glass',.061);
        if((col*2+row)%11===3)outerGlaze.panel(a,b,y+.054,y+step-.017,'#e5bd87','window-light',.068);
      }
      outerGlaze.ledge(.14,.86,y-.027,y+.024,.090,'#cfc7b5');
    }
    for(const face of faces){
      face.ledge(.01,.99,top-.096,top+.026,.16,'#beb8a6');
      face.ledge(.025,.975,top-.143,top-.107,.116,'#a29e8c');
    }
    forecourt(art,outer,i===0?'CYBER PEARL I':'CYBER PEARL II','#a6a293',.61);
    if(i===0){
      const t=.5+.316*front.textDirection;
      front.ledge(t-.146,t+.146,top-.35,top-.145,.123,'#eae8da');
      facadeMark(front,'CYBER PEARL',t,top-.244,front.length*.25,.116,.138,'#13565a');
    }
    roof(art,outer,'#c2b6a2',i===0);
    const [x,z]=axis.at(-axis.w*.29,axis.d*.31);
    poleLight(art,x,z,.51);
    yield;
  }
  const court:Ring=[[-940.91,-444.08],[-941.26,-445.43],[-941.25,-447.72],[-941.10,-449.59],[-940.86,-451.66]];
  footpath(art,court,'#bdb1a2');
  for(const [x,z] of [[-940.78,-445.66],[-940.85,-447.26],[-940.67,-449.92]]){
    raisedPlanter(art,x,z,.36,.38,true);
    art.uplight(x,z,2.8,6.75);
  }
}

function* avenue(art:SiteArt,{parts}:StreetscapeSurvey){
  const outer=block(art,parts[0],'#50696d','#8a9490',[-1,-.65]);
  const {top,axis,faces,grade,front}=outer;
  for(const face of faces){
    for(let row=0;row<4;row++){
      glazedLevel(face,row,grade+.18+row*.30,grade+.47+row*.30,{band:'ribbon',pitch:.50,frame:'#a0a398',colors:['#525d59','#586b68','#62726b']});
    }
    face.ledge(.03,.97,grade+1.35,grade+1.414,.063,'#b2b9ad');
  }
  yield* curtain(outer,12,{band:'curtain',pitch:.46,frame:'#8caaa9',colors:blueGlass},1.43,.16);
  for(const face of faces){
    face.ledge(.02,.045,grade+1.38,top+.07,.036,'#b1bbba');
    face.ledge(.947,.974,grade+1.38,top+.07,.036,'#b1bbba');
    face.panel(.024,.976,top-.13,top-.067,'#a1b3b1','metal',.047);
  }
  forecourt(art,outer,'L AND T NEXT AVENUE B1','#747f7d',.73);
  facadeMark(front,'LTM',.77,top-.437,1.56,.43,.078,'#ff5e4f');
  roof(art,outer,'#9aaba6');
  const [x,z]=axis.at(axis.w*.22,-axis.d*.22);
  art.box(x,z,.74,.50,.20,top,'#889c98',axis.angle);
  art.box(x,z,.88,.57,.058,top+.20,'#a7b3a9',axis.angle);
}

function* maximus(art:SiteArt,{parts}:StreetscapeSurvey){
  const outer=block(art,parts[0],'#829990','#9aa298',[-.2,1]);
  const {front,faces,top,grade}=outer;
  yield* curtain(outer,9,{band:'curtain',pitch:.42,frame:'#b3c8bc',colors:greenGlass},.42,.16);
  for(const f of faces){
    for(const t of [.14,.83]){
      f.ledge(t-.03,t+.03,grade+.40,top-.034,.11,'#d0d1c0');
      f.panel(t-.012,t+.012,grade+.49,top-.163,'#a0b8a8','metal',.126);
    }
    f.ledge(.02,.98,top-.13,top-.081,.054,'#d2d1be');
  }
  const y=forecourt(art,outer,'MAXIMUS 2A','#d1d4c8',.62);
  front.ledge(.18,.82,y+.52,y+.60,.058,'#668981');
  lettering(front,'MAXIMUS 2A',y+.563,'#e2ede2',.038,.5,.063);
  roof(art,outer,'#c9cdbf',false);
  solarBanks(art,outer,6,3);
}

function* ibis(art:SiteArt,{parts}:StreetscapeSurvey){
  const outer=block(art,parts[0],'#a9a89d','#949892',[-1,.42]);
  const {front,top,grade,axis}=outer;
  yield* curtain(outer,9,{band:'punched',pitch:.32,frame:'#747b73',colors:['#526b6b','#658282','#53696e','#607b77']},.38,.135);
  for(const face of outer.faces){
    if(face.length<.76)continue;
    for(const t of [.11,.41,.71,.91]){
      face.ledge(t-.024,t+.024,grade+.44,top-.039,.045,'#b9b9a9');
    }
  }
  forecourt(art,outer,'','#7f8880',.51);
  roof(art,outer,'#c4c1ae');
  const side=front.textDirection>0?.895:.105;
  front.ledge(side-.085,side+.085,top-1.78,top+.074,.093,'#73695f');
  facadeMark(front,'IBIS HOTEL',side,top-.24,front.length*.16,.52,.112,'#c12131');
  for(const [i,ch] of [...'HOTEL'].entries())
    facadeMark(front,ch,side,top-.65-i*.234,.137,.159,.11,'#fff0dd');
  const [x,z]=axis.at(axis.w*.18,axis.d*.13);
  art.box(x,z,.43,.50,.27,top,'#8d8e81',axis.angle);
  for(const t of [.1,.88]){
    const [u,,v]=front.point(t,0,.77);
    art.uplight(u,v,2.7,8);
  }
}

const buildings:Record<Key,Builder>={lemon,tata,four,five,pearl,avenue,maximus,ibis};
export const raidurgAreaBuilders=Object.fromEntries(Object.entries(buildings).map(([key,build])=>[
  `raidurg-area:${key}`,function* (art:SiteArt) {
    const survey=surveys[key as Key];
    yield* build(art,survey);
    yield* street(art,survey);
  }
])) as Record<RaidurgAreaKey,(art:SiteArt)=>Generator<void>>;
