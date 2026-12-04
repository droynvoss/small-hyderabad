import { drawNilayamGardens } from './alwal-gardens';
import { doorOn, flutedColumn, wideSteps, yard } from './heritage-district-kit';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { exterior, frame, oval, type Ring, type SiteArt } from './site-model-kit';
import { karmanghatTankOpening, type EasternAndIsbKey, type SurveyPart } from './eastern-and-isb-sites';
import survey from './eastern-and-isb-survey.json';
import { gate, parkedCar, patterns, trees, wallLine } from './saidabad-art';
import { along, litWalk } from './southeast-art';

const easternSurvey=survey as unknown as Record<EasternAndIsbKey,{parts:SurveyPart[];boundary?:Ring}>;

const cream='#dfd7bf',sand='#bcae94',ink='#46585a';
const pane=['#718d94','#7e9b9e','#597b81','#8ca1a0'];

function shell(art:SiteArt,{p,at}:Pick<SurveyPart,'p'|'at'>,height:number,base:string,roof:string) {
  const outline=exterior(p),baseY=art.floor(...at)-.05,top=baseY+height+.05;
  art.prism(outline,baseY,height+.05,base,roof);
  return {outline,baseY,top,faces:walls(art,outline),f:frame(outline)};
}

function nameplate(face:Wall,name:string,y:number,lit=false) {
  const dot=Math.min(.062,face.length*.83/(name.length*4+3));
  if(dot<.009)return;
  const half=dot*(name.length*4+3)/(2*face.length);
  face.panel(.5-half,.5+half,y-dot*3.15,y+dot*3.15,'#434f4e',lit?'glass':'solid',.110);
  word(face,name,.5,y,dot,'#f3e3b9',false,.118);
}

function entries(art:SiteArt,face:Wall,y:number,glazed=false) {
  const [x,,z]=face.point(.5,y,.22),angle=Math.atan2(face.nx,face.nz);
  const width=Math.min(2.30,face.length*.73);
  art.box(x,z,width,.51,.073,y+.43,cream,angle);
  face.panel(.50-width*.39/face.length,.50+width*.39/face.length,y+.05,y+.41,'#64828b','glass',.039);
  const [a,,b]=face.point(.5,y,.48);
  art.uplight(a,b,2.7,5.5);
  for(const sign of [-1,1]){
    const [u,,v]=face.point(.5+sign*width*.37/face.length,y,.38);
    art.box(u,v,.075,.084,.40,y,glazed?'#aeb9b6':sand,angle);
    if(glazed)art.uplight(u,v,1.6,3.1);
  }
}

function windows(face:Wall,baseY:number,height:number,floors:number,seed:number,office=false) {
  if(face.length<.27||height<.34)return;
  const level=(height-.12)/floors;
  const bays=Math.min(30,Math.max(1,Math.round(face.length/(office?.52:.48))));
  for(let floor=0;floor<floors;floor++){
    const y=baseY+.105+floor*level;
    if(office)face.panel(.013,.987,y+.024,y+level*.81,pane[(seed+floor)%pane.length],'glass',.024);
    for(let bay=0;bay<bays;bay++){
      const a=(bay+.17)/bays,b=(bay+.82)/bays;
      if(!office)face.panel(a,b,y,y+level*.67,pane[(seed+bay)%pane.length],'glass',.021);
      if((seed*3+floor*7+bay*5)%14<2)face.panel(a,b,y+.026,y+level*.65,'#e2c191','lamp',.031);
      if(office){
        const u=(bay+.035)/bays;
        face.panel(u,u+Math.min(.026/face.length,.4/bays),y+.024,y+level*.85,'#a6afaa','metal',.037);
      }else if(floor>0&&bay%2===0)face.ledge(a,b,y-.038,y+.010,.068,'#c8bb9f');
    }
    if(office)face.ledge(.01,.99,y+level*.85,y+level*.97,seed%3===0?.10:.055,'#b3b6ae');
  }
}

