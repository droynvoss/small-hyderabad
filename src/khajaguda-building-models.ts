import { poleLight, walls } from './hitec-facade';
import { flutedColumn, wideSteps, yard, type Yard } from './heritage-district-kit';
import { middle, oval, type Ring, type SiteArt } from './site-model-kit';
import { along, bench, litWalk, walk } from './southeast-art';
import { block, curtain, lettering, nightEntry, porchStrip, roof, type StreetscapePart } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';
import { hillShrineGrounds, type KhajagudaBuildingKey } from './khajaguda-building-places';
import raw from './khajaguda-building-survey.json';

type Part = StreetscapePart & { floors:number; kind?:string };
type Palette = { wall:string; roof:string; trim:string; accent:string; panes:string[] };
const survey=raw as unknown as Record<keyof typeof raw,Part[]>;
const palettes={
  lanco:{wall:'#d4c7b0',roof:'#ded3bb',trim:'#e3d8bd',accent:'#ac9479',panes:['#586c6a','#68807e','#718785']},
  zenon:{wall:'#d5d4cc',roof:'#dedcd1',trim:'#e6e2d5',accent:'#a8665e',panes:['#687574','#52666d','#788482']},
  ubuntu:{wall:'#a4aaa2',roof:'#c5c4b5',trim:'#d0cfc0',accent:'#897461',panes:['#586360','#75807b','#50666c']},
  elixir:{wall:'#d4c3a9',roof:'#c9baa0',trim:'#e3d2b6',accent:'#a48b74',panes:['#617574','#6c807d','#7d8c80']},
} satisfies Record<string,Palette>;
const granite='#9b8b7a';

function *residence(art:SiteArt,part:Part,p:Palette,index:number,podium=.32) {
  const exterior=block(art,part,p.wall,p.roof,[.68,.76]);
  const {top,grade,front,faces}=exterior;
  const step=(top-grade-podium-.16)/part.floors;
  for(const [side,face] of faces.entries()){
    if(face.length>.51){
      const stripWidth=Math.min(.18,.21/face.length);
      const u=side%3===0?.09:.83;
      face.panel(u,u+stripWidth,grade+.024,top-.086,p.accent,'solid',.035);
    }
  }
  for(let level=0;level<part.floors;level++){
    const low=grade+podium+step*level;
    for(const [side,face] of faces.entries()){
      if(face.length<.25)continue;
      const bays=Math.min(5,Math.max(1,Math.round(face.length/.7)));
      const hasSlab=face.length>.66&&(side+index)%4!==2;
      const slab=hasSlab?Math.min(.16,face.length*.10):.012;
      for(let bay=0;bay<bays;bay++){
        const seed=53*index+11*side+13*level+7*bay;
        const a=(bay+.12)/bays,b=(bay+.86)/bays;
        face.panel(a,b,low+step*.14,low+step*.86,p.panes[seed%p.panes.length],'glass',.019);
        if(seed%17===0||seed%23===3)
          face.panel(a+.020/bays,b-.020/bays,low+step*.21,low+step*.81,'#e7b779','window-light',.027);
        if(hasSlab){
          face.ledge(a-.035/bays,b+.036/bays,low-.025,low+.014,slab,p.trim);
          face.panel(a-.023/bays,b+.023/bays,low+.023,low+step*.27,'#81928c','glass',slab+.004);
          face.panel(a-.023/bays,b+.023/bays,low+step*.26,low+step*.29,p.trim,'metal',slab+.006);
        }
      }
      if(!hasSlab&&part.floors>4)face.panel(.019,.98,low,low+.028,p.trim,'solid',.03);
    }
    if(level%5===4)yield;
  }
  roof(art,exterior,p.trim);
  if(part.floors<=4){
    const {axis}=exterior,q=yard(art,...middle(part.p),-axis.angle);
    q.box(0,0,Math.min(axis.w*.46,.62),Math.min(axis.d*.55,.53),.19,top,'#ae9c81');
    q.box(0,0,Math.min(axis.w*.51,.69),Math.min(axis.d*.59,.57),.045,top+.19,p.trim);
    if(index%4===0)nightEntry(art,front,p.trim,.18,.78);
    else front.panel(.28,.75,grade+.055,grade+.28,'#a99070','glass',.034);
  }else{
    nightEntry(art,front,p.trim,.30,.70);
    const [x,z]=middle(part.p);
    const {axis}=exterior,q=yard(art,x,z,-axis.angle);
    if(axis.w>1.3&&axis.d>.7){
      q.box(0,0,axis.w*.25,axis.d*.37,.26,top,'#b8b3a5');
      q.box(0,0,axis.w*.28,axis.d*.41,.043,top+.26,p.trim);
    }
  }
}

