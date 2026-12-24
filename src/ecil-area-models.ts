import { hospitalBadge } from './hospital-signs';
import { bus, createTerminalBuses } from './bus-models';
import { kushaigudaBays, kushaigudaBayHeading, movingKushaigudaBays } from './bus-activity';
import { ecilAreaFootprintIndex, type EcilAreaKey } from './ecil-area-places';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import data from './ecil-area-footprints.json';

export { createTerminalBuses };

type Location=keyof typeof data;
type Part={p:Ring;holes?:Ring[];height:number};
const survey=data as unknown as Record<Location,Omit<Part,'height'>[]>;
const asphalt='#90958d',walkway='#c1b49c';

function parts(key:Location):Part[] {
  return survey[key].map((part,i)=>({...part,height:ecilAreaFootprintIndex[key][i][1]}));
}

function bulk(art:SiteArt,{p,holes,height}:Part,color:string,roof:string) {
  const f=frame(p),base=art.floor(f.x,f.z),bottom=Math.min(base-.08,...p.map(([x,z])=>art.floor(x,z)-.065));
  art.prism(p,bottom,base+height-bottom,color,roof,holes);
  return {f,base,top:base+height,faces:walls(art,p)};
}

function sign(face:Wall,label:string,y:number,color='#f4e4c1',depth=.074) {
  word(face,label,.5,y,Math.min(.056,face.length*.82/(label.length*4.7)),color,false,depth,'lamp');
}

function frontage(art:SiteArt,part:Part,at:MapPoint,i:number,label?:string) {
  const shades=['#c1af99','#b4b5a4','#aa9990','#a1aaa3','#c6b6a2'];
  const {f,base,top,faces}=bulk(art,part,shades[i%shades.length],'#a9a496');
  const front=edgeFacing(faces,at[0]-f.x,at[1]-f.z);
  const levels=Math.max(1,Math.round(part.height/.35));
  const step=part.height/levels;
  for(const [side,face] of faces.entries()){
    const n=Math.max(1,Math.round(face.length/.44));
    for(let l=face===front?1:0;l<levels;l++)for(let j=0;j<n;j++){
      const a=(j+.17)/n,b=(j+.82)/n,y=base+l*step,lit=(j*7+l*17+i+side)%11===2;
      face.panel(a,b,y+.1*step,y+.80*step,lit?'#d4bc8f':'#607475',lit?'lamp':'glass');
    }
  }
  if(front.length>.64){
    const shops=Math.max(1,Math.floor(front.length/.66));
    for(let j=0;j<shops;j++){
      const a=(j+.10)/shops,b=(j+.91)/shops,partlyClosed=(j+i)%5===0;
      front.panel(a,b,base+.03,base+step*.67,partlyClosed?'#747e73':'#a5a58a',partlyClosed?'solid':'lamp',.028);
      front.ledge(a-.015,b+.015,base+step*.69,base+step*.88,.13,['#895c4d','#678178','#c5a36f','#788d8c'][(i+j)%4]);
    }
    if(label)sign(front,label,base+step+.044,'#f0deaa',.105);
    else {
      const [x,,z]=front.point(.48,0,.23);
      art.uplight(x,z,1.9,3.8);
    }
  }
  roofEdge(art,part.p,top+.025,'#b6a999');
  if(f.w>1.3&&f.d>.8)equipment(art,f,0,.2,Math.min(.54,f.w*.26),Math.min(.40,f.d*.32),top,.12);
}

const shore:Ring=[[913.62,-1019.81],[913.96,-1008.87],[930.89,-998.94],[926.92,-990.83],
  [930.89,-980.63],[929.88,-944.12],[940.97,-936.21],[944.54,-967.25],[953.15,-998.79],
  [960.54,-1008.53],[965.6,-1018.61],[962.21,-1027.04],[952.57,-1035.04],[939.04,-1037.63],[923.83,-1043.43]];
const bund:Ring=[[943.12,-935.52],[944.47,-942.72],[946.44,-953.58],[948.18,-964.16],[950.35,-974.13],
  [952.96,-985.25],[955.26,-993.32],[958.30,-1000.02],[963.31,-1008.31],[967.84,-1018.15],[966.61,-1024.07]];

