import { edgeFacing, walls, word } from './hitec-facade';
import { pointInPolygon } from './geo.mjs';
import { along } from './southeast-art';
import { frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import { londonStreet, londonStreetMasks } from './ramoji-london-street';
import { ramojiApproachModels } from './ramoji-approach';
import { ramojiSites as sites } from './ramoji-places';
import survey from './ramoji-survey.json';

type Builder = (art:SiteArt)=>Generator<void>;
type RamojiModel = {
  id:string; center:MapPoint; near:number; far:number; radius:number; build:Builder; masks?:Ring[];
};
type Outline = keyof typeof survey;
const shapes=survey as Record<Outline,Ring>;

const ivory='#e8dcc1';
const marble='#e6e4d9';
const terracotta='#b5543c';
const red='#a94132';
const gold='#dbad61';
const paths='#b7ab90';
const brick='#9e6d58';
const spruce='#637c55';
const glass='#587080';
const black='#3d4141';
const highlight='#ebc992';

function frameAt(center:MapPoint,angle:number) {
  const [x,z]=center, c=Math.cos(angle), s=Math.sin(angle);
  return (u:number,v:number):MapPoint=>[x+u*c+v*s,z-u*s+v*c];
}

function rectangle(center:MapPoint,width:number,depth:number,angle=0):Ring {
  const at=frameAt(center,angle), x=width/2,z=depth/2;
  return [at(-x,-z),at(x,-z),at(x,z),at(-x,z)];
}

function basement(art:SiteArt,outline:Ring,wall:string,top:string,raised=.05) {
  const y=art.floor(...middle(outline))+raised;
  const base=Math.min(y,...outline.map(p=>art.floor(...p)))-.045;
  art.prism(outline,base,y-base,wall,top);
  return y;
}

function gradeStairs(art:SiteArt,center:MapPoint,angle:number,width:number,length:number,steps:number,top:number,color=brick) {
  const at=frameAt(center,angle), run=length/steps;
  for(let i=0;i<steps;i++){
    const p=at(0,(i+.5)*run), ring=rectangle(p,width,run+.018,angle);
    const terrain=Math.max(art.floor(...p),...ring.map(q=>art.floor(...q)));
    const deck=Math.max(terrain+.035,top-i*.036);
    const base=Math.min(terrain,...ring.map(q=>art.floor(...q)))-.04;
    art.prism(ring,base,deck-base,color,i%2?'#c3886e':color);
  }
}

function placard(art:SiteArt,center:MapPoint,w:number,d:number,y:number,h:number,angle:number,text:string,color=ivory) {
  const face=edgeFacing(walls(art,rectangle(center,w,d,angle)),Math.sin(angle),Math.cos(angle));
  word(face,text,.5,y,Math.min(h/6,w/(text.length*4.7)),color,false,.008,'lamp');
}

function shrub(art:SiteArt,center:MapPoint,radius:number,color=spruce) {
  const y=art.floor(...center);
  art.rock(...center,radius,radius*.83,y,color,center[0]*19+center[1]);
}

function lampPost(art:SiteArt,center:MapPoint,height=.54) {
  const y=art.floor(...center);
  art.cylinder(...center,.029,height,y,'#5e6660',6,.021);
  art.box(...center,.12,.09,.04,y+height,'#e9cc99',0,'lamp');
}

function visitor(art:SiteArt,center:MapPoint,index:number) {
  const y=art.floor(...center), [x,z]=center;
  const colors=['#a4514c','#e0b35c','#637f80','#ede0cb','#738957','#866778'];
  art.box(x,z,.08,.06,.095,y+.068,colors[index%colors.length],index*.62);
  art.cylinder(x,z,.032,.058,y+.157,['#c08a61','#b67751','#d7a077'][index%3],7);
  for(const s of [-1,1])art.box(x+s*.018,z+s*.009,.026,.032,.072,y,'#444646');
}

function stonePost(art:SiteArt,center:MapPoint,angle:number,width:number,height:number,y:number,color=ivory) {
  art.box(...center,width*1.24,width*1.24,height*.101,y,color,angle);
  art.box(...center,width,width,height*.81,y+height*.095,color,angle);
  art.box(...center,width*1.35,width*1.27,height*.113,y+height*.89,color,angle);
}

function vintageBus(art:SiteArt,center:MapPoint,angle:number,index:number) {
  const at=frameAt(center,angle), y=art.floor(...center), body=['#bd493a','#aa362e','#c04c39'][index%3];
  art.box(...center,.274,.87,.13,y+.075,body,angle);
  art.box(...center,.305,.91,.052,y+.361,'#edc39a',angle);
  art.box(...at(0,-.345),.18,.232,.115,y+.166,body,angle);
  art.box(...at(0,-.465),.159,.012,.083,y+.161,'#d9b47a',angle,'metal');
  art.box(...at(0,-.255),.22,.026,.14,y+.212,glass,angle,'glass');
  art.box(...at(0,.445),.248,.03,.104,y+.191,body,angle);
  for(const side of [-1,1]){
    art.box(...at(side*.128,.01),.021,.85,.025,y+.196,gold,angle);
    for(let i=0;i<6;i++)art.box(...at(side*.12,-.29+i*.145),.021,.024,.158,y+.208,ivory,angle);
    art.box(...at(side*.074,-.47),.056,.014,.054,y+.222,highlight,angle,'lamp');
    for(const offset of [-.273,.268]){
      const p=at(side*.144,offset), wheel=at(side*.175,offset);
      art.taperedRod([p[0],y+.074,p[1]],[wheel[0],y+.074,wheel[1]],.071,.071,black,10);
    }
  }
}

function* tickets(art:SiteArt) {
  const lot=shapes.busLot, axis=frame(lot), [x,z]=middle(lot);
  art.grade(lot,.034,'#9e9788');
  for(const row of [-1,1]){
    for(let bay=0;bay<5;bay++){
      const at=axis.at((bay-2)*1.32,row*axis.d*.23);
      if(bay!==1||row<0)vintageBus(art,at,axis.angle+Math.PI/2,bay);
      const [a,b]=axis.at((bay-2)*1.32+.31,row*axis.d*.23), h=art.floor(a,b);
      art.box(a,b,.027,1.22,.014,h+.038,'#d6cdb3',axis.angle);
      yield;
    }
    lampPost(art,axis.at(row*axis.w*.36,-axis.d*.31),.64);
  }
  const stand=axis.at(axis.w*.18,axis.d*.37), y=art.floor(...stand);
  for(const i of [-1,0,1])stonePost(art,frameAt(stand,axis.angle)(i*.81,0),axis.angle,.067,.35,y);
  art.box(...stand,2.1,.5,.079,y+.36,terracotta,axis.angle);
  placard(art,stand,2.1,.51,y+.37,.09,axis.angle,'TICKETS');
  art.uplight(x,z,4.3,8.2);
  const apron=axis.at(-axis.w*.34,axis.d*.37),entry=frameAt(apron,axis.angle),base=art.floor(...apron);
  art.grade(rectangle(apron,2.89,.58,axis.angle),.079,'#bdb3a3');
  for(const u of [-1.14,-.38,.38,1.14]){
    const post=entry(u,.06);
    art.box(...post,.065,.073,.62,art.floor(...post),'#9e8063',axis.angle);
    art.box(...entry(u,.012),.16,.13,.036,base+.557,'#e8c68b',axis.angle,'lamp');
  }
  art.box(...apron,2.80,.52,.088,base+.66,'#ad734f',axis.angle);
  placard(art,entry(0,.26),2.80,.043,base+.72,.097,axis.angle,'RAMOJI TICKETS');
  art.glow(...apron,base+.52,3.6,3.6);
}

function* gate(art:SiteArt) {
  const angle=-.53, at=frameAt(sites.gate,angle);
  for(const s of [-1,1]){
    const p=at(s*2.47,-.03),y=art.floor(...p);
    art.box(...p,1.05,.98,.16,y,'#838c84',angle);
    art.box(...p,.82,.83,1.52,y+.16,'#91a59f',angle);
    art.box(...p,.91,.91,.094,y+1.68,'#c0c5a9',angle);
    art.box(...p,.62,.62,.19,y+1.77,'#a9bda9',angle);
    art.dome(...p,.47,.42,y+1.91,'#9fb4a8');
    const center=at(s*2.47,.405);
    art.arch(...center,y+.59,.44,.67,angle,'#657977',false);
    for(const side of [-1,1]){
      const rib=at(s*2.47+side*.33,.424);
      art.box(...rib,.063,.051,1.33,y+.24,'#c9cdb2',angle);
    }
    art.uplight(...at(s*2.56,.68),5.4,12);
    for(let q=0;q<3;q++)lampPost(art,at(s*(3.31+q*.42),1.02),.29);
    yield;
  }
  const y=art.floor(...sites.gate)+1.94;
  art.box(...sites.gate,4.62,.22,.50,y,black,angle);
  art.box(...sites.gate,4.70,.25,.069,y+.5,'#838378',angle);
  placard(art,sites.gate,4.62,.22,y+.13,.32,angle,'RAMOJI FILM CITY');
}

function eurekaGable(art:SiteArt,base:MapPoint,angle:number,y:number,w:number,d:number){
  const at=frameAt(base,angle);
  const p=(u:number,v:number,h:number):[number,number,number]=>{const [x,z]=at(u,v);return [x,y+h,z];};
  const crest=w*.40;
  const rim=[[-.55,0],[-.45,.21],[-.22,.34],[0,.40],[.22,.34],[.45,.21],[.55,0]];
  const color='#a64b32';
  for(let i=1;i<rim.length;i++){
    const [a,ah]=rim[i-1],[b,bh]=rim[i];
    art.surface([p(a*w,-d*.54,ah*w),p(b*w,-d*.54,bh*w),p(b*w,d*.54,bh*w),p(a*w,d*.54,ah*w)],color);
    for(const side of [-1,1]){
      art.surface([p(a*w,side*d*.54,0),p(a*w,side*d*.54,ah*w),
        p(b*w,side*d*.54,bh*w),p(b*w,side*d*.54,0)],i%2?'#954d37':'#a05036');
      art.beam(p(a*w,side*d*.56,ah*w),p(b*w,side*d*.56,bh*w),.038,ivory);
    }
  }
  for(const side of [-1,1]){
    art.beam(p(-w*.56,side*d*.57,0),p(w*.56,side*d*.57,0),.047,ivory);
    const medallion=w*.13,cy=crest*.53,v=side*d*.57;
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,b=a+Math.PI/6;
      art.beam(p(Math.cos(a)*medallion,v,cy+Math.sin(a)*medallion),
        p(Math.cos(b)*medallion,v,cy+Math.sin(b)*medallion),.025,'#e3bc79');
    }
    for(const u of [-.54,.54])art.beam(p(u*w,v,.02),p(u*.42*w,v,cy+.045),.023,'#e4be88');
  }
}

