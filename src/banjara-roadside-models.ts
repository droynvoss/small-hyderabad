import { compoundWall, gardenTree, shrub } from './alwal-scenery';
import { edgeFacing, facadeMark, equipment, roofEdge, walls, word, type Wall } from './hitec-facade';
import { parkingSpaces } from './landmark-parking';
import { exterior, frame, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { BanjaraRoadsideSite } from './banjara-roadside-places';
import survey from './banjara-roadside-survey.json';
import broadwayFootprint from './banjara-bsr-one-footprint.json';

type ShopKey = Exclude<BanjaraRoadsideSite,'sai'|'venkateshwara'>;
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
  broadway:{color:'#55646a',roof:'#b9b7ae',front:[-.25,.96],floor:.66,signs:[
    ['FOODSTORIES',.73,.475,.36,'#f2dfb4'],['BROADWAY',.28,.515,.40,'#f2efe1'],
  ]},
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

function* storefront(art:SiteArt,key:ShopKey) {
  const part=parts[key][0],spec=shopfronts[key];
  const {axis,y,top,faces}=base(art,part,spec.color,spec.roof);
  const [dx,dz]=spec.front;
  const streetEdges=faces.filter(face=>face.length>.64&&face.nx*dx+face.nz*dz>.79);
  const front=edgeFacing(streetEdges.length?streetEdges:faces,dx,dz);
  const openFront=key==='broadway'||key==='karafa'||key==='qmart'||key==='concu';
  const facadeWidth=key==='concu'?.60:.92;
  const first=(1-facadeWidth)/2,last=1-first;
  const nose=key==='broadway'?.25:key==='alliance'?.16:.13;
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
    front.ledge(.035,.96,y+.599,y+.686,.28,'#c7c2b3');
    front.ledge(.07,.93,y+.418,y+.565,.09,'#38443f');
    front.ledge(.075,.94,top-.073,top+.07,.14,'#55656d');
    const planting=[across(front,.14,.31),across(front,.81,.31)];
    compoundWall(art,planting,.11,'#85877a');
    for(let n=0;n<9;n++)shrub(art,...across(front,.17+n*.074,.27),.17,n+612);
    for(const t of [.22,.67])gardenTree(art,...across(front,t,.37),.77,611+t*100);
    for(const t of [.13,.29,.46,.61,.80]){
      const p=across(front,t,.27);
      art.glow(p[0],p[1],y+.60,2.8,6);
    }
    equipment(art,axis,-.26,-.27,.99,.69,top,.19);
    const [sides,...roadside]=grounds.broadway.walls;
    compoundWall(art,sides,.23,'#9d9b8c');
    for(const edge of roadside)compoundWall(art,edge,.14,'#86877b');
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
    const depth=key==='broadway'||key==='zouq'||key==='qmart'?.102:.077;
    if(key==='broadway')facadeMark(front,caption,t,y+.49,front.length*fraction,.125,.106,color);
    else if(caption==='Q MART')facadeMark(front,caption,t,y+height,.378,.368,depth,color);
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
  if(key==='sai')return sai(art);
  if(key==='venkateshwara')return venkateshwara(art);
  return storefront(art,key);
}
