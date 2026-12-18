import { publicGardens } from './public-gardens-model';
export { createGardenActivity } from './public-gardens-model';
import { promenades } from './additional-civic-layout';
import type { AdditionalCivicKey } from './additional-civic-places';
import { compoundWall } from './alwal-scenery';
import { gable, yard, type Yard } from './heritage-district-kit';
import { visitors } from './southeast-art';
import { poleLight, walls, word } from './hitec-facade';
import { type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const paving='#b0a897', iron='#3b4842';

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
  for(const route of promenades){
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
        if(route[0][0]<0&&Math.round(lampAt/6)%2===0){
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

const bone='#f4ede0',wine='#a63039',tyre='#303033';

function exhibitionTourer(art:SiteArt,q:Yard) {
  const y=q.grade(0,0)+.082;
  // Oversized 1922-style tourer. Open spoke wheels, separate mudguards,
  // timber doors and the glass upper saloon are part of the exhibit.
  for(const s of [-1,1]){
    for(const u of [-.484,.497]){
      const hub=q.point(u,s*.245,y+.185);
      for(let i=0;i<20;i++){
        const a=i*Math.PI/10,b=a+Math.PI/10;
        const at=(r:number,t:number,d:number)=>q.point(u+r*Math.cos(t),s*d,y+.185+r*Math.sin(t));
        art.beam(at(.167,a,.245),at(.167,b,.245),.04,tyre,.086);
        art.beam(at(.141,a,.28),at(.141,b,.28),.024,wine);
        if(i%2===0)art.beam(hub,at(.141,a,.28),.015,wine);
        if(i<10)art.beam(at(.212,a,.233),at(.212,b,.233),.027,bone,.136);
      }
      art.taperedRod(q.point(u,s*.19,y+.185),q.point(u,s*.303,y+.185),.041,.043,'#b98c54',12);
    }
    q.box(0,s*.24,.593,.139,.033,y+.137,tyre);
  }
  q.box(0,0,1.45,.398,.095,y+.186,'#564233');
  q.box(.401,0,.587,.366,.209,y+.278,bone);
  q.box(.708,0,.036,.305,.251,y+.259,'#c2b49c');
  for(let i=-6;i<=6;i++)q.box(.73,i*.021,.011,.011,.204,y+.281,tyre);
  for(const s of [-1,1]){
    art.taperedRod(q.point(.554,s*.205,y+.435),q.point(.651,s*.205,y+.435),.063,.067,'#b78e4d',12);
    art.taperedRod(q.point(.651,s*.205,y+.435),q.point(.664,s*.205,y+.435),.052,.052,'#fff0c9',12);
    for(let i=0;i<8;i++)q.box(.253+i*.035,s*.186,.013,.011,.125,y+.316,'#786556');
  }
  q.box(-.292,0,.816,.406,.451,y+.277,bone);
  q.box(-.292,0,.874,.469,.053,y+.731,bone);
  for(const face of walls(art,q.rectangle(-.292,0,.816,.406))){
    const n=face.length>.6?4:2;
    for(let i=0;i<n;i++){
      const l=(i+.04)/n,r=(i+.96)/n;
      face.panel(l,r,y+.303,y+.707,'#835838');
      face.panel(l+.012,r-.012,y+.333,y+.473,'#b88451','solid',.018);
      face.panel(l+.012,r-.012,y+.503,y+.696,'#597c87','glass',.021);
      if(i%2===0)face.panel(l+.014,r-.019,y+.519,y+.677,'#ffda9c','window-light',.024);
    }
  }
  for(let j=0;j<6;j++)q.box(-.206,.465-j*.042,.198,.046,.041*(j+1),y,'#a78965');
  art.uplight(...q.at(.822,.28),1.28,2.51);
}

function tricycle(art:SiteArt,q:Yard){
  const y=q.grade(0,0)+.072;
  for(const [u,v,r] of [[.395,0,.459],[-.434,.244,.236],[-.434,-.244,.236]]){
    const at=(a:number)=>q.point(u+r*Math.cos(a),v,y+r+.018+r*Math.sin(a));
    const hub=q.point(u,v,y+r+.018);
    for(let j=0;j<28;j++){
      const a=j*Math.PI/14;
      art.beam(at(a),at(a+Math.PI/14),.034,tyre);
      if(!(j%2))art.beam(hub,at(a),.007,'#c9c6af');
    }
    if(v)art.beam(hub,q.point(u,0,y+r+.018),.032,wine);
  }
  const frame=(x:number,h:number,a:number,b:number)=>art.beam(q.point(x,0,y+h),q.point(a,0,y+b),.037,'#c34634');
  frame(-.434,.254,-.291,.822);frame(-.291,.822,.251,.904);frame(.395,.477,.197,1.16);
  frame(-.434,.254,.251,.904);
  q.box(-.285,0,.238,.183,.066,y+.823,'#614538');
  q.box(.197,0,.037,.46,.029,y+1.147,iron);
}

function museumSign(art:SiteArt,q:Yard) {
  const y=q.grade(0,0);
  for(const u of [-.85,.85]){
    q.box(u,0,.124,.171,.685,y,iron);
    q.box(u,0,.176,.201,.187,y,'#d8c8ad');
    art.uplight(...q.at(u,.148),1.26,2.12);
  }
  q.box(0,0,1.974,.372,.205,y+.619,'#9c4569');
  word(walls(art,q.rectangle(0,0,1.974,.372))[2],'SUDHA CARS MUSEUM',.5,y+.722,.025,bone,false,.011,'lamp');
  art.parkVehicle('cab',...q.at(0,0),q.turn,1.42,.832);
}

function noveltyCars(art:SiteArt,q:Yard) {
  const cars=[
    ['burger',.20,'#d4a059'],['ball',.19,'#bd4a37'],['camera',.18,'#53666a'],
    ['shoe',.21,'#ad5788'],['crayon',.19,'#c86388'],
  ] as const;
  for(const [i,[kind,r,color]] of cars.entries()){
    const u=.945-i*.771,[x,z]=q.at(u,-.848),y=art.floor(x,z)+.085;
    q.box(u,-.848,.682,.625,.03,y-.031,i%2?'#a17666':'#947665');
    q.box(u,-.518,.012,.021,.139,y,iron);
    q.box(u,-.518,.144,.036,.086,y+.131,bone);
    for(const v of [-.11,.11])for(const a of [-.10,.10])museumTyre(art,x+a,z+v,y+.052,.049,.031,'#999689');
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

// The long southern shed and the shorter western bay share a rear wall.
// Keep the open sides facing the visitor lane so displays read at map scale.
function displayHall(art:SiteArt,q:Yard,w:number,d:number,tile:string,n:number){
  const h=q.grade(0,0)+.063,top=h+.68;
  art.grade(q.rectangle(0,0,w,d),.061,'#b7ae9e');
  q.box(0,-d/2+.043,w,.083,.683,h,'#67574f');
  q.box(0,-d/2+.094,w,.029,.225,h,'#b5694e');
  const front=d/2-.235;
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*w;
    q.box(x,front,.037,.046,.687,h,'#974b3b');
    q.box(x,front,.084,.084,.093,h,iron);
    art.beam(q.point(x,front,top-.184),q.point(x,front-.267,top),.024,iron);
    if(i===n)break;
    const mid=x+.5*w/n;
    q.box(mid,-d/2+.095,w/n*.58,.023,.246,h+.31,'#87a6ae','glass');
    q.box(mid,-d/2+.113,.025,.027,.246,h+.31,bone);
    q.box(mid,front-.22,w/n*.49,.036,.031,top-.033,'#fff0c7','lamp');
    art.glow(...q.at(mid,front-.14),top-.115,.928,1.23);
  }
  const depth=d-.14;
  gable(art,q,0,-.12,w+.035,depth,top,.147,tile,tile);
  for(const side of [-1,1]){
    for(let j=1;j<6;j++){
      const t=j/6;
      art.beam(q.point(-w/2,-.12+side*depth*.5*t,top+.153-.147*t),
        q.point(w/2,-.12+side*depth*.5*t,top+.153-.147*t),.011,'#b7b7ac');
    }
  }
  q.box(0,front+.056,w,.028,.074,top-.044,'#994438');
  for(let i=0;i<n*8;i++)for(let j=0;j<2;j++){
    const step=w/(n*8);
    q.box((i+.5)*step-w/2,front+.075,step,.013,.043,top-.033+j*.043,(i+j)%2?bone:tyre);
  }
}

function* sudhaCars(art:SiteArt) {
  const q=yard(art,-115.7,534.565,.2385);
  const local=(p:Ring)=>p.map(([x,z])=>q.at(x,z));
  const court:Ring=[[-5.43,-3.01],[1.38,-3.01],[1.47,-2.04],[3.61,-2.04],[3.61,2.281],[-5.43,2.281]];
  art.grade(local(court),.033,'#bca887');
  compoundWall(art,local([[3.61,.85],...court.slice(4),[-5.43,.34]]),.222,'#9c6a53');
  compoundWall(art,local([[-5.43,-.34],...court.slice(0,4),[3.61,-.85]]),.222,'#9c6a53');
  // Keep the mapped service lane unobstructed, including at the west end.
  // Two openings separate the visitor route from the delivery entrance.
  footsteps(art,local([[-4.86,.408],[2.72,.408],[3.01,.032]]),.233);
  footsteps(art,local([[3.07,-.222],[2.806,-.454],[-4.89,-.454]]),.218);
  const long=yard(art,...q.at(-.286,1.349),q.turn+Math.PI);
  displayHall(art,long,5.49,1.586,'#89949b',6);
  noveltyCars(art,yard(art,...q.at(-.165,.268),q.turn+Math.PI));
  for(const u of [-2.645,-2.169,-1.697]){
    art.parkVehicle('scooter',...q.at(u,1.052),q.turn-1.29,.207,.065);
    art.parkVehicle('scooter',...q.at(u,1.684),q.turn-1.37,.226,.065);
  }
  for(let i=0;i<6;i++)art.parkVehicle(i%3?'showroom-vw-beetle':'showroom-baleno',
    ...q.at(-1.067+i*.604,1.694),q.turn-1.45,.42,.065);
  yield;
  const west=yard(art,...q.at(-4.119,1.339),q.turn+Math.PI);
  displayHall(art,west,1.979,1.602,'#777f83',2);
  for(let i=0;i<6;i++)art.parkVehicle('scooter',...west.at((i-2.5)*.249,.419),west.turn+1.31,.21,.066);
  for(let i=0;i<3;i++)art.parkVehicle('showroom-vw-beetle',...west.at((i-1)*.456,-.321),west.turn+1.6,.412,.066);
  // Shorter oxide-roofed gallery and adjoining workshop across the court.
  const north=yard(art,...q.at(-3.415,-2.205),q.turn);
  displayHall(art,north,2.837,1.291,'#bc7860',3);
  for(let i=0;i<6;i++)art.parkVehicle(i%3?'showroom-vw-beetle':'showroom-baleno',
    ...north.at((i-2.5)*.398,.224),q.turn+1.51,.427,.066);
  for(const [u,w,roof] of [[-1.526,.807,'#acb6b9'],[-.289,1.567,'#936755']] as const){
    const y=q.grade(u,-2.24)+.035;
    q.box(u,-2.24,w,1.236,.511,y,'#ddc9ad');
    q.box(u,-1.613,w*.8,.035,.401,y,iron);
    for(let i=0;i<9;i++)q.box(u,-1.587,w*.785,.024,.02,y+.036+i*.043,'#6a7475');
    gable(art,q,u,-2.24,w+.034,1.324,y+.511,.092,roof,roof);
  }
  yield;
  exhibitionTourer(art,yard(art,...q.at(-2.02,-1.136),q.turn));
  tricycle(art,yard(art,...q.at(.656,-1.076),q.turn));
  for(const [x,z] of [[-4.91,-.762],[-3.11,.632],[2.64,1.97],[2.86,-1.789]])poleLight(art,...q.at(x,z),.74);
  const counter=yard(art,...q.at(2.285,-1.251),q.turn);
  const h=counter.grade(0,0)+.044;
  counter.box(0,0,1.084,.507,.402,h,'#e7ad60');
  gable(art,counter,0,0,1.187,.652,h+.401,.122,'#b55942','#884333');
  counter.box(-.19,.259,.53,.029,.16,h+.143,'#41555d','glass');
  counter.box(-.19,.286,.592,.083,.027,h+.117,bone);
  counter.box(.323,.26,.204,.031,.289,h,iron);
  word(walls(art,counter.rectangle(0,0,1.084,.507))[2],'TICKETS',.36,h+.35,.015,bone,false,.016,'lamp');
  museumSign(art,yard(art,...q.at(3.61,0),q.turn-Math.PI/2));
  for(const [i,[u,v]] of [[-5.126,-1.94],[-4.331,-1.011],[-3.665,-.859],[-.867,-1.282],
    [.861,-2.491],[1.11,-1.924],[3.293,-1.58],[3.228,1.875],[2.797,1.36]].entries()){
    art.tree(...q.at(u,v),.89+.153*(i%3),i%2?'#497445':'#749448',i===3||i===7);
  }
  visitors(art,local([[-2.531,.438],[-2.38,.39],[-.64,.433],[.67,.432],[.84,.417],[1.71,.445],
    [2.513,.49],[2.37,-.664],[2.182,-.707],[-1.22,-.458],[-3.15,-.47],[-4.31,.416]]));
}

export const additionalCivicBuilders = {
  'additional-civic:publicGardens':publicGardens,
  'additional-civic:necklaceRoad':necklaceRoad,
  'additional-civic:sudhaCars':sudhaCars,
} satisfies Record<AdditionalCivicKey,(art:SiteArt)=>Generator<void>>;
