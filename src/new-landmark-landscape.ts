import * as T from 'three';
import type { CitySite } from './city-site-places';
import type { SiteActivity } from './city-site-models';
import { seededRandom } from './geo.mjs';
import { addDistrictTree } from './district-tree-art';
import { bicycle } from './infrastructure-activity';
import { buildFrontage } from './landmark-boundaries';
import { yard, gable } from './heritage-district-kit';
import { poleLight } from './hitec-facade';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import { velodrome } from './new-landmark-places';
import type { MapPoint } from './transit-data';

const twoPi=Math.PI*2;
const straight=2.77,raceRadius=3.52,trackWidth=.826;
const lapLength=4*straight+twoPi*raceRadius;

function ovalPoint(fraction:number,radius:number):{u:number;v:number;heading:number} {
  const distance=T.MathUtils.euclideanModulo(fraction,1)*lapLength;
  const line=2*straight,curve=Math.PI*raceRadius;
  if(distance<line)return {u:-straight+distance,v:radius,heading:0};
  if(distance<line+curve){
    const t=(distance-line)/raceRadius;
    return {u:straight+Math.sin(t)*radius,v:Math.cos(t)*radius,heading:-t};
  }
  if(distance<line*2+curve)return {u:straight-(distance-line-curve),v:-radius,heading:Math.PI};
  const t=(distance-line*2-curve)/raceRadius;
  return {u:-straight-Math.sin(t)*radius,v:-Math.cos(t)*radius,heading:Math.PI-t};
}

function banking(f:number) {
  const d=T.MathUtils.euclideanModulo(f,1)*lapLength;
  const t=d<lapLength*.5?d:d-lapLength*.5;
  return t<2*straight?.10:.10+.44*Math.sin((t-2*straight)/raceRadius)**.72;
}

function cycleY(art:SiteArt) {
  const q=yard(art,...velodrome.center,velodrome.angle);
  // The low edge of the banked riding surface must clear the entire bend.
  // Use the same reference for the deck and the animated riders.
  let base=Math.max(q.grade(0,0),q.grade(-4,0),q.grade(4,0),q.grade(0,-3),q.grade(0,3))+.072;
  for(let i=0;i<100;i++)for(const offset of [-.48,0,trackWidth]){
    const {u,v}=ovalPoint(i/100,raceRadius+offset);
    base=Math.max(base,q.grade(u,v)-offset*banking(i/100)+.035);
  }
  return base;
}

