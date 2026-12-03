import { allSaintsYard, wesleyYard } from './cantonment-churchyards';
import { cross, doorOn, gable, wideSteps, yard, type Yard } from './heritage-district-kit';
import { edgeFacing, roofEdge, walls, type Wall } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import outlines from './cantonment-layout.json';

const coral='#cb796d',shade='#b6685d',cream='#e8dfcc',stone='#c5beae';
const white='#e5e1d7',tile='#a86451',tileShade='#905544',glass='#627a7a';
const floor=(art:SiteArt,p:Ring)=>Math.min(...p.map(point=>art.floor(...point)))-.082;

function shell(art:SiteArt,s:Yard,u:number,v:number,w:number,d:number,y:number,h:number,paint:string,roof=paint) {
  const p=s.rectangle(u,v,w,d),base=floor(art,p);
  art.prism(p,base,y+h-base,paint,roof);
  return p;
}

function rib(art:SiteArt,s:Yard,u:number,v:number,y:number,scale:number) {
  const [x,z]=s.at(u,v);
  s.box(u,v,.129*scale,.130*scale,.25*scale,y,coral);
  for(const loft of [.014,.115,.231])
    s.box(u,v,.165*scale,.164*scale,.026*scale,y+loft*scale,cream);
  art.cylinder(x,z,.086*scale,.245*scale,y+.253*scale,tile,4,.012*scale);
  for(const h of [.28,.338,.392]){
    const width=(.16-(h-.253)*.52)*scale;
    s.box(u,v,width,width,.015*scale,y+h*scale,'#da8b77');
  }
  cross(art,s,u,v,y+.488*scale,.060*scale,'#b49b7d');
}

function steppedButtress(s:Yard,u:number,v:number,y:number,h:number,pale=false) {
  const body=pale?white:coral,trim=pale?stone:cream;
  s.box(u,v,.108,.137,h,y,body);
  for(const level of [.03,h*.43,h*.74,h-.022]){
    s.box(u,v,.136,.155,.022,y+level,trim);
  }
}

function lancet(art:SiteArt,wall:Wall,t:number,y:number,width:number,height:number,paint:string,accent:string) {
  const [x,,z]=wall.point(t,y,.032),angle=Math.atan2(wall.nx,wall.nz);
  art.arch(x,z,y,width,height,angle,paint);
  const a=x+wall.nx*.013,b=z+wall.nz*.013;
  art.arch(a,b,y+.025,width*.77,height*.87,angle,glass,true,'glass');
  art.arch(a+wall.nx*.005,b+wall.nz*.005,y+.041,width*.65,height*.78,angle,accent,true,'window-light');
  art.box(a+wall.nx*.012,b+wall.nz*.012,.014,.016,height*.62,y+.026,paint,angle);
  wall.ledge(t-width*.52/wall.length,t+width*.52/wall.length,y-.024,y+.015,.057,paint);
  wall.panel(t-width*.38/wall.length,t+width*.38/wall.length,y+height*.41,y+height*.45,paint,'solid',.056);
}

function crenels(s:Yard,u:number,v:number,width:number,y:number) {
  const count=Math.max(2,Math.round(width/.147));
  const step=width/count;
  for(let i=0;i<count;i++){
    const x=u+step*(i+.5-count/2);
    s.box(x,v,step*.58,.051,.074,y,coral);
    s.box(x,v,step*.67,.065,.010,y+.067,cream);
  }
}

function frontGable(art:SiteArt,face:Yard,width:number,y:number,rise:number,color:string,edge:string,crenellated=false) {
  const left=face.point(-width/2,0,y),right=face.point(width/2,0,y),top=face.point(0,0,y+rise);
  art.surface([left,right,top],color);
  for(const side of [-1,1]){
    art.beam(face.point(0,.016,y+rise),face.point(side*width/2,.016,y),.039,edge);
    if(crenellated){
      const count=Math.round(width/.19);
      for(let i=1;i<=count;i++){
        const t=i/(count+.5),h=y+rise*(1-t);
        face.box(side*t*width*.5,.01,.053,.055,.067,h,color);
        face.box(side*t*width*.5,.01,.060,.060,.012,h+.061,edge);
      }
    }
  }
}