function roofRidge(art:SiteArt,f:ReturnType<typeof frame>,y:number,rise:number,left:string,right:string) {
  const w=f.w*.47,d=f.d*.47;
  const t=(u:number,v:number,high:number):[number,number,number]=>{const [x,z]=f.at(u,v);return [x,high,z];};
  const a=t(-w,-d,y),b=t(w,-d,y),c=t(w,d,y),e=t(-w,d,y);
  const r=t(-w,0,y+rise),s=t(w,0,y+rise);
  art.surface([a,r,s,b],left);
  art.surface([e,c,s,r],right);
  art.surface([a,e,r],cream);
  art.surface([b,s,c],cream);
  art.beam(r,s,.038,left);
}

function* officeBlocks(art:SiteArt,key:'pocharam'|'nslOne'|'nslTwo') {
  const tall=key!=='pocharam';
  const heights=key==='pocharam'?[5.05,4.27,4.15,4.47,1.55,3.18]:key==='nslOne'?[6.02,6.0]:[6.55];
  const frontage=key==='nslOne'?1.08:key==='nslTwo'?1.50:.68;
  for(const [part,record] of easternSurvey[key].parts.entries()){
    const height=heights[part],floors=tall?(key==='nslOne'?13:14):[10,8,8,9,4,7][part];
    const {outline,baseY,top,faces,f}=shell(art,record,height,tall?'#819692':'#bab6a6',tall?'#a7b0a7':'#bbb8aa');
    const main=edgeFacing(faces,Math.sin(frontage),Math.cos(frontage));
    for(const [i,face] of faces.entries()){
      if(tall&&face.length>1.40){
        const slice=Math.max(.035,.11/face.length);
        for(const v of [.06,.90])face.ledge(v,v+slice,baseY+.14,top-.06,.143,'#8b9d97');
      }
      windows(face,baseY,height,floors,i+part*2,true);
      if((tall&&face===main)||(!tall&&face.length>4&&part===0)){
        face.ledge(.14,.28,baseY+.34,top-.15,.178,tall?'#a4aeaa':'#cbc7b2');
        face.ledge(.67,.78,baseY+.34,top-.15,.178,tall?'#a4aeaa':'#cbc7b2');
        face.ledge(.32,.65,top-.36,top-.11,.19,'#c6c9b8');
      }
      yield;
    }
    roofEdge(art,outline,top,tall?'#bec7ba':'#d2ccba',tall?.112:.065);
    for(let j=0;j<2;j++)equipment(art,f,(j-.5)*f.w*.25,0,.62,.45,top,.16);
    if(!part){
      nameplate(main,tall?(key==='nslOne'?'NSL ARENA I':'NSL ARENA II'):'INFOSYS',top-.22);
      entries(art,main,baseY,true);
      for(let t=0;t<6;t++){
        const [x,,z]=main.point((t+.5)/6,baseY,.9+(t%2)*.44);
        art.tree(x,z,.44+(t%3)*.12,'#78936f',t%3!==1);
        if(t%2===0)poleLight(art,x,z+.12,.58);
      }
    }
  }
}

function canopy(art:SiteArt,site:ReturnType<typeof yard>,x:number,z:number,y:number) {
  for(const e of [-1,1])for(const v of [-1,1]){
    const p=site.at(x+e*.76,z+v*.72);
    art.box(...p,.096,.096,.69,y,'#c2a57c',site.angle);
  }
  const roof=site.rectangle(x,z,1.75,1.7);
  art.prism(roof,y+.67,.09,'#a36d4e','#b78762');
  roofRidge(art,frame(roof),y+.751,.24,'#9e654d','#b27a5c');
}

