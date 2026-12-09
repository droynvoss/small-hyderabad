import { buildFrontage } from './landmark-boundaries';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { exterior, frame, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import survey from './financial-district-landmark-survey.json';
import type { NanakramgudaSurroundsKey } from './nanakramguda-surrounds-places';

type Plot = { envelope:Ring; parts:Ring[]; boundaries:Ring[]; approach:Ring; service?:Ring };
type Key = keyof typeof survey;
type Point = Ring[number];

const plans=survey as unknown as Record<Key,Plot>;
const cream='#c8b797',edgeStone='#e0cfaa';
const officeFence={masonry:'#5f6560',cap:'#8a9389',iron:'#454f4b',base:.14,rail:.125,pitch:1.20};
const stoneFence={masonry:'#907c61',cap:'#b29d79',iron:'#595749',base:.24,rail:0,pitch:1.06};

function at(face:Wall,t:number,offset=0):Point {
  const [x,,z]=face.point(t,0,offset);
  return [x,z];
}

function level(art:SiteArt,ring:Ring) {
  const edge=exterior(ring);
  const heights=[];
  for(let i=0;i<edge.length;i++){
    const [x,z]=edge[i],[u,v]=edge[(i+1)%edge.length];
    const segments=Math.ceil(Math.hypot(u-x,v-z)/.28);
    for(let j=0;j<segments;j++)
      heights.push(art.floor(x+(u-x)*j/segments,z+(v-z)*j/segments));
  }
  return {top:Math.max(...heights)+.026,base:Math.min(...heights)-.38};
}

function shell(art:SiteArt,ring:Ring,height:number,cladding:string,roof:string) {
  const ground=level(art,ring);
  art.prism(ring,ground.base,ground.top-ground.base,'#8c8474',cladding);
  art.prism(ring,ground.top,height,cladding,roof,[],'architectural');
  return ground.top;
}

function label(face:Wall,caption:string,t:number,y:number,color:string,cell:number,depth=.035,lit=true) {
  word(face,caption,t,y,Math.min(cell,face.length*.72/(caption.length*4)),color,false,depth,lit?'lamp':'solid');
}

function drive(art:SiteArt,road:Ring,width:number,color='#92948c') {
  art.path(road,width+.078,.028,'#b3ad9f');
  art.path(road,width,.043,color);
}

function apron(art:SiteArt,face:Wall,t:number,y:number,reach:number,width:number) {
  const half=Math.min(.34,width/face.length/2);
  const h=art.floor(...at(face,t,reach))+.04;
  const count=Math.max(2,Math.ceil((y-h)/.044));
  for(let i=0;i<count;i++){
    const lift=Math.max(.018,y-h),top=h+lift*(i+1)/count;
    face.ledge(t-half,t+half,top-.056,top,reach-(reach-.065)*i/count,i%2?'#a49b87':'#bbb09a');
  }
}

function glassEntry(art:SiteArt,face:Wall,t:number,y:number,w:number,reach:number,header:string) {
  const half=w/face.length/2;
  const a=t-half,b=t+half;
  face.ledge(a-.02,b+.02,y+.07,y+.52,.034,'#4d5654');
  face.panel(a,b,y+.091,y+.452,'#526e71','glass',.041);
  for(let i=1;i<8;i++){
    const u=a+(b-a)*i/8;
    face.ledge(u-.002,u+.002,y+.09,y+.45,.054,'#9caba0');
  }
  face.ledge(a-.04,b+.04,y+.47,y+.55,reach,header);
  for(const u of [a,b]){
    const [x,z]=at(face,u,reach-.045);
    const ground=art.floor(x,z);
    art.cylinder(x,z,.041,Math.max(.13,y+.49-ground),ground,'#797e76',8);
    art.lamp(x,z,y+.455);
  }
}

function roofGrid(art:SiteArt,ring:Ring,top:number) {
  const f=frame(ring);
  for(const u of [-1.5,0,1.5])equipment(art,f,u,1.13,.58,.42,top,.16);
  for(let a=0;a<5;a++)for(let b=0;b<3;b++){
    const [x,z]=f.at((a-2)*.47,-1.06+b*.42);
    art.box(x,z,.43,.37,.034,top+.085,'#506571',f.angle,'metal');
    art.box(x,z,.38,.018,.008,top+.118,'#839495',f.angle);
  }
}

function offices(face:Wall,from:number,to:number,floors:number,bays:number,seed:number) {
  const pitch=(to-from)/floors;
  const tones=['#608895','#638b97','#6d929d','#547989'];
  for(let floor=0;floor<floors;floor++){
    const y=from+floor*pitch;
    for(let bay=0;bay<bays;bay++){
      const a=(bay+.08)/bays,b=(bay+.92)/bays;
      const light=(bay*17+floor*13+seed*19)%31;
      face.panel(a,b,y+.035,y+pitch-.027,tones[(Math.floor(floor/2)+Math.floor(bay/3)+seed)%tones.length],'glass',.026);
      if(light<5||light>24&&floor>floors*.62)face.panel(a+.008/bays,b-.008/bays,y+.055,y+pitch-.048,
        light%3?'#d2bb8a':'#b5c6bc','window-light',.031);
    }
    face.panel(.009,.991,y,y+.023,'#496071','solid',.031);
  }
}

function* oneWest(art:SiteArt) {
  const p=plans.adp;
  const [outline]=p.parts;
  const height=10.15,y=shell(art,outline,height,'#496b7c','#a4a8a0');
  const faces=walls(art,outline),front=edgeFacing(faces,-1,.12),south=edgeFacing(faces,0,1);
  for(const [i,face] of faces.entries()){
    const bays=Math.max(6,Math.round(face.length/.39));
    offices(face,y+1.98,y+height-.20,20,bays,i);
    face.ledge(.009,.991,y+.105,y+.45,.054,'#4a5252');
    face.ledge(.005,.995,y+1.87,y+1.96,.061,'#7b837e');
    face.ledge(.012,.988,y+5.40,y+5.57,.076,'#374e59');
    face.ledge(.006,.994,y+height-.19,y+height-.075,.059,'#7f958f');
    for(let j=0;j<bays;j++){
      const a=(j+.19)/bays,b=(j+.70)/bays;
      face.panel(j/bays,(j+1)/bays,y+.52,y+1.86,j%3?'#526e7a':'#63818a','glass',.027);
      if(face===front||face===south)face.ledge(a,b,y+.57,y+1.83,.046,j%3?'#b5a685':'#d1bd94');
    }
    if(i%2===0){
      face.ledge(.70,.74,y+2.02,y+5.42,.073,'#344a55');
      face.ledge(.744,.751,y+2.03,y+5.43,.084,'#92a09a');
    }
    yield;
  }
  label(front,'ADP',.77,y+height-.48,'#e6644c',.078,.061);
  label(south,'ADP',.80,y+height-.49,'#e6644c',.068,.059);
  label(front,'ONE WEST',.47,y+.82,'#e3d5ae',.037,.106);
  glassEntry(art,front,.52,y,1.61,.43,'#656c65');
  art.grade(p.envelope,.015,'#a4a59b');
  drive(art,p.approach,.53);
  roofEdge(art,outline,y+height+.055,'#919d97',.087);
  roofGrid(art,outline,y+height);
  for(const [x,z] of [[-1178.08,-116.46],[-1178.32,-115.30],[-1178.49,-114.51],
    [-1178.67,-113.56],[-1179.01,-112.55],[-1179.02,-111.32],[-1177.04,-110.22],[-1176.17,-110.02],[-1175.21,-109.83]]){
    art.tree(x,z,.62,'#596f50');
  }
  poleLight(art,-1178.71,-116.49,.62);
  yield* buildFrontage(art,p.boundaries,officeFence);
}

function diagrid(art:SiteArt,face:Wall,bottom:number,top:number) {
  const step=.98/Math.max(4,Math.round(face.length/.98));
  const height=top-bottom;
  for(const dir of [-1,1]){
    for(let u=-height/face.length;u<1+height/face.length;u+=step){
      const v=u+dir*height/face.length;
      const span=v-u;
      const atLeft=(.008-u)/span,atRight=(.992-u)/span;
      const low=Math.max(0,Math.min(atLeft,atRight)),high=Math.min(1,Math.max(atLeft,atRight));
      if(high<=low)continue;
      const a=face.point(u+low*span,bottom+low*height,.072);
      const b=face.point(u+high*span,bottom+high*height,.072);
      art.beam(a,b,.060,'#354e52',.035);
      art.beam(face.point(u+low*span,bottom+low*height,.089),face.point(u+high*span,bottom+high*height,.089),.016,'#718582');
    }
  }
}

function* apollo(art:SiteArt) {
  const p=plans.apollo;
  const [outline]=p.parts,height=5.35,y=shell(art,outline,height,'#536f70','#b6af9d');
  const faces=walls(art,outline),front=edgeFacing(faces,1,.07),west=edgeFacing(faces,-1,-.04);
  for(const [i,face] of faces.entries()){
    const bays=Math.max(8,Math.round(face.length/.33));
    for(let row=0;row<11;row++){
      const low=y+.48+row*.419;
      for(let j=0;j<bays;j++){
        const a=(j+.032)/bays,b=(j+.966)/bays,color=['#76a6a4','#83aeac','#679996','#72a19f'][(i*2+j+2*row)%4];
        face.panel(a,b,low,low+.402,color,'glass',.035);
        if((row*5+j*7+i*2)%19<4)face.panel(a+.028/bays,b-.028/bays,low+.027,low+.365,'#e4c99c','window-light',.043);
      }
    }
    diagrid(art,face,y+.52,y+5.12);
    face.ledge(.014,.988,y+5.14,y+5.22,.087,'#758d86');
    face.panel(.013,.987,y+.078,y+.49,'#536c6c','glass',.043);
    yield;
  }
  art.grade(p.envelope,.014,'#9b9e91');
  drive(art,p.approach,.67);
  drive(art,p.service!,.55,'#999991');
  glassEntry(art,front,.62,y,1.18,.30,'#748e8f');
  glassEntry(art,west,.45,y,1.26,.45,'#677c7e');
  front.ledge(.26,.72,y+height-.09,y+height+.24,.089,'#eee5d2');
  label(front,'APOLLO HOSPITALS',.485,y+height+.085,'#4a8189',.040,.095,false);
  label(west,'APOLLO HOSPITALS',.45,y+.594,'#e1e5cb',.032,.071);
  const f=frame(outline);
  equipment(art,f,1.51,.89,.69,.61,y+height,.25);
  equipment(art,f,-1.70,1.38,.96,.52,y+height,.28);
  art.box(...f.at(-.88,-1.40),1.55,.49,.18,y+height,'#8b9891',f.angle);
  for(const [x,z] of [[-1176.33,-133.26],[-1175.80,-132.34],[-1176.15,-128.66],[-1174.89,-127.63],
    [-1173.82,-126.91],[-1167.97,-125.96],[-1166.07,-132.68]]){
    poleLight(art,x,z,.58);
  }
  yield* buildFrontage(art,p.boundaries,{...officeFence,masonry:'#7c8177',rail:.065});
}

function archContour(face:Wall,t:number,y:number,width:number,height:number,offset:number) {
  const half=width/face.length/2,shoulder=y+height*.53;
  const roof:Point3[]=Array.from({length:13},(_,i)=>{
    const a=i/12*Math.PI;
    return face.point(t+half*Math.cos(a),shoulder+height*.47*Math.sin(a),offset);
  });
  return [face.point(t+half,y,offset),...roof,face.point(t-half,y,offset)];
}

function archBand(art:SiteArt,face:Wall,t:number,y:number,width:number,height:number,depth:number,color:string,inner:number) {
  const a=archContour(face,t,y,width,height,depth);
  const b=archContour(face,t,y,width*inner,height*inner,depth-.028);
  for(let i=1;i<a.length;i++)art.surface([a[i-1],a[i],b[i],b[i-1]],color);
}

function archGlazing(art:SiteArt,face:Wall,t:number,y:number,w:number,h:number,color:string,depth=.039) {
  const [x,z]=at(face,t,depth),angle=Math.atan2(face.nx,face.nz);
  art.arch(x,z,y,w,h,angle,color,false,'glass');
  const [a,b]=at(face,t,depth+.003);
  art.arch(a,b,y+.023,w*.78,h*.84,angle,'#dfbd83',false,'window-light');
  face.panel(t-.003,t+.003,y+.02,y+h*.90,'#625945','solid',depth+.009);
}

function dome(art:SiteArt,x:number,z:number,y:number,r:number,h:number,style:'brass'|'court') {
  const n=24,levels=8;
  const point=(a:number,v:number):Point3=>[x+Math.cos(a)*r*Math.cos(v),y+h*Math.sin(v),z+Math.sin(a)*r*Math.cos(v)];
  for(let i=0;i<n;i++){
    const a=i/ n*Math.PI*2,b=(i+1)/n*Math.PI*2;
    for(let j=0;j<levels;j++){
      const low=j/levels*Math.PI/2,high=(j+1)/levels*Math.PI/2;
      const p=point(a,low),q=point(a,high);
      art.beam(p,q,style==='brass'?.021:.027,style==='brass'?'#82704b':'#555c59');
      if(j%2===0)art.beam(p,point(b,low),.014,style==='brass'?'#94805c':'#6d7469');
      if(style==='brass'){
        art.surface([p,point(b,low),point(b,high),q],i%3===0?'#ae9560':'#968354','metal');
        if(j<5&&i%2===0)art.surface([point(a+.009,low+.007),point(a+.022,low+.007),
          point(a+.022,high-.007),point(a+.009,high-.007)],'#cda963','lamp');
      }else{
        const tint=['#a1c2c8','#aac9cc','#b4cbd0'][(i+j)%3];
        art.surface([p,q,point(b,high),point(b,low)],tint,'roof-glazing');
      }
    }
  }
  art.cylinder(x,z,.093,.046,y+h,'#827459',10,.061);
}

function* asembli(art:SiteArt) {
  const p=plans.asembli;
  const [outline]=p.parts,y=shell(art,outline,.89,cream,'#a89f82');
  const f=frame(outline),faces=walls(art,outline),front=edgeFacing(faces,1,0),top=y+.89;
  const entry=.40;
  for(const face of faces){
    const bays=Math.max(4,Math.round(face.length/.59));
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays;
      if(face===front&&Math.abs(t-entry)<.18)continue;
      archBand(art,face,t,y+.20,.48,.57,.036,'#b6a480',.81);
      archGlazing(art,face,t,y+.222,.235,.455,'#586861',.047);
      if(i%2===0){
        const [x,z]=at(face,t,.105);
        art.uplight(x,z,1.85,2.9);
      }
    }
    face.ledge(.008,.992,y+.08,y+.233,.047,'#80715a');
    face.ledge(.008,.992,y+.785,y+.839,.051,edgeStone);
    face.panel(.01,.99,y+.832,y+.851,'#f0cb8c','lamp',.067);
    yield;
  }
  front.ledge(entry-.153,entry+.153,y+.068,y+1.062,.225,cream);
  for(let i=0;i<5;i++)archBand(art,front,entry,y+.11,1.30-i*.134,.824-i*.078,.42-i*.036,
    i%2?'#bbaa85':'#d3c09a',.90);
  archGlazing(art,front,entry,y+.112,.64,.49,'#4f4a3e',.257);
  const [x,z]=at(front,entry,.289),angle=Math.atan2(front.nx,front.nz);
  for(let j=0;j<5;j++)art.cylinder(x,z,.10-j*.014,.026,y+.535-j*.037,'#d6ba79',9,.095-j*.014,'lamp');
  art.arch(x,z,y+.92,.17,.12,angle,'#7f7459',false);
  apron(art,front,entry,y+.112,.61,1.54);
  art.grade(p.envelope,.014,'#a6a496');
  drive(art,p.approach,.43,'#aaa28f');
  roofEdge(art,outline,top+.048,'#685e48',.059);
  const [dx,dz]=f.at(.22,-.14);
  art.cylinder(dx,dz,1.35,.065,top,'#786b4b',32);
  dome(art,dx,dz,top+.067,1.31,.596,'brass');
  for(const sign of [edgeFacing(faces,0,1),front]){
    const [u,v]=at(sign,.72,-.37);
    art.box(u,v,.73,.36,.24,top,'#b8a477',Math.atan2(sign.nx,sign.nz));
    label(sign,'ASEMBLI',.72,top+.104,'#edcc91',.033,-.184);
  }
  const [sx,sz]=at(front,entry-.28,.51);
  art.box(sx,sz,.50,.18,.34,art.floor(sx,sz),'#5f6b5f',angle);
  yield* buildFrontage(art,p.boundaries,stoneFence);
}