function rose(art:SiteArt,face:Yard,y:number,r:number) {
  for(const [index,[radius,v,paint]] of ([[r,.018,cream],[r*.79,.026,'#52676b'],[r*.66,.033,'#d1a481']] as const).entries()){
    const shape=Array.from({length:32},(_,i)=>{
      const angle=i/32*Math.PI*2,clover=radius*(.86+.14*Math.cos(angle*4));
      return face.point(Math.cos(angle)*clover,v,y+Math.sin(angle)*clover);
    });
    art.surface(shape,paint,index===2?'window-light':'solid');
  }
  for(const axis of [-1,1]){
    art.beam(face.point(0,.048,y),face.point(axis*r*.65,.048,y),.012,cream);
    art.beam(face.point(0,.048,y),face.point(0,.048,y+axis*r*.65),.012,cream);
  }
}

function saintsDoors(art:SiteArt,s:Yard,w:number,y:number,main:boolean,u:number) {
  const slab=s.rectangle(u,-.043,w,.15);
  art.prism(slab,y,.16,cream,cream);
  const face=edgeFacing(walls(art,slab),-1,0),center=.5;
  const width=main?.62:.31,h=main?.78:.48,base=y+.126;
  const [x,,z]=face.point(center,base,.015),angle=Math.atan2(face.nx,face.nz);
  for(const [i,scale] of [1.10,1.02,.92].entries()){
    const d=i*.018;
    art.arch(x+face.nx*d,z+face.nz*d,base,width*scale,h*scale,angle,i===1?'#b9aa96':cream);
  }
  art.arch(x+face.nx*.049,z+face.nz*.049,base+.008,width*.81,h*.86,angle,'#d3cfc2');
  const at=(u:number,v:number)=>face.point(.5+u/face.length,base+v,.06);
  art.beam(at(0,0),at(0,h*.82),.012,'#5b5c56');
  for(const row of [.065,h*.40]){
    art.beam(at(-width*.38,row),at(width*.38,row),.009,'#494644');
    for(const side of [-1,1]){
      art.beam(at(0,row+h*.23),at(side*width*.34,row+.012),.011,'#434744');
      const u=side*width*.28,r=width*.064;
      for(let i=1;i<=7;i++){
        const a=i*.69,b=(i-1)*.69;
        art.beam(at(u+r*Math.cos(a),row+.045+r*Math.sin(a)),at(u+r*Math.cos(b),row+.045+r*Math.sin(b)),.007,'#434744');
      }
    }
  }
  wideSteps(art,s,u,.408,w,.136,.40,y-.015,'#d7d2c4',5);
}