export function* buildVelodrome(art:SiteArt) {
  const q=yard(art,...velodrome.center,velodrome.angle),base=cycleY(art),steps=100;
  const at=(i:number,offset:number,extra=0)=>{
    const f=i/steps,{u,v}=ovalPoint(f,raceRadius+offset);
    return q.point(u,v,base+offset*banking(f)+extra);
  };
  const inner:Ring=[],outer:Ring=[];
  for(let i=0;i<steps;i++){
    const [a,,b]=at(i,-.48),[x,,z]=at(i,trackWidth);
    inner.push([a,b]);outer.push([x,z]);
  }
  const foot=Math.min(base-.55,art.gradeRange(outer).low-.08);
  art.prism(inner,foot,base-foot,'#8c8c71','#848d68');
  art.prism(outer,foot,base-.17-foot,'#9c8269','#b2a18a',[inner]);
  const surfaces=[
    [-.48,-.25,'#99b8bf'],[-.25,0,'#c0c1ba'],[0,trackWidth,'#bcbab1'],
  ] as const;
  const lines=[
    [-.255,.021,'#f1eadb'],[.005,.021,'#555d57'],[.205,.021,'#a44e47'],[.471,.021,'#507887'],
    [trackWidth-.027,.023,'#e5dfcf'],
  ] as const;
  for(let i=0;i<steps;i++){
    for(const [low,high,color] of surfaces)
      art.surface([at(i,low),at(i+1,low),at(i+1,high),at(i,high)],color,'ground');
    for(const [where,width,color] of lines)
      art.surface([at(i,where-width*.5,.008),at(i+1,where-width*.5,.008),at(i+1,where+width*.5,.008),
        at(i,where+width*.5,.008)],color);
    const a=at(i,trackWidth,.011),b=at(i+1,trackWidth,.011);
    art.surface([a,b,[b[0],base-.34,b[2]],[a[0],base-.34,a[2]]],i%4===0?'#ac9277':'#a58a71');
    if(i%2===0){
      art.beam(at(i,trackWidth,.197),at(i+2,trackWidth,.197),.021,'#77766b');
      art.beam(a,at(i,trackWidth,.199),.023,'#827c6e');
    }
    if(i%10===9)yield;
  }
  for(const i of [4,53])art.surface([at(i,-.247,.012),at(i,trackWidth-.03,.012),
    at(i+.24,trackWidth-.03,.012),at(i+.24,-.247,.012)],'#ebe7d8');

  // Terraced west stand and divided stair aisles shown in the aerial imagery.
  const standY=q.grade(0,5.2);
  for(let row=0;row<7;row++){
    const v=4.76+row*.212,top=Math.max(standY+.18+row*.089,base+.03);
    for(const [u,w] of [[-2.22,1.84],[0,2.14],[2.22,1.84]]){
      q.box(u,v,w,.218,top-standY+.10,standY-.10,row%3?'#b4a18e':'#bba996');
      q.box(u,v-.06,w,.055,.035,top,'#a8836e');
    }
    for(const u of [-1.16,1.16])q.box(u,v,.23,.226,top-standY+.075,standY-.097,'#c1b1a0');
    yield;
  }
  for(const [u,v] of [[-5.15,-2.9],[4.5,-2.91],[-5.05,3.20],[4.48,3.28]])
    poleLight(art,...q.at(u,v),1.12);
  art.path([[589.80,-139.29],[592.30,-139.76],[593.98,-141.55]],.61,.045,'#b2a698');
  art.path([[600.38,-154.09],[600.51,-153.42],[600.55,-152.68]],.62,.045,'#b6a996');
  yield* buildFrontage(art,[
    [[590.10,-140.21],[589.43,-144.34],[589.56,-149.78],[590.81,-153.19],[593.59,-154.57],
      [597.10,-154.28],[599.87,-153.70]],
    [[601.11,-153.18],[604.29,-151.71],[605.38,-148.47],[605.36,-143.77],[603.96,-139.86],
      [601.03,-137.52],[597.91,-137.00],[593.14,-139.20]],
  ],{masonry:'#a4947b',cap:'#bdb19a',iron:'#59625c',base:.098,rail:.246,pitch:1.46,picketSpacing:.086});
}

export function createCyclingActivity(site:CitySite,art:SiteArt):SiteActivity|undefined {
  if(site.key!=='new-landmark:velodrome')return;
  const q=yard(art,...site.center,velodrome.angle),base=cycleY(art);
  const group=new T.Group();
  group.name='site-activity';
  const riders=Array.from({length:5},(_,i)=>bicycle(group,i%2===0?'teal':'rust'));
  const update=(time:number)=>{
    for(const [i,{bike,pedal}] of riders.entries()){
      const offset=.095+i*.056,lap=time*1.18/lapLength+i*.072;
      // Use the same circulation and banking as the rendered surface.
      const {u,v,heading}=ovalPoint(lap,raceRadius+offset);
      const [x,z]=q.at(u,v);
      bike.position.set(x-site.center[0],base+offset*banking(lap)+.013,z-site.center[1]);
      bike.rotation.set(0,Math.PI*.5-heading-q.turn,.23*banking(lap));
      pedal(time*7+i);
    }
  };
  update(0);
  return {group,update,maxSpan:49};
}

