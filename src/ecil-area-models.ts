import { eastParadeFront } from './east-parade-models';
import { panjaguttaFront } from './panjagutta-row-models';
import { northFrontage } from './north-frontage';
import { eastHighStreet } from './east-high-street';
import { southIndiaStore } from './south-india-front';
import { hospitalBadge } from './hospital-signs';
import { bus, createTerminalBuses } from './bus-models';
import { kushaigudaBays, kushaigudaBayHeading, movingKushaigudaBays } from './bus-activity';
import { ecilAreaFootprintIndex, type EcilAreaKey } from './ecil-area-places';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { edgeFacing, equipment, facadeMark, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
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
  frontage(art,hotel,[1047.8,-802],3,'PARIVAAR');
  for(const [i,part] of nearby.entries()){
    if(i===2)frontage(art,part,[1050,-803.4],i,'SWAGATH GRAND');
    else frontage(art,part,[1045,-803.4],i);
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

// Named shop footprints on opposite sides of the A. S. Rao Nagar high street.
// Positive local depth always faces the divided road, including its angled junction.
const showrooms={
  croma:{edge:0,width:1.78,depth:2.12,apron:.976,paint:'#233938',cladding:'#7d918d',floors:2},
  pantaloons:{edge:2,width:1.70,depth:1.77,apron:.454,paint:'#00898f',cladding:'#ded3bb',floors:3},
  trends:{edge:0,width:1.86,depth:1.31,apron:1.22,paint:'#223455',cladding:'#b6a28c',floors:3},
};

function* showroom(art:SiteArt,key:keyof typeof showrooms){
  const {edge,width,depth,apron,paint,cladding,floors}=showrooms[key],part=parts(key)[0];
  const [ax,az]=part.p[edge],[bx,bz]=part.p[edge+1];
  const q=yard(art,(ax+bx)*.5,(az+bz)*.5,Math.atan2(bz-az,bx-ax));
  const half=width*.5,glass='#42616b',trim='#deddd4',lit='#e3bc80';
  const {base,top,faces}=bulk(art,part,cladding,'#c0bbaa'),front=faces[edge];
  const signHeight=key==='croma'?.358:.287,storey=(part.height-signHeight-.126)/floors;
  for(const face of faces){
    if(face===front)continue;
    face.ledge(0,1,top-.091,top-.039,.025,trim);
    for(let level=0;level<floors;level++){
      const y=base+.16+storey*level;
      for(let j=0;j<4;j++)face.panel((j+.21)/4,(j+.77)/4,y,y+.162,glass,'glass');
    }
  }
  roofEdge(art,part.p,top+.05,trim,.039);
  q.box(.206,-depth*.66,.688,.491,.174,top,'#d3cabc');
  for(let j=0;j<3;j++){
    q.box(-.489,-depth*.32-.208*j,.245,.176,.085,top,'#777d76');
    art.cylinder(...q.at(-.489,-depth*.32-.208*j),.066,.011,top+.085,'#414f53',10);
  }
  yield;
  for(let level=0;level<floors;level++){
    const y=base+.111+level*storey;
    front.ledge(0,1,y-.043,y+.007,.055,level?paint:trim);
    for(let i=0;i<8;i++){
      const l=.044+i*.114;
      front.panel(l,l+.109,y+.008,y+storey-.047,(i+level*3)%7===2?lit:glass,(i+level*3)%7===2?'lamp':'glass',.027);
    }
    if(key==='trends'&&level>0){
      for(let j=0;j<11;j++)q.box(-half+.061+j*.062,.061,.025,.058,storey-.031,y,'#a07959');
    }
    if(key==='pantaloons'&&level===1){
      for(const side of [-1,1]){
        q.box(side*.553,.056,.457,.031,storey-.038,y,side<0?'#a94c4a':'#ad824a');
        q.box(side*.553,.082,.258,.012,.024,y+.081,trim,'lamp');
      }
    }
  }
  for(const side of [-1,1]){
    q.box(side*(half-.034),.031,.074,.083,part.height-signHeight,base+.042,paint);
    q.box(side*.21,.066,.027,.087,storey-.04,base+.093,trim);
  }
  q.box(0,.103,.687,.211,.037,base+storey+.096,trim);
  // Warm recessed window displays sit behind the projecting canopy.
  for(const side of [-1,1]){
    const x=side*width*.294;
    q.box(x,.047,width*.245,.035,.064,base+.116,paint);
    for(let j=0;j<3;j++){
      const u=x+(j-1)*width*.068;
      q.box(u,.049,width*.055,.027,.108+j*.018,base+.178,
        key==='croma'?['#78aeb7','#537080','#9ab7ae'][j]:['#c68a60','#f0d2a7','#bc5f4d'][j]);
      q.box(u,.062,width*.041,.018,.009,base+.187,trim);
    }
  }
  for(const u of [-.21,-.07,.07,.21])q.box(u,.157,.043,.036,.013,base+storey+.081,lit,'lamp');
  for(const u of [-.024,.024])q.box(u,.053,.015,.044,.106,base+.198,trim);
  front.ledge(0,1,top-signHeight,top,.099,paint);
  facadeMark(front,key.toUpperCase(),.5,top-signHeight*.5,width*.834,signHeight*.784,.111,'#fff9ed');
  art.glow(...q.at(0,.163),base+storey+.068,1.27,3.2);
  // Party walls enclose the backs. Only the side returns run out to the pavement.
  art.grade(q.rectangle(0,apron*.5,width,apron),.047,'#c5b79e');
  art.path([q.at(0,.067),q.at(0,apron)],.461,.063,'#dac9ae');
  for(const side of [-1,1]){
    const u=side*(half-.04),v=apron-.141;
    q.box(u,apron*.5,.045,apron,.125,q.grade(u,v)+.014,'#aa9983');
    art.cylinder(...q.at(side*(half-.169),v),.094,.093,q.grade(u,v)+.05,'#a26d56',9);
    art.tree(...q.at(side*(half-.169),v),key==='pantaloons'?.356:.505,'#558150');
    if(key==='pantaloons')continue;
    const x=side*.454;
    for(const du of [-.12,.12])art.path([q.at(x+du,.29),q.at(x+du,.773)],.014,.064,trim);
    art.parkVehicle('car',...q.at(x,.53),q.turn+Math.PI/2,.385,.066,side>0?'#f6f3e5':'#5982a5');
  }
  if(key==='trends')for(let i=0;i<3;i++)art.parkVehicle('scooter',...q.at(-.52+i*.121,1.022),q.turn+1.26,.174,.068,'#88463d');
}

// Front edges follow the surveyed shop rings. Setbacks keep signs, steps and
// drop-offs clear of the two parallel road decks beside the tighter plots.
const districtShops={
  ouPost:[9,.36,.86,'#b13732','#efdeba','POST EMBLEM'],
  chennai:[1,.54,1.72,'#883a51','#d3b180','CHENNAI SHOPPING MALL'],
  mcd:[1,1.27,1.72,'#302d2a','#a27b58','MCDONALDS'],
  dmart:[2,.22,6.53,'#16674d','#e2dfc7','DMART'],
  bantia:[2,.51,3.4,'#ab3027','#d6c7b5','BANTIA'],
  maruti:[0,1.04,5.18,'#174575','#c2cbd0','MARUTI SUZUKI'],
  southIndia:[0,1.08,1.7,'#90592d','#e3cfaf','SOUTH INDIA SHOPPING MALL'],
  cmr:[0,.53,9.34,'#7b3648','#cda064','CMR'],
  ratnadeep:[2,.63,2.74,'#144339','#e6d8be','RATNADEEP'],
  saiVani:[3,.46,3.19,'#18667b','#ece2ce','SAI VANI HOSPITAL'],
} as const;

function* districtShop(art:SiteArt,key:keyof typeof districtShops){
  const [edge,depth,length,paint,stone,caption]=districtShops[key],part=parts(key)[0];
  const [ax,az]=part.p[edge],[bx,bz]=part.p[edge+1],turn=Math.atan2(bz-az,bx-ax);
  const inset=key==='cmr'?.54:key==='saiVani'?.913:key==='bantia'?.34:key==='dmart'?.19:0;
  if(inset)part.p=part.p.map(([x,z],i)=>[edge,edge+1].includes(i%(part.p.length-1))
    ?[x+Math.sin(turn)*inset,z-Math.cos(turn)*inset]:[x,z]);
  const q=yard(art,(ax+bx)/2+Math.sin(turn)*inset,(az+bz)/2-Math.cos(turn)*inset,turn);
  const {base,top,faces}=bulk(art,part,stone,'#c6c2b3'),front=faces[edge],w=front.length;
  const white='#fcf4e0',glass='#365364',gold='#d2a264',hospital=key==='saiVani',retail=key==='cmr'||key==='chennai';
  const levels=Math.max(2,Math.round(part.height/.44)),rise=part.height/levels;
  for(const face of faces){
    if(face===front||face.length<.26)continue;
    const bays=Math.max(1,Math.round(face.length/(length>5?.95:.43)));
    for(let i=0;i<bays;i++){
      const a=(i+.14)/bays,b=(i+.86)/bays;
      if(length>5){
        face.ledge(a,a+.025,base,top,.028,white);
        face.panel(a+.06,b,top-.32,top-.17,glass,'glass');
      }else for(let j=0;j<levels;j++){
        const y=base+j*rise;
        face.panel(a,b,y+rise*.29,y+rise*.82,(i+j)%7===4?'#d9c29c':glass,(i+j)%7===4?'lamp':'glass');
      }
    }
    face.ledge(0,1,top-.092,top-.035,.034,key==='ouPost'?paint:white);
  }
  roofEdge(art,part.p,top+.04,stone,.036);
  const back=length-inset;
  q.box(w*.1,-back*.61,w*.38,Math.min(.6,back*.29),.16,top,stone);
  for(let j=0;j<(back>3?4:2);j++){
    const u=w*(j%2?.29:-.26),v=-back*(.25+Math.floor(j/2)*.58);
    q.box(u,v,.17,.163,.077,top,'#949993');
    art.cylinder(...q.at(u,v),.059,.008,top+.077,'#495454',9);
  }
  if(back>4)for(let j=0;j<5;j++)q.box(-.33,-back*.49+j*.23,.4,.194,.036,top,'#3c535f');
  yield;
  const door=base+Math.min(.51,part.height*.52);
  if(key==='southIndia')southIndiaStore(front,base,top);
  else {
    const bays=w>2.5?12:8;
    front.ledge(.018,.982,base+.045,door,.035,paint);
    for(let i=0;i<bays;i++){
      const a=.04+.92*i/bays,b=a+.92/bays-.012,entry=i===bays/2||i===bays/2-1;
      front.panel(a,b,base+(entry?.067:.111),door-.043,entry?'#83a2a7':glass,'glass',.043);
      if(!entry)front.panel(a,b,door-.095,door-.07,'#ebce8c','lamp',.052);
    }
    front.ledge(.21,.79,door-.028,door+.01,.173,paint);
    for(let i=0;i<4;i++)q.box((i-1.5)*w*.141,.139,.035,.044,.012,door-.039,white,'lamp');
    const fascia=top-Math.min(retail?.76:.43,part.height*.39);
    if(fascia>door+.07){
      front.ledge(.028,.972,door+.022,fascia,.036,hospital?white:paint);
      const bands=hospital?3:retail?2:1;
      for(let j=0;j<bands;j++){
        const y=door+.033+(fascia-door-.033)*j/bands;
        for(let i=0;i<bays;i++){
          const a=.049+.9*i/bays;
          front.panel(a,a+.825/bays,y+.012,y+(fascia-door-.033)/bands-.018,glass,'glass',.049);
        }
      }
      if(retail)for(const side of [-1,1])for(let j=0;j<5;j++)
        q.box(side*w*(.46-j*.029),.076,.025,.073,fascia-door-.03,door+.025,gold);
    }
    const dark=key==='mcd'||key==='bantia'||key==='ratnadeep'||hospital;
    front.ledge(0,1,fascia,top,.085,dark?paint:white);
    front.ledge(0,1,top-.035,top+.012,.102,paint);
    if(key==='ouPost'||key==='mcd'){
      const dir=front.textDirection;
      facadeMark(front,caption,.5-dir*.31,(top+fascia)/2,w*.235,(top-fascia)*.74,.1,white);
      facadeMark(front,key==='mcd'?'McDonald’s':'INDIA POST',.5+dir*.127,(top+fascia)/2,w*.57,.127,.103,key==='mcd'?white:paint,true,null);
    }else{
      facadeMark(front,caption,.5,(top+fascia)/2,w*.83,(top-fascia)*.77,.101,dark?white:paint);
    }
    if(key==='bantia'){
      front.ledge(.33,.67,fascia-.178,fascia,.098,white);
      facadeMark(front,'FURNITURES',.5,fascia-.086,w*.29,.118,.109,'#372e2a');
    }
    if(hospital){
      front.ledge(.075,.23,door+.02,fascia,.075,paint);
      q.box(-.347*w,.091,.209,.028,.061,door+.461,white,'lamp');
      q.box(-.347*w,.091,.061,.028,.209,door+.386,white,'lamp');
    }
  }
  const threshold=hospital?.139:.046;
  if(hospital){
    // A level stoop bridges the rise beside Lower Tank Bund Road.
    q.box(0,depth*.5,w,depth,.212,base+threshold-.212,'#c7bda8');
  }else art.grade(q.rectangle(0,depth*.5,w,depth),threshold,'#c7bda8');
  for(let j=0;j<2;j++)q.box(0,.093-j*.033,Math.min(w*.52,.81),.18-.065*j,.02,base+threshold+j*.02,white);
  art.glow(...q.at(0,.144),door-.052,1.1,2.88);
  for(const side of [-1,1]){
    const u=side*(w*.5-.033),v=depth-.115;
    q.box(u,depth*.5,.036,depth,.124,(hospital?base+threshold:q.grade(u,v)+.026),stone);
    if(depth<.33||key==='ouPost'&&side>0)continue;
    const x=u-side*.115;
    art.cylinder(...q.at(x,v),.081,.094,(hospital?base+threshold:q.grade(x,v)+.047),'#ac7658',9);
    art.tree(...q.at(x,v),depth>.75?.53:.318,'#447351');
  }
  // The supermarket has an existing mapped one-way loop. Its car park
  // belongs in the gap outside that lane, clear of the shop approach.
  if(key==='dmart'){
    art.grade([q.at(3.14,-6.4),q.at(6.92,-6.26),q.at(4.18,-1.82),q.at(3.12,-1.82)],.039,asphalt);
    for(let j=0;j<8;j++){
      const v=-5.87+j*.46;
      for(const u of v<-4.5?[3.61,5.14]:[3.61]){
        art.path([q.at(u-.304,v-.22),q.at(u+.304,v-.22)],.014,.052,white);
        if(j%4!==1)art.parkVehicle('car',...q.at(u,v),turn,.405,.062,['#966255','#e8e8d9','#6b8790'][j%3]);
      }
    }
    for(const u of [-1.57,-1.2,-.83,.52,.89,1.26]){
      const v=1.44-.2*u;
      art.tree(...q.at(u,v),.517,'#52774e');
    }
    art.path([q.at(3.07,-6.51),q.at(6.94,-6.4),q.at(4.27,-1.91)],.042,.086,white);
    poleLight(art,...q.at(4.28,-2.76),.73);
  }
  if(key==='bantia'){
    art.grade([q.at(-1.94,.44),q.at(1.67,.44),q.at(-1.94,1.78)],.044,'#baaf9d');
    for(let j=0;j<4;j++){
      const u=-1.656+j*.307;
      art.path([q.at(u+.147,.459),q.at(u+.147,1.17)],.014,.06,white);
      art.parkVehicle('car',...q.at(u,.818),turn+Math.PI*.5,.413,.067,j%2?'#e0dfc6':'#627385');
    }
    art.path([q.at(0,.16),q.at(0,1.018)],.49,.057,'#d4c9b6');
    for(let i=0;i<4;i++)art.tree(...q.at(2.659,-.28-i*.89),.723,'#55764d');
  }
  if(key==='ouPost'){
    art.grade(q.rectangle(.011,1.472,1.323,2.23),.038,'#c2b59f');
    art.path([q.at(0,.253),q.at(0,1.974),q.at(-.495,2.016)],.32,.057,'#deceb1');
    for(let i=0;i<5;i++)art.parkVehicle('scooter',...q.at(.42,.84+i*.173),turn+.12,.185,.063,'#50596c');
    for(let i=0;i<4;i++)art.tree(...q.at(1.905,1.34+i*.608),.904,'#476d44');
    for(let i=0;i<5;i++)art.tree(...q.at(-3.08+i*.475,1.854),.57,'#537447');
    poleLight(art,...q.at(.59,2.129),.57);
  }
  if(key==='mcd'){
    art.grade(q.rectangle(1.216,-.056,1.35,2.624),.038,asphalt);
    for(let i=0;i<6;i++){
      const v=-1.139+i*.36;
      art.path([q.at(1.16,v-.175),q.at(1.795,v-.175)],.013,.053,white);
      if(i%4!==1)art.parkVehicle('car',...q.at(1.486,v),turn,.399,.061,i%2?'#e0dac6':'#5b7894');
    }
    q.box(1.857,-.046,.052,2.637,.152,q.grade(1.857,0)+.028,stone);
    for(let i=0;i<5;i++)art.tree(...q.at(2.078,.929-i*.522),.553,'#537144');
    art.path([q.at(.786,1.142),q.at(.851,2.055)],.419,.052,asphalt);
  }
  if(hospital){
    for(const side of [-1,1]){
      q.box(side*1.417,-1,.046,2.163,.152,q.grade(side*1.417,-1)+.024,stone);
      for(let j=0;j<4;j++)art.tree(...q.at(side*1.273,-.25-.529*j),.474,'#497246');
    }
  }
  if(depth>.8){
    const x=w*.31;
    if(w>1.32)art.parkVehicle('car',...q.at(x,.452),turn+Math.PI*.5,.375,.06,'#b3c6cb');
    for(let i=0;i<3;i++)art.parkVehicle('scooter',...q.at(-x+i*.113,.434),turn+1.29,.166,.06,i?'#474f5b':'#b54537');
    art.path([q.at(-w*.31,.64),q.at(w*.31,.64)],.014,.057,white);
  }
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
  'ecil-area:ep-reliance':art=>eastParadeFront(art,'reliance'),
  'ecil-area:ep-federal':art=>eastParadeFront(art,'federal'),
  'ecil-area:ep-igloos':art=>eastParadeFront(art,'igloos'),
  'ecil-area:ep-select':art=>eastParadeFront(art,'select'),
  'ecil-area:ep-pai':art=>eastParadeFront(art,'pai'),
  'ecil-area:ep-vishal':art=>eastParadeFront(art,'vishal'),
  'ecil-area:ep-sohail':art=>eastParadeFront(art,'sohail'),
  'ecil-area:ep-fernandez':art=>eastParadeFront(art,'fernandez'),
  'ecil-area:ep-aditya':art=>eastParadeFront(art,'aditya'),
  'ecil-area:ep-nkm':art=>eastParadeFront(art,'nkm'),
  'ecil-area:pj-puma':art=>panjaguttaFront(art,'puma'),
  'ecil-area:pj-wood':art=>panjaguttaFront(art,'wood'),
  'ecil-area:pj-samsung':art=>panjaguttaFront(art,'samsung'),
  'ecil-area:pj-kotak':art=>panjaguttaFront(art,'kotak'),
  'ecil-area:pj-bajaj':art=>panjaguttaFront(art,'bajaj'),
  'ecil-area:pj-smart':art=>panjaguttaFront(art,'smart'),
  'ecil-area:pj-ratna':art=>panjaguttaFront(art,'ratna'),
  'ecil-area:pj-reliance':art=>panjaguttaFront(art,'reliance'),
  'ecil-area:pj-hut':art=>panjaguttaFront(art,'hut'),
  'ecil-area:pj-mosque':art=>panjaguttaFront(art,'mosque'),
  'ecil-area:ramaCroma':art=>northFrontage(art,'ramaCroma',parts('ramaCroma')[0]),
  'ecil-area:uppalEnfield':art=>northFrontage(art,'uppalEnfield',parts('uppalEnfield')[0]),
  'ecil-area:uppalTvs':art=>northFrontage(art,'uppalTvs',parts('uppalTvs')[0]),
  'ecil-area:uppalHp':art=>northFrontage(art,'uppalHp',parts('uppalHp')[0]),
  'ecil-area:ramaDmart':art=>northFrontage(art,'ramaDmart',parts('ramaDmart')[0]),
  'ecil-area:yapral':art=>northFrontage(art,'yapral',parts('yapral')[0]),
  'ecil-area:dammaiguda':art=>northFrontage(art,'dammaiguda',parts('dammaiguda')[0]),
  'ecil-area:bachpan':art=>northFrontage(art,'bachpan',parts('bachpan')[0]),
  'ecil-area:pragathiNexa':art=>northFrontage(art,'pragathiNexa',parts('pragathiNexa')[0]),
  'ecil-area:boduppal':art=>northFrontage(art,'boduppal',parts('boduppal')[0]),
  'ecil-area:kothapetTrends':art=>eastHighStreet(art,'kothapetTrends',parts('kothapetTrends')[0]),
  'ecil-area:kothapetKfc':art=>eastHighStreet(art,'kothapetKfc',parts('kothapetKfc')[0]),
  'ecil-area:kothapetSilks':art=>eastHighStreet(art,'kothapetSilks',parts('kothapetSilks')[0]),
  'ecil-area:supraja':art=>eastHighStreet(art,'supraja',parts('supraja')[0]),
  'ecil-area:nakshatra':art=>eastHighStreet(art,'nakshatra',parts('nakshatra')[0]),
  'ecil-area:nissan':art=>eastHighStreet(art,'nissan',parts('nissan')[0]),
  'ecil-area:klm':art=>eastHighStreet(art,'klm',parts('klm')[0]),
  'ecil-area:hastinapuram':art=>eastHighStreet(art,'hastinapuram',parts('hastinapuram')[0]),
  'ecil-area:santosh':art=>eastHighStreet(art,'santosh',parts('santosh')[0]),
  'ecil-area:moula':art=>eastHighStreet(art,'moula',parts('moula')[0]),
  'ecil-area:ouPost':art=>districtShop(art,'ouPost'),
  'ecil-area:chennai':art=>districtShop(art,'chennai'),
  'ecil-area:mcd':art=>districtShop(art,'mcd'),
  'ecil-area:dmart':art=>districtShop(art,'dmart'),
  'ecil-area:bantia':art=>districtShop(art,'bantia'),
  'ecil-area:maruti':art=>districtShop(art,'maruti'),
  'ecil-area:southIndia':art=>districtShop(art,'southIndia'),
  'ecil-area:cmr':art=>districtShop(art,'cmr'),
  'ecil-area:ratnadeep':art=>districtShop(art,'ratnadeep'),
  'ecil-area:saiVani':art=>districtShop(art,'saiVani'),
  'ecil-area:croma':art=>showroom(art,'croma'),
  'ecil-area:pantaloons':art=>showroom(art,'pantaloons'),
  'ecil-area:trends':art=>showroom(art,'trends'),
  'ecil-area:lake':lake,'ecil-area:cinema':cinema,'ecil-area:hospital':hospital,
  'ecil-area:junction':junction,'ecil-area:depot':depot,'ecil-area:auditorium':auditorium,'ecil-area:corridor':streets,
};
