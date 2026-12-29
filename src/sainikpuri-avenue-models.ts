import * as T from 'three';
import { createCarGeometry } from './road-vehicle-art';
import { applySiteCoverage } from './site-detail-fade';
import { foodCourt, foodFront } from './sainikpuri-kiosks';
import { edgeFacing, facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { block, glazedLevel, lettering, raisedPlanter, roof } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';
import type { SainikpuriVenueKey } from './sainikpuri-avenue-places';
import type { CitySite } from './city-site-places';
import type { SiteSurvey } from './heritage-site-models';
import { sainikpuriAvenueBlocks, sainikpuriAvenueSites } from './sainikpuri-avenue-places';
import blockIndex from './sainikpuri-block-index.json';
import gardenSurvey from './sainikpuri-gardens.json';
import vergeSurvey from './sainikpuri-verges.json';
import blockSurvey from './sainikpuri-block-survey.json';

const iron='#454a46',warm='#f1c893';
const glass=['#48636b','#526e76','#687e81','#52656a'];
const frames=['#778b8c','#91a0a0','#8d9c9c','#7c9095'];

function siteFrame(x:number,z:number,angle:number) {
  const cos=Math.cos(angle),sin=Math.sin(angle);
  const at=(u:number,v:number):MapPoint=>[x+u*cos+v*sin,z-u*sin+v*cos];
  const rect=(u:number,v:number,w:number,d:number):Ring=>[
    at(u-w/2,v-d/2),at(u+w/2,v-d/2),at(u+w/2,v+d/2),at(u-w/2,v+d/2),
  ];
  return {x,z,angle,at,rect,heading:[sin,cos] as MapPoint};
}
type Plot = ReturnType<typeof siteFrame>;

function toPoint(face:Wall,t:number,v:number) {
  const [x,,z]=face.point(t,0,v);
  return [x,z] as MapPoint;
}

function glassBay(face:Wall,a:number,b:number,low:number,high:number,pitch=.21,light:string|null='#f7dabc',tint=glass) {
  const n=Math.max(1,Math.round(face.length*(b-a)/pitch));
  face.panel(a,b,low,high,iron,'solid',.022);
  for(let i=0;i<n;i++){
    const l=a+(b-a)*(i+.045)/n,r=a+(b-a)*(i+.955)/n;
    face.panel(l,r,low+.014,high-.016,tint[i%tint.length],'glass',.028);
    if(light&&i%4!==2)face.panel(l+.004,r-.004,low+.025,high-.026,light,'window-light',.031);
  }
}

function entryGlow(art:SiteArt,face:Wall,at:number,y:number,depth=.22,power=2.60) {
  const [x,z]=toPoint(face,at,depth);
  art.glow(x,z,y,1.86,power);
}
function edgeLight(art:SiteArt,face:Wall,a:number,b:number,y:number,depth:number,color=warm,width=.017) {
  art.surface([face.point(a,y,depth),face.point(a,y+width,depth),
    face.point(b,y+width,depth),face.point(b,y,depth)],color,'lamp');
}

function forecourt(art:SiteArt,face:Wall,depth:number,left=.01,right=.99,color='#aca79b') {
  const corner=(t:number,d:number)=>toPoint(face,t,d);
  art.grade([corner(left,.008),corner(right,.008),corner(right,depth),corner(left,depth)],.037,color);
  for(let d=.13;d<depth-.05;d+=.16)art.path([corner(left,d),corner(right,d)],.007,.047,'#8e8980');
  const cols=Math.max(2,Math.ceil(face.length*(right-left)/.19));
  for(let i=1;i<cols;i++){
    const t=left+(right-left)*i/cols;
    art.path([corner(t,.025),corner(t,depth-.01)],.006,.047,'#928d82');
  }
}

function stairs(face:Wall,a:number,b:number,base:number,rise:number,run:number,color:string,steps=4) {
  for(let i=0;i<steps;i++){
    const y=base+rise*(i+1)/steps;
    face.ledge(a,b,base-.018,y,run*(1-i/steps),color);
  }
}

function railing(art:SiteArt,face:Wall,a:number,b:number,y:number,depth:number,n=5) {
  for(const h of [.057,.107])
    art.beam(face.point(a,y+h,depth),face.point(b,y+h,depth),.012,'#b3b8b3');
  for(let i=0;i<=n;i++){
    const t=a+(b-a)*i/n;
    art.beam(face.point(t,y,depth),face.point(t,y+.112,depth),.011,'#a5afad');
  }
}

function canopy(art:SiteArt,face:Wall,a:number,b:number,y:number,depth:number,color:string,bulbs=6) {
  face.ledge(a,b,y,y+.049,depth,color);
  for(let i=0;i<bulbs;i++){
    const at=a+(b-a)*(i+.5)/bulbs;
    const [x,,z]=face.point(at,y,depth*.71);
    art.box(x,z,.014,.014,.008,y-.009,'#f2d2a5',0,'lamp');
  }
}

function flat(art:SiteArt,plot:Plot,w:number,d:number,h:number,wall:string,cap:string) {
  return block(art,{p:plot.rect(0,0,w,d),h},wall,cap,plot.heading);
}

function parkedCar(art:SiteArt,plot:Plot,u:number,v:number,color:string) {
  const [x,z]=plot.at(u,v),ground=art.floor(x,z)+.039;
  art.box(x,z,.17,.40,.073,ground+.016,color,plot.angle);
  art.box(...plot.at(u,v-.026),.145,.212,.060,ground+.073,'#526463',plot.angle,'glass');
  art.box(...plot.at(u,v-.038),.148,.155,.015,ground+.122,color,plot.angle);
  for(const side of [-1,1]){
    for(const end of [-1,1])
      art.box(...plot.at(u+side*.081,v+end*.128),.033,.069,.048,ground,'#444842',plot.angle);
    art.box(...plot.at(u+side*.050,v+.204),.045,.012,.026,ground+.045,'#c1c6be',plot.angle);
    art.box(...plot.at(u+side*.050,v-.204),.046,.012,.021,ground+.042,'#a25f55',plot.angle);
  }
}

function sideWindows(building:ReturnType<typeof block>,y:number,levels:number,step=.37) {
  for(const face of building.faces){
    if(face===building.front||face.length<.55)continue;
    for(let i=0;i<levels;i++)
      glazedLevel(face,i,y+i*step,y+(i+1)*step,{band:'punched',pitch:.43,colors:frames,frame:'#797c75'});
  }
}

// Street View and storefront photos establish the wall lines,
// podium breaks and front entrances. Roof outlines follow the aerial trace.

function* trueBlack(art:SiteArt) {
  // The glazed pavilion stands behind the parking court, east of E'woke at B/38.
  const f=siteFrame(862.08,-902.46,-.53);
  const hall:Ring=[[861.85,-903.29],[863.03,-902.57],[862.42,-901.65],[861.22,-902.36]];
  const {front,faces,grade:y,top}=block(art,{p:hall,h:.86},'#d9dcd3','#dbdbcf',f.heading);
  const roofRing=f.rect(-.035,.02,1.55,1.39);
  art.prism(roofRing,top-.008,.061,'#c7cdc4','#dedfd4');
  roofEdge(art,roofRing,top+.047,'#d0d4cc',.028);
  const wallGlass=['#809d99','#769c9c','#9eb0aa','#8ea5a1'];
  for(const face of faces){
    const publicFace=face===front||face.nx>.60;
    if(!publicFace){
      glazedLevel(face,0,y+.05,y+.79,{band:'punched',pitch:.36,colors:wallGlass,frame:'#c5ccc2'});
      continue;
    }
    glassBay(face,.047,.947,y+.076,y+.494,.225,'#dfc6a0',wallGlass);
    glassBay(face,.047,.947,y+.533,y+.792,.225,'#e7d2b4',wallGlass);
    for(let i=0;i<=6;i++){
      const t=.033+i*.155;
      face.ledge(t-.009,t+.009,y+.069,y+.815,.060,'#e1e2d6');
    }
    face.ledge(.022,.975,y+.482,y+.535,.058,'#e3e3d9');
    face.ledge(.022,.975,y+.789,y+.830,.052,'#e5e3d7');
    // Timber ceiling baffles and the cafe counter remain visible through the front glazing.
    for(let i=0;i<11;i++){
      const t=.052+i*.083;
      face.panel(t,t+.018,y+.752,y+.784,'#b8a587','solid',.032);
    }
    face.panel(.25,.66,y+.128,y+.182,'#aa8155','solid',.035);
    for(let i=0;i<8;i++){
      const t=.251+i*.051;
      face.panel(t,t+.003,y+.128,y+.183,'#d2b892','solid',.038);
    }
  }
  canopy(art,front,.312,.824,y+.522,.164,'#e1e2d7',6);
  front.ledge(.403,.779,y+.633,y+.716,.099,'#ecece1');
  facadeMark(front,'TRUE BLACK',.59,y+.675,front.length*.36,.081,.11,'#333936',false);
  front.ledge(.31,.687,y+.066,y+.099,.106,'#c3c3b6');
  stairs(front,.32,.67,y+.027,.081,.18,'#aeb0a4',4);
  forecourt(art,front,1.26,.009,.984,'#acaea5');
  art.path([toPoint(front,.50,.17),toPoint(front,.50,.87),toPoint(front,.50,1.45)],.33,.052,'#bebfb2');
  const parking=siteFrame(...toPoint(front,.22,.91),f.angle);
  parkedCar(art,parking,-.33,.015,'#b7beb8');
  parkedCar(art,parking,0,.03,'#545c63');
  const sideGarden=f.rect(.834,.17,.19,1.6);
  art.grade(sideGarden,.039,'#768365');
  for(const v of [-.53,-.10,.34,.72,.94]){
    raisedPlanter(art,...f.at(.825,v),f.angle,.13);
    art.tree(...f.at(.843,v),.30,'#6b885d',true);
  }
  for(const [u,v,h] of [[-.69,1.38,.98],[.79,1.48,.98],[-.75,-.63,.87]]){
    art.tree(...f.at(u,v),h,'#637d56');
  }
  yield* buildFrontage(art,[
    [[860.45,-901.24],[860.84,-901.77],[861.16,-902.52],[861.70,-903.50],[862.00,-903.63]],
    [[862.00,-903.63],[863.21,-902.89],[863.47,-902.54],[862.98,-901.78],[862.72,-901.25]],
  ],{masonry:'#bfc7b9',cap:'#d3d5c9',iron:'#78827a',base:.315,rail:0,pitch:.83});
  // A roadside curb returns into the tall side wall while the parking and entry stay open.
  yield* buildFrontage(art,[[[862.72,-901.25],[862.37,-901.43]]],
    {masonry:'#aeb1a0',cap:'#c7c8ba',iron:iron,base:.084,rail:0,pitch:.46});
  // March 2026 imagery shows the former shed beside the pavilion as an open gravel court.
  art.grade([[862.74,-901.18],[863.16,-902.01],[863.58,-901.86],[863.07,-900.86]],.032,'#b3a797');
  const [ex,ez]=toPoint(front,.51,.297);
  art.glow(ex,ez,y+.43,1.75,1.9);
  const [sx,sz]=toPoint(front,.88,.76);
  art.glow(sx,sz,y+.20,1.0,1.3);
  yield;
}


function* forefathers(art:SiteArt) {
  const f=siteFrame(846.47,-906.07,2.62);
  const outer=flat(art,f,2.76,1.87,1.25,'#888d85','#9d9f95');
  const {front,grade:y,top}=outer;
  forecourt(art,front,.47,.018,.982,'#908d82');
  glassBay(front,.04,.95,y+.083,y+.44,.21,'#d2a66f');
  glassBay(front,.51,.94,y+.57,y+1.018,.19,'#d1b28a');
  front.ledge(.48,.97,y+.52,y+.563,.19,'#806252');
  front.ledge(.50,.955,y+.555,y+.615,.16,'#82634e');
  lettering(front,'FOREFATHERS',y+.826,'#ffdfab',.031,.26,.044);
  lettering(front,'SAINIKPURI',y+.733,'#f8daaa',.011,.26,.045);
  for(let i=1;i<8;i++)front.panel(.024,.47,y+.57+i*.067,y+.574+i*.067,'#777d75','solid',.013);
  for(let i=0;i<8;i++){
    const [x,z]=toPoint(front,.53+i*.056,.126);
    art.ellipsoid(x,z,y+.648,.062,.054,.066,i%3?'#638058':'#52754e');
  }
  roofEdge(art,outer.part.p,top+.032,'#7e857d',.057);
  art.prism(f.rect(.27,-.26,1.22,.95),top,.17,'#81867c','#999b8e');
  for(const u of [-1.02,-.78,-.54,-.30,.64,.88,1.10]){
    const [x,z]=f.at(u,.80);
    art.box(x,z,.19,.20,.06,top,'#81776b',f.angle);
    art.ellipsoid(x,z,top+.127,.074,.112,.058,u>0?'#668b57':'#56754e');
    art.ellipsoid(x,z,top+.193,.051,.075,.061,'#759662');
  }
  // Continuous side walls and street panels leave the visible entrance gap.
  const a=f.at(-1.36,1.10), b=f.at(-.76,1.10), c=f.at(-.24,1.10), d=f.at(1.36,1.10);
  yield* buildFrontage(art,[[b,a,f.at(-1.36,-1.02),f.at(1.36,-1.02),d,c]],{
    masonry:'#83877e',cap:'#95998d',iron:'#665046',base:.19,rail:.087,pitch:.58,picketSpacing:.043,
  });
  const screen=walls(art,[f.at(-.78,1.12),f.at(-1.30,1.12),f.at(-1.30,1.08),f.at(-.78,1.08)]);
  const panel=edgeFacing(screen,...f.heading);
  panel.ledge(.015,.985,y+.113,y+.291,.024,'#333e3d');
  panel.panel(.045,.955,y+.141,y+.274,'#56595a','glass',.029);
  panel.panel(.07,.93,y+.147,y+.174,'#a96653','lamp',.030);
  panel.panel(.07,.93,y+.182,y+.221,'#606d74','solid',.030);
  for(let i=0;i<8;i++){
    const t=.24+i*.058;
    panel.panel(t,t+.046,y+.166,y+.181+(i%3)*.011,'#9b6e60','lamp',.031);
  }
  for(const u of [-1.31,-.83,.03,.37,.70,1.03,1.33]){
    const [x,z]=f.at(u,1.02);
    art.tree(x,z,.28,'#678c54',true);
  }
  art.path([f.at(-.50,1.43),f.at(-.50,.80)],.34,.047,'#a8a399');
  canopy(art,front,.49,.95,y+.43,.29,'#5a5247');
  entryGlow(art,front,.74,y+.23,.33);
  yield;
}

function* thirdWave(art:SiteArt) {
  const front=[839.37,-911.10] as MapPoint, end=[842.06,-909.46] as MapPoint;
  const f=siteFrame(840.15,-909.44,2.59);
  const p:Ring=[front,end,[841.05,-907.78],[838.40,-909.39]];
  const outer=block(art,{p,h:1.34},'#c7c9c0','#b1b0a6',f.heading);
  const {front:fa,grade:y}=outer;
  forecourt(art,fa,.45,.015,.98,'#a7a49a');
  fa.panel(.02,.98,y+.025,y+.20,'#373d3a','solid',.017);
  fa.ledge(.02,.98,y+.181,y+.229,.143,'#bdb6aa');
  stairs(fa,.62,.98,y+.03,.198,.38,'#b0b0a5',8);
  railing(art,fa,.02,.60,y+.229,.147,7);
  for(const t of [.62,.98]){
    art.beam(fa.point(t,y+.145,.39),fa.point(t,y+.34,.15),.012,'#adb6b3');
  }
  glassBay(fa,.25,.98,y+.237,y+.53,.18,'#efa36c');
  glassBay(fa,.025,.24,y+.237,y+.53,.18,'#f4cead',['#759b99','#6d928f']);
  fa.ledge(.25,.985,y+.51,y+.638,.052,'#343c3d');
  fa.ledge(.023,.245,y+.515,y+.632,.055,'#7daeaa');
  fa.panel(.035,.234,y+.533,y+.617,'#a37371','solid',.059);
  facadeMark(fa,'THEOBROMA',.135,y+.575,fa.length*.189,.081,.067,'#fff0e5');
  facadeMark(fa,'THIRD WAVE',.70,y+.575,fa.length*.49,.117,.065,'#fff0d9');
  for(const [a,b] of [[.028,.32],[.345,.642],[.667,.972]]){
    glassBay(fa,a,b,y+.657,y+.887,.21,'#b3b9b3');
    glassBay(fa,a,b,y+1.012,y+1.245,.21,'#d0cfc0');
  }
  fa.ledge(.022,.979,y+.887,y+.993,.05,'#343a3d');
  lettering(fa,'IRON PARADISE',y+.94,'#ebeee7',.022,.51,.065);
  fa.ledge(.31,.69,y+1.222,y+1.345,.043,'#454741');
  lettering(fa,'AL MARKAZ MANDI',y+1.289,'#e5bb57',.016,.50,.054);
  sideWindows(outer,y+.19,3);
  roof(art,outer,'#bcbdb2');
  entryGlow(art,fa,.74,y+.36,.20);
  entryGlow(art,fa,.12,y+.36,.22,1.65);
  yield;
}

function* bakers(art:SiteArt) {
  const f=siteFrame(824.85,-919.10,2.61);
  const outer=flat(art,f,2.17,1.44,.82,'#c6a081','#b5aa99');
  const {front,grade:y}=outer;
  forecourt(art,front,.34,.01,.99,'#b38d74');
  stairs(front,.07,.94,y+.039,.077,.18,'#826957',3);
  glassBay(front,.065,.94,y+.118,y+.45,.26,'#f3b57a',['#655649','#756557','#56645d']);
  for(const t of [.10,.37,.71,.93])
    front.ledge(t-.022,t+.022,y+.12,y+.448,.048,'#cd925a');
  canopy(art,front,.022,.978,y+.449,.164,'#ac4e3a',7);
  for(let i=0;i<15;i++){
    const a=.038+i*.062;
    front.panel(a,a+.057,y+.428,y+.455,i%2?'#e9b257':'#e3a252','solid',.166);
  }
  front.ledge(.022,.978,y+.497,y+.647,.091,'#f0dec0');
  lettering(front,'5TH AVENUE BAKERS',y+.586,'#9f3028',.023,.56,.099,false);
  art.cylinder(...toPoint(front,.115,.103),.049,.014,y+.543,'#d5aa58',12);
  glassBay(front,.12,.884,y+.672,y+.787,.24,'#b9a28b',['#657975','#78817a']);
  roof(art,outer,'#bdb19d',false);
  entryGlow(art,front,.46,y+.26,.19,3.2);
  yield;
}

function seat(art:SiteArt,f:Plot,u:number,v:number,y:number,color='#9d775a') {
  art.cylinder(...f.at(u,v),.014,.076,y,'#544f44',6);
  art.cylinder(...f.at(u,v),.068,.015,y+.071,color,10);
  for(const side of [-1,1]){
    art.box(...f.at(u+side*.100,v),.052,.057,.039,y,color,f.angle);
    art.box(...f.at(u+side*.125,v),.012,.055,.040,y+.039,'#635344',f.angle);
  }
}

function diningShelter(art:SiteArt,f:Plot,u:number,v:number,w:number,d:number,y:number,h:number,color:string) {
  art.box(...f.at(u,v),w,d,.033,y+h,color,f.angle,'metal');
  for(const du of [-w/2+.033,w/2-.033])for(const dv of [-d/2+.033,d/2-.033])
    art.box(...f.at(u+du,v+dv),.033,.034,h,y,'#5b5041',f.angle);
  for(const du of [-w*.29,0,w*.29]){
    art.box(...f.at(u+du,v),.010,.010,.046,y+h-.050,'#4d4b41',f.angle);
    art.cylinder(...f.at(u+du,v),.033,.017,y+h-.061,'#efd3a0',8,.033,'lamp');
  }
}

function* koi(art:SiteArt) {
  const f=siteFrame(819.25,-927.71,-.51);
  // Urban Narratives, Koi & Co ground and first-floor plans. The pool and two
  // diagonal roof lines share a vertex at the front of the open courtyard.
  const local=(ring:Ring)=>ring.map(([u,v])=>f.at(u,v));
  const pond=local([[-.95,-.88],[-.74,-1.89],[.09,-1.96],[.99,-1.20],[-.17,-.026]]);
  const y=Math.max(art.floor(f.x,f.z),...pond.map(([x,z])=>art.floor(x,z)));
  const p=(u:number,v:number,h:number):Point3=>{
    const [x,z]=f.at(u,v);
    return [x,y+h,z];
  };
  const brick='#a9553d',cap='#bc7154',steel='#393a35',wood='#79503a';
  const arc:Point3[]=Array.from({length:19},(_,i)=>{
    const angle=-.64+i*(Math.PI/2+.64)/18;
    return [.51+.90*Math.sin(angle),-.29+.90*Math.cos(angle),.50+.18*Math.exp(-((angle+.21)**2)/.12)];
  });
  const back:Ring=[[-1.54,.54],[-1.54,-1.94],[1.31,-2.11],[1.41,-1.24],[1.41,-.29]];
  const curve:Ring=arc.map(([u,v])=>[u,v]);
  const shape=local([...back,...curve.slice(0,-1).reverse(),[-.29,.44],[-.60,.54]]);
  const apron=curve.map(([u,v]):MapPoint=>[.51+1.24*(u-.51),-.29+1.24*(v+.29)]);
  art.grade(local([...curve,...apron.reverse()]),.033,'#b3a998');
  art.prism(shape,y-.20,.29,'#7e6853','#baa88e',[pond]);
  art.water(pond,0,'#426d69',[],y+.030);
  for(const side of walls(art,pond,true))side.ledge(0,1,y+.046,y+.106,.023,'#78695a');
  for(const [u,v,a] of [[-.30,-.24,.4],[-.54,-.57,1.5],[.13,-.76,.9],[.53,-1.23,.55],[.24,-1.01,.25]]){
    art.box(...f.at(u,v),.054,.018,.006,y+.036,'#e58942',f.angle+a);
    art.box(...f.at(u,v),.018,.019,.006,y+.038,'#f9eacf',f.angle+a);
  }
  art.prism(f.rect(-.41,-1.325,.70,1.20),y+.066,.058,wood,'#d6c6ab');
  art.prism(local([[-.06,-1.82],[.34,-1.82],[.60,-1.56],[-.06,-1.56]]),y+.069,.055,wood,'#d6c6ab');
  for(const [u,v,a,b] of [[-.76,-1.89,-.76,-.725],[-.76,-.725,-.06,-.725],[-.06,-.725,-.06,-1.56]]){
    for(let i=0;i<=4;i++){
      const t=i/4;
      art.box(...f.at(u+(a-u)*t,v+(b-v)*t),.009,.009,.108,y+.124,steel,f.angle);
    }
    for(const h of [.17,.231])art.beam(p(u,v,h),p(a,b,h),.008,steel);
  }
  for(const v of [-1.72,-1.40,-1.06])for(const u of [-.58,-.24])seat(art,f,u,v,y+.124);
  art.tree(...f.at(-1.22,-1.53),.94,'#3b6744');
  art.tree(...f.at(-.93,-1.78),.58,'#57784a',true);
  yield;

  // The brick parapet dips into the doorway, then sweeps around the corner.
  // Use one continuous profile for cladding, coping and the terrace outline.
  const wall=(nodes:Point3[],base:number)=>{
    for(let i=1;i<nodes.length;i++){
      const [u,v,h]=nodes[i-1],[a,b,k]=nodes[i];
      art.surface([p(u,v,base),p(a,b,base),p(a,b,k),p(u,v,h)],brick);
      art.beam(p(u,v,h),p(a,b,k),.028,cap);
    }
  };
  wall(back.map(([u,v])=>[u,v,.50]),.068);
  wall(arc,.066);
  const crest:Point3[]=Array.from({length:15},(_,i)=>{
    const u=-1.54+i*1.25/14;
    return [u,.44,.50+.25*Math.exp(-((u+.635)**2)/.085)];
  });
  wall(crest,.09);
  const lattice=edgeFacing(walls(art,f.rect(-.449,.431,.318,.024)),...f.heading);
  for(let j=0;j<12;j++){
    const row=y+.136+j*.031;
    for(let k=0;k<6;k++){
      const t=.03+.154*k+.072*(j%2);
      lattice.panel(t,t+.093,row,row+.014,'#573627','solid',.003);
    }
  }
  // The glazed ice cream counter is on the left of the restaurant, facing
  // the pavement. Its navy sign is over the right pane (April 2025 panorama).
  const ice=f.rect(-1.07,.38,.93,.41);
  art.prism(ice,y+.084,.341,'#908878','#bba68d');
  const counter=edgeFacing(walls(art,ice),...f.heading);
  glassBay(counter,.008,.992,y+.106,y+.407,.16,'#f2d7a6',['#698b89','#6f9491','#507471']);
  counter.ledge(0,1,y+.411,y+.441,.058,steel);
  counter.ledge(.04,.33,y+.323,y+.469,.063,'#141c50');
  facadeMark(counter,'SCREAM',.185,y+.396,.247,.134,.069,'#ffffff');
  counter.ledge(.36,.955,y+.12,y+.165,.061,'#c1a587');
  yield;

  // Upper dining area and clay-tile pitched wings around the open water.
  const terrace=local([[-.17,0],[1.05,-1.22],[1.41,-1.24],...curve.slice().reverse(),[-.29,.44]]);
  art.prism(terrace,y+.40,.034,'#805441','#b6825c');
  for(const [u,v] of [[.20,.23],[.60,.21],[.98,.118],[1.16,-.24],[1.17,-.60]]){
    seat(art,f,u,v,y+.434,'#cf9968');
  }
  const pitch=(a:Point3,b:Point3,c:Point3,d:Point3,count:number)=>{
    const lerp=([u,v,h]:Point3,[x,z,k]:Point3,t:number)=>p(u+(x-u)*t,v+(z-v)*t,h+(k-h)*t);

    art.beam(p(...a),p(...b),.032,wood);
    for(let i=0;i<=count;i++){
      const start=lerp(a,b,i/count),end=lerp(d,c,i/count);
      if(i<count)art.surface([start,lerp(a,b,(i+1)/count),lerp(d,c,(i+1)/count),end],'#a45a3e');
      art.beam(start,end,.014,'#ca7751');
      if(i%4!==0)continue;
      const [x,top,z]=lerp(a,b,i/count);
      art.box(x,z,.024,.026,top-y-.09,y+.09,steel,f.angle);
      if(i>0&&i<count){
        const [x,h,z]=lerp(a,b,(i-.5)/count);
        art.cylinder(x,z,.004,.10,h-.10,steel,4);
        art.cylinder(x,z,.031,.035,h-.13,'#f8c578',7,.016,'lamp');
      }
    }
  };
  pitch([-1.54,-1.34,.49],[-.17,0,.49],[-.66,.42,.732],[-1.54,-.43,.732],24);
  pitch([-.17,0,.49],[1.05,-1.22,.49],[1.41,-1.18,.80],[.17,.37,.80],24);
  pitch([.10,-1.99,.49],[1.05,-1.22,.49],[1.41,-1.18,.80],[.65,-2.046,.80],16);
  art.surface([p(-1.54,-.43,.732),p(-.66,.42,.732),p(-1.54,.42,.50)],'#a85d3f');
  // The second nameplate faces into the dining court, under the rear eave.
  const bar=siteFrame(...f.at(.575,-1.605),f.angle-Math.atan2(.77,.95));
  const fascia=edgeFacing(walls(art,bar.rect(0,0,1.22,.036)),...bar.heading);
  fascia.ledge(.30,.70,y+.401,y+.49,.019,wood);
  facadeMark(fascia,'KOI & CO.',.5,y+.446,.371,.061,.023,'#f1dfb9');
  // Louvered terrace shade and its slim iron posts.
  for(const [a,b,c,d] of [[.17,.37,1.41,-1.18],[.43,.55,1.41,-.56]]){
    art.beam(p(a,b,.804),p(c,d,.804),.029,steel);
    for(const [u,v] of [[a,b],[c,d]])art.box(...f.at(u,v),.021,.021,.37,y+.434,steel,f.angle);
  }
  for(let i=0;i<=19;i++){
    const t=i/19;
    art.beam(p(.17+t*1.24,.37-t*1.55,.821),p(.43+t*.98,.55-t*1.11,.821),.027,'#ad7850');
  }
  yield;

  // Recessed doorway with an oval steel awning, stepped paving and a brass host stand.
  const door=f.rect(-.159,.328,.264,.054);
  art.prism(door,y+.087,.345,'#282e2a');
  const entry=edgeFacing(walls(art,door),...f.heading);
  glassBay(entry,.05,.95,y+.099,y+.388,.119,'#e8c290');
  const hood=local([[-.39,.39],[.73,.39],[.76,.67],[.68,.80],[.54,.87],
    [-.21,.87],[-.33,.81],[-.39,.706]]);
  art.prism(hood,y+.391,.026,steel,'#524842');
  for(const u of [-.26,-.06,.146,.35,.54])
    art.cylinder(...f.at(u,.758),.019,.009,y+.384,'#ffe0ac',7,.019,'lamp');
  const host=f.rect(.209,.669,.263,.094);
  art.prism(host,y+.057,.334,'#594736','#795737');
  const sign=edgeFacing(walls(art,host),...f.heading);
  sign.panel(.057,.943,y+.083,y+.374,'#362f26','solid',.007);
  facadeMark(sign,'KOI & CO.',.50,y+.233,.234,.055,.012,'#faddab');
  art.grade(f.rect(-.055,1.051,2.984,1.026),.035,'#b3a998');
  for(let i=0;i<3;i++){
    const step=local([[-.446,.34],[.022,.34],[.022,.82-.072*i],[-.04,.892-.072*i],
      [-.34,.892-.072*i],[-.446,.82-.072*i]]);
    art.prism(step,y+.028+.021*i,.021,'#957d68','#d5c9af');
  }
  // Free-standing menu easel beside the entry.
  art.surface([p(-.496,.893,.057),p(-.37,.893,.057),p(-.37,.849,.209),p(-.496,.849,.209)],steel);
  for(const u of [-.496,-.37]){
    art.beam(p(u,.899,.036),p(u,.849,.217),.012,wood);
    art.beam(p(u,.791,.036),p(u,.849,.217),.012,wood);
  }
  for(const [u,v] of [[-.63,.825],[-1.14,.825]]){
    art.cylinder(...f.at(u,v),.033,.107,y+.036,'#7a5543',8,.061);
    art.ellipsoid(...f.at(u,v),y+.17,.07,.088,.07,'#527343');
  }
  for(let i=6;i<arc.length;i+=2){
    const [u,v]=arc[i],x=.51+1.11*(u-.51),z=-.29+1.11*(v+.29);
    art.cylinder(...f.at(x,z),.059,.085,y+.04,'#88563a',7,.086);
    const h=i%4?.105:.142;
    art.rock(...f.at(x,z),y+.155,.087,h,i%4?'#496b45':'#3c613d');
    for(let j=0;j<5;j++){
      const a=j*2.51,u=Math.cos(a),v=Math.sin(a);
      art.surface([p(x,z,.146),p(x+.060*u-.031*v,z+.060*v+.031*u,.215),
        p(x+.12*u,z+.12*v,.15+h),p(x+.060*u+.031*v,z+.060*v-.031*u,.215)],'#64844c');
    }
  }
  art.path([f.at(-1.55,1.45),f.at(1.435,1.45)],.064,.044,'#a46b57');
  for(const u of [-1.386,-1.22])art.parkVehicle('scooter',...f.at(u,1.186),
    Math.atan2(f.heading[1],f.heading[0])-.37,.174,.053,u < -1.3 ?'#812e28':iron);
  art.pedestrianRoutes=[{path:[f.at(-.98,1.074),f.at(-.162,1.074),f.at(-.162,1.65)],
    count:3,speed:.105,offset:.048,passing:.052}];
  entryGlow(art,entry,.5,y+.268,.24,1.9);
  art.glow(...f.at(-1.05,.729),y+.269,1.25,1.62);
  art.glow(...f.at(-.38,-1.26),y+.38,1.46,1.65);
  yield;
}

// The illuminated window sheets stop behind the dark paired doors. Offsets
// follow the wall normal so the pulls, sill and transom stay on the facade.
function shopDoors(face:Wall,t:number,sill:number,head:number,width:number,color:string){
  const half=width*.5/face.length,bar=.012/face.length;
  face.ledge(t-half,t+half,sill,head,.055,color);
  for(const side of [-1,1]){
    const x=t+side*half*.5;
    face.panel(x-half*.5+bar*.66,x+half*.5-bar*.66,sill+.014,head-.019,
      side<0?'#264452':'#355361','glass',.059);
    face.panel(x-half*.5+bar*.66,x+half*.5-bar*.66,sill+.102,sill+.108,'#999f9e','solid',.061);
    const u=t+side*bar*1.58;
    face.ledge(u-bar*.34,u+bar*.34,sill+.073,sill+.146,.071,'#e7e0cc');
  }
  face.ledge(t-half-.005,t+half+.005,sill-.009,sill+.009,.083,'#a6a398');
}

function stairRail(art:SiteArt,face:Wall,t:number,foot:number,rise:number,run:number){
  const top=face.point(t,foot+rise,.072),bottom=face.point(t,foot,run-.012);
  const handle=([x,h,z]:Point3):Point3=>[x,h+.107,z];
  for(const p of [top,bottom])art.beam(p,handle(p),.012,'#87918d');
  art.beam(handle(top),handle(bottom),.013,'#b9bdb9');
}

function* blueTokai(art:SiteArt) {
  const f=siteFrame(786.04,-947.03,-.55);
  const outer=flat(art,f,1.16,1.87,1.54,'#a7755d','#aeab9d');
  const {front,grade:y,top}=outer;
  forecourt(art,front,.32,.018,.98,'#a9a59a');
  stairs(front,.027,.41,y+.026,.23,.31,'#b2a89a',7);
  front.ledge(.018,.98,y+.207,y+.253,.134,'#aea89d');
  railing(art,front,.43,.97,y+.254,.128,4);
  front.panel(.37,.98,y+.04,y+.203,'#444944','solid',.021);
  glassBay(front,.052,.94,y+.258,y+.547,.21,'#f0caa1');
  for(const low of [.63,.94,1.24])
    glassBay(front,.235,.956,y+low,y+low+.222,.23,low<.7?'#e7ca9d':'#afbcb6');
  front.ledge(.221,.958,y+.577,y+.634,.039,'#618795');
  front.ledge(.27,.918,y+.545,y+.715,.044,'#375d6b');
  facadeMark(front,'BLUE TOKAI',.594,y+.63,front.length*.594,.149,.052,'#f1ede0');
  // Tall terracotta-clad screen and pale perforations beside the glazing.
  front.ledge(.047,.184,y+.57,top-.061,.031,'#b98363');
  front.panel(.064,.166,y+.587,top-.071,'#897154','solid',.033);
  for(let i=0;i<23;i++)for(let j=0;j<3;j++){
    const h=y+.603+i*.037,t=.070+j*.032+(i%2)*.006;
    front.panel(t,t+.019,h,h+.015,'#e1c1a1','solid',.035);
  }
  sideWindows(outer,y+.23,4,.31);
  roof(art,outer,'#ab9688');
  shopDoors(front,.238,y+.258,y+.537,.217,'#5b453a');
  stairRail(art,front,.048,y+.026,.23,.31);
  stairRail(art,front,.398,y+.026,.23,.31);
  edgeLight(art,front,.064,.375,y+.543,.067,'#ffc98c',.008);
  entryGlow(art,front,.238,y+.49,.17);
  yield;
}

function* styleUnion(art:SiteArt) {
  const f=siteFrame(779.26,-946.73,2.58);
  const outer=flat(art,f,2.32,1.81,1.58,'#a8a89c','#acada2');
  const {front,grade:y,top}=outer;
  forecourt(art,front,.36,.02,.98,'#a19b8f');
  stairs(front,.15,.94,y+.034,.115,.21,'#5e625b',3);
  front.ledge(.014,.985,y+.108,top-.04,.026,'#353e3e');
  glassBay(front,.10,.954,y+.151,y+.506,.19,'#f3d8a3');
  glassBay(front,.04,.96,y+.561,y+.929,.22,null);
  glassBay(front,.036,.965,y+.965,y+1.266,.25,null);
  glassBay(front,.043,.96,y+1.305,top-.081,.26,'#8b9b99');
  for(const h of [.534,.949,1.511]){
    front.ledge(.018,.986,y+h-.034,y+h+.015,.039,'#303a3a');
    edgeLight(art,front,.035,.96,y+h-.016,.042,'#efcc48',.017);
  }
  lettering(front,'STYLE UNION',y+.747,'#e8f0ef',.046,.52,.053);
  front.ledge(.46,.89,y+.506,y+.543,.21,'#596560');
  shopDoors(front,.636,y+.15,y+.496,.32,'#2d3434');
  stairRail(art,front,.174,y+.034,.115,.21);
  stairRail(art,front,.903,y+.034,.115,.21);
  edgeLight(art,front,.46,.89,y+.51,.215,'#ffdd68',.009);
  entryGlow(art,front,.63,y+.324,.28);
  sideWindows(outer,y+.34,3,.38);
  roof(art,outer,'#525b58');
  const [x,z]=f.at(1.03,1.19),floor=art.floor(x,z);
  art.box(x,z,.20,.17,.024,floor+.043,'#a29c91',f.angle);
  art.box(x,z,.137,.096,.12,floor+.063,'#777e72',f.angle);
  art.box(x,z,.156,.11,.024,floor+.180,'#818877',f.angle);
  // Parallel bay across the narrow landing, alongside the utility cabinet.
  art.parkVehicle('car',...f.at(.52,1.197),-f.angle,.381,.048,'#bfc3bb');
  yield;
}

function* zudio(art:SiteArt) {
  const f=siteFrame(769.06,-954.33,.10);
  const outer=flat(art,f,3.19,2.41,1.83,'#b9ada1','#aba79f');
  const {front,grade:y,top}=outer;
  forecourt(art,front,.61,.02,.98,'#a19c93');
  art.parkVehicle('car',...f.at(1.09,1.658),Math.PI/2-f.angle,.39,.048,'#94966f');
  stairs(front,.09,.92,y+.042,.123,.22,'#555654',3);
  front.ledge(.013,.984,y+.12,top-.051,.037,'#35404a');
  for(const [low,high,color] of [[.15,.52,'#f0dfb9'],[.59,.94,'#eacfa6'],
    [.995,1.322,'#bdc9c6'],[1.392,1.721,'#c1ccc9']] as const){
    glassBay(front,.037,.97,y+low,y+high,.222,color,['#566a76','#5c727c','#637781']);
    front.ledge(.022,.977,y+low-.019,y+low+.014,.051,'#4b555c');
  }
  lettering(front,'ZUDIO',y+.766,'#f4f7f3',.078,.49,.062);
  front.ledge(.025,.975,y+1.332,y+1.385,.056,'#35404a');
  facadeMark(front,'CULT FIT',.76,y+1.359,.37,.048,.067,'#fffbed');
  canopy(art,front,.095,.925,y+.522,.257,'#596168',10);
  for(const t of [.23,.74]){
    shopDoors(front,t,y+.166,y+.504,.32,'#313d47');
    entryGlow(art,front,t,y+.355,.32,3.5);
  }
  for(const t of [.105,.48,.897])stairRail(art,front,t,y+.042,.123,.22);
  for(const t of [.36,.56])raisedPlanter(art,...toPoint(front,t,.422),f.angle,.386);
  sideWindows(outer,y+.16,4,.36);
  roof(art,outer,'#96948c');
  yield;
}

function* shoppersStop(art:SiteArt) {
  const f=siteFrame(896.62,-883.37,-.58);
  const outer=flat(art,f,4.73,3.30,1.84,'#c4c0b5','#bfc0b4');
  const {front,grade:y,top}=outer;
  forecourt(art,front,.72,.01,.99,'#aaa79b');
  // Carry the pedestrian approach out between the two parking courts.
  art.grade(f.rect(-.095,2.654,2.41,.573),.034,'#aba394');
  for(const u of [-.88,-.51,-.14,.23,.60,.97])art.path([f.at(u,2.37),f.at(u,2.93)],.008,.046,'#928d82');
  for(const v of [2.54,2.74])art.path([f.at(-1.28,v),f.at(1.10,v)],.007,.045,'#928d82');
  art.grade(f.rect(-1.78,2.69,.98,.60),.036,'#a39d8e');
  art.grade(f.rect(1.64,2.73,1.08,.73),.036,'#a39d8e');
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const u=side*(1.28+i*.31);
      art.path([f.at(u,2.41),f.at(u,2.93)],.014,.05,'#c7c4b2');
      if(i>0)art.parkVehicle('car',...f.at(u+side*.12,2.65),Math.PI/2-f.angle,.401,.046,
        i===1?'#c7c9c0':'#434f56');
    }
  }
  stairs(front,.13,.84,y+.043,.137,.258,'#8d8d82',4);
  // Sainikpuri X Road. A pale stone wing frames the glazed centre,
  // with a set-back slatted crown above the main fascia.
  front.panel(.012,.988,y+.14,top-.04,'#dddcd0','solid',.013);
  for(const [lo,hi] of [[.148,.494],[.563,.883],[.952,1.31],[1.378,1.69]])
    glassBay(front,.062,.783,y+lo,y+hi,.221,lo<.90?'#e3caab':null,['#597777','#657f7e','#5d797c']);
  glassBay(front,.788,.985,y+.158,y+.48,.166,'#f0c394');
  for(const t of [.032,.114,.198,.398,.583,.772,.932])
    front.ledge(t,t+.009,y+1.36,top-.024,.04,'#a6a7a1');
  for(const t of [.062,.757])
    front.ledge(t,t+.026,y+.121,y+1.385,.116,'#595d5d');
  front.ledge(.062,.783,y+1.312,y+1.387,.115,'#545a59');
  front.ledge(.088,.757,y+.93,y+1.303,.052,'#506260');
  facadeMark(front,'SHOPPERS STOP',.422,y+1.119,3.05,.35,.066,'#f1eee3');
  front.ledge(.09,.755,y+.486,y+.565,.052,'#505453');
  facadeMark(front,'SHOPPERS STOP',.42,y+.561,.75,.069,.071,'#f3efe1');
  canopy(art,front,.09,.675,y+.478,.232,'#474e4b',8);
  for(const t of [.123,.22,.44,.61])front.ledge(t-.008,t+.008,y+.14,y+.477,.145,'#575d58');
  front.ledge(.024,.884,y+1.703,y+1.82,.093,'#8c918a');
  art.box(...f.at(.23,1.25),3.86,.176,.385,top-.012,'#686e6c',f.angle);
  for(let i=0;i<34;i++)art.box(...f.at(-1.662+i*.114,1.35),.036,.068,.365,top-.01,'#c7c8be',f.angle);
  for(const [u,v,h] of [[-2.82,1.46,.99],[-2.75,2.16,.72],[2.90,2.13,.87]])
    art.tree(...f.at(u,v),h,'#386845');
  const service=edgeFacing(outer.faces,.85,.53);
  glassBay(service,.02,.20,y+.22,y+1.61,.33,'#bbbaab');
  service.panel(.75,.95,y+.046,y+.332,'#545950','solid',.021);
  const s=service.point(.18,0,.245), e=service.point(.92,0,.245);
  yield* buildFrontage(art,[[[s[0],s[2]],[e[0],e[2]]]],{
    masonry:'#bdb8a9',cap:'#cfcabc',iron:iron,base:.18,rail:0,pitch:1.17,
  });
  for(const t of [.12,.89]){
    const [x,z]=toPoint(front,t,.328);
    raisedPlanter(art,x,z,f.angle,.25);
  }
  shopDoors(front,.355,y+.181,y+.468,.391,'#424844');
  shopDoors(front,.693,y+.181,y+.468,.285,'#424844');
  for(const t of [.148,.528,.827])stairRail(art,front,t,y+.043,.137,.258);
  edgeLight(art,front,.092,.673,y+.481,.237,'#edce9d',.008);
  entryGlow(art,front,.36,y+.37,.34,3.15);
  entryGlow(art,front,.70,y+.37,.29,2.8);
  roof(art,outer,'#aaa99f');
  yield;
}

