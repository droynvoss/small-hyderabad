import { compoundGrounds } from './compound-grounds';
import { edgeFacing, equipment, facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { frame, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { Block, Survey } from './west-campus-layout';

const silver='#dad7cb', gold='#b58a46', onyx='#343b42';

function shell(art:SiteArt,block:Block,h:number,skin:string,approach?:Survey['front']){
  const f=frame(block.p);
  // On the sloping mall plots the pavement can be several metres higher
  // than the centre of the footprint. Set the shop floor at the entrance.
  const faces=walls(art,block.p);
  const front=edgeFacing(faces,...(approach??[0,1]));
  const y=(approach?art.floor(...at(front,.5,.615)):art.floor(f.x,f.z))+.065;
  const base=Math.min(y-.22,...block.p.map(([x,z])=>art.floor(x,z)-.08));
  art.prism(block.p,base,y+h-base,skin,'#acaea9',block.holes);
  roofEdge(art,block.p,y+h,skin,.061);
  return {f,y,top:y+h,faces,front};
}

function at(face:Wall,t:number,d:number):Ring[number]{
  const [x,,z]=face.point(t,0,d);
  return [x,z];
}

// Allu's triangular perforations run in waves across the metal envelope.
// Batch the lights separately so the same pattern reads after sunset.
function screen(face:Wall,base:number,entrance:boolean){
  const holes:Point3[][]=[],lit:Point3[][]=[];
  const cols=Math.round(face.length/.119);
  const sill=(t:number)=>entrance?1.08+.35*Math.cos((t-.67)*4.9):.17;
  for(let i=0;i<cols;i++){
    const t=(i+.5)/cols;
    if(i%4===0)face.panel(t-.001,t+.001,base+sill(t),base+2.45,'#adaea7','metal',.015);
    for(let j=0;j<18;j++){
      const h=.24+j*.124;
      if(h<sill(t)+.04)continue;
      const wave=.5+.5*Math.sin(t*16-h*4+Math.sin(8*t+h));
      const r=.012+wave*.034,w=r/face.length;
      const v=r*((i+j)%2===0?1:-1);
      const tri=[face.point(t-w,base+h-v*.68,.023),face.point(t+w,base+h-v*.68,.023),face.point(t,base+h+v,.023)];
      if(v*face.textDirection<0)tri.reverse();
      (wave>.5&&(i+j*3)%4===1?lit:holes).push(tri);
    }
  }
  face.art.surfaces(holes,'#8d8b81','metal');
  if(lit.length)face.art.surfaces(lit,'#98948a','lamp');
}

function alluEntrance(art:SiteArt,face:Wall,y:number){
  const canopy:Ring=[at(face,.18,.014)];
  for(let i=0;i<32;i++){
    const a=i/32,b=(i+1)/32;
    const high=y+1.08+.35*Math.cos(((a+b)/2-.67)*4.9);
    face.panel(a,b,y-.205,high,i%4===0?'#596b6d':'#445358','glass',.038);
    face.panel(a,a+.0025,y-.205,high,'#293a3b','metal',.049);
    if(i>5&&i<31)canopy.push(at(face,a,.085+.41*Math.sin((i-6)/24*Math.PI)**.48));
  }
  canopy.push(at(face,.94,.014));
  art.prism(canopy,y+.762,.069,silver,'#c6c6bb');
  for(const edge of walls(art,canopy))edge.panel(0,1,y+.776,y+.801,'#edcb87','lamp',.008);
  for(const t of [.283,.481,.689,.865]){
    const [x,z]=at(face,t,(t>.8||t<.3) ? .211 : .29);
    const ground=art.floor(x,z);
    art.cylinder(x,z,.065,y+.777-ground,ground,gold,14,.084,'gold');
    art.cylinder(x,z,.084,.066,ground+.053,onyx,12);
    art.lamp(x,z,y+.682);
  }
  for(const t of [.535,.587,.639,.691]){
    face.ledge(t-.025,t+.025,y+.018,y+.44,.061,'#977d53');
    face.panel(t-.021,t+.021,y+.032,y+.419,'#323c41','glass',.072);
    face.panel(t+.013,t+.016,y+.132,y+.306,silver,'metal',.084);
  }
  face.ledge(.258,.434,y+.03,y+.55,.084,'#ece6d9');
  face.panel(.271,.421,y+.131,y+.366,'#26363b','glass',.095);
  facadeMark(face,'BOX OFFICE',.346,y+.453,.79,.105,.106,'#664e30',true,null);
  face.ledge(.478,.883,y+1.48,y+2.32,.058,'#69675e');
  facadeMark(face,'ALLU CINEMAS',.68,y+1.9,2.2,.702,.079,'#c3a976');
  face.ledge(.035,.34,y+1.25,y+2.24,.061,'#475058');
  facadeMark(face,'DOLBY CINEMA',.188,y+1.926,1.24,.455,.083,'#fff9ed');
  facadeMark(face,'BOOKMYSHOW',.188,y+1.472,1.07,.32,.083,'#fff9ed');
  art.grade([at(face,.006,0),at(face,.99,0),at(face,.99,1.13),at(face,.006,1.13)],.044,'#bdb7a9');
  const walk=[at(face,.07,.61),at(face,.932,.61)];
  art.path(walk,.255,.066,'#ded6c3');
  art.lakeWalk(walk,.066);
  for(const t of [.055,.141,.225,.31,.774,.861,.946]){
    const [x,z]=at(face,t,.844);
    art.cylinder(x,z,.026,.124,art.floor(x,z)+.042,onyx,7);
    art.cylinder(x,z,.027,.024,art.floor(x,z)+.143,'#efc576',7,.027,'lamp');
  }
}

export function* cinema(art:SiteArt,s:Survey){
  const {f,y,top,faces}=shell(art,s.blocks[0],2.47,silver);
  const front=edgeFacing(faces,1,.03);
  for(const face of faces){
    screen(face,y,face===front);
    yield;
  }
  alluEntrance(art,front,y);
  const side=edgeFacing(faces,0,-1);
  side.ledge(.12,.52,y+1.19,y+2.07,.043,'#706d62');
  facadeMark(side,'ALLU CINEMAS',.32,y+1.63,2.32,.74,.064,'#c3a976');
  for(const u of [-1.88,-.64,.64,1.88]){
    equipment(art,f,u,-1.95,.81,.66,top,.153);
    art.box(...f.at(u,-1.26),.29,.75,.082,top,'#c6c8c2',f.angle,'metal');
  }
  art.box(...f.at(0,-.93),4.2,.24,.134,top,'#c8c8be',f.angle);
  // Keep the two soundstage buildings distinct from the public lobby.
  for(const block of s.blocks.slice(1)){
    const hall=shell(art,block,.86,'#989b96');
    const roof=hall.f;
    for(let k=-4;k<=4;k++)art.box(...roof.at(k*roof.w/11,0),.033,roof.d*.93,.027,hall.top,'#bbb9ac',roof.angle);
    const loading=edgeFacing(hall.faces,.2,-1);
    loading.ledge(.24,.76,hall.y+.48,hall.y+.546,.21,silver);
    loading.panel(.28,.72,hall.y-.03,hall.y+.45,'#596466','metal');
    yield;
  }
  // Side court with a shared turning aisle, separate from the ticket queue.
  art.grade([[-1282.4,171.25],[-1289.25,172.36],[-1289.06,175.18],[-1288.5,175.1],[-1282.52,172.16]],.035,'#aba99e');
  art.path([[-1282.17,171.96],[-1283.3,171.87],[-1288.84,173.11]],.54,.069,'#8d8c85');
  for(let i=0;i<13;i++){
    const x=-1288.62+.338*i,z=172.46-.223*(x+1288.62);
    art.path([[x-.06,z-.286],[x+.06,z+.286]],.012,.066,'#efe9d7');
    if(i%5===2||i===12)continue;
    art.parkVehicle('car',x+.17,z-.036,1.36,.423,.078,['#e4e0d6','#455d62','#823c38','#c8ced6'][i%4]);
  }
  for(const [x,z] of [[-1288.51,174.36],[-1287.1,173.94],[-1285.84,173.32],[-1298.2,171.4],[-1297.7,174.49]] as Ring)
    art.tree(x,z,.65,'#586e43');
  yield* compoundGrounds(art,'allu-cinemas');
}

function glazing(face:Wall,base:number,height:number,count:number){
  for(let i=0;i<count;i++){
    const a=i/count,b=(i+1)/count;
    face.panel(a,b,base,base+height,i%5===1?'#677f89':'#4c616c','glass',.029);
    face.panel(a,a+.019/face.length,base,base+height,'#a6aeaa','metal',.043);
  }
  for(let h=.42;h<height;h+=.42)face.panel(0,1,base+h-.022,base+h,'#313c43','metal',.045);
}

function gsm(face:Wall,y:number){
  glazing(face,y,.8,22);
  face.ledge(.01,.99,y+.742,y+.836,.122,onyx);
  face.ledge(.033,.594,y+.91,y+2.465,.062,'#f1ebdc');
  face.ledge(.594,.988,y+.843,y+2.48,.083,'#b73739');
  for(let n=0;n<5;n++){
    const a=.601+n*.069;
    face.ledge(a,a+.028,y+.857,y+2.47,.11,'#cd5144');
  }
  for(const [i,brand] of ['TRENDS','INOX'].entries()){
    const t=.175+i*.27;
    face.ledge(t-.124,t+.124,y+1.25,y+1.91,.104,i===0?'#233951':'#1f3869');
    facadeMark(face,brand,t,y+1.58,1.13,.412,.124,'#fff2d9');
  }
  face.ledge(.649,.934,y+1.442,y+1.896,.138,'#933639');
  facadeMark(face,'CENTRO',.792,y+1.67,1.382,.338,.152,'#eed4a6');
  face.ledge(.293,.666,y+2.284,y+2.881,.165,'#f5f1e8');
  facadeMark(face,'GSM MALL',.48,y+2.585,1.874,.479,.179,'#e65e19');
  face.ledge(.284,.68,y+.621,y+.716,.394,silver);
  face.panel(.284,.68,y+.64,y+.659,'#efc47e','lamp',.402);
  for(const t of [.299,.663]){
    const [x,z]=at(face,t,.34);
    face.art.cylinder(x,z,.045,.684,y-.065,onyx,10);
    face.art.glow(x,z,y+.517,1.68,3);
  }
}

function neo(face:Wall,y:number){
  const art=face.art;
  glazing(face,y+.12,2.394,49);
  // The bronze fins stand in front of a gently bowed curtain wall.
  for(let i=0;i<32;i++){
    const t=(i+.5)/32;
    const depth=.073+.13*Math.sin(t*Math.PI);
    face.ledge(t-.004,t+.004,y+.125,y+2.566,depth,i%2?'#a5714c':'#bf8864');
  }
  face.ledge(.013,.302,y+.78,y+2.36,.235,'#303942');
  for(const [i,brand] of ['CROMA','LIFESTYLE','MAX'].entries()){
    const h=y+2.075-i*.513;
    face.panel(.031,.284,h-.221,h+.221,'#202b36','metal',.244);
    facadeMark(face,brand,.157,h,2.2,.391,.259,'#f6f0d5');
  }
  face.ledge(.686,.9,y+1.135,y+2.42,.223,'#233f75');
  facadeMark(face,'APARNA NEO MALL',.793,y+1.777,2.27,1.12,.24,'#ffc919');
  face.ledge(.326,.666,y+.692,y+.751,.622,onyx);
  face.panel(.329,.663,y+.708,y+.724,'#f4da94','lamp',.632);
  for(const t of [.34,.41,.58,.652]){
    const [x,z]=at(face,t,.505);
    art.cylinder(x,z,.044,.57,y+.122,'#905c45',10);
    art.glow(x,z,y+.62,1.86,2.85);
  }
  for(let i=0;i<5;i++){
    const d=.615+i*.072;
    const line=[at(face,.312,d),at(face,.677,d),at(face,.677,d+.072),at(face,.312,d+.072)];
    art.prism(line,y-.153,.30-i*.035,onyx,i%2?'#6c7073':'#838380');
  }
  art.prism([at(face,.31,.005),at(face,.68,.005),at(face,.68,.615),at(face,.31,.615)],y-.158,.306,onyx,'#c2b4a2');
  for(const start of [.055,.724]){
    const bed=[at(face,start,.305),at(face,start+.174,.305),at(face,start+.174,.59),at(face,start,.59)];
    art.prism(bed,y-.112,.225,'#87817a','#7a905c');
    for(let n=0;n<8;n++)art.cylinder(...at(face,start+.013+n*.021,.447),.104,.142,y+.113,n%2?'#65834c':'#86a250',7,.082);
  }
}

export function* mall(art:SiteArt,s:Survey,id:string){
  const neoMall=id==='aparna-neo-mall';
  const {f,y,top,faces,front}=shell(art,s.blocks[0],2.63,neoMall?'#4e5154':'#ccc7ba',s.front);
  for(const side of faces){
    if(side===front)continue;
    glazing(side,y+.041,.628,Math.ceil(side.length/.39));
    side.ledge(.01,.99,top-.135,top-.051,.093,onyx);
    for(const h of [.75,1.25,1.75,2.25])side.panel(.036,.963,y+h,y+h+.082,neoMall?'#30393e':'#969894','metal');
    yield;
  }
  if(neoMall)neo(front,y);
  else gsm(front,y);
  for(const u of [-1.64,0,1.64])equipment(art,f,u,0,.895,1.05,top,.196);
  yield* compoundGrounds(art,id,neoMall?undefined:'GSM MALL');
}
