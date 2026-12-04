import { createBusActivity, movingJbsBays, movingMgbsBays, type TerminalKey } from './bus-activity';
import { mgbsApron, mgbsOutdoorBays, mgbsTerminalWalk } from './mgbs-layout';
import { createPedestrians } from './site-pedestrians';
import type { CitySite } from './city-site-places';
import type { SiteCoverage } from './site-detail-fade';
import type { TerrainField } from './terrain';
import type { BusSiteKey } from './bus-places';
import { busOutlines } from './bus-places';
import { pointInPolygon } from './geo.mjs';
import { doorOn, flutedColumn, yard, type Yard } from './heritage-district-kit';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';

const asphalt='#909691', platform='#c6bfb0', curb='#d4c9b4', iron='#626d6b';
const paint='#e3cd99', cement='#c6c2b6', shadow='#777e75', silver='#b7c0ba';
const depotOffice=[[635.99,397.37],[639.3,397.46],[639.27,398.85],[636,398.72]] as Ring;
const liveries=[
  {base:'#ded8b5',skirt:'#64866c',band:'#a4a16c',roof:'#ede9cd'},
  {base:'#dddcd2',skirt:'#a75b55',band:'#aa6156',roof:'#e1d9c3'},
  {base:'#e4ded3',skirt:'#707c9c',band:'#ad8b93',roof:'#d9ded8'},
  {base:'#e2ded0',skirt:'#57856f',band:'#7aabb0',roof:'#e9e4d4'},
];

export function bus(art:SiteArt,x:number,z:number,turn:number,type:number,base=art.floor(x,z)+.112) {
  const q=yard(art,x,z,turn),y=base,l=liveries[type%liveries.length];
  q.box(0,0,1.10,.255,.210,y+.048,l.base);
  q.box(.005,0,1.08,.260,.058,y+.061,l.skirt);
  q.box(-.02,0,1.04,.246,.025,y+.253,l.roof);
  q.box(-.13,0,.34,.14,.026,y+.271,'#acb1aa');
  q.box(-.22,0,.12,.15,.016,y+.282,'#7c8684');
  q.box(0,0,1.045,.258,.018,y+.132,l.band);
  for(const side of [-1,1]){
    for(let i=0;i<6;i++){
      const u=-.444+i*.158;
      q.box(u,.129*side,.135,.011,.084,y+.155,i===3?'#536466':'#40565b','glass');
    }
    q.box(.443,.130*side,.132,.012,.152,y+.091,'#3f4f51','glass');
    q.box(.558,.095*side,.012,.039,.027,y+.075,'#fff0c9','lamp');
    q.box(-.556,.098*side,.014,.035,.035,y+.085,'#d78475','accent-lamp');
    for(const u of [-.337,.332]){
      art.taperedRod(q.point(u,.095*side,y+.048),q.point(u,.139*side,y+.048),.049,.048,'#333c3b',9);
      art.taperedRod(q.point(u,.139*side,y+.048),q.point(u,.143*side,y+.048),.024,.022,'#838985',8);
    }
  }
  q.box(.55,0,.016,.211,.101,y+.146,'#3c525c','glass');
  q.box(-.554,0,.013,.205,.061,y+.163,'#51686d','glass');
  q.box(.559,0,.013,.116,.028,y+.222,'#525953');
  q.box(.567,0,.008,.092,.010,y+.229,'#f2cc80','lamp');
  q.box(.563,0,.017,.146,.025,y+.057,'#7c8279');
}

function sawtooth(art:SiteArt,q:Yard,u:number,v:number,w:number,d:number,y:number,solar=false) {
  const n=Math.max(1,Math.round(d/1.25)), pitch=d/n;
  q.box(u,v,w,d,.055,y,'#919b93','metal');
  for(let i=0;i<n;i++){
    const a=v-d*.5+i*pitch,b=a+pitch-.017,m=a+pitch*.79;
    const x=u-w*.5,x2=u+w*.5;
    const roof=(a:number,b:number,y1:number,y2:number)=>[
      q.point(x,a,y1),q.point(x2,a,y1),q.point(x2,b,y2),q.point(x,b,y2),
    ] as Parameters<SiteArt['surface']>[0];
    art.surface(roof(a,m,y+.056,y+.195),i%2?'#bec2bb':'#c8c9bf','metal');
    art.surface(roof(m,b,y+.195,y+.056),'#7d9398','glass');
    if(solar)for(let j=0;j<Math.floor(w/.40);j++){
      const u=x+.050+j*.40,v=a+pitch*.21,end=a+pitch*.64;
      const height=(z:number)=>y+.066+(z-a)*.139/(m-a);
      art.surface([q.point(u,v,height(v)),q.point(u+.35,v,height(v)),
        q.point(u+.35,end,height(end)),q.point(u,end,height(end))],'#45596f','glass');
    }
  }
}

