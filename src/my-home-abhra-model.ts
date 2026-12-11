import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { abhraFloorPitch as pitch, abhraResidentialFloors, abhraRoofHeight as mainHeight } from './my-home-abhra-places';
import type { Point3, Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const origin:MapPoint=[-864.5,-313.9];
const azimuth=.874,cosine=Math.cos(azimuth),sine=Math.sin(azimuth);
const at=(u:number,v:number):MapPoint=>[origin[0]+u*cosine+v*sine,origin[1]-u*sine+v*cosine];
const rect=(a:number,b:number,c:number,d:number):Ring=>[at(a,b),at(c,b),at(c,d),at(a,d)];
const plaster='#dedbd0',stone='#c0b49e',cornice='#e9e6db',tile='#a96652',rail='#a7aca3';
const glass='#81959c',shadow='#777d77',deck='#a4a39b';

// Projected roof recesses and stair bulkheads from the aerial survey.
// The completed elevations show projecting columns and deep cut-backs:
// the five numbered wings share two paired roof courts and Tower C's spine.
const wings=[
  {u0:-8.34,u1:-2.87,front:3.15,back:.14,seed:0,caps:[[-7.24,2.82],[-5.55,2.84],[-7.96,1.69],[-7.96,.27],[-3.26,1.64],[-3.26,.29]]},
  {u0:-8.45,u1:-2.84,front:-3.53,back:-.56,seed:1,caps:[[-7.98,-2.40],[-7.95,-.83],[-5.87,-3.30],[-3.32,-3.33]]},
  {u0:3.35,u1:8.68,front:-3.64,back:-.55,seed:2,caps:[[3.82,-3.39],[6.26,-3.39],[8.25,-2.40],[8.30,-.90]]},
  {u0:3.32,u1:8.62,front:3.19,back:.12,seed:3,caps:[[3.75,.30],[3.82,1.70],[5.74,2.78],[7.50,2.82],[8.25,1.68],[8.25,.30]]},
] satisfies {u0:number;u1:number;front:number;back:number;seed:number;caps:MapPoint[]}[];
const spine=[[-2.79,-3.56],[3.23,-3.60],[3.23,-1.71],[2.30,-1.71],[2.30,-1.40],
  [-1.95,-1.40],[-1.95,-1.71],[-2.79,-1.71]].map(([u,v])=>at(u,v));

function wingPlan(wing:typeof wings[number]):Ring {
  const {u0,u1,front,back}=wing;
  const point=(u:number,v:number)=>at(u0+(u1-u0)*u,front+(back-front)*v);
  return [
    point(0,0),point(.31,0),point(.31,.38),point(.39,.38),point(.39,0),point(.63,0),
    point(.63,.41),point(.72,.41),point(.72,0),point(1,0),point(1,.83),point(.74,.83),
    point(.74,.97),point(.67,.97),point(.67,.70),point(.37,.70),point(.37,1),point(.24,1),point(.24,.82),point(0,.82),
  ];
}

function roofHip(art:SiteArt,u0:number,v0:number,u1:number,v1:number,y:number,rise:number) {
  const base=rect(u0,v0,u1,v1);
  const hip=Math.min(u1-u0,v1-v0)*.44;
  const ridge=rect(u0+hip,v0+hip,u1-hip,v1-hip);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    const [x,z]=base[i],[a,b]=base[j],[c,d]=ridge[j],[e,f]=ridge[i];
    art.surface([[x,y,z],[e,y+rise,f],[c,y+rise,d],[a,y,b]],tile,'architectural');
  }
  art.prism(ridge,y+rise-.013,.013,tile,'#b27661',[],'architectural');
  roofEdge(art,base,y-.014,'#d7d0bf',.036);
}

function crown(art:SiteArt,u:number,v:number,y:number,size=.61) {
  art.box(...at(u,v),size*.82,size*.82,.25,y-.08,plaster,azimuth,'architectural');
  art.box(...at(u,v),size,size,.06,y+.15,cornice,azimuth,'architectural');
  const r=size/2;
  roofHip(art,u-r,v-r,u+r,v+r,y+.21,.105);
}

