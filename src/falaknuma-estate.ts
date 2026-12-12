import { poleLight, roofEdge, walls } from './hitec-facade';
import { flutedColumn, yard } from './heritage-district-kit';
import { parkedCar } from './saidabad-art';
import { frame, middle, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import data from './falaknuma-estate-survey.json';

type Area={p:Ring;holes:Ring[]};
export const estate=data as unknown as {
  core:Ring;serviceCourt:Ring;poolCourt:Ring;arrival:Area;pools:Area[];rooms:(Area&{h:number})[];
  trees:[number,number,number,number][];rocks:[number,number,number][];parking:Area;
};

const white='#e6e1d4',stone='#c6c0b1',shadow='#777a72',iron='#606c65',brass='#b3985f';
const garden=['#4e7250','#648151','#748854','#586f49'];

function rail(art:SiteArt,a:Point3,b:Point3,h=.143,paint=white) {
  const length=Math.hypot(b[0]-a[0],b[2]-a[2]);
  if(length<.025)return;
  const at=(t:number,lift:number):Point3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+lift,a[2]+(b[2]-a[2])*t];
  art.beam(at(0,0),at(1,0),.053,stone);
  art.beam(at(0,h),at(1,h),.037,paint);
  const n=Math.max(2,Math.round(length/.100));
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,[x,y,z]=at(t,.015);
    art.cylinder(x,z,.014,h-.024,y,paint,6,.019);
  }
}

function terraceLamp(art:SiteArt,x:number,z:number,y:number,range:number) {
  art.cylinder(x,z,.079,.031,y,stone,12);
  art.cylinder(x,z,.023,.37,y+.032,iron,10,.013);
  art.cylinder(x,z,.04,.041,y+.373,stone,10);
  for(const [u,v,h] of [[0,0,.55],[-.085,.015,.467],[.085,-.015,.467],[.025,.074,.478],[-.025,-.074,.478]]){
    art.beam([x,y+.358,z],[x+u,y+h-.041,z+v],.012,iron);
    art.profile(x+u,z+v,y+h-.034,[[0,0],[.026,0],[.035,.02],[.036,.04],[.022,.056],[0,.061]],'#edddaf',9,'lamp');
  }
  art.glow(x,z,y+.52,range,5.6);
}