function shrineTerrace(art:SiteArt,q:Yard,w:number,d:number) {
  const floor=q.rectangle(0,0,w,d),levels=floor.map(p=>art.floor(...p));
  const y=Math.max(...levels,q.grade(0,0))+.11,base=Math.min(...levels)-.067;
  art.prism(floor,base,y-base,'#9f927f','#c3b598');
  return y;
}

function *temple(art:SiteArt) {
  const q=yard(art,...hillShrineGrounds[0],-.22),y=shrineTerrace(art,q,2.78,2.05);
  const entrance=walls(art,q.rectangle(0,-.10,1.54,.66));
  q.box(0,-.10,1.54,.66,.58,y,'#d0a670');
  const front=entrance[2];
  front.panel(.34,.66,y+.023,y+.50,'#413d31','glass',.024);
  for(const u of [.13,.82]){
    front.panel(u-.065,u+.063,y+.12,y+.42,'#6c9b9d','solid',.023);
    front.ledge(u-.080,u+.078,y+.075,y+.107,.045,'#bd7660');
  }
  front.ledge(.025,.975,y+.47,y+.53,.115,'#b58055');
  for(const u of [-.48,.48]){
    flutedColumn(art,...q.at(u,.30),y,.54,.045,'#d5b982','#bf875f');
  }
  for(const u of [-1,1])art.rock(...q.at(u,-.36),.64,.73,y-.052,'#94857a',u*.31);
  art.rock(...q.at(0,-.33),1.39,1.04,y+.54,granite,.17);
  art.rock(...q.at(.34,-.40),.64,.57,y+1.57,'#988573',-.23);
  art.rock(...q.at(-.55,-.47),.52,.53,y+1.57,'#a29282',.39);
  for(const [height,v,width] of [[.78,.47,1.49],[1.81,-.12,1.31]]){
    for(let i=0;i<11;i++){
      const x=(i/10-.5)*width;
      art.beam(q.point(x,v,y+height-.12),q.point(x+.032,v-.016,y+height+.16),.035,i%2?'#e7dec8':'#a15c51',.015);
    }
  }
  q.box(0,.422,.24,.018,.20,y+.434,'#646251');
  for(const u of [-1,1])art.beam(q.point(.078*u,.437,y+.602),q.point(.035*u,.437,y+.48),.016,'#e3b674');
  q.box(0,.438,.021,.018,.12,y+.481,'#ffe3a5', 'lamp');
  art.glow(...q.at(0,.52),y+.58,2.2,5.4);
  const foot=Math.min(y-.10,q.grade(0,1.70)+.052);
  wideSteps(art,q,0,1.70,1.10,y-foot,.86,foot,'#b29e80',8);
  const steps:Ring=[[-1087.71,-54.05],[-1086.12,-53.48],[-1084.9,-52.22],q.at(0,1.73)];
  walk(art,steps,.31,'#b6a085',.089);
  const [x,z]=q.at(.92,.81);
  art.lamp(x,z,y+.25);
  yield;
  for(const part of survey.temple.slice(1)){
    const wing=block(art,part,'#c5b39b','#aaa18b',[.25,1]);
    roof(art,wing,'#bcb398',false);
    nightEntry(art,wing.front,'#c0ae8e',.18,.65);
  }
}

function *cave(art:SiteArt) {
  const q=yard(art,...hillShrineGrounds[1],.66),y=shrineTerrace(art,q,1.42,1.10);
  art.rock(...q.at(-.59,-.2),.54,.62,y-.08,'#948678',-.22);
  art.rock(...q.at(.54,-.19),.54,.70,y-.08,'#a19383',.21);
  art.rock(...q.at(-.17,-.48),.59,.50,y+.37,'#8e8076',.66);
  art.rock(...q.at(.04,-.21),.58,.31,y+.57,'#a08d7c',.16);
  for(const u of [-.33,.33]){
    q.box(u,.26,.26,.154,.49,y,'#c1baa3');
    q.box(u,.35,.270,.033,.032,y+.46,'#e0d8bc');
  }
  q.box(0,.243,.405,.173,.09,y+.399,'#b3aa93');
  q.box(0,.231,.392,.014,.388,y+.022,'#393a31');
  for(const u of [-.143,-.072,0,.072,.143])q.box(u,.249,.014,.020,.36,y+.026,'#72796d');
  q.box(0,.26,.390,.018,.017,y+.22,'#72796d');
  q.box(0,.40,.78,.17,.035,y+.012,'#cbbda4');
  const path:Ring=[[-1076.5,-52.51],[-1075.24,-51.62],q.at(.10,.81),q.at(0,.48)];
  walk(art,path,.23,'#ad9b81',.092);
  art.lamp(...q.at(-.35,.37),y+.46);
  yield;
}