function paleWindow(face:ReturnType<typeof walls>[number],a:number,b:number,y:number,
  light:boolean,balcony:boolean) {
  const margin=.026/face.length;
  if(balcony){
    face.panel(a-margin,b+margin,y+.019,y+.230,shadow,'solid',.016);
    face.ledge(a-margin,b+margin,y+.006,y+.029,.084,cornice);
    face.panel(a,b,y+.041,y+.101,'#858d84','metal',.081);
  }else{
    face.panel(a-margin,b+margin,y+.052,y+.224,cornice,'solid',.025);
    face.panel(a,b,y+.073,y+.203,glass,'glass',.032);
    const seam=(a+b)/2;
    face.panel(seam-.007/face.length,seam+.007/face.length,y+.074,y+.204,'#c5cec7','solid',.039);
  }
  if(light)face.panel(a+.007/face.length,b-.007/face.length,y+.103,y+.198,'#d8ba8c','window-light',.044);
}

function* elevation(art:SiteArt,outline:Ring,base:number,seed:number) {
  const roof=base+mainHeight;
  art.prism(outline,base,mainHeight,plaster,deck,[],'architectural');
  roofEdge(art,outline,roof+.025,cornice,.078);
  for(const [index,face] of walls(art,outline).entries()){
    const units=Math.max(1,Math.round(face.length/.59));
    const recess=face.length<1.39;
    face.ledge(0,1,base+.11,base+.25,.032,stone);
    face.ledge(0,1,base+1.91,base+1.96,.047,cornice);
    face.ledge(0,1,roof-.14,roof-.08,.07,cornice);
    if(!recess){
      face.panel(.10,.90,base+.27,base+1.46,'#c9bda2','solid',.008);
      face.ledge(.085,.915,base+1.44,base+1.49,.074,cornice);
      for(const t of [.086,.914]){
        face.ledge(t-.035/face.length,t+.035/face.length,base+.24,base+1.44,.064,cornice);
      }
    }
    for(let bay=0;bay<units;bay++){
      const balcony=recess&&(index+seed+bay)%3!==0;
      const a=(bay+(balcony?.19:.26))/units,b=(bay+(balcony?.81:.75))/units;
      if(bay===0||bay===units-1){
        const pilaster=(bay+.04)/units;
        face.ledge(pilaster,Math.min(1,pilaster+.055/face.length),base+.23,roof-.15,.038,cornice);
      }
      face.panel(a,b,base+.12,base+.29,'#777e75','glass',.023);
      for(let floor=0;floor<abhraResidentialFloors;floor++){
        paleWindow(face,a,b,base+.36+floor*pitch,(floor*7+bay*11+index*3+seed)%23<4,balcony);
      }
    }
    if(index%4===3)yield;
  }
}

function stairFront(art:SiteArt,outline:Ring,base:number,front:number,top:number,color:string) {
  const facade=edgeFacing(walls(art,outline),sine*front,cosine*front);
  facade.panel(.16,.84,base+.37,top,color,'glass',.027);
  const [x,,z]=facade.point(.5,0,.029);
  art.arch(x,z,top-.016,facade.length*.68,.103,azimuth+(front<0?Math.PI:0),color,false,'glass');
  for(let i=1;i<abhraResidentialFloors;i++){
    const y=base+.36+pitch*i;
    if(y>=top)break;
    facade.panel(.16,.84,y-.009,y+.009,cornice,'solid',.035);
  }
  for(const t of [.35,.50,.65])facade.panel(t-.009,t+.009,base+.37,top,cornice,'solid',.036);
}

