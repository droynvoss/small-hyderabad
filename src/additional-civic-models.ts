import { publicGardens } from './public-gardens-model';
export { createGardenActivity } from './public-gardens-model';
import { promenades } from './additional-civic-layout';
import type { AdditionalCivicKey } from './additional-civic-places';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const paving='#b0a897', iron='#3b4842';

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