function lancet(art:SiteArt,face:Wall,t:number,y:number,w:number,h:number,color:string,lit=false) {
  const ring:[number,number][]=[[-.50,0],[.50,0],[.48,.27],[.42,.48],[.33,.66],[.20,.84],[0,1],
    [-.20,.84],[-.33,.66],[-.42,.48],[-.48,.27]];
  const outline=(width:number,height:number,z:number,offset:number)=>
    ring.map(([u,v])=>face.point(t+u*width/face.length,y+offset+v*height,z));
  art.surface(outline(w,h,.023,0),'#e5ccac');
  const opening=outline(w*.94,h*.95,.026,h*.018);
  art.surface(opening,color,lit?'glass':'solid');
  if(!lit)return;
  art.surface(outline(w*.91,h*.92,.028,h*.03),'#dec297','window-light');
  for(const m of [-.24,0,.24]){
    const x=t+w*m/face.length;
    art.beam(face.point(x,y+.026,.033),face.point(x,y+h*(.95-Math.abs(m)*1.28),.033),.011,'#c8c5ad');
  }
  face.panel(t-w*.45/face.length,t+w*.45/face.length,y+h*.33,y+h*.33+.012,'#c5bda1','solid',.034);
}

function* unitedChurch(art:SiteArt) {
  const f=siteFrame(774.20,-949.44,2.65);
  const body=flat(art,f,1.91,2.24,1.43,'#d6b899','#bcb4a1');
  const {front,grade:y,top}=body;
  for(const face of body.faces){
    if(face.nx*f.heading[0]+face.nz*f.heading[1]<-.45)continue;
    const n=face===front?3:face.length>2?3:2;
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,left=t-.435/n,right=t+.435/n;
      face.ledge(left,right,y+.055,y+.54,.011,'#a35e4d');
      lancet(art,face,t,y+.087,face.length*.63/n,.438,'#494b41');
      lancet(art,face,t,y+.581,face.length*.68/n,.565,'#648a97',true);
      face.ledge(left-.020,right+.022,y+.055,y+.13,.033,'#d4b38b');
    }
    face.ledge(.025,.976,y+.538,y+.565,.036,'#e3c6a1');
    face.ledge(.028,.975,top-.115,top-.066,.031,'#a15f50');
    entryGlow(art,face,.5,y+.29,.137,2.6);
    yield;
  }
  front.ledge(.24,.76,y+.53,y+.644,.043,'#9e604f');
  lettering(front,'UNITED CHURCH',y+.583,'#e6dbaf',.019,.50,.048);
  const side=edgeFacing(body.faces,-.86,.50);
  side.ledge(.25,.72,y+.52,y+.612,.036,'#d0a459');
  lettering(side,'UNITED CHURCH',y+.568,'#41466a',.017,.50,.046,false);
  const [x,z]=f.at(0,1.14);
  art.box(x,z,.040,.041,.215,top-.006,'#c8a779',f.angle);
  art.box(x,z,.172,.042,.039,top+.131,'#c8a779',f.angle);
  const annex=block(art,{p:[[774.61,-947.49],[772.74,-948.52],[772.05,-947.28],[773.92,-946.24]],h:.66},
    '#c3aa8d','#b7a58f',f.heading);
  sideWindows(annex,annex.grade+.05,2,.26);
  roof(art,annex,'#b8aa92',false);
  roof(art,body,'#d0b99b',false);
  forecourt(art,front,.22,.04,.96,'#b6a492');
  stairs(front,.35,.62,y+.037,.081,.177,'#a79884',3);
  railing(art,front,.06,.32,y+.039,.18,2);
  const court:Ring=[[773.98,-950.88],[775.92,-949.94],[774.00,-946.07],[772.06,-947.30]];
  const [a,b,c,d]=court;
  const left:MapPoint=[774.71,-950.58],right:MapPoint=[775.15,-950.34];
  yield* buildFrontage(art,[[right,b,c,d,a,left]],{
    masonry:'#c8b18c',cap:'#9b6752',iron:'#8a8c78',base:.15,rail:0,pitch:.78,
  });
}