function* shilpa(art:SiteArt) {
  for(const [index,p] of easternSurvey.miniShilpa.parts.entries()){
    const h=index===9?.85:Math.min(1.20,Math.max(.44,p.h??.65));
    const {outline,baseY,top,faces,f}=shell(art,p,h,'#bd9777','#a47c63');
    roofEdge(art,outline,top,'#c19b74',.035);
    if(f.w<2.7&&f.d<2.6)roofRidge(art,f,top+.012,.10,'#a36c57','#b27459');
    else windows(edgeFacing(faces,.60,.80),baseY,h,Math.round(h/.34),index);
    yield;
  }
  const stage=yard(art,960.5,244.0,-.28),y=stage.grade(0,0);
  const part=(r:number,t:number):[number,number]=>stage.at(Math.cos(t)*r,Math.sin(t)*r*.68);
  for(let tier=0;tier<8;tier++){
    const r=2.15+tier*.36;
    const row=Array.from({length:23},(_,i)=>part(r,i*Math.PI/22));
    const inside=Array.from({length:23},(_,i)=>part(r-.34,(22-i)*Math.PI/22));
    art.prism([...row,...inside],y-.044,.11+tier*.092,'#a7755d',tier%2?'#c29e7e':'#d2ab84');
  }
  const deck=stage.rectangle(0,-.63,5.35,1.52);
  art.prism(deck,y-.025,.30,'#af7b5c','#dbb48a');
  art.prism(stage.rectangle(0,-1.34,5.36,.18),y-.03,.92,'#9f6b52','#cfaa7f');
  for(const side of [-1,1]){
    const p=stage.at(side*2.75,-1.10);
    art.cylinder(...p,.075,1.45,y,'#696761',8);
    art.uplight(...p,2.65,7);
  }
  const court=yard(art,973.7,242.1,-.46);
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const [x,z]=court.at(side*1.07,(i-2)*1.91);
      if(i%2===0){canopy(art,court,side*1.07,(i-2)*1.91,art.floor(x,z));yield;}
      else poleLight(art,x,z,.48);
    }
  }
  const gate=yard(art,953.4,246.8,-.27),floor=gate.grade(0,0);
  gate.box(0,0,2.68,.30,.17,floor+.76,'#be8b61');
  gate.box(0,0,2.92,.54,.12,floor+.93,'#b68663');
  for(const side of [-1,1]){
    gate.box(side*1.11,0,.22,.42,.80,floor,'#b48869');
    const [x,z]=gate.at(side*1.54,.34);
    const g=art.floor(x,z);
    art.box(x,z,.28,.46,.10,g,'#a8795d',gate.angle);
    art.ellipsoid(x,z,g+.42,.105,.10,.22,'#ae684d',gate.angle);
    for(const u of [-.07,.07])for(const v of [-.135,.12]){
      const [a,b]=gate.at(side*1.54+u,.34+v);
      art.cylinder(a,b,.036,.27,g+.099,'#a66245',6,.028);
    }
    const [u,v]=gate.at(side*1.54,.52);
    art.ellipsoid(u,v,g+.58,.075,.21,.075,'#a6664a');
    art.uplight(x,z,1.55,4);
  }
}