function* lake(art:SiteArt) {
  const random=seededRandom(74162);
  const banks:Ring[]=[
    [[916.36,-1026.60],[921.60,-1039.52],[923.50,-1045.21],[934.60,-1041.24],[940.01,-1039.04],
      [950.56,-1037.71],[956.04,-1034.11],[951.92,-1035.10],[938.92,-1037.71],[923.87,-1043.46]],
    [[914.05,-1008.85],[922.6,-1003.93],[930.84,-998.99],[927.02,-990.88],[930.76,-980.34],
      [928.34,-976.3],[922.85,-984.86],[920.77,-992.55],[923.72,-997.74],[914.10,-1003.55],[909.96,-1010.85]],
    [[930.87,-980.38],[929.94,-961.26],[929.81,-944.01],[935.73,-939.53],[937.50,-935.51],
      [934.19,-934.76],[927.2,-942.13],[926.97,-959.97],[927.71,-974.68]],
  ];
  for(const [i,bank] of banks.entries()){
    art.grade(bank,.026,['#a4a282','#a0a181','#aba782'][i]);
    const outline=frame(bank);
    for(let j=0;j<100;j++){
      const [x,z]=outline.at((random()-.5)*outline.w,(random()-.5)*outline.d);
      if(!pointInPolygon(x,z,bank)||pointInPolygon(x,z,shore))continue;
      art.rock(x,z,.26+random()*.45,.11+random()*.14,art.floor(x,z)+.030,['#8b946e','#9da178','#afb08a'][j%3],j);
    }
    yield;
  }
  art.path([[931.21,-999.1],[937.14,-1011.05],[942.44,-1022.47],[947.34,-1033.48],[949.2,-1037.37]],.52,.086,'#a49a77');
  art.path(bund,1.35,.067,'#a59b7d');
  art.path(bund,.68,.091,walkway);
  art.lakeWalk(bund,.091);
  for(const [i,[x,z]] of shore.entries()){
    const [a,b]=shore[(i+1)%shore.length],length=Math.hypot(a-x,b-z);
    const divisions=Math.ceil(length/1.24);
    for(let j=0;j<divisions;j++){
      const t=(j+.25)/divisions,px=x+(a-x)*t,pz=z+(b-z)*t;
      const shift=.25+random()*.38,nx=(z-b)/length,nz=(a-x)/length;
      const u=px+nx*shift,v=pz+nz*shift;
      if(pointInPolygon(u,v,shore))continue;
      if(j%4===0)art.rock(u,v,.24+random()*.16,.13,art.floor(u,v)+.028,'#a6a38a',i+j);
      else if(i<6||i>10) {
        const y=art.floor(u,v)+.031;
        for(const d of [-.14,.06,.16])art.beam([u+d,y,v],[u+d*1.21,y+.18+random()*.17,v+.037],.026,
          ['#75845c','#83936b','#9a9c6c'][j%3]);
      }
    }
    yield;
  }
  for(let i=1;i<bund.length;i++){
    const [x,z]=bund[i-1],[a,b]=bund[i],length=Math.hypot(a-x,b-z);
    const nx=(b-z)/length,nz=(x-a)/length;
    const n=Math.ceil(length/1.12);
    for(let j=0;j<n;j++){
      const p=j/n,q=(j+1)/n,px=x+(a-x)*p+nx*.41,pz=z+(b-z)*p+nz*.41;
      const qx=x+(a-x)*q+nx*.41,qz=z+(b-z)*q+nz*.41;
      const y=art.floor(px,pz)+.09,y1=art.floor(qx,qz)+.09;
      art.cylinder(px,pz,.028,.26,y,'#737c6c',6);
      art.beam([px,y+.23,pz],[qx,y1+.23,qz],.026,'#737c6c');
      if(j===1||j===Math.floor(n*.64)){
        poleLight(art,px-nx*.95,pz-nz*.95,.56);
        if(i%2===0){
          const q=yard(art,px-nx*.55,pz-nz*.55,-Math.atan2(b-z,a-x));
          const base=q.grade(0,0)+.08;
          q.box(0,0,.42,.13,.068,base+.11,'#a88566');
          for(const s of [-1,1])q.box(s*.14,0,.045,.12,.12,base,'#777d70');
        }
      }
    }
    yield;
  }
  for(const [x,z] of [[913.22,-1012.2],[914.1,-1005.1],[918,-1002],[925.22,-994.1],[925.96,-986.4],
    [928.48,-972.6],[928.3,-961.24],[928.6,-951.9],[941.3,-934.22],[946.4,-944.66],[949.1,-961.2],[963.4,-1030.4]]){
    if(!pointInPolygon(x,z,shore))art.tree(x,z,1.13+random()*.57,'#72885e',true);
  }
}