function canopy(art:SiteArt,q:Yard,u:number,v:number,w:number,d:number,base:number,roof:number,sign?:string,solar=false) {
  q.box(u,v,w-.06,d-.06,.071,base+.066,platform);
  q.box(u,v+d*.5-.058,w-.08,.05,.023,base+.139,paint);
  sawtooth(art,q,u,v,w,d,base+roof,solar);
  q.box(u,v+d*.5-.069,w,.073,.102,base+roof-.097,shadow);
  const count=Math.max(2,Math.round(w/1.6));
  for(let i=0;i<=count;i++){
    const at=u+(i/count-.5)*(w-.32);
    for(const side of [-1,1]){
      q.box(at,v+side*(d*.5-.19),.083,.103,roof-.13,base+.135,cement);
      q.box(at,v+side*(d*.5-.19),.115,.13,.10,base+.135,'#9c8f7c');
    }
    q.box(at,v,.15,.15,.032,base+roof-.048,'#fff0cd','lamp');
    if(i%2===0){
      q.box(at-.14,v+d*.24,.34,.102,.057,base+.193,'#6b7f72','metal');
      for(const s of [-1,1])q.box(at-.14+s*.11,v+d*.24,.027,.078,.061,base+.135,iron);
      art.glow(...q.at(at,v+d*.35),base+roof-.15,1.75,1.8);
    }
  }
  if(sign){
    const board=walls(art,q.rectangle(u,v+d*.5,.90*w,.047))[2];
    board.panel(.02,.98,base+roof-.135,base+roof+.036,'#526959','solid',.006);
    word(board,sign,.50,base+roof-.085,Math.min(.059,w/(sign.length*6.9)),'#eee4cf',false,.016,'lamp');
  }
}

function busBay(art:SiteArt,q:Yard,u:number,v:number,turn:number,index:number,parked=true) {
  const spot=yard(art,...q.at(u,v),q.turn+turn);
  for(const side of [-1,1]){
    art.path([spot.at(-.70,side*.188),spot.at(.67,side*.188)],.023,.116,paint);
  }
  art.path([spot.at(-.70,-.188),spot.at(-.70,.188)],.022,.116,paint);
  if(parked)bus(art,...q.at(u,v),q.turn+turn,index);
}