function* research(art:SiteArt,key:'ccmb'|'iict') {
  const data=easternSurvey[key],isClover=key==='ccmb';
  for(const [index,record] of data.parts.entries()){
    if(record.kind==='main')continue;
    const h=Math.max(.43,Math.min(1.58,record.h??.56));
    const {faces,f,baseY,top,outline}=shell(art,record,h,isClover?'#b7aaa0':'#c6bbaa','#9d9c90');
    if(f.w>1.85&&f.d>1.4){roofEdge(art,outline,top,'#bdb1a2',.047);equipment(art,f,0,0,.40,.28,top,.10);}
    for(const [i,face] of faces.entries())windows(face,baseY,h,Math.max(1,Math.round(h/.37)),index+i);
    yield;
  }
  if(isClover){
    const center:[number,number]=[812.1,-173.7],f=yard(art,...center,.49),base=f.grade(0,0);
    const hub=oval(...center,1.62,1.57,24,.49);
    art.prism(hub,base-.06,2.00,'#ccc0a9','#a39f91');
    roofEdge(art,hub,base+1.94,'#d1c7ae',.073);
    art.prism(oval(...center,1.07,1.06,22,.49),base+1.96,.24,'#afada0','#799393');
    for(let i=0;i<4;i++){
      const a=.49+i*Math.PI/2,x=center[0]+Math.cos(a)*2.20,z=center[1]+Math.sin(a)*2.20;
      const ring=oval(x,z,2.67,1.33,24,-a);
      const {outline,baseY,top,faces}=shell(art,{p:ring,at:[x,z]},1.55,'#bdafa0','#a89e8d');
      roofEdge(art,outline,top,'#d2c0a6',.060);
      for(const [j,face] of faces.entries())windows(face,baseY,1.55,4,j+i);
      const [u,v]=f.at(i<2?3.1:-3.1,i%2?2.2:-2.2);
      art.uplight(u,v,2.5,5);
      yield;
    }
    const [x,z]=f.at(.11,4.9);
    art.path([[x,z],f.at(0,3.4)],.75,.04,'#c8bc9d');
    poleLight(art,x,z,.54);
  }else{
    const f=yard(art,790.3,-195.4,-.58),base=f.grade(0,0);
    const block=f.rectangle(0,0,8.5,3.6);
    const {faces,baseY,top,outline}=shell(art,{p:block,at:f.at(0,0)},1.60,'#ded3bd','#aaa79a');
    for(const [n,face] of faces.entries())windows(face,baseY,1.6,4,n);
    roofEdge(art,outline,top,'#c4bea8',.074);
    f.box(0,1.88,3.18,.40,1.56,base,'#dad4c4');
    const front=walls(art,f.rectangle(0,1.88,3.18,.40))[2];
    front.panel(.06,.94,base+.18,base+1.41,'#78929c','glass',.097);
    for(let i=1;i<9;i++)front.panel(i/9-.008,i/9+.008,base+.15,base+1.44,'#aaa99d','metal',.112);
    nameplate(front,'CSIR IICT',base+1.53);
    entries(art,front,baseY,true);
    art.path([f.at(0,2.75),f.at(0,5.0)],.64,.045,'#c5b8a4');
    for(const side of [-1,1]){
      const [x,z]=f.at(side*1.60,3.83);
      art.tree(x,z,.58,'#779261',true);
      art.uplight(x,z,2.57,5.6);
    }
    const [x,z]=f.at(0,4.25),y=art.floor(x,z);
    art.cylinder(x,z,.42,.14,y,'#b8a797',16);
    art.taperedRod([x-.14,y+.13,z],[x+.15,y+.49,z],.034,.018,'#738382');
  }
}

function* stadium(art:SiteArt) {
  const [main,annex]=easternSurvey.indoorStadium.parts;
  const {outline,baseY,top,faces,f}=shell(art,main,1.38,'#abada3','#8da6a7');
  const point=(u:number,v:number,y:number):[number,number,number]=>{const [x,z]=f.at(u,v);return [x,y,z];};
  const y=(u:number)=>top+.92*Math.sqrt(Math.max(0,1-(u/(f.w*.52))**2));
  for(let i=0;i<27;i++){
    const u=(i/27-.5)*f.w,v=((i+1)/27-.5)*f.w;
    art.surface([point(u,-f.d*.505,y(u)),point(u,f.d*.505,y(u)),
      point(v,f.d*.505,y(v)),point(v,-f.d*.505,y(v))],
      i%6===0?'#869da0':i%2?'#a4b1b0':'#a9b8b6','metal');
    if(i%3===0)art.beam(point(u,-f.d*.50,y(u)+.02),point(u,f.d*.50,y(u)+.02),.025,'#7b8d8e');
  }
  for(const v of [-f.d*.495,f.d*.495]){
    const arch=Array.from({length:21},(_,i)=>{const u=(i/20-.5)*f.w;return point(u,v,y(u));});
    art.surface([point(-f.w*.5,v,top-.04),point(f.w*.5,v,top-.04),...arch.reverse()],'#9eb2b1','metal');
  }
  roofEdge(art,outline,top,'#778b8b',.086);
  const front=edgeFacing(faces,.90,.41);
  for(const face of faces){windows(face,baseY,1.38,2,2);face.ledge(.015,.98,baseY+.31,baseY+.41,.15,'#d1c5af');}
  nameplate(front,'INDOOR STADIUM',baseY+1.17);
  entries(art,front,baseY,true);
  const other=shell(art,annex,.68,'#b5ad99','#909d96');
  roofEdge(art,other.outline,other.top,'#bfc3b3',.046);
  for(const u of [-2.8,-1.9,1.9,2.8]){const [x,z]=f.at(u,f.d*.52+.66);poleLight(art,x,z,.68);}
  yield;
}

