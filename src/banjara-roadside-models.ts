import { centralCorridor, centralSite, type CentralKey } from './central-corridor-models';
import { centralPlaces } from './banjara-roadside-places';
import { compoundWall, gardenTree, shrub } from './alwal-scenery';
import { edgeFacing, namedMark, facadeMark, equipment, roofEdge, walls, word, type Wall } from './hitec-facade';
import { smoothRoad } from './road-layout.mjs';
import { parkingSpaces } from './landmark-parking';
import { exterior, frame, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { BanjaraRoadsideSite } from './banjara-roadside-places';
import survey from './banjara-roadside-survey.json';
import broadwayFootprint from './banjara-bsr-one-footprint.json';

type ShopKey = Exclude<BanjaraRoadsideSite,CentralKey|keyof typeof streetVenues|'greenpark'|'marigold'|'sai'|'venkateshwara'>;
type Part = {p:Ring;h:number};
const parts={
  ...survey.parts,
  broadway:[{p:broadwayFootprint,h:2.54}],
} as unknown as Record<BanjaraRoadsideSite,Part[]>;
const grounds=survey.compound as unknown as {
  broadway:{walls:Ring[]};
  sai:{walls:Ring[];parking:Ring;centre:Ring[number];garden:Ring};
  venkateshwara:{walls:Ring[];forecourt:Ring;gateway:Ring};
};

const cream='#c9c2b1',paving='#acaa9e',bronze='#9d7651',glass='#456470';
const lit='#e2b780';
const shopfronts={
  broadway:{color:'#55646a',roof:'#b9b7ae',front:[-.25,.96],floor:.66,signs:[]},
  qmart:{color:'#bbb4a5',roof:'#aaa89f',front:[.59,.81],floor:.48,signs:[
    ['Q MART',.25,1.04,.36,'#f4dfc7'],['SKECHERS',.68,.39,.49,'#dce8e8'],
  ]},
  zouq:{color:'#baaa8f',roof:'#aea796',front:[.12,.98],floor:.34,signs:[
    ['ZOUQ',.48,.66,.69,'#edc994'],
  ]},
  karafa:{color:'#4d4941',roof:'#aeaaa0',front:[.13,.99],floor:.57,signs:[
    ['KARAFA',.52,.82,.70,'#eed2a4'],
  ]},
  dosa:{color:'#3c8880',roof:'#96988a',front:[-1,0],floor:.36,signs:[
    ['HOUSE OF DOSAS',.5,.34,.91,'#ede0b8'],
  ]},
  concu:{color:'#a49787',roof:'#aba59b',front:[-.98,-.06],floor:.42,signs:[
    ['CONCU',.29,.26,.44,'#aa5044'],
  ]},
  alliance:{color:'#d2d1c4',roof:'#bcb9aa',front:[.47,.88],floor:.37,signs:[
    ['ALLIANCE FRANCAISE',.49,.93,.87,'#655467'],
  ]},
} satisfies Record<ShopKey,{color:string;roof:string;front:[number,number];floor:number;signs:[string,number,number,number,string][]}>;

function base(art:SiteArt,part:Part,wall:string,roof:string) {
  const outline=exterior(part.p),axis=frame(outline);
  const apron=art.floor(axis.x,axis.z)+.065;
  const bottom=Math.min(apron,...outline.map(([x,z])=>art.floor(x,z)))-.13;
  const y=apron, top=y+part.h;
  art.prism(outline,bottom,top-bottom,wall,roof);
  roofEdge(art,outline,top+.012,cream,.043);
  return {axis,y,top,faces:walls(art,outline)};
}

function across(face:Wall,t:number,offset:number):Ring[number] {
  const [x,,z]=face.point(t,0,offset);
  return [x,z];
}

function panelSign(face:Wall,text:string,t:number,y:number,fraction:number,color:string,depth=.076) {
  const cell=Math.min(.054,face.length*fraction/(text.length*4+1));
  word(face,text,t,y,cell,color,false,depth,'lamp');
}

function windowBays(face:Wall,y:number,levelHeight:number,levels:number,wide:boolean,seed:number) {
  const bays=Math.max(1,Math.round(face.length/.46));
  face.panel(.018,.982,y+.04,y+levelHeight*levels-.012,wide?'#344d54':'#b0a89a','solid',.013);
  for(let row=0;row<levels;row++){
    const sill=y+row*levelHeight+.042;
    for(let bay=0;bay<bays;bay++){
      const a=(bay+(wide?.04:.16))/bays,b=(bay+(wide?.96:.84))/bays;
      const head=sill+levelHeight*(wide?.81:.65);
      const panes=['#587781','#4f6e79','#49636d','#638289'];
      face.panel(a,b,sill,head,panes[(bay+3*row+seed)%panes.length],'glass',.021);
      if((row*3+bay+seed)%5===1)face.panel(a+.012/bays,b-.012/bays,sill+.031,head-.018,lit,'window-light',.024);
    }
    face.ledge(.012,.988,sill-.039,sill-.014,.038,wide?'#7b8687':'#c4baaa');
  }
}

// The two Greenlands hotels share the eastern access drive. The surveyed
// Marigold footprint includes the roof above the drop-off, open below.
function* greenlandsHotel(art:SiteArt,key:'greenpark'|'marigold') {
  const marigold=key==='marigold';
  const part=parts[key][0],ring=exterior(part.p);
  const envelope=marigold?[...ring.slice(0,12),...ring.slice(14)]:ring;
  const {faces,y,top}=base(art,{p:envelope,h:part.h},'#e9e4d7','#ccc6b8');
  const door=faces[marigold?11:12],levels=marigold?4:3,storey=(part.h-.57)/levels;
  for(const [i,face] of faces.entries()){
    if(face.length<.53)continue;
    const count=Math.max(1,Math.floor(face.length/.402));
    for(let n=0;n<count;n++){
      const left=(n+.19)/count,right=(n+.81)/count;
      for(let level=0;level<levels;level++){
        const sill=y+.57+storey*level,head=sill+.62*storey;
        face.panel(left,right,sill,head,'#667679');
        face.panel(left+.04/count,right-.04/count,sill+.024,head-.017,
          marigold?'#789399':'#506375','glass',.016);
        if((11*n+level*3+i)%7<2)face.panel(left+.04/count,right-.04/count,sill+.024,head-.017,lit,'window-light',.019);
        face.panel(left,right,sill-.023,sill,'#c3b8a3','solid',.025);
      }
    }
    face.ledge(0,1,top-.082,top-.036,.046,'#f3ecdb');
    face.ledge(0,1,y+.415,y+.46,.05,'#cdc3ae');
    if(face===door||face.length>2.7){
      face.panel(.026,.974,y+.03,y+.404,'#42575e','glass');
      for(let j=1;j<count;j++)face.ledge((j-.05)/count,(j+.05)/count,y,y+.403,.04,'#d6cbb6');
    }
    if(i%3===0)yield;
  }
  const canopy:Ring=marigold?[ring[11],ring[12],ring[13],ring[14]]:
    [across(door,.14,0),across(door,.14,1.24),across(door,.79,1.24),across(door,.79,0)];
  const soffit=y+.393;
  art.prism(canopy,soffit,.093,'#8f754f','#c7baa1',[],'architectural');
  roofEdge(art,canopy,soffit+.094,'#f3e6c9',.029);
  for(const t of [.075,.925]){
    const [x,z]=canopy[1].map((a,j)=>a+(canopy[2][j]-a)*t);
    const low=art.floor(x,z);
    art.cylinder(x,z,.049,soffit-low,low,'#bcb098',8);
    art.glow(x,z,soffit-.067,1.34,3.62);
  }
  for(let i=1;i<=6;i++){
    const t=i/7;
    const [x,z]=canopy[1].map((a,j)=>a+(canopy[2][j]-a)*t);
    art.cylinder(x,z,.021,.018,soffit-.018,'#fbd987',6,.026,'lamp');
  }
  for(const t of [.26,.74])door.panel(t-.013,t+.013,y+.02,y+.383,'#b38853','metal',.062);
  door.panel(.26,.74,y+.025,y+.37,'#263e47','glass',.048);
  // A paved apron connects the glazed lobby and valet drop-off to the service loop.
  if(!marigold){
    art.grade([across(door,.058,0),across(door,.964,0),[-117.62,-349.44],[-117.79,-348.11]],.089,'#bfafa0');
    art.path(smoothRoad([[-117.74,-348.20],[-118.44,-348.43],[-119.03,-348.84],[-118.93,-349.47],[-118.37,-349.77],[-117.55,-349.51]],.36),.36,.115,'#676d71');
    art.grade(oval(-118.22,-348.99,.236,.348,12),.112,'#5e8646');
    for(let n=0;n<3;n++)shrub(art,-118.21,-349.19+n*.19,.126,34+n,true);
  }
  const cap=marigold?frame(ring.slice(0,4)):frame([ring[0],ring[13],ring[14],ring[15]]);
  equipment(art,cap,-.51,0,.74,.56,top+.012,.19);
  equipment(art,cap,.42,0,.58,.54,top+.012,.16);
  yield;
  if(marigold){
    const wing=faces[0];
    // Recessed plant room and screened ventilation on the lower lobby wing.
    art.box(-111.77,-359.7,1.95,1.36,.186,top,'#e5dcc9',-.21,'architectural');
    for(let n=0;n<5;n++)art.box(-112.44+n*.331,-359.85+n*.07,.22,.94,.026,top+.19,'#899697',-.21,'metal');
    wing.ledge(.041,.565,top-.018,top+.347,.065,'#392f27');
    facadeMark(wing,'MARIGOLD',.303,top+.177,3.345,.293,.085,'#f7bf41');
    compoundWall(art,[[-114.13,-354.94],[-115.1,-357.35],[-115.22,-361.49],
      [-109.72,-368.55],[-108,-367.42],[-104.58,-365.33],[-105.19,-364.11],[-107.68,-359.04],[-109.1,-356.79],[-110.83,-353.61]],.21);
    // The driveway island carries the seated figure and a low flowering hedge.
    const bed=oval(-111.9,-354.93,.54,.48,12);
    art.grade(bed,.053,'#608043');
    art.cylinder(-111.9,-354.93,.17,.118,art.floor(-111.9,-354.93)+.053,'#b9aa91',9);
    const h=art.floor(-111.9,-354.93)+.172;
    art.ellipsoid(-111.9,-354.93,h+.06,.14,.062,.102,'#886640');
    art.ellipsoid(-111.9,-354.93,h+.16,.097,.135,.079,'#896940');
    art.ellipsoid(-111.9,-354.93,h+.317,.06,.073,.061,'#a57d48');
    for(const [i,[x,z]] of bed.entries())shrub(art,x,z,.072,510+i,true);
    for(const [i,[x,z]] of [[-113.08,-355.97],[-112.47,-355.69],[-110.43,-355.15],[-109.96,-357.96],[-111.62,-362.86],[-113.96,-357.71]].entries())
      gardenTree(art,x,z,.58+.09*(i%3),310+i,i%2?'flower':'palm');
  }else{
    compoundWall(art,[[-119.02,-344.86],[-122.68,-345.96],[-121.04,-355.68],[-116.99,-355.03],[-115.34,-354.3],[-116,-351.06]],.225);
    compoundWall(art,[[-115.63,-349.22],[-116.91,-346.41],[-117.14,-344.26]],.225);
    door.ledge(.148,.807,y+.49,y+.822,.096,'#384844');
    facadeMark(door,'GREENPARK',.477,y+.655,1.559,.287,.119,'#27c7b4');
    const sign:Ring=[[-120.72,-345.17],[-119.15,-344.79],[-119.10,-345.02],[-120.67,-345.40]];
    const low=art.floor(-119.93,-345.11);
    art.prism(sign,low,.426,'#333f3c','#607359',[],'architectural');
    facadeMark(walls(art,sign)[0],'GREENPARK',.5,low+.229,1.31,.252,.024,'#34bdab');
    for(let j=0;j<8;j++)art.rock(-120.61+j*.19,-345.25+j*.046,.114,.098,low+.435,'#598445',j,'canopy');
    art.grade([[-118.39,-350.11],[-117.59,-350.43],[-117.43,-353.74],[-116.02,-353.64],[-116.16,-351.12],[-117.59,-349.91]],.132,'#b8afa1');
    parkingSpaces(art,[-117.24,-353.48],[-117.38,-350.95],8,-1,.156);
    art.path(smoothRoad([[-117.75,-349.35],[-116.54,-350.94],[-116.34,-353.34]],.466),.466,.149,'#676d71');
    for(const [i,[x,z]] of [[-121.15,-345.76],[-121.97,-345.98],[-118.85,-345.02],[-117.05,-347.49],[-116.67,-348.65],[-116.11,-354.5],[-117.84,-355.06],[-119.34,-355.17],[-120.63,-355.42]].entries()){
      gardenTree(art,x,z,.55+(i%3)*.087,390+i,i%2?'palm':'shade');
      shrub(art,x+.09,z,.125,291+i,true);
    }
  }
}

const streetVenues={
  levantage:{edge:3,depth:.83,paint:'#f5ecd7',sign:'LE VANTAGE'},
  theory:{edge:0,depth:.72,paint:'#9f7a60',sign:'THEORY'},
  beyond:{edge:2,depth:.59,paint:'#eceadd',sign:'Beyond Coffee'},
  tanishq:{edge:1,depth:.46,paint:'#647488',sign:'TANISHQ'},
};

function* jubileeFrontage(art:SiteArt,key:keyof typeof streetVenues) {
  const {edge,depth,paint,sign}=streetVenues[key];
  const part=parts[key][0],{y,top,faces}=base(art,part,paint,'#c1bdb0');
  const front=faces[edge],angle=Math.atan2(front.nx,front.nz);
  const point=(t:number,d:number)=>across(front,t,d);
  const jewelry=key==='tanishq',arched=key==='levantage';
  const sill=y+.041;
  for(const face of faces){
    face.ledge(0,1,top-.059,top+.01,.036,jewelry?'#983e39':paint);
    if(jewelry){
      const count=Math.ceil(face.length/.32);
      face.panel(.008,.992,y+.689,top-.079,'#437086','glass');
      for(let n=1;n<count;n++)face.ledge((n-.033)/count,(n+.033)/count,y+.69,top-.08,.032,'#8c9d9e');
      for(let i=1;i<5;i++)face.ledge(.009,.991,y+.69+i*.294,y+.712+i*.294,.039,'#92a5aa');
    }else if(face!==front)windowBays(face,y+.065,(part.h-.15)/2,2,false,edge);
  }
  if(!jewelry){
    const roof=frame(part.p);
    equipment(art,roof,-roof.w*.22,roof.d*.165,.325,.268,top+.011,.081);
    const rear=faces[(edge+2)%4];
    for(const t of [.075,.92])shrub(art,...across(rear,t,.069),.074,Math.floor(214*t));
  }
  const bays=jewelry?11:arched?3:5;
  const header=y+(jewelry?.47:arched?.505:.40);
  for(let i=0;i<bays;i++){
    const t=(i+.5)/bays;
    if(arched){
      art.arch(...point(t,.023),sill,.409,.438,angle,'#394949',false,'architectural');
      for(const s of [-.039,0,.039])front.ledge(t+s-.005,t+s+.005,sill,sill+.334,.044,'#171f24');
      for(const h of [.11,.269])front.panel(t-.111,t+.111,sill+h,sill+h+.012,'#171f24','solid',.047);
    }else{
      const left=(i+.04)/bays,right=(i+.96)/bays;
      front.panel(left,right,sill,header,'#35484a','glass');
      front.panel(left+.01/bays,right-.01/bays,sill+.053,header-.045,lit,'window-light',.023);
      front.ledge(i/bays,(i+.05)/bays,y,header,.04,jewelry?'#8a7655':'#65432b');
      if(jewelry&&i!==5){
        front.ledge(left+.09/bays,right-.09/bays,sill,sill+.085,.053,'#caaf83');
        front.panel(left,right,header-.03,header-.021,'#f8d895','lamp',.052);
      }
    }
  }
  if(jewelry){
    const roof=frame(part.p);
    equipment(art,roof,-1.03,0,.78,.57,top+.013,.205);
    equipment(art,roof,-.123,0,.78,.57,top+.013,.205);
    for(const t of [.027,.973])for(const s of [.13,.29])shrub(art,...point(t,s),.108,Math.round(t*213+s*12),true);
    front.ledge(.002,.998,header,header+.22,.067,'#582233');
    namedMark(front,sign,sign,.5,header+.112,1.25,.182,.078,'#ffe3a7',.91);
    front.ledge(.36,.64,header-.034,header,.198,'#aa8963');
  }else if(arched){
    front.ledge(.043,.957,header+.02,top-.081,.045,paint);
    facadeMark(front,sign,.50,header+.159,.616,.25,.061,'#332a21',false);
    for(const t of [.107,.893]){
      front.ledge(t-.019,t+.019,header+.117,header+.18,.082,'#dcae74');
      art.glow(...point(t,.085),header+.139,.67,1.34);
    }
  }else{
    front.ledge(0,1,header,header+.202,.049,key==='theory'?'#473426':'#364636');
    facadeMark(front,sign,.5,header+.099,key==='theory'?.736:1.041,.151,.064,'#fef7e6');
    front.ledge(.024,.976,header-.024,header,.176,key==='theory'?'#936344':'#eee6cf');
    if(key==='beyond'){
      for(let n=0;n<=10;n++)front.ledge(n*.096+.016,n*.096+.024,header+.21,top-.045,.041,'#5c6257');
      front.ledge(.016,.984,top-.059,top-.045,.043,'#44534c');
    }
  }
  yield;
  art.grade([point(0,0),point(1,0),point(1,depth),point(0,depth)],.096,'#c3b6a1');
  if(jewelry){
    parkingSpaces(art,point(.07,.013),point(.329,.013),5,1,.113);
    parkingSpaces(art,point(.68,.013),point(.938,.013),5,1,.113);
  }else{
    for(const t of [0,1]){
      const d=t===0?.08:.92;
      compoundWall(art,[point(t,.014),point(t,depth-.11),point(d,depth-.11)],.134,paint);
      const [x,z]=point(t===0?.119:.881,depth-.166);
      const low=art.floor(x,z)+.097;
      art.cylinder(x,z,.086,.096,low,'#946744',8,.109);
      art.rock(x,z,.107,.123,low+.13,'#497140',t,'canopy');
    }
    if(key==='theory'||arched){
      // Broken-out patio stone joints and a shallow catenary of café lamps.
      for(let k=1;k<6;k++)art.path([point(k/6,.02),point(k/6,depth-.06)],.009,.102,'#9d907e');
      for(let k=1;k<4;k++)art.path([point(.02,k*depth/4),point(.98,k*depth/4)],.009,.102,'#9d907e');
      const line=(t:number)=>front.point(t,header+.067-.065*Math.sin(Math.PI*t),depth-.144);
      for(const t of [.046,.954]){
        const [x,h,z]=line(t);
        art.cylinder(x,z,.013,h-art.floor(x,z),art.floor(x,z),'#534538',6);
      }
      for(let k=1;k<=10;k++){
        const t=.046+.908*k/10;
        art.beam(line(t-.0908),line(t),.006,'#4d4338');
        const [x,h,z]=line(t-.0454);
        art.cylinder(x,z,.015,.025,h-.022,'#ffda85',6,.01,'lamp');
      }
      for(const t of [.059,.941])for(let n=0;n<3;n++){
        const [x,z]=point(t,.13+n*.12);
        art.rock(x,z,.068,.091,art.floor(x,z)+.147,'#4a773a',n,'canopy');
      }
      for(const t of [.254,.746]){
        const [x,z]=point(t,depth*.48),h=art.floor(x,z)+.096;
        art.cylinder(x,z,.023,.092,h,'#423629',6);
        art.cylinder(x,z,.104,.017,h+.09,'#a2764a',9);
        if(arched){
          art.cylinder(x,z,.009,.188,h+.107,'#604337',5);
          art.cylinder(x,z,.196,.064,h+.295,'#ccab7a',8,.024);
        }
        for(const d of [-.151,.151])art.box(...point(t,depth*.48+d),.101,.101,.068,h,'#513a29',angle);
      }
      gardenTree(art,...point(.071,.244),.454,113,'flower');
    }else parkingSpaces(art,point(.198,.04),point(.55,.04),2,1,.111);
  }
  art.path([point(.5,depth-.043),point(.5,depth+.141)],jewelry?.8:.38,.088,'#b7ad99');
  art.glow(...point(.5,.107),header-.027,1.05,2.62);
}

function* storefront(art:SiteArt,key:ShopKey) {
  const part=parts[key][0],spec=shopfronts[key];
  const {axis,y,top,faces}=base(art,part,spec.color,spec.roof);
  const [dx,dz]=spec.front;
  const streetEdges=faces.filter(face=>face.length>.64&&face.nx*dx+face.nz*dz>.79);
  const front=edgeFacing(streetEdges.length?streetEdges:faces,dx,dz);
  const openFront=key==='broadway'||key==='karafa'||key==='qmart'||key==='concu';
  const facadeWidth=key==='concu'?.60:.92;
  const first=(1-facadeWidth)/2,last=1-first;
  const nose=key==='broadway'?.096:key==='alliance'?.16:.13;
  const floor=spec.floor;
  const glassHeight=key==='karafa'?.73:floor-.068;
  const storefrontBottom=y+.047,storefrontTop=y+glassHeight;
  front.panel(first,last,storefrontBottom,storefrontTop,key==='karafa'?'#5a706f':glass,'glass',.019);
  const posts=Math.max(3,Math.round(front.length/.39));
  for(let n=0;n<=posts;n++){
    const t=first+facadeWidth*n/posts,w=Math.min(.024,.016/front.length);
    front.ledge(t-w,t+w,storefrontBottom,storefrontTop+.012,.043,key==='karafa'?bronze:spec.color);
    if(n<posts&&(n%3===1||key==='karafa'))
      front.panel(t+.06/posts,t+.69/posts,storefrontBottom+.076,storefrontTop-.029,lit,'window-light',.023);
  }
  front.ledge(first,last,storefrontTop+.005,storefrontTop+.055,nose,key==='dosa'?'#4e9e91':spec.color);
  for(const [i,face] of faces.entries()){
    if(face.length<.43)continue;
    const clear=face===front?Math.max(floor,glassHeight+.06):.18;
    if(part.h-clear>.23){
      const count=Math.max(1,Math.round((part.h-clear-.09)/.34));
      windowBays(face,y+clear,(part.h-clear-.074)/count,count,key==='broadway'||openFront&&face===front,i);
    }
    if(key==='broadway'&&face.length>3){
      const fins=Math.ceil(face.length/.27);
      for(let n=1;n<fins;n++){
        const t=n/fins;
        face.ledge(t-.012/face.length,t+.012/face.length,y+.66,top-.10,.071,n%3===0?'#8c9594':'#66737a');
      }
    }
    yield;
  }
  if(key==='broadway'){
    // BSR One has two independent entries on Road No. 2. Keep the marks on
    // the glass transoms, ahead of the mullions and clear of the slab edge.
    front.ledge(.035,.96,y+.604,y+.673,.113,'#c7c2b3');
    front.ledge(.075,.94,top-.073,top+.07,.14,'#55656d');
    front.ledge(.04,.501,y+.329,y+.601,.076,'#233338');
    front.ledge(.512,.959,y+.329,y+.601,.076,'#354136');
    facadeMark(front,'BROADWAY',.271,y+.466,.635,.251,.087,'#fffcf5');
    facadeMark(front,'బ్రాడ్వే',.134,y+.47,.271,.091,.087,'#fffcf5',true,null);
    facadeMark(front,'FOODSTORIES',.736,y+.492,.857,.164,.087,'#fffdf4');
    facadeMark(front,'COME FIND YOURS',.736,y+.374,.451,.044,.087,'#fffdf4',true,null);
    for(const t of [.043,.506,.957])front.ledge(t-.009,t+.009,y+.028,y+.598,.09,'#b9b9ac');
    for(const t of [.271,.736]){
      const dark=t<.5;
      const stone=dark?'#394249':'#c7c5b8';
      front.panel(t-.088,t+.088,y+.015,y+.324,'#243943','glass',.052);
      for(const k of [-1,1]){
        const u=t+k*.034;
        front.panel(u-.032,u+.032,y+.026,y+.314,dark?'#54727e':'#657e72','glass',.056);
        front.ledge(u-.0019,u+.0019,y+.104,y+.208,.073,'#c5c5b9');
        front.ledge(t+k*.084-.003,t+k*.084+.003,y+.004,y+.327,.082,stone);
        const [x,z]=across(front,t+k*.129,.206);
        art.cylinder(x,z,.068,.091,art.floor(x,z)+.042,'#88715a',9,.083);
        art.cylinder(x,z,.098,.128,art.floor(x,z)+.133,'#486d38',8,.054);
      }
      for(let i=0;i<3;i++){
        const offset=.085+i*.062;
        const [x,z]=across(front,t,offset);
        art.box(x,z,.687,.064,.066-i*.017,art.floor(x,z)+.038,stone,Math.atan2(front.nx,front.nz));
      }
      art.grade([across(front,t-.094,.28),across(front,t+.094,.28),
        across(front,t+.094,.533),across(front,t-.094,.533)],.041,paving);
      const [x,z]=across(front,t,.205);
      art.glow(x,z,y+.55,2.1,6);
    }
    for(const t of [.062,.466,.546,.922])shrub(art,...across(front,t,.266),.114,Math.round(t*1000));
    equipment(art,axis,-.26,-.27,.99,.69,top,.19);
    const [sides,...roadside]=grounds.broadway.walls;
    compoundWall(art,sides,.23,'#9d9b8c');
    // Break the street wall at both entrances instead of fencing off the steps.
    compoundWall(art,roadside[0],.14,'#86877b');
    for(const [a,b] of [[.065,.158],[.387,.62],[.85,.897]]){
      const edge=[a,b].map(t=>across(front,t,.423-.119*t));
      compoundWall(art,edge,.109,'#86877b');
    }
    art.path([[-365.25,-222.31],[-364.74,-221.21],[-364.18,-219.35],[-363.99,-218.78]],.48,.045,'#b2aca0');
    const woodland:Ring=[[-366.90,-227.04],[-365.63,-228.08],[-363.40,-228.63],[-362.36,-228.94]];
    for(const [i,[x,z]] of woodland.entries()){
      gardenTree(art,x,z,.72+i*.09,771+i);
      shrub(art,x+.16,z-.15,.145,616+i);
    }
  }
  if(key==='qmart'){
    const half=.212/front.length;
    front.ledge(.25-half,.25+half,y+.828,y+1.252,.081,'#e98011');
    front.ledge(.44,.94,y+.31,y+.48,.076,'#406276');
    front.ledge(.04,.96,top-.09,top+.02,.103,'#c7c2aa');
  }
  if(key==='zouq'){
    front.ledge(.12,.85,y+.47,y+.76,.08,'#51443b');
    // Keep the bank below the restaurant and forward of the ground-floor canopy.
    front.ledge(.09,.91,y+.258,y+.356,.139,'#007b6e');
    front.ledge(.09,.14,y+.258,y+.356,.142,'#ed7326');
    facadeMark(front,'IDBI BANK',.52,y+.307,.48,.069,.146,'#fffaf1');
    for(const t of [.26,.50,.74]){
      const w=.037;
      front.panel(t-w,t+w,y+.47,y+.51,'#d1aa72','lamp',.087);
    }
  }
  if(key==='karafa'){
    front.ledge(.08,.93,y+.696,y+.744,.059,bronze);
    for(let i=1;i<9;i++){
      const t=i/10;
      front.panel(t-.004,t+.004,y+.47,y+.68+i%3*.028,'#d4b281','lamp',.031);
      const p=across(front,t,.13);
      shrub(art,...p,.12,i*47);
    }
  }
  if(key==='alliance'){
    for(const t of [.17,.76])front.ledge(t-.085,t+.09,y+.38,top-.059,.14,cream);
    front.ledge(.10,.89,y+.87,y+1.055,.071,'#e3dfcd');
    const edge=[across(front,.055,.23),across(front,.60,.23)];
    compoundWall(art,edge,.21,'#d5d1bd');
    gardenTree(art,...across(front,.19,.17),.64,64);
  }
  if(key==='concu'){
    front.ledge(.035,.49,y-.018,y+.38,.068,'#a69a89');
    // The activity hall beside the cafe is set back across the courtyard.
    const hall=base(art,{p:[[-329.65,-190.43],[-328.58,-191.04],[-327.54,-190.86],[-326.70,-189.59],[-327.93,-188.78],[-329.73,-189.26]],h:.66},'#b1aa9c','#bcb3a4');
    for(const [i,edge] of hall.faces.entries())windowBays(edge,hall.y+.14,.245,2,false,i);
    const court=[across(front,.03,.02),across(front,.98,.02),across(front,.98,.91),across(front,.03,.91)];
    art.grade(court,.057,paving);
    for(const t of [.17,.47,.76]){
      const [x,z]=across(front,t,.57),ground=art.floor(x,z);
      art.cylinder(x,z,.109,.039,ground+.205,'#a58867',9);
      art.cylinder(x,z,.023,.193,ground+.043,'#55584d',7);
      for(const d of [-.16,.16])art.box(x+d,z,.106,.115,.134,ground+.046,'#746d59',.32);
    }
    for(const t of [.075,.88])art.tree(...across(front,t,.76),.60,'#536b45',true);
    art.path([[-330.33,-191.94],[-330.60,-191.99],[-330.67,-193.45],[-330.33,-194.04]],.255,.048,'#b4aa99');
    art.grade([[-328.56,-192.10],[-326.60,-191.91],[-326.78,-191.16],[-328.66,-191.24]],.032,'#728259');
    for(const [i,[x,z]] of [[-328.18,-192.18],[-327.56,-192.02],[-326.97,-192.05],[-326.64,-191.55]].entries()){
      gardenTree(art,x,z,.57+i*.12,815+i);
      shrub(art,x-.17,z+.28,.16,230+i);
    }
    yield;
  }
  if(key!=='concu'){
    art.grade([across(front,first,.015),across(front,last,.015),across(front,last,nose+.055),across(front,first,nose+.055)],.041,paving);
  }
  for(const [caption,t,height,fraction,color] of spec.signs){
    const depth=key==='zouq'||key==='qmart'?.102:.077;
    if(caption==='Q MART')facadeMark(front,caption,t,y+height,.378,.368,depth,color);
    else panelSign(front,caption,t,y+height,fraction,color,depth);
  }
  const [x,z]=across(front,.50,.105);
  art.glow(x,z,y+floor,1.86,5.5);
}

function* sai(art:SiteArt) {
  const {walls:perimeter,centre,garden,parking}=grounds.sai;
  const [x,z]=centre,petals=14,radius=2.16;
  const [part]=parts.sai;
  const {y,top,faces}=base(art,{...part,h:.67},'#cbb49f','#bfa898');
  const domeTop=top+.45,section=oval(x,z,2.10,1.95,40);
  art.prism(section,top-.045,.496,'#c4a78e','#bca087');
  for(let i=0;i<section.length;i+=2){
    const [a,b]=section[i];
    art.cylinder(a,b,.024,.39,top+.012,'#dfc2a6',6);
  }
  const roofPoint=(i:number,t:number,across:number):Point3=>{
    const angle=(i+across)*Math.PI*2/petals;
    const bulge=Math.sin(Math.PI*across),reach=t*(radius-.16+bulge*.24);
    return [x+Math.cos(angle)*reach,domeTop+Math.cos(t*Math.PI/2)*(.59+bulge*.13),z+Math.sin(angle)*reach*.92];
  };
  art.cylinder(x,z,2.05,.12,domeTop-.042,'#ae8977',32,2.03);
  for(let i=0;i<petals;i++){
    for(let ring=0;ring<5;ring++){
      for(let j=0;j<4;j++){
        const a=j/4,b=(j+1)/4,u=ring/5,v=(ring+1)/5;
        art.surface([roofPoint(i,u,a),roofPoint(i,v,a),roofPoint(i,v,b),roofPoint(i,u,b)],
          (j+i)%3===1?'#d9baa3':'#d2ae95');
      }
    }
    if(i%3===0)yield;
  }
  art.cylinder(x,z,.155,.092,domeTop+.645,'#bb9979',14,.098);
  const front=edgeFacing(faces,-.83,.15);
  for(const [i,face] of faces.entries()){
    if(face.length<.48)continue;
    windowBays(face,y+.10,.27,2,false,i+2);
    face.ledge(0,1,top-.14,top-.055,.08,'#b58770');
  }
  front.ledge(.17,.84,y+.49,y+.61,.25,'#ded3bc');
  for(const t of [.19,.81]){
    const [u,v]=across(front,t,.207);
    const foot=art.floor(u,v);
    art.box(u,v,.10,.095,y+.51-foot,foot,'#bca48b');
    art.glow(u,v,y+.45,2.45,6);
  }
  panelSign(front,'SATHYA SAI',.50,y+.55,.61,'#e8d3a0',.266);
  art.grade(garden,.035,'#748154');
  art.path([[-307.56,-273.38],[-306.30,-272.86],[-304.57,-273.07],[-303.14,-272.93]],.23,.056,'#c0b29b');
  for(const [i,[a,b]] of [[-305.9,-274.0],[-304.39,-273.72],[-303.51,-272.97],[-305.75,-271.92],[-307.30,-272.23]].entries()){
    gardenTree(art,a,b,.78+i%2*.19,48+i*9);
    shrub(art,a-.19,b+.27,.20,52+i);
  }
  const basin=oval(-306.10,-273.15,.365,.23,24);
  art.grade(basin,.053,'#b3a886');
  art.water(oval(-306.10,-273.15,.30,.17,24),.066,'#498b9d');
  for(const p of [[-307.57,-273.33],[-305.77,-272.91],[-303.37,-272.99]] as Ring)art.uplight(...p,2.1,4.8);
  art.grade(parking,.046,'#999489');
  parkingSpaces(art,[-315.67,-265.09],[-315.24,-263.30],5,1);
  for(const edge of perimeter){
    compoundWall(art,edge,.18,'#b4a38d');
    yield;
  }
}

function* venkateshwara(art:SiteArt) {
  const lot=grounds.venkateshwara;
  art.grade(lot.forecourt,.035,'#b6aa98');
  for(const [i,part] of parts.venkateshwara.entries()){
    const {y,top,faces}=base(art,{...part,h:i?part.h:.27},i?'#c9bb9e':'#b6a58e',i?'#aaa28f':'#baaf9b');
    const front=edgeFacing(faces,-.93,.32);
    if(i===0){
      const inner:Ring=[[-311.86,-269.86],[-309.71,-269.58],[-309.93,-268.57],[-312.02,-268.79]];
      art.prism(inner,top-.01,.27,'#c3ac8d','#d0b38f');
      roofEdge(art,inner,top+.278,'#ddc7a5',.039);
      for(const [x,z] of [[-313.72,-268.75],[-313.58,-269.56],[-312.65,-269.75]]){
        art.box(x,z,.47,.39,.16,top,'#c7b699',-.12);
        art.cylinder(x,z,.23,.145,top+.147,'#c4a77d',8,.115);
        art.cylinder(x,z,.12,.15,top+.285,'#dfb76c',8,.031);
      }
      for(const [index,face] of walls(art,inner).entries()){
        face.ledge(.08,.92,top+.02,top+.087,.04,'#e0c6a1');
        face.panel(.32,.68,top+.097,top+.215,index===2?'#71634c':'#88785f','solid',.024);
      }
    }
    for(const face of faces){
      face.ledge(.02,.98,top-.101,top-.04,.075,'#d8c4a6');
      if(face.length<.82)continue;
      const count=Math.max(1,Math.floor(face.length/.41));
      for(let n=0;n<count;n++){
        const t=(n+.5)/count,w=.030/face.length;
        face.ledge(t-w,t+w,y+.055,top-.10,.05,'#e0cbab');
        face.panel((n+.63)/count,(n+.92)/count,y+.10,top-.15,'#777769',i?'glass':'metal',.027);
      }
    }
    const p=across(front,.50,.145);
    art.glow(...p,y+.36,2.6,6.2);
    if(i===0){
      const [x,z]=[-310.85,-269.17];
      art.cylinder(x,z,.47,.17,top+.265,'#bf9153',8,.35);
      art.cylinder(x,z,.35,.22,top+.43,'#d4a749',8,.21);
      art.cylinder(x,z,.19,.174,top+.644,'#dcb657',8,.04);
    }
    yield;
  }
  for(const path of lot.walls)compoundWall(art,path,.22,'#bba98a');
  art.box(-312.68,-264.02,.85,.29,.23,art.floor(-312.68,-264.02),'#b3a289',-.11);
  art.box(-312.68,-264.02,.90,.34,.048,art.floor(-312.68,-264.02)+.222,'#c7bca4',-.11);
  const gate=lot.gateway;
  const [a,b]=gate,[x,z]=[(a[0]+b[0])/2,(a[1]+b[1])/2],y=art.floor(x,z);
  for(const [u,v] of gate)art.box(u,v,.27,.22,.49,art.floor(u,v)-.035,'#849492');
  const colors=['#c4b9a1','#d2c6ae','#c7bda5','#d5c9af','#d7cab0'];
  art.box(x,z,.38,1.10,.055,y+.436,'#b6b9a7',-.13);
  for(let i=0;i<4;i++){
    art.box(x-.33+i*.071,z,.090,.90-i*.08,.036+i*.024,y-.024,'#a58f7c',-.13);
  }
  const angle=-.13;
  for(let i=0;i<5;i++){
    const width=1.12-i*.164,height=y+.487+i*.162;
    art.box(x,z,.32-i*.033,width,.137,height,colors[i],angle);
    art.box(x,z,.36-i*.032,width+.047,.033,height+.129,'#e2d6bd',angle);
    for(const t of [-.25,0,.25]){
      art.cylinder(x-.176+i*.017,z+t*width,.042,.105,height+.021,i%2?'#a79b86':'#b1a593',7,.026);
      art.cylinder(x-.194+i*.017,z+t*width,.028,.053,height+.105,'#ddd2bc',7,.012);
    }
  }
  for(const d of [-.19,-.095,0,.095,.19])art.cylinder(x,z+d,.028,.093,y+1.28,'#c4ad77',9,.012);
  art.glow(x,z,y+.57,2,6);
  art.path([[-316.16,-264.96],[-315.65,-264.99],[x,z],[-314.59,-265.03]],.48,.065,'#bdaf98');
  for(const [i,[a,b]] of [[-315.10,-266.48],[-313.95,-263.39],[-310.9,-262.98]].entries()){
    gardenTree(art,a,b,.68+i*.12,75+i);
  }
}

export function buildBanjaraRoadside(art:SiteArt,key:BanjaraRoadsideSite) {
  if(centralSite(key))return centralCorridor(art,key,centralPlaces[key].footprintHeights[0]);
  if(key==='greenpark'||key==='marigold')return greenlandsHotel(art,key);
  if(key==='levantage'||key==='theory'||key==='beyond'||key==='tanishq')return jubileeFrontage(art,key);
  if(key==='sai')return sai(art);
  if(key==='venkateshwara')return venkateshwara(art);
  return storefront(art,key);
}