function* gateway(art:SiteArt,f:Plot,scale=1,decorated=true) {
  const y=art.floor(f.x,f.z);
  const step='#565d61',creams=['#c0a05f','#c49c72','#8caaa0','#a77078'];
  for(const s of [-1,1]){
    art.box(...f.at(s*.29*scale,0),.34*scale,.71*scale,.14*scale,y,step,f.angle);
    art.box(...f.at(s*.29*scale,0),.239*scale,.63*scale,.35*scale,y+.14*scale,'#be9870',f.angle);
    for(const u of [s*.21,s*.36]){
      const [x,z]=f.at(u*scale,.34*scale);
      for(const [r,h,b,c] of [[.025,.276,.17,'#789c8e'],[.038,.026,.18,'#b77e71'],[.037,.028,.435,'#b87a75']] as const)
        art.cylinder(x,z,r*scale,h*scale,y+b*scale,c,8);
    }
  }
  art.box(f.x,f.z,.99*scale,.72*scale,.092*scale,y+.485*scale,'#caad68',f.angle);
  for(let t=0;t<4;t++){
    const w=(.93-t*.114)*scale,d=(.66-t*.083)*scale,low=y+(.561+t*.226)*scale;
    const ring=f.rect(0,0,w,d);
    art.prism(ring,low,.181*scale,creams[t],'#b29975',[],'architectural');
    art.box(f.x,f.z,w*1.025,d*1.04,.024*scale,low+.011*scale,'#7c9d8b',f.angle);
    art.box(f.x,f.z,w*1.056,d*1.09,.026*scale,low+.187*scale,'#a67175',f.angle);
    for(const face of walls(art,ring)){
      const n=Math.max(2,Math.round(face.length/(.154*scale)));
      for(let k=0;k<n;k++){
        const at=(k+.5)/n;
        face.panel(at-.32/n,at+.32/n,low+.031*scale,low+.157*scale,'#567470','solid',.009);
        const [x,,z]=face.point(at,low,.022*scale);
        art.ellipsoid(x,z,low+.096*scale,.034*scale,.052*scale,.022*scale,
          creams[(k+t)%2?1:3],f.angle);
        art.ellipsoid(x,z,low+.145*scale,.019*scale,.021*scale,.018*scale,'#d6ae76');
        if(decorated){
          for(const side of [-1,1]){
            const [x,,z]=face.point(at+side*.37/n,low,.023*scale);
            art.cylinder(x,z,.010*scale,.114*scale,low+.027*scale,'#d6b679',6);
          }
        }
      }
    }
    yield;
  }
  const high=y+1.447*scale;
  art.box(f.x,f.z,.53*scale,.34*scale,.037*scale,high,'#9f866e',f.angle);
  for(let i=-3;i<=3;i++){
    const [x,z]=f.at(i*.079*scale,0);
    art.profile(x,z,high+.036*scale,[[.019*scale,0],[.035*scale,.03*scale],[.014*scale,.062*scale],[0,.094*scale]],'#c4a064',8,'gold');
  }
}

function* temple(art:SiteArt) {
  // The painted east gate faces 1st Cross Road. The cream wall wraps both shrine courts.
  const compound:Ring=[[891.81,-915.13],[896.01,-915.19],[896.68,-914.58],[896.24,-909.13],
    [894.83,-909.09],[891.81,-909.04]];
  art.grade(compound,.041,'#b5a68a');
  const opening:Ring=[[896.55,-912.44],[896.49,-911.37]];
  yield* buildFrontage(art,[[opening[1],...compound.slice(3),...compound.slice(0,3),opening[0]]],{
    masonry:'#cfc3a2',cap:'#e3d4af',iron:'#927d54',base:.223,rail:0,pitch:.76,
  });
  const gate=siteFrame(896.51,-911.91,Math.PI/2);
  yield* gateway(art,gate);
  const landing=edgeFacing(walls(art,gate.rect(0,0,.68,.72)),1,0);
  const y=art.floor(gate.x,gate.z);
  stairs(landing,0,1,y+.032,.097,.24,'#575b58',4);
  art.path([[896.93,-911.90],[895.83,-911.90],[894.65,-911.90],[894.30,-913.77]],.46,.058,'#b0ab9e');
  art.path([[894.66,-911.90],[894.38,-910.30],[893.24,-910.24]],.32,.057,'#b0ab9e');
  for(const [x,z,w,d] of [[893.42,-913.89,2.60,1.57],[893.42,-910.38,2.56,1.45]]){
    const f=siteFrame(x,z,Math.PI/2);
    const inner=flat(art,f,w,d,.47,'#c6b796','#b2a88d');
    const {front,grade,top}=inner;
    art.prism(f.rect(0,0,w+.09,d+.08),grade,.113,'#a39884','#c6b89d');
    for(let t=0;t<3;t++){
      art.prism(f.rect(-w*.23,-.08,.97-t*.192,d*.58-t*.132),top+t*.088,.085,
        ['#c1ae88','#baa577','#adc0a3'][t],'#cbb68d');
    }
    art.dome(...f.at(-w*.23,-.08),.22,.22,top+.264,'#bd9b6c');
    art.cylinder(...f.at(-w*.23,-.08),.034,.086,top+.472,'#b99b52',8,.015,'gold');
    for(const t of [.16,.32,.48,.64,.80]){
      const [x,z]=toPoint(front,t,.029);
      art.box(x,z,.072,.071,.353,grade+.077,'#c1b08c',f.angle);
      art.box(x,z,.103,.095,.048,grade+.420,'#dbcca4',f.angle);
    }
    glassBay(front,.34,.66,grade+.14,grade+.411,.28,'#d6a278',['#626959']);
    roofEdge(art,inner.part.p,top+.018,'#c8b995',.042);
    entryGlow(art,front,.5,grade+.35,.11,3.2);
    yield;
  }
  art.prism([[894.86,-913.35],[895.50,-913.35],[895.50,-912.49],[894.86,-912.49]],
    art.floor(895.2,-912.9),.26,'#c7b89b','#b89a89');
  for(const z of [-912.33,-911.51])art.uplight(896.80,z,2.45,7.5);
  for(const [x,z] of [[892.19,-912.32],[892.02,-909.8],[896.26,-910.02],[895.67,-914.55]] as Ring)
    art.tree(x,z,.65,'#6e865a');
  for(const [x,z] of [[895.65,-911.57],[894.76,-912.89],[894.46,-910.07]] as Ring)
    poleLight(art,x,z,.49);
  yield;
}

function court(art:SiteArt,f:Plot,w:number,d:number,basketball:boolean) {
  art.grade(f.rect(0,0,w,d),.058,basketball?'#596e83':'#976f54');
  const path=(a:MapPoint,b:MapPoint,width=.011,color='#dedacf')=>art.path([f.at(...a),f.at(...b)],width,.073,color);
  const l=.46*w,h=.45*d,line:Ring=[[-l,-h],[l,-h],[l,h],[-l,h],[-l,-h]];
  art.path(line.map(p=>f.at(...p)),.014,.072,'#dcd8c4');
  path([-l,0],[l,0]);
  if(basketball){
    for(const side of [-1,1]){
      art.grade(f.rect(0,side*h*.78,w*.34,h*.44),.07,'#ab6b62');
      path([-w*.17,side*h*.56],[w*.17,side*h*.56]);
      const arc=Array.from({length:17},(_,i)=>f.at(Math.cos(i/16*Math.PI)*w*.33,side*(h-Math.sin(i/16*Math.PI)*h*.65)));
      art.path(arc,.011,.078,'#e0d9c4');
      const [x,z]=f.at(0,side*(h+.03)),floor=art.floor(x,z)+.072;
      art.cylinder(x,z,.019,.308,floor,'#c5c2ad',7);
      art.box(x,z,.181,.018,.103,floor+.274,'#dfdbc4',f.angle);
      art.cylinder(...f.at(0,side*(h-.10)),.041,.009,floor+.278,'#a16f59',10);
    }
  }else{
    for(const v of [-.43,.43]){
      path([-l,v],[l,v]);
      path([0,v],[0,v+Math.sign(v)*.33]);
    }
  }
}

function reservoir(art:SiteArt) {
  // The aerial shows a circular concrete roof, separate from the blue buildings on the street.
  const x=888.77,z=-909.37,y=art.floor(x,z);
  const grade=Math.min(...oval(x,z,1.96,1.94,44).map(point=>art.floor(...point)));
  const base=oval(x,z,1.98,1.96,44);
  art.grade(oval(x,z,2.06,2.025,44),.036,'#938a73');
  art.prism(base,grade-.030,y-grade+.139,'#aaa89a','#b6b0a0');
  const wall=oval(x,z,1.91,1.89,44), cap=oval(x,z,1.955,1.935,44);
  art.prism(wall,y+.106,.403,'#95978c','#8b8c82',[],'architectural');
  art.prism(cap,y+.501,.055,'#bbb8a9','#a3a193',[],'architectural');
  roofEdge(art,wall,y+.558,'#b2ae9e',.038);
  for(const face of walls(art,wall)){
    face.panel(.022,.977,y+.156,y+.487,'#8d9085','solid',.002);
    face.panel(.023,.976,y+.162,y+.179,'#9c9d8f','solid',.004);
  }
  for(const [a,b] of [[-.31,.48],[.22,-.40]]){
    art.box(x+a,z+b,.34,.29,.083,y+.552,'#938e7b',.39);
    art.box(x+a,z+b,.245,.205,.026,y+.630,'#73766a',.39,'metal');
  }
  for(const a of [-.9,-.35,.36,.89]){
    const h=Math.sqrt(1.85**2-a*a);
    art.beam([x+a,y+.561,z-h],[x+a,y+.561,z+h],.008,'#a9a698');
  }
  const west=block(art,{p:[[886.41,-908.82],[886.64,-909.38],[885.98,-909.65],[885.75,-909.10]],h:.36},
    '#5e7c91','#7e8c8f',[-.85,-.51]);
  roof(art,west,'#7d8b8d',false);
  west.front.panel(.34,.68,west.grade+.032,west.grade+.29,'#516365','metal');
}