export function* floatingWetlands(art:SiteArt) {
  // The survey places the intervention in the small enclosure southwest of Pedda Cheruvu.
  const raftRows=[3,5,5,4,4,3],colors=['#667e50','#6f8957','#5c7952','#84975a','#5f8054'];
  const random=seededRandom(1288),island=yard(art,-1005.65,230.55,.275);
  for(const [row,count] of raftRows.entries()){
    for(let i=0;i<count;i++){
      const [x,z]=island.at((i-(count-1)/2)*1.11,(row-2.63)*1.08);
      const q=yard(art,x,z,island.turn),y=q.grade(0,0)+.047;
      q.box(0,0,1.012,.972,.073,y,'#7b7b60');
      q.box(0,0,.931,.890,.044,y+.072,colors[(row+i)%colors.length]);
      for(const u of [-.502,.502])q.box(u,0,.028,.972,.034,y+.099,'#b3ab87');
      for(const v of [-.483,.483])q.box(0,v,1.014,.025,.034,y+.099,'#b3ab87');
      for(let k=0;k<20;k++){
        const u=(random()-.5)*.87,v=(random()-.5)*.85;
        const [a,b]=q.at(u,v),h=.074+random()*.105;
        art.rock(a,b,.052+random()*.071,h,y+.115,colors[(i+k)%colors.length],random()*6);
        if(k%7===1)art.ellipsoid(a,b,y+.123+h,.024,.026,.021,k===1?'#ce9468':'#c5af76');
      }
    }
    yield;
  }
  for(const [x,z] of [[-1006.1,235.6],[-1003.05,233.39],[-1008.52,224.37]] as MapPoint[]){
    const y=art.floor(x,z)+.083;
    art.cylinder(x,z,.255,.046,y,'#6e8785',18);
    art.cylinder(x,z,.112,.105,y+.043,'#8f9690',13);
    for(const i of [0,1,2])roofRing(art,x,z,y+.038+i*.008,.27+i*.10);
  }
  const bank:Ring=[[-1027.8,249.32],[-1017.35,248.10],[-1011.96,246.90],
    [-1008.03,244.52],[-1004.21,244.98],[-999.34,244.12],[-994.55,244.0]];
  art.path(bank,.42,.079,'#b3a78c');
  yield* buildFrontage(art,[[[-1017.35,247.76],[-1012.04,246.52],[-1008.10,244.24],[-1004.26,244.66]],
    [[-1002.94,244.41],[-998.92,243.73],[-994.64,243.61]]],
    {masonry:'#aca28a',cap:'#b7ad8e',iron:'#557153',base:.073,rail:.197,pitch:.91,picketSpacing:.066});
  for(const [i,[x,z]] of bank.entries())addDistrictTree(art,x,z+.63,.73+i%3*.21,i%2,44+i,'waterfront');
  // Stagger orchard saplings and reed groups along the documented planted revetment.
  const slope:Ring=[[-1017.08,246.24],[-1013.18,244.17],[-1008.02,244.01],
    [-1004.41,244.30],[-998.78,243.19],[-995.26,242.52]];
  for(const [i,b] of slope.slice(1).entries()){
    const a=slope[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const count=Math.ceil(length/.71);
    for(let j=0;j<count;j++){
      const f=(j+.4)/count,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;
      art.rock(x,z,.21+random()*.12,.16+random()*.22,art.floor(x,z)+.015,'#57784f',j*.7);
      if(j%3===1)addDistrictTree(art,x,z+.20,.49+random()*.41,0,60+i*10+j,'waterfront');
    }
    yield;
  }
  for(const [i,[x,z]] of [[-1011.1,242.75],[-1003.2,243.70],[-997.2,242.88]].entries()){
    for(let j=0;j<11;j++){
      const a=x+(random()-.5)*1.34,b=z+(random()-.5)*.59,y=art.floor(a,b)+.018;
      art.rock(a,b,.12,.138+random()*.062,y,'#597948',j);
      if(j%3===1)art.ellipsoid(a,b,y+.19,.034,.045,.034,i===1?'#c08d59':'#b57653');
    }
    yield;
  }
  const pump=yard(art,-1016.89,249.22,-.12),py=pump.grade(0,0);
  pump.box(0,0,.63,.44,.34,py,'#b3a88b');
  gable(art,pump,0,0,.75,.53,py+.337,.124,'#8c7763','#756b5b',.10);
}

function roofRing(art:SiteArt,x:number,z:number,y:number,r:number) {
  const points=oval(x,z,r,r,20);
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length];
    art.beam([a[0],y,a[1]],[b[0],y,b[1]],.010,'#a8bdac');
  }
}
