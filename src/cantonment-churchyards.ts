import { courtPaving, gardenTree, plantedBed, shrub, stoneWalk } from './alwal-scenery';
import { yard, type Yard } from './heritage-district-kit';
import { edgeFacing, walls, word } from './hitec-facade';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const wallRed='#a45444',cap='#d5cebc',plaster='#e1ddcd',iron='#55433a';

export const saintsWalk:Ring=[[535.94,-780.10],[536.84,-779.98],[537.66,-779.61],[538.66,-779.49],[539.82,-779.48]];
export const wesleyWalk:Ring=[[525.73,-821.43],[526.46,-821.37],[527.08,-821.46],[527.77,-821.55],[528.48,-821.55]];

export const saintsBoundary:Ring[]=[
  [[545.57,-781.76],[539.91,-781.94],[537.24,-782.54],[536.12,-782.46],
    [534.65,-781.34],[535.05,-780.87],[535.57,-780.52]],
  [[536.31,-779.68],[537.44,-778.47],[538.84,-776.96],[540.96,-774.84],[545.27,-774.63],
    [545.90,-775.12],[545.92,-781.03],[545.57,-781.76]],
];
export const wesleyBoundary:Ring[]=[
  [[531.24,-823.48],[528.01,-823.67],[526.08,-823.62],[525.71,-823.40],[525.72,-822.64],[525.69,-821.94]],
  [[525.84,-820.94],[526.12,-819.96],[526.6,-819.56],[528.24,-819.43],[530.48,-819.44],
    [531.55,-819.65],[532.07,-820.03]],
];

function pier(art:SiteArt,x:number,z:number,width:number,height:number,turn:number,tone:string) {
  const s=yard(art,x,z,turn),y=art.floor(x,z);
  s.box(0,0,width*1.25,width*1.22,.043,y-.02,tone);
  s.box(0,0,width,width,height,y,tone);
  s.box(0,0,width*1.23,width*1.23,.035,y+height,cap);
  s.box(0,0,width*1.06,width*1.06,.024,y+height+.035,plaster);
}

function boundary(art:SiteArt,path:Ring,kind:'saints'|'wesley') {
  const red=kind==='saints',h=red?.13:.17,depth=.049;
  for(let n=1;n<path.length;n++){
    const [x,z]=path[n-1],[a,b]=path[n];
    const dx=a-x,dz=b-z,length=Math.hypot(dx,dz),turn=Math.atan2(dz,dx);
    const sections=Math.max(1,Math.round(length/(red?.84:1.25)));
    const at=(t:number,offset=0):Point3=>{
      const u=x+dx*t,v=z+dz*t;
      return [u,art.floor(u,v)+offset,v];
    };
    for(let j=0;j<sections;j++){
      const l=j/sections,r=(j+1)/sections;
      art.beam(at(l,h*.46),at(r,h*.46),h,red?wallRed:'#c2bbac',depth);
      art.beam(at(l,h),at(r,h),.023,red?'#be7764':'#9d9a8b',depth+.027);
      if(red)art.beam(at(l,h-.032),at(r,h-.032),.014,'#e2d4bd',depth+.014);
      const [u,,v]=at(l);
      pier(art,u,v,red?.104:.10,h+.039,turn,red?plaster:'#d0c9b9');
    }
    if(n===path.length-1)pier(art,a,b,.112,h+.045,turn,plaster);
  }
}

function fixture(art:SiteArt,x:number,z:number,h:number,style:'path'|'gate') {
  const base=art.floor(x,z),r=style==='gate'?.040:.032,tone='#555650';
  if(style==='path'){
    art.cylinder(x,z,.048,.03,base,'#878173',8);
    art.cylinder(x,z,.011,h,base,tone,7,.008);
  }else art.box(x,z,.071,.07,.025,base+h-.034,tone);
  art.cylinder(x,z,r,.012,base+h-.07,tone,8);
  art.box(x,z,r*1.35,r*1.35,.048,base+h-.058,'#e1c593',0,'lamp');
  art.cylinder(x,z,r*1.3,.029,base+h-.015,tone,8,.004);
  art.glow(x,z,base+h-.023,style==='path'?1.55:1.77,style==='path'?2.0:2.6);
}

function raisedBed(art:SiteArt,x:number,z:number,w:number,d:number,angle:number,seed:number) {
  const s=yard(art,x,z,angle),outline=s.rectangle(0,0,w,d);
  art.grade(outline,.049,'#766d51');
  const closed=[...outline,outline[0]];
  for(let i=1;i<closed.length;i++){
    const [a,b]=closed[i-1],[c,d]=closed[i];
    art.beam([a,art.floor(a,b)+.058,b],[c,art.floor(c,d)+.058,d],.082,wallRed,.07);
  }
  const n=Math.max(2,Math.ceil(w/.31));
  for(let i=0;i<n;i++){
    const [a,b]=s.at(w*((i+.5)/n-.5),d*(i%2-.5)*.42);
    shrub(art,a,b,Math.min(.16,d*.33),seed+i,i%3===0);
  }
}