function *dargah(art:SiteArt) {
  const q=yard(art,...hillShrineGrounds[2],.38),y=shrineTerrace(art,q,2.49,1.76);
  const ring=q.rectangle(0,0,2.45,1.73);
  for(const [i,face] of walls(art,ring).entries()){
    if(i===2){
      face.ledge(0,.37,y,y+.23,.06,'#c3bdab');
      face.ledge(.64,1,y,y+.23,.06,'#c3bdab');
    }else face.ledge(0,1,y,y+.24,.061,'#cbc0a5');
  }
  for(const [x,z] of ring){
    art.cylinder(x,z,.10,.31,y,'#cfc7b1',8);
    art.dome(x,z,.092,.062,y+.31,'#b7af95',false);
  }
  q.box(0,-.08,1.03,.49,.08,y+.035,'#ddceb0');
  q.box(0,-.08,.88,.38,.18,y+.10,'#596f57');
  q.box(0,-.08,.75,.33,.036,y+.28,'#68815b');
  for(const x of [-.30,-.15,.10,.23,.32]){
    q.box(x,-.08,.035,.32,.011,y+.316,'#cbb17c');
  }
  const foot=Math.min(y-.095,q.grade(0,1.3)+.062);
  wideSteps(art,q,0,1.30,.73,y-foot,.58,foot,'#b4a48c',5);
  const [x,z]=q.at(-.47,.78);
  art.cylinder(x,z,.023,.68,y,'#666d60',8);
  art.surface([q.point(-.47,.78,y+.65),q.point(-.13,.78,y+.59),q.point(-.47,.78,y+.49)],'#8e694c');
  art.lamp(...q.at(.91,.70),y+.27);
  art.lamp(...q.at(-.97,-.56),y+.25);
  for(const part of survey.dargah){
    if(part.kind!=='annex')continue;
    const shelter=block(art,part,'#bab39f','#c3bba6',[0,1]);
    roof(art,shelter,'#c5bca4',false);
    nightEntry(art,shelter.front,'#bcb59d',.12,.62);
  }
  yield;
}

function *techridge(art:SiteArt) {
  for(const [index,part] of survey.techridge.entries()){
    const color=index===0?'#718283':index===1?'#64777e':'#a6ada5';
    const building=block(art,part,color,'#c5c4b6',[.68,.83]);
    yield* curtain(building,part.floors,{band:part.kind==='hall'?'ribbon':'curtain',pitch:.54,
      colors:index===0?['#627d83','#739093','#526e75','#617b83']:['#5e7784','#68818d','#4b6674'],frame:'#9ba6a1'},.31,.17);
    for(const face of building.faces){
      if(face.length<1.24)continue;
      for(const t of [.07,.29,.53,.76,.94]){
        face.ledge(t-.009,t+.009,building.grade+.14,building.top-.07,.095,index===0?'#a0a9a2':'#9da9aa');
      }
      face.ledge(0,1,building.top-.17,building.top-.049,.095,'#c0c2b4');
    }
    roof(art,building,'#c8c6b6');
    const {front,top,grade}=building;
    const sign=index===0?'DIVYASREE TECHRIDGE':index===1?'SUTHERLAND':'TECHRIDGE';
    lettering(front,sign,top-.19,'#e9e3cf',.037);
    nightEntry(art,front,'#abb1a7',.44,.52);
    porchStrip(art,front,.20,.8,.062,.75,'#b9b4a2');
    const [x,,z]=front.point(.57,grade,.62);
    poleLight(art,x,z,.58);
    yield;
  }
}