function* mgbs(art:SiteArt) {
  const outline=busOutlines.mgbs,q=yard(art,208,300,.691),base=q.grade(0,0);
  art.grade(mgbsApron,.10,'#a3a398');
  art.grade(outline,.112,platform);
  // Continuous roof fascia follows the mapped shape, including the open courts.
  art.prism(outline,base+.49,.095,'#a7a294','#b9b5a8');
  for(const face of walls(art,outline)){
    const count=Math.max(1,Math.floor(face.length/.99));
    for(let i=0;i<count;i++){
      const t=(i+.30)/count,[x,,z]=face.point(t,base,.11);
      const low=art.floor(x,z)+.109;
      if(base+.49-low>.15)art.box(x,z,.085,.085,base+.49-low,low,cement);
      if(i%3===0)face.panel(t,t+.19/count,base+.37,base+.46,'#efdbb2','lamp',.013);
    }
  }
  for(let v=-10;v<9;v+=1.0){
    let started:number|undefined;
    for(let u=-15;u<=15.3;u+=.25){
      const inside=[[-.105,-.49],[.105,-.49],[.105,.49],[-.105,.49]]
        .every(([dx,dz])=>pointInPolygon(...q.at(u+dx,v),outline));
      if(inside){started??=u;continue;}
      if(started!==undefined&&u-started>.72)sawtooth(art,q,(u+started-.25)*.5,v,u-started-.22,.95,base+.584,v<-.7&&u<9);
      started=undefined;
    }
    yield;
  }
  const deck=q.rectangle(3.8,1.4,7,1.10);
  art.prism(deck,base+.095,.086,curb,platform);
  for(const side of [-1,1]){
    for(let i=0;i<12;i++){
      const u=-3.1+i*.625;
      if(side===-1&&u>2.9)continue;
      busBay(art,q,u,1.4+side*1.34,side===1?Math.PI*.5:-Math.PI*.5,i%4,i%4!==2);
    }
    for(const u of [1.2,4.2,6.8])poleLight(art,...q.at(u,1.4+side*.34),1.15);
  }
  // Outside departures on the island concourse, inside the terminal loop.
  for(const [i,{u,v}] of mgbsOutdoorBays.entries()){
    busBay(art,q,u,v,Math.PI*.39,i,i%5!==3&&!movingMgbsBays.includes(i));
    if(i%5===0)art.glow(...q.at(u,v-.87),base+.47,2.8,3.2);
  }
  const hall=yard(art,208.93,291.95,.686);
  for(let i=0;i<11;i++){
    const u=-4.60+i*.84,y=hall.grade(u,.18)+.133;
    hall.box(u,.18,.67,.315,.30,y,'#bdb4a2');
    hall.box(u,.353,.57,.037,.176,y+.052,i%4?'#698381':'#aa9377',i%4?'glass':'lamp');
    hall.box(u,.372,.59,.038,.047,y+.234,i%3===0?'#97705a':'#6c7974','lamp');
    hall.box(u,.51,.72,.245,.034,y+.302,'#a39d8d','metal');
    hall.box(u+.32,.69,.063,.074,.34,y,cement);
    if(i%3===1){
      hall.box(u,1.07,.34,.097,.064,y+.044,iron);
      hall.box(u,1.02,.33,.035,.082,y+.071,'#82928c');
    }
    if(i%4===0){
      hall.box(u-.12,1.43,.145,.19,.104,y,'#877662');
      hall.box(u+.11,1.43,.12,.19,.120,y,'#76817e');
      art.glow(...hall.at(u,.65),y+.41,2.45,4.2);
    }
    if(i%3===2)yield;
  }
  for(const edge of [-4.91,-3.21,-1.44,.33,2.04,3.80]){
    const y=hall.grade(edge,1.88)+.129;
    hall.box(edge,1.88,.072,.11,.41,y,'#bcb8a8');
    const board=walls(art,hall.rectangle(edge,1.88,.55,.06))[2];
    board.panel(0,1,y+.32,y+.46,'#4d6970','solid',.015);
    word(board,edge===-4.91?'PLATFORM 1':'DEPARTURES',.5,y+.380,.017,'#e9dec5',false,.026,'lamp');
  }
  art.path([hall.at(-4.87,1.86),hall.at(4,1.86)],.042,.143,'#d9c28e');
  const entrance=yard(art,213.23,289.39,.68);
  canopy(art,entrance,0,0,4.15,1.08,entrance.grade(0,0),.93,'MAHATMA GANDHI BUS STATION');
}