function* kamineni(art:SiteArt) {
  for(const [index,record] of easternSurvey.kamineni.parts.entries()){
    const h=[2.33,1.01,.92,.50,1.2][index],n=index===0?6:Math.max(1,Math.round(h/.35));
    const {outline,baseY,top,faces,f}=shell(art,record,h,index===0?'#cdc7b5':'#b6baa8','#a39f90');
    for(const [j,face] of faces.entries()){
      windows(face,baseY,h,n,j+index,index===0);
      if(index===0&&face.length>2.0){
        face.ledge(.09,.18,baseY+.14,top-.07,.13,'#a8b4ad');
        face.ledge(.65,.70,baseY+.15,top-.07,.105,'#d4ccba');
      }
    }
    roofEdge(art,outline,top,'#bfb9a9',.064);
    if(!index){
      const front=edgeFacing(faces,-.89,.43);
      nameplate(front,'KAMINENI',top-.16,true);
      entries(art,front,baseY,true);
      if(front.length>2){
        front.panel(.09,.24,baseY+.14,baseY+.38,'#984745','solid',.12);
        word(front,'ER',.164,baseY+.253,.021,'#f7efe2',false,.128);
      }
      equipment(art,f,-1,0,1.18,.69,top,.16);
      equipment(art,f,.72,-.53,.90,.61,top,.13);
    }
    yield;
  }
}

function towerShrine(art:SiteArt,x:number,z:number,heading:number,style:number) {
  const f=yard(art,x,z,heading),y=art.floor(x,z),foot=style*.29+.83;
  f.box(0,0,foot+.19,foot*.83,.17,y,'#b88f65');
  const cols=['#e1ce9f','#d8b77c','#d5b899','#dac89d'];
  for(let tier=0;tier<5;tier++){
    const w=foot*(1-tier*.139),d=w*.65,h=.19+tier*.012,base=y+.17+tier*.188;
    f.box(0,0,w,d,h,base,cols[tier%cols.length]);
    f.box(0,0,w+.078,d+.069,.043,base+h-.039,'#bb986e');
    for(const side of [-1,1])for(const v of [-.29,0,.29]){
      const [a,b]=f.at(v*w,side*d*.509);
      art.ellipsoid(a,b,base+.082,.042,.065,.030,v===0?'#a49a68':'#bd9d78',f.angle);
      const [cx,cz]=f.at(v*w,side*d*.49);
      art.cylinder(cx,cz,.032,.062,base+.007,'#b69d70',8,.024);
      art.ellipsoid(a,b,base+.134,.020,.022,.019,'#c3a879',f.angle);
    }
    for(let k=0;k<9;k++)for(const side of [-1,1]){
      f.box(w*((k+.5)/9-.5),side*d*.512,.031,.024,.050,base+.14,'#c2a679');
    }
  }
  for(const u of [-.125,0,.125]){
    const [a,b]=f.at(u,0);
    art.dome(a,b,.049,.125,y+1.12,'#c2a16b',true);
  }
}