function gatewayWing(art:SiteArt,outline:Ring,warm:string) {
  const base=basement(art,outline,'#7b594b',brick), f=frame(outline);
  art.prism(outline,base,1.38,red,warm);
  for(const side of [-1,1]){
    const p=f.at(side*f.w*.29,f.d*.16),x=Math.max(.58,Math.min(f.d*.42,1.27));
    art.box(...p,x,x*.70,.50,base+1.33,'#a84b32',f.angle);
    art.box(...p,x*1.08,x*.79,.075,base+1.82,ivory,f.angle);
    eurekaGable(art,p,f.angle,base+1.90,x,x*.73);
    art.arch(...f.at(side*f.w*.29,f.d*.41),base+.60,.59,.60,f.angle,'#deae6b',true);
    const a=f.at(side*f.w*.46,f.d*.50),b=f.at(side*f.w*.31,f.d*.49);
    art.beam([a[0],base+.05,a[1]],[b[0],base+1.20,b[1]],.085,'#e2c18e');
  }
  for(const face of walls(art,outline))for(let q=1;q<=3;q++){
    if(face.length<.6)continue;
    face.panel(.015,.985,base+.28*q,base+.28*q+.054,ivory,'solid',.016);
  }
  return base;
}

function* eureka(art:SiteArt) {
  const angle=.15, at=frameAt(sites.eureka,angle);
  for(const outline of [shapes.eurekaWest,shapes.eurekaEast]){
    gatewayWing(art,outline,ivory);
    yield;
  }
  const forecourt=at(-.60,.70), front=at(-.66,1.26);
  const y=art.floor(...forecourt), yFront=Math.max(art.floor(...front),y);
  art.grade(rectangle(forecourt,9.2,6.6,angle),.07,'#b78870');
  for(const u of [-3.42,-1.83,1.83,3.42]){
    const p=at(u,-.64);
    stonePost(art,p,angle,.34,1.96,y,red);
    art.box(...p,.47,.49,.11,y+1.84,ivory,angle);
    art.dome(...p,.26,.23,y+1.96,red,false);
    art.uplight(...at(u,-.28),3.7,8.6);
  }
  for(const u of [-2.55,0,2.55]){
    const center=at(u,-.67);
    const width=u?1.24:1.87;
    art.box(...center,width,.47,.21,y+1.56,red,angle);
    art.arch(...at(u,-.41),y+.71,width,.93,angle,gold,true);
    art.arch(...at(u,-.387),y+.65,width*.77,.82,angle,'#7a5040',true);
    art.box(...at(u,-.39),width+.22,.14,.075,y+1.59,ivory,angle);
  }
  art.box(...at(0,-.66),1.94,.50,.42,y+1.77,terracotta,angle);
  eurekaGable(art,at(0,-.62),angle,y+2.16,1.19,.49);
  placard(art,at(0,-.39),1.9,.56,y+1.79,.31,angle,'EUREKA');
  gradeStairs(art,at(0,-.41),angle,6.89,1.66,8,yFront+.45);
  for(let i=0;i<16;i++){
    visitor(art,at(-3.44+(i%8)*.93,2.03+Math.floor(i/8)*.79),i);
    if(i%4===3)yield;
  }
}

function* movieMagic(art:SiteArt) {
  const angle=-.53, at=frameAt(sites.movieMagic,angle);
  for(const [outline,color] of [[shapes.magicWing,'#b4a879'],[shapes.magicHall,'#c6a68e']] as const){
    const y=basement(art,outline,'#887c65',paths);
    art.prism(outline,y,1.05,color,'#a9a28b');
    for(const face of walls(art,outline)){
      const bays=Math.max(2,Math.round(face.length/.55));
      face.panel(.025,.975,y+.8,y+.896,ivory,'solid',.025);
      for(let i=0;i<bays;i++){
        face.panel((i+.14)/bays,(i+.83)/bays,y+.25,y+.68,i%4?'#699196':'#ab777f','glass',.018);
        if(i%5===0)face.panel((i+.35)/bays,(i+.64)/bays,y+.31,y+.52,highlight,'window-light',.024);
      }
    }
    yield;
  }
  const y=art.floor(...sites.movieMagic);
  for(const x of [-1.28,1.28]){
    const p=at(x,-.12);
    stonePost(art,p,angle,.44,2.25,y,ivory);
    for(let q=1;q<5;q++)art.box(...at(x,-.025),.58,.62,.053,y+.36*q,'#b7a981',angle);
    art.uplight(...at(x,.49),4.5,10.7);
  }
  art.box(...at(0,-.11),2.94,.58,.68,y+1.82,ivory,angle);
  art.arch(...at(0,.22),y+1.81,2.13,.72,angle,'#9a7b46',false);
  art.box(...at(0,.23),1.86,.066,.32,y+1.94,'#526248',angle);
  placard(art,at(0,.276),1.84,.014,y+1.98,.24,angle,'MOVIE MAGIC');
  art.dome(...at(0,-.13),.35,.28,y+2.50,gold);
  for(let i=0;i<6;i++)visitor(art,at(-2.1+i*.84,2.18+(i%2)*.36),i);
  yield;
}