function* memorialHall(art:SiteArt) {
  reservoir(art);
  // The driveway off 1st Cross Road serves the hall and the covered blue courts.
  const approach:Ring=[[885.32,-898.63],[885.33,-899.68],[885.63,-901.28],[886.54,-902.67],[885.78,-905.09]];
  art.path(approach,.42,.047,'#b7ad96');
  const parking=siteFrame(885.51,-901.92,.39);
  for(const [u,v,color] of [[-.42,.04,'#b6b4a7'],[-.12,.2,'#6b7064'],[.93,-.44,'#667b83']] as const)
    parkedCar(art,parking,u,v,color);
  art.path([[885.63,-901.28],[884.06,-901.21],[881.51,-902.14],[879.38,-902.30]],.31,.050,'#aa9a81');
  art.grade([[883.32,-905.91],[888.64,-904.02],[887.35,-901.21],[883.5,-902.76],[882.57,-904.16]],.04,'#b3a58b');
  const outer=block(art,{p:[[885.04,-902.96],[883.03,-903.56],[882.48,-901.71],[882.1,-901.83],[881.63,-900.25],
    [884.32,-899.45],[884.84,-901.18],[884.53,-901.27]],h:.89},'#d3c9b0','#c3baa3',[.92,.39]);
  const {front,grade:y,top}=outer;
  for(const edge of outer.faces){
    if(edge.length<.66)continue;
    for(const low of [.092,.482]){
      glassBay(edge,.08,.922,y+low,y+low+.251,.355,'#ddba88',['#575b50','#6d7160']);
      edge.ledge(.027,.972,y+low+.254,y+low+.293,.068,'#e5dcc4');
      for(const t of [.06,.31,.63,.947])edge.ledge(t-.021,t+.021,y+low-.019,y+low+.287,.078,'#e1d7bd');
    }
  }
  front.ledge(.20,.80,top-.168,top-.057,.091,'#465979');
  lettering(front,'BRIG M K RAO',top-.104,'#e4e1cf',.026,.50,.096);
  lettering(front,'MEMORIAL HALL',top-.142,'#d8dbcf',.010,.50,.096);
  stairs(front,.26,.78,y+.02,.096,.176,'#aeaa9b',3);
  entryGlow(art,front,.5,y+.21,.22,4.0);
  roof(art,outer,'#c8c0a9',false);
  yield;
  const sports:Ring[]=[
    [[885.08,-905.78],[886.13,-907.81],[884.73,-908.55],[883.68,-906.52]],
    [[886.87,-905.11],[887.81,-906.93],[886.13,-907.81],[885.19,-905.99]],
    [[888.85,-905.18],[889.28,-906],[887.74,-906.82],[887.31,-905.99]],
    [[881.98,-905.34],[880.76,-906.05],[879.43,-903.76],[880.65,-903.05]],
  ];
  for(const [i,p] of sports.entries()){
    const hall=block(art,{p,h:[.73,.76,.52,.48][i]},i<2?'#5d86a2':i===2?'#c9bea2':'#aca892',
      i<2?'#8495a2':'#b2ac96',[.42,.90]);
    const {front,axis,top,grade}=hall;
    for(const face of hall.faces){
      if(face.length<.63)continue;
      glassBay(face,.12,.88,top-.222,top-.086,.31,'#d4d5c1');
      if(i<2)for(let t=.10;t<.96;t+=.066)
        face.panel(t,t+.006,grade+.073,top-.049,'#7699ad','solid',.016);
    }
    if(i<2){
      for(let j=-4;j<=4;j++)
        art.box(...axis.at(axis.w*j/10,0),.019,axis.d*.96,.015,top+.002,'#a4b1b4',axis.angle);
    }
    front.ledge(.12,.88,grade+.28,grade+.361,.054,i<2?'#709abe':'#b2a183');
    const name=['BADMINTON','BADMINTON','SQUASH COURT','COMMUNITY GYM'][i];
    lettering(front,name,grade+.32,'#f2eddb',.015,.5,.059);
    glassBay(front,.36,.65,grade+.051,grade+.279,.23,'#dfc391');
    entryGlow(art,front,.5,grade+.31,.11,3);
    yield;
  }
  const basketball=siteFrame(878.58,-902.54,-.62);
  court(art,basketball,1.44,2.53,true);
  const tennis=siteFrame(890.08,-904.13,.88);
  court(art,tennis,2.47,2.63,false);
  const [tl,tr]=[tennis.at(-1.19,0),tennis.at(1.19,0)];
  art.beam([tl[0],art.floor(...tl)+.17,tl[1]],[tr[0],art.floor(...tr)+.17,tr[1]],.016,'#c5c0aa');
  for(const f of [basketball,tennis]){
    const size=f===basketball?[1.62,2.73]:[2.72,2.86];
    const perimeter=f.rect(0,0,size[0],size[1]);
    yield* buildFrontage(art,[[...perimeter,perimeter[0]]],{
      masonry:'#aaa388',cap:'#777e6d',iron:'#687c66',base:.064,rail:.24,pitch:.74,picketSpacing:.09,
    });
    for(const [x,z] of [perimeter[0],perimeter[2]])poleLight(art,x,z,.73);
  }
  const entryA:MapPoint=[884.95,-899.31],entryB:MapPoint=[885.65,-899.32];
  yield* buildFrontage(art,[[entryB,[886.68,-899.61],[888.17,-900.13],[890.25,-901.44],[891.7,-903.09],
    [892.50,-905.84],[891.35,-906.17],[890.16,-906.39],[889.14,-906.80],[888.62,-907.10],
    [888.24,-907.16],[886.95,-907.93],[884.54,-909.38],[882.25,-908.37],
    [879.23,-904.50],[877.98,-904.48],[876.80,-902.14],[877.84,-900.44],
    [879.76,-900.10],[882.48,-899.53],entryA]],{
    masonry:'#baa987',cap:'#cbb99a',iron:'#6d8b70',base:.145,rail:.151,pitch:.98,picketSpacing:.081,
  });
  const f=siteFrame(885.3,-899.31,.025),grade=art.floor(f.x,f.z);
  const gate=edgeFacing(walls(art,f.rect(0,0,.79,.039)),...f.heading);
  gate.ledge(0,1,grade+.41,grade+.508,.011,'#cebd8a');
  lettering(gate,'BRIG M K RAO MEMORIAL HALL',grade+.463,'#423f37',.0073,.5,.02,false);
  for(const [x,z] of [[883.65,-899.94],[886.45,-899.92],[891.35,-905.86],[880.05,-903.90],
    [879.01,-901.07],[884.22,-908.24],[883.07,-907.11],[891.7,-904.60],[889.4,-901.89]] as Ring)
    art.tree(x,z,.86,'#668257');
  for(const [x,z] of [[885.70,-900.41],[884.08,-903.42],[887.12,-904.57]] as Ring)
    poleLight(art,x,z,.54);
}

function* cgusta(art:SiteArt) {
  const f=siteFrame(928.88,-871.68,-1.78);
  const outer=block(art,{p:[[927.63,-872.55],[930.52,-872.09],[930.34,-870.98],[927.41,-871.40]],h:1.65},
    '#c8c6ba','#b7b4a7',f.heading);
  const {front,grade:y,top}=outer;
  forecourt(art,front,.44,.015,.98,'#97968c');
  stairs(front,.14,.84,y+.038,.19,.39,'#a8a597',6);
  front.ledge(.33,.61,y+.061,y+.111,.415,'#97988a');
  front.ledge(.36,.59,y+.105,y+.124,.393,'#769163');
  front.ledge(.08,.92,y+.195,y+.227,.105,'#aaa99c');
  glassBay(front,.15,.84,y+.231,y+.537,.235,'#eed3a3');
  front.ledge(.135,.88,y+.504,y+.692,.105,'#fffdf3');
  facadeMark(front,'C! GUSTA',.507,y+.6,front.length*.65,.161,.115,'#46483f',false);
  edgeLight(art,front,.15,.864,y+.512,.111,'#f0c492',.007);
  front.ledge(.09,.94,y+.693,y+.708,.075,'#9b9d8d');
  glassBay(front,.145,.875,y+.715,y+1.066,.240,'#c8bd9c');
  glassBay(front,.16,.875,y+1.135,y+1.513,.23,null);
  for(const t of [.098,.918]){
    front.ledge(t-.036,t+.037,y+.23,top-.033,.039,'#4c5657');
  }
  for(const t of [.14,.28,.51,.72,.88]){
    const [x,z]=toPoint(front,t,.061);
    art.ellipsoid(x,z,y+.76,.049,.092,.061,'#506d4a');
    art.ellipsoid(x,z,y+.82,.073,.093,.075,'#6f8b59');
  }
  for(const t of [.05,.89]){
    const [x,z]=toPoint(front,t,.27);
    raisedPlanter(art,x,z,f.angle,.17,true);
  }
  railing(art,front,.11,.25,y+.223,.126,2);
  railing(art,front,.72,.91,y+.223,.126,2);
  entryGlow(art,front,.49,y+.408,.20,1.35);
  sideWindows(outer,y+.18,4,.32);
  roof(art,outer,'#abaaa0');
  yield;
}

function* yummyBee(art:SiteArt) {
  const f=siteFrame(928.65,-868.57,-1.75);
  const p:Ring=[[927.28,-869.28],[929.95,-868.68],[929.70,-867.70],[927.11,-868.19]];
  const outer=block(art,{p,h:1.26},'#c3b79e','#b8ab95',f.heading);
  const {front,grade:y,top}=outer;
  forecourt(art,front,.52,.015,.98,'#b7a58c');
  stairs(front,.21,.94,y+.033,.215,.44,'#66675f',8);
  front.ledge(.051,.94,y+.195,y+.237,.116,'#b7b4a3');
  railing(art,front,.05,.22,y+.24,.13,2);
  glassBay(front,.065,.94,y+.24,y+.557,.181,'#e5c48a');
  front.ledge(.036,.962,y+.556,y+.713,.055,'#e3d3b6');
  facadeMark(front,'YUMMY BEE',.52,y+.634,front.length*.7,.15,.065,'#6e5137',false);
  edgeLight(art,front,.08,.94,y+.559,.058,'#f2cf9c',.011);
  glassBay(front,.276,.95,y+.735,y+1.04,.23,null,['#66818b','#546d75']);
  front.ledge(.046,.962,y+1.035,top-.041,.068,'#d4c4ab');
  for(let i=0;i<9;i++){
    const t=.093+(i%3)*.056;
    const [x,z]=toPoint(front,t,.075);
    art.box(x,z,.040,.038,.041,y+.979+(i%3)*.056,'#785d4b',f.angle);
  }
  raisedPlanter(art,...toPoint(front,.12,.305),f.angle,.19,true);
  entryGlow(art,front,.57,y+.38,.23,1.38);
  sideWindows(outer,y+.19,3,.31);
  roof(art,outer,'#b9ac96');
  yield;
}

function* roastCcx(art:SiteArt) {
  // The visual frontage is part of Laxmi Pinnacle. The lower fascia belongs to the furniture showrooms.
  const p:Ring=[[-347.46,-203.03],[-345.00,-209.81],[-346.94,-209.50],[-350.28,-204.59],[-349.56,-203.57]];
  const outer=block(art,{p,h:2.34},'#bcb9ac','#a9a99e',[-.83,-.56]);
  const {front,grade:y}=outer;
  forecourt(art,front,.29,.015,.93,'#9e9e90');
  stairs(front,.30,.68,y+.045,.12,.245,'#72736c',4);
  glassBay(front,.039,.96,y+.145,y+.552,.235,'#d5c5a7');
  front.ledge(.025,.97,y+.55,y+.745,.045,'#d4ccbb');
  lettering(front,'KIARA CASA',y+.647,'#56605c',.032,.51,.053,false);
  front.ledge(.035,.972,y+.755,y+.80,.152,'#ae7861');
  for(let tier=0;tier<2;tier++){
    const low=y+.814+tier*.364;
    glassBay(front,.083,.94,low,low+.30,.273,'#dfb389',['#5b625b','#62695e','#546764']);
    for(let i=0;i<16;i++){
      const a=.053+i*.057;
      front.ledge(a,a+.009,low-.02,low+.327,.167,'#5c655e');
      for(let j=0;j<3;j++){
        if((i*3+j+tier)%7<2)continue;
        const b=low+j*.093;
        front.ledge(a+.012,a+.058,b+.009,b+.087,.153,(i+j)%2?'#ab725c':'#956251');
      }
    }
    for(let i=0;i<9;i++){
      const [x,z]=toPoint(front,.094+i*.100,.120);
      art.ellipsoid(x,z,low-.008,.081,.062,.056,i%2?'#52724e':'#688252');
    }
    yield;
  }
  front.ledge(.021,.98,y+1.524,y+1.601,.074,'#c8c1b1');
  lettering(front,'ROAST CCX',y+1.560,'#eee3d1',.028,.43,.080);
  for(const low of [1.63,1.971])
    glassBay(front,.025,.976,y+low,y+low+.290,.27,'#b7c1b6',['#506978','#67808b','#6e8390']);
  const terrace=edgeFacing(outer.faces,-.69,.72);
  terrace.ledge(.06,.95,y+.655,y+.742,.054,'#906b53');
  glassBay(terrace,.13,.93,y+.742,y+1.074,.200,'#eed0a0',['#695f51','#5b6051']);
  canopy(art,terrace,.06,.96,y+1.11,.155,'#c7b7a0');
  lettering(terrace,'ROAST CCX',y+1.157,'#ead7ad',.034,.52,.068);
  art.path([toPoint(terrace,.52,.05),toPoint(terrace,.52,.52)],.36,.043,'#9a9b90');
  entryGlow(art,terrace,.54,y+.84,.2,3.15);
  for(const t of [.10,.23,.81,.94]){
    const [x,z]=toPoint(front,t,.169);
    raisedPlanter(art,x,z,outer.axis.angle,.29,t===.10||t===.94);
  }
  for(const face of outer.faces){
    if(face===front||face===terrace||face.length<1)continue;
    for(const low of [.32,.69,1.05,1.42,1.78])
      glazedLevel(face,Math.round(low*10),y+low,y+low+.32,{band:'ribbon',pitch:.37,colors:frames,frame:'#92988c'});
  }
  roof(art,outer,'#b4b1a3');
  yield;
}

function* arunaArcade(art:SiteArt) {
  const f=siteFrame(812.89,-931.23,-.47);
  const outer=block(art,{p:[[814.15,-932.32],[812.58,-932.8],[811.79,-930.21],[813.36,-929.74]],h:1.26},
    '#c0bcae','#b5b0a1',f.heading);
  const {front,grade:y,top}=outer;
  forecourt(art,front,.32,.04,.94,'#a19c8f');
  stairs(front,.22,.95,y+.039,.102,.226,'#858477',4);
  glassBay(front,.065,.943,y+.117,y+.464,.21,'#dec092');
  front.ledge(.056,.955,y+.45,y+.564,.054,'#665349');
  facadeMark(front,'FABINDIA',.52,y+.507,front.length*.76,.103,.064,'#f0d6a7');
  for(const low of [.61,.94])glassBay(front,.04,.966,y+low,y+low+.255,.26,null);
  sideWindows(outer,y+.18,3,.34);
  roofEdge(art,outer.part.p,top+.021,'#a9a699',.052);
  entryGlow(art,front,.6,y+.287,.18);
  yield;
}

function* f3Cafe(art:SiteArt) {
  const f=siteFrame(834.80,-912.88,2.62);
  const outer=block(art,{p:[[834.60,-913.39],[835.54,-912.76],[834.88,-911.80],[833.95,-912.43]],h:.43},
    '#91715d','#93846e',f.heading);
  const {front,grade:y,top}=outer;
  forecourt(art,front,.29,.025,.975,'#aaa18e');
  glassBay(front,.07,.94,y+.057,y+.337,.19,'#e5bd8a');
  canopy(art,front,.05,.96,y+.352,.165,'#51554a',5);
  front.ledge(.30,.70,y+.302,y+.514,.182,'#3c463e');
  facadeMark(front,'F3',.5,y+.408,front.length*.376,.197,.193,'#f8e4ae');
  stairs(front,.50,.88,y+.036,.052,.17,'#9c8e78',3);
  const side=outer.faces.find(face=>face!==front&&face.nx>0&&face.length>.7);
  if(side)glassBay(side,.11,.85,y+.064,y+.322,.19,'#d6b17d');
  roofEdge(art,outer.part.p,top+.034,'#635f4d',.052);
  railing(art,front,.025,.975,top+.035,.008,8);
  const terrace=siteFrame(...f.at(0,-.04),f.angle);
  diningShelter(art,terrace,.14,-.21,.63,.41,top+.045,.32,'#746652');
  for(const [u,v] of [[-.27,-.24],[.17,-.26],[-.28,.14],[.23,.16]])seat(art,terrace,u,v,top+.049);
  const awning=siteFrame(835.18,-913.42,f.angle);
  art.path([[835.02,-913.13],[835.22,-913.58],[835.71,-914.28]],.25,.048,'#a9a08e');
  yield* buildFrontage(art,[[[835.42,-913.87],[835.54,-913.80],[835.67,-913.56],[835.48,-913.23]]],
    {masonry:'#686a5b',cap:'#858476',iron:'#414942',base:.10,rail:.137,pitch:.50,picketSpacing:.05});
  const border=walls(art,awning.rect(0,0,.37,.54));
  const gate=edgeFacing(border,...f.heading);
  canopy(art,gate,.04,.97,y+.307,.058,'#4e5347',3);
  for(const g of [.06,.93])gate.ledge(g-.03,g+.03,y+.035,y+.32,.032,'#454a43');
  const sign=edgeFacing(walls(art,awning.rect(0,.20,.22,.070)),...f.heading);
  facadeMark(sign,'F3',.5,y+.238,.182,.115,.013,'#f2dbad');
  for(const [u,v,h] of [[-.55,.38,.70],[.45,.37,.54],[.38,-.40,.37]])
    art.tree(...f.at(u,v),h,'#647b51',true);
  entryGlow(art,front,.52,y+.246,.19,1.7);
  art.glow(...f.at(.1,.02),top+.22,.94,1.8);
  yield;
}

const plazaRing:Ring=[[828.77,-917.60],[830.94,-916.01],[830.26,-914.87],[827.94,-916.19]];
const plazaHeading=siteFrame(829.4,-916.18,2.60).heading;