function pots(art:SiteArt,s:Yard,positions:readonly MapPoint[],seed:number) {
  for(const [i,[u,v]] of positions.entries()){
    const [x,z]=s.at(u,v),y=art.floor(x,z)+.042;
    art.cylinder(x,z,.043,.092,y,'#aa6650',10,.059);
    art.cylinder(x,z,.063,.014,y+.086,'#b77a56',10);
    art.rock(x,z,.082,.13,y+.086,i%2?'#788f58':'#5f7e54',seed+i);
  }
}

function bench(art:SiteArt,s:Yard,u:number,v:number) {
  const y=s.grade(u,v)+.04;
  for(const side of [-.18,.18])s.box(u+side,v,.033,.13,.10,y,'#b7ac99');
  for(let i=0;i<3;i++)s.box(u,v+(i-1)*.04,.46,.032,.025,y+.10,'#955b49');
  for(let i=0;i<2;i++)s.box(u,v-.077,.46,.026,.032,y+.166+i*.045,'#955b49');
}

function saintsGate(art:SiteArt) {
  const s=yard(art,535.94,-780.10,.82);
  for(const side of [-1,1]){
    const [x,z]=s.at(side*.49,0);
    pier(art,x,z,.175,.265,s.turn,plaster);
    fixture(art,x,z,.368,'gate');
    const leaf=yard(art,...s.at(side*.47,0),s.turn+side*1.03);
    const base=leaf.grade(0,0);
    const bar=(u:number,v:number,h:number)=>leaf.point(u,v,base+h);
    const end=-side*.408;
    for(let j=0;j<5;j++)art.beam(bar(0,0,.043+j*.037),bar(end,0,.043+j*.037),.012,'#94604c');
    for(const u of [0,end])art.beam(bar(u,0,.03),bar(u,0,.213),.018,'#794b3d');
    art.beam(bar(0,0,.037),bar(end,0,.204),.012,'#794b3d');
  }
}

function wesleyGate(art:SiteArt) {
  const s=yard(art,525.75,-821.43,1.44),y=s.grade(0,0);
  const gold='#ae9565',dark='#393939';
  for(const side of [-1,1]){
    const [x,z]=s.at(side*.525,0);
    pier(art,x,z,.184,.265,s.turn,plaster);
    s.box(side*.518,0,.027,.028,.29,y+.26,dark);
  }
  for(let i=0;i<=26;i++){
    const u=(i/26-.5)*.88;
    s.box(u,0,.012,.015,.284+.095*(1-(u/.45)**2),y+.02,gold);
    if(i>0){
      const a=(i-1)*.88/26-.44,top=(x:number)=>y+.304+.095*(1-(x/.45)**2);
      art.beam(s.point(a,0,top(a)),s.point(u,0,top(u)),.018,gold);
    }
  }
  for(const h of [.055,.204,.256])s.box(0,0,.90,.023,.017,y+h,gold);
  for(let i=0;i<15;i++){
    const u=(i-7)*.055;
    for(let j=0;j<8;j++){
      const from=j*Math.PI/4,to=(j+1)*Math.PI/4,r=.023;
      art.beam(s.point(u+r*Math.cos(from),.012,y+.23+r*Math.sin(from)),
        s.point(u+r*Math.cos(to),.012,y+.23+r*Math.sin(to)),.008,gold);
    }
  }
  const board=s.rectangle(0,0,1.27,.046);
  art.prism(board,y+.532,.154,dark,'#52514b');
  const front=edgeFacing(walls(art,board),-1,0);
  word(front,'GARRISON WESLEY CHURCH',.50,y+.603,.0114,'#e7ddc5');
  word(front,'CSI  1881',.50,y+.554,.0067,'#c9bfab');
  fixture(art,...s.at(-.54,-.09),.448,'gate');
  fixture(art,...s.at(.55,-.09),.448,'gate');
}

