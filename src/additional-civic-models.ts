import { gardenWalks, promenades } from './additional-civic-layout';
import type { AdditionalCivicKey } from './additional-civic-places';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const sandstone='#c7b895', paving='#b0a897', iron='#3b4842';
const lawn='#879365', planted='#697e54';

function rectangle(x:number,z:number,width:number,depth:number,angle=0):Ring {
  const c=Math.cos(angle),s=Math.sin(angle);
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
    const a=u*width/2,b=v*depth/2;
    return [x+a*c+b*s,z-a*s+b*c];
  });
}

function footsteps(art:SiteArt,route:Ring,width:number) {
  art.path(route,width+.09,.052,'#a19b85');
  art.path(route,width,.064,paving);
}

function seat(art:SiteArt,x:number,z:number,angle:number) {
  const y=art.floor(x,z)+.04, c=Math.cos(angle), s=Math.sin(angle);
  const at=(u:number,v:number):MapPoint=>[x+u*c+v*s,z-u*s+v*c];
  for(const t of [-.19,.19])art.box(...at(t,0),.055,.16,.092,y,'#595d52',angle);
  art.box(x,z,.51,.174,.036,y+.083,'#926e55',angle);
  art.box(...at(0,-.072),.51,.032,.095,y+.125,'#8c694f',angle);
}

function gardenGate(art:SiteArt,x:number,z:number,angle:number) {
  const y=art.floor(x,z), c=Math.cos(angle), s=Math.sin(angle);
  const point=(u:number,v:number,h:number):Point3=>[x+u*c+v*s,y+h,z-u*s+v*c];
  const masonry='#ddd0ac',trim='#ece0bc';
  for(const side of [-1,1]){
    const [u,,v]=point(.88*side,0,0);
    art.box(u,v,.32,.44,.89,y-.08,masonry,angle);
    art.box(u,v,.39,.48,.065,y+.71,trim,angle);
    art.box(u,v,.27,.31,.36,y+.77,masonry,angle);
    art.box(u,v,.38,.41,.06,y+1.09,trim,angle);
    art.box(u,v,.23,.26,.19,y+1.14,masonry,angle);
    art.box(u,v,.305,.32,.052,y+1.32,trim,angle);
    art.cylinder(u,v,.06,.066,y+1.37,trim,8,.03);
    for(const t of [-.095,.095]){
      const [a,,b]=point(.88*side+t,.18,0);
      art.box(a,b,.043,.10,.242,y+.82,'#b1a681',angle);
    }
    const [a,,b]=point(.78*side,.41,0);
    art.uplight(a,b,1.75,4.5);
  }
  for(let n=0;n<12;n++){
    const a=Math.PI*n/12,b=Math.PI*(n+1)/12;
    const arch=(theta:number,r:number,v:number)=>point(Math.cos(theta)*r,v,.43+Math.sin(theta)*r*.65);
    art.surface([arch(a,.72,.20),arch(a,.84,.20),arch(b,.84,.20),arch(b,.72,.20)],trim);
    art.surface([arch(a,.72,-.20),arch(b,.72,-.20),arch(b,.84,-.20),arch(a,.84,-.20)],masonry);
    art.surface([arch(a,.72,-.20),arch(a,.72,.20),arch(b,.72,.20),arch(b,.72,-.20)],masonry);
  }
  const lintel=rectangle(x,z,1.42,.41,angle);
  art.prism(lintel,y+.94,.225,masonry,trim);
  art.box(x,z,1.50,.47,.05,y+1.16,trim,angle);
  const sign=edgeFacing(walls(art,lintel),s,c);
  sign.panel(.116,.884,y+1.008,y+1.108,'#73786d');
  word(sign,'PUBLIC GARDENS',.5,y+1.060,.017,'#f9edcf',false,.035,'lamp');
}