function* fundustan(art:SiteArt) {
  const model=middle(shapes.fundustan), angle=-2.13, at=frameAt(model,angle), y=art.floor(...model);
  const face=at(0,.04), blue='#509bcb', teal='#4d9e8a';
  art.grade(rectangle(at(.04,.52),2.25,1.81,angle),.052,'#bfad95');
  art.ellipsoid(...face,y+1.15,1.09,1.18,.54,blue,angle);
  art.ellipsoid(...at(0,-.08),y+2.22,.86,.34,.63,'#af554a',angle);
  art.ellipsoid(...at(0,.035),y+2.09,.94,.13,.63,'#548269',angle);
  art.ellipsoid(...at(0,.52),y+1.10,.265,.252,.16,'#b45d8a',angle);
  art.arch(...at(0,.55),y+.10,1.33,.88,angle,'#c94f56',false);
  art.arch(...at(0,.575),y+.126,1.03,.74,angle,'#552f39',false);
  for(const side of [-1,1]){
    art.ellipsoid(...at(side*.41,.475),y+1.45,.245,.27,.087,'#e8ece0',angle);
    art.ellipsoid(...at(side*.41,.55),y+1.45,.101,.118,.051,'#334f59',angle);
    art.ellipsoid(...at(side*.92,.19),y+1.02,.24,.39,.21,teal,angle);
    for(let i=0;i<3;i++)art.box(...at(side*(.11+i*.132),.602),.087,.076,.10,y+.69-i*.025,ivory,angle);
    art.uplight(...at(side*.81,.95),4.0,9.5);
    yield;
  }
  gradeStairs(art,at(0,.49),angle,1.37,.71,5,y+.21,terracotta);
  const round:MapPoint=[2270.26,1677.57], h=art.floor(...round);
  art.cylinder(...round,.801,.097,h,'#b5a082',20);
  art.cylinder(...round,.085,1.08,h,gold,8);
  art.cylinder(...round,.776,.42,h+.76,'#ce8c55',16,.05);
  art.cylinder(...round,.799,.055,h+.76,'#bd6350',16);
  for(let i=0;i<8;i++){
    const wheel=i*Math.PI/4, p:MapPoint=[round[0]+Math.cos(wheel)*.57,round[1]+Math.sin(wheel)*.57];
    art.cylinder(...p,.022,.78,h+.10,ivory,5);
    art.ellipsoid(...p,h+.29,.133,.079,.054,['#d49c58','#5b9e92','#ce716a'][i%3],-wheel);
    art.box(...p,.029,.029,.035,h+.747,'#e6c792',0,'lamp');
  }
  for(let i=0;i<4;i++)visitor(art,at(-.45+i*.35,1.08+(i%2)*.14),i);
  yield;
}

function scenicHorse(art:SiteArt,p:MapPoint,angle:number,y:number,size:number,color:string) {
  const at=frameAt(p,angle);
  art.ellipsoid(...p,y+size*.67,size*.225,size*.27,size*.54,color,angle);
  art.ellipsoid(...at(0,-size*.39),y+size*.98,size*.142,size*.41,size*.178,color,angle);
  art.ellipsoid(...at(0,-size*.57),y+size*1.31,size*.139,size*.14,size*.24,color,angle);
  for(const side of [-1,1]){
    const front=at(side*size*.14,-size*.38), back=at(side*size*.17,size*.32);
    const elbow=at(side*size*.12,-size*.72), hoof=at(side*size*.16,-size*.94), base=at(side*size*.17,size*.52);
    art.taperedRod([front[0],y+size*.72,front[1]],[elbow[0],y+size*1.01,elbow[1]],size*.061,size*.037,color,8);
    art.taperedRod([elbow[0],y+size*1.01,elbow[1]],[hoof[0],y+size*.79,hoof[1]],size*.038,size*.033,color,8);
    art.taperedRod([back[0],y+size*.61,back[1]],[base[0],y+.04,base[1]],size*.077,size*.044,color,8);
    art.cylinder(...at(side*size*.076,-size*.47),size*.049,size*.155,y+size*1.39,color,7,.008);
  }
  const tail=at(0,size*.52),tip=at(0,size*.77);
  art.taperedRod([tail[0],y+size*.77,tail[1]],[tip[0],y+size*.33,tip[1]],size*.065,size*.024,'#7b4f3c',8);
}

function chariot(art:SiteArt,p:MapPoint,angle:number) {
  const at=frameAt(p,angle), y=art.floor(...p), rim='#9d603c', wood='#754e38';
  art.box(...p,.83,1.48,.18,y+.54,wood,angle);
  art.box(...at(0,.36),.73,.56,.54,y+.69,'#b37d4e',angle);
  art.box(...at(0,.37),.79,.58,.054,y+1.19,'#d6a67b',angle);
  for(const side of [-1,1]){
    const inside=at(side*.43,.16),outside=at(side*.55,.16);
    art.taperedRod([inside[0],y+.50,inside[1]],[outside[0],y+.50,outside[1]],.48,.48,rim,18);
    const hub=at(side*.579,.16);
    art.taperedRod([outside[0],y+.5,outside[1]],[hub[0],y+.5,hub[1]],.121,.096,'#d1a071',10);
    for(let i=0;i<12;i++){
      const a=i/12*Math.PI*2, q=at(side*.583,.16+Math.sin(a)*.392);
      art.beam([hub[0],y+.5,hub[1]],[q[0],y+.5+Math.cos(a)*.392,q[1]],.038,'#d1a071');
    }
    const a=at(side*.25,-.68),b=at(side*.18,-1.10);
    art.beam([a[0],y+.67,a[1]],[b[0],y+.61,b[1]],.065,wood);
  }
}