function* buildings(art:SiteArt,base:number) {
  for(const wing of wings){
    yield* elevation(art,wingPlan(wing),base,wing.seed);
    for(const [u,v] of wing.caps)crown(art,u,v,base+mainHeight);
  }
  yield* elevation(art,spine,base,4);
  for(const [u,v,size] of [[-2.18,-3.24,.62],[-2.18,-1.66,.61],[.20,-3.17,.83],
    [.20,-1.67,.78],[2.95,-3.18,.60],[2.97,-1.72,.62]])crown(art,u,v,base+mainHeight,size);

  // The rear elevation has a tall glazed stair bay in the centre and two
  // shorter glazed vertical links, with stone frames over the lower floors.
  const main=rect(-.32,-3.68,.74,-3.17);
  art.prism(main,base,mainHeight+.05,plaster,deck,[],'architectural');
  stairFront(art,main,base,-1,base+mainHeight-.22,'#739da9');
  crown(art,.21,-3.41,base+mainHeight,.95);
  for(const [a,b] of [[-3.22,-2.54],[2.96,3.60]]){
    const join=rect(a,-3.54,b,-2.77);
    art.prism(join,base+.20,4.12,stone,deck,[],'architectural');
    stairFront(art,join,base,-1,base+4.17,'#8e9e9a');
    roofEdge(art,join,base+4.32,cornice,.064);
  }
  for(const [a,b] of [[-8.38,-2.94],[3.33,8.60]]){
    const bridge=rect(a,-.62,b,.24);
    art.prism(bridge,base+.06,1.19,stone,'#9c9b90',[],'architectural');
    roofEdge(art,bridge,base+1.26,cornice,.060);
    for(const face of walls(art,bridge)){
      face.panel(.15,.85,base+.17,base+.46,'#71847d','glass',.014);
      face.panel(.19,.81,base+.52,base+.80,glass,'glass',.014);
    }
  }
  for(const u of [-5.38,5.99]){
    const link=rect(u-.18,-.77,u+.18,.36);
    art.prism(link,base+3.36,.71,plaster,deck,[],'architectural');
    for(const side of [-1,1]){
      const sideFace=edgeFacing(walls(art,link),cosine*side,-sine*side);
      sideFace.panel(.055,.945,base+3.48,base+3.96,'#a5b4bb','glass',.019);
      sideFace.ledge(.055,.945,base+3.69,base+3.72,.026,cornice);
    }
  }
  const entrances=[
    {pane:rect(-2.882,1.06,-2.842,1.50),normal:[cosine,-sine] as MapPoint,caption:'AA'},
    {pane:rect(.03,-1.419,.51,-1.379),normal:[sine,cosine] as MapPoint,caption:'C'},
  ];
  for(const {pane,normal,caption} of entrances){
    art.prism(pane,base+.11,.38,stone,stone,[],'architectural');
    const face=edgeFacing(walls(art,pane),...normal);
    face.panel(.22,.78,base+.125,base+.386,'#798b8d','glass',.015);
    face.ledge(.13,.87,base+.385,base+.409,.061,cornice);
    word(face,caption,.5,base+.433,.027,'#686056');
  }
}

function ground(art:SiteArt,u:number,v:number,height=0):Point3 {
  const [x,z]=at(u,v);
  return [x,art.floor(x,z)+height,z];
}

function boundary(art:SiteArt,points:MapPoint[],frontage=false) {
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i];
    const n=Math.ceil(Math.hypot(c-a,d-b)/.72);
    for(let j=0;j<n;j++){
      const u=a+(c-a)*j/n,v=b+(d-b)*j/n;
      const U=a+(c-a)*(j+1)/n,V=b+(d-b)*(j+1)/n;
      const [x,y,z]=ground(art,u,v);
      art.beam(ground(art,u,v,.085),ground(art,U,V,.085),.16,frontage?stone:plaster,.125);
      art.beam(ground(art,u,v,.24),ground(art,U,V,.24),.024,rail);
      art.box(x,z,.115,.115,.25,y+.015,plaster,azimuth,'architectural');
      art.box(x,z,.16,.16,.034,y+.26,cornice,azimuth,'architectural');
      for(let k=1;k<5;k++){
        const t=k/5;
        const [p,q,r]=ground(art,u+(U-u)*t,v+(V-v)*t);
        art.box(p,r,.018,.018,.113,q+.126,rail,azimuth,'metal');
      }
    }
  }
}

function archPier(art:SiteArt,u:number,from:number,to:number,base:number,shoulder:number,apex:number,top:number) {
  const center=(from+to)/2,half=(to-from)/2;
  for(let i=0;i<10;i++){
    const a=i/5-1,b=(i+1)/5-1;
    const A=center+a*half,B=center+b*half;
    const ha=shoulder+(apex-shoulder)*Math.sqrt(1-a*a),hb=shoulder+(apex-shoulder)*Math.sqrt(1-b*b);
    for(const x of [u-.17,u+.17]){
      const [s,z]=at(x,A),[p,q]=at(x,B);
      const corners:Point3[]=[[s,base+ha,z],[s,base+top,z],[p,base+top,q],[p,base+hb,q]];
      art.surface(x>u?corners:corners.reverse(),stone,'architectural');
    }
    const [x,z]=at(u-.17,A),[p,q]=at(u+.17,A),[s,t]=at(u+.17,B),[w,j]=at(u-.17,B);
    art.surface([[x,base+ha,z],[p,base+ha,q],[s,base+hb,t],[w,base+hb,j]],stone,'architectural');
  }
}