function* jbs(art:SiteArt) {
  const q=yard(art,352.38,-475.99,-.064),base=q.grade(0,0);
  const loop=[[343.9,-479.04],[358.24,-479.45],[364.80,-478.97],[364.91,-475.0],
    [359.01,-472.42],[344.53,-471.04]] as Ring;
  art.grade(loop,.075,asphalt);
  // A concrete concourse with broken solar arrays and a sheet-metal awning.
  for(const [u,v,w,d,h] of [[-3.34,-.04,4.55,4.78,.65],[1.03,-.15,4.32,4.74,.71],[4.44,-.15,2.52,4.47,.62]]){
    q.box(u,v,w-.04,d-.04,h,base+.07,'#b6ad99');
    q.box(u,v,w+.08,d+.11,.066,base+h+.081,'#bcbeb1');
    for(let i=0;i<Math.floor(w/.285);i++)for(const side of [-1,1]){
      const at=u-w*.5+.155+i*.285,t=v+side*d*.505;
      q.box(at,t,.225,.029,.194,base+.262,(i+side)%3?'#627578':'#cdba9a',(i+side)%3?'glass':'lamp');
    }
  }
  for(const [u,v,w,d] of [[-2.57,-1.24,2.86,.98],[.42,-1.22,2.42,.85],[4.21,1.15,1.61,1.1],[-2.52,.49,1.61,.89],[2.82,-1.45,1.55,.69]]){
    for(let i=0;i<Math.floor(w/.28);i++)for(let j=0;j<Math.floor(d/.27);j++){
      q.box(u-w*.49+.14+i*.28,v-d*.48+.137+j*.27,.255,.24,.027,base+.868,(i+j)%3?'#506377':'#4b5d73','glass');
    }
  }
  for(const [u,v,h] of [[-4.6,-1.4,.99],[-1.3,.32,.96],[1.15,1.3,1.02],[2.15,-.32,.94],[4.92,-1.05,.86]]){
    q.box(u,v,.67,.56,h,base+.09,'#a9a797');
    q.box(u,v,.74,.65,.056,base+.09+h,'#c1baaa');
  }
  canopy(art,q,-.02,2.19,8.76,.98,base,.49,'JUBILEE BUS STATION');
  // The western office and the landmark concrete tank at the entry plaza.
  const office=q.rectangle(-4.39,1.06,2.12,2.39);
  art.prism(office,base+.09,1.14,'#8f9490','#aaada4');
  roofEdge(art,office,base+1.2,'#656d6a',.059);
  for(const [i,face] of walls(art,office).entries()){
    for(const y of [.28,.61,.91])for(let bay=0;bay<7;bay++){
      const t=(bay+.1)/7,lit=(bay+i)%4===1&&y!==.91;
      face.panel(t,t+.106,base+y,base+y+.172,lit?'#d5c2a1':'#54747e',lit?'lamp':'glass',.014);
    }
    if(i===2)word(face,'JUBILEE BUS STATION',.50,base+1.13,.018,'#e6dcc5',false,.028);
  }
  const tank=yard(art,347.67,-472.28,-.065),ground=tank.grade(0,0);
  for(let n=0;n<6;n++){
    const angle=n*Math.PI/3,u=Math.cos(angle)*.37,v=Math.sin(angle)*.37;
    art.cylinder(...tank.at(u,v),.049,1.97,ground,'#b9b29f',8);
    for(const y of [.46,1.01,1.52]){
      const next=angle+Math.PI/3;
      art.beam(tank.point(u,v,ground+y),tank.point(Math.cos(next)*.37,Math.sin(next)*.37,ground+y),.055,'#b7af9e');
    }
  }
  art.cylinder(...tank.at(0,0),.42,.11,ground+1.89,'#a59b89',16,.55);
  art.cylinder(...tank.at(0,0),.57,.39,ground+1.99,'#979d91',22,.57);
  art.cylinder(...tank.at(0,0),.581,.05,ground+2.36,'#c7c0a9',22);
  const tankSign=walls(art,tank.rectangle(0,.54,.65,.067))[2];
  word(tankSign,'JBS',.50,ground+2.17,.033,'#a4564f',false,.011);
  art.uplight(...tank.at(.24,.57),2.1,4.6);
  for(const side of [-1,1]){
    for(let i=0;i<15;i++)busBay(art,q,-5+i*.725,side*2.98,side*1.27,i,i%5!==3&&(side<0||!movingJbsBays.includes(i)));
    for(const u of [-4.7,0,4.9])poleLight(art,...q.at(u,side*3.56),1.28);
  }
  for(let i=0;i<5;i++)busBay(art,q,7.82+i*.71,1.24,1.63,i+1,i!==2);
  yield;
  // Southern staging yard remains separate from the passenger platform.
  art.grade(q.rectangle(3.10,7.54,10.2,4.30),.073,'#91948b');
  for(let i=0;i<11;i++)busBay(art,q,-1.43+i*.89,8.4,1.53,i,i%5!==2);
  for(const u of [-1,3.4,7.6])poleLight(art,...q.at(u,9.28),1.21);
}