function* baahubali(art:SiteArt) {
  const angle=-.14, at=frameAt(sites.baahubali,angle), y=art.floor(...sites.baahubali);
  const ochre='#b7825b', dark='#8c6248';
  art.grade(rectangle(at(0,.2),13.8,11.4,angle),.075,'#ae9472');
  art.path([at(0,5.14),at(2.13,6.2),at(5.63,6.1),at(6.38,3.63),
    [2439.6,1820.55],[2440.55,1820.98]],.68,.061,'#b39a79');
  for(const s of [-1,1]){
    const edge=[at(s*5.64,4.67),at(s*5.64,3.37),at(s*5.64,1.49),at(s*5.64,-1.74)];
    art.path(edge,.15,.113,'#a57c57');
    for(const [i,p] of edge.entries()){
      const base=art.floor(...p);
      art.box(...p,.31,.30,.25,base+.025,ochre,angle);
      art.box(...p,.36,.37,.052,base+.25,'#cc9d6d',angle);
      if(i%2===0)shrub(art,at(s*5.94,4.71-i*2.33),.33,'#7c8d65');
    }
  }
  for(const side of [-1,1]){
    const p=at(side*3.84,-2.24), ground=art.floor(...p);
    art.box(...p,3.09,2.74,.25,ground,dark,angle);
    art.box(...p,2.8,2.44,2.39,ground+.22,ochre,angle);
    const facade=at(side*3.84,-.97);
    art.arch(...facade,ground+.40,1.16,1.54,angle,dark,true);
    art.arch(...at(side*3.84,-.945),ground+.51,.82,1.32,angle,'#5f5247',true);
    for(let j=0;j<4;j++){
      art.box(...p,2.89,2.49,.105,ground+.61+j*.47,j%2?ochre:'#c69768',angle);
      const q=at(side*3.84+(j-1.5)*.65,-1.035);
      art.box(...q,.14,.31,.42,ground+2.48,ochre,angle);
    }
    art.box(...p,3.03,2.58,.19,ground+2.60,dark,angle);
    art.dome(...p,.69,.63,ground+2.76,ochre,false);
    for(const [i,u] of [2.52,4.23].entries()){
      const horse=at(side*u,2.10+i*.23), base=art.floor(...horse);
      art.box(...horse,1.16,1.53,.25,base,ochre,angle);
      art.box(...horse,1.19,1.56,.051,base+.178,'#c58f63',angle);
      scenicHorse(art,horse,angle+Math.PI+side*.14,base+.24,1.12+i*.088,i?'#996044':'#a76743');
    }
    const panel=at(side*4.8,-.86);
    art.box(...panel,.23,.063,.064,ground+.15,highlight,angle,'lamp');
    art.uplight(...at(side*3.71,3.16),4.9,12);
    yield;
  }
  for(let j=0;j<5;j++){
    const p=at((j-2)*.83,-3.09);
    art.box(...p,.36,.39,.31,y+2.21,ochre,angle);
  }
  art.box(...at(0,-3.2),5.35,.50,.30,y+1.91,dark,angle);
  for(const x of [-1.89,1.89])stonePost(art,at(x,-2.98),angle,.34,1.95,y,ochre);
  art.arch(...at(0,-2.86),y+1.29,2.86,.67,angle,ochre,true);
  for(let i=0;i<4;i++)art.box(...at(0,-3.48),3.58-i*.53,1.45-i*.22,.11,y+2.18+i*.15,i%2?'#a6805c':'#c19365',angle);
  const crest=at(0,-3.48);
  art.dome(...crest,.40,.31,y+2.72,'#bf976a',false);
  art.cylinder(...crest,.059,.14,y+3.01,gold,8,.016);
  gradeStairs(art,at(0,-2.57),angle,3.76,1.95,10,y+.48,dark);
  chariot(art,at(0,2.53),angle+.29);
  for(let i=0;i<11;i++)visitor(art,at(-3.4+(i%6)*1.42,4.25+Math.floor(i/6)*.83),i);
  yield;
}

function* hawa(art:SiteArt) {
  const {angle,at,w,d}=frame(shapes.hawa);
  const p=shapes.hawa, y=basement(art,p,'#907359','#bc9a72');
  const shell='#bd865e';
  art.prism(p,y,.83,shell,'#c19c74');
  for(const h of [.11,.78,1.57])art.box(...at(0,0),w*.99,d*.96,.12,y+h,'#d4aa7d',angle);
  const upper=oval(...at(0,0),w*.43,d*.46,22,angle);
  art.prism(upper,y+.93,.69,'#a76e4f','#d1aa7e');
  for(let j=0;j<12;j++){
    const a=j/12*Math.PI*2, q=at(Math.cos(a)*w*.425,Math.sin(a)*d*.417);
    stonePost(art,q,angle,.125,.72,y+.91,ivory);
    if(j%3===0)art.uplight(...at(Math.cos(a)*w*.468,Math.sin(a)*d*.478),4.2,9.5);
    yield;
  }
  for(const face of walls(art,p)){
    if(face.length<.75)continue;
    const bays=Math.max(2,Math.round(face.length/.74));
    for(let b=0;b<bays;b++){
      face.panel((b+.22)/bays,(b+.78)/bays,y+.16,y+.65,b%2?'#806953':'#766c59','glass',.026);
      if(b%3!==1)face.panel((b+.33)/bays,(b+.67)/bays,y+.23,y+.52,highlight,'window-light',.036);
    }
  }
  const central=at(0,0);
  art.prism(oval(...central,w*.26,d*.458,20,angle),y+1.648,.12,'#cfa777');
  art.ellipsoid(...central,y+1.78,w*.245,.70,d*.438,'#bf986c',angle);
  art.cylinder(...central,.049,.20,y+2.46,gold,8,.006);
  for(const s of [-1,1]){
    const q=at(s*w*.345,0);
    art.cylinder(...q,d*.24,.17,y+1.64,'#cea679',12);
    art.dome(...q,d*.23,.39,y+1.80,'#be986a',false);
  }
  gradeStairs(art,at(0,d*.455),angle,1.61,.82,5,y+.12,'#95755c');
  for(const s of [-1,1]){
    const frontage=at(s*w*.25,d*.47);
    art.box(...frontage,1.02,.056,.052,y+.77,'#ecc398',angle,'lamp');
  }
}

function lotusJet(art:SiteArt,p:MapPoint,size:number) {
  const y=art.floor(...p);
  art.cylinder(...p,.097*size,.056,y,'#82a8b1',8);
  art.cylinder(...p,.024*size,.26*size,y+.055,'#b6d0c9',6,.013*size);
}

function pavilion(art:SiteArt,p:MapPoint,angle:number,width:number,depth:number,height:number,wall:string,roof:string,columns=4) {
  const at=frameAt(p,angle), y=art.floor(...p);
  art.box(...p,width,depth,.095,y,paths,angle);
  for(let i=0;i<columns;i++)for(const s of [-1,1]){
    const u=(i/(columns-1)-.5)*width*.86;
    stonePost(art,at(u,s*depth*.32),angle,Math.min(.117,width*.055),height,y+.085,wall);
  }
  art.box(...p,width*1.1,depth*1.15,.13,y+height+.085,roof,angle);
  art.box(...p,width*.92,depth*.83,.073,y+height+.202,wall,angle);
}

function* mughal(art:SiteArt) {
  const angle=-.229, at=frameAt([2265.10,1665.34],angle);
  const channel=shapes.mughalWater;
  art.water(channel,.064,'#5b9b9b');
  art.path(channel,.075,.090,'#d6cbb3');
  // The transverse basin and the long downstream race sit on terraced ground.
  const submerged:MapPoint[]=[[2266.46,1659.55],[2266.28,1660.85],[2266.00,1662.04],
    [2265.32,1664.38],[2264.64,1664.33],[2266.23,1664.62],[2267.05,1664.83],
    [2265.13,1665.49],[2264.80,1666.76],[2264.52,1667.94],[2264.18,1669.38],[2263.77,1671.29]];
  for(const [i,p] of submerged.entries()){
    if(pointInPolygon(...p,channel))lotusJet(art,p,i===0||i===3?1.14:.59);
  }
  for(const s of [-1,1]){
    for(let j=0;j<9;j++){
      const v=-5.52+j*1.34;
      const lawn=at(s*1.43,v);
      if(!pointInPolygon(...lawn,shapes.mughalPark)||Math.abs(v+.92)<.75)continue;
      const bed=rectangle(lawn,1.13,.86,angle);
      art.grade(bed,.061,j%2?'#789469':'#8d9c71');
      art.path([...bed,bed[0]],.041,.075,'#a9b281');
      for(const side of [-1,1])shrub(art,at(s*1.43+side*.41,v),.13,j%4===1?'#ab6d60':'#658050');
      if(j%3===0)lampPost(art,at(s*1.96,v),.31);
      if(j%3===1)art.tree(...at(s*2.45,v),.64,'#728958');
      yield;
    }
    for(const v of [-4.22,2.24]){
      const foot=at(s*1.26,v), h=art.floor(...foot);
      gradeStairs(art,foot,angle,.89,.51,5,h+.11,'#a56d55');
    }
    const p=at(s*1.75,6.16), y=art.floor(...p);
    pavilion(art,p,angle,.86,.72,.48,ivory,marble,3);
    art.dome(...p,.35,.34,y+.722,marble,true);
    art.cylinder(...p,.021,.085,y+1.044,'#d1ba83',6,.008);
    art.uplight(...at(s*1.76,5.68),4.8,8.7);
  }
}