function *oakridge(art:SiteArt) {
  for(const [index,part] of survey.oakridge.entries()){
    const school=block(art,part,'#d5c4ae','#ded9c9',[.82,.47]);
    yield* curtain(school,part.floors,{band:'punched',pitch:.38,colors:['#627d7d','#748a84','#778d89'],frame:'#c5b7a0'},.23,.10);
    roof(art,school,'#dbceba');
    nightEntry(art,school.front,'#d2c6af',index===0?.34:.20,.74);
    if(index!==0)continue;
    const {front,grade,top}=school;
    const [x,,z]=front.point(.48,grade,.17);
    const q=yard(art,x,z,Math.atan2(-front.nx,front.nz));
    const facade=oval(x,z,.71,.43,18,-q.turn);
    art.prism(facade,grade+.18,top-grade-.22,'#69817e','#c8bda8');
    const rotunda=walls(art,facade);
    for(const face of rotunda){
      for(let level=0;level<4;level++){
        const y=grade+.26+level*.41;
        face.panel(.085,.93,y,y+.32,level%2?'#6c8583':'#567778','glass',.017);
        if(level===1&&face.nx>.15)face.panel(.25,.66,y+.035,y+.26,'#e2b675','window-light',.02);
        face.ledge(.02,1,y+.323,y+.355,.044,'#ded4c0');
      }
    }
    q.box(0,.42,1.78,.52,.067,grade+.49,'#ded2be');
    for(const u of [-.59,.59])q.box(u,.52,.038,.039,.51,grade-.014,'#c8bcaa');
    lettering(front,'OAKRIDGE',top-.24,'#596f81',.036,.40,.034,false);
    art.glow(...q.at(0,.54),grade+.46,3.2,5.5);
    yield;
  }
  const field=yard(art,-1072.98,-171.65,-.101);
  art.grade(field.rectangle(0,0,5.30,8.93),.089,'#758e63');
  for(let i=-4;i<=4;i++)art.grade(field.rectangle(0,i*.97,5.17,.93),.094,i%2===0?'#7c9666':'#6f885e');
  for(const x of [-2.48,2.48]){
    art.path([field.at(x,-4.18),field.at(x,4.18)],.025,.101,'#d2d7b9');
  }
  for(const z of [-4.18,0,4.18])art.path([field.at(-2.48,z),field.at(2.48,z)],.028,.101,'#d2d7b9');
  const walkline:Ring=[[-1078.0,-170.2],[-1077.6,-164.3],[-1076.87,-162.37],[-1076.78,-160.50]];
  walk(art,walkline,.34,'#bcb097',.084);
  litWalk(art,walkline,3.10,.22);
  for(const p of [[-1069.87,-173.06],[-1076.81,-174.16],[-1076.46,-166.4]] as MapPoint[])poleLight(art,...p,.87);
  yield;
}

function *elixir(art:SiteArt) {
  for(const [i,part] of survey.elixir.entries()){
    yield* residence(art,part,palettes.elixir,i,.11);
    if(i%3===2)yield;
  }
  const routes:Ring[]=[
    [[-1157.87,-83.8],[-1158.21,-79.68],[-1159.18,-76.35],[-1158.87,-72.18],[-1157.35,-68.02]],
    [[-1153.01,-74.93],[-1149.13,-74.10],[-1145.54,-73.39],[-1142.80,-72.64]],
    [[-1150.1,-64.55],[-1145.6,-63.15],[-1140.2,-61.95],[-1135.69,-61.52]],
  ];
  for(const [i,route] of routes.entries())litWalk(art,route,3.65,i===1?-.31:.30);
  yield;
}

function *lanco(art:SiteArt) {
  for(const [i,part] of survey.lanco.entries()){
    if(part.kind==='club'){
      const club=block(art,part,'#bba992','#c8c4ae',[.24,.95]);
      yield* curtain(club,part.floors,{band:'ribbon',pitch:.44,colors:['#708580','#506f75','#879490'],frame:'#b0a38e'},.27);
      roof(art,club,'#d3c8ad');
      lettering(club.front,'CLUB ZEUS',club.top-.22,'#ede1bb',.033);
      nightEntry(art,club.front,'#c5b494',.46,.70);
    }else yield* residence(art,part,palettes.lanco,i);
    yield;
  }
  const route:Ring=[[-950.70,-55.7],[-948.6,-55.84],[-946.2,-56.37],[-944.7,-55.83],[-941.9,-55.77],[-938.3,-56.30]];
  walk(art,route,.32,'#b6ab91',.083);
  litWalk(art,route,3.3,-.32);
  along(route,2.9,([x,z],a)=>bench(art,x+Math.sin(a)*.37,z-Math.cos(a)*.37,a));
  yield;
}

