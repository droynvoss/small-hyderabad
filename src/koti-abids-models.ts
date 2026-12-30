import { abidsParcelBuilders } from './abids-parcels';
import { buildGoldenThreshold } from './golden-threshold';
import { archedWing, clock, cross, doorOn, flutedColumn, gable, yard, type Yard } from './heritage-district-kit';
import { edgeFacing, facadeMark, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { exterior, frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import { retainedShop, kotiStreetBlocks, type KotiAbidsKey, type KotiStreet } from './koti-abids-places';
import survey from './koti-abids-survey.json';

type Footprint={p:Ring;h:number;holes?:Ring[]};
type Frontage=Footprint&{f:MapPoint;gap:number;kind:string};
const plans=survey as unknown as Record<string,Footprint[]>;
const stone='#c2ae8e', limestone='#ddd1b7', shade='#4d5550', warm='#e6c494', brick='#9c6554';
const soil='#9b947c', paving='#b7ad96', grass='#84916e';

function elevation(art:SiteArt,p:Ring) {
  return art.floor(...middle(p))+.025;
}

function caption(face:Wall,label:string,y:number,tone:string,ink='#f3e8d3',scale=.75,depth=.04) {
  const half=scale/2;
  const cell=Math.min(.036,face.length*scale/(label.length*4.75));
  face.ledge(.5-half,.5+half,y-cell*3.3,y+cell*3.3,depth,tone);
  word(face,label,.50,y,cell,ink,false,depth+.007,'lamp');
}

function wallWash(art:SiteArt,face:Wall,base:number,range=3.0,depth=.24) {
  for(const t of [.24,.76]){
    const [x,,z]=face.point(t,base,depth);
    art.uplight(x,z,range,8.2);
  }
}

function windowGrid(art:SiteArt,shape:Footprint,base:number,tone:string,trim:string,rows:number,width=.54) {
  art.prism(shape.p,base-.11,shape.h+.11,tone,trim,shape.holes);
  for(const [side,face] of walls(art,shape.p).entries()){
    const n=Math.max(1,Math.min(16,Math.round(face.length/width))), step=shape.h/rows;
    face.ledge(0,1,base+shape.h-.085,base+shape.h-.025,.055,trim);
    for(let level=0;level<rows;level++){
      const y=base+step*(level+.24);
      for(let i=0;i<n;i++){
        const t=(i+.5)/n,lit=(i+side*3+level*7)%9===2;
        if(face.length<.16)continue;
        face.ledge(t-.30/n,t+.30/n,y-.026,y+step*.55,.022,trim);
        face.panel(t-.235/n,t+.235/n,y,y+step*.48,lit?warm:shade,lit?'lamp':'glass',.027);
        face.panel(t-.016/n,t+.016/n,y,y+step*.5,trim,'solid',.030);
      }
    }
  }
}

function passage(art:SiteArt,s:Yard,w:number,h:number,d:number,y:number,body:string,ringColor:string,pointed=false) {
  const spring=h*.55, cap=h*1.09;
  const curve=(a:number)=>[Math.cos(a)*w*.5,spring+Math.sin(a)*(h-spring)*(pointed?1+.17*Math.sin(a)**4:1)];
  for(let i=0;i<14;i++){
    const a=i*Math.PI/14,b=(i+1)*Math.PI/14;
    const [ax,ay]=curve(a),[bx,by]=curve(b);
    for(const v of [-d/2,d/2]){
      art.surface([s.point(ax,v,y+ay),s.point(bx,v,y+by),s.point(bx,v,y+cap),s.point(ax,v,y+cap)],body);
      const [A,B]=[s.point(ax,v+Math.sign(v)*.015,y+ay),s.point(bx,v+Math.sign(v)*.015,y+by)];
      const ar=s.point(ax*1.125,v+Math.sign(v)*.015,y+ay+.068*Math.sin(a));
      const br=s.point(bx*1.125,v+Math.sign(v)*.015,y+by+.068*Math.sin(b));
      art.surface([A,B,br,ar],i%3===1?ringColor:limestone);
    }
    art.surface([s.point(ax,-d/2,y+ay),s.point(ax,d/2,y+ay),s.point(bx,d/2,y+by),s.point(bx,-d/2,y+by)],ringColor);
  }
  for(const side of [-1,1]){
    s.box(side*(w/2+.13),0,.26,d,cap,y,body);
    s.box(side*(w/2+.059),d/2+.01,.116,.026,spring,y,ringColor);
    s.box(side*(w/2+.046),d/2+.035,.14,.044,.041,y+spring-.024,limestone);
  }
  s.box(0,0,w+.52,d+.055,.072,y+cap,ringColor);
}

function* schoolClock(art:SiteArt) {
  const [hall,wing]=plans.clock;
  const center=middle(hall.p), s=yard(art,213.58,209.08,-.76);
  const base=s.grade(0,0)+.024, plaster='#bba78a', edged='#d4c3a6';
  s.box(0,0,.84,.84,.14,base,stone);
  passage(art,s,.56,.76,.61,base+.06,plaster,edged);
  s.box(0,0,.84,.79,.55,base+.88,plaster);
  s.box(0,0,.89,.85,.085,base+1.405,edged);
  s.box(0,0,.69,.66,.14,base+1.49,'#aa997d');
  for(const face of walls(art,s.rectangle(0,0,.84,.79))){
    face.ledge(.11,.89,base+.985,base+1.35,.024,'#9d8f77');
    clock(art,face,.50,base+1.198,.143,.049);
    face.ledge(.05,.95,base+.92,base+.951,.037,edged);
  }
  art.dome(...s.at(0,0),.29,.19,base+1.59,'#9b8c76',false);
  art.cylinder(...s.at(0,0),.045,.10,base+1.76,edged,8,.018);
  for(const u of [-.30,.30])for(const v of [-.29,.29]){
    s.box(u,v,.13,.13,.28,base+1.48,edged);
    art.dome(...s.at(u,v),.068,.087,base+1.75,'#ad9a7e',false);
  }
  const roof=frame(hall.p), h=yard(art,roof.x,roof.z,-roof.angle), y=elevation(art,hall.p);
  const court=h.rectangle(0,0,roof.w*.55,roof.d*.60);
  art.prism(hall.p,y-.1,hall.h+.1,'#9c876e','#b4a48b',[court]);
  art.grade(court,.04,'#a1937a');
  const long=walls(art,hall.p).filter(f=>f.length>.55);
  for(const face of long){
    const n=Math.max(1,Math.round(face.length/.45));
    face.ledge(0,1,y+hall.h-.091,y+hall.h-.061,.035,'#c3af90');
    for(let j=0;j<n;j++)doorOn(art,face,(j+.5)/n,y+.10,Math.min(.23,face.length/n*.55),.45,
      '#baab90','#625c51','round');
  }
  archedWing(art,wing.p,elevation(art,wing.p),wing.h,'#bdad95','#d3c1a3',1);
  const front=edgeFacing(walls(art,s.rectangle(0,0,.84,.79)),-.6,.5);
  wallWash(art,front,base,2.5,.38);
  art.tree(center[0]+1.0,center[1]-.75,.79,'#718765');
  yield;
}

function* hashmatGate(art:SiteArt) {
  const s=yard(art,222.24,218.83,.083),y=s.grade(0,0)+.016;
  passage(art,s,.83,.79,.36,y,'#9e917a','#7d7668');
  for(const side of [-1,1]){
    s.box(side*.63,0,.15,.44,.95,y,'#b2a286');
    s.box(side*.63,.01,.23,.48,.071,y+.92,'#8d836f');
    for(let i=0;i<5;i++)s.box(side*.63,.245,.196,.035,.018,y+.13+i*.15,'#c7b69a');
  }
  const front=walls(art,s.rectangle(0,0,1.48,.365))[2];
  front.ledge(.05,.95,y+.91,y+1.003,.042,'#95856f');
  front.ledge(.29,.71,y+.988,y+1.127,.04,'#a3967b');
  art.surface([s.point(-.104,.244,y+1.10),s.point(.105,.244,y+1.10),s.point(.083,.244,y+1.014),s.point(0,.244,y+.976),
    s.point(-.083,.244,y+1.011)],'#c5b28e');
  for(const side of [-1,1]){
    const u=.175*side;
    art.beam(s.point(u-.043,.246,y+1.027),s.point(u+.045,.246,y+1.041),.039,'#b09e81');
    art.beam(s.point(u,.246,y+1.010),s.point(u-side*.053,.246,y+1.083),.030,'#b09e81');
  }
  const court:Ring=[[220.87,217.06],[222.11,217.08],[222.31,218.12],[222.23,218.52],[221.47,218.47]];
  art.grade(court,.041,'#aaa08a');
  art.path([[222.29,220.12],[222.24,218.84],[222.10,218.26],[221.30,217.56]],.28,.046,'#c3b49b');
  for(const [i,[x,z]] of ([[221.39,217.71],[221.49,217.57],[221.54,217.65],[221.63,217.80],[221.71,217.74]] as MapPoint[]).entries()){
    const yy=art.floor(x,z)+.05;
    art.ellipsoid(x,z,yy+.014,.026,.020,.039,i%2?'#7c8280':'#a1a09a',i*.67);
  }
  poleLight(art,221.63,218.18,.49);
  art.uplight(...s.at(.61,.32),2.9,8.6);
  art.uplight(...s.at(-.61,-.30),2.7,7.2);
  yield;
}

const masonry=['#bba98d','#b4ab99','#c6b79f','#ba967e','#adab95','#aaa99c'];
const canopies=['#965d50','#737f71','#83949b','#986e52','#748976','#9a8b64'];

function awning(art:SiteArt,face:Wall,start:number,end:number,y:number,projection:number,colors:string[],pieces:number) {
  for(let i=0;i<pieces;i++){
    const a=start+(end-start)*i/pieces,b=start+(end-start)*(i+1)/pieces;
    const tone=colors[i%colors.length];
    art.surface([face.point(a,y+.054,.024),face.point(b,y+.054,.024),face.point(b,y,projection),face.point(a,y,projection)],tone);
    art.surface([face.point(a,y,projection),face.point(b,y,projection),face.point(b,y-.032,projection),face.point(a,y-.032,projection)],tone);
  }
}

function shopfront(art:SiteArt,shape:Frontage,index:number,market:boolean,abids=false) {
  const [cx,cz]=middle(shape.p), y=elevation(art,shape.p);
  const faces=walls(art,shape.p);
  // On the narrow lanes a long blank side wall can outweigh the short
  // street elevation. Use the surveyed frontage midpoint for these shops.
  const distance=(face:Wall)=>{
    const [x,,z]=face.point(.5,0);
    return Math.hypot(shape.f[0]-x,shape.f[1]-z);
  };
  // The two returns at the junctions near the school also face Abids Road.
  const corner=abids&&cx>116&&cx<117.2&&cz>146&&cz<151;
  const front=corner?edgeFacing(faces,1,0):abids?faces.reduce((a,b)=>distance(a)<distance(b)?a:b):edgeFacing(faces,shape.f[0]-cx,shape.f[1]-cz);
  windowGrid(art,shape,y,masonry[index%masonry.length],'#c6b99e',Math.max(2,Math.min(5,Math.round(shape.h/.36))),.51);
  const shadeColor=canopies[index%canopies.length], n=Math.max(1,Math.min(5,Math.round(front.length/.42)));
  const depth=Math.min(.23,shape.gap*.70);
  if(abids){
    const width=front.length/n;
    // Recessed shop windows, roller shutters and terraced upper floors.
    // Fit the display to the measured setback and leave the door bay clear.
    const trim=['#f5deaa','#d6b291','#ced5c6'][index%3];
    const fabric=['#8e3c34','#22576a','#975522','#326457','#69394c'][index%5];
    const out=Math.min(.15,shape.gap*.73);
    const floor=Math.min(.348,shape.h*.71);
    for(let j=0;j<n;j++){
      const a=(j+.019)/n,b=(j+.981)/n,t=(a+b)/2;
      const closed=(index+j)%6===2;
      front.ledge(a,b,y,y+floor,.036,closed?'#8d8779':'#243b43');
      front.ledge(a,a+.034/n,y,y+floor,.049,trim);
      front.panel(a,b,y+floor*.77,y+floor,fabric,'solid',.047);
      if(closed){
        for(let k=1;k<8;k++)front.panel(a+.036/n,b,y+floor*.09*k,y+floor*.09*k+.009,'#615e58','metal',.042);
        continue;
      }
      front.panel(a+.039/n,b,y+floor*.689,y+floor*.72,warm,'lamp',.044);
      front.panel(t+.083/n,t+.12/n,y,y+floor*.694,trim,'metal',.046);
      if(width>.25){
        front.panel(a+.04/n,t+.071/n,y+.019,y+floor*.19,trim,'solid',.05);
        for(let k=0;k<4;k++){
          const u=a+(.05+k*.118)/n;
          front.panel(u,u+.096/n,y+floor*.20,y+floor*(.38+.06*((j+k+index)%4)),canopies[(k+index)%6],'solid',.044);
        }
      }
      if(out>.066)awning(art,front,a+.025/n,b,y+floor*.68,out,[fabric,trim,fabric],6);
    }
    if(shape.h>.59){
      front.ledge(.012,.988,y+floor,y+floor+.027,.062,trim);
      if(out>.084&&index%3!==0){
        front.ledge(.055,.945,y+floor+.004,y+floor+.029,out,trim);
        const bars=Math.min(22,Math.ceil(front.length/.084));
        for(let i=0;i<=bars;i++){
          const t=.055+i*.89/bars;
          front.panel(t,t+.009/front.length,y+floor+.029,y+floor+.117,shade,'metal',out);
        }
        front.panel(.052,.96,y+floor+.105,y+floor+.12,shade,'metal',out+.002);
      }
    }
    if(out>.094&&index%4===0){
      const [x,,z]=front.point(.5,y,out);
      art.glow(x,z,y+.19,1.29,2.68);
    }
    return;
  }
  for(let i=0;i<n;i++){
    const t=(i+.5)/n, open=(index+i)%5!==1;
    front.ledge(t-.44/n,t+.44/n,y+.028,y+.283,.026,open?'#53514a':'#8b8b7b');
    if(open){
      front.panel(t-.40/n,t+.40/n,y+.051,y+.112,'#a79474','solid',.039);
      front.panel(t-.29/n,t+.30/n,y+.235,y+.253,warm,'lamp',.047);
      if(market&&depth>.104&&(index+i)%3===0){
        const [x,,z]=front.point(t,y,depth*.57);
        art.box(x,z,.137,.094,.048,art.floor(x,z)+.055,shadeColor,Math.atan2(front.nx,front.nz));
        art.box(x,z,.097,.081,.035,art.floor(x,z)+.104,index%2?'#dbc190':'#a86854');
      }
    } else {
      for(let row=0;row<5;row++)front.panel(t-.36/n,t+.36/n,y+.059+row*.036,y+.067+row*.036,'#746e60','solid',.030);
    }
  }
  front.ledge(.04,.96,y+.282,y+.347,.033,shadeColor);
  if(depth>.065)awning(art,front,.045,.955,y+.279,depth,[shadeColor,market?'#c4b691':shadeColor],market?7:2);
  const trades:Record<string,string>={clothes:'TEXTILES',books:'BOOKS',jewelry:'JEWELLERS',fast_food:'SNACKS',restaurant:'RESTAURANT',electronics:'ELECTRONICS',shoes:'SHOES'};
  const sign=trades[shape.kind];
  if(sign)word(front,sign,.5,y+.319,Math.min(.012,front.length/(sign.length*5.75)),'#eee0c3',false,.037);
  if(index%5===0&&depth>.065){
    const [x,,z]=front.point(.50,y,depth*.55);
    art.glow(x,z,y+.24,1.85,3.1);
  }
  if(index%7===0&&shape.h>.60&&front.length>.65){
    const f=frame(shape.p);
    if(f.w>.64&&f.d>.55)equipment(art,f,0,0,.26,.22,y+shape.h,.075);
  }
}

function* gokulChaat(art:SiteArt) {
  const [main,...neighbors]=plans.gokul;
  for(const [i,shop] of neighbors.entries())shopfront(art,{...shop,f:[225,224.2],gap:.21,kind:''},i+2,true);
  const y=elevation(art,main.p);
  windowGrid(art,main,y,'#b8ac96','#d1c5aa',3);
  const front=edgeFacing(walls(art,main.p),0,1);
  front.ledge(.027,.973,y+.02,y+.48,.042,'#42675d');
  for(const [i,t] of [.15,.40,.63,.86].entries()){
    front.panel(t-.093,t+.093,y+.034,y+.267,'#554f42','solid',.052);
    front.panel(t-.089,t+.089,y+.141,y+.185,i%2?'#d3a875':'#a79b7a','solid',.061);
    front.panel(t-.081,t+.081,y+.218,y+.240,'#fae0b0','lamp',.062);
    const [x,,z]=front.point(t,y,.13);
    if(i%2===0)art.glow(x,z,y+.25,2.2,4.7);
  }
  awning(art,front,.045,.965,y+.299,.21,['#a54640','#e7ddca'],16);
  caption(front,'GOKUL CHAT',y+.451,'#b0443c','#f6eddd',.87,.063);
  word(front,'KULFI',.16,y+.373,.017,'#e9e1d0',false,.064);
  word(front,'IN',.84,y+.367,.016,'#e0d6b4',false,.066);
  yield;
}

function* kingKothi(art:SiteArt) {
  const s=yard(art,168.80,129.26,Math.PI+.15);
  const y=s.grade(0,0)+.035, old='#b9aa94', moulding='#d6c8ae', panel='#877b68';
  passage(art,s,1.38,1.04,.47,y,old,moulding);
  s.box(0,-.24,1.34,.048,.79,y+.021,'#715e56');
  for(let i=0;i<17;i++)s.box(-.62+i*.077,-.208,.030,.02,.76,y+.039,i%3?'#71645d':'#84746b');
  s.box(0,-.169,1.18,.018,.11,y+.131,'#617e71');
  for(const u of [-1.05,1.05]){
    s.box(u,-.23,.61,.77,1.13,y,old);
    s.box(u,-.23,.68,.83,.069,y+1.10,moulding);
    const [x,z]=s.at(u,-.22);
    art.profile(x,z,y+1.16,[[.41,0],[.41,.05],[.31,.12],[.14,.38],[.065,.43],[0,.45]],'#8e7865',8);
    art.cylinder(x,z,.055,.12,y+1.60,'#87705a',8,.017);
    const face=walls(art,s.rectangle(u,-.23,.61,.77))[2];
    doorOn(art,face,.5,y+.30,.20,.43,moulding,'#605c51','round');
  }
  s.box(0,-.111,.64,.33,.38,y+1.11,old);
  const towerFace=walls(art,s.rectangle(0,-.111,.64,.33))[2];
  clock(art,towerFace,.5,y+1.357,.107,.02);
  art.surface([s.point(-.36,.057,y+1.50),s.point(.36,.057,y+1.50),s.point(.26,.057,y+1.63),s.point(0,.057,y+1.79),s.point(-.26,.057,y+1.63)],moulding);
  for(const u of [-.27,0,.27])art.dome(...s.at(u,-.03),.071,.10,y+(u===0?1.75:1.54),panel,false);
  for(const u of [-2.05,2.05]){
    s.box(u,-.08,1.30,.22,.70,y,old);
    s.box(u,-.08,1.32,.26,.060,y+.70,moulding);
    for(let i=0;i<5;i++)s.box(u-.40+i*.19,.041,.079,.023,.078,y+.50,'#766f61');
  }
  art.path([s.at(0,.46),s.at(0,-1.4),s.at(-.21,-3.5)],.57,.039,paving);
  for(const [i,hall] of plans.palace.entries()){
    archedWing(art,hall.p,elevation(art,hall.p),hall.h,i===0?'#b8ab96':'#bdb59f',moulding,i===0?2:1);
    yield;
  }
  wallWash(art,walls(art,s.rectangle(0,0,2.7,.54))[2],y,3.7,.30);
  art.tree(...s.at(-1.98,-1.45),1.1,'#738565');
  art.tree(...s.at(.96,-2.36),1.24,'#74875d');
}

function* stGeorge(art:SiteArt) {
  const [nave,...school]=plans.george;
  const f=frame(nave.p), s=yard(art,f.x,f.z,-f.angle), y=elevation(art,nave.p);
  const churchStone='#8d7568', band='#c0ac8f';
  art.prism(nave.p,y-.10,.98,churchStone,'#807268');
  gable(art,s,.08,0,f.w-.14,f.d+.065,y+.87,.31,'#7b6158','#64564f');
  const wallsOfNave=walls(art,nave.p);
  for(const face of wallsOfNave){
    const n=face.length>2.10?5:3;
    face.ledge(0,1,y+.818,y+.876,.038,band);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      doorOn(art,face,t,y+.255,Math.min(.30,face.length*.62/n),.47,band,i%3===0?'#d5b48c':'#535c5c','pointed',i%3===0);
      face.ledge(t+.38/n,t+.48/n,y+.009,y+.61,.097,churchStone);
    }
  }
  const tower=yard(art,...s.at(-f.w/2+.33,0),1.57);
  tower.box(0,0,.68,.67,1.87,y,churchStone);
  const faces=walls(art,tower.rectangle(0,0,.68,.67));
  for(const [j,face] of faces.entries()){
    for(const level of [.59,1.24,1.80])face.ledge(0,1,y+level,y+level+.055,.060,band);
    for(const t of [.28,.50,.72])doorOn(art,face,t,y+1.32,.10,.34,band,'#615c57','pointed');
    if(j===2){
      doorOn(art,face,.50,y+.044,.36,.52,band,'#56534e','pointed');
      doorOn(art,face,.50,y+.737,.27,.46,band,'#c2a37a','pointed',true);
    }
  }
  tower.box(0,0,.74,.75,.106,y+1.846,churchStone);
  for(const u of [-.28,.28])for(const v of [-.28,.28]){
    tower.box(u,v,.12,.12,.245,y+1.90,band);
    art.profile(...tower.at(u,v),y+2.12,[[.075,0],[.050,.084],[.017,.19],[0,.21]],'#8f7664',8);
  }
  cross(art,tower,0,0,y+2.00,.28,'#cfb89a');
  wallWash(art,faces[2],y,3.45,.41);
  art.path([tower.at(0,1.03),tower.at(0,.34)],.42,.045,paving);
  yield;
  for(const [i,block] of school.entries()){
    archedWing(art,block.p,elevation(art,block.p),block.h,i===0?'#b38974':'#c2af96',limestone,2);
    const roof=frame(block.p);
    if(roof.w>1.4&&roof.d>.65)gable(art,yard(art,roof.x,roof.z,-roof.angle),0,0,roof.w*.98,roof.d*.96,
      elevation(art,block.p)+block.h,.21,'#a36f5c','#855d50',.19);
    yield;
  }
  poleLight(art,...tower.at(.54,.70),.68);
}

function boundary(art:SiteArt,a:MapPoint,b:MapPoint){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const n=Math.ceil(length/.67),angle=Math.atan2(-dz,dx);
  for(let i=0;i<n;i++){
    const x=a[0]+dx*(i+.5)/n,z=a[1]+dz*(i+.5)/n,y=art.floor(x,z);
    art.box(x,z,length/n,.045,.107,y,'#cbbb99',angle);
    art.box(x,z,length/n,.036,.019,y+.169,'#414d48',angle);
    for(let j=0;j<5;j++){
      const k=(j-2.5)/5/n;
      art.box(x+dx*k,z+dz*k,j?.013:.053,j?.013:.053,.112,y+.103,j?'#465850':'#f2dfbb',angle);
    }
  }
}
function* tajMahal(art:SiteArt) {
  const [main,dining]=plans.hotel, y=elevation(art,main.p);
  const yard:Ring=[[124.08,146.11],[124.94,145.35],[125.57,144.79],[126.55,143.91],
    [128.88,146.16],[127.7,147.6],[127.48,149.2],[126.46,150.88],[123.58,148.82],[123.32,147.46]];
  for(let j=0;j<yard.length;j++)if(j!==1&&j!==9)boundary(art,yard[j],yard[(j+1)%yard.length]);
  art.grade(yard,.031,'#d8c5a8',[main.p,dining.p]);
  art.path([[125.25,145.07],[125.44,145.88],[126.41,146.91]],.48,.045,'#c4997d');
  art.path([[123.7,146.78],[124.68,147.49]],.47,.046,'#c4997d');
  for(const [x,z,h] of [[124.03,146.44,.82],[123.76,148.17,.87],[126.41,144.32,.81],[127.76,145.05,.55],[127.11,148.37,.64]]){
    art.cylinder(x,z,.142,.084,art.floor(x,z)+.036,'#b78460',10);
    art.tree(x,z,h,'#528351',false,'canopy');
  }
  const mint='#a4b19b', trim='#dbd3b7', terracotta='#a8644f';
  windowGrid(art,main,y,mint,trim,3,.37);
  const front=edgeFacing(walls(art,main.p),-1,.2);
  for(const [i,t] of [.16,.33,.50,.67,.84].entries()){
    doorOn(art,front,t,y+.102,.25,.473,trim,'#5a665b','round',i===1||i===3);
    doorOn(art,front,t,y+.830,.21,.36,trim,'#535f59','round',i===0||i===4);
    awning(art,front,t-.068,t+.068,y+1.235,.114,[terracotta,'#bc8768'],7);
  }
  for(const level of [.60,.74,1.325,1.525])front.ledge(.013,.987,y+level,y+level+.045,.067,trim);
  for(let i=0;i<18;i++){
    const t=(i+.5)/18;
    front.ledge(t-.012,t+.012,y+1.58,y+1.73,.042,trim);
  }
  front.ledge(0,1,y+1.72,y+1.77,.054,trim);
  const [dx,dz]=middle(dining.p), yd=elevation(art,dining.p);
  archedWing(art,dining.p,yd,dining.h,'#abb5a0',trim,1);
  const food=edgeFacing(walls(art,dining.p),-1,0);
  food.ledge(.035,.965,yd+.49,yd+.742,.075,'#29554a');
  facadeMark(food,'TAJ MAHAL HOTEL',.5,yd+.618,food.length*.852,.164,.085,'#fff1cf',true,null);
  awning(art,food,.13,.88,yd+.383,.173,[terracotta,'#dcc4a2'],11);
  for(const t of [.28,.52,.72]){
    const [x,,z]=food.point(t,yd,.15);
    art.glow(x,z,yd+.315,2.32,4.6);
  }
  const [x,,z]=front.point(.56,y,.29);
  art.uplight(x,z,3.6,9.3);
  art.box(dx,dz,.32,.24,.085,yd+dining.h+.015,'#b3a285');
  yield;
}

function brickCourses(face:Wall,y:number,height:number,seed:number) {
  const rows=Math.ceil(height/.073), columns=Math.max(2,Math.ceil(face.length/.17));
  for(let i=0;i<rows;i++){
    const low=y+(i+.12)*height/rows;
    for(let j=0;j<columns;j++){
      if((i*7+j*11+seed)%5>1)continue;
      const t=(j+.45+(i%2)*.10)/columns;
      face.panel(t-.24/columns,t+.24/columns,low,low+.026,
        ['#79564a','#af7f67','#8e6555'][(i+j+seed)%3],'solid',.012);
    }
  }
}

function* gunfoundry(art:SiteArt) {
  const [stack,wall]=plans.foundry;
  const f=frame(stack.p), s=yard(art,f.x,f.z,-f.angle), y=elevation(art,stack.p);
  const h=1.23, z=f.d*.04;
  art.prism(stack.p,y-.07,.32,'#896658','#97765e');
  const bottom=s.rectangle(0,z,f.w*.93,f.d*.91), top=s.rectangle(-.035,z,f.w*.66,f.d*.68);
  for(const [i,a] of bottom.entries()){
    const j=(i+1)%bottom.length,b=bottom[j],c=top[j],d=top[i];
    art.surface([[a[0],y+.238,a[1]],[b[0],y+.238,b[1]],
      [c[0],y+h,c[1]],[d[0],y+h,d[1]]],i%2?'#8c6153':'#a47962');
    for(let row=0;row<10;row++){
      const t=(row+1)/11, yy=y+.238+(h-.238)*t;
      const p:[number,number,number]=[a[0]+(d[0]-a[0])*t,yy,a[1]+(d[1]-a[1])*t];
      const q:[number,number,number]=[b[0]+(c[0]-b[0])*t,yy,b[1]+(c[1]-b[1])*t];
      art.beam(p,q,.012,row%3?'#836254':'#997766');
    }
  }
  art.prism(top,y+h,.067,'#745f51','#6a5b4c');
  for(const [i,face] of walls(art,wall.p).entries())brickCourses(face,elevation(art,wall.p),.49,i);
  const wy=elevation(art,wall.p);
  art.prism(wall.p,wy-.09,.60,brick,'#8e6d57');
  roofEdge(art,wall.p,wy+.51,'#766351',.042);
  for(const [i,[x,z]] of exterior(wall.p).entries()){
    if(i%2===0)art.rock(x,z,.101,.071,wy+.513,'#8c705c',i*.77);
  }
  const forecourt=s.rectangle(.08,f.d*.61,f.w*.79,.29);
  art.grade(forecourt,.038,soil);
  art.uplight(...s.at(-f.w*.49,f.d*.45),3.0,7.4);
  art.uplight(...s.at(.15,f.d*.70),3.0,7.9);
  const gate=yard(art,...s.at(0,f.d*.72),s.turn);
  const gy=gate.grade(0,0);
  for(let i=0;i<11;i++)gate.box(-.37+i*.074,0,.017,.020,.35,gy,'#5d665b','metal');
  gate.box(0,0,.79,.031,.027,gy+.31,'#585e55','metal');
  yield;
}

function* centenaryMuseum(art:SiteArt) {
  const [exhibit,annex]=plans.museum, y=elevation(art,exhibit.p);
  const f=frame(exhibit.p), front=edgeFacing(walls(art,exhibit.p),1,.25),
    cream='#cbbba0', trim='#ded1b6', darker='#aa9880';
  windowGrid(art,exhibit,y,cream,trim,3,.44);
  for(const face of walls(art,exhibit.p)){
    face.ledge(0,1,y+.71,y+.77,.039,darker);
    face.ledge(0,1,y+1.08,y+1.12,.041,trim);
    for(const t of [.08,.37,.64,.92])face.ledge(t-.02,t+.02,y+.387,y+1.22,.042,trim);
  }
  front.ledge(.22,.81,y+.055,y+.376,.034,'#657268');
  front.ledge(.18,.86,y+.39,y+.455,.191,darker);
  front.ledge(.24,.78,y+.435,y+.52,.102,cream);
  caption(front,'HERITAGE MUSEUM',y+.491,'#687465',limestone,.54,.112);
  for(const t of [.26,.75]){
    const [x,,z]=front.point(t,y,.15);
    flutedColumn(art,x,z,art.floor(x,z)+.02,.37,.030,trim);
    art.glow(x,z,y+.355,2.3,4.1);
  }
  const [ax,az]=middle(annex.p), ay=elevation(art,annex.p);
  windowGrid(art,annex,ay,'#b9a78e','#d0c0a4',3,.64);
  equipment(art,f,0,0,.28,.22,y+exhibit.h,.1);
  const [a,,b]=front.point(.49,y,.05),[c,,d]=front.point(.49,y,.60);
  art.path([[a,b],[c,d]],.42,.044,paving);
  const [x,,z]=front.point(.86,y,.59);
  poleLight(art,x,z,.52);
  art.tree(ax+.75,az+1.61,.85,'#7d8968');
  yield;
}

// Gunfoundry's entrance is beside the curved bay on Abids Road. The inner
// service court stays open. Continue the courses around the turn without
// embedding a second cylinder through the roof.
function* stateBank(art:SiteArt) {
  const [bank]=plans.bank,y=elevation(art,bank.p);
  const cream='#e5d5bf',pale='#fff1d6',rib='#c6ab90',glass='#394542';
  const curve:Ring=Array.from({length:8},(_,i)=>{
    const t=-.438-i*.176;
    return [109.894+1.137*Math.cos(t),113.838+1.137*Math.sin(t)];
  });
  const plan:Ring=[...bank.p.slice(0,15),...curve,[109.41,112.98],[109.43,112.66],[105.15,112.74],...bank.p.slice(21)];
  art.prism(plan,y-.12,2.02,cream,'#c8b799',bank.holes);
  const court:Ring=[[105.09,112.543],[110.99,112.46],[114.53,119.38],[111.62,119.78],
    [110.02,116.14],[109.25,116.07],[109.19,119.24],[105.33,119.31],[105.32,115.42],[105.09,115.39]];
  art.grade(court,.03,'#d6c6ad',[plan]);
  const faces=walls(art,plan);
  for(const [i,f] of faces.entries()){
    const curved=i>=15&&i<22;
    const street=curved||i===13||i===14||i===24;
    if(f.length<.12)continue;
    f.ledge(0,1,y+.023,y+.176,.035,'#998471');
    f.ledge(0,1,y+1.78,y+1.86,.068,rib);
    f.ledge(0,1,y+1.86,y+1.915,.081,pale);
    if(curved){
      f.ledge(-.014,1.014,y+1.91,y+2.17,.025,cream);
      f.ledge(-.028,1.028,y+2.167,y+2.234,.079,pale);
      f.ledge(-.014,1.014,y+2.232,y+2.338,.05,'#22417e');
      f.panel(.04,.96,y+.162,y+1.78,glass,'glass');
      for(let k=1;k<5;k++)f.panel(.03,.97,y+.14+.322*k,y+.177+.322*k,rib,'solid',.03);
      f.ledge(.005,.23,y+.12,y+1.842,.071,pale);
      if(i===21)f.ledge(.78,1,y+.12,y+1.842,.071,pale);
      continue;
    }
    if(f.length<.25)continue;
    if(street){
      // Pairs of tall, stone-framed grilles and a rusticated plinth.
      f.ledge(0,1,y+.16,y+.391,.032,'#bc9979');
      for(const h of [.21,.285,.362])f.ledge(0,1,y+h,y+h+.012,.038,'#916f55');
      const count=Math.max(1,Math.round(f.length/.77));
      for(let j=0;j<count;j++){
        const t=(j+.5)/count;
        if(i===13&&t>.638)continue;
        f.ledge(t-.237/count,t+.237/count,y+.388,y+1.73,.053,pale);
        for(const b of [.418,1.197]){
          f.panel(t-.193/count,t+.193/count,y+b,y+b+.487,glass,'glass',.06);
          for(const d of [-.062,.062])f.panel(t+(d-.01)/count,t+(d+.01)/count,y+b,y+b+.487,rib,'solid',.065);
          for(let k=1;k<4;k++)f.panel(t-.19/count,t+.19/count,y+b+.123*k,y+b+.123*k+.012,rib,'solid',.066);
        }
      }
      continue;
    }
    const n=Math.max(1,Math.round(f.length/.526));
    for(let j=0;j<n;j++){
      const a=(j+.16)/n,b=(j+.84)/n;

      for(let k=0;k<4;k++){
        const base=y+.199+k*.393;
        f.panel(a,b,base+.037,base+.303,glass,'glass');
        if((i+2*j+k)%6===0)f.panel(a,b,base+.037,base+.303,'#ffc983','window-light',.016);
        f.panel((j+.48)/n,(j+.52)/n,base+.031,base+.313,cream,'solid',.02);
        f.ledge(a,b,base+.31,base+.339,.043,rib);
      }
    }

  }
  yield;
  const entry=faces[13],t=.832;
  const [cx,,cz]=entry.point(t,y);
  const angle=Math.atan2(entry.nx,entry.nz);
  for(let i=0;i<5;i++){
    const d=.463-.075*i;
    art.box(cx+entry.nx*d,cz+entry.nz*d,1.25-i*.038,.109,.05+i*.035,y+.017,'#bbab92',angle);
  }
  entry.ledge(.679,.985,y+.027,y+1.71,.054,cream);
  entry.ledge(.69,.974,y+.189,y+1.09,.095,'#895949');
  entry.panel(.72,.944,y+.2,y+.967,'#262327','glass',.103);
  for(const u of [.712,.952]){
    const [x,,z]=entry.point(u,y,.126);
    flutedColumn(art,x,z,y+.15,.894,.059,'#946551',pale);
    doorOn(art,entry,u,y+1.376,.129,.264,rib,glass,'round');
  }
  entry.ledge(.691,.973,y+1.092,y+1.373,.11,'#faf2df');
  facadeMark(entry,'SBI',t,y+1.232,.732,.234,.121,'#244778');
  entry.ledge(.662,.997,y+1.718,y+1.803,.147,pale);
  const outside:Ring=[court[0],court[1],[111.87,114.22]];
  for(const [a,b] of [[outside[0],outside[1]],[outside[1],outside[2]],[[112.66,115.905],court[2]],[court[2],court[3]],
    [court[3],court[4]],[court[6],court[7]],[court[7],[105.32,116.81]],[[105.09,114.95],court[0]]] as [MapPoint,MapPoint][]){
    boundary(art,a,b);
  }
  for(const [x,z] of [[112.82,116.9],[113.23,117.84],[113.74,118.89]]){
    art.cylinder(x,z,.144,.079,art.floor(x,z)+.029,'#9a7960',10);
    art.tree(x,z,1.14,'#58804b',false,'canopy');
  }
  for(const [x,z] of [[106.01,116.07],[107.65,117.81],[106.09,117.96]]){
    art.box(x,z,.77,.44,.17,y+1.9,'#c2b59f');
    for(let j=0;j<3;j++)art.box(x-.24+j*.24,z,.18,.35,.03,y+2.07,'#76828a');
  }
  wallWash(art,entry,y,3.9,.29);
  yield;
}

function* nizamCollege(art:SiteArt) {
  const [main,...other]=plans.nizam, y=elevation(art,main.p);
  const f=frame(main.p), s=yard(art,f.x,f.z,-f.angle), ochre='#bc9374', sandstone='#d5b38e';
  const outline=main.p, faces=walls(art,outline);
  art.prism(outline,y-.11,.68,'#a48874','#a88a73',main.holes);
  art.prism(outline,y+.56,.83,ochre,'#ad8c72',main.holes);
  const front=faces.filter(face=>face.nz>.6).reduce((a,b)=>a.length>b.length?a:b);
  for(const [side,face] of faces.entries()){
    if(face.length<.30)continue;
    face.ledge(.01,.99,y+.51,y+.60,.048,sandstone);
    face.ledge(.01,.99,y+1.29,y+1.36,.060,sandstone);
    const n=Math.max(1,Math.min(16,Math.round(face.length/.55)));
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      doorOn(art,face,t,y+.644,Math.min(.32,.61*face.length/n),.52,sandstone,
        (i+side)%6===2?'#d6b689':'#67756f','round',(i+side)%6===2);
      face.ledge(t-.36/n,t+.36/n,y+.617,y+.650,.048,'#b28f70');
      if(i%2===0)face.ledge(t-.20/n,t+.20/n,y+.178,y+.332,.021,'#72675d');
    }
  }
  for(const yBand of [1.35,1.414])roofEdge(art,outline,y+yBand,sandstone,.060);
  const [x,,z]=front.point(.53,y,0);
  const steps=yard(art,x,z,-Math.atan2(front.nx,front.nz));
  steps.box(0,.134,.50,.41,.546,y+.019,'#a18872');
  const door=walls(art,steps.rectangle(0,.134,.50,.41))[2];
  doorOn(art,door,.5,y+.027,.23,.32,sandstone,'#765e52','round');
  for(const side of [-1,1]){
    for(let i=0;i<9;i++){
      const u=side*(.26+i*.109), level=y+.525-i*.056;
      steps.box(u,.335,.118,.294,level-y+.02,y-.019,'#b59a80');
      steps.box(u,.48,.080,.035,.107,level,'#d0b192');
    }
    art.beam(steps.point(side*.22,.49,y+.67),steps.point(side*1.15,.49,y+.215),.035,sandstone);
  }
  art.glow(x,z,y+.49,2.6,5.0);
  for(const p of [steps.at(-1.18,.72),steps.at(1.18,.72)])art.uplight(...p,3.5,8.1);
  const lawn=s.rectangle(0,3.60,5.1,2.13);
  art.grade(lawn,.033,grass);
  art.path([steps.at(0,.47),s.at(0,2.3),s.at(0,4.85)],.43,.049,paving);
  for(const [i,[u,v]] of ([[-2.77,2.24],[2.46,2.30],[-2.74,4.63],[2.74,4.89],[-3.25,5.45],[3.52,5.21]] as MapPoint[]).entries())
    art.tree(...s.at(u,v),1.10+(i%3)*.27,['#768767','#82916d','#6e8263'][i%3]);
  for(const u of [-1.85,1.86])poleLight(art,...s.at(u,4.0),.65);
  yield;
  for(const [i,block] of other.entries()){
    if(i===1)archedWing(art,block.p,elevation(art,block.p),block.h,'#bdab90',limestone,1);
    else windowGrid(art,block,elevation(art,block.p),'#bfad90',limestone,i===0?2:3,.58);
    yield;
  }
}