function pagodaRoof(art:SiteArt,p:MapPoint,y:number,w:number,d:number,angle:number) {
  const eave=rectangle(p,w,d,angle),top=rectangle(p,w*.48,d*.46,angle);
  for(let side=0;side<4;side++){
    const a=eave[side],b=eave[(side+1)%4],c=top[side],e=top[(side+1)%4];
    const patch=(u:number,v:number):[number,number,number]=>{
      const sx=a[0]+(b[0]-a[0])*u,sz=a[1]+(b[1]-a[1])*u;
      const tx=c[0]+(e[0]-c[0])*u,tz=c[1]+(e[1]-c[1])*u;
      const sweep=Math.pow(Math.abs(u*2-1),4)*.18;
      return [sx+(tx-sx)*v,y+.053+.37*v*v+sweep*(1-v),sz+(tz-sz)*v];
    };
    for(let i=0;i<8;i++){
      const l=i/8,u=(i+1)/8;
      for(let j=0;j<4;j++)art.surface([patch(l,j/4),patch(u,j/4),patch(u,(j+1)/4),
        patch(l,(j+1)/4)],side%2?'#c34e44':'#b9413e');
      art.beam(patch(l,0),patch(u,0),.027,'#eac885');
    }
    art.beam(patch(0,1),patch(1,1),.038,'#b35549');
  }
}

function* japanese(art:SiteArt) {
  const {angle,x,z,w,d}=frame(shapes.japanHouse), p:MapPoint=[x,z];
  const pond=shapes.japanWater, y=art.floor(x,z);
  art.water(pond,.064,'#619e9b');
  art.path([...pond,pond[0]],.064,.08,'#b0b09b');
  for(const [i,bank] of pond.slice(0,-1).entries()){
    art.rock(...bank,.077+(i%3)*.021,.12,art.floor(...bank),i%2?'#9d9f8a':'#b0aa91',i);
  }
  pavilion(art,p,angle,w*.94,d*.96,.39,'#a34b49','#aa4c4b',3);
  pagodaRoof(art,p,y+.345,w*1.27,d*1.38,angle);
  art.box(...p,w*.51,d*.55,.18,y+.703,'#a14d50',angle);
  pagodaRoof(art,p,y+.778,w*.88,d*.92,angle);
  art.cylinder(...p,.024,.13,y+1.19,gold,7,.009);
  const end:MapPoint=[2300.33,1659.97],start:MapPoint=[2300.72,1659.49];
  const yBridge=Math.max(art.floor(...end),art.floor(...start))+.085;
  for(let i=0;i<6;i++){
    const t=(i+.5)/6;
    const [a,b]:MapPoint=[start[0]+(end[0]-start[0])*t,start[1]+(end[1]-start[1])*t];
    const turn=.69,lift=Math.sin(t*Math.PI)*.069;
    art.box(a,b,.31,.12,.041,yBridge+lift,'#a8614c',turn);
    for(const [u,v] of [frameAt([a,b],turn)(-.169,0),frameAt([a,b],turn)(.169,0)]){
      art.box(u,v,.025,.028,.13,yBridge+lift,'#9f4a45',turn);
      art.box(u,v,.032,.135,.025,yBridge+lift+.107,'#ab5349',turn);
    }
    yield;
  }
  for(const spot of [[2301.77,1658.16],[2299.22,1660.08],[2302.3,1659.41]] as MapPoint[]){
    art.tree(...spot,.67,'#657d52');
    shrub(art,[spot[0]+.19,spot[1]-.17],.19,'#9e765e');
  }
  lampPost(art,[2299.98,1659.99],.22);
  art.uplight(2301.66,1659.71,3.1,5.2);
  for(const [i,spot] of ([[2301.76,1659.52],[2299.55,1659.9],[2300.72,1658.44]] as Ring).entries()){
    const ground=art.floor(...spot);
    art.cylinder(...spot,.074,.13,ground,'#9d8e7c',7);
    art.box(...spot,.164,.159,.043,ground+.133,'#c9b8a0',angle);
    art.box(...spot,.069,.063,.068,ground+.178,'#e2bb89',angle,'lamp');
    art.box(...spot,.119,.11,.028,ground+.243,'#a48c6b',angle);
    if(i%2===0)art.glow(...spot,ground+.22,1.35,1.6);
  }
}

function* aviary(art:SiteArt,outline:Ring,greenhouse:boolean) {
  const f=frame(outline), y=basement(art,outline,'#848a78','#9ea386'), top=greenhouse?1.07:1.46;
  const tone=greenhouse?'#c9c7a8':'#9da79f';
  const floor=oval(f.x,f.z,f.w*.41,f.d*.38,22,f.angle);
  art.grade(floor,.061,'#8ca57b');
  for(let i=0;i<8;i++){
    const u=(i/7-.5)*f.w*.97;
    const ribs:MapPoint[]=[f.at(u,-f.d*.43),f.at(u,-f.d*.30),f.at(u,-f.d*.13),
      f.at(u,f.d*.13),f.at(u,f.d*.30),f.at(u,f.d*.43)];
    const heights=[.56,.85,top,top,.85,.56];
    for(let j=0;j<ribs.length-1;j++){
      const a=ribs[j],b=ribs[j+1],h=heights[j],v=heights[j+1];
      art.beam([a[0],y+h,a[1]],[b[0],y+v,b[1]],.044,tone);
      if(greenhouse&&i%2===0&&i<7){
        const c=f.at(u+f.w*.137,(-.43+[0,.13,.30,.56,.73,.86][j])*f.d);
        const d=f.at(u+f.w*.137,(-.43+[0,.13,.30,.56,.73,.86][j+1])*f.d);
        art.surface([[a[0],y+h,a[1]],[c[0],y+h,c[1]],[d[0],y+v,d[1]],[b[0],y+v,b[1]]], '#94a691', 'glass');
      }
    }
    for(const s of [-1,1]){
      const p=f.at(u,s*f.d*.43);
      art.cylinder(...p,.029,.60,y,tone,6);
    }
    if(!greenhouse&&i%2===0){
      const perch=f.at(u,f.d*.19), h=art.floor(...perch), tree=f.at(u,-f.d*.21);
      art.tree(...tree,.67,'#6b845b');
      art.cylinder(...perch,.041,.56,h,'#8e745b',7);
      const left=f.at(u-.28,f.d*.19),right=f.at(u+.28,f.d*.19);
      art.beam([left[0],h+.55,left[1]],[right[0],h+.55,right[1]],.032,'#8e745b');
      const plumage=['#6d9557','#ce985e','#94859b'][i%3];
      art.ellipsoid(...perch,h+.65,.091,.085,.11,plumage,f.angle);
      art.ellipsoid(...f.at(u+.04,f.d*.19),h+.73,.049,.046,.041,plumage);
    }
    yield;
  }
  for(const s of [-1,1]){
    const a=f.at(-f.w*.485,s*f.d*.43),b=f.at(f.w*.485,s*f.d*.43);
    for(const h of [.21,.39,.57])art.beam([a[0],y+h,a[1]],[b[0],y+h,b[1]],.029,tone);
  }
  const door=f.at(0,f.d*.43), turn=f.angle;
  for(const s of [-1,1])stonePost(art,f.at(s*.27,f.d*.42),turn,.07,.66,y,tone);
  art.box(...door,.78,.17,.082,y+.61,tone,turn);
  placard(art,door,.75,.17,y+.623,.065,turn,greenhouse?'BUTTERFLY':'WINGS');
  art.uplight(...f.at(-f.w*.31,f.d*.40),3.8,6.2);
}

function* wings(art:SiteArt){yield* aviary(art,shapes.aviary,false);}
function* butterfly(art:SiteArt){yield* aviary(art,shapes.butterfly,true);}