export function* allSaintsYard(art:SiteArt) {
  art.grade([[535.61,-780.46],[537.35,-781.96],[545.54,-781.87],[545.91,-775.10],
    [545.23,-774.69],[540.99,-774.94],[538.53,-777.51]],.027,'#a28a6c');
  art.grade([[536.30,-779.99],[537.04,-780.31],[539.96,-780.25],[540.21,-778.70],[538.51,-778.56],[537.21,-779.12]],.035,'#aea695');
  art.grade([[534.95,-780.27],[535.63,-780.51],[536.37,-779.67],[535.58,-779.53]],.042,'#a49b8b');
  art.grade([[537.30,-780.88],[538.83,-781.48],[540.20,-781.32],[539.95,-780.55],[538.68,-780.51]],.031,'#8a8d64');
  art.grade([[540.54,-777.66],[543.43,-777.86],[545.22,-777.22],[545.45,-775.90],
    [544.40,-775.38],[541.63,-775.60],[540.31,-776.35]],.031,'#8b8860');
  art.grade([[543.57,-781.18],[544.74,-781.52],[545.45,-781.30],[545.45,-780.49],[544.39,-780.49]],.031,'#8a815f');
  stoneWalk(art,saintsWalk,.65,true);
  courtPaving(art,539.35,-779.48,1.23,2.14,.015,'#beb2a1',.051);
  courtPaving(art,541.97,-778.28,3.46,.50,-.024,'#c3b8a5',.051);
  art.path([[540.27,-777.96],[542.90,-777.91],[544.78,-778.27],[545.09,-779.39],[545.05,-780.58]],.33,.057,'#bab09f');
  for(const path of saintsBoundary){boundary(art,path,'saints');yield;}
  saintsGate(art);
  const beds=[[537.97,-779.01,1.04,.32,.04],[539.43,-778.20,1.14,.45,.46],[541.63,-777.51,2.32,.39,.05],
    [543.89,-777.61,1.35,.37,-.21],[539.21,-781.33,2.19,.50,.17],[543.31,-780.83,1.64,.39,.06]] as const;
  for(const [i,[x,z,w,d,a]] of beds.entries())raisedBed(art,x,z,w,d,a,65+i*14);
  const treeRing=oval(538.65,-778.03,.35,.29,18);
  art.grade(treeRing,.053,'#877159');
  const center=art.floor(538.65,-778.03);
  art.prism(treeRing,center+.03,.08,wallRed,'#a8795d',[oval(538.65,-778.03,.28,.217,18)]);
  gardenTree(art,538.65,-778.03,1.25,28);
  for(const [i,[x,z,h]] of [[536.91,-781.02,1.17],[538.75,-781.35,1.29],[541.46,-776.08,1.25],
    [544.78,-776.14,1.41],[545.24,-777.16,1.31],[544.88,-780.86,1.24],[542.74,-781.43,1.42]].entries())
    gardenTree(art,x,z,h,i+86,i===4?'palm':'shade');
  for(const [i,[x,z]] of ([[538.75,-780.47],[537.21,-779.56],[539.43,-778.39],
    [541.80,-777.55],[543.75,-777.64],[544.97,-779.82]] as Ring).entries())fixture(art,x,z,i<2?.39:.48,'path');
  bench(art,yard(art,539.42,-780.80,.16),0,0);
  bench(art,yard(art,542.69,-777.26,Math.PI+.06),0,0);
  const porch=yard(art,539.65,-779.47,Math.PI/2);
  pots(art,porch,[[-.91,-.22],[-.75,-.26],[-.53,-.15],[.53,-.15],[.75,-.26],[.91,-.22]],31);
}

export function* wesleyYard(art:SiteArt) {
  art.grade([[525.59,-821.91],[526.55,-822.30],[528.91,-822.58],[531.45,-822.72],
    [532.29,-822.02],[531.98,-820.23],[530.47,-819.69],[527.11,-819.54],[525.86,-820.89]],.025,'#ad9170');
  art.grade([[525.31,-821.82],[525.71,-821.91],[525.89,-821.03],[525.43,-820.99]],.043,'#b4a58c');
  art.path(wesleyWalk,.69,.047,'#b9ad96');
  courtPaving(art,528.61,-821.54,.62,1.37,.06,'#aaa294',.052);
  art.path([[528.79,-821.86],[529.27,-822.18],[529.9,-822.12],[530.6,-822.24],[531.35,-822.27]],.24,.051,'#b5a487');
  for(const path of wesleyBoundary)boundary(art,path,'wesley');
  wesleyGate(art);
  yield;
  raisedBed(art,527.32,-822.03,1.45,.32,-.11,76);
  raisedBed(art,527.42,-820.64,1.18,.36,.13,47);
  raisedBed(art,530.37,-820.20,1.05,.29,.07,52);
  const yardEdge=[[526.03,-822.65],[526.71,-823.1],[528.01,-823.04],[530.68,-823.14],[531.3,-820.06]] as Ring;
  for(const [i,[x,z]] of yardEdge.entries()){
    gardenTree(art,x,z,.99+(i%3)*.21,123+i,i===3?'palm':'shade');
    if(i%2===0)plantedBed(art,x+.15,z+.12,.24,.17,48+i);
  }
  for(const [i,[x,z]] of ([[526.74,-821.9],[527.65,-820.84],[528.39,-822.02],[529.22,-820.67],
    [531.51,-821.81]] as Ring).entries())fixture(art,x,z,.40+i%2*.08,'path');
  bench(art,yard(art,527.30,-820.38,.08),0,0);
  pots(art,yard(art,528.62,-821.52,Math.PI/2),[[-.51,.05],[.53,.03],[-.55,-.25],[.62,-.35]],63);
}

