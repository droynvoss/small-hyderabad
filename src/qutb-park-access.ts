import { pointInPolygon } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { edgeFacing, walls, word } from './hitec-facade';
import { parkedCar } from './saidabad-art';
import { exterior, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import { amphitheatreFootprint, deccanParking, tombsParking } from './qutb-access-survey';

const stone = '#b1a694';
const cap = '#cbc0ad';
const iron = '#4e514b';
const paving = '#a9a395';
const marking = '#dad2bd';

// OpenStreetMap 3670020783 and 1324603785. The separate Deccan Park vehicle
// accesses follow the visible breaks in the Fort Road frontage and the built drives.
const tombsGate: MapPoint = [-686.011,85.090];
const deccanEntry: MapPoint = [-687.48,100.93];
const deccanExit: MapPoint = [-688.43,108.98];
const deccanVisitorGate: MapPoint = [-691.55,107.72];
type Gate = {point:MapPoint; opening:number; label:string};
const entries: Gate[] = [
  {point:tombsGate,opening:1.18,label:'HERITAGE PARK'},
  {point:deccanEntry,opening:1.18,label:'ENTRANCE'},
  {point:deccanExit,opening:.95,label:'EXIT'},
];

function frontAt(a: MapPoint, b: MapPoint, t: number): MapPoint {
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
}

function wallSpan(a: MapPoint, b: MapPoint, gates: Gate[]): [MapPoint,MapPoint][] {
  const dx=b[0]-a[0], dz=b[1]-a[1], length=Math.hypot(dx,dz);
  const gaps=gates.flatMap(({point:[x,z],opening})=>{
    const distance=Math.abs((x-a[0])*dz-(z-a[1])*dx)/length;
    if(distance>.95) return [];
    const middle=((x-a[0])*dx+(z-a[1])*dz)/(length*length);
    const half=opening*.5/length;
    const from=Math.max(0,middle-half), to=Math.min(1,middle+half);
    return to>from ? [{from,to}] : [];
  }).sort((a,b)=>a.from-b.from);
  const strips: [MapPoint,MapPoint][]=[];
  let end=0;
  for(const {from,to} of gaps) {
    if(from>end+.002) strips.push([frontAt(a,b,end),frontAt(a,b,from)]);
    end=Math.max(end,to);
  }
  if(end<.998) strips.push([frontAt(a,b,end),b]);
  return strips;
}

function *masonry(art: SiteArt, a: MapPoint, b: MapPoint) {
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const angle=-Math.atan2(b[1]-a[1],b[0]-a[0]);
  const runs=Math.ceil(length/1.25);
  for(let i=0; i<runs; i++) {
    const [x,z]=frontAt(a,b,(i+.5)/runs);
    const y=art.floor(x,z)+.050;
    const tint=i%3===1 ? '#a59a86' : stone;
    art.box(x,z,length/runs+.012,.155,.262,y,tint,angle,'granite');
    art.box(x,z,length/runs-.006,.177,.032,y+.262,cap,angle,'granite');
    if(i%8===7) yield;
  }
}

function *grille(art: SiteArt, a: MapPoint, b: MapPoint, solidPanels: boolean) {
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const angle=-Math.atan2(b[1]-a[1],b[0]-a[0]);
  const count=Math.ceil(length/(solidPanels ? 1.15 : .62));
  const p=(t: number, y: number): Point3=>{
    const [x,z]=frontAt(a,b,t);
    return [x,art.floor(x,z)+y,z];
  };
  for(let i=0; i<count; i++) {
    const from=i/count,to=(i+1)/count;
    const [x,y,z]=p((from+to)/2,.042);
    const [u,v,w]=p(from,.041);
    if(solidPanels) {
      art.box(x,z,length/count+.004,.105,.228,y,i%2 ? stone : '#a79b87',angle,'granite');
      art.box(x,z,length/count-.009,.127,.032,y+.228,cap,angle,'granite');
    } else {
      art.box(x,z,length/count+.004,.095,.135,y,stone,angle,'granite');
      for(const height of [.183,.297]) art.beam(p(from,height),p(to,height),.014,iron);
      const bars=Math.max(2,Math.round(length/count/.105));
      for(let bar=1; bar<bars; bar++) {
        const [px,py,pz]=p(from+(to-from)*bar/bars,.173);
        art.box(px,pz,.011,.012,.130,py,iron,angle,'metal');
      }
    }
    art.box(u,w,.151,.128,.312,v,stone,angle,'granite');
    art.box(u,w,.166,.147,.026,v+.308,cap,angle,'granite');
    if(i%8===7) yield;
  }
  const [x,y,z]=p(1,.041);
  art.box(x,z,.151,.128,.338,y,cap,angle,'granite');
}

function gate(art: SiteArt, gate: Gate, axis: number) {
  const {point,opening,label}=gate;
  const q=yard(art,...point,axis);
  const floor=q.grade(0,0)+.045;
  for(const side of [-1,1]) {
    const u=opening*.5*side;
    q.box(u,0,.205,.204,.402,floor,stone,'granite');
    q.box(u,0,.236,.229,.047,floor+.390,cap,'granite');
    // Gate leaves rest along the inside of each cheek, clear of the driveway.
    for(const height of [.036,.199]) q.box(u,-.227,.024,.440,.014,floor+height,iron,'metal');
    for(const offset of [-.38,-.30,-.22,-.14,-.06]) q.box(u,offset,.031,.013,.183,floor+.04,iron,'metal');
  }
  const sign=q.rectangle(-opening*.66,-.025,.518,.154);
  art.prism(sign,floor+.081,.223,stone,cap,[],'granite');
  const front=edgeFacing(walls(art,sign),1,0);
  word(front,label,.5,floor+.201,label.length>9 ? .009 : .013,'#464740');
}

function booth(art: SiteArt, point: MapPoint, turn: number, ticket: boolean) {
  const s=yard(art,...point,turn), y=s.grade(0,0)+.072;
  const width=ticket ? .86 : .43, depth=ticket ? .47 : .39;
  const footprint=s.rectangle(0,0,width,depth);
  art.prism(footprint,y,.255,'#d2c9b6',cap,[],'lime-plaster');
  s.box(0,0,width+.071,depth+.063,.047,y+.251,'#a4a8a0');
  const face=edgeFacing(walls(art,footprint),0,1);
  if(ticket) {
    face.panel(.14,.57,y+.087,y+.183,'#52625f','glass');
    face.ledge(.11,.60,y+.067,y+.089,.062,stone);
    word(face,'TICKETS',.43,y+.218,.012,'#53564d');
  } else face.panel(.17,.83,y+.111,y+.208,'#64716c','glass');
  art.glow(point[0],y+.302,point[1],1.8,1.3);
}

function paintStall(art: SiteArt, boundary: Ring, q: ReturnType<typeof yard>, u: number, v: number, size: number, depth: number) {
  const outline=q.rectangle(u,v,size,depth);
  if(!outline.every(([x,z])=>pointInPolygon(x,z,boundary))) return false;
  art.path([outline[0],outline[1],outline[2]],.017,.114,marking);
  return true;
}

function *northLot(art: SiteArt) {
  art.grade(tombsParking,.075,paving);
  art.path([...tombsParking,tombsParking[0]],.095,.106,cap);
  art.path([[-690.107,85.80],[-689.98,84.05],[-689.57,83.52]],.53,.124,paving);
  const row=yard(art,-689.45,82.66,-.14);
  const colors=['#aeb4b0','#5c6970','#ddded3','#a8a3a5','#6c7872','#b2b2a7'];
  for(const sign of [-1,1]) {
    for(let i=0; i<14; i++) {
      const u=(i-6.5)*.267, v=sign*.82;
      if(!paintStall(art,tombsParking,row,u,v,.267,.51)) continue;
      if((i*3+sign+7)%7<3) parkedCar(art,...row.at(u,v),row.turn+sign*Math.PI/2,colors[(i+sign+7)%colors.length]);
    }
    yield;
  }
  const q=yard(art,-691.60,83.47,-.14);
  q.box(0,0,.079,.07,.21,q.grade(0,0)+.09,iron,'metal');
  const p=q.rectangle(0,0,.177,.028);
  art.prism(p,q.grade(0,0)+.232,.15,'#69777a','#69777a',[],'metal');
  word(edgeFacing(walls(art,p),1,0),'P',.5,q.grade(0,0)+.301,.020,'#ded8c4');
}

function *deccanFrontage(art: SiteArt) {
  // Current open lane and cobbled curb apron, separate from the interpretation centre works.
  const inbound: Ring = [[-685.93,100.64],deccanEntry,[-688.56,101.31],[-689.37,102.16],[-690.41,104.22]];
  const outbound: Ring = [[-690.52,105.18],[-690.30,107.17],[-689.52,108.32],deccanExit,[-687.07,109.49]];
  const parkingApproach: Ring = [[-689.68,107.91],[-690.34,109.64],[-690.88,113.52],[-691.26,116.56],[-691.87,122.44],[-692.68,125.94]];
  for(const [points,width] of [[inbound,.64],[outbound,.65],[parkingApproach,.55]] as [Ring,number][]) {
    art.path(points,width+.135,.153,cap);
    art.path(points,width,.170,paving);
    yield;
  }
  const pedestrian: Ring=[[-690.21,108.47],deccanVisitorGate,[-693.69,107.45],[-697.41,105.18],[-698.52,104.15]];
  art.path(pedestrian,.39,.148,cap);
  art.grade(deccanParking,.079,paving);
  const q=yard(art,-691.0,117.51,1.683);
  // The park's 2025 site photograph shows parked cars facing the shared aisle on both sides.
  for(const side of [-1,1]) {
    for(let i=0; i<38; i++) {
      const u=(i-18.5)*.334,v=side*.59;
      if(!paintStall(art,deccanParking,q,u,v,.313,.52)) continue;
      if((i+side+2)%6===1 || i%7===2) parkedCar(art,...q.at(u,v),q.turn+side*Math.PI/2,['#aaa89c','#677577','#bbc1bc'][i%3]);
      if(i%10===9) yield;
    }
  }
  // Low landscape divider and walkway behind the bays, following the visible inner edge.
  const inner: Ring = [[-690.35,109.14],[-691.50,116.48],[-692.07,121.77],[-692.42,126.59]];
  art.path(inner,.18,.102,'#8d946d');
  art.path([[-692.17,126.56],[-693.89,126.35],[-696.52,124.91]],.27,.143,paving);
  gate(art,{point:deccanVisitorGate,opening:.76,label:'PARK ENTRY'},1.64);
  yield* grille(art,[-691.47,108.11],[-692.01,111.43],false);
  booth(art,[-692.07,108.25],-.14,true);
  booth(art,[-689.26,109.64],-.10,false);
  yield;
}

function *gardenAmphitheatre(art: SiteArt) {
  // The bowl, terrace and west apron are visible north of the interpretation-centre works.
  const q=yard(art,-696.02,91.71,.094);
  const y=q.grade(0,0)+.091;
  const bowl=(r: number) => Array.from({length:17},(_,i)=>{
    const a=-Math.PI*.55+i*Math.PI*1.10/16;
    return q.at(Math.cos(a)*r,Math.sin(a)*r*1.25);
  });
  art.grade(amphitheatreFootprint,.076,paving);
  const stage: Ring=[q.at(-.56,-.64),...bowl(.66),q.at(-.61,.67)];
  art.prism(stage,y-.09,.09,'#8b887b','#92978e',[],'granite');
  for(let step=0; step<7; step++) {
    const radius=.67+step*.134;
    const outer=bowl(radius+.139),inner=bowl(radius).reverse();
    art.prism([...outer,...inner],y-.047,.073+step*.037,stone,step%2 ? '#b2aa99' : cap,[],'granite');
    yield;
  }
  art.path([[-698.10,91.80],[-697.28,91.64],[-696.44,91.65]],.46,.123,paving);
  art.path([[-696.55,90.40],[-696.58,89.56],[-696.06,88.45]],.27,.122,paving);
}

export function *buildQutbAccess(art: SiteArt, surveyedBoundary: Ring) {
  const boundary=exterior(surveyedBoundary);
  for(let i=0; i<boundary.length; i++) {
    const a=boundary[i], b=boundary[(i+1)%boundary.length];
    const isFortRoad=a[0]>-691.1 && b[0]>-691.1 && a[1]>=77 && b[1]<=131;
    for(const [from,to] of wallSpan(a,b,isFortRoad ? entries : [])) {
      const middleZ=(from[1]+to[1])/2;
      if(isFortRoad) yield* grille(art,from,to,middleZ>93.5&&middleZ<110);
      else yield* masonry(art,from,to);
      yield;
    }
  }
  gate(art,entries[0],1.43);
  gate(art,entries[1],1.69);
  gate(art,entries[2],1.69);
  yield;
  const approach: Ring=[[-684.693,84.621],tombsGate,[-688.86,85.58],[-690.286,85.827]];
  art.path(approach,.64,.174,cap);
  art.path(approach,.53,.186,paving);
  booth(art,[-692.68,85.14],-.08,true);
  yield* northLot(art);
  yield* deccanFrontage(art);
  yield* gardenAmphitheatre(art);
}
