import { edgeFacing, facadeMark, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { exterior, frame, middle, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { GudimalkapurKey } from './gudimalkapur-places';
import { classicHall, crownCorner, crownEastHall, crownNorthHall, nilouferHall, palaceHall } from './gudimalkapur-hall-layout';

const limestone='#d5c7ab';
const trim='#eee2c9';
const stone='#ab9d86';
const grass='#647b49';
const paving='#a5a092';
const greyRoof='#aaa99b';
const frontage={masonry:'#b7a98c',cap:'#d1c3a6',iron:'#646355',base:.18,rail:.065,pitch:1.42};

function slab(art:SiteArt,ring:Ring,height:number,wall:string,roof:string,outline=true,threshold?:number) {
  const edge=exterior(ring);
  const heights=[art.floor(...middle(edge))];
  for(let i=0;i<edge.length;i++){
    const [ax,az]=edge[i],[bx,bz]=edge[(i+1)%edge.length];
    const steps=Math.ceil(Math.hypot(bx-ax,bz-az)/.25);
    for(let step=0;step<steps;step++){
      const t=step/steps;
      heights.push(art.floor(ax+(bx-ax)*t,az+(bz-az)*t));
    }
  }
  const crest=Math.max(...heights);
  const y=threshold??crest+.035,foundation=Math.min(y,...heights)-.39;
  const top=Math.max(y+height,crest+.25);
  art.prism(ring,foundation,y-foundation,'#928a78',stone);
  art.prism(ring,y,top-y,wall,roof,[], 'architectural');
  if(outline)roofEdge(art,ring,top+.012,wall,.047);
  return {y,top,faces:walls(art,ring)};
}

function approachSteps(art:SiteArt,face:Wall,t:number,width:number,threshold:number,depth=.38) {
  const [x,,z]=face.point(t,0,depth);
  const ground=art.floor(x,z)+.024;
  const rise=threshold-ground;
  if(rise<=.018)return;
  const count=Math.max(2,Math.ceil(rise/.031));
  const half=Math.min(.42,width/face.length/2);
  for(let i=0;i<count;i++){
    const low=ground+rise*i/count-.023,top=ground+rise*(i+1)/count;
    const run=depth-(depth-.09)*i/count;
    face.ledge(t-half,t+half,low,top,run,i%2?'#aba597':'#c3bbaa');
  }
}

function title(face:Wall,name:string,t:number,y:number,cell:number,color:string,depth=.04,lit=true) {
  word(face,name,t,y,Math.min(cell,face.length*.78/(4*name.length)),color,false,depth,lit?'lamp':'solid');
}

function lowerDoor(face:Wall,start:number,end:number,y:number,top:number,dark='#464f50') {
  face.ledge(start-.019,end+.019,y,top+.033,.027,trim);
  face.panel(start,end,y+.018,top,dark,'glass',.036);
  face.panel((start+end)/2-.006,(start+end)/2+.006,y+.013,top+.008,'#6a6759','solid',.039);
}

function court(art:SiteArt,ground:Ring,greens:Ring[],paths:Ring[],color=paving) {
  art.grade(ground,.016,color);
  for(const lawn of greens)art.grade(lawn,.026,grass);
  for(const path of paths)art.path(path,.36,.035,'#c3bbab');
}

function parking(art:SiteArt,from:Ring[number],to:Ring[number],count:number,occupied:number[]) {
  const angle=-Math.atan2(to[1]-from[1],to[0]-from[0]);
  const length=Math.hypot(to[0]-from[0],to[1]-from[1]);
  const pitch=length/count;
  for(let i=0;i<count;i++){
    const f=(i+.5)/count;
    const x=from[0]+(to[0]-from[0])*f,z=from[1]+(to[1]-from[1])*f;
    const y=art.floor(x,z)+.023;
    art.box(x+Math.cos(angle)*pitch*.48,z-Math.sin(angle)*pitch*.48,.013,.43,.012,y,'#d8cca7',angle);
    if(!occupied.includes(i))continue;
    const color=['#e7e3d5','#69777b','#aaa6a0'][i%3];
    art.box(x,z,.17,.40,.075,y+.025,color,angle);
    art.box(x,z,.145,.235,.049,y+.1,'#526166',angle,'glass');
    art.box(x,z,.134,.126,.014,y+.149,color,angle);
  }
}

function* niloufer(art:SiteArt) {
  const ring=nilouferHall;
  const {y,top,faces}=slab(art,ring,.81,'#aba18e','#b3aea1',false);
  const front=edgeFacing(faces,-.80,.34);
  const side=edgeFacing(faces,-.92,-.30);
  roofEdge(art,ring,top+.027,'#514441',.085);
  for(const face of new Set([front,side])){
    face.ledge(.025,.975,y+.49,y+.62,.075,'#a7865c');
    face.ledge(.00,1,y+.60,y+.685,.121,'#483d37');
    face.panel(.055,.95,y+.16,y+.49,'#53696a','glass',.034);
    face.panel(.08,.93,y+.175,y+.267,'#dcb78b','window-light',.038);
    for(let i=0;i<=10;i++){
      const t=.059+i*.089;
      face.ledge(t-.003,t+.003,y+.17,y+.492,.046,'#534c40');
      if(i%3===1)face.ledge(t-.022,t+.022,y+.135,y+.50,.095,'#b8a180');
    }
    for(let i=0;i<6;i++){
      const [x,,z]=face.point(.12+.152*i,0,.079);
      art.lamp(x,z,y+.49);
    }
  }
  lowerDoor(front,.31,.66,y+.051,y+.455,'#343e3e');
  front.ledge(.27,.70,y+.493,y+.715,.126,'#423931');
  facadeMark(front,'CAFE NILOUFER',.485,y+.602,front.length*.415,.204,.135,'#ffbd42');
  approachSteps(art,front,.485,front.length*.31,y+.055,.26);
  const forecourt:Ring=[[-371.79,190.57],[-371.39,190.64],[-371.4,193.37],
    [-370.36,194.87],[-368.74,196.22],[-369.07,196.61],[-370.82,195.42],[-371.89,193.58]];
  art.grade(forecourt,.022,'#989890');
  for(let i=0;i<7;i++) {
    const t=.16+i*.11;
    const [x,,z]=front.point(t,0,.151);
    art.box(x,z,.105,.16,.050,art.floor(x,z),'#656951');
    art.rock(x,z,.057,.076,art.floor(x,z)+.042,'#748450',i);
  }
  for(let row=0;row<3;row++)for(let column=0;column<12;column++){
    const [x,,z]=front.point(.34+(column+.5)*.026,0,.20+row*.066);
    art.box(x,z,.058,.058,.004,art.floor(x,z)+.027,(row+column)%2?'#bab7ab':'#706f67');
  }
  parking(art,[-371.85,191.10],[-371.85,192.84],6,[1,3,4]);
  for (const [x,z] of [[-372.01,190.74],[-372.01,193.57],[-370.64,195.88]])poleLight(art,x,z,.58);
  yield;
}

function crownRoof(art:SiteArt,ring:Ring,h:number,heading:Ring[number],partOfHillside=false) {
  const roof='#ab7d66';
  const front=edgeFacing(walls(art,ring),...heading);
  const [x,,z]=front.point(.5,0,.22);
  // The courtyard entry is at the lower terrace. The rear wall is built into
  // the slope and its upper roof clears the lane above the venue.
  const threshold=partOfHillside?art.floor(x,z)+.058:undefined;
  const {y,top}=slab(art,ring,h,limestone,roof,true,threshold);
  if(ring.length===4){
    const [a,b,c,d]=ring;
    const lift=(p:Ring[number],height=top+.009):Point3=>[p[0],height,p[1]];
    const peak=(u:Ring[number],v:Ring[number]):Point3=>[(u[0]+v[0])/2,top+.116,(u[1]+v[1])/2];
    const left=peak(a,d),right=peak(b,c);
    art.surface([lift(a),lift(b),right,left],'#b48971','architectural');
    art.surface([left,right,lift(c),lift(d)],'#a77b65','architectural');
    art.surface([lift(a),left,lift(d)],'#b48971');
    art.surface([lift(b),lift(c),right],'#a77b65');
    art.beam(left,right,.024,'#b98e76');
  }
  front.ledge(.02,.98,top-.105,top-.025,.072,'#ab7961');
  const count=Math.max(4,Math.ceil(front.length/.64));
  for(let i=0;i<count;i++){
    const a=(i+.20)/count,b=(i+.80)/count;
    lowerDoor(front,a,b,y+.06,top-.145,'#586264');
    if(i%3===0)front.panel(a+.025/count,b-.025/count,y+.08,y+.26,'#e1b57b','window-light',.039);
  }
  return {y,top,front};
}

function twinGate(art:SiteArt) {
  const a:Ring[number]=[-366.37,199.93],b:Ring[number]=[-364.29,201.74];
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),heading=-Math.atan2(dz,dx);
  const nx=-dz/length,nz=dx/length;
  const ring:Ring=[a,b,[b[0]-nx*.18,b[1]-nz*.18],[a[0]-nx*.18,a[1]-nz*.18]];
  const face=edgeFacing(walls(art,ring),nx,nz);
  const y=Math.max(art.floor(...a),art.floor(...b));
  for(const t of [.013,.49,.987]){
    const x=a[0]+dx*t-nx*.08,z=a[1]+dz*t-nz*.08,base=art.floor(x,z)-.025;
    art.box(x,z,.16,.21,y+.47-base,base,limestone,heading);
    for(const h of [base+.035,y+.417,y+.459])art.box(x,z,.218,.251,.038,h,trim,heading);
    for(const u of [-.052,.052])
      art.box(x+u*Math.cos(heading),z-u*Math.sin(heading),.018,.225,.332,y+.075,trim,heading);
  }
  face.ledge(.006,.994,y+.445,y+.576,.068,limestone);
  face.ledge(0,1,y+.569,y+.605,.098,trim);
  for(const [t,label] of [[.25,'KINGS CROWN'],[.75,'KINGS CLASSIC']] as const){
    face.panel(t-.22,t+.22,y+.454,y+.558,'#e9dcc2','solid',.071);
    title(face,label,t,y+.512,.022,'#92534b',.074,false);
    const [x,,z]=face.point(t,y+.598,.074);
    art.arch(x,z,y+.60,.74,.151,heading,trim,false);
    art.arch(x+nx*.006,z+nz*.006,y+.606,.52,.083,heading,stone,false);
    art.lamp(x,z,y+.45);
  }
  for(let i=0;i<24;i++){
    const [x,,z]=face.point((i+.5)/24,y+.556,.101);
    art.box(x,z,.045,.038,.035,y+.556,trim,heading);
  }
}

function* crown(art:SiteArt) {
  const main=crownRoof(art,crownNorthHall,.78,[.08,1],true);
  crownRoof(art,crownCorner,.79,[1,.5],true);
  const wing=crownRoof(art,crownEastHall,.77,[-1,-.49],true);
  arcade(art,main.front,main.y+.058,11,.52,'round');
  arcade(art,wing.front,wing.y+.059,6,.51,'round');
  for(const t of [.045,.935]){
    const [x,,z]=main.front.point(t,0,-.21);
    art.box(x,z,.57,.56,.29,main.top-.12,limestone);
    art.box(x,z,.63,.62,.072,main.top+.17,trim);
    pillaredPorch(art,main.front,t,main.y+.06,.53,.34,.59);
  }
  railing(art,main.front,.025,.975,main.top+.025,.145,.19);
  title(wing.front,'KINGS CROWN',.48,wing.top-.063,.019,'#98775e',.26,false);
  approachSteps(art,main.front,.49,1.08,main.y+.062);
  approachSteps(art,wing.front,.56,.87,wing.y+.061);
  court(art,[[-368.2,190.67],[-362.28,191.16],[-364.72,194.16],[-362.83,195.52],
    [-366.20,200.10],[-368.55,197.70],[-369.71,195.69]],
  [[[-367.94,190.83],[-364.51,191.07],[-364.69,193.67],[-365.44,194.34],[-367.08,193.11]]],
  [[[-366.00,199.99],[-364.48,197.90],[-363.10,195.48],[-364.51,194.16]],
   [[-364.51,194.16],[-365.46,194.51],[-367.20,193.31],[-367.89,191.05],[-366.01,190.99]]]);
  for(const [x,z] of [[-367.54,191.10],[-365.21,191.33],[-363.32,194.74],[-368.74,196.71]])poleLight(art,x,z,.64);
  for(const [x,z] of [[-368.13,191.38],[-367.68,192.13],[-366.99,192.85],[-366.77,193.26],[-365.63,194.12]])
    art.tree(x,z,.52,'#6c8252',true);
  yield* buildFrontage(art,[[[-367.40,198.93],[-368.15,198.13],[-370.14,196.38]],
    [[-371.58,190.31],[-371.32,187.67],[-368.18,187.93]]],frontage);
  twinGate(art);
}

function* classic(art:SiteArt) {
  const {top,front}=crownRoof(art,classicHall,.81,[-.72,.80]);
  for(const t of [.07,.50,.93]){
    front.ledge(t-.052,t+.052,top-.80,top+.142,.17,'#bca084');
    front.ledge(t-.063,t+.063,top+.126,top+.184,.197,trim);
    front.panel(t-.059,t+.059,top+.126,top+.146,'#ecc595','lamp',.201);
    for(const side of [-1,1])front.ledge(t+side*.039-.004,t+side*.039+.004,top-.66,top+.115,.18,'#d4bb9d');
  }
  for(const t of [.25,.75]){
    const [x,,z]=front.point(t,0,.13);
    const angle=Math.atan2(front.nx,front.nz);
    const paint=(move:number,y:number,width:number,height:number,color:string,finish:'solid'|'lamp'|'glass'='solid')=>
      art.arch(x+front.nx*move,z+front.nz*move,y,width,height,angle,color,true,finish);
    front.ledge(t-.092,t+.092,top-.78,top+.095,.15,'#b39b88');
    front.ledge(t-.098,t+.098,top+.086,top+.132,.19,trim);
    paint(.034,top-.78,.81,.84,trim);
    paint(.037,top-.76,.723,.765,'#eed2a2','lamp');
    paint(.041,top-.747,.665,.71,'#4e5552','glass');
    front.panel(t-.014,t+.014,top-.74,top-.21,'#766756','solid',.176);
    approachSteps(art,front,t,.92,top-.75,.48);
  }
  front.panel(.027,.97,top-.057,top-.042,'#f0ca95','lamp',.087);
  title(front,'KINGS CLASSIC',.5,top-.09,.016,'#cbbca0',.174,false);
  const q=frame(classicHall);
  for(let k=0;k<5;k++){
    const [x,z]=q.at((k-2)*.62,-.63);
    art.box(x,z,.13,1.40,.048,top+.063,'#b4886e',q.angle);
  }
  court(art,[[-362.37,195.47],[-357.56,199.61],[-361.64,204.14],[-366.35,199.92]],
  [[[-362.31,195.66],[-360.66,197.08],[-361.79,198.34],[-363.38,196.97]],
   [[-360.37,197.29],[-358.05,199.39],[-359.13,200.62],[-361.42,198.59]]],
  [[[-364.66,201.40],[-363.05,199.61],[-360.51,196.96]]]);
  for(const [x,z] of [[-362.87,197.09],[-362.35,197.55],[-361.93,197.96],[-360.98,198.76],
    [-360.53,199.21],[-360.10,199.63],[-359.66,200.03]]){
    art.tree(x,z,.52,'#657c4a',true);
    poleLight(art,x+.12,z,.31);
  }
  for(const [i,[x,z,h]] of [[-358.96,187.55,.56],[-358.11,188.06,.75],[-357.55,188.89,.62],
    [-357.45,187.22,.68],[-356.61,186.84,.73],[-356.57,188.18,.79],[-355.89,188.98,.82],
    [-355.03,189.47,.54],[-354.28,190.19,.69],[-353.42,191.25,.71],[-353.42,192.34,.49],
    [-352.48,193.17,.60],[-352.06,194.25,.56],[-354.93,186.52,.83],[-353.62,187.14,.75],
    [-358.45,186.93,.46],[-357.89,187.60,.52],[-355.84,186.71,.64],[-354.16,188.13,.59],
    [-355.39,188.16,.47],[-353.76,189.33,.54],[-352.91,191.95,.39]].entries()){
    art.tree(x,z,h,['#596c43','#63784c','#526947'][i%3]);
  }
  parking(art,[-364.84,199.13],[-361.59,201.98],14,[0,1,2,5,7,8,12]);
  yield* buildFrontage(art,[[[-364.29,201.74],[-361.70,204.07],[-357.55,199.63],[-353.6,194.99]],
    [[-358.24,190.73],[-353.61,194.95]]],frontage);
}

function arcade(art:SiteArt,face:Wall,y:number,count:number,height:number,style:'round'|'scalloped'|'lintel') {
  const span=1/count;
  for(let i=0;i<count;i++){
    const start=i*span,t=start+span/2;
    const [x,,z]=face.point(t,y,.16);
    const top=y+height;
    const taper=style==='scalloped'?.016:0;
    if(style!=='lintel'){
      face.panel(start+.115*span,start+.885*span,y+.027,top-.045,'#686254','glass',.022);
      const archColor=style==='round'?trim:limestone;
      for(let k=0;k<12;k++){
        const a=k/12,b=(k+1)/12;
        const curve=(u:number)=>y+height*(.65+.31*Math.sin(Math.PI*u));
        const aa=start+span*(.09+a*.82),bb=start+span*(.09+b*.82);
        const lip=curve((a+b)/2)+taper;
        const profile:Point3[]=[face.point(aa,curve(a)-taper,.18),face.point((aa+bb)/2,lip,.18),
          face.point(bb,curve(b)-taper,.18),face.point(bb,top+.082,.18),face.point(aa,top+.082,.18)];
        art.surface(profile,archColor);
        const underside:Point3[]=[face.point(aa,curve(a)-taper,.18),face.point((aa+bb)/2,lip,.18),
          face.point(bb,curve(b)-taper,.18),face.point(bb,curve(b)-taper,.115),
          face.point((aa+bb)/2,lip,.115),face.point(aa,curve(a)-taper,.115)];
        art.surface(underside,stone);
      }
    }
    const [u,,v]=face.point(start+.045*span,y,.17);
    art.cylinder(u,v,.043,height+.042,y,limestone,12,.034);
    art.cylinder(u,v,.062,.05,y,trim,10);
    art.cylinder(u,v,.061,.054,top-.024,trim,10);
    art.lamp(x,z,top-.045);
  }
  const [x,,z]=face.point(.992,y,.17);
  art.cylinder(x,z,.043,height+.05,y,limestone,12,.034);
  face.ledge(.012,.99,y+height+.06,y+height+.20,.203,trim);
  face.ledge(.003,.996,y+height+.183,y+height+.212,.243,limestone);
}

function railing(art:SiteArt,face:Wall,start:number,end:number,y:number,height:number,depth:number) {
  face.ledge(start,end,y,y+.022,depth+.024,limestone);
  face.ledge(start,end,y+height,y+height+.023,depth+.036,trim);
  const count=Math.ceil(face.length*(end-start)/.084);
  for(let i=0;i<=count;i++){
    const [x,,z]=face.point(start+(end-start)*i/count,0,depth);
    art.cylinder(x,z,i%6===0?.029:.016,height,y+.012,trim,6,.012);
  }
}

function pillaredPorch(art:SiteArt,face:Wall,t:number,y:number,width:number,projection:number,height:number) {
  const span=width/face.length/2;
  face.ledge(t-span,t+span,y+height-.02,y+height+.057,projection,limestone);
  face.ledge(t-span-.005,t+span+.005,y+height+.054,y+height+.093,projection+.031,trim);
  for(let i=0;i<4;i++){
    const [x,,z]=face.point(t+(i/3-.5)*span*1.80,y,projection-.043);
    art.cylinder(x,z,.041,height,y,trim,10,.033);
    art.cylinder(x,z,.061,.038,y,limestone,8);
    art.cylinder(x,z,.051,.042,y+height-.042,limestone,8);
  }
}

function pavilion(art:SiteArt,face:Wall,t:number,y:number,depth:number,r:number) {
  const [x,,z]=face.point(t,0,depth);
  art.cylinder(x,z,r*1.16,.044,y,limestone,10);
  art.cylinder(x,z,r*.63,.13,y+.038,'#797769',10);
  for(let k=0;k<6;k++){
    const a=k*Math.PI/3;
    art.cylinder(x+Math.cos(a)*r*.70,z+Math.sin(a)*r*.70,.013,.134,y+.034,trim,6);
  }
  art.dome(x,z,r,r*.83,y+.17,limestone);
  art.cylinder(x,z,r*.08,.045,y+.17+r*.83,stone,6,.004);
}

function* palace(art:SiteArt) {
  const {y,top,faces}=slab(art,palaceHall,.88,limestone,greyRoof);
  const front=edgeFacing(faces,-.54,.82);
  arcade(art,front,y+.07,12,.63,'lintel');
  front.ledge(.024,.98,y+.69,y+.76,.255,'#c1af8e');
  front.ledge(.021,.985,y+.765,y+.789,.266,trim);
  for(let i=0;i<11;i++){
    const a=(i+.16)/11,b=(i+.84)/11;
    front.panel(a,b,y+.746,y+.839,'#a9987c','solid',.249);
    front.panel(a+.009,b-.009,y+.764,y+.826,limestone,'solid',.251);
    const [x,,z]=front.point((a+b)/2,0,.242);
    art.box(x,z,.024,.024,.018,y+.707,i%3?'#8178a0':'#9aaaba',0,'accent-lamp');
  }
  for(const t of [.090,.910]){
    pillaredPorch(art,front,t,y+.045,.83,.39,.65);
    const [x,,z]=front.point(t,0,.354);
    art.surface([front.point(t-.091,y+.748,.407),front.point(t+.091,y+.748,.407),
      front.point(t,y+.93,.407)],trim);
    art.arch(x,z,y+.746,.61,.117,Math.atan2(front.nx,front.nz),limestone,false);
    pavilion(art,front,t,top+.046,.081,.24);
  }
  title(front,'KINGS PALACE',.50,top-.061,.021,'#f0d2a0',.27);
  approachSteps(art,front,.50,1.24,y+.073,.46);
  const area:Ring=[[-356.36,201.25],[-351.61,204.74],[-356.13,210.34],[-360.43,206.93]];
  court(art,area,[[[-356.14,201.70],[-352.05,204.75],[-354.26,207.71],[-358.34,204.78]]],
    [[[-358.22,208.52],[-356.91,206.73],[-354.05,203.05]]]);
  for(const [x,z] of [[-358.4,204.88],[-354.2,207.77],[-355.63,208.93],[-358.91,206.93]]){
    art.tree(x,z,.56,'#65764d',true);
    poleLight(art,x+.19,z,.45);
  }
  for(const [x,z] of [[-356.26,202.16],[-355.75,201.85],[-355.15,202.33],[-352.67,204.13],[-352.36,204.56]]) {
    art.box(x,z,.27,.13,.034,art.floor(x,z)+.028,'#9e9176',-.58);
    art.rock(x,z,.092,.083,art.floor(x,z)+.049,'#65754a',.3);
  }
  parking(art,[-358.83,206.33],[-355.87,208.52],12,[0,3,7,11]);
  yield* buildFrontage(art,[[[-357.84,208.90],[-356.10,210.27],[-355.50,209.54]],
    [[-353.61,207.23],[-351.61,204.74],[-348.17,200.08],[-352.94,196.86],[-360.38,206.91],[-359.00,208.01]]],frontage);
}

function* green(art:SiteArt) {
  const roof:Ring=[[-331.19,265.60],[-336.15,265.22],[-336.45,269.03],[-331.47,269.44]];
  const service:Ring=[[-333.58,269.26],[-331.47,269.44],[-331.82,273.84],[-333.89,273.69]];
  const {y,top,faces}=slab(art,roof,.635,'#c8bcaa','#a6a397');
  slab(art,service,.39,'#aaa290','#a18073');
  const f=frame(roof);
  for(let i=-5;i<=5;i++)art.box(...f.at(f.w*i/12,0),.021,f.d*.90,.024,top,'#8f9184',f.angle);
  const front=edgeFacing(faces,0,-1);
  arcade(art,front,y+.061,9,.414,'scalloped');
  for(let i=1;i<10;i++)pavilion(art,front,i/10,top+.002,.04,i===5?.146:.077);
  for(const t of [.21,.50,.79])pillaredPorch(art,front,t,y+.04,.39,.254,.45);
  railing(art,front,.035,.965,top,.074,.12);
  approachSteps(art,front,.50,.65,y+.068,.29);
  title(front,'GREEN HOUSE',.5,top-.048,.019,'#eae3c7',.289);
  const area:Ring=[[-335.75,261.04],[-331.89,261.21],[-330.38,262.38],[-330.93,265.64],[-336.13,265.18]];
  court(art,area,[[[-335.51,261.83],[-331.46,262.08],[-330.87,262.64],[-331.22,265.38],[-335.86,265.02]]],
    [[[-335.77,261.28],[-333.65,261.85],[-333.66,265.37]]]);
  for(const [x,z] of [[-335.38,261.69],[-331.68,262.17],[-331.08,264.92],[-335.73,265.07]]) art.tree(x,z,.45,'#5f794d',true);
  for(const [x,z] of [[-335.30,261.36],[-334.64,261.43],[-333.62,261.48],[-331.03,262.30],[-330.80,263.12]])
    art.tree(x,z,.56,'#667c50');
  yield* buildFrontage(art,[[[-334.90,261.12],[-331.88,261.26],[-330.38,262.39],[-330.95,265.57],[-331.45,269.44],[-331.85,273.86],
    [-333.95,273.68],[-333.60,269.28],[-336.43,269.04],[-336.22,266.68]],
    [[-336.03,264.63],[-335.78,261.68]]],frontage);
}

function* ratna(art:SiteArt) {
  const roof:Ring=[[-340.51,259.13],[-344.54,258.65],[-345.01,262.69],[-340.98,263.16]];
  const wing:Ring=[[-337.52,263.19],[-337.41,262.15],[-340.22,261.83],[-340.34,262.87]];
  const {y,top,faces}=slab(art,roof,.675,limestone,greyRoof);
  slab(art,wing,.41,'#aaa28e','#a79588');
  const front=edgeFacing(faces,1,.08);
  arcade(art,front,y+.059,6,.45,'scalloped');
  pillaredPorch(art,front,.5,y+.045,.80,.31,.49);
  approachSteps(art,front,.5,.88,y+.064,.36);
  title(front,'RATNA MAHAL',.50,top-.056,.021,'#e7cd9d',.353);
  for(const t of [.075,.925])pavilion(art,front,t,top+.028,.038,.126);
  const area:Ring=[[-340.54,259.12],[-337.44,259.44],[-337.24,262.13],[-340.34,261.79],[-340.82,261.72]];
  court(art,area,[[[-340.49,259.36],[-337.65,259.64],[-337.55,261.85],[-340.71,261.53]]],
    [[[-337.38,260.48],[-340.64,260.19]]]);
  for(const [x,z] of [[-340.30,259.47],[-339.02,259.63],[-338.12,261.78],[-340.52,261.53]]) poleLight(art,x,z,.53);
  for(const [x,z] of [[-340.44,258.87],[-339.82,259.15],[-339.12,259.22],[-338.38,259.34],[-340.74,262.36]])
    art.tree(x,z,.53,'#617a4c');
  yield* buildFrontage(art,[[[-337.43,259.99],[-337.53,259.43],[-340.55,259.02],[-344.46,258.60],[-344.93,262.71],[-340.98,263.19],
    [-337.53,263.21],[-337.40,262.08],[-337.38,261.13]]],frontage);
}

export const gudimalkapurBuilders:Record<GudimalkapurKey,(art:SiteArt)=>Generator<void>>={
  'gudimalkapur:niloufer':niloufer,
  'gudimalkapur:crown':crown,
  'gudimalkapur:classic':classic,
  'gudimalkapur:palace':palace,
  'gudimalkapur:green':green,
  'gudimalkapur:ratna':ratna,
};