export function *palaceArrival(art:SiteArt,x:number,z:number,y:number) {
  const plaza=estate.arrival;
  art.grade(plaza.p,.128,'#c9c0ac',plaza.holes);
  art.path([[26.90,810.81],[26.90,812.94],[26.90,815.10]],.77,.145,'#d1c8b6');
  const q=yard(art,x,z,.007),stepZ=-.14;
  const upper=y+.62;
  for(const side of [-1,1]){
    const outside=q.at(side*2.57,stepZ),ground=art.floor(...outside)+.139;
    const lowest=Math.min(ground,upper-.20);
    const width=2.01,steps=18;
    for(let i=0;i<steps;i++){
      const u=side*(2.62-(i+.5)*width/steps);
      const foot=Math.min(q.grade(u,stepZ-.39),q.grade(u,stepZ+.36))-.033;
      const deck=lowest+(upper-lowest)*(i+1)/steps;
      if(deck>foot)q.box(u,stepZ,width/steps+.006,.75,deck-foot,foot,i%2===0?'#c9c4b8':'#d4cfc1');
    }
    for(const v of [stepZ-.375,stepZ+.375]){
      const a=q.point(side*2.63,v,lowest),b=q.point(side*.61,v,upper);
      rail(art,a,b,.15);
    }
    terraceLamp(art,...q.at(side*2.66,-.35),lowest,2.08);
    const wing=(t:number,h:number):Point3=>q.point(side*(2.12+t*1.81),.50-1.48*Math.sin(t*Math.PI*.5),h);
    const wingBack=(t:number,h:number):Point3=>q.point(side*(2.12+t*1.81),.83-1.34*Math.sin(t*Math.PI*.5),h);
    for(let i=0;i<10;i++){
      const a=i/10,b=(i+1)/10;
      art.surface([wing(a,y-.085),wing(b,y-.085),wing(b,y+.60),wing(a,y+.60)],'#c4c6bc');
      art.surface([wing(a,y+.60),wing(b,y+.60),wingBack(b,y+.60),wingBack(a,y+.60)],stone);
      art.beam(wing(a,y+.63),wing(b,y+.63),.058,white);
      art.beam(wing(a,y+.43),wing(b,y+.43),.025,'#d1cec1');
      rail(art,wing(a,y+.64),wing(b,y+.64),.106);
      if(i%3===1){
        const [u,v,d]=wing((a+b)*.5,y+.10);
        art.arch(u,v,d-.018,.23,.29,Math.atan2(d-wing(b,y)[2],wing(b,y)[0]-u),white,false);
      }
    }
    const [towerX,towerZ]=q.at(side*3.80,-.80);
    const roof=y+1.67;
    q.box(side*3.8,-.80,.62,.70,.08,roof,white);
    q.box(side*3.8,-.70,.57,.48,.85,y-.051,'#b9bdb2');
    for(const u of [side*3.58,side*4.02]){
      const [a,b]=q.at(u,-1.14);
      flutedColumn(art,a,b,y+.69,.98,.048,white,stone);
    }
    art.glow(towerX,towerZ,y+.67,2.8,5);
    yield;
  }

  q.box(0,.21,1.26,.99,.114,upper-.107,stone);
  const [doorX,doorZ]=q.at(0,.699);
  art.arch(doorX,doorZ,y+.035,.64,.49,-q.turn,stone,false);
  art.arch(doorX,doorZ-.016,y+.050,.49,.415,-q.turn,shadow,false);
  q.box(0,.71,4.55,.73,.095,upper-.027,white);
  q.box(0,.71,4.55,.74,.102,y+1.365,white);
  q.box(0,.71,4.76,.83,.11,y+2.068,white);
  q.box(0,1.08,4.33,.132,.61,y+.662,'#7f857c');
  q.box(0,1.08,4.32,.128,.55,y+1.483,'#92998e');
  for(const [story,start,height] of [[0,upper+.035,.683],[1,y+1.465,.59]]){
    for(let i=0;i<8;i++){
      const u=(i-3.5)*.58,[a,b]=q.at(u,.385);
      flutedColumn(art,a,b,start,height,.056,white,'#d2cec0');
      if(i>0){
        const left=u-.58;
        rail(art,q.point(left+.06,.34,start),q.point(u-.06,.34,start),.128,story?'#c8c6b7':iron);
      }
      if(i%2===1){
        const [u1,v1]=q.at(u-.28,1.003);
        art.arch(u1,v1,start+.078,.25,height*.63,-q.turn,'#8c9180',false,'glass');
        const [litX,litZ]=q.at(u-.28,.989);
        art.arch(litX,litZ,start+.091,.202,height*.53,-q.turn,'#edcf93',false,'window-light');
      }
    }
  }
  const apex=q.point(0,.26,y+2.80);
  const front:Point3[]=[q.point(-2.10,.26,y+2.175),q.point(2.10,.26,y+2.175),apex];
  art.surface(front,'#d1d0c4');
  for(const p of front.slice(0,2))art.beam(p,apex,.071,white);
  art.beam(front[0],front[1],.069,white);
  const rear=q.point(0,1.45,y+2.80);
  for(const side of [-1,1]){
    const a=q.point(side*2.10,.26,y+2.175),b=q.point(side*2.10,1.45,y+2.175);
    art.surface([a,b,rear,apex],'#989f96');
  }
  const [j,k]=q.at(0,.222);
  art.profile(j,k,y+2.76,[[.067,0],[.05,.06],[.039,.13],[.023,.20],[0,.238]],brass,12,'gold');
  const crest=q.at(0,.232);
  art.box(...crest,.27,.052,.123,y+2.34,brass,0,'gold');
  const outer=yard(art,x,812.94,.007);
  const pad=outer.grade(0,0)+.121;
  for(const side of [-1,1]){
    outer.box(side*1.99,0,3.07,.57,.18,pad,'#95997c');
    outer.box(side*1.99,-.24,3.10,.095,.098,pad+.14,white);
    rail(art,outer.point(side*.44,-.26,pad+.23),outer.point(side*3.52,-.26,pad+.23),.115);
    for(let n=0;n<5;n++){
      const [a,b]=outer.at(side*(.72+n*.57),.03);
      art.tree(a,b,.28,'#5d794b',false,'canopy');
    }
  }
  for(const u of [-1.88,-.85,.85,1.88]){
    const [a,b]=q.at(u,.194);
    art.box(a,b,.055,.044,.033,upper+.023,'#e8d3a6',0,'lamp');
    art.glow(a,b,y+1.13,4.15,10.3);
  }
  yield;
}