function* cinema(art:SiteArt) {
  const [theatre,hotel,...nearby]=parts('cinema');
  const {f,base,top,faces}=bulk(art,theatre,'#4c5252','#949284');
  const front=edgeFacing(faces,.67,-.74),corner=edgeFacing(faces,.02,-1);
  for(const face of faces){
    for(let y=base+.21;y<top-.16;y+=.19)face.ledge(0,1,y,y+.025,.034,'#969b8f');
    face.ledge(0,1,top-.185,top-.066,.080,'#b97452');
    face.ledge(0,1,base+.41,base+.48,.08,'#bb7b55');
  }
  for(const face of new Set([front,corner])){
    const hues=['#bd8a56','#597d82','#b66f62','#96837c','#61856b','#8294a6'];
    const n=Math.max(3,Math.round(face.length/.54));
    face.panel(.04,.96,base+.53,top-.25,'#323f42','solid',.057);
    for(let i=0;i<n;i++)for(let j=0;j<2;j++){
      const a=.074+.852*i/n,b=.074+.852*(i+.90)/n,y=base+.57+j*.35;
      face.panel(a,b,y,y+.30,hues[(i+j*3)%hues.length],'lamp',.083);
      face.panel(a+(b-a)*.14,b-(b-a)*.12,y+.036,y+.069,'#e0c498','solid',.088);
      face.panel(a+(b-a)*.33,b-(b-a)*.29,y+.101,y+.225,'#d5b696','solid',.088);
    }
    face.panel(.15,.85,top-.169,top-.025,'#665e54','solid',.092);
    sign(face,'ASIAN RADHIKA',top-.118,'#f0d49a',.105);
  }
  front.ledge(.08,.92,base+.30,base+.38,.39,'#a8765f');
  front.panel(.10,.90,base+.06,base+.29,'#6b8580','glass',.06);
  sign(front,'MULTIPLEX',base+.322,'#f2ddb6',.405);
  for(const t of [.16,.47,.84]){
    const [x,,z]=front.point(t,0,.47);
    art.glow(x,z,base+.38,2.5,7.3);
  }
  roofEdge(art,theatre.p,top+.045,'#bab3a4');
  equipment(art,f,.3,0,1.33,.72,top,.20);
  frontage(art,hotel,[1046,-802],3,'SWAGATH GRAND');
  for(const [i,part] of nearby.entries()){
    frontage(art,part,[1045,-803.4],i);
    yield;
  }
}