function* streetBlock(art:SiteArt,key:KotiStreet) {
  const shops=plans[key] as Frontage[];
  const market=key==='badi-chowdi'||key==='sultan-bazaar'||key==='koti-market';
  for(const [i,shop] of shops.entries()){
    if(!retainedShop(key,i))continue;
    shopfront(art,shop,i+key.length,market,key==='abids-streets');
    if(i%4===3)yield;
  }
}

export const kotiAbidsBuilders:Record<KotiAbidsKey,(art:SiteArt)=>Generator>={
  ...abidsParcelBuilders,
  'koti-abids:golden':buildGoldenThreshold,'koti-abids:clock':schoolClock,'koti-abids:gate':hashmatGate,'koti-abids:gokul':gokulChaat,
  'koti-abids:palace':kingKothi,'koti-abids:george':stGeorge,'koti-abids:hotel':tajMahal,
  'koti-abids:foundry':gunfoundry,'koti-abids:museum':centenaryMuseum,'koti-abids:bank':stateBank,
  'koti-abids:nizam':nizamCollege,
  ...Object.fromEntries(kotiStreetBlocks.map(([key])=>[`koti-abids:${key}`,(art:SiteArt)=>streetBlock(art,key)])),
} as Record<KotiAbidsKey,(art:SiteArt)=>Generator>;