function* temple(art:SiteArt) {
  for(const [index,record] of easternSurvey.temple.parts.entries()){
    if(record.id.startsWith('9d08c2c2'))continue;
    const h=Math.min(.72,Math.max(.39,record.h??.61));
    const {outline,baseY,top,faces,f}=shell(art,record,h,index%4?'#e0cfaa':'#bfad91','#b8a68c');
    roofEdge(art,outline,top,'#ddc7a2',.052);
    if(f.w>1&&f.d>.78){
      const side=edgeFacing(faces,.89,.32);
      doorOn(art,side,.51,baseY+.042,Math.min(.30,side.length*.24),Math.min(.33,h*.67),'#ded0ae','#6c6553','round',true);
    }
    yield;
  }
  towerShrine(art,637.1,718.11,.19,1.25);
  towerShrine(art,641.05,720.0,.19,1.55);
  towerShrine(art,635.28,719.96,.19,.15);
  const grounds=yard(art,637.5,721.27,.19);
  art.path([grounds.at(-2.25,0),grounds.at(1.7,0)],.34,.043,'#d2bf9f');
  for(const dx of [-1.7,1.5]){
    const [x,z]=grounds.at(dx,.22);
    art.uplight(x,z,1.7,5);
    poleLight(art,x,z,.39);
  }
  const [x,z]=grounds.at(.34,.55),y=art.floor(x,z);
  art.cylinder(x,z,.036,1.13,y,'#a69058',8,.025);
  art.dome(x,z,.047,.105,y+1.09,'#d5aa61',true);
  yield;
  const {center,angle,length,width}=karmanghatTankOpening;
  const basin=yard(art,...center,angle),floor=basin.grade(0,0);
  const outer=basin.rectangle(0,0,2.23,2.02),opening=basin.rectangle(0,0,length,width);
  art.prism(outer,floor-.102,.167,'#b49d80','#cbb18c',[opening]);
  for(let n=0;n<8;n++){
    const rim=.095*n,w=length-rim*2,d=width-rim*2,y=floor+.039-n*.060;
    for(const side of [-1,1]){
      basin.box(0,side*d*.5,w+.08,.106,.069,y,'#b39b79');
      basin.box(side*w*.5,0,.101,d,.068,y,'#bfa787');
    }
  }
  art.water(basin.rectangle(0,0,.61,.42),0,'#536e5d',[],floor-.414);
  roofEdge(art,outer,floor+.068,'#c3ab87',.055);
  for(const [u,v] of [[-1.01,-.87],[1.01,-.87],[-1.01,.87],[1.01,.87]]){
    const point=basin.at(u,v);
    art.uplight(...point,1.35,2.4);
  }
  const porch=yard(art,633.88,721.9,.20),py=porch.grade(0,0)+.117;
  porch.box(0,0,1.29,.57,.07,py,'#c5af90');
  for(const u of [-.54,.54])for(const v of [-.19,.19])flutedColumn(art,...porch.at(u,v),py+.033,.46,.039,'#d4c4a4');
  porch.box(0,0,1.42,.65,.075,py+.485,'#ccaf88');
  porch.box(0,0,1.48,.68,.04,py+.56,'#a6775b');
  wideSteps(art,porch,0,.51,.79,.13,.29,py-.11,'#bcaa8b',5);
  gate(art,631.86,724.41,-1.36,1.02,'KARMANGHAT','#ae8d59');
  gate(art,636.20,714.94,.17,.67,'TEMPLE','#b89e74');
  const access:Ring=[[632.0,725.04],[632.27,723.63],[633.08,722.52],[634.32,722.01]];
  patterns(art,access);
  litWalk(art,access,1.95,-.25);
  wallLine(art,[[633.29,723.53],[634.29,723.8],[634.68,723.92]],.24,'#cfbd94');
  wallLine(art,[[637.85,724.34],[638.63,724.12],[639.18,722.08]],.28,'#cebb93');
  const veranda=yard(art,634.09,719.54,-1.37),vy=veranda.grade(0,0)+.09;
  veranda.box(0,0,3.23,.56,.068,vy+.46,'#a67860');
  veranda.box(0,.268,3.28,.052,.033,vy+.445,'#b88c71');
  for(let i=0;i<9;i++){
    const u=(i-4)*.386;
    veranda.box(u,.234,.037,.039,.46,vy,'#af8866');
    if(i%3===1){
      veranda.box(u+.093,.208,.084,.053,.02,vy+.435,'#e2c595','lamp');
      art.glow(...veranda.at(u+.093,.201),vy+.41,1.28,1.94);
    }
  }
  trees(art,[[632.04,719.09],[632.06,721.09],[632.26,722.66]],.69,1.31);
  along([[630.63,719.45],[630.49,722.89],[630.92,723.57]],.45,([x,z],angle,i)=>{
    if(i%4!==2)parkedCar(art,x,z,angle+.84,['#9b7767','#c5c1b1','#849493','#a8ae9a'][i%4]);
  });
  for(const p of [[632.21,724.47],[634.02,721.36],[636.30,715.14],[638.32,723.28]] as Ring)
    poleLight(art,...p,.46);
}