function* bonsaiGarden(art:SiteArt) {
  const {at,angle,w,d}=frame(shapes.bonsaiGarden);
  art.path([at(0,-d*.39),at(0,d*.39)],.40,.066,'#b6a78e');
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const p=at(s*w*.274,(i-2)*d*.137),y=art.floor(...p);
      if(!pointInPolygon(...p,shapes.bonsaiGarden))continue;
      art.box(...p,.33,.28,.15,y,'#bcb3a0',angle);
      art.box(...p,.28,.20,.071,y+.144,['#ac7960','#8b8071','#b49b7c'][i%3],angle);
      const b=at(s*w*.274+.036,(i-2)*d*.137+.036);
      art.taperedRod([p[0],y+.19,p[1]],[b[0],y+.43,b[1]],.026,.014,'#7a6853',6);
      art.ellipsoid(...b,y+.415,.139,.051,.113,i%2?'#6d8658':'#597947',angle);
      art.ellipsoid(...p,y+.362,.112,.059,.119,i%2?'#809960':'#6e8753',angle);
      if(i%2===0)lampPost(art,at(s*w*.173,(i-2)*d*.137+.052),.23);
      yield;
    }
  }
}

function* colorsGarden(art:SiteArt) {
  const {at,angle,w,d}=frame(shapes.colorsGarden);
  const palette=['#a55f57','#c88e5d','#c6ae70','#9e7282','#dbc5a0'];
  art.path([at(-w*.45,0),at(w*.45,0)],.43,.063,'#b4a68c');
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const u=(i-1.5)*w*.223, v=s*d*.239, p=at(u,v);
    if(!pointInPolygon(...p,shapes.colorsGarden))continue;
    const bed=oval(...p,w*.091,d*.142,15,angle);
    art.grade(bed,.064,'#9a956e');
    art.path([...bed,bed[0]],.041,.078,'#b4ac8e');
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5;
      shrub(art,at(u+Math.cos(a)*w*.068,v+Math.sin(a)*d*.101),.10,palette[(i+2*(s+1))%palette.length]);
    }
    shrub(art,p,.16,'#6d865d');
    if(i%2===0)lampPost(art,at(u,s*.34),.25);
    yield;
  }
}

function* caves(art:SiteArt) {
  const angle=.37,at=frameAt(sites.caves,angle), y=art.floor(...sites.caves);
  for(let i=0;i<14;i++){
    const side=i%2?1:-1,p=at(side*(.51+(i%4)*.127),-.74+(i/2|0)*.214);
    art.rock(...p,.58+(i%3)*.19,.51+(i%4)*.15,art.floor(...p)-.14,['#8d806d','#a0917b','#ab9982'][i%3],i*.91);
    if(i%3===0)yield;
  }
  art.arch(...at(0,.32),y+.01,.91,.76,angle,'#56554c',false);
  art.rock(...at(0,.059),.81,.48,y+.65,'#9b8873',.8);
  art.path([at(-.11,.51),at(-.26,1.10),at(.33,1.67)],.39,.047,paths);
  for(const side of [-1,1]){
    shrub(art,at(side*1.23,.44),.28);
    lampPost(art,at(side*1.11,1.05),.31);
  }
  art.uplight(...at(.57,.72),2.4,3.7);
}

function* sculptureFountain(art:SiteArt,center:MapPoint,large:boolean) {
  const radius=large?1.22:.84, y=art.floor(...center);
  const footing=oval(...center,radius*1.09,radius*1.09,34);
  art.grade(footing,.049,'#aca085');
  art.cylinder(...center,radius,.21,y-.025,'#b4a58b',34);
  art.cylinder(...center,radius*.913,.031,y+.187,'#669795',34);
  art.cylinder(...center,radius*.24,.25,y+.209,'#8c805c',16);
  for(let i=0;i<13;i++){
    const a=i/13*Math.PI*2,[x,z]=center;
    const edge:MapPoint=[x+Math.cos(a)*radius*.69,z+Math.sin(a)*radius*.69];
    art.cylinder(...edge,.028,.29,y+.193,'#acc9bc',6,.012);
    if(i%3===0)art.box(...edge,.019,.019,.07,y+.213,'#d8ccac',a,'lamp');
    if(i%4===2)yield;
  }
  if(large){
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3, p=frameAt(center,a)(0,-.42);
      scenicHorse(art,p,a,y+.37,.44,'#786854');
    }
    art.cylinder(...center,.12,.296,y+.44,'#8c7757',9,.071);
    art.ellipsoid(...center,y+.76,.086,.10,.075,'#997b50');
  }else{
    art.cylinder(...center,.10,.61,y+.29,'#a7926f',10,.075);
    art.cylinder(...center,.34,.102,y+.62,'#a88b65',16,.265);
    art.ellipsoid(...center,y+1.02,.15,.27,.10,'#986f47');
    const [x,z]=center;
    art.taperedRod([x+.08,y+1.05,z],[x+.24,y+1.22,z],.045,.027,'#a98656',8);
    art.taperedRod([x-.078,y+1.06,z],[x-.235,y+1.18,z],.044,.026,'#a98656',8);
    art.ellipsoid(...center,y+1.27,.076,.077,.073,'#aa855a');
  }
  for(let i=0;i<4;i++)lampPost(art,frameAt(center,i*Math.PI/2)(0,radius*1.24),.30);
}
function* sun(art:SiteArt){
  const [cx,cz]=sites.sun,center=sites.sun;
  const inset=(ring:Ring,amount:number):Ring=>ring.map(([x,z])=>[cx+(x-cx)*amount,cz+(z-cz)*amount]);
  const lawn=inset(shapes.sunIsland,.948);
  art.grade(lawn,.065,'#84965e');
  art.path(shapes.sunIsland,.25,.108,'#c7c0af');
  art.path(shapes.sunBasinWalk,.22,.108,'#d3c9b4');
  for(const p of [[2286.23,1596.16],[2288.36,1604.36],[2280.29,1606.41],[2278.18,1598.3]] as Ring)
    art.path([center,p],.21,.101,'#d0c5af');
  yield;

  along(shapes.sunIsland,.36,([x,z],angle,i)=>{
    const y=art.floor(x,z);
    art.box(x,z,.29,.048,.064,y+.108,i%2?'#b76755':'#ddd0b7',-angle);
  });
  along(inset(shapes.sunIsland,.932),.93,([x,z],angle,i)=>{
    const floor=art.floor(x,z),brass='#ad8d58';
    art.cylinder(x,z,.052,.069,floor+.067,'#a89065',8,.045);
    art.cylinder(x,z,.026,.35,floor+.126,brass,7,.017);
    art.cylinder(x,z,.04,.048,floor+.457,'#b69b62',7,.027);
    art.ellipsoid(x,z,floor+.53,.035,.036,.035,'#e5dfc6');
    art.box(x,z,.030,.028,.018,floor+.499,'#f4d7a2',angle,'lamp');
    if(i%5===1)art.glow(x,z,floor+.51,3.0,2.6);
  });
  yield* sculptureFountain(art,center,true);
}
function* angel(art:SiteArt){yield* sculptureFountain(art,sites.angel,false);}

