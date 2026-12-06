import { edgeFacing, word, type Wall } from './hitec-facade';
import { doorOn } from './heritage-district-kit';
import { type Point3, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import frontages from './laad-bazaar-frontages.json';

type Style = 'rust'|'shutters'|'cloth'|'bangles'|'tea'|'closed'|'workshop'|'landing';
type Roof = 'parapet'|'sheet'|'terrace';
type Frontage = { edge:number; style:Style; reach:number; roof:Roof; wallColor:string; roofColor:string };
type Span = [number,number];
type Profile = {
  wall:string;
  roof:string;
  trim:string;
  metal:string;
  bays:('roll'|'display'|'bench'|'serve')[];
  canopy:'sheet'|'stripe';
  fascia?:string;
};

const profiles:Record<Style,Omit<Profile,'wall'|'roof'>>={
  rust:     {trim:'#ddc6a0',metal:'#884f40',bays:['roll'],canopy:'sheet'},
  shutters: {trim:'#c4b592',metal:'#5c726c',bays:['roll','roll'],canopy:'sheet'},
  cloth:    {trim:'#e2c6a2',metal:'#8f5548',bays:['display','roll'],canopy:'stripe',fascia:'BANGLES'},
  bangles:  {trim:'#c8c9a8',metal:'#526e66',bays:['roll','serve','display','display'],canopy:'sheet',fascia:'LAC BANGLES'},
  tea:      {trim:'#e5cc98',metal:'#985846',bays:['serve','roll'],canopy:'stripe',fascia:'IRANI CHAI'},
  closed:   {trim:'#cbbb9c',metal:'#8d7958',bays:['roll'],canopy:'sheet'},
  workshop: {trim:'#cfbf9a',metal:'#626d80',bays:['bench','roll'],canopy:'sheet',fascia:'LAC WORK'},
  landing:  {trim:'#d9c7a6',metal:'#775769',bays:['display'],canopy:'stripe'},
};
const lacquer=['#417979','#a94452','#c18549','#7b4665','#bd6c60','#6883a0','#b8a058'];
const pilot:Readonly<Record<string,Frontage>>=frontages as Record<string,Frontage>;

export function laadFrontage(id:string) {
  const frontage=pilot[id];
  return frontage&&{...frontage,paint:{...profiles[frontage.style],wall:frontage.wallColor,roof:frontage.roofColor}};
}

function patch(art:SiteArt,face:Wall,a:Point3,b:Point3,c:Point3,d:Point3,swatch:string) {
  const corners=[a,b,c,d];
  art.surface(face.textDirection<0?corners.reverse():corners,swatch);
}

function awning(art:SiteArt,face:Wall,[a,b]:Span,y:number,reach:number,p:Profile,seed:number) {
  const strips=p.canopy==='stripe'?7:Math.max(4,Math.round((b-a)*face.length/.035));
  const bottom=y-(p.canopy==='stripe'?.043:.031);
  for(let i=0;i<strips;i++){
    const start=a+(b-a)*i/strips,end=a+(b-a)*(i+1)/strips;
    const fabric=p.canopy==='stripe';
    const tone=i%2===0?p.metal:fabric?p.trim:i%3===0?'#969083':'#726f63';
    const fold=fabric&&i%3===1?.008:0;
    patch(art,face,face.point(start,y+fold,.01),face.point(start,bottom+fold,reach),
      face.point(end,bottom+fold,reach),face.point(end,y+fold,.01),tone);
    face.panel(start,end,bottom-.014-(fabric&&i%2===0?.011:0),bottom+fold,tone,'solid',reach);
  }
  for(const t of [a+.028,b-.024]){
    art.beam(face.point(t,bottom-.014,reach-.012),face.point(t,y-.088,.018),.009,'#5b554d');
  }
  const t=a+(b-a)*(seed%2?.35:.64);
  face.panel(t,t+(b-a)*.1,bottom-.016,bottom-.01,'#d3baa0','solid',reach+.003);
}

function plasterMarks(art:SiteArt,face:Wall,base:number,top:number,p:Profile) {
  // Broken paint sits below the trim and tapers into the wall.
  for(const [t,height,width,length] of [[.10,.89,.021,.095],[.91,.88,.026,.066],
    [.064,.61,.017,.048],[.93,.67,.019,.066],[.18,.55,.015,.039],[.79,.92,.014,.041]]){
    const y=base+(top-base)*height,w=width/face.length;
    const corners=[face.point(t-w,y,.009),face.point(t+w*.81,y-.009,.009),
      face.point(t+w*.50,y-length*.70,.009),face.point(t-w*.24,y-length,.009)];
    art.surface(face.textDirection<0?corners.reverse():corners,p.roof);
    face.panel(t-w*.90,t+w*.92,y+.002,y+.006,p.trim,'solid',.012);
  }
}

function sign(face:Wall,[a,b]:Span,y:number,p:Profile,label:string) {
  face.ledge(a,b,y-.031,y+.033,.027,'#584c43');
  face.panel(a+.012,b-.012,y-.024,y+.026,p.metal,'solid',.031);
  face.panel(a+.014,b-.03,y+.021,y+.024,p.trim,'solid',.034);
  word(face,label,(a+b)/2,y,Math.min(.0068,(b-a)*face.length/(label.length*4.6)),p.trim,false,.036);
}

function shutter(face:Wall,[a,b]:Span,y:number,p:Profile,variant:number) {
  face.panel(a,b,y+.014,y+.217,variant%2?p.metal:'#7d7f71','metal',.018);
  for(let i=0;i<12;i++){
    const h=y+.022+i*.0158;
    face.panel(a,b,h,h+.0045,i%3===1?'#515c55':'#696459','solid',.021);
    if(i%3===1)face.panel(a+.012,b-.022,h+.006,h+.009,p.trim,'solid',.022);
  }
  face.panel(a,b,y+.001,y+.020,'#68614d','solid',.025);
  face.panel(a+(b-a)*.46,a+(b-a)*.53,y+.042,y+.056,'#b7a078','metal',.027);
}

function local(art:SiteArt,face:Wall,t:number,depth:number,w:number,d:number,h:number,y:number,color:string,
  finish?:Parameters<SiteArt['box']>[8]) {
  const [x,,z]=face.point(t,y,depth);
  art.box(x,z,w,d,h,y,color,Math.atan2(face.nx,face.nz),finish);
}

function blade(art:SiteArt,face:Wall,t:number,y:number,reach:number,p:Profile) {
  const reachEnd=reach*.87;
  art.beam(face.point(t,y+.078,.006),face.point(t,y+.078,reachEnd),.009,'#5c564b');
  local(art,face,t,reachEnd*.67,.016,reachEnd*.61,.071,y,p.metal);
  local(art,face,t,reachEnd*.67,.018,reachEnd*.47,.011,y+.047,p.trim);
  local(art,face,t,reachEnd*.67,.018,reachEnd*.35,.007,y+.030,p.trim);
}

function workshopParasol(art:SiteArt,face:Wall,t:number,base:number) {
  const [x,,z]=face.point(t,0,.369),ground=art.floor(x,z)+.137;
  const height=Math.max(base+.271,ground+.232),hub:Point3=[x,height+.048,z];
  art.cylinder(x,z,.009,height-ground,ground,'#6a6254',6);
  art.cylinder(x,z,.026,.019,ground,'#8c7d6d',7,.018);
  for(let i=0;i<8;i++){
    const edge=(n:number):Point3=>[x+Math.cos(n*Math.PI/4)*.104,height,z+Math.sin(n*Math.PI/4)*.098];
    const a=edge(i),b=edge(i+1);
    art.surface([hub,b,a],i%2?'#bba376':'#995747');
    art.beam(a,b,.007,i%2?'#a68b67':'#844f45');
  }
}

function table(art:SiteArt,face:Wall,[a,b]:Span,y:number,reach:number,p:Profile,kind:'display'|'bench'|'serve',seed:number) {
  const width=(b-a)*face.length,t=(a+b)/2;
  const depth=reach*.56,front=reach*.91;
  const counter=y+(kind==='bench'?.093:.112);
  local(art,face,t,depth,width*.81,reach*.68,counter-y,y,'#554f46');
  face.panel(a+(b-a)*.11,b-(b-a)*.11,y+.012,counter-.005,kind==='display'?'#527273':p.metal,'solid',front);
  face.panel(a+(b-a)*.13,b-(b-a)*.13,y+.021,y+.033,p.trim,'solid',front+.002);
  local(art,face,t,depth,width*.86,reach*.72,.015,counter,p.trim);
  if(kind==='display'||kind==='bench'){
    const n=Math.min(7,Math.max(3,Math.round(width/.10)));
    for(let i=0;i<n;i++){
      const u=a+(i+.72)*(b-a)/(n+.44),color=lacquer[(seed+i*3)%lacquer.length];
      local(art,face,u,depth,.046,reach*.39,.012,counter+.014,'#493e37');
      const [x,,z]=face.point(u,y,depth+.004);
      for(let row=0;row<3;row++){
        art.cylinder(x,z,.020,.0065,counter+.026+row*.009,color,7);
        if(row===1)art.cylinder(x,z,.021,.003,counter+.031+row*.009,'#e1b77c',7);
      }
    }
    if(kind==='display'){
      const u=a+(b-a)*.12,v=b-(b-a)*.12;
      const sign=face.textDirection;
      patch(art,face,face.point(u,counter+.073,depth*.61),face.point(u,counter+.061,front),
        face.point(v,counter+.061,front),face.point(v,counter+.073,depth*.61),'#95a89b');
      face.panel(u,v,counter+.052,counter+.062,'#d8ccb2','solid',front+.002);
      for(const end of [u,v])local(art,face,end,depth*.65,.010,Math.max(.014,reach*.61),.049,counter+.012,
        sign<0?'#69685d':'#778276','metal');
    }
  }else{
    for(const [u,swatch] of [[.34,'#bb8a57'],[.51,'#dcbd85'],[.68,'#8a886b']] as const){
      const [x,,z]=face.point(a+(b-a)*u,y,depth);
      art.cylinder(x,z,.022,.023,counter+.014,swatch,7,.018);
    }
  }
}

function figure(art:SiteArt,face:Wall,t:number,depth:number,offset:number,shirt:string,look:number,hand?:Point3) {
  const [x,,z]=face.point(t,0,depth);
  const y=art.floor(x,z)+offset,turn=Math.atan2(face.nx,face.nz)+look;
  const across:[number,number]=[Math.cos(turn),-Math.sin(turn)];
  const ahead:[number,number]=[Math.sin(turn),Math.cos(turn)];
  const skin='#a57961',slate='#4f4e4a';
  for(const side of [-1,1]){
    art.box(x+side*across[0]*.018,z+side*across[1]*.018,.026,.031,.073,y,slate,turn);
    art.box(x+side*across[0]*.018+ahead[0]*.005,z+side*across[1]*.018+ahead[1]*.005,.027,.036,.012,y,'#4d423b',turn);
    const shoulder:Point3=[x+side*across[0]*.031,y+.131,z+side*across[1]*.031];
    const wrist=side===1&&hand?hand:[shoulder[0]+ahead[0]*.017,y+.083,shoulder[2]+ahead[1]*.017] as Point3;
    art.beam(shoulder,wrist,.019,shirt);
    art.rock(wrist[0],wrist[2],.009,.009,wrist[1]-.005,skin);
  }
  art.box(x,z,.067,.039,.077,y+.063,shirt,turn);
  art.rock(x+ahead[0]*.006,z+ahead[1]*.006,.023,.025,y+.143,skin,turn);
  art.rock(x,z,.022,.014,y+.162,'#4c423a',turn);
}

function threshold(art:SiteArt,face:Wall,[a,b]:Span,reach:number,style:Style) {
  const point=(t:number,depth:number):MapPoint=>{
    const [x,,z]=face.point(t,0,depth);
    return [x,z];
  };
  const skirt=style==='workshop'?.33:style==='tea'?.28:reach*1.06;
  const porch=style==='bangles'||style==='tea'||style==='workshop';
  art.grade([point(a,0),point(b,0),point(b,skirt),point(a,skirt)],.149,porch?'#b2a188':'#a09380');
  art.grade([point(a,0),point(b,0),point(b,reach*.47),point(a,reach*.47)],.153,'#827665');
  art.path([point(a,skirt-.006),point(b,skirt-.006)],.012,.155,'#c3ae91');
  if(porch)for(const t of [a+(b-a)*.27,a+(b-a)*.56,a+(b-a)*.84]){
    art.path([point(t,reach*.50),point(t+.006,skirt-.010)],.010,.153,'#938574');
  }
}

function scene(art:SiteArt,face:Wall,[a,b]:Span,base:number,reach:number,style:Style,bay:number) {
  const t=(a+b)/2,personDepth=style==='tea'?.305:reach+.011;
  if(style==='bangles'&&bay===2){
    const bangles=face.point(t-.017,base+.174,reach*.70);
    figure(art,face,t+.012,personDepth,.139,'#9a583d',2.95,bangles);
    local(art,face,t-.072,personDepth+.011,.028,.029,.041,base+.007,'#aa8250');
  }
  if(style==='bangles'&&bay===1){
    const parcel=face.point(t-.014,base+.150,reach*.96);
    figure(art,face,t-.083,reach*.34,.154,'#4f766b',-.37,parcel);
    figure(art,face,t+.013,personDepth,.139,'#b0936b',2.67,parcel);
    art.box(parcel[0],parcel[2],.044,.032,.030,parcel[1]-.019,'#b58a61',Math.atan2(face.nx,face.nz));
    local(art,face,t-.014,reach*.96,.039,.033,.004,parcel[1]+.011,'#dac09a');
  }
  if(style==='tea'&&bay===0){
    const cup=face.point(t,base+.138,reach*.92);
    figure(art,face,t+.027,personDepth,.132,'#667f91',2.66,cup);
    figure(art,face,t-.137,personDepth-.035,.139,'#8b5264',2.40);
    const [x,,z]=face.point(t+.14,0,reach*.71);
    art.cylinder(x,z,.022,.047,art.floor(x,z)+.151,'#5e716b',8);
  }
}

export function drawLaadFront(art:SiteArt,face:Wall,top:number,f:NonNullable<ReturnType<typeof laadFrontage>>) {
  const [x,,z]=face.point(.5,0,.011);
  const p=f.paint,reach=f.reach,base=Math.min(art.floor(x,z)+.147,top-.293);
  if(top-base>.39)plasterMarks(art,face,base+.21,top,p);
  threshold(art,face,[.017,.983],reach,f.style);
  face.panel(.01,.99,base-.012,base+.259,'#5b5146','solid',.013);
  const spacing=p.bays.length;
  for(const [i,kind] of p.bays.entries()){
    const a=(i+.075)/spacing,b=(i+.925)/spacing,t=(a+b)/2;
    const span:Span=[a,b];
    face.ledge(a-.022/spacing,a+.013/spacing,base-.015,base+.251,.032,p.trim);
    face.ledge(b-.013/spacing,b+.022/spacing,base-.015,base+.251,.025,p.trim);
    if(kind==='roll')shutter(face,span,base,p,i+spacing);
    else{
      face.panel(a,b,base+.006,base+.220,'#473e36','solid',.019);
      face.panel(a+.035/spacing,b-.027/spacing,base+.044,base+.199,'#7f755f','solid',.022);
      face.panel(a+.047/spacing,b-.041/spacing,base+.069,base+.184,'#5a5146','solid',.026);
      const lit=kind==='serve'||kind==='bench'||i%2===0;
      if(lit){
        const margin=(b-a)*.16;
        face.panel(a+margin,b-margin,base+.078,base+.181,'#9a7858','lamp',.029);
        if(reach>.13)face.panel(a+margin*.8,b-margin*.8,base+.137,base+.147,'#c9a574','lamp',reach*.89);
      }
      const rackWidth=(b-a)/6;
      for(let row=0;row<2;row++){
        const y=base+.095+row*.049;
        face.panel(a+.028/spacing,b-.036/spacing,y-.006,y,'#a78161','solid',.032);
        for(let n=1;n<=5;n++){
          const u=a+n*rackWidth,c=kind==='serve'?p.trim:lacquer[(n+i*3+row*2)%lacquer.length];
          face.panel(u-rackWidth*.26,u+rackWidth*.22,y,y+.023+n%3*.003,c,'solid',.041);
        }
      }
      table(art,face,span,base,reach,p,kind,i);
      if(lit&&reach>.042){
        const [u,,v]=face.point(t,0,reach*.73);
        local(art,face,t,reach*.73,.018,.019,.022,base+.181,'#efc68d','lamp');
        art.glow(u,v,base+.194,kind==='serve'?1.48:1.12,kind==='serve'?2.9:2.15);
      }
      scene(art,face,span,base,reach,f.style,i);
    }
    const y=base+.252+(i%3)*.003;
    const shade=f.style==='bangles'&&i===2?{...p,canopy:'stripe',metal:'#9a5547',trim:'#d6bb8d'} as const:p;
    awning(art,face,span,y,reach*(1-(i%2)*.13),shade,i);
  }
  const h=top-base;
  if(p.fascia&&h>.302)sign(face,[.085,Math.min(.70,.20+p.fascia.length*.055)],base+.271,p,p.fascia);
  if(f.style==='bangles'||f.style==='workshop'||f.style==='tea')blade(art,face,.83,base+.272,reach,p);
  if(f.style==='workshop')workshopParasol(art,face,.36,base);
  if(h>.39){
    const upper=f.style==='bangles'||f.style==='tea'||f.style==='workshop';
    face.ledge(.025,.976,base+.321,base+.338,.026,p.trim);
    face.ledge(.017,.981,top-.041,top-.019,.033,p.trim);
    const count=upper?spacing+(f.style==='bangles'?1:0):2;
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,start=base+.354,windowHeight=Math.min(.377,top-start-.056);
      if(windowHeight<.054)continue;
      const windowWidth=Math.min(.235,face.length/count*.66);
      if(upper){
        face.ledge(t-.41/count,t-.35/count,start-.006,top-.034,.028,p.trim);
        face.ledge(t+.37/count,t+.42/count,start-.006,top-.034,.022,p.wall);
        doorOn(art,face,t,start,windowWidth,windowHeight,p.trim,
          f.style==='bangles'?'#60796d':'#716b5c',f.style==='tea'?'round':'pointed');
        face.panel(t-.009/count,t+.007/count,start+.019,start+windowHeight*.73,p.trim,'solid',.055);
      }else{
        face.ledge(t-.28/count,t+.28/count,start,start+.018,.042,p.trim);
        face.panel(t-.22/count,t+.22/count,start+.017,start+windowHeight,p.metal,'glass',.019);
      }
      face.panel((i+.10)/count,(i+.134)/count,top-.133,top-.054-.016*(i%2),'#9d927b','solid',.01);
    }
  }
}