function* hospital(art:SiteArt) {
  const [main,...surrounds]=parts('hospital');
  const {f,base,top,faces}=bulk(art,main,'#e1ded1','#b2b1a9');
  const front=edgeFacing(faces,-1,.15),levels=7,step=(top-base-.39)/levels;
  for(const [i,face] of faces.entries()){
    if(face.length<.46)continue;
    face.panel(.025,.975,base+.022,base+.40,'#374a4b','glass',.025);
    const bays=Math.max(1,Math.round(face.length/.48));
    for(let l=0;l<levels;l++){
      const y=base+.38+l*step;
      face.ledge(0,1,y,y+.10,.047,'#698f9d');
      for(let n=0;n<bays;n++){
        const a=(n+.25)/bays,b=(n+.72)/bays,lit=(n*9+l*7+i)%13<2;
        face.panel(a,b,y+.143,y+step*.89,lit?'#d4bd8a':'#586f7d',lit?'lamp':'glass',.022);
      }
    }
    if(face.length>1.3)for(const t of [.049,.955]){
      face.ledge(t-.038,t+.038,base+.34,top+.042,.067,'#688d9e');
    }
    yield;
  }
  front.ledge(.16,.83,base+.31,base+.41,.38,'#64777a');
  hospitalBadge(front,'LIFELINE TULASI',.5,base+.74,1.95,.52,.117);
  front.panel(.26,.74,base+.418,base+.48,'#ad3566','solid',.114);
  word(front,'TULASI',.5,base+.449,.01,'#fffaf1',false,.122,'lamp');
  for(const t of [.20,.50,.80]){
    const [x,,z]=front.point(t,0,.30);
    art.glow(x,z,base+.36,2.9,8.6);
  }
  equipment(art,f,0,.27,1.52,.89,top,.25);
  roofEdge(art,main.p,top+.068,'#6d909e');
  for(const [i,p] of surrounds.entries())frontage(art,p,[1122,-778.5],i+2);
}

function stationShelter(art:SiteArt,center:MapPoint,turn:number,length:number,width:number,title?:string) {
  const q=yard(art,...center,turn),base=q.grade(0,0);
  art.grade(q.rectangle(0,0,length,width),.111,'#c0b6a5');
  const n=Math.ceil(length/1.09),rib='#8b9b94';
  for(let i=0;i<=n;i++){
    const u=(i/n-.5)*(length-.17);
    for(const side of [-1,1]){
      q.box(u,side*(width*.5-.13),.09,.09,.50,base+.10,'#9c705d');
      q.box(u,side*(width*.5-.13),.12,.12,.16,base+.10,'#865b4c');
    }
    if(i%2===0){
      q.box(u,0,.13,.15,.032,base+.57,'#f4e0b7','lamp');
      art.glow(...q.at(u,0),base+.57,2.15,6.8);
    }
  }
  q.box(0,0,length+.14,width+.14,.085,base+.61,'#9ca7a1');
  for(let i=0;i<Math.floor(length/.29);i++)q.box(-length*.46+i*.29,0,.025,width+.08,.02,base+.695,rib);
  for(const s of [-1,1])art.path([q.at(-length*.5,s*width*.47),q.at(length*.5,s*width*.47)],.031,.127,'#dcca91');
  if(title){
    const face=edgeFacing(walls(art,q.rectangle(0,0,length,width+.16)),-.39,-.94);
    face.panel(.05,.95,base+.54,base+.71,'#687b71','solid',.045);
    sign(face,title,base+.594,'#eee0b9',.055);
  }
}

function* junction(art:SiteArt) {
  const [headhouse,...shops]=parts('junction');
  art.grade([[1107.59,-750.25],[1116.6,-756.5],[1118.99,-751.85],[1117.93,-750.06],[1111.65,-748.17]],.058,asphalt);
  const f=frame(headhouse.p);
  stationShelter(art,[f.x,f.z],-f.angle,Math.max(f.w,2.9),Math.max(f.d,1.16),'ECIL BUS TERMINAL');
  stationShelter(art,[1116.21,-752.29],-f.angle,3.78,1.15);
  bus(art,1115.05,-750.46,-.67,1);
  bus(art,1117.22,-751.04,-.67,0);
  bus(art,1112.71,-749.53,-.55,1);
  for(const [i,shop] of shops.entries()){
    frontage(art,shop,[1124.2,-762.1],i+1);
    yield;
  }
  art.grade(oval(1124.65,-761.96,.67,.69,28),.072,'#879675');
  const rim=oval(1124.65,-761.96,.70,.72,28);
  art.path([...rim,rim[0]],.090,.104,'#c9beaa');
  for(const [x,z] of [[1124.45,-761.95],[1124.86,-761.98]])art.rock(x,z,.16,.12,art.floor(x,z)+.074,'#91a17a');
  for(const [x,z] of [[1122.62,-764.14],[1125.97,-759.94],[1118.40,-755.33],[1110.04,-752.74],[1120.45,-757.46]]){
    poleLight(art,x,z,.68);
  }
}