function* dilsukhnagar(art:SiteArt) {
  const q=yard(art,638.0,401.72,.035),base=q.grade(0,0);
  canopy(art,q,0,0,4.1,1.84,base,.50,'DILSUKHNAGAR');
  const depot=yard(art,637.65,398.18,.025),floor=depot.grade(0,0);
  art.prism(depotOffice,floor+.072,.29,cement,'#a4aaa0');
  canopy(art,depot,0,.54,3.20,.93,floor,.40);
  art.grade([[635.70,386.27],[643.89,387.46],[644.29,391.79],[641.39,400.6],
    [635.88,400.41]],.065,asphalt);
  for(let i=0;i<7;i++)busBay(art,depot,.05+i*.72,-9.27,.30,i,i%4!==3);
  for(let i=0;i<6;i++)busBay(art,depot,-1.22,i*.78-7.87,0,i,i%3!==2);
  for(let i=0;i<4;i++)busBay(art,q,-1.43+i*.87,1.28,1.57,i+1,true);
  for(const v of [-11.3,-8.9,-5.8,-2.21])poleLight(art,...q.at(5.2-(v+11.3)*.42,v),1.19);
  yield;
}

function* rathifile(art:SiteArt) {
  const q=yard(art,422.99,-330.83,-.257),base=q.grade(0,0);
  canopy(art,q,0,0,8.38,.91,base,.44,'RATHIFILE  BUS  STATION');
  art.path([q.at(-4.16,.66),q.at(4.2,.66)],.042,.111,paint);
  for(const [i,u] of [-3.43,-1.97,-.52,1.23,2.97].entries())bus(art,...q.at(u,.93),q.turn,i%2===0?1:3);
  for(const u of [-4.45,-.48,4.36])poleLight(art,...q.at(u,.28),.90);
  yield;
}

function* reservationComplex(art:SiteArt) {
  const p=busOutlines.reservation,f=frame(p),base=art.floor(f.x,f.z),faces=walls(art,p);
  art.prism(p,base-.10,1.51,'#b5af9f','#a6a79b');
  roofEdge(art,p,base+1.4,'#c8bead',.074);
  const front=edgeFacing(faces,-.2,-1);
  for(const face of faces){
    const bays=Math.ceil(face.length/.51);
    for(let i=0;i<bays;i++)for(let floor=0;floor<3;floor++){
      const at=(i+.5)/bays,y=base+.42+floor*.29;
      const lit=(i*3+floor*7)%11===1;
      face.panel(at-.34/bays,at+.34/bays,y,y+.175,lit?'#cbb98f':'#667677',lit?'lamp':'glass',.025);
      face.ledge(at-.42/bays,at+.42/bays,y+.178,y+.217,.088,'#a7a594');
    }
    yield;
  }
  front.ledge(.05,.95,base+.345,base+.405,.20,'#a5adac');
  for(let i=0;i<8;i++){
    const at=(i+.5)/8;
    front.panel(at-.039,at+.039,base+.08,base+.30,i%3===0?'#cabb98':'#6f7d78',i%3===0?'lamp':'glass',.036);
    const [x,,z]=front.point(at,base,.168);
    art.box(x,z,.037,.04,.32,base+.037,'#9b9d90');
  }
  front.panel(.23,.77,base+.37,base+.50,'#637d84','metal',.145);
  word(front,'RAILWAY RESERVATION COMPLEX',.50,base+.434,.022,'#eee2c7',false,.153,'lamp');
  equipment(art,f,1.35,0,1.25,.6,base+1.43,.19);
}