// The bookstore owns only its storefront surface. The plaza and all structural details are shared.
function* creamStone(art:SiteArt) {
  const outer=block(art,{p:plazaRing,h:1.46},'#e2d4b5','#b8ad97',plazaHeading);
  const {front,grade:y}=outer;
  forecourt(art,front,.552,.022,.973,'#b7a18e');
  for(const t of [.09,.15,.22,.29,.56,.62,.68,.74,.81,.87])
    art.parkVehicle('scooter',...toPoint(front,t,.397),Math.atan2(front.nz,front.nx)+.22,.175,.059,iron);
  for(const t of [.048,.951])art.tree(...toPoint(front,t,.212),.48,'#45704c');
  stairs(front,.335,.417,y+.036,.034,.135,'#978b77',2);
  for(const [a,b,color] of [[.024,.22,'#fbf9e9'],[.233,.329,'#fff6ed'],[.663,.95,'#a8514a']] as const){
    glassBay(front,a,b,y+.082,y+.345,.14,'#dfc5a1');
    front.ledge(a,b,y+.34,y+.458,.062,color);
  }
  glassBay(front,.335,.412,y+.045,y+.44,.19,null,['#4b453e']);
  facadeMark(front,'CREAM STONE',.81,y+.4,front.length*.254,.096,.074,'#fff1de');
  facadeMark(front,'APOLLO PHARMACY',.121,y+.40,.16,.11,.076,iron);
  facadeMark(front,'TEJA ORGANICS',.281,y+.40,.213,.094,.076,iron);

  for(const t of [.024,.225,.333,.417,.654,.957]){
    front.ledge(t-.011,t+.014,y+.03,y+1.39,.104,'#e4d6b8');
  }
  for(const low of [.54,.92,1.22]){
    glassBay(front,.048,.951,y+low+.058,y+low+.206,.32,null,['#6d7c7b','#68777a']);
    front.ledge(.024,.973,y+low-.022,y+low+.033,.119,'#d9c9a9');
    railing(art,front,.05,.95,y+low+.026,.117,13);
    for(const t of [.237,.426,.655,.811])
      front.panel(t-.011,t+.012,y+low+.046,y+low+.208,'#b5b6a9','metal',.105);
  }
  front.ledge(.431,.649,y+.584,y+.733,.137,'#532455');
  facadeMark(front,'NATURALS',.54,y+.658,.542,.131,.149,'#fff');
  sideWindows(outer,y+.41,3,.315);
  roof(art,outer,'#c3b99e');
  entryGlow(art,front,.79,y+.26,.14,2.3);
  yield;
}

function* crossword(art:SiteArt) {
  const front=edgeFacing(walls(art,plazaRing),...plazaHeading);
  const y=art.floor(...middle(plazaRing));
  front.ledge(.427,.642,y+.07,y+.347,.021,'#5b574f');
  glassBay(front,.435,.637,y+.09,y+.334,.14,'#eed5aa',['#52696c','#638079']);
  for(const [a,b] of [[.446,.507],[.570,.627]]){
    for(let row=0;row<4;row++){
      const h=y+.117+row*.046;
      front.panel(a,b,h,h+.005,'#744e38','solid',.032);
      for(let i=0;i<5;i++){
        const t=a+i*(b-a)/5;
        front.panel(t,t+.009,h+.006,h+.023,['#ca785d','#b9b082','#83a8a1','#d2bea3','#946c60'][i],'solid',.033);
      }
    }
  }
  front.ledge(.427,.642,y+.341,y+.457,.064,'#edcf66');
  facadeMark(front,'CROSSWORD',.534,y+.399,front.length*.207,.111,.070,'#403c38',false);
  edgeLight(art,front,.441,.630,y+.341,.066,'#f3d79e',.006);
  entryGlow(art,front,.535,y+.24,.16,1.7);
  yield;
}

function* thisIsIt(art:SiteArt) {
  const f=siteFrame(879.51,-884.77,2.48);
  const outer=block(art,{p:[[878.94,-885.03],[880.25,-885.68],[880.86,-885.35],[879.54,-883.4],[878.46,-884.18]],h:.43},
    '#a36d54','#a89077',f.heading);
  const {front,grade:y,top}=outer;
  forecourt(art,front,.22,.11,.92,'#b2a894');
  glassBay(front,.17,.82,y+.064,y+.351,.18,'#e1bd91',['#62766f','#6e7e75']);
  canopy(art,front,.12,.87,y+.363,.125,'#795849',5);
  const upper=f.rect(-.08,-.34,.94,.85);
  const bay=edgeFacing(walls(art,upper),...f.heading);
  const base=top+.023;
  art.prism(upper,top,.373,'#af795e','#bba68e');
  glassBay(bay,.12,.89,base+.046,base+.282,.19,'#d9b28a');
  roofEdge(art,upper,base+.361,'#d0b89a',.047);
  for(const wall of [front,bay])for(let i=0;i<10;i++){
    const h=(wall===front?y:base)+.025+i*.033;
    for(const [a,b] of [[.028,.12],[.89,.972]])wall.panel(a,b,h,h+.004,'#c49475','solid',.015);
  }
  front.ledge(.22,.78,y+.359,y+.455,.134,'#594739');
  lettering(front,'THIS IS IT!',y+.408,'#f6dcb8',.018,.50,.141);
  railing(art,front,.075,.94,top+.023,.013,8);
  stairs(front,.85,.98,y+.025,.405,.20,'#b29c86',9);
  for(const t of [.855,.979])art.beam(front.point(t,y+.105,.211),front.point(t,top+.121,.048),.011,'#585752');
  const terrace=siteFrame(...f.at(-.20,.25),f.angle);
  diningShelter(art,terrace,.12,-.06,.80,.40,top+.025,.29,'#ad8d6b');
  for(const u of [-.18,.18,.46])seat(art,terrace,u,-.044,top+.03);
  for(const [u,v,h] of [[-.69,.57,.81],[.61,.55,.74],[-.66,-.42,.43]]){
    const [x,z]=f.at(u,v);
    art.tree(x,z,h,'#667f52');
  }
  for(const u of [-.49,.50])seat(art,f,u,.54,art.floor(...f.at(u,.54))+.05);
  art.path([[879.34,-885.34],[879.54,-885.57],[879.43,-885.94],[879.30,-886.16]],.19,.041,'#a79a84');
  entryGlow(art,front,.52,y+.26,.17,2.6);
  art.glow(...terrace.at(.12,-.03),top+.26,1.34,3.0);
  yield;
}

function* kfc(art:SiteArt) {
  const f=siteFrame(801.66,-938.03,-.49);
  const footprint:Ring=[[800.21,-937.32],[801.85,-936.51],[803.02,-938.87],[801.39,-939.68]];
  const front=edgeFacing(walls(art,footprint),...f.heading);
  const y=art.floor(f.x,f.z);
  // The street side has two independent stair flights and open parking underneath.
  art.prism(footprint,y+.245,1.02,'#d9ccb2','#b6ac98');
  const plinth=edgeFacing(walls(art,f.rect(0,.54,1.43,1.01)),...f.heading);
  plinth.panel(.10,.96,y+.015,y+.286,'#6c6253','solid',.012);
  forecourt(art,front,.54,.02,.99,'#a39d91');
  const landing=y+.265;
  front.ledge(.02,.98,landing-.042,landing,.168,'#bcb0a0');
  for(const [a,b] of [[.04,.37],[.60,.95]]){
    stairs(front,a,b,y+.031,.233,.45,'#667480',9);
    for(const t of [a,b])art.beam(front.point(t,y+.119,.454),front.point(t,landing+.104,.163),.012,'#b5bebc');
  }
  for(const t of [.035,.477,.965]){
    const [x,z]=toPoint(front,t,-.020);
    art.box(x,z,.084,.081,.259,y+.011,'#b2aa98',f.angle);
    front.ledge(t-.018,t+.018,landing,y+1.24,.062,'#d7cbb2');
  }
  glassBay(front,.06,.46,landing+.029,y+.555,.18,'#ebc391');
  glassBay(front,.52,.94,landing+.029,y+.555,.18,'#edc6a9');
  front.ledge(.046,.461,y+.529,y+.659,.071,'#436c46');
  front.ledge(.519,.953,y+.515,y+.689,.061,'#b34743');
  lettering(front,'SUBWAY',y+.597,'#f9e8ab',.020,.255,.078);
  lettering(front,'KFC',y+.604,'#fff0e6',.037,.736,.074);
  for(const t of [.558,.592,.626])front.panel(t-.009,t+.009,y+.548,y+.657,'#f4ddd1','solid',.065);
  glassBay(front,.07,.455,y+.744,y+1.179,.18,'#d9b794');
  glassBay(front,.515,.95,y+.744,y+1.179,.18,null);
  front.ledge(.063,.942,y+.720,y+.751,.121,'#b4a993');
  railing(art,front,.065,.936,y+.752,.120,12);
  front.ledge(.087,.456,y+.956,y+1.05,.048,'#6c5545');
  facadeMark(front,'LA PINOS PIZZA',.271,y+1.002,front.length*.35,.076,.059,'#f5da9b');
  roofEdge(art,footprint,y+1.278,'#c6b89f',.046);
  entryGlow(art,front,.748,y+.45,.17,3.6);
  entryGlow(art,front,.255,y+.45,.17,1.9);
  yield;
}

function* leons(art:SiteArt) {
  const f=siteFrame(800.68,-933.51,2.62);
  const outer=block(art,{p:[[800.89,-932.84],[801.37,-933.65],[800.46,-934.20],[799.98,-933.38]],h:1.25},
    '#8d6a58','#a4927d',f.heading);
  const {front,grade:y,top}=outer;
  forecourt(art,front,.28,.036,.975,'#ac9e8f');
  stairs(front,.14,.77,y+.031,.127,.229,'#8d8277',4);
  front.ledge(.045,.812,y+.137,y+.181,.087,'#9a8d7f');
  glassBay(front,.064,.800,y+.175,y+.480,.157,'#efbd86',['#637477','#53676c']);
  front.ledge(.051,.815,y+.461,y+.608,.052,'#a94741');
  lettering(front,'LEONS',y+.552,'#ffefdd',.020,.43,.060);
  lettering(front,'BURGERS & WINGS',y+.498,'#ffdfc3',.009,.43,.061);
  edgeLight(art,front,.061,.80,y+.465,.055,'#f6bd8e',.010);
  for(const low of [.648,.938]){
    glassBay(front,.064,.788,y+low,y+low+.232,.156,low<.9?'#d1ad80':null,['#526f7a','#5b7987']);
    front.ledge(.054,.800,y+low-.021,y+low+.011,.037,'#8d7060');
  }
  front.ledge(.82,.975,y+.046,top-.04,.049,'#c6ad90');
  lettering(front,'ERSH',y+.790,'#534b41',.009,.897,.056,false);
  lettering(front,'ARUNA',y+.998,'#584b43',.007,.897,.056,false);
  railing(art,front,.808,.962,y+.178,.09,2);
  sideWindows(outer,y+.12,3,.339);
  roof(art,outer,'#9d8a75',false);
  entryGlow(art,front,.421,y+.325,.165,2.9);
  yield;
}

function* swach(art:SiteArt) {
  // One frame keeps the street façade, roof, stairs and forecourt parallel to the plot edge.
  const f=siteFrame(802.29,-932.91,2.63);
  const y=art.floor(f.x,f.z),landing=y+.20,deck=y+.43;
  const body=f.rect(0,-.16,1.15,1.39);
  const faces=walls(art,body);
  const front=edgeFacing(faces,...f.heading);
  const point=(u:number,v:number,height:number):Point3=>{
    const [x,z]=f.at(u,v);return [x,height,z];
  };
  art.grade(f.rect(0,.83,1.16,.61),.035,'#a59a87');
  art.prism(body,y-.06,.26,'#a67e63','#a48d72');
  art.prism(f.rect(0,-.34,1.09,1.02),landing-.02,.27,'#81654e','#846b50');
  art.box(...f.at(0,-.11),1.19,1.41,.044,deck-.044,'#9a7b60',f.angle);
  glassBay(front,.09,.92,y+.062,y+.156,.18,'#d1b08b',['#636255','#586657']);
  const rearWall=edgeFacing(walls(art,f.rect(0,-.34,1.09,1.02)),...f.heading);
  glassBay(rearWall,.08,.92,landing+.032,deck-.049,.20,'#e6b680');
  front.ledge(.05,.94,y+.170,landing+.015,.075,'#a58d73');
  railing(art,front,.06,.68,landing+.005,.015,6);
  front.ledge(.015,.365,y+.038,landing-.012,.026,'#a87a61');
  stairs(front,.37,.61,y+.034,.165,.222,'#aa9380',6);

  const ridge=y+1.002,eave=y+.748;
  for(const side of [-1,1]){
    art.surface([point(0,-.93,ridge),point(0,.63,ridge),point(side*.66,.63,eave),point(side*.66,-.93,eave)],'#835940');
    for(let i=0;i<8;i++){
      const v=-.88+i*.204;
      art.beam(point(0,v,ridge+.002),point(side*.66,v,eave+.002),.009,'#967051');
    }
    art.beam(point(side*.658,.638,eave-.025),point(0,.638,ridge-.026),.025,'#644931');
    art.beam(point(side*.53,.60,eave-.032),point(0,.60,y+.914),.017,'#a27b55');
    art.beam(point(side*.53,.54,deck),point(side*.53,.54,eave-.018),.035,'#8b674d');
    art.beam(point(side*.29,.53,deck),point(side*.29,.53,y+.867),.028,'#8c684c');
  }
  art.beam(point(-.59,.555,y+.731),point(.59,.555,y+.731),.027,'#7e5e47');
  const dining=f.rect(-.035,-.27,.96,.94);
  const upperFront=edgeFacing(walls(art,dining),...f.heading);
  art.prism(dining,deck,.307,'#655345','#6f5846');
  glassBay(upperFront,.064,.95,deck+.034,deck+.255,.18,'#e6bb86',['#566150','#4b5952']);
  for(const t of [.12,.30,.45,.63,.80])seat(art,f,(t-.5)*1.12,.35,deck+.009);
  railing(art,front,.032,.685,deck,.039,7);

  const banner=edgeFacing(walls(art,f.rect(-.09,.618,.95,.07)),...f.heading);
  banner.ledge(.006,.993,y+.466,y+.614,.022,'#404a39');
  lettering(banner,'SWACH',y+.553,'#fcf1d9',.032,.54,.027);
  lettering(banner,'SOUTH INDIAN CAFE',y+.496,'#f2e5c7',.010,.54,.027);
  canopy(art,front,.018,.717,y+.456,.107,'#4c5642',5);
  const medallion=edgeFacing(walls(art,f.rect(0,.557,.28,.08)),...f.heading);
  for(const [radius,height,color,offset] of [[.116,y+.828,'#5e6d57',.016],[.083,y+.828,'#a37858',.019]] as const)
    art.surface(Array.from({length:16},(_,i)=>{
      const a=i/16*2*Math.PI;
      return medallion.point(.5+Math.cos(a)*radius/medallion.length,height+Math.sin(a)*radius,offset);
    }),color);
  lettering(medallion,'SWACH',y+.823,'#e8d2ab',.009,.5,.024,false);

  // Two flights share a landing beside Leon’s, on the right when viewed from the street.
  for(const [x,start,end,base,top] of [[.461,.80,.265,y+.032,landing],[.246,.265,.59,landing,deck]]){
    const n=7;
    for(let i=0;i<n;i++){
      const v=start+(end-start)*(i+.5)/n,run=Math.abs(end-start)/n;
      art.box(...f.at(x,v),.196,run-.002,(top-base)*(i+1)/n,base,'#727565',f.angle);
    }
    for(const u of [x-.097,x+.097]){
      art.beam(point(u,start,base+.087),point(u,end,top+.087),.025,'#56634e');
      const rail=[point(u,start,base+.024),point(u,end,top+.024),
        point(u,end,top+.087),point(u,start,base+.087)];
      art.surface(rail,'#526049');
    }
  }
  art.box(...f.at(.354,.244),.415,.13,.044,landing-.044,'#777766',f.angle);
  art.box(...f.at(.246,.55),.20,.12,.042,deck-.042,'#747665',f.angle);
  for(const [u,v] of [[-.53,.65],[.56,.76]])raisedPlanter(art,...f.at(u,v),f.angle,.18);
  parkedCar(art,f,-.31,.85,'#ad6757');
  entryGlow(art,front,.36,y+.277,.13,1.9);
  art.glow(...f.at(-.08,.41),y+.58,1.16,2.2);
  yield;
}