function* hotel(art:SiteArt,outline:Ring,grand:boolean) {
  const f=frame(outline), y=basement(art,outline,'#9d876e','#b4a189');
  const levels=grand?7:3, pitch=.31, color=grand?'#a75743':'#c8a995';
  const roof=grand?'#ad8272':'#b29b87', trim=grand?'#e8c6a4':'#ede0c3';
  art.prism(outline,y,levels*pitch,color,roof);
  for(const face of walls(art,outline)){
    if(face.length<.67)continue;
    const n=Math.max(1,Math.round(face.length/.47));
    for(let level=0;level<levels;level++){
      const row=y+level*pitch;
      face.panel(.02,.98,row+.035,row+.087,trim,'solid',.023);
      for(let i=0;i<n;i++){
        const left=(i+.24)/n,right=(i+.76)/n,a=row+.111;
        face.panel(left-.055/n,right+.055/n,a-.023,a+.170,trim,'solid',.021);
        face.panel(left,right,a,a+.163,i%5?'#59737a':'#687876','glass',.028);
        if((i+3*level)%8===1)face.panel(left+.039/n,right-.039/n,a+.03,a+.137,highlight,'window-light',.039);
        if((i+level)%6!==2)face.panel(left-.02/n,right+.02/n,a-.027,a-.004,'#e3bc9e','solid',.043);
      }
      yield;
    }
  }
  art.box(...f.at(0,-.18*f.d),f.w*.48,f.d*.32,.34,y+levels*pitch,trim,f.angle);
  for(const s of [-1,1]){
    const p=f.at(s*f.w*.34,f.d*.47);
    stonePost(art,p,f.angle,.087,.42,y,trim);
    art.uplight(...f.at(s*f.w*.39,f.d*.58),4.7,7.7);
  }
  const p=f.at(0,f.d*.44), yEntry=y+.41;
  art.box(...p,Math.min(f.w*.68,3.3),.83,.11,yEntry,trim,f.angle);
  placard(art,p,Math.min(f.w*.68,3.3),.84,yEntry+.022,.081,f.angle,grand?'SITARA':'TARA',red);
}
function* sitara(art:SiteArt) {
  yield* hotel(art,shapes.sitara,true);
  yield* hotel(art,shapes.sitaraWing,false);
}
function* tara(art:SiteArt){yield* hotel(art,shapes.tara,false);}

function gopuram(art:SiteArt,p:MapPoint,angle:number,w:number,d:number,height:number,y:number,tiers:number) {
  art.box(...p,w,d,.27,y,marble,angle);
  const at=frameAt(p,angle);
  for(let i=0;i<tiers;i++){
    const width=w*(1-.078*i),depth=d*(1-.071*i), base=y+.23+height/tiers*i;
    const stage=height/tiers;
    art.box(...p,width,depth,stage*.85,base,i%2?'#e1ded1':'#e9e6da',angle);
    art.box(...p,width*1.074,depth*1.067,stage*.16,base+stage*.81,'#f0ebe0',angle);
    art.arch(...at(0,depth*.511),base+.020,width*.21,stage*.74,angle,'#777a70',true);
    for(const side of [-1,1]){
      for(let j=0;j<2;j++){
        const q=at(side*width*(.28+j*.134),depth*.504);
        art.box(...q,.075,.092,stage*.57,base+.03,'#f0ebdd',angle);
        art.dome(...q,.061,stage*.22,base+stage*.57,marble,false);
      }
    }
  }
  const yTop=y+.24+height;
  art.box(...p,w*.45,d*.55,.14,yTop,marble,angle);
  for(let i=0;i<5;i++)art.cylinder(...at((i-2)*w*.087,0),w*.023,.14,yTop+.13,'#b9a379',8,.008);
}

function* templeFilm(art:SiteArt) {
  const f=frame(shapes.templeSet), p=rectangle([f.x,f.z],f.w+.07,f.d+.06,f.angle);
  const y=basement(art,p,'#979383','#b0ac97');
  art.prism(p,y,.43,ivory,'#c7c1a7');
  gopuram(art,[f.x,f.z],f.angle,f.w*.67,f.d*.76,.73,y+.35,4);
  art.uplight(...f.at(-f.w*.42,f.d*.51),3.5,5);
  yield;
}

function* sanghi(art:SiteArt) {
  const f=frame(shapes.sanghi), y=basement(art,shapes.sanghi,'#999287','#c7a198',.10);
  const main=f.at(0, f.d*.30);
  gopuram(art,main,f.angle,1.01,.74,1.8,y,7);
  art.arch(...f.at(0,f.d*.30+.39),y+.015,.39,.63,f.angle,'#59605a',true);
  for(const s of [-1,1]){
    const p=f.at(s*f.w*.36,f.d*.15);
    gopuram(art,p,f.angle,.66,.61,1.02,y,5);
    art.uplight(...f.at(s*f.w*.36,f.d*.35),3.8,8.7);
    const shrine=f.at(s*f.w*.17,-f.d*.19);
    pavilion(art,shrine,f.angle,.56,.61,.43,ivory,marble,3);
    art.dome(...shrine,.23,.31,y+.53,marble,false);
    yield;
  }
  const hall=f.at(0,-f.d*.24);
  pavilion(art,hall,f.angle,1.48,.91,.50,marble,marble,4);
  gopuram(art,hall,f.angle,.76,.63,.91,y+.55,5);
  for(let i=0;i<18;i++){
    const v=f.d*.48+i*.27, p=f.at(0,v);
    const tread=art.floor(...p)+.075, prev=f.at(0,v-.275);
    art.box(...p,.59,.28,.072,tread-.065,'#c0aea0',f.angle);
    art.beam([prev[0],art.floor(...prev)+.62,prev[1]],[p[0],tread+.58,p[1]],.66,'#ad6656',.68);
    if(i%3===0){
      for(const s of [-1,1]){
        const q=f.at(s*.274,v);
        art.cylinder(...q,.028,.64,art.floor(...q),marble,7);
      }
      lampPost(art,f.at(.43,v),.41);
      yield;
    }
  }
  art.uplight(...f.at(0,f.d*.37),4.8,12);
}

function* airportSet(art:SiteArt) {
  const outline=shapes.airport, {angle,at,w,d}=frame(outline);
  const y=basement(art,outline,'#aaa394','#b1a998');
  art.prism(outline,y,.88,'#c5c2ae','#b5bdad');
  for(const face of walls(art,outline)){
    if(face.length<3)continue;
    for(let j=0;j<13;j++){
      const a=(j+.12)/13,b=(j+.89)/13;
      face.panel(a,b,y+.128,y+.75,glass,'glass',.022);
      if(j%3===0)face.panel(a+.014,b-.014,y+.19,y+.54,highlight,'window-light',.035);
    }
  }
  const front=d*.47,canopy=at(0,front-.16);
  art.box(...canopy,w*1.12,.96,.12,y+.94,'#dbd8c6',angle);
  for(let i=0;i<12;i++){
    const u=(i/11-.5)*w*1.06;
    art.box(...at(u,front-.16),.082,1.03,.087,y+.889,'#e1ddc9',angle);
    if(i%2===0){
      const p=at(u,front+.21);
      const floor=art.floor(...p);
      stonePost(art,p,angle,.122,Math.max(.15,y+.925-floor),floor,marble);
      art.box(...at(u,front),.31,.16,.028,y+.865,'#efe0bb',angle,'lamp');
    }
    if(i%4===3)yield;
  }
  art.grade(rectangle(at(0,front+.40),w*1.11,.70,angle),.041,'#aca48e');
  placard(art,at(0,front+.32),w*.71,.12,y+1.052,.18,angle,'AIRPORT');
}

function locomotive(art:SiteArt,p:MapPoint,angle:number,y:number) {
  const at=frameAt(p,angle);
  art.box(...p,.40,1.85,.16,y+.12,'#8c4f40',angle);
  art.box(...at(0,.48),.43,.60,.54,y+.24,'#526452',angle);
  art.box(...at(0,.48),.48,.64,.061,y+.78,'#45534a',angle);
  const front=at(0,-.77),back=at(0,.18);
  art.taperedRod([front[0],y+.46,front[1]],[back[0],y+.46,back[1]],.236,.21,'#566853',16);
  const face=at(0,-.801);
  art.taperedRod([front[0],y+.463,front[1]],[face[0],y+.463,face[1]],.204,.203,'#353e39',16);
  art.cylinder(...at(0,-.57),.07,.29,y+.57,black,10,.10);
  art.dome(...at(0,-.14),.092,.075,y+.658,'#99805a',false);
  art.box(...at(0,-.78),.085,.062,.082,y+.47,highlight,angle,'lamp');
  for(const side of [-1,1]){
    for(const z of [-.60,-.29,.015,.37,.66]){
      const a=at(side*.19,z),b=at(side*.233,z);
      art.taperedRod([a[0],y+.155,a[1]],[b[0],y+.155,b[1]],.124,.124,'#45413d',12);
    }
  }
}