export function* allSaints(art:SiteArt) {
  const [footprint,annex]=outlines.saints as Ring[];
  const f=frame(footprint),s=yard(art,f.x,f.z,-f.angle),y=s.grade(0,0)+.046;
  const length=f.w,aisle=f.d+.28,nave=aisle*.57,upper=1.19,lower=.67;
  const lowerOutline=shell(art,s,0,0,length,aisle,y,lower,coral,shade);
  const upperOutline=shell(art,s,-.035,0,length-.04,nave,y,upper,coral,shade);
  gable(art,s,-.035,0,length+.012,nave+.015,y+upper,.367,tile,tileShade);
  roofEdge(art,lowerOutline,y+lower,cream,.055);
  roofEdge(art,upperOutline,y+upper,cream,.045);

  for(const [p,high] of [[lowerOutline,false],[upperOutline,true]] as const){
    for(const edge of walls(art,p)){
      if(edge.length<length*.68)continue;
      const bays=7,offset=high?.031:.050;
      const side=Math.sign(edge.nz);
      for(let i=0;i<bays;i++){
        const t=(i+.5)/bays;
        lancet(art,edge,t,y+(high?.765:.211),high?.247:.298,high?.287:.384,cream,i%2?'#cda998':'#e0bd82');
      }
      edge.ledge(0,1,y+(high?1.124:.595),y+(high?1.171:.633),offset,cream);
      for(let i=0;i<=bays;i++){
        const u=length*(i/bays-.5)*.95,v=side*(high?nave:aisle)*.51;
        steppedButtress(s,u,v,y+(high?.662:0),high?.55:.66);
        rib(art,s,u,v,y+(high?upper:lower),high?.78:.55);
      }
      crenels(s,0,side*(high?nave:aisle)*.50,length-.06,y+(high?upper:lower));
      yield;
    }
  }

  const entry=yard(art,...s.at(-length*.50-.013,0),s.turn+Math.PI/2);
  frontGable(art,entry,nave+.05,y+upper,.367,coral,cream,true);
  rose(art,entry,y+1.253,.16);
  cross(art,entry,0,.018,y+1.54,.18,'#536877');
  saintsDoors(art,entry,nave+.05,y,true,0);
  for(const side of [-1,1]){
    const u=side*(nave*.5+(aisle-nave)*.29);
    saintsDoors(art,entry,(aisle-nave)*.47,y,false,u);
    rib(art,entry,side*nave*.54,.037,y+upper-.023,.96);
    rib(art,entry,side*aisle*.51,.037,y+lower-.033,.72);
  }
  yield;
  const towerU=length*.5-.39;
  const tower=shell(art,s,towerU,0,.78,.85,y,1.63,coral,'#ac8270');
  for(const edge of walls(art,tower)){
    lancet(art,edge,.36,y+1.201,.154,.263,cream,'#d1aa88');
    lancet(art,edge,.64,y+1.201,.154,.263,cream,'#d1aa88');
    edge.ledge(0,1,y+1.487,y+1.548,.053,cream);
  }
  for(const u of [-.343,.343])for(const v of [-.38,.38])rib(art,s,towerU+u,v,y+1.565,1.01);
  roofEdge(art,tower,y+1.60,cream,.048);
  for(const side of [-1,1]){
    crenels(s,towerU,side*.41,.66,y+1.603);
    const end=yard(art,...s.at(towerU+side*.367,0),s.turn+Math.PI/2);
    crenels(end,0,0,.70,y+1.603);
  }
  const annexFrame=frame(annex),a=yard(art,annexFrame.x,annexFrame.z,-annexFrame.angle),h=a.grade(0,0);
  shell(art,a,0,0,annexFrame.w,annexFrame.d,h,.42,'#c3ac97',tile);
  gable(art,a,0,0,annexFrame.w+.05,annexFrame.d+.06,h+.42,.15,tile,tileShade);
  for(const offset of [-.52,.52]){
    art.uplight(...entry.at(offset,.63),1.72,3.05);
    art.uplight(...s.at(.70,offset*1.94),1.59,3.1);
  }
  yield* allSaintsYard(art);
}

function louver(art:SiteArt,side:Wall,t:number,y:number,h:number,w:number) {
  const [x,,z]=side.point(t,y,.025),angle=Math.atan2(side.nx,side.nz);
  art.arch(x,z,y,w,h,angle,'#d8d4c6');
  art.arch(x+side.nx*.018,z+side.nz*.018,y+.022,w*.80,h*.87,angle,'#656963');
  for(let i=0;i<7;i++){
    const half=w*.33/side.length;
    side.panel(t-half,t+half,y+.042+i*.036,y+.052+i*.036,'#a8ada2','solid',.052);
  }
}

function wesleyTower(art:SiteArt,s:Yard,y:number) {
  const d=.55,w=.53,spireBase=1.51;
  const p=shell(art,s,0,0,w,d,y,spireBase,white,'#bbbeb3');
  for(const side of walls(art,p)){
    side.ledge(0,1,y+.685,y+.747,.035,'#d6d1c4');
    side.ledge(0,1,y+1.452,y+1.493,.032,'#c6c5bb');
    for(const t of [.36,.64]){
      lancet(art,side,t,y+.83,.115,.239,stone,'#cfb18b');
      louver(art,side,t,y+1.11,.31,.105);
    }
    for(let i=0;i<10;i++)for(const t of [0,.82]){
      side.ledge(t,t+.18,y+.112+i*.129,y+.131+i*.129,.021,'#d6d2c6');
    }
  }
  const front=edgeFacing(walls(art,p),-1,0);
  doorOn(art,front,.50,y+.09,.30,.43,stone,'#735744');
  const apex=s.point(0,0,y+2.43),ring=s.rectangle(0,0,w+.013,d+.013);
  for(let j=0;j<ring.length;j++){
    const [x,z]=ring[j],[a,b]=ring[(j+1)%ring.length];
    art.surface([[x,y+spireBase,z],[a,y+spireBase,b],apex],['#aeb8b6','#a1adad','#adb7b6','#9da9ac'][j]);
    art.beam([x,y+spireBase,z],apex,.011,'#b9c2bd');
  }
  art.cylinder(...s.at(0,0),.022,.081,y+2.424,'#7c817a',7,.008);
  const stairs=yard(art,...s.at(-.35,0),s.turn+Math.PI/2);
  wideSteps(art,stairs,0,.23,.48,.09,.22,y-.014,'#8f9087',4);
}