function bandstand(art:SiteArt,x:number,z:number) {
  const y=art.floor(x,z);
  art.cylinder(x,z,.83,.14,y-.045,'#b9ac8c',16);
  art.cylinder(x,z,.74,.075,y+.093,'#e2d4b3',16);
  const pier=oval(x,z,.62,.62,8,Math.PI/8);
  for(const [i,[a,b]] of pier.entries()){
    const [u,v]=pier[(i+1)%8];
    art.cylinder(a,b,.065,.535,y+.155,'#e5d9bb',8);
    for(const h of [.17,.24,.65])art.cylinder(a,b,.09,.035,y+h,'#f0e2c2',8);
    const cx=(a+u)/2,cz=(b+v)/2;
    const pitch=-Math.atan2(v-b,u-a);
    const half=Math.hypot(u-a,v-b)/2;
    const curve=(t:number,r:number):Point3=>[cx-Math.cos(pitch)*Math.cos(t)*r,y+.51+Math.sin(t)*.16*r/half,cz+Math.sin(pitch)*Math.cos(t)*r];
    for(let q=0;q<6;q++){
      const t=q*Math.PI/6,j=(q+1)*Math.PI/6;
      art.surface([curve(t,half*.76),curve(t,half),curve(j,half),curve(j,half*.76)],'#e8dbbe');
    }
  }
  art.cylinder(x,z,.71,.09,y+.676,'#e8dcc4',8);
  art.dome(x,z,.62,.446,y+.766,'#e6ddc8',false);
  art.dome(x,z,.073,.16,y+1.21,'#e5d8b8');
  for(const side of [-1,1])art.uplight(x+.82*side,z-.13,2.35,5.3);
}

function* publicGardens(art:SiteArt) {
  const central:Ring=[[36.02,74.56],[46.48,74.18],[46.97,65.01],[36.61,64.70]];
  art.grade(central,.04,'#829065');
  art.grade([[37.26,73.67],[39.91,73.54],[40.36,67.07],[38.43,65.74],[37.51,67.88]],.047,'#92966a');
  art.grade([[42.73,74.07],[45.17,73.72],[45.77,70.15],[44.95,67.84],[43.68,68.25]],.047,'#95966b');
  for(const [route,width] of gardenWalks){footsteps(art,route,width);yield;}
  gardenGate(art,47.1,44.55,.45);
  bandstand(art,45.77,85.21);
  const beds:[number,number,number,number,number][]=[
    [35.48,65.92,.38,.84,-.05],[35.12,69.06,.35,.74,-.05],[35.32,72.59,.33,.8,-.07],
    [47.55,65.96,.32,.75,-.06],[47.42,69.24,.37,.83,-.06],[47.2,72.45,.32,.71,-.06],
    [37.67,63.87,.68,.25,.06],[41.51,63.78,.79,.27,.04],[44.65,64.04,.76,.25,.15],
    [51.18,73.86,.53,.28,.57],[54.8,77.38,.64,.30,-.16],[47.25,84.69,.4,.2,-.60],
  ];
  for(const [i,[x,z,w,d,a]] of beds.entries()){
    art.grade(oval(x,z,w+.045,d+.045,12,a),.072,'#bab391');
    art.grade(oval(x,z,w,d,12,a),.082,planted);
    for(const n of [-1,0,1]){
      art.rock(x+w*.62*n,z+d*.29*n,.09,.11,art.floor(x,z)+.092,
        ['#a16c5f','#c0a06c','#b7929e'][(i+n+1)%3],i+n);
    }
  }
  for(const [i,[x,z]] of ([
    [36.4,65.02],[38.65,64.26],[42,64.42],[45.23,64.59],[46.99,65.87],[47.37,68.47],[47.12,71.82],[46.71,73.59],
    [43.93,74.69],[41.17,74.68],[37.08,74.66],[36.01,71.29],[36.2,68.42],
  ] as Ring).entries()){
    art.tree(x,z,1.10+(i%4)*.18,i%3===0?'#718959':'#698456',i%4===1);
  }
  for(const [x,z,a] of [
    [34.91,69.97,1.52],[35,72,1.52],[40.07,75.59,.055],[47.78,71.44,1.57],
    [47.58,67.65,1.57],[48.78,79.31,.52],[46.16,87.35,1.45],[55.85,89.4,1.19],[50.4,97.71,0],
  ])seat(art,x,z,a);
  for(const [x,z] of [
    [48.48,47.69],[50.81,53.65],[54.42,57.05],[35.4,63.3],[39.68,63.55],[44.57,63.68],
    [35.34,70.5],[47.61,70.52],[35.37,75.48],[43.62,75.27],[48.16,74.95],
    [33.46,81.25],[37.12,87.79],[41.61,83.11],[46.83,86.18],
    [52.53,78.62],[57.14,79.11],[57.91,84.9],[55.68,90.25],[54.04,95.09],[49.11,97.58],[44.57,95.5],
  ])poleLight(art,x,z,.46);
  const reeds:Ring=[[50.8,81.07],[49.79,84.02],[48.97,87.58],[47.14,91.91],[48.41,95.94],
    [51.5,95.92],[53.57,93.13],[54.68,89.42],[55.98,85.75]];
  for(const [i,[x,z]] of reeds.entries()){
    for(let j=0;j<4;j++){
      const a=x+.15*Math.sin(i+j*2.4),b=z+.15*Math.cos(i+j*2.4);
      const y=art.floor(a,b);
      art.rock(a,b,.1+(j%2)*.035,.076,y+.037,j%2===0?'#6e874d':'#8a975c',i+j);
    }
  }
}