function* nilayam(art:SiteArt) {
  const x=597.8,z=-1109.8,f=yard(art,x,z,-.06),base=f.grade(0,0);
  for(const [index,part] of easternSurvey.nilayam.parts.entries()){
    if(part.kind==='main')continue;
    const h=Math.max(.39,Math.min(.80,part.h??.52));
    const {faces,baseY,top,outline,f}=shell(art,part,h,'#c6b69c','#a68a73');
    if(index%3===0&&f.w>.8&&f.d>.55)roofRidge(art,f,top,.11,'#af765e','#bd8a73');
    else roofEdge(art,outline,top,'#d0bea3',.032);
    for(const face of faces)windows(face,baseY,h,1,index);
    yield;
  }
  for(const [u,v,w,d,height] of [[0,.11,7.7,3.44,.82],[-3.33,-1.38,2.06,2.37,.80],[3.33,-1.38,2.06,2.37,.80]]){
    const ring=f.rectangle(u,v,w,d),{faces,top,baseY,outline}=shell(art,{p:ring,at:f.at(u,v)},height,'#e4d1ae','#b9836a');
    roofRidge(art,frame(ring),top,.32,'#ad725a','#c18b72');
    roofEdge(art,outline,top-.041,'#eee0be',.052);
    for(const face of faces)if(face.length>.45){
      const bays=Math.max(1,Math.round(face.length/.56));
      for(let i=0;i<bays;i++)doorOn(art,face,(i+.5)/bays,baseY+.08,.27,.40,cream,'#827c59','round',i%4===0);
    }
    yield;
  }
  f.box(0,1.97,2.32,.83,.082,base+.61,'#e5d6b7');
  f.box(0,2.32,2.72,.58,.082,base,'#d0bda0');
  for(const t of [-.98,-.66,.66,.98]){
    const [u,v]=f.at(t,2.31);
    flutedColumn(art,u,v,base,.63,.058,'#eadcc0');
    art.uplight(u,v,2.4,5);
  }
  art.path([f.at(0,2.6),f.at(0,9.6),f.at(-.10,15.9)],.65,.051,'#c8b397');
  for(const sign of [-1,1]){
    for(let row=0;row<4;row++){
      const v=5.1+row*2.0;
      art.grade(f.rectangle(sign*2.96,v,2.65,1.50),.043,row%2?'#84a27c':'#9cb583');
      const [u,z]=f.at(sign*2.96,v);
      art.cylinder(u,z,.35,.08,art.floor(u,z)+.045, row%2?'#978068':'#af877b',14);
      if(row%2===0)poleLight(art,...f.at(sign*1.09,v),.49);
    }
    for(let j=0;j<6;j++){
      const [u,v]=f.at(sign*(4.88+j*.07),3.89+j*2.33);
      art.tree(u,v,.82+(j%3)*.13,'#728f6d',j%2===0);
    }
  }
  const [u,v]=f.at(0,11.4),y=art.floor(u,v);
  art.cylinder(u,v,.50,.093,y,'#cabc9d',18);
  art.cylinder(u,v,.42,.018,y+.094,'#759da7',18);
  art.cylinder(u,v,.040,.21,y+.08,'#a1a197',8);
  yield* drawNilayamGardens(art);
}