function* bharatPetroleum(art:SiteArt) {
  const f=siteFrame(923.40,-866.59,-.46);
  const bounds:Ring=[[920.81,-866.98],[920.57,-866.23],[920.99,-866.03],[921.59,-866.23],
    [922.23,-866.19],[923.87,-865.54],[924.18,-865.48],[924.96,-865.99],[925.13,-866.51],
    [925.25,-867.34],[924.57,-867.68],[923.66,-867.79],[923.66,-868.09],[923.31,-868.19],
    [923.27,-868.29],[922.77,-868.51]];
  art.grade(bounds,.059,'#a6a49b');
  const roof:Ring=[[921.55,-866.88],[923.03,-867.68],[924.70,-866.88],[924.02,-865.37],[921.79,-866.43]];
  const canopyY=Math.max(...roof.map(([x,z])=>art.floor(x,z)))+.46;
  art.prism(roof,canopyY,.08,'#244d77','#d2d4c9');
  const fascia=walls(art,roof);
  for(const face of fascia)face.ledge(0,1,canopyY+.057,canopyY+.083,.021,'#e5be45');
  const front=edgeFacing(fascia,.42,.87);
  facadeMark(front,'BP',.255,canopyY+.035,.088,.082,.027,'#f9e9a9',true,'BHARAT PETROLEUM EMBLEM');
  lettering(front,'Bharat Petroleum',canopyY+.028,'#fff7e5',.010,.54,.027);

  for(const u of [-.86,.43]){
    const [x,z]=f.at(u,0),base=art.floor(x,z)+.056;
    art.box(x,z,.188,.86,.043,base,'#c5b794',f.angle);
    art.box(x,z,.067,.070,canopyY-base,base+.024,'#d6d8ce',f.angle);
    for(const v of [-.267,.241]){
      const [px,pz]=f.at(u,v),ground=art.floor(px,pz)+.087;
      art.box(px,pz,.094,.088,.152,ground,'#327b9e',f.angle);
      art.box(px,pz,.085,.078,.055,ground+.106,'#e6d2a1',f.angle);
      art.box(px,pz,.065,.085,.028,ground+.121,'#4c5757',f.angle,'glass');
      const hose=(du:number,dv:number,h:number):Point3=>{const [a,b]=f.at(u+du,v+dv);return [a,ground+h,b];};
      art.beam(hose(.048,.013,.110),hose(.076,.023,.033),.008,'#343932');
      art.beam(hose(.076,.023,.033),hose(.050,-.016,.087),.008,'#343932');
    }
    for(const v of [-.30,.32]){
      art.box(...f.at(u,v),.23,.061,.012,canopyY-.016,'#eee6ce',f.angle,'lamp');
      art.glow(...f.at(u,v),canopyY-.052,1.8,2.65);
    }
  }
  const office=block(art,{p:[[922.44,-867.23],[923.23,-868.03],[922.80,-868.46],[922.01,-867.66]],h:.31},
    '#c5b697','#aaa79a',[.51,.86]);
  glassBay(office.front,.093,.891,office.grade+.074,office.grade+.243,.15,'#d7bb8f');
  for(const [x,z] of [[921.27,-866.62],[924.84,-866.23]]){
    const sign=siteFrame(x,z,f.angle),base=art.floor(x,z)+.054;
    art.box(x,z,.08,.08,.43,base,'#3a637e',f.angle);
    art.box(x,z,.20,.084,.16,base+.39,'#2d6394',f.angle);
    art.box(x,z,.19,.089,.038,base+.51,'#e9c648',f.angle,'lamp');
    for(const side of [0,2]){
      const face=walls(art,[sign.at(-.1,-.042),sign.at(.1,-.042),sign.at(.1,.042),sign.at(-.1,.042)])[side];
      facadeMark(face,'BP',.5,base+.451,.145,.12,.007,'#ffe175',true,'BHARAT PETROLEUM EMBLEM');
    }
    art.path([sign.at(0,0),sign.at(0,.18)],.058,.071,'#d3ba71');
  }
  yield* buildFrontage(art,[[[920.78,-866.99],[922.00,-867.97],[922.62,-868.44]],
    [[923.26,-868.18],[924.20,-867.73],[924.67,-867.55]]],
    {masonry:'#a4977d',cap:'#b5a88d',iron:iron,base:.14,rail:0,pitch:.65});
  // The existing service lane connects the forecourt to both adjoining streets.
  for(const [u,v] of [[-.29,.41],[.13,.41],[.54,.42]])
    art.grade(f.rect(u,v,.039,.141),.069,'#d3cabb');
  // Pull up between the pump islands, pause, then leave through the east drive.
  art.addMachine((model,coverage)=>{
    const car=new T.Group();
    const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.68});
    applySiteCoverage(material,coverage,true);
    for(const geometry of Object.values(createCarGeometry(1,true)))car.add(new T.Mesh(geometry,material));
    model.add(car);
    const lane=new T.CatmullRomCurve3([[-.18,.74],[-.18,.02],[-.15,-.62],[.35,-.87],[.9,-.72],[1.22,-.1],[1.06,.56],[.22,.73]]
      .map(([u,v])=>{const [x,z]=f.at(u,v);return new T.Vector3(x,0,z);}),true);
    const point=new T.Vector3(),tangent=new T.Vector3();
    const stop=.72/lane.getLength();
    return seconds=>{
      const t=(seconds+6)%29;
      const progress=t<4?t/4*stop:t<17?stop:stop+(1-stop)*Math.min(1,(t-17)/12);
      lane.getPointAt(progress,point);
      lane.getTangentAt(progress,tangent);
      car.rotation.y=Math.atan2(tangent.x,tangent.z);
      car.position.set(point.x,art.floor(point.x,point.z)+.069,point.z).sub(model.position);
    };
  });
  yield;
}


function* decathlete(art:SiteArt) {
  const ring:Ring=[[804.36,-933.07],[803.56,-933.56],[802.99,-932.63],[803.79,-932.14]];
  const outer=block(art,{p:ring,h:1.55},'#b6b2a7','#a4a19a',[.51,-.86]);
  const {front,grade:y,top}=outer;
  forecourt(art,front,.19,.024,.976,'#a6a099');
  stairs(front,.07,.95,y+.027,.10,.17,'#726c63',4);
  glassBay(front,.065,.95,y+.129,y+.414,.15,'#e8dfba',['#5e7d86','#536d76']);
  glassBay(front,.062,.95,y+.552,y+.863,.177,'#ded1a9',['#60818b','#68858a']);
  glassBay(front,.083,.93,y+.959,y+1.394,.164,null,['#5d8b98','#557582']);
  for(const t of [.042,.951]){
    front.ledge(t-.029,t+.027,y+.11,top-.04,.065,'#a25e55');
    for(let i=0;i<22;i++){
      const h=y+.145+i*.058;
      front.panel(t-.027,t+.025,h,h+.007,'#694e47','solid',.069);
    }
  }
  front.ledge(.055,.945,y+.408,y+.529,.090,'#d7d4bf');
  lettering(front,'DECATHLETE',y+.482,'#93d0de',.016,.50,.096);
  lettering(front,'SPORT IMPEX',y+.434,'#c15a4d',.008,.50,.096);
  front.ledge(.07,.93,y+.864,y+.941,.071,'#72493f');
  lettering(front,'FITNESS',y+.902,'#ede1c8',.012,.50,.076);
  canopy(art,front,.069,.95,y+.402,.106,'#9caaa9',6);
  for(const t of [.22,.47,.73]){
    const point=(x:number,h:number):Point3=>front.point(t+x/front.length,y+h,.075);
    for(const offset of [-.048,.048]){
      const wheel=Array.from({length:9},(_,i)=>{
        const a=(i%8)*Math.PI/4;
        return point(offset+.035*Math.cos(a),.234+.035*Math.sin(a));
      });
      for(let i=0;i<8;i++)art.beam(wheel[i],wheel[i+1],.007,'#444d4b');
    }
    for(const side of [-1,1])art.beam(point(.048*side,.234),point(.011,.283),.009,'#bd8d54');
    art.beam(point(-.048,.234),point(.048,.234),.008,'#7d9090');
  }
  sideWindows(outer,y+.13,4,.32);
  roof(art,outer,'#878e88');
  // The raised shop steps face the open apron. Side walls continue behind the display.
  yield* buildFrontage(art,[
    [[803.52,-933.48],[803.16,-932.98],[802.97,-932.63]],
    [[804.46,-933.10],[804.28,-932.84],[804.10,-932.58]],
  ],{masonry:'#8d8980',cap:'#aaa39a',iron:'#55544e',base:.118,rail:0,pitch:.49});
  entryGlow(art,front,.49,y+.30,.17,2.1);
  yield;
}

function* starbucks(art:SiteArt) {
  const ring:Ring=[[881.57,-885.42],[880.99,-884.51],[882.33,-883.67],[882.90,-884.57]];
  const outer=block(art,{p:ring,h:1.62},'#9ba4a0','#b6b8ab',[.53,-.85]);
  const {front,grade:y,top}=outer;
  forecourt(art,front,1.17,.02,.98,'#a8a197');
  for(const [a,b] of [[.056,.51],[.563,.955]])stairs(front,a,b,y+.044,.104,.29,'#9a9388',4);
  glassBay(front,.049,.512,y+.149,y+.465,.121,'#d0ba92',['#44605e','#466261']);
  glassBay(front,.558,.951,y+.152,y+.448,.135,'#dfc28d');
  front.ledge(.044,.516,y+.457,y+.578,.078,'#3c5250');
  front.ledge(.551,.954,y+.448,y+.554,.079,'#907653');
  facadeMark(front,'STARBUCKS',.279,y+.511,.146,.116,.102,'#f7eee0');
  lettering(front,'MAHENDRA',y+.515,'#b8d1ae',.013,.756,.087);
  lettering(front,'MITHAIWALA',y+.479,'#f1e4bb',.009,.752,.087);
  for(const t of [.025,.535,.976])front.ledge(t-.017,t+.018,y+.04,top-.031,.098,'#c7c4b7');
  for(const low of [.635,.979,1.312])glassBay(front,.041,.955,y+low,y+low+.272,.147,'#aeb4a0',
    ['#637e87','#627582','#526d80']);
  for(let i=0;i<9;i++)for(let level=0;level<5;level++){
    const a=.05+i*.10,b=a+.10,h=y+.60+level*.194;
    art.beam(front.point(a,h,.091),front.point(b,h+.194,.091),.014,'#c0c4b9');
    art.beam(front.point(a,h+.194,.092),front.point(b,h,.092),.014,'#c0c4b9');
  }
  front.ledge(.67,.942,y+.753,y+.867,.105,'#454b4b');
  lettering(front,'JUICE SALON',y+.806,'#f1eee6',.012,.806,.111);
  front.ledge(.382,.626,y+1.077,y+1.166,.103,'#466886');
  lettering(front,'OESTER',y+1.122,'#e2e9e1',.014,.504,.109);
  sideWindows(outer,y+.19,4,.32);
  roof(art,outer,'#a9ada2');
  shopDoors(front,.288,y+.15,y+.441,.223,'#233f37');
  shopDoors(front,.756,y+.15,y+.441,.214,'#746044');
  for(const t of [.07,.491,.58,.933])stairRail(art,front,t,y+.044,.104,.29);
  const heading=Math.atan2(front.nz,front.nx);
  // Align the parking bay parallel to the street and between the two
  // entrances. The street wall returns just inside the western lot edge.
  art.parkVehicle('car',...toPoint(front,.521,.821),heading-Math.PI/2,.362,.048,'#515b61');
  for(const t of [.125,.89])raisedPlanter(art,...toPoint(front,t,.474),Math.PI/2-heading,.17);
  // The shared motor court remains open between the side returns.
  yield* buildFrontage(art,[
    [[881.99,-886.30],[881.54,-885.65],[880.88,-884.50],[882.33,-883.53],[883.04,-884.52],
      [883.46,-885.22]],
    [[883.46,-885.22],[883.27,-885.34]],
  ],{masonry:'#ab9f85',cap:'#c4b89c',iron:'#5d6254',base:.132,rail:.082,pitch:.66,picketSpacing:.065});
  entryGlow(art,front,.288,y+.344,.25,2.5);
  entryGlow(art,front,.756,y+.33,.25,2.0);
  yield;
}

function* ushodaya(art:SiteArt) {
  const ring:Ring=[[871.83,-888.54],[873.36,-891.45],[871.33,-892.53],[869.79,-889.62]];
  const outer=block(art,{p:ring,h:.57},'#bcbcb1','#afb3a8',[.48,-.88]);
  const {front,grade:y,top}=outer;
  const service=edgeFacing(outer.faces,-.87,-.48);
  forecourt(art,front,.35,.028,.975,'#9d9d91');
  glassBay(front,.084,.932,y+.067,y+.383,.21,'#e0ce9f');
  front.ledge(.035,.972,y+.355,y+.534,.076,'#cbccbf');
  facadeMark(front,'U',.22,y+.446,.149,.14,.086,'#36925a',true,'USHODAYA EMBLEM');
  lettering(front,'USHODAYA',y+.466,'#28613e',.019,.55,.084,false);
  lettering(front,'SUPER MARKET',y+.401,'#466e45',.009,.55,.087,false);
  front.ledge(.07,.94,y+.037,y+.071,.132,'#99998e');
  stairs(front,.42,.65,y+.025,.048,.20,'#a7a397',3);
  service.ledge(.047,.305,y+.345,y+.510,.055,'#92998d');
  lettering(service,'USHODAYA',y+.429,'#9dc66a',.017,.174,.063);
  for(let i=0;i<6;i++){
    const t=.34+i*.093;
    service.ledge(t,t+.070,y+.102,y+.223,.051,'#d0d1c8');
    service.panel(t+.012,t+.059,y+.132,y+.197,'#747c75','metal',.054);
    for(let j=0;j<4;j++)
      service.panel(t+.012,t+.061,y+.136+j*.013,y+.141+j*.013,'#848c83','metal',.057);
  }
  const n=24;
  for(let i=1;i<n;i++){
    const t=i/n;
    front.panel(t-.004,t+.004,top-.068,top-.013,'#999e94','metal',.017);
    service.panel(t-.003,t+.003,top-.072,top-.013,'#9b9f95','metal',.018);
  }
  roofEdge(art,ring,top+.019,'#b8bbae',.039);
  // The mesh gate along 3rd Cross Road is open beside the service entrance.
  yield* buildFrontage(art,[
    [[871.04,-892.49],[870.83,-892.11]],
    [[870.57,-891.66],[869.67,-889.59],[871.87,-888.41],[873.51,-891.43],[873.02,-891.83]],
    [[871.47,-892.59],[871.19,-892.65],[871.04,-892.49]],
  ],{masonry:'#b2b8a8',cap:'#c9ccbf',iron:'#4c594d',base:.14,rail:.13,pitch:.66,picketSpacing:.06});
  const gateHinge:MapPoint=[870.57,-891.66],gateTip:MapPoint=[870.90,-891.54];
  const gateFloor=art.floor(...gateHinge);
  for(const y of [.08,.228])art.beam([gateHinge[0],gateFloor+y,gateHinge[1]],[gateTip[0],gateFloor+y,gateTip[1]],.013,'#4e594c');
  for(let i=0;i<=8;i++){
    const x=gateHinge[0]+(gateTip[0]-gateHinge[0])*i/8,z=gateHinge[1]+(gateTip[1]-gateHinge[1])*i/8;
    art.beam([x,gateFloor+.081,z],[x,gateFloor+.236,z],.008,'#555f54');
  }
  art.beam([gateHinge[0],gateFloor+.225,gateHinge[1]],[gateTip[0],gateFloor+.084,gateTip[1]],.012,'#4e594c');
  shopDoors(front,.535,y+.074,y+.346,.306,'#36604e');
  for(const t of [.428,.642])stairRail(art,front,t,y+.025,.048,.20);
  // Parallel parking stays between the service apron and the glass.
  const heading=Math.atan2(front.nz,front.nx);
  art.parkVehicle('car',...toPoint(front,.81,.238),heading-Math.PI/2,.385,.048,'#b9b9ae');
  for(const t of [.176,.249,.322])
    art.parkVehicle('scooter',...toPoint(front,t,.24),heading,.175,.049);
  entryGlow(art,front,.52,y+.272,.20,2.1);
}

function* pizzaAvenue(art:SiteArt) {
  const ring:Ring=[[813.96,-924.17],[812.90,-924.86],[811.86,-923.24],[812.92,-922.56]];
  const outer=block(art,{p:ring,h:1.43},'#d4c4a7','#b8ac94',[-.85,-.53]);
  const {front,grade:y,top}=outer;
  const side=edgeFacing(outer.faces,-.51,.86);
  forecourt(art,front,.44,.06,.88,'#aa8b74');
  stairs(front,.18,.63,y+.037,.142,.256,'#a37962',5);
  glassBay(front,.13,.70,y+.169,y+.43,.17,'#dfb785',['#656c59','#616958']);
  front.ledge(.095,.78,y+.415,y+.529,.079,'#9c5545');
  lettering(front,'PIZZA AVENUE',y+.476,'#fff0ce',.019,.429,.086);
  canopy(art,front,.09,.76,y+.421,.18,'#85624f',6);
  for(const [a,b] of [[.10,.33],[.49,.72]]){
    const [x,z]=toPoint(front,(a+b)/2,.299);
    seat(art,siteFrame(x,z,-2.12),0,0,art.floor(x,z)+.041);
  }
  glassBay(side,.18,.88,y+.152,y+.408,.19,'#dcb38a');
  for(const low of [.576,.898,1.19]){
    glassBay(front,.06,.953,y+low,y+low+.185,.25,null,['#69736b','#5f716e']);
    front.ledge(.04,.971,y+low-.047,y+low+.017,.119,'#cbb798');
    railing(art,front,.07,.944,y+low+.011,.113,8);
    for(const t of [.34,.65])front.ledge(t-.025,t+.025,y+low,y+low+.173,.088,'#bcaa92');
  }
  sideWindows(outer,y+.19,4,.30);
  roofEdge(art,ring,top+.022,'#b1a28b',.050);
  for(const t of [.085,.82])raisedPlanter(art,...toPoint(front,t,.175),-2.12,.17);
  // Follow the apartment compound to the street and retain the low terracotta planter at the corner.
  yield* buildFrontage(art,[
    [[812.31,-924.96],[812.79,-924.98],[813.96,-924.29],[812.88,-922.55],
      [811.71,-923.18],[811.54,-923.47]],
    [[812.31,-924.96],[812.15,-924.71]],
  ],{masonry:'#b98e75',cap:'#c9a78e',iron:'#6e6454',base:.131,rail:0,pitch:.58});
  entryGlow(art,front,.43,y+.34,.21,2.6);
  yield;
}

function* ewoke(art:SiteArt) {
  // B/36 has its own storefront and side court, west of the True Black pavilion.
  const ring:Ring=[[858.93,-902.87],[860.25,-902.05],[860.89,-903.08],[859.57,-903.90]];
  const outer=block(art,{p:ring,h:.58},'#82948a','#98a297',[-.51,.86]);
  const {front,grade:y,top}=outer;
  forecourt(art,front,.68,.008,.989,'#a7aba1');
  glassBay(front,.058,.948,y+.091,y+.411,.15,'#dac79d',['#597165','#536a62']);
  stairs(front,.55,.895,y+.034,.058,.205,'#5d625b',3);
  front.ledge(.024,.974,y+.395,y+.555,.077,'#819590');
  lettering(front,'EWOKE',y+.490,'#ebe8d5',.027,.39,.086);
  lettering(front,'VEGAN STORE',y+.449,'#e5e1cf',.007,.782,.083);
  canopy(art,front,.031,.976,y+.411,.141,'#7b8d84',5);
  for(const t of [.038,.313,.65,.969])front.ledge(t-.013,t+.019,y+.072,y+.411,.060,'#9ca398');
  for(const [a,b] of [[.087,.31],[.377,.552],[.728,.873]]){
    for(let i=0;i<3;i++){
      const h=y+.142+i*.068;
      front.panel(a,b,h,h+.007,'#a58d71','solid',.033);
      for(let j=0;j<4;j++){
        const t=a+(b-a)*j/4;
        front.panel(t,t+(b-a)*.16,h+.011,h+.040,['#c7a55d','#bb7c5f','#aab78b','#d6bc88'][j],'solid',.035);
      }
    }
  }
  roofEdge(art,ring,top+.02,'#83948a',.043);
  const vehicle=siteFrame(...toPoint(front,.35,.365),-.52);
  parkedCar(art,vehicle,0,0,'#596b6e');
  raisedPlanter(art,...toPoint(front,.09,.35),-.52,.18);
  yield* buildFrontage(art,[
    [[858.63,-902.31],[858.79,-902.84],[859.49,-904.04],[860.93,-903.24],[861.01,-902.95]],
    [[860.16,-901.68],[860.39,-901.98]],
  ],{masonry:'#a1a795',cap:'#b9bca7',iron:'#69766b',base:.129,rail:.075,pitch:.57,picketSpacing:.065});
  entryGlow(art,front,.63,y+.284,.18,1.9);
  yield;
}