function offsetWalk(route:Ring,side:number):Ring {
  return route.map(([x,z],i)=>{
    const a=route[Math.max(i-1,0)],b=route[Math.min(i+1,route.length-1)];
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    return [x+(b[1]-a[1])*side/length,z-(b[0]-a[0])*side/length];
  });
}

function* necklaceRoad(art:SiteArt) {
  for(const [index,route] of promenades.entries()){
    art.path(route,.52,.057,'#96968b');
    art.path(route,.43,.073,'#b0a79a');
    art.path(offsetWalk(route,.18),.043,.078,'#d2bd9b');
    const rail=offsetWalk(route,.28);
    let postAt=0, lampAt=1.1, distance=0;
    for(let i=1;i<rail.length;i++){
      const a=rail[i-1],b=rail[i];
      const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const normalX=(b[1]-a[1])/length,normalZ=(a[0]-b[0])/length;
      const at=(meters:number,offset=0):MapPoint=>{
        const t=(meters-distance)/length;
        return [a[0]+(b[0]-a[0])*t+normalX*offset,a[1]+(b[1]-a[1])*t+normalZ*offset];
      };
      const beamPoint=([x,z]:MapPoint,height:number):Point3=>[x,art.floor(x,z)+height,z];
      for(const h of [.13,.245])art.beam(beamPoint(a,h),beamPoint(b,h),.024,iron);
      while(postAt<distance+length){
        const [x,z]=at(postAt);
        const y=art.floor(x,z);
        art.cylinder(x,z,.022,.235,y+.058,iron,5,.018);
        postAt+=1.16;
      }
      while(lampAt<distance+length){
        const [x,z]=at(lampAt,-.58), y=art.floor(x,z)+.07;
        art.cylinder(x,z,.032,.54,y,'#4b514b',8,.018);
        const lx=x+normalX*.09,lz=z+normalZ*.09;
        art.beam([x,y+.55,z],[lx,y+.57,lz],.024,iron);
        art.lamp(lx,lz,y+.543);
        if(index===0&&Math.round(lampAt/6)%2===0){
          const [sx,sz]=at(lampAt+Math.min(.30,distance+length-lampAt),-.49);
          seat(art,sx,sz,-Math.atan2(b[1]-a[1],b[0]-a[0]));
        }
        lampAt+=6.7;
      }
      distance+=length;
      if(i%7===0)yield;
    }
  }
}

const museumAngle=.19;
const museumClay='#786361';

function museumTyre(art:SiteArt,x:number,z:number,y:number,radius:number,width:number,trim:string) {
  const a:Point3=[x-width/2,y,z], b:Point3=[x+width/2,y,z];
  const spokes=radius>.13?8:0, sides=spokes?12:8;
  art.taperedRod(a,b,radius,radius,'#3d3836',sides);
  for(const [side,point] of [[-1,a],[1,b]] as const){
    const end:Point3=[point[0]+side*.014,y,z];
    art.taperedRod(point,end,radius*.74,radius*.72,trim,sides);
    for(let i=0;i<spokes;i++){
      const rad=i*Math.PI/4;
      art.beam(end,[end[0],y+radius*.61*Math.cos(rad),z+radius*.61*Math.sin(rad)],.017,'#a95e59');
    }
    if(spokes)art.taperedRod(end,[end[0]+side*.021,y,z],radius*.15,radius*.15,'#aa9b83',7);
  }
}