function* adityaEnclave(art:SiteArt) {
  for(const [block,p] of [busOutlines.adityaEnclave,busOutlines.nilgiri].entries()){
    const f=frame(p),base=art.floor(f.x,f.z),top=base+(block===0?2.05:2.20),faces=walls(art,p);
    const front=edgeFacing(faces,block===0?-1:0,block===0?.33:1);
    const wall=block===0?'#b9aa92':'#c9c1ab',trim='#d2c9b3';
    art.prism(p,base-.12,top-base+.12,wall,'#9fa293');
    roofEdge(art,p,top,trim,.078);
    for(const face of faces){
      const bays=Math.max(3,Math.ceil(face.length/.66));
      for(let level=0;level<6;level++){
        const y=base+.115+level*.305;
        face.ledge(0,1,y+.237,y+.282,level===0?.16:.058,level===0?'#879190':trim);
        for(let i=0;i<bays;i++){
          const a=(i+.11)/bays,b=(i+.91)/bays,lit=(i*7+level*11)%19===0;
          face.panel(a,b,y,y+.213,lit?'#c6b68a':level===0?'#747d74':'#708389',lit?'lamp':'glass',.026);
          face.panel(a,(i+.21)/bays,y,y+.215,trim,'solid',.04);
          if(level===0&&face===front)face.ledge(a,b,y+.211,y+.244,.18,['#887369','#7e8b81','#9b8a66'][i%3]);
        }
      }
      yield;
    }
    front.panel(.30,.70,top-.19,top-.04,'#8a8778','metal',.041);
    word(front,block===0?'ADITYA ENCLAVE':'NILGIRI BLOCK',.5,top-.118,.023,'#ece2ce',false,.046,'lamp');
    equipment(art,f,.21,0,.91,.47,top+.027,.17);
  }
}

function* gurdwara(art:SiteArt) {
  const outline=busOutlines.gurdwara,q=yard(art,154.28,286.6,.585),base=q.grade(0,0);
  const ivory='#e8e5d5',cream='#d2cbb9',gold='#c4a05b',stone='#867467',wine='#855652';
  art.prism(outline,base+.027,1.08,cream,'#c4bcaa');
  roofEdge(art,outline,base+1.065,ivory,.072);
  for(const face of walls(art,outline)){
    if(face.length<1.3)continue;
    const bays=Math.round(face.length/.55);
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays;
      doorOn(art,face,t,base+.52,.25,.31,ivory,'#576261','scallop',i%2===0);
      face.ledge(t-.29/bays,t+.29/bays,base+.478,base+.509,.044,ivory);
    }
  }
  const entry=yard(art,...q.at(-1.72,.025),q.turn-Math.PI*.5);
  entry.box(0,.043,1.49,.24,.708,base+.30,stone);
  const front=walls(art,entry.rectangle(0,.043,1.49,.24))[0];
  for(let row=0;row<6;row++)front.panel(.023,.98,base+.56+row*.068,base+.568+row*.068,'#9d8b7b','solid',.013);
  doorOn(art,front,.50,base+.34,1.19,.430,gold,'#474447','scallop',true);
  word(front,'CENTRAL GURDWARA SAHEB',.50,base+.865,.011,'#e8dfca',false,.027,'lamp');
  for(let n=0;n<7;n++)entry.box(0,-.21-n*.054,1.07,.07,.043,base+.312-n*.043,'#a79987');
  for(const u of [-.517,.517])art.beam(entry.point(u,-.54,base+.09),entry.point(u,-.11,base+.414),.021,'#c7c8bc');
  const chamber=(u:number,v:number,y:number,w:number)=>{
    entry.box(u,v,w,.41,.29,y,ivory);
    const face=walls(art,entry.rectangle(u,v,w,.41))[0];
    for(const t of [.2,.5,.8])doorOn(art,face,t,y+.055,w*.241,.202,ivory,wine,'scallop',t===.5);
    art.cylinder(...entry.at(u,v),w*.47,.024,y+.291,ivory,20);
    art.dome(...entry.at(u,v),w*.48,w*.232,y+.315,gold,false);
    art.cylinder(...entry.at(u,v),.013,.13,y+.311+w*.23,gold,8,.003);
  };
  chamber(0,.20,base+1.02,.79);
  chamber(0,.76,base+1.42,.76);
  for(const side of [-1,1])for(const [v,y] of [[.10,1.0],[.70,1.39]]){
    const u=side*.60,root=base+y;
    art.cylinder(...entry.at(u,v),.132,.044,root,ivory,8);
    for(let i=0;i<8;i++){
      const a=i*Math.PI*.25;
      art.cylinder(...entry.at(u+.10*Math.cos(a),v+.10*Math.sin(a)),.014,.197,root+.047,ivory,6);
    }
    art.cylinder(...entry.at(u,v),.145,.038,root+.242,ivory,8);
    art.dome(...entry.at(u,v),.145,.152,root+.28,gold);
    art.cylinder(...entry.at(u,v),.011,.078,root+.424,gold,8,.004);
    art.uplight(...entry.at(u,v-.2),2.25,4.1);
  }
  const [x,z]=entry.at(-.59,-.12);
  art.cylinder(x,z,.019,2.15,art.floor(x,z)+.018,'#cc9355',8);
  art.surface([entry.point(-.58,-.12,base+2.14),entry.point(-.32,-.14,base+2.02),
    entry.point(-.58,-.12,base+1.87)],'#dc9857');
  yield;
}