function* bigOowl(art:SiteArt) {
  const ring:Ring=[[833.91,-915.14],[832.82,-915.82],[831.72,-914.07],[832.80,-913.39]];
  const outer=block(art,{p:ring,h:1.58},'#d6cbb4','#b0a793',[.53,-.85]);
  const {front,grade:y,top}=outer;
  const entry=edgeFacing(outer.faces,-.84,-.55);
  forecourt(art,front,.185,.12,.94,'#a49c8d');
  for(const face of [front,entry]){
    glassBay(face,.089,.92,y+.065,y+.278,.17,'#d2bb93');
    face.ledge(.08,.943,y+.258,y+.387,.046,'#b8544c');
    if(face===front){
      board(face,.268,.61,y+.263,.121,'#ac3444','monginis','#fff7e5');
      board(face,.617,.937,y+.263,.121,'#c46b87','LOREA','#fff7ef');
    }else lettering(face,'MAKERS BEST',y+.320,'#f9e1c9',.013,.53,.053);
    for(const low of [.438,.772,1.13]){
      glassBay(face,.073,.929,y+low,y+low+.218,.25,low>1?'#e0c09c':null);
      face.ledge(.059,.952,y+low-.027,y+low+.014,.045,'#b7ad9c');
      railing(art,face,.075,.915,y+low+.012,.045,8);
    }
    for(const t of [.035,.355,.663,.956])face.ledge(t-.017,t+.018,y+.036,top-.03,.058,'#e5dbc4');
    face.ledge(.45,.939,y+.535,y+.651,.068,'#668f8a');
    lettering(face,'DIAGNOSTICS',y+.589,'#e2e6cc',.010,.696,.073);
    face.ledge(.078,.385,y+.828,y+.904,.069,'#c4aa72');
    lettering(face,'GENESIS',y+.864,'#504a3d',.009,.235,.072,false);
  }
  front.ledge(.033,.253,y+.046,y+1.42,.065,'#8b9a97');
  glassBay(front,.052,.238,y+.370,y+1.38,.32,null,['#6b7b7b','#738684']);
  front.ledge(.035,.237,y+.047,y+.324,.068,'#e7dfc9');
  lettering(front,'BIG OOWL',y+.242,'#596855',.011,.136,.073,false);
  front.ledge(.21,.77,y+1.326,y+1.479,.065,'#5c6657');
  lettering(front,'THE BIG OOWL',y+1.416,'#e3edcb',.016,.492,.071);
  lettering(front,'CAFE',y+1.372,'#e6cf9b',.010,.490,.071);
  stairs(front,.11,.33,y+.027,.08,.13,'#a69e8d',4);
  const back=siteFrame(...middle(ring),2.58);
  art.box(...back.at(-.07,-.21),.82,.43,.045,top,'#b6ab96',back.angle);
  for(const u of [-.30,0,.30])seat(art,back,u,.065,top+.012);
  diningShelter(art,back,-.06,-.22,.84,.45,top+.042,.23,'#847868');
  roofEdge(art,ring,top+.028,'#b2aa97',.038);
  // The paved shop entrance stays open. The masonry and green rails flank the access along Verka Residency.
  yield* buildFrontage(art,[
    [[833.95,-915.23],[834.04,-915.15],[832.88,-913.28],[831.65,-913.99]],
    [[832.86,-915.85],[832.99,-915.78]],
  ],{masonry:'#bdad95',cap:'#d1c2a9',iron:'#647568',base:.135,rail:.095,pitch:.53,picketSpacing:.062});
  art.glow(...toPoint(front,.56,.08),y+1.28,1.2,2.15);
  entryGlow(art,front,.197,y+.208,.09,1.45);
  yield;
}

function* pullaReddy(art:SiteArt) {
  const ring:Ring=[[1009.65,-823.30],[1008.21,-823.89],[1007.46,-822.05],[1008.90,-821.46]];
  const outer=block(art,{p:ring,h:1.3},'#c69a82','#ab9f8d',[-.37,.93]);
  const {front,grade:y,top}=outer;
  forecourt(art,front,.44,.031,.972,'#b3a297');
  front.ledge(.043,.963,y+.063,y+.124,.156,'#baaba2');
  stairs(front,.39,.72,y+.035,.089,.32,'#928579',6);
  for(const t of [.39,.718])art.beam(front.point(t,y+.104,.312),front.point(t,y+.209,.143),.012,'#aab7b3');
  railing(art,front,.054,.376,y+.117,.146,4);
  railing(art,front,.733,.96,y+.117,.144,3);
  glassBay(front,.072,.927,y+.137,y+.398,.20,'#ead6ae',['#65716b','#79807a']);
  front.ledge(.06,.954,y+.386,y+.545,.074,'#e6c883');
  facadeMark(front,'G PULLA REDDY',.5,y+.49,front.length*.72,.098,.082,'#a94742',false);
  lettering(front,'PURE GHEE SWEETS',y+.429,'#72503b',.009,.5,.082,false);
  front.ledge(.053,.957,y+.332,y+.377,.047,'#a76a61');
  glassBay(front,.119,.881,y+.574,y+.851,.18,'#d2bc9b');
  front.ledge(.102,.898,y+.855,y+.899,.062,'#ddd0b2');
  front.ledge(.052,.948,y+.899,y+.957,.041,'#a78876');
  for(const t of [.065,.285,.498,.714,.93])front.ledge(t-.014,t+.019,y+.954,top+.034,.062,'#e4d4b9');
  front.ledge(.049,.958,top+.019,top+.061,.064,'#e6d8be');
  for(const t of [.12,.82])raisedPlanter(art,...toPoint(front,t,.244),-.37,.18);
  sideWindows(outer,y+.18,3,.32);
  roof(art,outer,'#c3ae97');
  // Retaining edges frame the raised shop and basement access, leaving the steps and sidewalk clear.
  yield* buildFrontage(art,[
    [[1007.49,-821.83],[1007.32,-822.08],[1008.12,-823.96],[1009.55,-823.35],[1008.88,-821.58]],
    [[1008.82,-821.28],[1008.66,-821.39]],
  ],{masonry:'#b9a58c',cap:'#d4c4aa',iron:'#a3b1a9',base:.13,rail:.069,pitch:.68,picketSpacing:.066});
  entryGlow(art,front,.55,y+.277,.19,2.5);
  yield;
}

function* urvasiHeights(art:SiteArt) {
  const ring:Ring=[[1010.55,-822.83],[1009.88,-821.28],[1011.24,-820.69],[1011.91,-822.24]];
  const outer=block(art,{p:ring,h:1.84},'#a09b91','#84857e',[-.40,.91]);
  const {front,grade:y,top}=outer;
  forecourt(art,front,.33,.05,.95,'#a49b90');
  stairs(front,.39,.93,y+.037,.159,.292,'#9b7c6d',7);
  front.ledge(.04,.965,y+.154,y+.192,.181,'#b6a798');
  railing(art,front,.05,.38,y+.190,.179,5);
  glassBay(front,.071,.473,y+.20,y+.494,.21,'#e4d1ad');
  glassBay(front,.519,.95,y+.202,y+.487,.21,'#d8c4a3',['#62727a','#666d67']);
  front.ledge(.054,.48,y+.479,y+.596,.057,'#424749');
  front.ledge(.50,.964,y+.477,y+.599,.057,'#d1c9b8');
  facadeMark(front,'APTRONIX',.268,y+.54,front.length*.39,.107,.066,'#e9e5d2');
  front.panel(.854,.941,y+.492,y+.583,'#d88155','solid',.064);
  facadeMark(front,'MI',.895,y+.537,.093,.09,.071,'#f7e5d5');
  front.ledge(.024,.979,y+.615,y+1.535,.051,'#454a49');
  for(let i=0;i<11;i++){
    const t=.041+i*.088;
    front.panel(t,t+.002,y+.625,y+1.524,'#6f7270','metal',.054);
  }
  lettering(front,'TRANCE',y+1.209,'#f2e7d3',.040,.50,.060);
  lettering(front,'BAR & KITCHEN',y+1.043,'#ecdbbc',.015,.50,.061);
  lettering(front,'TERRACE GARDEN',y+.978,'#dbb897',.012,.50,.061);
  front.ledge(.027,.973,y+1.516,y+1.583,.126,'#957f6c');
  glassBay(front,.061,.96,y+1.606,top-.023,.22,'#d4b88e',['#5e686a','#59636a']);
  roofEdge(art,ring,top+.058,'#8f8678',.066);
  const f=siteFrame(...middle(ring),-.40);
  for(const u of [-.39,.03,.38]){
    seat(art,f,u,.24,top+.021);
    art.box(...f.at(u,.56),.16,.13,.056,top+.025,'#a69a82',f.angle);
    art.ellipsoid(...f.at(u,.56),top+.139,.066,.077,.051,'#647e57');
  }
  diningShelter(art,f,0,-.30,.99,.62,top+.015,.29,'#6b655b');
  sideWindows(outer,y+.1,4,.37);
  // The building beside the approach lane has a retaining edge across its rear and east side.
  yield* buildFrontage(art,[
    [[1010.55,-822.78],[1011.80,-822.21],[1011.15,-820.72],[1011.07,-820.73]],
  ],{masonry:'#a99e8c',cap:'#c2baab',iron:'#6d7169',base:.165,rail:0,pitch:.65});
  entryGlow(art,front,.65,y+.377,.21,2.2);
  art.glow(...f.at(0,.18),top+.22,1.38,2.0);
  yield;
}

function* aaharanya(art:SiteArt) {
  const ring:Ring=[[748.32,-903.26],[749.32,-904.92],[748.43,-905.46],[747.42,-903.79]];
  const outer=block(art,{p:ring,h:.94},'#d2c7b0','#b7ae98',[-.86,-.51]);
  const {front,grade:y,top}=outer;
  const streetEnd=edgeFacing(outer.faces,.49,-.87);
  forecourt(art,front,.24,.09,.94,'#a6967e');
  glassBay(front,.085,.651,y+.061,y+.327,.17,'#e6c087',['#5e6c68','#59645f']);
  front.ledge(.064,.668,y+.315,y+.457,.059,'#604e3f');
  lettering(front,'AAHARANYA',y+.396,'#f2d5a2',.019,.366,.067);
  lettering(front,'BENGALI RESTAURANT',y+.344,'#f0d3a5',.007,.379,.067);
  front.ledge(.703,.948,y+.044,y+.297,.032,'#9c8675');
  for(let i=0;i<7;i++)front.panel(.709,.943,y+.052+i*.031,y+.056+i*.031,'#796a5c','solid',.036);
  canopy(art,front,.068,.661,y+.321,.142,'#94806a',5);
  stairs(front,.277,.59,y+.033,.054,.136,'#a8957c',3);
  for(const [a,b] of [[.157,.331],[.395,.573]]){
    front.panel(a,b,y+.112,y+.137,'#9f7654','solid',.034);
    front.panel(a+.019,a+.061,y+.139,y+.183,'#81674e','solid',.036);
    front.panel(b-.065,b-.019,y+.139,y+.183,'#81674e','solid',.036);
  }
  glassBay(front,.18,.868,y+.549,y+.792,.28,null);
  front.ledge(.107,.927,y+.477,y+.512,.053,'#ae9b86');
  streetEnd.ledge(.06,.93,y+.192,y+.222,.043,'#b5a18a');
  sideWindows(outer,y+.38,1,.45);
  roofEdge(art,ring,top+.021,'#beb09a',.042);
  for(const t of [.115,.608])raisedPlanter(art,...toPoint(front,t,.19),-2.12,.135);
  yield* buildFrontage(art,[
    [[747.27,-904.01],[747.32,-903.75],[748.29,-903.25],[749.40,-904.88],[748.70,-905.28]],
    [[748.01,-905.22],[748.10,-905.07]],
  ],{masonry:'#b6a48a',cap:'#cabea4',iron:'#686f60',base:.157,rail:.068,pitch:.61,picketSpacing:.071});
  entryGlow(art,front,.417,y+.243,.172,2.15);
  yield;
}


type District = keyof typeof blockSurvey;
type Address = `${District}:${number}`;
type Property = [Ring,number,MapPoint,number,boolean];
type Garden = [x:number,z:number,clearRadius:number,wall:Ring];
const gardens=gardenSurvey as unknown as Partial<Record<District,Record<number,Garden>>>;
const painted=['#eee1cb','#ced6d0','#ebe9e0','#edd6bf','#d1d6dd','#decdbf'];
const shade=['#48764e','#37664a','#628249','#3f774f','#316650'];

type Shop = {
  paint:string;
  trim:string;
  name?:string;
  upper?:string;
  logo?:string;
  cafe?:boolean;
  fenced?:boolean;
};
// Ground and upper tenants occupy separate fascia bands. A mapped business
// without a visible sign gets its listing without speculative lettering.
const fronts:Partial<Record<Address,Shop>>={
  'avenue:3':{paint:'#fff1d6',trim:'#f4f3e4',logo:'DIBBER',fenced:true},
  'avenue:6':{paint:'#f1d6b1',trim:'#b76a52',fenced:true},
  'avenue:7':{paint:'#cc91c0',trim:'#288575',fenced:true},
  'avenue:14':{paint:'#f1eee0',trim:'#332f31'},
  'avenue:15':{paint:'#e7ded0',trim:'#6c4b44'},
  'avenue:29':{paint:'#d5c9ac',trim:'#51403c',cafe:true},
  'defence:9':{paint:'#ece1c8',trim:'#087c7b',upper:'SMILE CENTRAL'},
  'defence:10':{paint:'#f7f4e8',trim:'#282927',cafe:true},
  'defence:11':{paint:'#f3b897',trim:'#262328',logo:'FIREFOX BIKES'},
  'defence:14':{paint:'#e8e4dc',trim:'#fff6ec',logo:'SPECSMAKERS'},
  'defence:15':{paint:'#ddd1bc',trim:'#78523d'},
  'defence:18':{paint:'#e5ddca',trim:'#f3eee1',logo:'BSNL',fenced:true},
  'defence:19':{paint:'#d4cbc0',trim:'#f1f2ee',logo:'DTDC'},
  'defence:20':{paint:'#e6dac8',trim:'#894237'},
  'fifth:0':{paint:'#e0c5b6',trim:'#8e554b'},
  'fifth:1':{paint:'#f0d1bc',trim:'#ac3b1b',logo:'ICICI BANK'},
  'fifth:2':{paint:'#f5f0e6',trim:'#fff9ee',logo:'BANK OF INDIA'},
  'fifth:4':{paint:'#eee9df',trim:'#fbf8ed'},
  'fifth:5':{paint:'#eee7cd',trim:'#2d2b26'},
  'fifth:6':{paint:'#dcc1aa',trim:'#903a26',cafe:true},
  'fifth:7':{paint:'#e4d4bf',trim:'#164f4d',cafe:true},
  'fifth:8':{paint:'#ddcfb9',trim:'#167575'},
  'fifth:9':{paint:'#f6ebd3',trim:'#984635',fenced:true},
  'fifth:10':{paint:'#c7bfaf',trim:'#467c9e',fenced:true},
  'fifth:11':{paint:'#eadac7',trim:'#74363c',name:'LEO’S',cafe:true},
  'fifth:12':{paint:'#e6ccab',trim:'#952f38',upper:'THE JAWED HABIB'},
  'fifth:13':{paint:'#efe2cf',trim:'#292729',name:'REN YI',cafe:true},
  'bakery:0':{paint:'#e1ddcf',trim:'#fff6dc',logo:'MR.DIY'},
  'bakery:1':{paint:'#e7d9ce',trim:'#843f39',cafe:true},
  'bakery:2':{paint:'#ded2ba',trim:'#704b56'},
  'bakery:3':{paint:'#dfdfdb',trim:'#f5cd4c',name:'TWEETY KIDS',fenced:true},
  'bakery:4':{paint:'#e7c3a5',trim:'#563c2b',cafe:true},
  'bakery:5':{paint:'#ded0bc',trim:'#2d626d'},
  'bakery:8':{paint:'#e7e0d4',trim:'#39363a'},
  'bakery:11':{paint:'#ede6df',trim:'#4a524c'},
  'armed-forces:0':{paint:'#f0eee7',trim:'#393d42',fenced:true,cafe:true},
  'armed-forces:2':{paint:'#f6efde',trim:'#282823',fenced:true},
  'armed-forces:5':{paint:'#f1dfd5',trim:'#b14337',cafe:true},
  'armed-forces:7':{paint:'#e6d8be',trim:'#623d2e',cafe:true},
  'armed-forces:21':{paint:'#d6c5a3',trim:'#eab42a',cafe:true},
  'crossroads:2':{paint:'#44596b',trim:'#114784',logo:'RATNADEEP',upper:'10 DOWNING STREET'},
  'crossroads:5':{paint:'#425d72',trim:'#282828',logo:'TONI&GUY',upper:'V2 FITNESS ZONE'},
};

function board(face:Wall,a:number,b:number,y:number,height:number,bg:string,title:string,ink:string,logo?:string){
  const width=(b-a)*face.length;
  face.ledge(a,b,y,y+height,.062,bg);
  facadeMark(face,title,(a+b)/2,y+height*.5,Math.min(width*.92,logo?width:height*title.length*.54),
    height*(logo? .90 :.66),.072,ink,true,logo??null);
}