function exhibitionTourer(art:SiteArt,x:number,z:number) {
  const grade=art.floor(x,z);
  for(const u of [-.235,.235]){
    for(const v of [-.51,.49]){
      museumTyre(art,x+u,z+v,grade+.195,.206,.103,'#a54d46');
      art.ellipsoid(x+u,z+v,grade+.375,.103,.061,.226,'#bcac92');
    }
    art.box(x+u,z,.11,.75,.055,grade+.16,'#856b5a');
  }
  art.box(x,z,.385,1.52,.084,grade+.247,'#70655c');
  art.box(x,z-.419,.33,.63,.212,grade+.32,'#d8c8a8');
  art.box(x,z-.71,.313,.052,.226,grade+.286,'#514942');
  art.box(x,z-.742,.245,.022,.169,grade+.308,'#bcb29e');
  for(let i=0;i<7;i++)art.box(x+(i-3)*.029,z-.755,.009,.015,.135,grade+.329,'#6b6658');
  for(const u of [-.171,.171]){
    art.ellipsoid(x+u,z-.674,grade+.5,.050,.049,.037,'#e7dbb7');
    art.box(x+u,z-.663,.035,.040,.038,grade+.473,'#ffe4b1',0,'lamp');
  }
  art.box(x,z+.19,.40,.61,.245,grade+.31,'#c5b995');
  art.box(x,z+.21,.405,.67,.035,grade+.776,'#ddd0b2');
  const windows=rectangle(x,z+.21,.378,.635);
  for(const face of walls(art,windows)){
    face.panel(0,1,grade+.544,grade+.776,'#a49273');
    for(const t of [0,.5]){
      face.panel(t+.036,t+.47,grade+.564,grade+.751,'#729092','glass');
      if(t===.5)face.panel(t+.046,t+.459,grade+.577,grade+.735,'#edc189','window-light',.017);
    }
  }
  for(let i=0;i<4;i++)art.box(x-.36-i*.045,z+.26,.062,.243,.034,grade+.16-i*.036,'#888174');
  art.uplight(x+.46,z-.82,1.9,4.8);
}

function museumSign(art:SiteArt,x:number,z:number) {
  const y=art.floor(x,z);
  const base=rectangle(x,z,.52,1.78,museumAngle);
  art.prism(base,y+.48,.29,'#a76b91','#bf81a3');
  art.ellipsoid(x,z-.31,y+.795,.286,.093,.54,'#bd799b',museumAngle);
  art.ellipsoid(x,z+.17,y+.882,.238,.195,.505,'#695c89',museumAngle);
  art.box(x+.25,z+.12,.014,.44,.173,y+.789,'#546879',museumAngle,'glass');
  for(const side of [-.22,.22]){
    museumTyre(art,x+side,z-.59,y+.55,.175,.095,'#d79a65');
    museumTyre(art,x+side,z+.61,y+.55,.175,.095,'#d79a65');
  }
  const face=edgeFacing(walls(art,base),1,0);
  face.panel(.043,.953,y+.606,y+.771,'#a66693','solid',.055);
  word(face,'SUDHA CARS MUSEUM',.5,y+.689,.022,'#fff0e1',false,.069,'lamp');
  for(const zOffset of [-.73,.73]){
    art.box(x,z+zOffset,.09,.105,.49,y,'#584e4f',museumAngle);
    art.uplight(x+.41,z+zOffset,1.9,6);
  }
}

function noveltyCars(art:SiteArt) {
  const cars = [
    {kind:'burger',x:-114.25,z:534.29,r:.20,color:'#d4a059'},
    {kind:'ball',x:-114.94,z:534.22,r:.19,color:'#b76a41'},
    {kind:'camera',x:-115.50,z:534.15,r:.18,color:'#53666a'},
    {kind:'shoe',x:-116.04,z:534.05,r:.21,color:'#ad5788'},
    {kind:'crayon',x:-116.80,z:534.21,r:.19,color:'#c86388'},
  ] as const;
  for(const {kind,x,z,r,color} of cars){
    const y=art.floor(x,z);
    for(const u of [-.11,.11])for(const v of [-.10,.10])museumTyre(art,x+u,z+v,y+.052,.049,.031,'#999689');
    if(kind==='burger') {
      art.profile(x,z,y+.047,[[0,0],[r*.84,0],[r*.98,.045],[r*.94,.069]],color,16);
      art.cylinder(x,z,r,.021,y+.111,'#71864c',18);
      art.cylinder(x,z,r*.95,.032,y+.132,'#8e4e3b',18);
      art.cylinder(x,z,r*.97,.016,y+.158,'#d6ad50',18);
      art.dome(x,z,r*.94,.098,y+.174,color,false);
      for(const offset of [-.08,0,.081])art.box(x+offset,z-.025,.018,.011,.005,y+.257,'#e8c992');
    }else if(kind==='ball'){
      art.ellipsoid(x,z,y+.19,r,r,r,color);
      art.cylinder(x,z,r*.98,.012,y+.174,'#473b35',20);
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
        art.beam([x+r*Math.cos(a),y+.19+r*Math.sin(a),z],
          [x+r*Math.cos(b),y+.19+r*Math.sin(b),z],.011,'#4d3931');
      }
    }else if(kind==='camera'){
      art.box(x,z,.42,.233,.23,y+.076,color,museumAngle);
      art.box(x+.118,z,.088,.24,.242,y+.077,'#3f4c4e',museumAngle);
      art.taperedRod([x,y+.191,z-.113],[x,y+.191,z-.198],r*.54,r*.49,'#373c3f',12);
      art.taperedRod([x,y+.191,z-.198],[x,y+.191,z-.209],r*.37,r*.37,'#879c9f',12);
      art.box(x-.109,z,.09,.08,.033,y+.307,'#e0d7c3');
    }else if(kind==='shoe'){
      art.ellipsoid(x,z,y+.115,.13,.075,.265,color);
      art.ellipsoid(x,z+.15,y+.218,.124,.13,.12,color);
      art.box(x,z+.22,.043,.072,.130,y+.066,color);
      art.ellipsoid(x,z+.088,y+.263,.091,.024,.12,'#67465c');
    }else{
      art.taperedRod([x-.27,y+.105,z],[x+.21,y+.105,z],.077,.077,color,10);
      art.taperedRod([x+.21,y+.105,z],[x+.31,y+.105,z],.077,.02,'#e282a7',10);
      art.taperedRod([x-.28,y+.105,z],[x-.21,y+.105,z],.079,.083,'#779573',10);
    }
  }
}