function* ganesh(art:SiteArt) {
  const outline=busOutlines.ganesh;
  const q=yard(art,411.74,-328.86,Math.PI-.124),base=q.grade(0,0);
  art.prism(outline,base+.047,.64,'#dac2a0','#b29d83');
  const rear:Ring=[[411.69,-325.28],[412.29,-325.42],[411.98,-326.7],[411.39,-326.56]];
  const gallery=frame(rear),rearY=art.floor(gallery.x,gallery.z);
  art.prism(rear,rearY+.036,.34,'#c2af96','#aaa393');
  roofEdge(art,rear,rearY+.36,'#d7c4a5',.052);
  for(const face of walls(art,outline)){
    if(face.length<.8)continue;
    for(let i=0;i<4;i++)face.ledge(.11+i*.22,.23+i*.22,base+.21,base+.48,.065,i%2?'#b7997d':'#c8ad85');
  }
  q.box(0,0,.91,.87,.284,base+.01,'#c6a784');
  const door=walls(art,q.rectangle(0,0,.91,.87))[2];
  doorOn(art,door,.5,base+.027,.39,.257,'#dfc6a0','#c18c62','round',true);
  q.box(0,.035,.83,.67,.096,base+.284,'#dcc498');
  for(let step=0;step<6;step++){
    const w=.89-step*.115,d=.65-step*.075,y=base+.37+step*.145;
    q.box(0,.035,w,d,.116,y,step%2?'#c8ae88':'#d5be96');
    q.box(0,.035,w+.053,d+.044,.035,y+.089,'#a28773');
    for(let i=0;i<5-(step>>1);i++){
      const count=5-(step>>1),u=(i-(count-1)/2)*w/count;
      art.ellipsoid(...q.at(u,.05+d*.5),y+.048,.034,.055,.031,['#a37773','#87968a','#c8aa7f'][i%3]);
    }
  }
  q.box(0,.035,.34,.23,.044,base+1.224,'#aa8b64');
  for(let i=-2;i<=2;i++)art.dome(...q.at(i*.068,.045),.034,.081,base+1.269,'#cba765',false);
  // Two small stone elephants face the forecourt at the gate.
  for(const side of [-1,1]){
    const u=side*.55,v=.19,y=q.grade(u,v)+.083,c='#8a857b';
    q.box(u,v,.172,.238,.034,y-.03,'#ac9b86');
    art.ellipsoid(...q.at(u,v),y+.109,.063,.091,.081,c,q.angle);
    art.ellipsoid(...q.at(u,v+.069),y+.148,.052,.054,.054,'#a39b8c',q.angle);
    art.beam(q.point(u,v+.109,y+.131),q.point(u,v+.13,y+.058),.028,'#a39b8c');
    for(const foot of [-1,1])q.box(u+foot*.037,v,.025,.126,.084,y,c);
    art.uplight(...q.at(side*.68,.40),1.92,4.5);
  }
  yield;
}