function shopFront(art:SiteArt,face:Wall,key:Address,s:Shop,y:number,h:number,depth:number){
  const dark='#292932',white='#fff5e2';
  const left=(t:number)=>face.textDirection===1?t:1-t;
  const sign=(a:number,b:number,base:number,size:number,bg:string,name:string,ink=white,logo?:string)=>
    board(face,Math.min(left(a),left(b)),Math.max(left(a),left(b)),y+base,size,bg,name,ink,logo);
  const split=key==='defence:9'||key==='defence:20'||key==='fifth:12';
  const level=key==='fifth:1'||key==='fifth:2'? .40 :Math.min(h,.45);
  const large=key==='bakery:0'||key==='crossroads:2'||key==='fifth:2';
  const band=large ? .178 : .12;
  const line=level-band;
  glassBay(face,.028,.97,y+.046,y+line,.17,s.cafe?'#f1b779':'#dbd5b7',['#38525d','#42606a','#526972']);
  const door=split? .50 :left(.68);
  const dw=Math.min(.113,.088/face.length);
  face.panel(door-dw,door+dw,y+.04,y+line,iron,'metal',.035);
  for(const offset of [-.49,.49]){
    const t=door+offset*dw;
    face.panel(t-dw*.44,t+dw*.44,y+.055,y+line-.009,'#34505b','glass',.039);
    face.panel(t-.005,t+.005,y+.103,y+.17,'#e3cfaa','metal',.044);
  }
  // Display goods and mullions are kept under the awning.
  if(face.length>.7&&!s.fenced){
    for(let i=0;i<5;i++){
      const t=left(.083+i*.086);
      face.panel(t-.029,t+.029,y+.074,y+.109+.013*(i%3),
        ['#da9f64','#996041','#a88f62','#cfac7d','#9a735c'][i],'solid',.034);
    }
  }
  if(depth>.14)stairs(face,door-dw*1.35,door+dw*1.35,y+.035,.04,.098,'#8d8680',2);
  if(key==='defence:9'){
    sign(.02,.27,line,.116,white,'SATYADEV SPORTS',dark);
    sign(.275,.54,line,.116,'#fffef5','APOLLO PHARMACY',dark,'APOLLO PHARMACY');
    sign(.545,.81,line,.116,'#b63962','HOT CHIPS');
    sign(.817,.98,line,.116,white,'MOBILES','#ae3b2c');
  }else if(key==='defence:10'){
    face.ledge(.018,.982,y+line,y+line+.146,.064,s.trim);
    for(let j=0;j<7;j++)face.panel(.02,.98,y+line+j*.02,y+line+j*.02+.004,'#504737','solid',.067);
    facadeMark(face,'WHITE TEAK',left(.19),y+line+.073,.124,.132,.077,white);
    facadeMark(face,'WHITE TEAK',left(.59),y+line+.092,.53,.067,.077,'#eeca80',true,null);
    facadeMark(face,'COFFEE ROASTERS',left(.59),y+line+.038,.42,.027,.077,'#e9c389',true,null);
  }else if(key==='fifth:12'||key==='defence:20'){
    const dental=key==='fifth:12';
    sign(.02,.489,line,.109,s.trim,dental?'RAKSHA DENTAL':'DING DONG');
    sign(.51,.98,line,.109,dental?'#173452':'#59273f',dental?'VISION EXPERT':'GEHNA');
  }else if(key==='avenue:14'){
    for(let j=0;j<13;j++)face.panel(.02,.426,y+.05+j*.019,y+.068+j*.019,'#494743','metal',.048);
    face.ledge(.01,.43,y+level,y+h-.024,.048,'#78503d');
    sign(.01,.43,line,.119,s.trim,'GAYATHRI');
    face.ledge(.47,.98,y+line+.04,y+line+.075,.15,'#964357');
  }else if(s.logo||s.name){
    sign(.017,.983,line,band,s.trim,s.logo??s.name!,key==='bakery:3'?'#a72f21':white,s.logo);
  }else{
    face.ledge(.018,.982,y+line+.043,y+level-.019,.063,s.trim);
  }
  if(depth>.18&&key!=='avenue:14'){
    const reach=Math.min(depth*.5,.165);
    face.ledge(.03,.97,y+line-.027,y+line-.008,reach,s.cafe?s.trim:'#716c60');
    if(s.cafe)for(let b=0;b<11;b+=2)
      face.panel(.03+b*.085,.114+b*.085,y+line-.046,y+line-.006,white,'solid',reach+.003);
    edgeLight(art,face,.05,.95,y+line-.032,reach*.84,'#ffce8e',.007);
  }
  if(h-level>.14){
    const floors=Math.max(1,Math.round((h-level)/.356)),step=(h-level)/floors;
    for(let j=0;j<floors;j++){
      const low=y+level+j*step;
      const balcony=key==='defence:11'||key==='fifth:11'||key==='bakery:3';
      const ledge=balcony||s.upper&&j===0||key==='fifth:1'||key==='fifth:2';
      glassBay(face,key==='avenue:14'? .47 :.045,.951,low+.026,low+step-(ledge? .119 :.04),.26,null,
        key.startsWith('crossroads:')?['#356582','#44758e','#3e637b']:glass);
      if(balcony){
        const terrace=key==='bakery:3'?'#f8cb42':s.paint;
        face.ledge(.02,.98,low+.012,low+.04,.127,terrace);
        railing(art,face,.024,.976,low+.036,.113,9);
        for(const t of [.025,.34,.66,.974])face.ledge(t-.015,t+.015,low+.029,low+step,.129,terrace);
        face.ledge(.02,.98,low+step-.08,low+step,.13,terrace);
      }else if(key==='fifth:1'){
        if(j===0)sign(.01,.99,level+step-.121,.119,dark,'GREEN TRENDS',white,'GREEN TRENDS');
        else sign(.06,.93,level+step*2-.125,.094,'#903848','CUBE LOGISTICS');
      }else if(key==='fifth:2'){
        if(j===1)sign(.02,.69,level+step*2-.13,.091,white,'GASTRO & LIVER CARE','#246d48');
        face.ledge(.87,.96,low,low+step,.058,'#e8aa62');
      }else if(s.upper&&j===0)sign(.035,.965,level+step-.115,.104,key==='fifth:12'?'#af2f31':dark,s.upper);
      else if(key==='crossroads:5'&&j===1)sign(.12,.88,level+step*2-.107,.095,'#613e8d','hoops');
    }
  }
  if(key==='defence:11'||key==='fifth:11'){
    for(let j=0;j<9;j++){
      const t=.04+j*.1;
      art.surface([face.point(t,y+h-.013,.01),face.point(t+.10,y+h-.013,.01),
        face.point(t+.10,y+h-.076,.156),face.point(t,y+h-.076,.156)],
        key==='defence:11'?'#af5944':j%2?'#764034':'#e2bd9b');
    }
  }
  if(key==='fifth:10'){
    for(let j=0;j<7;j++)face.panel(j/7,(j+1)/7,y+.084,y+.45,j%2?'#4a7895':'#517f9d','solid',.081);
  }
  if(key==='avenue:14')for(let j=0;j<5;j++)
    face.ledge(.421+j*.019,.431+j*.019,y+level+.037,y+h-.032,.057,'#e0dfcf');
  if(s.cafe||s.logo)entryGlow(art,face,.5,y+.246,.135,1.25);
}

function shopCourt(art:SiteArt,f:Wall,key:Address,shop:Shop|undefined,retail:boolean,y:number,d:number,i:number){
  if(d<.085||f.length<.32)return;
  const a=Math.atan2(f.nx,f.nz),at=(t:number,v:number)=>toPoint(f,t,v);
  const fenced=!retail||shop?.fenced;
  const ground=key==='bakery:3'?'#c88368':key==='defence:10'?'#e4bfb6':i%2?'#c6b9a8':'#c4c1b6';
  art.grade([at(.045,0),at(.955,0),at(.955,d),at(.045,d)],.034,ground);
  if(d>.25){
    const cols=Math.floor(f.length/.28);
    for(let col=1;col<cols;col++)
      art.path([at(.05+.9*col/cols,.02),at(.05+.9*col/cols,d)],.006,.042,'#a39e94');
  }
  if(foodCourt(art,f,key))return;
  if(fenced&&d>.16){
    const rail=key==='armed-forces:0',left=key==='armed-forces:2';
    const wall=rail?'#47474a':key==='fifth:9'?'#a6654c':'#ece0c7';
    const gate=left?(f.textDirection>0 ? .23:.77):.54;
    const half=Math.min(.25,.174/f.length);
    for(const [l,r]of [[.06,gate-half],[gate+half,.94]]){
      if(r-l<.04)continue;
      const p=at(l,d-.036),q=at(r,d-.036);
      art.box(...at((l+r)/2,d-.036),f.length*(r-l),.042,.142,y+.026,wall,a);
      art.beam([p[0],y+.171,p[1]],[q[0],y+.171,q[1]],.021,wall);
      const spans=Math.max(1,Math.round((r-l)*f.length/.28));
      for(let j=0;j<=spans;j++)art.box(...at(l+(r-l)*j/spans,d-.036),.044,.054,.176,y+.028,wall,a);
      if(key==='armed-forces:2'||rail){
        if(r-l>.28){
          const sign=walls(art,[at(l,d-.057),at(r,d-.057),at(r,d-.003),at(l,d-.003)]);
          const g=edgeFacing(sign,f.nx,f.nz);
          if(rail)board(g,.12,.88,y+.07,.19,'#fff9ea','PAPRIKA','#1a3049');
          else board(g,.06,.94,y+.043,.136,'#202126','KANDASAMI','#fff','KANDASAMI');
        }
      }
    }
    if(d>.43&&f.length>1.04&&key!=='bakery:3'&&!left){
      for(const side of [-1,1]){
        const mid=side<0 ? .207:.793;
        const w=Math.min(.157,.20/f.length);
        const near=at(mid-w,.165),far=at(mid+w,d-.083);
        art.grade([near,at(mid+w,.165),far,at(mid-w,d-.083)],.044,'#78a166');
        art.beam(f.point(mid-w,y+.061,d-.085),f.point(mid+w,y+.061,d-.085),.025,'#bba286');
        for(const u of [-.64,0,.64])
          art.tree(...at(mid+u*w,d-.167),.139+.026*(1+u),shade[(i+1)%5]);
      }
    }
    if(d>.21){
      for(const t of [.067,.933]){
        art.beam(f.point(t,y+.089,.022),f.point(t,y+.089,d-.04),.087,wall);
        if(d>.43&&f.length>.86)art.tree(...at(t,.54*d),Math.min(.53,d*.59),shade[i%5],left);
      }
    }
    if(key==='avenue:6'||key==='avenue:7'||key==='fifth:9'){
      const cap=key==='avenue:7'?'#be76a1':key==='fifth:9'?'#a55b44':'#e8bd7e';
      const pieces=Math.ceil(f.length/.14);
      for(let j=0;j<pieces;j++){
        const t=.08+.84*(j+.5)/pieces;
        if(Math.abs(t-gate)<half+.04)continue;
        const u=.39/pieces;
        for(const side of [-1,1])art.beam(f.point(t+u*side,y+.161,d-.04),f.point(t,y+.221,d-.04),.022,cap);
      }
      for(const side of [-1,1]){
        const t=gate+half*side;
        art.box(...at(t,d-.04),.044,.05,.216,y+.026,cap,a);
        if(d>.33)for(let j=0;j<5;j++)
          art.box(...at(t,d-.067-j*.028),.019,.017,.14,y+.038,iron,a);
      }
    }
    if(key==='bakery:3'){
      const [x,z]=at(.28,.32);
      art.box(x,z,.094,.09,.117,y+.038,'#448d69',a);
      art.beam(f.point(.28,y+.17,.32),f.point(.28,y+.071,.53),.068,'#ffd044');
    }
    return;
  }
  if(!retail||d<.22)return;
  for(const t of [.11,.89]){
    const [x,z]=at(t,.12);
    art.cylinder(x,z,.046,.065,y+.035,'#ac684a',7,.058);
    art.tree(x,z,.177,shade[i%5]);
  }
  if(shop?.cafe&&d>.49&&f.length>.75){
    const frame=siteFrame(...at(.5,0),a);
    const vendor=key==='armed-forces:5';
    if(vendor){
      for(const side of [-1,1]){
        const color=side===1?'#b23c2f':'#30695b';
        art.box(...frame.at(side*.34,.31),.36,.154,.117,y+.054,color,a);
        diningShelter(art,frame,side*.34,.31,.39,.189,y+.036,.225,'#ecc870');
      }
    }else{
      for(const side of [-1,1])seat(art,frame,side*f.length*.233,.325,y+.038,key==='armed-forces:21'?'#edbd39':'#956b48');
      if(d>.61){
        const [x,z]=frame.at(-f.length*.233,.325);
        art.cylinder(x,z,.008,.212,y+.12,iron,6);
        art.cylinder(x,z,.153,.061,y+.328,shop.trim,8,.03);
      }
    }
  }else if(d>.31){
    const car=d>.585&&f.length>1.13&&i%3===0;
    if(car)art.parkVehicle('car',...at(.245,d-.237),Math.atan2(f.nz,f.nx),.388,.062,'#e3e1d8');
    const n=Math.min(6,Math.floor(f.length*(car ? .36:.65)/.122));
    for(let j=0;j<n;j++){
      const t=(car ? .66:.50)+(j-(n-1)*.5)*.122/f.length;
      if(!car&&Math.abs(t-.5)<.075)continue;
      art.parkVehicle('scooter',...at(t,d-.115),Math.atan2(f.nz,f.nx)+.14,.17,.056,
        ['#433f44','#c34034','#d8dad1','#424951','#536d83'][(j+i)%5]);
    }
  }
}

function* verges(art:SiteArt,district:District){
  // Split long walks and tree rows between the streamed blocks that own them.
  const owner=(x:number,z:number)=>z<-925&&x>816&&x<828?'avenue':x<811?'defence':x<830?'fifth':x<852?'bakery':'armed-forces';
  for(const [line,w] of vergeSurvey.walks as [Ring,number][]){
    if(owner(...line[Math.floor(line.length/2)])!==district)continue;
    art.path(line,w,.026,'#c6b8a5');
    // The survey stops at each intersecting street. Keep each group on its
    // own pavement and let the normal activity budget fade it with the block.
    let length=0;
    for(let j=1;j<line.length;j++)length+=Math.hypot(line[j][0]-line[j-1][0],line[j][1]-line[j-1][1]);
    if(length<1.6)continue;
    const count=Math.ceil(length/(district==='avenue'?3.1:1.42));
    (art.pedestrianRoutes??=[]).push({path:line,count,speed:.105+(count%4)*.011,offset:.029,passing:.047,fixedPace:true});
  }
  let count=0;
  for(const [x,z,h] of vergeSurvey.trees){
    if(owner(x,z)!==district)continue;
    art.tree(x,z,h,shade[count%5]);
    if(++count%12===0)yield;
  }
}

function* avenueBlock(art:SiteArt,_survey:SiteSurvey,site:CitySite) {
  const [,district,unit]=site.key.split(':') as [string,District,string?];
  const properties=blockSurvey[district] as unknown as Property[];
  if(!unit)yield* verges(art,district);
  for(const [i,[p,h,heading,d,retail]] of properties.entries()){
    if(unit?i!==Number(unit):!site.footprintIds.includes(blockIndex[district].ids[i]))continue;
    const key:Address=`${district}:${i}`,shop=fronts[key],plot=gardens[district]?.[i];
    const wall=shop?.paint??painted[i%painted.length];
    const outer=block(art,{p,h},wall,painted[(i+1)%painted.length],heading);
    const {front,grade:y,top}=outer;
    roofEdge(art,p,top+.015,'#aaa899',.032);
    if(plot){
      const [x,z,r,line]=plot,a=Math.atan2(front.nx,front.nz);
      if(line.length>1){
        for(let j=1;j<line.length;j++){
          const [u,v]=line[j-1],[s,t]=line[j],height=retail ? .105:.144;
          art.box((u+s)/2,(v+t)/2,Math.hypot(s-u,t-v)+.019,.033,height+.034,
            art.floor((u+s)/2,(v+t)/2)-.012,'#d3c9b8',Math.atan2(v-t,s-u));
        }
      }
      if(r>.2){
        const f=siteFrame(x,z,a);
        if(key==='armed-forces:0'||key==='avenue:7'||key==='defence:9'){
          diningShelter(art,f,0,0,r*1.45,r*1.06,top,.214,key==='defence:9'?'#517691':'#888982');
        }else{
          art.box(...f.at(-.13*r,0),.232,.207,.139,top,'#c9c2b7',a);
          if(retail&&r>.41){
            art.box(...f.at(-.13*r,0),.207,.18,.009,top+.139,'#b3b8b1',a);
            for(const u of [-.054,.054])
              art.cylinder(...f.at(-.13*r+u,0),.043,.009,top+.148,'#525f5e',8);
          }
          if(r>.34)art.cylinder(...f.at(.54*r,0),.081,.126,top,'#485257',9);
          if(r>.5&&i%3===1){
            art.box(...f.at(0,-.57*r),r*.97,.192,.031,top,'#476473',a);
            for(const t of [-.25,0,.25])art.box(...f.at(t*r,-.57*r),.007,.188,.004,top+.031,'#99acad',a);
          }
        }
      }
      shopCourt(art,front,key,shop,retail,y,d,i);
    }
    const floors=Math.max(1,Math.round(h/.34)),step=h/floors;
    if(key==='avenue:7'){
      front.ledge(.02,.98,y+.279,y+.322,.168,'#327f75');
      for(let j=0;j<3;j++){
        const mid=(j+.5)/3;
        for(let s=-3;s<=3;s++){
          const t=mid+s*.043;
          front.ledge(t-.022,t+.022,y+h-.055-.071*(s/3)**2,y+h,.112,'#b975ab');
        }
        front.ledge(mid-.162,mid-.139,y+.394,y+h,.109,'#b975ab');
      }
    }
    if(key==='fifth:4'||key==='fifth:5')foodFront(front,key,y,h);
    else if(shop&&retail)shopFront(art,front,key,shop,y,h,d);
    else for(let level=0;level<floors;level++){
      const low=y+level*step;
      if(retail&&level===0&&front.length>.57){
        glassBay(front,.06,.94,low+.052,low+.234,.23,i%4===1?null:'#d1bb95');
        front.ledge(.045,.955,low+.238,low+.289,Math.min(.105,Math.max(.034,d*.4)),['#7e563e','#407068','#764348','#40515a'][i%4]);
        if(!plot&&d>.29)forecourt(art,front,Math.min(d*.3,.21),.09,.91,'#a9a396');
      }else{
        glazedLevel(front,level+i,low+.019,low+step-.027,
          {band:retail&&i%5<2?'ribbon':'punched',pitch:.33,colors:frames,frame:'#999c8f'});
        if(plot&&!retail&&level===0){
          front.panel(.428,.646,y+.035,y+Math.min(.247,step-.03),'#654b38','solid',.027);
          front.ledge(.38,.71,low+step-.048,low+step-.02,.085,shop?.trim??wall);
        }
        if(level>0&&plot&&d>.15&&front.length>.76){
          front.ledge(.055,.94,low+.013,low+.04,.098,wall);
          railing(art,front,.073,.926,low+.036,.091,6);
        }
      }
    }
    for(const face of outer.faces){
      if(face===front||face.length<.8)continue;
      for(let level=0;level<floors;level++){
        const low=y+level*step;
        glazedLevel(face,level+i,low+.035,low+step-.020,{band:'punched',pitch:.46,colors:frames,frame:'#9b9d8e'});
      }
    }
    yield;
  }
}

export const sainikpuriBlockBuilders=Object.fromEntries(
  [...sainikpuriAvenueBlocks,...sainikpuriAvenueSites].filter(s=>s.key.startsWith('sainikpuri-block:')).map(s=>[s.key,avenueBlock])
);

export const sainikpuriAvenueBuilders:Record<SainikpuriVenueKey,(art:SiteArt)=>Generator<void>>={
  'sainikpuri-avenue:temple':temple,
  'sainikpuri-avenue:hall':memorialHall,
  'sainikpuri-avenue:black':trueBlack,
  'sainikpuri-avenue:fore':forefathers,
  'sainikpuri-avenue:third':thirdWave,
  'sainikpuri-avenue:bakers':bakers,
  'sainikpuri-avenue:koi':koi,
  'sainikpuri-avenue:tokai':blueTokai,
  'sainikpuri-avenue:style':styleUnion,
  'sainikpuri-avenue:zudio':zudio,
  'sainikpuri-avenue:church':unitedChurch,
  'sainikpuri-avenue:shoppers':shoppersStop,
  'sainikpuri-avenue:gusta':cgusta,
  'sainikpuri-avenue:bee':yummyBee,
  'sainikpuri-avenue:roast':roastCcx,
  'sainikpuri-avenue:fab':arunaArcade,
  'sainikpuri-avenue:f3':f3Cafe,
  'sainikpuri-avenue:cream':creamStone,
  'sainikpuri-avenue:thisisit':thisIsIt,
  'sainikpuri-avenue:crossword':crossword,
  'sainikpuri-avenue:kfc':kfc,
  'sainikpuri-avenue:leons':leons,
  'sainikpuri-avenue:swach':swach,
  'sainikpuri-avenue:petrol':bharatPetroleum,
  'sainikpuri-avenue:decathlete':decathlete,
  'sainikpuri-avenue:starbucks':starbucks,
  'sainikpuri-avenue:ushodaya':ushodaya,
  'sainikpuri-avenue:pizza':pizzaAvenue,
  'sainikpuri-avenue:ewoke':ewoke,
  'sainikpuri-avenue:owl':bigOowl,
  'sainikpuri-avenue:pulla':pullaReddy,
  'sainikpuri-avenue:urvasi':urvasiHeights,
  'sainikpuri-avenue:aaharanya':aaharanya,
};