function* depot(art:SiteArt) {
  const loop:Ring=[[1068.26,-703.58],[1069.90,-703.63],[1073.51,-706.26],[1075.56,-705.83],[1077.43,-702.99],
    [1077.78,-699.94],[1076.62,-698.31],[1070.39,-695.90],[1068.87,-696.24],[1068.42,-699.91]];
  art.grade(loop,.068,asphalt);
  const spillover:Ring=[[1064.91,-708.05],[1068.81,-713.90],[1072.12,-712.05],[1068.92,-706.31]];
  art.grade(spillover,.056,'#b6aa8e');
  art.grade([[1078.4,-713.68],[1087.63,-717.06],[1090.13,-710.95],[1080.64,-707.49]],.032,'#939b70');
  art.path([[1063.01,-708.09],[1064.48,-707.19],[1068.21,-703.76],[1068.4,-699.90],[1069,-696.29]],.58,.082,'#a4a79a');
  const q=yard(art,1071.18,-706.10,-.93),base=q.grade(0,0);
  const shed=q.rectangle(0,0,4.52,2.11);
  art.grade(shed,.114,'#b4b1a2');
  for(const u of [-2.14,-1.32,-.49,.34,1.17,2.0]){
    for(const v of [-.97,.97])q.box(u,v,.105,.11,.66,base+.09,'#777f73');
    q.box(u,0,.16,.14,.041,base+.67,'#fae6be','lamp');
  }
  art.prism(shed,base+.72,.090,'#8d9690','#9ca4a0');
  for(let i=0;i<25;i++)q.box(-2.16+i*.18,0,.019,2.11,.014,base+.812,'#777f79');
  const front=edgeFacing(walls(art,shed),.17,.99);
  front.panel(.07,.93,base+.63,base+.81,'#6a8475','solid',.061);
  sign(front,'KUSHAIGUDA DEPOT',base+.713,'#f0e1bc',.072);
  for(const u of [-1.58,-.54,.57,1.65])art.glow(...q.at(u,.78),base+.61,2.8,6.6);
  const [shedOffice,serviceHut]=parts('depot').slice(3);
  for(const [i,p] of [serviceHut,shedOffice].entries())frontage(art,p,[1068.2,-701.65],i+1);
  yield;
  for(const [i,p] of kushaigudaBays.entries()){
    const bay=yard(art,...p,kushaigudaBayHeading);
    for(const side of [-1,1])art.path([bay.at(-.59,side*.225),bay.at(.59,side*.225)],.023,.124,'#ded1a5');
    if(!movingKushaigudaBays.includes(i))bus(art,...p,kushaigudaBayHeading,i%3===0?0:1);
  }
  for(let i=0;i<5;i++)bus(art,1069.25+i*.42,-710.46-i*.52,-.94,i%2?0:1);
  for(const [x,z] of [[1067.7,-704.58],[1075.4,-705.55],[1076.3,-701.62],[1072.36,-697.28],[1069.02,-698.35],
    [1068.74,-707.4],[1073.78,-707.53]])poleLight(art,x,z,.81);
  for(const [x,z] of [[1076.11,-702.7],[1075.67,-701.3],[1074.69,-699.90],[1073.83,-698.96]])art.tree(x,z,.71,'#70845d');
  for(const [i,[x,z]] of [[1064.91,-708.36],[1066.31,-710.1],[1067.18,-711.45],[1068.41,-713.63],
    [1072.78,-711.95],[1073.56,-711.40],[1074.21,-710.59],[1076.63,-706.31],[1077.38,-705.46],
    [1078.25,-704.71],[1079.12,-703.96],[1079.4,-702.12],[1078.94,-700.67],[1077.62,-698.18],
    [1075.94,-697.14],[1074.37,-696.25],[1072.71,-695.37],[1070.78,-694.65]].entries()){
    art.tree(x,z,.82+i%4*.24,i%3?'#738763':'#69805d',i%6===0);
  }
}