function* konark(art:SiteArt) {
  const outline=busOutlines.konark,shape=frame(outline);
  const q=yard(art,shape.x,shape.z,-shape.angle),base=q.grade(0,0);
  art.prism(outline,base+.028,.94,'#b8ada0','#a09e96');
  roofEdge(art,outline,base+.958,'#d0c6b3');
  const facade=q.rectangle(2.08,.04,.069,2.55);
  const face=walls(art,facade)[1];
  art.prism(facade,base+.06,1.07,'#aa8e83','#d1c2ac');
  face.panel(.06,.95,base+.61,base+.970,'#626a68','solid',.009);
  word(face,'KONARK',.5,base+.767,.058,'#ead5b9',false,.022,'lamp');
  word(face,'70MM',.50,base+.641,.032,'#eadac3',false,.023);
  q.box(2.26,.045,.41,2.40,.095,base+.407,'#76564e');
  for(const v of [-.74,-.23,.28,.79]){
    q.box(2.116,v,.032,.37,.285,base+.111,'#495959','glass');
    q.box(2.29,v,.097,.098,.026,base+.40,'#ffe0b0','lamp');
  }
  equipment(art,shape,-.55,.18,.68,.46,base+.97,.12);
  art.uplight(...q.at(2.56,.17),2.4,5.3);
  yield;
}

function* aditya(art:SiteArt) {
  const outline=busOutlines.aditya,q=yard(art,-197.23,-350.86,1.779),base=q.grade(0,0);
  art.prism(outline,base+.094,4.40,'#cabfae','#a7a89b');
  roofEdge(art,outline,base+4.47,'#ded6c4',.109);
  for(const [j,face] of walls(art,outline).entries()){
    const count=Math.round(face.length/(j%2?.57:.64));
    for(let floor=0;floor<10;floor++){
      const low=base+.54+floor*.362;
      face.ledge(.02,.98,low+.272,low+.316,j%2?.08:.052,'#ded6c4');
      for(let i=0;i<count;i++){
        if((j===1&&i<3)||(j===3&&i>count-4))continue;
        const a=(i+.125)/count,b=(i+.905)/count,lit=(i*7+floor*13+j)%17<4;
        const color=['#51747a','#5e8186','#6f8c8c','#486b74'][(i*3+floor+j)%4];
        face.panel(a,b,low,low+.265,color,'glass',.015);
        if(lit)face.panel(a+.15/count,b-.11/count,low+.069,low+.242,'#d7c29c','lamp',.019);
        face.panel((a+b)*.5,(a+b)*.5+.033/count,low,low+.262,'#9ea99e','metal',.026);
      }
    }
  }
  q.box(0,.60,4.74,4.64,.414,base+.08,'#a89f8e');
  q.box(-2.12,1.93,2.28,.84,.09,base+.63,'#a9a9a0','metal');
  q.box(2.54,.8,5.1,.30,.064,base+.52,'#6c7d78');
  const entrance=walls(art,q.rectangle(0,1.99,6.80,.051))[2];
  word(entrance,'ADITYA TRADE CENTRE',.47,base+.625,.046,'#e4dcc9',false,.035,'lamp');
  for(const u of [-2.83,-1.2,.33,2.23]){
    const [x,z]=q.at(u,1.995),floor=art.floor(x,z);
    art.box(x,z,.065,.065,.42,floor+.13,'#92948b');
    art.uplight(x,z,4.1,5.1);
  }
  equipment(art,frame(outline),-.60,0,1.21,.67,base+4.48);
  yield;
}

export function createMgbsPassengers(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  if(site.key!=='bus:mgbs')return;
  const activity=createPedestrians(art,site.center,coverage,[
    {path:mgbsTerminalWalk,count:5,speed:.128,offset:.153},
    {path:[[206.42,291.60],[207.77,292.24],[208.85,293.14]],count:5,speed:.114,offset:.13},
    {path:[[203.52,307.03],[204.93,305.73],[205.46,304.22]],count:4,speed:.114,offset:.13},
  ]);
  return {...activity,maxSpan:67};
}

export function createTerminalBuses(key:TerminalKey,terrain:TerrainField,coverage:SiteCoverage) {
  return createBusActivity(key,terrain,coverage,(art,type)=>bus(art,0,0,0,type,0));
}

export const busBuilders={
  'bus:mgbs':mgbs,'bus:jbs':jbs,'bus:dilsukhnagar':dilsukhnagar,'bus:rathifile':rathifile,
  'bus:gurdwara':gurdwara,'bus:ganesh':ganesh,'bus:konark':konark,'bus:aditya':aditya,
  'bus:reservation-complex':reservationComplex,'bus:aditya-enclave':adityaEnclave,
} satisfies Record<BusSiteKey,(art:SiteArt)=>Generator>;