function skyDeck(art:SiteArt,a:MapPoint,b:MapPoint,y:number) {
  const turn=Math.atan2(b[1]-a[1],b[0]-a[0]),length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const q=yard(art,(a[0]+b[0])/2,(a[1]+b[1])/2,turn);
  q.box(0,0,length,1.12,.143,y,'#c1c1b5');
  q.box(0,0,length,1.02,.030,y+.143,'#a19f8c');
  for(const v of [-.52,.52]){
    q.box(0,v,length,.024,.135,y+.173,'#788d85','glass');
    q.box(0,v,length,.028,.022,y+.308,'#ded0b3');
    for(let i=1;i<=6;i++){
      const u=length*(i/7-.5);
      q.box(u,v,.037,.035,.14,y+.17,'#a8a99b');
      q.box(u,v,.043,.033,.024,y+.19,'#f0c78a','lamp');
    }
  }
}

function *ubuntu(art:SiteArt) {
  const parts=survey.ubuntu,centers=parts.map(part=>middle(part.p));
  const deck=Math.max(...centers.map(center=>art.floor(...center)))+12.0;
  for(const [i,part] of parts.entries()){
    const [x,z]=centers[i],floor=art.floor(x,z);
    yield* residence(art,{...part,h:deck-floor},palettes.ubuntu,i,.42);
    const q=yard(art,x,z,.47);
    for(const u of [-1.43,1.43]){
      q.box(u,0,.87,1.38,.07,deck+.052,'#889370');
      for(const v of [-.48,.45]){
        q.box(u,v,.53,.14,.106,deck+.105,'#c1af90');
        for(const du of [-.18,0,.18])
          art.rock(...q.at(u+du,v),.12,.12,deck+.17,'#697f5f',i+du);
      }
    }
    if(i>0)skyDeck(art,centers[i-1],centers[i],deck-.090);
    yield;
  }
  const entry:Ring=[[-1074.78,-25.35],[-1076.15,-25.85],[-1078.42,-26.95]];
  const forecourt:Ring=[[-1076.33,-28.64],[-1074.73,-27.78],[-1075.95,-24.35],[-1077.28,-21.59],
    [-1079.33,-17.93],[-1080.62,-18.53],[-1079.85,-21.84],[-1078.40,-24.35]];
  art.grade(forecourt,.071,'#b6ac97');
  walk(art,entry,.47,'#b6a992',.094);
  litWalk(art,entry,1.9,.37);
  for(const p of [[-1078.4,-20.1],[-1081.07,-15.4],[-1076.5,-22.7]] as MapPoint[])poleLight(art,...p,.69);
  yield;
}

function *zenon(art:SiteArt) {
  for(const [i,part] of survey.zenon.entries()){
    if(part.kind==='club'){
      const club=block(art,part,'#c7bdb0','#cbc6b8',[1,.45]);
      yield* curtain(club,part.floors,{band:'curtain',pitch:.50,colors:['#748b83','#59787b','#687f84'],frame:'#b4b3a6'});
      roof(art,club,'#d7cabb');
      const grade=nightEntry(art,club.front,'#d1c1ac');
      lettering(club.front,'APARNA ZENON',grade+.59,'#f0e8d8',.031);
    }else yield* residence(art,part,palettes.zenon,i,.35);
    yield;
  }
  const routes:Ring[]=[
    [[-1126.55,-29.6],[-1126.40,-24.82],[-1126.36,-19.81],[-1126.28,-16.73]],
    [[-1127.1,-9.56],[-1127.0,-5.20],[-1126.64,-.05],[-1126.45,3.74],[-1126.00,6.23]],
  ];
  for(const route of routes){
    walk(art,route,.44,'#a8a690',.091);
    litWalk(art,route,3.2,.56);
  }
  for(const [x,z] of [[-1127.94,-25.35],[-1128.14,-19.5],[-1127.71,-7.52],[-1127.67,-2.03],[-1125.6,6.47]])
    art.tree(x,z,.79,'#7a8c67',true);
  yield;
}

export const khajagudaBuildingBuilders:Record<KhajagudaBuildingKey,(art:SiteArt)=>Generator>={
  'khajaguda-building:temple':temple,
  'khajaguda-building:cave':cave,
  'khajaguda-building:dargah':dargah,
  'khajaguda-building:techridge':techridge,
  'khajaguda-building:oakridge':oakridge,
  'khajaguda-building:elixir':elixir,
  'khajaguda-building:lanco':lanco,
  'khajaguda-building:ubuntu':ubuntu,
  'khajaguda-building:zenon':zenon,
};