function gate(art:SiteArt) {
  const u=10.1,propertyWall=10.12;
  boundary(art,[[propertyWall,4.74],[propertyWall,4.87],[-10.06,4.87],[-10.06,-4.94],[propertyWall,-4.94],[propertyWall,-1.48]]);
  boundary(art,[[propertyWall,.35],[propertyWall,1.73]],true);
  art.path([at(9.38,2.78),at(10.54,2.72),at(11.81,2.63)],.58,.031,'#a9a79c');
  art.path([at(9.52,3.95),at(10.62,3.94),at(11.17,3.68),at(11.72,2.89)],.51,.030,'#a4a398');
  const [,base]=ground(art,u,3.25);
  const pillars=[1.78,3.04,3.60,4.66];
  for(const v of pillars){
    art.box(...at(u,v),.36,.16,.53,base-.025,stone,azimuth,'architectural');
    art.box(...at(u,v),.43,.20,.031,base+.025,'#a6a093',azimuth,'architectural');
  }
  archPier(art,u,1.86,2.96,base,.37,.50,.56);
  archPier(art,u,3.12,3.52,base,.35,.45,.81);
  archPier(art,u,3.68,4.58,base,.37,.48,.56);
  for(const [a,b] of [[1.71,2.92],[3.67,4.74]]){
    art.box(...at(u,(a+b)/2),.47,b-a,.038,base+.556,cornice,azimuth,'architectural');
    roofHip(art,u-.255,a,u+.255,b,base+.591,.094);
  }
  const center=rect(u-.20,2.91,u+.20,3.68);
  art.prism(center,base+.595,.256,stone,stone,[],'architectural');
  roofEdge(art,center,base+.613,cornice,.046);
  roofHip(art,u-.27,2.86,u+.27,3.73,base+.849,.12);
  const front=edgeFacing(walls(art,center),cosine,-sine);
  word(front,'MY HOME',.50,base+.777,.013,'#3c3c39',false,.025);
  word(front,'ABHRA',.50,base+.687,.029,'#974838',false,.026);
  for(const v of [3.03,3.59]){
    const [x,y,z]=ground(art,10.47,v,.053);
    art.box(x,z,.31,.23,.083,y,'#aaa08c',azimuth,'architectural');
    art.tree(x,z,.82,'#667851',true);
    art.lamp(...at(10.28,v),base+.552);
  }
  for(const [v,direction] of [[1.88,1],[4.53,-1]]){
    for(let j=0;j<6;j++){
      const x=u-.035-.058*j,z=v+.014*direction*j;
      const h=.33+.029*Math.sin(j*Math.PI/5);
      art.beam(ground(art,x,z,.041),ground(art,x,z,h),.015,cornice);
      art.box(...at(x,z),.026,.026,.03,base+h,'#ac935f',azimuth,'metal');
    }
    art.beam(ground(art,u-.03,v,.15),ground(art,u-.35,v+.075*direction,.15),.019,cornice);
  }
  art.path([at(10.54,3.29),at(10.09,3.29),at(9.72,3.29)],.24,.04,'#938d83');
  for(let i=0;i<4;i++){
    art.box(...at(10.35-i*.062,3.295),.063,.27,.024+i*.017,base+.018,'#858177',azimuth,'architectural');
  }
}

function exitRamp(art:SiteArt) {
  const floorCenter=-.55;
  art.path([at(10.12,floorCenter),at(10.69,floorCenter),at(11.82,-.47)],1.34,.030,'#777c78');
  for(const side of [-1,1]){
    const v=floorCenter+side*.69;
    const bed=[ground(art,10.10,v),ground(art,11.15,v),ground(art,11.15,v,.19),ground(art,10.10,v,.51)];
    art.surface(bed,stone,'architectural');
    art.surface([...bed].reverse(),stone,'architectural');
    art.beam(ground(art,10.10,v,.51),ground(art,11.15,v,.19),.060,cornice);
  }
  const portal=rect(9.80,-1.38,10.13,.29);
  const [,base]=ground(art,10.04,floorCenter);
  art.prism(portal,base+.27,.31,stone,'#b4aa9c',[],'architectural');
  const face=edgeFacing(walls(art,portal),cosine,-sine);
  face.panel(.075,.925,base+.015,base+.27,'#4b4c47','solid',.002);
  for(const y of [.33,.40,.49])face.panel(0,1,base+y,base+y+.019,cornice,'solid');
  word(face,'EXIT ONLY',.5,base+.472,.023,'#775a50');
  art.box(...at(10.02,.45),.27,.25,.55,base,stone,azimuth,'architectural');
  art.box(...at(10.16,.45),.018,.14,.35,base+.05,'#727975',azimuth,'metal');
  art.lamp(...at(10.12,-1.37),base+.39);
}