function* sudhaCars(art:SiteArt) {
  const yard:Ring=[[-118.75,533.25],[-112.11,534.28],[-112.57,536.94],[-119.03,535.93]];
  art.grade(yard,.063,'#aa9d89');
  art.grade([[-117.46,533.54],[-112.58,534.28],[-112.84,535.18],[-117.61,534.53]],.071,'#c6b49c');
  footsteps(art,[[-111.60,535.20],[-112.74,535.16],[-114.1,535.55],[-116.15,535.19],[-118.62,534.9]],.48);
  const shed:Ring=[[-118.53,535.08],[-115.77,535.62],[-115.91,536.51],[-118.72,536.09]];
  const grade=Math.min(...shed.map(p=>art.floor(...p)))-.05;
  art.prism(shed,grade,.46,'#b1a290','#998c85');
  const front=edgeFacing(walls(art,shed),.04,-1);
  for(let i=0;i<4;i++){
    const start=(i+.095)/4,end=(i+.92)/4;
    front.panel(start,end,grade+.077,grade+.348,'#605a56');
    front.panel(start+.015,end-.015,grade+.113,grade+.321,'#a89777','metal',.019);
    if(i===1)front.panel(start+.015,end-.015,grade+.103,grade+.337,'#ddb47d','window-light',.025);
    front.ledge(start,end,grade+.349,grade+.386,.12,'#956e62');
  }
  for(const [x,z] of [[-118.32,535.16],[-117.16,535.39],[-115.90,535.6]] as Ring){
    poleLight(art,x,z,.39);
  }
  yield;
  art.path([[-118.57,533.26],[-116.14,533.67],[-114.30,533.95]],.098,.11,'#8a8171');
  art.path([[-112.70,536.98],[-114.48,536.65],[-115.48,536.45]],.097,.105,'#8a8171');
  const gate:Ring=[[-112.31,534.57],[-112.59,535.86]];
  for(const [x,z] of gate){
    art.box(x,z,.14,.18,.41,art.floor(x,z),'#c7ae91',museumAngle);
    art.lamp(x,z,art.floor(x,z)+.423);
  }
  const shelter:Ring=[[-113.50,533.49],[-112.57,533.64],[-112.68,534.12],[-113.58,533.96]];
  const shelterFloor=art.floor(-113.06,533.80);
  art.prism(shelter,shelterFloor-.025,.397,museumClay,'#937a70');
  const shelterFace=edgeFacing(walls(art,shelter),1,.35);
  shelterFace.panel(.14,.83,shelterFloor+.075,shelterFloor+.192,'#658383','glass');
  art.uplight(-112.84,534.14,1.35,2.9);
  museumSign(art,-112.54,535.26);
  exhibitionTourer(art,-114.64,535.72);
  noveltyCars(art);
}

export const additionalCivicBuilders = {
  'additional-civic:publicGardens':publicGardens,
  'additional-civic:necklaceRoad':necklaceRoad,
  'additional-civic:sudhaCars':sudhaCars,
} satisfies Record<AdditionalCivicKey,(art:SiteArt)=>Generator<void>>;