function clippedHedge(art:SiteArt,p:Ring) {
  for(const [i,[x,z]] of p.entries()){
    const [u,v]=p[(i+1)%p.length],len=Math.hypot(u-x,v-z);
    const n=Math.max(1,Math.ceil(len/.22));
    for(let j=0;j<n;j++){
      const a=x+(u-x)*(j+.50)/n,b=z+(v-z)*(j+.50)/n;
      art.box(a,b,len/n+.012,.092,.085,art.floor(a,b)+.124,garden[(i+j%2)%garden.length],-Math.atan2(v-z,u-x));
    }
  }
}

function basin(art:SiteArt,x:number,z:number,r:number) {
  const y=art.floor(x,z)+.145;
  art.cylinder(x,z,r,.082,y,'#b3b2a0',28);
  art.cylinder(x,z,r*.86,.027,y+.075,'#73a1a0',28);
  art.cylinder(x,z,.047,.11,y+.088,stone,12,.024);
  art.cylinder(x,z,.084,.025,y+.176,stone,12);
  art.glow(x,z,y+.2,1.65,3.25);
}

export function *palacePalmCourt(art:SiteArt,court:Ring) {
  const west=(z:number)=>25.00-.018*(z-821.65);
  const east=(z:number)=>28.25-.020*(z-821.65);
  const axis=(z:number)=>(west(z)+east(z))*.5;
  art.grade(court,.132,'#c3baaa');
  art.path([[axis(821.56),821.56],[axis(831.47),831.47]],.35,.168,'#d9d0ba');
  art.path([[west(826.48),826.48],[east(826.48),826.48]],.29,.169,'#d8cdb9');
  for(const [lo,hi] of [[821.86,826.14],[826.80,831.21]]){
    for(const side of [-1,1]){
      const at=(z:number)=>axis(z)+side*.31,edge=side<0?west:east;
      const bed:Ring=[[at(lo),lo],[edge(lo)+side*-.12,lo],[edge(hi)+side*-.12,hi],[at(hi),hi]];
      art.grade(bed,.152,side<0?'#859961':'#8f9d68');
      clippedHedge(art,bed);
      const x=(at(lo)+edge(lo))/2,z=(lo+hi)/2;
      basin(art,x,z,.20);
      for(const v of [lo+.56,hi-.52]){
        const u=(at(v)+edge(v))/2;
        art.tree(u,v,1.22,garden[1],true,'canopy');
        art.box(u+side*.17,v,.046,.048,.053,art.floor(u,v)+.17,'#dbc89b',0,'lamp');
      }
      yield;
    }
  }
  terraceLamp(art,axis(825.98),825.98,art.floor(axis(825.98),825.98)+.16,2.3);
  terraceLamp(art,axis(826.99),826.99,art.floor(axis(826.99),826.99)+.16,2.3);
}