function crenellations(face:Wall,y:number) {
  const n=Math.max(3,Math.round(face.length/.27));
  face.ledge(.005,.995,y-.074,y,.075,edgeStone);
  for(let i=0;i<n;i++)face.ledge((i+.19)/n,(i+.71)/n,y-.013,y+.113,.093,cream);
}

function stoneCourses(face:Wall,y:number,rows:number) {
  const bays=Math.ceil(face.length/.31);
  for(let row=0;row<rows;row++){
    for(let i=0;i<bays;i++){
      const a=(i+.04+(row%2)*.16)/bays,b=Math.min(.995,(i+.97+(row%2)*.16)/bays);
      const colors=['#9e8e78','#ad9b80','#a9977e','#a28f77','#b09d82'];
      face.panel(a,b,y+row*.117,y+row*.117+.111,colors[(row*3+i*7)%colors.length],'solid',.016);
    }
  }
}

function* babylon(art:SiteArt) {
  const p=plans.babylon;
  const [gate,lounge]=p.parts;
  const y=shell(art,gate,1.27,'#aa9677','#937f65');
  const upper=shell(art,lounge,.92,'#a99274','#978870');
  const faces=walls(art,gate),front=edgeFacing(faces,0,-1);
  art.grade(p.envelope,.013,'#a59a86');
  drive(art,p.approach,.56,'#a09a88');
  for(const face of faces){
    crenellations(face,y+1.27);
    stoneCourses(face,y+.031,10);
    if(face!==front)for(const lift of [.34,.66,.94])face.ledge(.01,.99,y+lift,y+lift+.028,.037,'#c3ae8e');
  }
  for(const face of walls(art,lounge)){
    crenellations(face,upper+.92);
    stoneCourses(face,upper+.032,7);
  }
  for(let i=0;i<6;i++){
    const t=(i+.5)/6;
    const [x,z]=at(front,(i+.059)/6,.30),base=art.floor(x,z)+.034;
    art.cylinder(x,z,.035,y+.98-base,base,'#bea98a',8,.031);
    art.cylinder(x,z,.062,.061,base,edgeStone,8);
    art.cylinder(x,z,.056,.049,y+.94,'#d5bb91',8);
    archBand(art,front,t,y+.629,.274,.470,.303,edgeStone,.81);
    const [u,v]=at(front,t,.21);
    art.lamp(u,v,y+.993);
    if(i!==2&&i!==3)archGlazing(art,front,t,y+.065,.18,.445,'#665a48',.051);
  }
  front.ledge(.011,.989,y+1.08,y+1.23,.34,'#b8a083');
  label(front,'BABYLON',.68,y+1.165,'#f1d7a8',.038,.36);
  apron(art,front,.50,y+.071,.47,.58);
  yield;

  const cx=-1228.72,cz=-192.31,r=1.63;
  const ring=oval(cx,cz,r,r,36),court=oval(cx,cz,r*.69,r*.69,36);
  const terrace=level(art,ring);
  const low=terrace.top-.08;
  art.prism(ring,terrace.base,low-terrace.base,'#8c7a63','#aaa08a');
  art.prism(ring,low,.43,'#a08b6d','#a29076',[court]);
  art.prism(ring,low+.72,.17,'#b09a7d','#a18c70',[court]);
  art.path([[-1226.57,-193.31],[-1226.91,-193.18],[-1227.37,-192.97]],.33,.047,'#b6aa91');
  const water=oval(cx+.16,cz+.06,.82,.69,24,.33);
  art.prism(water,low-.009,.028,'#625747','#457179',[],'glass');
  for(let i=0;i<15;i++){
    const a=i/15*Math.PI*2,x=cx+Math.cos(a)*1.25,z=cz+Math.sin(a)*1.25;
    art.cylinder(x,z,.043,.82,low,'#b9a588',8,.031);
    if(i%2===0)art.lamp(x,z,low+.66);
    const [bx,bz]=water[Math.floor(i*water.length/15)];
    art.rock(bx,bz,.083+(i%4)*.024,.068+(i%3)*.014,low+.026,'#a19278',i);
    for(let strand=0;strand<3;strand++){
      const t=a+(strand-1)*.042,u=cx+Math.cos(t)*1.11,v=cz+Math.sin(t)*1.11;
      art.beam([u,low+.858,v],[u+.017,low+.49+.04*((i+strand)%5),v-.022],.013,
        strand%2?'#788152':'#64764a');
    }
  }
  const fountainX=cx-.14,fountainZ=cz+.09;
  art.cylinder(fountainX,fountainZ,.29,.116,low+.018,'#b7a080',14);
  art.profile(fountainX,fountainZ,low+.123,[[.094,0],[.035,.09],[.048,.136],[.152,.164],[.158,.195],[0,.204]],edgeStone,14);
  dome(art,cx,cz,low+.91,r*.94,.61,'court');
  for(const [x,z] of [[-1229.83,-193.33],[-1229.12,-191.08],[-1227.38,-191.25],[-1226.87,-194.80]]){
    art.tree(x,z,.54,'#63794b',true);
    art.uplight(x-.12,z,1.8,2.3);
  }
  yield* buildFrontage(art,p.boundaries,{...stoneFence,base:.27});
}

type FinancialDistrictKey=Extract<NanakramgudaSurroundsKey,`nanakramguda:${Key}`>;
export const financialDistrictLandmarkBuilders:Record<FinancialDistrictKey,(art:SiteArt)=>Generator<void>>={
  'nanakramguda:adp':oneWest,
  'nanakramguda:apollo':apollo,
  'nanakramguda:asembli':asembli,
  'nanakramguda:babylon':babylon,
};