const villages:[
  string,[number,number],number
][]=[['STUDENT VILLAGE 1',[-1306.8,-352.1],.58],['STUDENT VILLAGE 2',[-1347.7,-356.25],.70],
  ['STUDENT VILLAGE 3',[-1351.6,-322.3],.77],['STUDENT VILLAGE 4',[-1313.2,-315.3],.50]];

function* isbCampus(art:SiteArt) {
  for(const [index,record] of easternSurvey.isbCampus.parts.entries()){
    const isVillage=record.kind?.startsWith('student'),facility=record.kind==='facility';
    const tower=record.n?.startsWith('Housing Tower');
    const h=tower?Math.max(2.1,record.h??2.4):
      Math.max(facility?.54:.62,Math.min(record.h??(facility?.8:.87),facility?1.91:1.55));
    const floors=Math.max(1,Math.round(h/.32));
    const {outline,baseY,top,faces,f}=shell(art,record,h,facility?'#c7b89c':isVillage?'#c7b89e':'#cfc1a6',
      isVillage?'#b0a991':'#a8a38d');
    for(const [j,face] of faces.entries()){
      windows(face,baseY,h,floors,j+index);
      if(isVillage&&face.length>1.75){
        face.ledge(.09,.91,baseY+.17,baseY+.22,.083,'#a99e82');
        face.ledge(.16,.82,top-.083,top-.043,.063,'#b4a68b');
      }
    }
    roofEdge(art,outline,top,'#c7b99c',isVillage?.039:.061);
    if(f.w>2.4&&f.d>1.18)equipment(art,f,Math.min(.46,f.w*.18),0,.29,.22,top,isVillage?.073:.11);
    if(record.n==='ISB Recreation Centre'||record.n==='ISB Admission Office'){
      const front=edgeFacing(faces,.63,.76);
      nameplate(front,record.n.includes('Recreation')?'RECREATION CENTRE':'ADMISSIONS',top-.14);
      entries(art,front,baseY);
    }
    yield;
  }
  for(const [caption,[x,z],angle] of villages){
    const stay=yard(art,x,z,angle),floor=stay.grade(0,0);
    art.grade(stay.rectangle(0,0,2.70,1.63),.053,'#9fb38a');
    art.path([stay.at(-1.95,0),stay.at(1.87,0)],.20,.060,'#c1b195');
    for(const side of [-1,1]){
      const u=stay.at(side*1.32,.60);
      art.tree(...u,.58,'#718e69');
      poleLight(art,...stay.at(side*1.15,-.6),.42);
    }
    const panel=stay.rectangle(0,-.82,.86,.12);
    art.prism(panel,floor+.032,.36,'#b6a587','#c8bb9d');
    nameplate(edgeFacing(walls(art,panel),Math.sin(angle),Math.cos(angle)),caption,floor+.27);
    yield;
  }
  const rec=yard(art,-1352.6,-344.5,.27);
  for(let i=0;i<3;i++)poleLight(art,...rec.at((i-1)*2.05,-.08),.55);
  for(const [x,z] of [[-1340.1,-344.8],[-1333.2,-345.7],[-1319.0,-348.1],[-1322.8,-328.5],[-1341.6,-329.1]]){
    poleLight(art,x,z,.51);
    art.tree(x+.22,z-.18,.61,'#77916a');
  }
}

export const easternAndIsbBuilders:Record<EasternAndIsbKey,(art:SiteArt)=>Generator>={
  pocharam:art=>officeBlocks(art,'pocharam'),nslOne:art=>officeBlocks(art,'nslOne'),nslTwo:art=>officeBlocks(art,'nslTwo'),
  miniShilpa:shilpa,ccmb:art=>research(art,'ccmb'),iict:art=>research(art,'iict'),indoorStadium:stadium,kamineni,temple,nilayam,isbCampus,
};
