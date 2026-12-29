import { buildFrontage } from './landmark-boundaries';
import { poleLight } from './hitec-facade';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import { yard } from './heritage-district-kit';
import type { MapPoint } from './transit-data';
import { court, tower, villa } from './residential-buildings';

type Amenity='tennis'|'basketball'|'pool'|'play'|'garden'|'pitch';
export type TownshipPlan={
  walls:Ring[]; gates:Ring[]; beds:Ring[][]; trees:[number,number,number][];
  amenities:[Amenity,Ring][]; paths:[Ring,number][]; lights:Ring;
  parking:[number,number,number][]; villas:[Ring,MapPoint,number][]; blocks:[Ring,number,MapPoint][];
};
const canopy=['#447552','#51794b','#748d49','#416644','#618052','#587f42'];

function recreation(art:SiteArt,kind:Amenity,p:Ring){
  const f=frame(p),q=yard(art,f.x,f.z,-f.angle);
  const slab=(w:number,d:number,y:number,tone:string)=>art.grade(q.rectangle(0,0,w,d),y,tone);
  if(kind==='pool'){
    slab(f.w,f.d,.061,'#c7b89c');
    slab(f.w*.91,f.d*.87,.073,'#ede5cb');
    slab(f.w*.86,f.d*.78,.081,'#5ea6ad');
    for(let i=-1;i<=1;i++)art.path([q.at(f.w*-.39,i*f.d*.19),q.at(f.w*.39,i*f.d*.19)],.014,.087,'#44858c');
    for(const end of [-1,1]){
      const a=q.at(end*f.w*.45,0);
      art.glow(...a,art.floor(...a)+.092,1.18,2.2);
    }
  }else if(kind==='tennis'||kind==='basketball'){
    court(art,p,kind,kind==='tennis'?'#477e73':'#6a8b9a');
  }else if(kind==='pitch'){
    const rim=oval(f.x,f.z,f.w*.49,f.d*.49,42,f.angle);
    art.grade(rim,.053,'#7d9c59');
    art.path([...rim,rim[0]],.018,.061,'#ddd6ac');
    const length=Math.min(2.01,f.w*.57);
    slab(length+.37,.32,.067,'#c1a579');
    for(const sign of [-1,1]){
      const u=sign*length*.5;
      art.path([q.at(u-sign*.12,-.18),q.at(u-sign*.12,.18)],.014,.074,'#faf3dc');
      for(let i=-1;i<=1;i++)art.cylinder(...q.at(u,i*.021),.007,.074,q.grade(u,i*.021)+.067,'#fbebc6',5);
    }
  }else if(kind==='play'){
    slab(f.w,f.d,.057,'#d1b68c');
    const level=q.grade(0,0)+.062;
    for(const u of [-.31,.31]){
      for(const side of [-1,1])art.beam(q.point(u,side*.135,q.grade(u,side*.135)+.051),q.point(u,0,level+.31),.023,'#50838b');
    }
    art.beam(q.point(-.34,0,level+.31),q.point(.34,0,level+.31),.025,'#ce6533');
    for(const u of [-.15,.15]){
      for(const side of [-1,1])art.beam(q.point(u+side*.045,0,level+.31),q.point(u+side*.045,0,level+.064),.008,'#65605b');
      q.box(u,0,.126,.06,.016,level+.063,'#e4a543');
    }
  }else{
    const ring=oval(f.x,f.z,f.w*.43,f.d*.39,30,f.angle);
    art.grade(ring,.051,'#87a061');
    art.path([...ring,ring[0]],.105,.062,'#d4c5a4');
    for(const u of [-.24,0,.24])art.tree(...q.at(u*f.w,0),.76,'#54754a',true);
  }
}

export function* township(art:SiteArt,plan:TownshipPlan) {
  // The runs have real openings at the street crossings. Never close each
  // run independently or the closing chord will cut across the estate.
  yield* buildFrontage(art,plan.walls,{base:.17,rail:.061,masonry:'#bbae96',cap:'#e5dcca',
    iron:'#576968',pitch:1.6,picketSpacing:.19});
  for(const [[x,z],[a,b]] of plan.gates){
    const w=Math.hypot(a-x,b-z),q=yard(art,(x+a)/2,(z+b)/2,Math.atan2(b-z,a-x));
    const y=Math.max(q.grade(-w/2,0),q.grade(w/2,0))+.51;
    for(const s of [-1,1]){
      const u=s*w*.5,h=q.grade(u,0);
      q.box(u,0,.125,.17,y-h,h,'#a79379');
      q.box(u,0,.147,.193,.033,y,'#ece3cc');
    }
    q.box(0,0,w,.16,.069,y-.069,'#736653');
    q.box(0,0,w-.135,.077,.014,y-.083,'#f1d69c','lamp');
    art.glow(...q.at(0,0),y,2,3);
  }
  for(const [i,[outer,...holes]] of plan.beds.entries()){
    art.grade(outer,.032,i%3?'#809961':'#869c67',holes);
    if(i%8===7)yield;
  }
  for(const [i,[path,w]] of plan.paths.entries()){
    art.path(path,w,.057,'#c8b99f');
    if(i%18===17)yield;
  }
  for(const [kind,p] of plan.amenities){
    recreation(art,kind,p);
    yield;
  }
  for(const [i,[x,z,r]] of plan.parking.entries()){
    const q=yard(art,x,z,Math.PI/2-r);
    art.grade(q.rectangle(0,0,.53,.245),.047,'#b7ada0');
    art.parkVehicle('car',x,z,r,.415,.062,['#d9d9ce','#526776','#c8beb1','#954642','#4e5150'][i%5]);
  }
  for(const [i,[x,z]] of plan.lights.entries()){
    poleLight(art,x,z,.46);
    if(i%4===1)art.glow(x,z,art.floor(x,z)+.47,1.55,2.8);
    if(i%14===13)yield;
  }
  for(const [i,[x,z,h]] of plan.trees.entries()){
    art.tree(x,z,h,canopy[i%canopy.length],i%21===3,'canopy');
    if(i%16===15)yield;
  }
  for(const [i,[p,f,h]] of plan.villas.entries()){
    villa(art,{p,h,f},i);
    if(i%4===3)yield;
  }
  for(const [i,[p,n,entry]] of plan.blocks.entries()){
    yield* tower(art,{p,h:n*.32},i,entry);
  }
}