export function* garrisonWesley(art:SiteArt) {
  const [footprint,hall]=outlines.wesley as Ring[];
  const f=frame(footprint),s=yard(art,530.0,-821.57,-f.angle),y=s.grade(0,0)+.046;
  const body=shell(art,s,.01,-.095,2.13,.90,y,.79,white);
  const south=shell(art,s,.48,.54,1.56,.61,y,.61,white);
  const north=shell(art,s,.48,-.68,1.43,.40,y,.56,white);
  gable(art,s,.01,-.095,2.20,.94,y+.788,.461,tile,tileShade);
  gable(art,s,.48,.54,1.61,.64,y+.609,.149,tile,tileShade);
  gable(art,s,.48,-.68,1.50,.43,y+.563,.139,tile,tileShade);
  for(const p of [body,south,north]){
    for(const side of walls(art,p)){
      if(side.length<1.4)continue;
      for(const t of [.25,.50,.75])lancet(art,side,t,y+.175,.235,.315,'#d9d5c8','#d7b98c');
    }
  }

  const entrance=yard(art,...s.at(-1.062,-.095),s.turn+Math.PI/2);
  frontGable(art,entrance,.92,y+.785,.466,white,stone);
  cross(art,entrance,0,.012,y+1.24,.158,'#717e73');
  art.arch(...entrance.at(0,.017),y+.765,.196,.167,entrance.angle,'#b8b5a8');
  const porch=entrance.rectangle(0,.181,.584,.34);
  art.prism(porch,y-.03,.565,white);
  const outer=yard(art,...entrance.at(0,.353),entrance.turn);
  frontGable(art,outer,.60,y+.53,.249,white,'#c9c9bf');
  const front=edgeFacing(walls(art,porch),-1,0);
  doorOn(art,front,.50,y+.09,.324,.419,'#d2ccbd','#634e42');
  wideSteps(art,entrance,0,.636,.75,.136,.29,y-.046,'#96978e',5);
  for(const side of [-1,1]){
    const u=side*.34;
    art.beam(entrance.point(u,.44,y+.25),entrance.point(u,.65,y+.165),.022,'#767e78');
    art.beam(entrance.point(u,.65,y+.056),entrance.point(u,.65,y+.165),.014,'#767e78');
  }
  const [px,pz]=s.at(-1.008,-.585);
  art.cylinder(px,pz,.088,.703,y,white,4,.075);
  art.cylinder(px,pz,.079,.295,y+.70,'#c9ceca',4,.008);
  const t=yard(art,...s.at(-.845,.66),s.turn);
  wesleyTower(art,t,y);
  yield;
  const northHall=frame(hall),n=yard(art,northHall.x,northHall.z,-northHall.angle),hy=n.grade(0,0);
  const building=shell(art,n,0,0,northHall.w,northHall.d,hy,.46,'#d4ccba','#a98668');
  gable(art,n,0,0,northHall.w+.07,northHall.d+.08,hy+.455,.18,'#a47f60','#876853');
  for(const side of walls(art,building))if(side.length>1){
    for(const t of [.25,.5,.75])side.panel(t-.068,t+.068,hy+.182,hy+.341,'#6c7f7e','glass');
  }
  art.uplight(...s.at(-1.45,.75),1.95,3.35);
  art.uplight(...s.at(-1.61,-.55),1.62,3.45);
  yield* wesleyYard(art);
}