export function drawLaadRoof(art:SiteArt,face:Wall,top:number,f:NonNullable<ReturnType<typeof laadFrontage>>) {
  if(f.roof==='parapet')return;
  const a=.24,b=f.roof==='sheet'?.78:.64;
  const back=-.46,front=-.13;
  if(f.roof==='sheet'){
    for(let i=0;i<12;i++){
      const u=a+(b-a)*i/12,v=a+(b-a)*(i+1)/12;
      patch(art,face,face.point(u,top+.103,back),face.point(u,top+.055,front),
        face.point(v,top+.055,front),face.point(v,top+.103,back),i%3===0?'#ada08a':'#8e8d81');
    }
    art.beam(face.point(a,top+.057,front),face.point(b,top+.057,front),.018,'#6c6b5c');
    for(const t of [a+.028,b-.023])for(const [depth,height] of [[front,.057],[back,.103]]){
      art.beam(face.point(t,top-.005,depth),face.point(t,top+height,depth),.021,'#746d5b');
    }
    return;
  }
  local(art,face,.49,-.344,Math.min(.30,(b-a)*face.length),.208,.175,top+.007,f.paint.trim);
  local(art,face,.49,-.344,Math.min(.328,(b-a)*face.length),.229,.021,top+.182,f.paint.roof);
  face.panel(.12,.86,top+.017,top+.062,f.paint.wall,'solid',-.037);
  for(const t of [.13,.52,.84])local(art,face,t,-.031,.031,.029,.072,top+.004,f.paint.trim);
  const [x,,z]=face.point(.73,top,-.32);
  art.cylinder(x,z,.064,.078,top+.007,'#59625e',8,.060);
  art.cylinder(x,z,.060,.018,top+.084,'#858273',8,.047);
  if(f.style==='bangles'){
    for(const t of [.18,.81]){
      const [u,,v]=face.point(t,0,-.075);
      art.cylinder(u,v,.008,.185,top,'#69665a',6,.006);
    }
    const sag=face.point(.49,top+.138,-.075);
    art.beam(face.point(.18,top+.17,-.075),sag,.007,'#656258');
    art.beam(sag,face.point(.81,top+.17,-.075),.007,'#656258');
  }
}

export function frontageFace(faces:Wall[],frontage:Frontage,dx:number,dz:number) {
  return faces[frontage.edge]??edgeFacing(faces,dx,dz);
}