export function *palaceTerraces(art:SiteArt,formal:Ring,lower:Ring) {
  art.grade(formal,.103,'#819764');
  art.grade(lower,.091,'#7f9267');
  const f=frame(formal),center=middle(formal);
  const edge=formal.map(([x,z]):MapPoint=>[center[0]+(x-center[0])*.91,center[1]+(z-center[1])*.94]);
  clippedHedge(art,edge);
  for(const side of [-1,1]){
    const u=f.w*side*.30;
    for(const w of [-.30,.30]){
      const [x,z]=f.at(u,f.d*w);
      art.tree(x,z,.82,'#6a8657',true,'canopy');
    }
  }
  basin(art,27.05,804.28,.32);
  for(const [x,z] of [[23.63,809.91],[29.63,810.08],[23.12,812.46],[30.64,812.64]]){
    terraceLamp(art,x,z,art.floor(x,z)+.14,2.77);
  }
  yield;

  const club:Ring=[[20.88,822.0],[23.65,822.0],[23.55,824.21],[21.0,824.15]];
  art.grade(estate.serviceCourt,.132,'#c6beab');
  art.grade(club,.151,'#839668');
  clippedHedge(art,club);
  for(const [x,z] of [[21.23,822.26],[23.28,823.83]]){
    art.tree(x,z,.66,'#668150',true,'canopy');
    terraceLamp(art,x+.18,z,art.floor(x+.18,z)+.16,1.73);
  }
  yield;
  art.grade(estate.poolCourt,.12,'#8d9972');
  for(const [i,{p,holes}] of estate.pools.entries()){
    const [x,z]=middle(p),edge=p.map(([a,b]):MapPoint=>[x+(a-x)*1.27,z+(b-z)*1.27]);
    art.grade(edge,.135,'#bdbaa6');
    const y=art.floor(x,z)+.16;
    art.prism(edge,y-.12,.15,'#aea997','#dad3b9',[p]);
    art.water(p,.152,i===0?'#548e91':'#65999a',holes,y+.012);
    for(const s of [-1,1]){
      const u=x+s*.59,v=z+.61;
      art.box(u,v,.15,.37,.065,art.floor(u,v)+.16,'#d1c3a0',.11);
    }
    yield;
  }

  const paths:Ring[]=[
    [[14.56,819.93],[13.73,820.17],[13.44,821.29],[14.43,822.33],[16.04,822.53]],
    [[15.98,822.56],[13.37,823.30],[11.81,824.27],[11.56,825.57],[12.65,826.62],[16.42,827.31]],
    [[16.42,827.31],[16.34,828.07],[16.18,828.76]],
    [[20.0,827.25],[21.1,827.65],[22.29,827.40],[22.92,826.75]],
    [[-6.25,824.12],[-5.37,824.89],[-3.56,825.31],[-2.61,826.33]],
  ];
  for(const route of paths){
    art.path(route,.18,.15,'#bdb39c');
    poleLight(art,...route[1],.51);
  }
  for(const [i,[x,z,r]] of estate.rocks.entries()){
    art.rock(x,z,r,r*.56,art.floor(x,z)+.023,i%3===0?'#a49c87':'#a8a28d',i*.34,'granite');
    if(i%17===16)yield;
  }
  for(const [i,[x,z,h,tint]] of estate.trees.entries()){
    art.tree(x,z,h,garden[tint],i%15===2,'canopy');
    if(i%18===17)yield;
  }
}

export function *palaceServiceGrounds(art:SiteArt) {
  const {p,holes}=estate.parking;
  art.grade(p,.091,'#a29a86',holes);
  const f=frame(p);
  for(let i=0;i<6;i++){
    const u=(i-2.5)*.30,[x,z]=f.at(u,0);
    art.path([f.at(u-.14,-.17),f.at(u-.14,.19)],.018,.102,'#d2c6ae');
    if(i%2===1)parkedCar(art,x,z,-f.angle+Math.PI/2,i===3?'#abb2aa':'#626e74');
  }
  poleLight(art,...f.at(0,.39),.55);
  yield;
  for(const {p,holes,h} of estate.rooms){
    const f=frame(p),y=art.floor(f.x,f.z)+.048,base=Math.min(...p.map(at=>art.floor(...at)))-.048;
    art.prism(p,base,y+h-base,'#bdb6a0','#aead9d',holes,'lime-plaster');
    roofEdge(art,p,y+h+.014,'#c8bdab',.041);
    for(const side of walls(art,p)){
      const n=Math.max(1,Math.round(side.length/.34));
      for(let i=0;i<n;i++){
        const t=(i+.5)/n,w=.26/n;
        side.panel(t-w,t+w,y+h*.25,y+h*.72,'#6d7c73','glass');
        if(i%4===1)side.panel(t-w*.55,t+w*.55,y+h*.30,y+h*.60,'#decca2','window-light',.016);
      }
    }
    yield;
  }
}
