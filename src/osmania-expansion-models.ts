import { pointInPolygon } from './geo.mjs';
import { doorOn, flutedColumn, openArch, wideSteps, yard, type Yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { exterior, frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import survey from './osmania-expansion-survey.json';

export type Block = {outline:Ring;courts:Ring[];height:number};
type Survey = {blocks:Block[];paths:[Ring,number][];trees:[number,number,number][]};
export type Style = {stone:string;trim:string;plinth:string;roof:string;glass:string;rows:number;arches?:boolean};
const campus=survey as unknown as Record<keyof typeof survey,Survey>;
const engineering:Style={stone:'#cfb28d',trim:'#e4cdb0',plinth:'#96594e',roof:'#c7bb9f',glass:'#555e53',rows:2,arches:true};
const science:Style={stone:'#cfc5a9',trim:'#e3d6ba',plinth:'#9c957e',roof:'#c6bca2',glass:'#4f6866',rows:2};
const commerce:Style={stone:'#d5c7a8',trim:'#e0d1af',plinth:'#aba08a',roof:'#bcb29b',glass:'#536963',rows:2};
const tagore:Style={stone:'#ccbd99',trim:'#ddd0b2',plinth:'#6c838b',roof:'#a9a496',glass:'#4d666e',rows:1};
const walkway='#b9ad94', darkIron='#4d5550';
const canopy=['#567654','#5e7e57','#66835d','#516e51','#708660'];

function baseLevel(art:SiteArt,block:Block) {
  const [x,z]=middle(block.outline);
  return art.floor(x,z)+.09;
}

function facade(art:SiteArt,block:Block,toward:MapPoint) {
  const [x,z]=middle(block.outline);
  return edgeFacing(walls(art,block.outline),toward[0]-x,toward[1]-z);
}

function facingYard(art:SiteArt,face:Wall,y:number,offset=0,t=.5) {
  const [x,,z]=face.point(t,y,offset);
  return yard(art,x,z,-Math.atan2(face.nx,face.nz));
}

export function* academicBlock(art:SiteArt,block:Block,style:Style,entrance?:Wall) {
  const base=baseLevel(art,block),top=base+block.height;
  const foot=Math.min(...exterior(block.outline).map(([x,z])=>art.floor(x,z)))-.085;
  art.prism(block.outline,foot,base+.19-foot,style.plinth,style.plinth,block.courts,'architectural');
  art.prism(block.outline,base+.18,block.height-.18,style.stone,style.roof,block.courts,'architectural');
  roofEdge(art,block.outline,top,style.trim,.067);
  for(const court of block.courts)roofEdge(art,court,top,style.trim,.043);
  for(const [edge,face] of [...walls(art,block.outline),...block.courts.flatMap(court=>walls(art,court,true))].entries()){
    if(face.length<.28)continue;
    face.ledge(0,1,base+.19,base+.23,.038,style.trim);
    face.ledge(0,1,top-.13,top-.093,.049,style.plinth);
    const bays=Math.max(1,Math.round(face.length/.42));
    const level=(block.height-.32)/style.rows;
    for(let row=0;row<style.rows;row++){
      if(row>0)face.ledge(0,1,base+.19+row*level,base+.22+row*level,.04,style.trim);
      for(let i=0;i<bays;i++){
        const t=(i+.5)/bays,left=(i+.17)/bays,right=(i+.83)/bays;
        const reserved=entrance&&face.nx*entrance.nx+face.nz*entrance.nz>.999&&
          Math.hypot(face.point(.5,0)[0]-entrance.point(.5,0)[0],face.point(.5,0)[2]-entrance.point(.5,0)[2])<.015;
        if(reserved&&Math.abs(t-.5)<Math.min(.49,.69/face.length))continue;
        const y=base+.265+row*level,high=y+level*.59;
        if(style.arches&&row===style.rows-1){
          doorOn(art,face,t,y,(right-left)*face.length,level*.71,style.trim,style.glass,'round');
        }else{
          face.panel(left,right,y-.018,high+.021,style.trim,'solid',.015);
          face.panel(left+.065/bays,right-.065/bays,y,high,style.glass,'glass',.025);
          face.panel(t-.031/bays,t+.031/bays,y,high,style.plinth,'solid',.032);
        }
        face.ledge(left-.022/bays,right+.022/bays,y-.028,y-.004,.056,style.trim);
        if(row===0&&(i+edge)%4===1)
          face.panel(left+.09/bays,right-.09/bays,y+.025,high-.021,'#d7a769','window-light',.036);
      }
    }
    yield;
  }
}

function* plants(art:SiteArt,trees:Survey['trees']) {
  for(const [i,[x,z,size]] of trees.entries()){
    const tint=canopy[i%canopy.length];
    const floor=art.floor(x,z);
    art.tree(x,z,size,tint);
    art.rock(x+.115,z-.108,size*.26,size*.38,floor+size*.55,tint,i*.79);
    if(i%16===15)yield;
  }
}

function paving(art:SiteArt,paths:Survey['paths']) {
  for(const [path,width] of paths){
    art.path(path,width+.067,.108,'#a79a81');
    art.path(path,width,.119,walkway);
  }
}

function edgeFence(art:SiteArt,line:Ring,iron=false) {
  for(const [i,b] of line.slice(1).entries()){
    const a=line[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const count=Math.ceil(length/(iron?.61:.78));
    const at=(t:number):MapPoint=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    const angle=-Math.atan2(b[1]-a[1],b[0]-a[0]);
    for(let j=0;j<count;j++){
      const p=at(j/count),q=at((j+1)/count),yp=art.floor(...p),yq=art.floor(...q);
      art.beam([p[0],yp+.073,p[1]],[q[0],yq+.073,q[1]],.136,'#ad9d83',.18);
      art.beam([p[0],yp+.165,p[1]],[q[0],yq+.165,q[1]],.156,'#c3b39a',.046);
      if(iron){
        for(const h of [.215,.382])art.beam([p[0],yp+h,p[1]],[q[0],yq+h,q[1]],.025,darkIron,.026);
        for(let k=1;k<=4;k++){
          const s=at((j+k/5)/count);
          art.box(...s,.018,.023,.205,art.floor(...s)+.183,darkIron,angle,'metal');
        }
      }
      art.box(...p,.158,.16,iron?.43:.23,yp-.02,'#c5b69f',angle);
    }
  }
  const end=line.at(-1)!;
  art.box(...end,.157,.157,iron?.42:.23,art.floor(...end)-.02,'#c5b69f');
}

function stair(art:SiteArt,q:Yard,base:number,width:number,run:number,start=.24) {
  const foot=q.at(0,start+run);
  const low=Math.min(base-.035,art.floor(...foot)+.087);
  wideSteps(art,q,0,start+run,width,base-low+.016,run,low,walkway,7);
  return foot;
}

function glassDoor(q:Yard,base:number,w:number,offset:number) {
  q.box(0,offset,w,.025,.36,base,'#495c57','glass');
  for(const m of [-.5,0,.5])q.box(m*w,offset+.014,.021,.021,.37,base,'#a6aa9b','metal');
  q.box(0,offset+.014,w+.015,.028,.025,base+.352,'#bcb6a2');
}

function* engineeringCollege(art:SiteArt) {
  const data=campus.engineering,[block]=data.blocks;
  // The portico faces the oval drive. Its opening is at the junction of the two quadrangles.
  const front=facade(art,block,[565.9,-23.09]);
  const base=baseLevel(art,block),q=yard(art,567.74,-21.43,2.392);
  yield* academicBlock(art,block,engineering,front);
  const frontWall=edgeFacing(walls(art,q.rectangle(0,0,2.30,.55)),-.68,-.73);
  q.box(0,0,2.30,.55,1.73,base-.01,engineering.stone,'architectural');
  doorOn(art,frontWall,.50,base+.125,1.67,1.43,engineering.trim,'#76665a','pointed');
  doorOn(art,frontWall,.50,base+.145,1.31,1.29,'#b99c7f','#74685a','pointed');
  for(const side of [-1,0,1]){
    const t=.5+side*.171;
    doorOn(art,frontWall,t,base+.75,.31,side===0?.58:.45,'#c5b39b','#53584d','round');
    for(let row=0;row<3;row++)for(const j of [-1,0,1]){
      const u=t+j*.031;
      frontWall.panel(u-.009,u+.009,base+.87+row*.064,base+.90+row*.064,'#a9967f','solid',.089);
    }
  }
  frontWall.panel(.279,.721,base+.189,base+.597,'#433d34','glass',.094);
  frontWall.ledge(.215,.785,base+.597,base+.65,.151,'#9d6555');
  frontWall.ledge(0,1,base+1.574,base+1.62,.08,'#9b6454');
  frontWall.ledge(0,1,base+1.699,base+1.764,.104,engineering.trim);
  word(frontWall,'COLLEGE OF ENGINEERING',.5,base+1.627,.019,'#5d4b3d');
  const foot=stair(art,q,base+.175,1.65,.58,.30);
  art.path([foot,[566.99,-22.08]],.54,.121,walkway);
  for(const side of [-1,1]){
    const [x,z]=q.at(side*.93,.46),y=art.floor(x,z);
    art.box(x,z,.19,.20,.22,y,'#bfb098',q.angle);
    art.rock(x,z,.18,.17,y+.218,canopy[2]);
    poleLight(art,...q.at(side*1.02,.86),.37);
    art.uplight(...q.at(side*.67,.46),2.35,8);
  }
  const roof=frame(block.outline);
  for(const side of [-1,1])for(let i=0;i<8;i++){
    const [x,z]=roof.at((i-3.5)*.48,side*(roof.d*.37));
    if(pointInPolygon(x,z,block.outline)&&!block.courts.some(court=>pointInPolygon(x,z,court)))
      art.box(x,z,.15,.32,.041,base+block.height+.011,'#b8ad95',roof.angle);
  }
  for(const court of block.courts){
    const f=frame(court);
    art.grade(court,.068,'#899369');
    art.path([...court,court[0]],.24,.083,walkway);
    art.path([f.at(-f.w*.35,0),f.at(f.w*.35,0)],.21,.086,'#b0a389');
    for(const side of [-1,1]){
      const p=f.at(side*f.w*.25,f.d*.22);
      art.tree(...p,.52,canopy[side>0?2:1],true);
    }
  }
  paving(art,data.paths);
  yield* plants(art,data.trees);
}

function* commerceCollege(art:SiteArt) {
  const data=campus.commerce,[primary,...annexes]=data.blocks;
  const face=facade(art,primary,[628.67,-118.89]);
  const y=baseLevel(art,primary);
  yield* academicBlock(art,primary,commerce,face);
  for(const block of annexes)yield* academicBlock(art,block,{...commerce,rows:block.height>.8?2:1});
  const q=facingYard(art,face,y,.04);
  const bays=Math.max(3,Math.round(face.length/.43));
  const module=face.length/bays;
  for(let i=0;i<bays;i++){
    const t=(i+.5)/bays;
    doorOn(art,face,t,y+.24,module*.88,.82,'#e0cfad','#a79b82','round');
    if(Math.abs(t-.5)>.10){
      for(const low of [y+.33,y+.65]){
        face.panel(t-.26/bays,t+.26/bays,low,low+.185,commerce.glass,'glass',.073);
        face.panel(t-.03/bays,t+.03/bays,low,low+.185,commerce.trim,'solid',.076);
      }
      const [x,,z]=face.point(t,y,.104);
      art.box(x,z,.16,.092,.073,y+.282,'#c1baab',q.angle);
    }
  }
  q.box(0,.215,1.36,.46,.079,y+.61,commerce.trim);
  q.box(0,.444,1.37,.041,.077,y+.615,'#516a87');
  const sign=edgeFacing(walls(art,q.rectangle(0,.444,1.37,.041)),face.nx,face.nz);
  word(sign,'COMMERCE & MANAGEMENT',.5,y+.636,.012,'#f3ead6');
  for(const side of [-1,1]){
    flutedColumn(art,...q.at(side*.58,.39),y+.028,.58,.059,commerce.stone);
    for(let i=0;i<7;i++){
      const [x,z]=q.at(side*(.49+i*.193),.78),ground=art.floor(x,z);
      art.cylinder(x,z,.060,.078,ground+.105,'#9b6e54',8,.078);
      art.rock(x,z,.10,.085,ground+.176,canopy[i%canopy.length],i);
    }
  }
  glassDoor(q,y+.20,.52,.084);
  const foot=stair(art,q,y+.204,1.02,.38,.36);
  art.path([foot,[628.72,-119.1]],.45,.125,walkway);
  const entry=yard(art,626.85,-118.62,.23),level=entry.grade(0,0);
  for(const side of [-1,1]){
    entry.box(side*.54,0,.16,.17,.59,level-.024,'#bf997d');
    entry.box(side*.54,-.09,.104,.023,.37,level+.095,'#5b554d');
    entry.box(side*.54,0,.21,.22,.043,level+.55,commerce.trim);
  }
  entry.box(0,0,1.24,.17,.143,level+.547,'#4d514c');
  edgeFence(art,[[625.04,-118.58],[626.26,-118.72]],true);
  edgeFence(art,[[627.57,-118.58],[628.53,-118.56],[629.41,-118.55]],true);
  paving(art,data.paths);
  yield* plants(art,data.trees);
}

function* scienceCollege(art:SiteArt) {
  const data=campus.science,[principal,...departments]=data.blocks;
  const front=facade(art,principal,[681.94,-159.63]);
  yield* academicBlock(art,principal,science,front);
  for(const [i,block] of departments.entries())
    yield* academicBlock(art,block,i===5?{...science,rows:3,plinth:'#978571'}:i===4?{...science,arches:true}:science);
  const y=baseLevel(art,principal),q=facingYard(art,front,y,.032);
  q.box(0,.35,1.68,.65,.135,y+.61,'#d3c29f');
  q.box(0,.681,1.58,.033,.084,y+.636,'#5b6665');
  const plaque=edgeFacing(walls(art,q.rectangle(0,.68,1.57,.04)),front.nx,front.nz);
  word(plaque,'UNIVERSITY COLLEGE OF SCIENCE',.5,y+.668,.012,'#ece4d0');
  for(const side of [-1,1]){
    q.box(side*.715,.53,.123,.127,.58,y+.043,science.trim);
    q.box(side*.73,.54,.148,.15,.047,y+.017,science.plinth);
  }
  glassDoor(q,y+.197,.73,.10);
  const foot=stair(art,q,y+.196,1.14,.38,.47);
  art.path([foot,[681.96,-159.64]],.47,.116,walkway);
  const beds=[q.rectangle(-1.39,.77,1.10,.77),q.rectangle(1.37,.74,1.06,.76)];
  for(const [i,bed] of beds.entries()){
    art.grade(bed,.088,'#82915f');
    edgeFence(art,[bed[3],bed[2]],true);
    for(const [j,[x,z]] of bed.entries())
      art.rock(x,z,.12,.14,art.floor(x,z)+.076,canopy[(i+j)%canopy.length],j);
  }
  paving(art,data.paths);
  yield* plants(art,data.trees);
}

function* tagoreAuditorium(art:SiteArt) {
  const data=campus.tagore,[hall,...support]=data.blocks;
  yield* academicBlock(art,hall,tagore);
  for(const block of support)yield* academicBlock(art,block,tagore);
  const f=frame(hall.outline),top=baseLevel(art,hall)+hall.height;
  const roof=yard(art,f.x,f.z,-f.angle);
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const u=side*(.42+i*.43);
    const start=roof.point(u,-f.d*.31,top+.02),peak=roof.point(u+.18,0,top+.12),end=roof.point(u,f.d*.31,top+.02);
    art.beam(start,peak,.065,'#b7ae97',.08);
    art.beam(peak,end,.065,'#b7ae97',.08);
  }
  // The west-facing arched hood overlaps the low lobby and opens to the curved drive.
  const doorFace=facade(art,support[1],[700.59,-111.72]);
  const q=facingYard(art,doorFace,0,.086),base=baseLevel(art,support[1])+.08;
  const hallEntrance=yard(art,...q.at(0,.25),q.turn);
  openArch(art,hallEntrance,1.39,.98,base,.76,.91,.36,'#925951','#ad7268');
  glassDoor(q,base,.84,.06);
  q.box(0,.44,1.48,.042,.106,base+.818,'#b59e88');
  const board=edgeFacing(walls(art,q.rectangle(0,.44,1.46,.043)),doorFace.nx,doorFace.nz);
  word(board,'TAGORE AUDITORIUM',.5,base+.861,.017,'#594a41');
  q.box(0,.20,.83,.031,.039,base+.524,'#d7b683','lamp');
  const foot=stair(art,q,base,1.19,.28,.46);
  art.path([foot,[700.69,-111.58]],.50,.123,walkway);
  const entry:Ring=[[699.76,-111.45],[700.52,-111.48],[700.85,-111.67],[701.00,-111.11],[700.83,-110.65],[700.11,-110.71]];
  art.grade(entry,.105,'#b8a88d');
  for(const [x,z] of [[699.73,-112.05],[700.17,-113.11],[700.54,-110.91],[702.01,-109.31]])
    poleLight(art,x,z,.46);
  for(const [x,z] of [[698.74,-111.9],[700.34,-110.77]]){
    const trim=oval(x,z,.20,.148,13);
    art.grade(trim,.092,'#82936b');
    art.path([...trim,trim[0]],.04,.101,'#d1bfa1');
  }
  edgeFence(art,[[700.88,-110.51],[701.86,-109.0],[704.83,-107.48],[707.18,-108.01]],false);
  paving(art,data.paths);
  yield* plants(art,data.trees);
}

export function* artsForecourt(art:SiteArt) {
  const data=campus.arts;
  for(const [x,z] of [[651.94,-150.09],[652.40,-149.30],[652.85,-148.53],[653.29,-147.73],
    [656.44,-152.59],[656.92,-151.76],[657.40,-150.92],[657.88,-150.10]]){
    art.tree(x,z,.70,'#648059',true);
    art.cylinder(x,z,.125,.047,art.floor(x,z)+.079,'#cbbd9f',12);
  }
  for(const [x,z] of [[653.22,-151.29],[658.25,-153.73],[659.10,-147.50],[655.97,-143.78]]){
    poleLight(art,x,z,.45);
    art.box(x+.05,z,.105,.09,.057,art.floor(x,z)+.08,'#c8baa0');
  }
  edgeFence(art,[[648.93,-147.72],[650.18,-145.99],[652.17,-144.30],[652.90,-143.63]]);
  edgeFence(art,[[657.64,-143.92],[658.76,-143.62],[659.72,-143.38]]);
  paving(art,data.paths);
  for(const [x,z] of [[649.93,-151.01],[652.1,-152.4],[655.34,-153.75],[658.01,-155.28]])
    art.uplight(x,z,3.8,14);
  for(const line of data.paths) {
    const path=line[0];
    for(const [x,z] of [path[0],path.at(-1)!])poleLight(art,x+.26,z,.38);
  }
  yield* plants(art,data.trees);
}

function* southGate(art:SiteArt) {
  // The NCC Gate spans both carriageways of the divided entrance beyond the junction.
  const q=yard(art,548.94,-10.62,.81),base=q.grade(0,0);
  const columnTop=base+.92;
  for(const side of [-1,1]){
    const [x,z]=q.at(side*1.24,0),y=art.floor(x,z);
    q.box(side*1.24,0,.34,.306,columnTop-y+.088,y-.040,'#ddd5bc','lime-plaster');
    q.box(side*1.24,0,.391,.352,.071,y-.022,'#bcac90');
    for(const d of [-1,1]){
      const [a,b]=q.at(side*1.24,d*.156);
      art.arch(a,b,y+.36,.202,.247,q.angle,'#aba475',true);
      const [u,v]=q.at(side*1.24,d*.164);
      art.arch(u,v,y+.384,.165,.192,q.angle,'#d7cdb2',true);
    }
    art.uplight(x,z,1.65,5.8);
  }
  q.box(0,0,2.86,.34,.14,columnTop,'#d6cdb4','lime-plaster');
  q.box(0,0,2.91,.37,.052,columnTop+.139,'#cac1a0');
  q.box(0,0,2.84,.30,.039,columnTop+.205,'#d7cfb5');
  for(let i=0;i<13;i++){
    const u=(i-6)*.215;
    q.box(u,0,.041,.3,.10,columnTop+.172,'#d9d0b5');
    if(i%2===0)q.box(u,0,.051,.306,.035,columnTop+.255,'#dfd5bc');
  }
  const face=edgeFacing(walls(art,q.rectangle(0,0,2.65,.344)),-.73,.68);
  word(face,'OSMANIA UNIVERSITY',.5,columnTop+.036,.022,'#6d6650');
  const booth=yard(art,551.92,-12.19,-.69),low=booth.grade(0,0);
  booth.box(0,0,.37,.39,.33,low,'#d3c6ae');
  booth.box(0,0,.45,.46,.055,low+.325,'#b3a78e');
  booth.box(0,.201,.27,.017,.151,low+.155,'#5e706b','glass');
  edgeFence(art,[q.at(-1.24,0),[547.30,-11.75],[546.91,-11.95]],true);
  edgeFence(art,[[546.24,-12.33],[545.88,-12.62]],true);
  edgeFence(art,[q.at(1.24,0),[550.22,-9.64]],true);
  yield* plants(art,campus.gates.trees.filter(([x])=>x<600));
}

function* northGate(art:SiteArt) {
  const q=yard(art,682.20,-222.32,-.45);
  for(const side of [-1,1]){
    const [x,z]=q.at(side*.79,0),y=art.floor(x,z);
    q.box(side*.79,0,.25,.26,.61,y-.051,'#c9bea3','architectural');
    q.box(side*.79,0,.30,.30,.049,y+.541,'#d6c9ab');
    art.cylinder(x,z,.048,.076,y+.59,'#bdad8f',10,.017);
    poleLight(art,...q.at(side*.89,.70),.56);
  }
  edgeFence(art,[q.at(-.79,0),[681.24,-221.77],[680.73,-220.67],[679.41,-220.10]],true);
  edgeFence(art,[q.at(.79,0),[683.79,-222.98],[684.27,-223.53],[685.05,-223.75]],true);
  yield* plants(art,campus.gates.trees.filter(([x])=>x>600));
}

export const osmaniaExpansionBuilders={
  'ou:engineering':engineeringCollege,
  'ou:commerce':commerceCollege,
  'ou:science':scienceCollege,
  'ou:tagore':tagoreAuditorium,
  'ou:arts':artsForecourt,
  'ou:south-gate':southGate,
  'ou:north-gate':northGate,
};