function* railSet(art:SiteArt) {
  const angle=.71, at=frameAt(sites.railway,angle), y=art.floor(...sites.railway);
  const hall=rectangle(at(1.21,-.35),3.7,2.33,angle+Math.PI*.5);
  art.grade(rectangle(at(.1,-.2),4.54,8.6,angle),.052,'#ab9b83');
  const base=basement(art,hall,'#8c7e6c','#ada589');
  art.prism(hall,base,.75,terracotta,'#9e7564');
  const f=frame(hall);
  for(let i=0;i<5;i++){
    art.arch(...f.at((i-2)*f.w*.172,f.d*.51),base+.076,.34,.58,f.angle,ivory,false);
    art.arch(...f.at((i-2)*f.w*.172,f.d*.523),base+.088,.25,.47,f.angle,'#736a58',false);
  }
  const board=f.at(0,f.d*.53);
  art.box(...board,1.23,.08,.17,base+.64,darkBlue,f.angle);
  placard(art,board,1.23,.08,base+.723,.127,f.angle,'STATION');
  for(let i=0;i<27;i++){
    const v=(i-13)*.31,p=at(-.79,v);
    art.box(...p,.55,.074,.037,art.floor(...p)+.058,'#766a59',angle);
    if(i%6===5)yield;
  }
  for(const s of [-1,1]){
    const a=at(-.79+s*.177,-4.3),b=at(-.79+s*.177,4.3);
    art.path([a,b],.031,.102,'#62665e');
  }
  const rail=at(-.79,-.63);
  locomotive(art,rail,angle,Math.max(y,art.floor(...rail))+.091);
  for(let i=0;i<2;i++){
    const p=at(-.79,1.06+i*1.19), h=art.floor(...p);
    art.box(...p,.43,1.05,.36,h+.17,i?'#ac8661':'#ad694c',angle);
    art.box(...p,.47,1.11,.095,h+.50,'#746f60',angle);
    for(const side of [-1,1])for(let j=0;j<4;j++){
      art.box(...at(-.79+side*.225,1.06+i*1.19+(j-1.5)*.214),.019,.135,.103,h+.366,glass,angle,'glass');
    }
  }
  for(const v of [-3.25,0,3.25])lampPost(art,at(-.21,v),.48);
}

function* production(art:SiteArt) {
  const buildings=[shapes.stage1,shapes.stage2,shapes.stage3,shapes.stage4,shapes.stage5,shapes.stage6];
  for(const [i,outline] of buildings.entries()){
    const h=basement(art,outline,'#968f7f','#aaa492');
    art.prism(outline,h,1.21,i%2?'#b4a990':'#b6ad9c','#a49d8e');
    const f=frame(outline), left=f.at(-f.w*.49,0),right=f.at(f.w*.49,0);
    for(const side of [-1,1]){
      const a=f.at(-f.w*.51,side*f.d*.52),b=f.at(f.w*.51,side*f.d*.52);
      art.surface([[a[0],h+1.22,a[1]],[b[0],h+1.22,b[1]],
        [right[0],h+1.53,right[1]],[left[0],h+1.53,left[1]]],i%2?'#a59c8a':'#aaa492');
      art.beam([a[0],h+1.23,a[1]],[b[0],h+1.23,b[1]],.044,'#c4b8a3');
    }
    art.beam([left[0],h+1.54,left[1]],[right[0],h+1.54,right[1]],.073,'#d5c7ae');
    for(const s of [-1,1]){
      art.box(...f.at(s*f.w*.19,f.d*.508),f.w*.26,.039,.74,h+.067,'#807e74',f.angle);
      art.box(...f.at(s*f.w*.19,f.d*.522),.19,.061,.040,h+.885,highlight,f.angle,'lamp');
    }
    yield;
  }
}
const darkBlue='#536568';

export const ramojiModels:RamojiModel[]=[
  ...ramojiApproachModels,
  {id:'ramoji-ticket-entrance',center:sites.tickets,near:57,far:126,radius:17,build:tickets},
  {id:'ramoji-studio-gate',center:sites.gate,near:98,far:192,radius:13,build:gate},
  {id:'ramoji-eureka',center:sites.eureka,near:107,far:228,radius:17,build:eureka,masks:[shapes.eurekaWest,shapes.eurekaEast]},
  {id:'ramoji-movie-magic',center:sites.movieMagic,near:93,far:195,radius:15,build:movieMagic,masks:[shapes.magicWing,shapes.magicHall]},
  {id:'ramoji-fundustan',center:sites.fundustan,near:75,far:162,radius:12,build:fundustan,masks:[shapes.fundustan]},
  {id:'ramoji-baahubali',center:sites.baahubali,near:125,far:255,radius:24,build:baahubali},
  {id:'ramoji-hawa-mahal',center:sites.hawa,near:105,far:219,radius:17,build:hawa,masks:[shapes.hawa]},
  {id:'ramoji-mughal-garden',center:sites.mughal,near:91,far:188,radius:15,build:mughal},
  {id:'ramoji-japanese-garden',center:sites.japanese,near:78,far:170,radius:13,build:japanese,masks:[shapes.japanHouse]},
  {id:'ramoji-wings',center:sites.wings,near:77,far:159,radius:13,build:wings,masks:[shapes.aviary]},
  {id:'ramoji-butterfly-park',center:sites.butterfly,near:68,far:154,radius:12,build:butterfly,masks:[shapes.butterfly]},
  {id:'ramoji-kripalu-caves',center:sites.caves,near:58,far:125,radius:8,build:caves,masks:[shapes.caves]},
  {id:'ramoji-vaman',center:sites.bonsai,near:49,far:112,radius:7,build:bonsaiGarden},
  {id:'ramoji-colors',center:sites.colors,near:52,far:114,radius:8,build:colorsGarden},
  {id:'ramoji-sun-fountain',center:sites.sun,near:76,far:165,radius:14,build:sun},
  {id:'ramoji-angel-fountain',center:sites.angel,near:61,far:134,radius:9,build:angel},
  {id:'ramoji-sitara',center:sites.sitara,near:105,far:203,radius:22,build:sitara,masks:[shapes.sitara,shapes.sitaraWing]},
  {id:'ramoji-tara',center:sites.tara,near:76,far:169,radius:12,build:tara,masks:[shapes.tara]},
  {id:'ramoji-airport-set',center:sites.airport,near:85,far:182,radius:16,build:airportSet,masks:[shapes.airport]},
  {id:'ramoji-london-street',center:sites.london,near:73,far:157,radius:24,build:londonStreet,masks:londonStreetMasks},
  {id:'ramoji-railway-set',center:sites.railway,near:92,far:192,radius:16,build:railSet},
  {id:'ramoji-temple-set',center:sites.templeSet,near:64,far:141,radius:9,build:templeFilm,masks:[shapes.templeSet]},
  {id:'ramoji-shooting-floors',center:sites.studio,near:103,far:209,radius:23,build:production,
    masks:[shapes.stage1,shapes.stage2,shapes.stage3,shapes.stage4,shapes.stage5,shapes.stage6]},
  {id:'sanghi-temple',center:sites.sanghi,near:95,far:213,radius:17,build:sanghi},
];