function courtyard(art:SiteArt) {
  const grounds=rect(-2.58,-1.14,3.08,3.25);
  art.grade(grounds,.029,'#b4ac98');
  const ellipse=(ru:number,rv:number):MapPoint[]=>Array.from({length:30},(_,i)=>{
    const phase=i*Math.PI/15;
    return at(.21+ru*Math.cos(phase),1.24+rv*Math.sin(phase));
  });
  art.grade(ellipse(1.83,1.63),.042,'#80905e');
  const [,lawnBase]=ground(art,.21,1.24);
  art.prism(ellipse(1.47,1.30),lawnBase+.027,.066,'#b2a489','#718650',[],'architectural');
  const walk=ellipse(1.69,1.48);
  art.path([...walk,walk[0]],.17,.063,'#c4b79e');
  for(const [a,b] of [[-1.28,.03],[.40,1.72]]) {
    art.grade(rect(a-.045,2.74,b+.045,3.12),.060,'#c7beaa');
    art.water(rect(a,2.80,b,3.06),.067,'#72969c');
  }
  art.path([at(.21,2.40),at(.21,3.47)],.33,.086,'#b49a7a');
  for(const u of [.041,.379]){
    for(const v of [2.69,3.12]){
      art.beam(ground(art,u,v,.08),ground(art,u,v,.24),.018,'#a9b4ae');
    }
    for(const y of [.124,.178,.232]){
      art.beam(ground(art,u,2.69,y),ground(art,u,3.12,y),.013,'#a9b4ae');
    }
  }
  for(let i=0;i<4;i++){
    art.box(...at(.21,2.54-i*.073),.39,.077,.052+i*.020,lawnBase+.02,'#bcb099',azimuth,'architectural');
  }
  for(const u of [-2.27,2.55]){
    art.path([at(u,-.87),at(u,2.99)],.19,.059,'#c3b5a0');
    const [x,y,z]=ground(art,u,1.65);
    for(const dv of [-.30,.30])art.box(...at(u,1.65+dv),.035,.036,.30,y,'#887561',azimuth);
    art.box(x,z,.48,.72,.043,y+.29,'#9b8067',azimuth);
  }
  const court=rect(-1.61,-3.995,1.91,-3.68);
  art.grade(court,.049,'#748879');
  for(const v of [-3.96,-3.71])art.path([at(-1.51,v),at(1.81,v)],.025,.060,'#d4ccae');
  art.path([at(.13,-3.96),at(.13,-3.71)],.017,.061,'#d4ccae');
  for(const [u,v] of [[-2.25,.1],[-2.21,2.54],[2.5,.1],[2.51,2.60],[-9.24,-4.61],[-8.08,-4.62],
    [-6.05,-4.60],[-4,-4.62],[4.20,-4.64],[6.46,-4.63],[8.48,-4.68],[9.84,-2.32],[9.91,-3.05],[9.93,-4.17],
    [7.58,4.53],[5.37,4.54],[2.60,4.56],[-2.56,4.57],[-4.90,4.58],[-7.14,4.53],[-9.13,4.38]]){
    art.tree(...at(u,v),.49+(.06*Math.abs(u)%.19),u%2>0?'#677d53':'#788b5f');
  }
  for(const [u,v] of [[-2.34,-.83],[2.56,-.79],[-1.61,2.75],[2.21,2.80],[-6.34,4.29],[5.56,4.28],
    [-6.33,-4.64],[5.54,-4.63],[10.35,-1.55],[-9.43,1.91]])poleLight(art,...at(u,v),.40);
}

function* abhra(art:SiteArt) {
  gate(art);
  exitRamp(art);
  courtyard(art);
  yield;
  yield* buildings(art,art.floor(...origin)-.13);
}

export const myHomeAbhraBuilders={'my-home-abhra':abhra};