function* auditorium(art:SiteArt) {
  const [nalanda,...annexes]=parts('auditorium');
  const {f,base,top,faces}=bulk(art,nalanda,'#c7c5b3','#b5b2aa');
  const front=edgeFacing(faces,-1,.06);
  for(const face of faces){
    if(face.length<.44)continue;
    face.ledge(0,1,top-.145,top-.074,.056,'#9eaa9d');
    const bays=Math.max(1,Math.round(face.length/.48));
    for(let i=0;i<bays;i++){
      const a=(i+.20)/bays,b=(i+.82)/bays,lit=i%6===2;
      face.panel(a,b,base+.16,top-.21,lit?'#cdb88d':'#637d77',lit?'lamp':'glass',.032);
    }
  }
  front.ledge(.23,.76,base+.48,base+.570,.36,'#b5b6ac');
  front.panel(.24,.75,base+.21,base+.48,'#586e6a','glass',.067);
  sign(front,'NALANDA COMPLEX',base+.59,'#e9d9a9',.091);
  for(const t of [.23,.76]){
    const [x,,z]=front.point(t,0,.28);
    art.cylinder(x,z,.045,Math.max(.16,base+.50-art.floor(x,z)),art.floor(x,z),'#a6ada1',8);
    art.uplight(x,z,3.2,8);
  }
  equipment(art,f,-.24,-.21,1.02,.67,top,.17);
  roofEdge(art,nalanda.p,top+.035,'#c1bdad');
  art.grade([[1232.26,-741.36],[1236.30,-740.96],[1236.11,-738.15],[1231.95,-738.45]],.045,'#85936b');
  art.path([[1231.0,-742.5],[1231.03,-739.42],[1230.82,-737.04]],.40,.077,walkway);
  for(const [i,p] of annexes.entries()){
    frontage(art,p,[1231.0,-741.5],i+2);
    yield;
  }
  for(const [x,z] of [[1232.8,-740.2],[1234.12,-739.23],[1235.23,-738.76],[1227.61,-741.8],[1229.8,-744.75]]){
    if(!pointInPolygon(x,z,nalanda.p))art.tree(x,z,1.02,'#75895f',true);
  }
  for(const [x,z] of [[1231.34,-742.67],[1231.44,-739.32],[1234.6,-738.28]])poleLight(art,x,z,.58);
}

const corridor:Ring=[[1003,-821.5],[1021.46,-814.94],[1033.91,-809.02],[1047.02,-803.74],[1053.99,-800.99],
  [1076.83,-799.17],[1085,-797.16],[1089.87,-791.06],[1095.13,-780.49],[1102.91,-770.93],
  [1106.82,-768.49],[1112.92,-766.11],[1123.82,-763.29]];

function* streets(art:SiteArt) {
  for(const [i,p] of parts('corridor').entries()){
    const f=frame(p.p);
    const nearest=corridor.reduce((a,b)=>Math.hypot(f.x-a[0],f.z-a[1])<Math.hypot(f.x-b[0],f.z-b[1])?a:b);
    frontage(art,p,nearest,i);
    if(i%4===0)yield;
  }
  for(const [x,z] of [[1013.40,-816.10],[1023.94,-812.49],[1031.55,-809.1],[1040.03,-804.94],
    [1056.59,-802.30],[1065.5,-800.95],[1076.3,-800.05],[1083.76,-798.3],[1088.13,-795.7],[1092.42,-787.2],
    [1096.18,-779.48],[1100.86,-774.4],[1105.37,-772.30],[1113.8,-767.3],[1120.15,-764.59]]){
    poleLight(art,x,z,.64);
  }
}

export const ecilAreaBuilders:Record<EcilAreaKey,(art:SiteArt)=>Generator>={
  'ecil-area:lake':lake,'ecil-area:cinema':cinema,'ecil-area:hospital':hospital,
  'ecil-area:junction':junction,'ecil-area:depot':depot,'ecil-area:auditorium':auditorium,'ecil-area:corridor':streets,
};
