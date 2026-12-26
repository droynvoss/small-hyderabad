import { EXPRESS_CAR_SCALE } from './rail-electrification';
import { yard } from './heritage-district-kit';
import type { Point3, Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import data from './lallaguda-yard-layout.json';

type Pose=[x:number,z:number,turn:number];
type Livery='icf'|'lhb';
const layout=data as {tracks:Ring[];transferWays:Ring[];rakes:{livery:Livery;coaches:Pose[]}[]};
const halfGauge=.084;
const railTop=.222;

function offset(points:Ring,width:number):Ring {
  return points.map(([x,z],i)=>{
    const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)||1;
    return [x-width*dz/length,z+width*dx/length];
  });
}

function railHeads(art:SiteArt,line:Ring,span=halfGauge) {
  for(const side of [-1,1]){
    const head=offset(line,side*span);
    art.path(head,.031,railTop-.008,'#5d6461');
    art.path(head,.013,railTop,'#a5a9a3');
  }
}

function* track(art:SiteArt,points:Ring) {
  // The regional railway strip sits at .145. This local ballast and the
  // railheads use the same terrain surface with a higher offset.
  art.path(points,.335,.161,'#8f887c');
  railHeads(art,points);
  const spacing=.147;
  let next=spacing/2,drawn=0;
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i],dx=a-x,dz=b-z;
    const length=Math.hypot(dx,dz),turn=Math.atan2(dz,dx);
    for(;next<length;next+=spacing){
      const s=yard(art,x+next/length*dx,z+next/length*dz,turn);
      const sleeper:Point3[]=s.rectangle(0,0,.038,.286)
        .map(([px,pz])=>[px,art.floor(px,pz)+.184,pz]);
      art.surface(sleeper,drawn%4?'#aaa292':'#b8b0a0');
      if(++drawn%100===0)yield;
    }
    next-=length;
  }
}

export function* buildLallagudaYard(art:SiteArt) {
  for(const points of layout.tracks)yield* track(art,points);
  for(const points of layout.transferWays){
    art.path(points,.92,.075,'#aaa79c');
    for(const side of [-1,1]){
      const head=offset(points,side*.32);
      art.path(head,.045,.102,'#636d6d');
      art.path(head,.016,.11,'#a5a9a3');
    }
    yield;
  }
  for(const {livery,coaches} of layout.rakes){
    // The yard survey uses a 2.37-unit pitch. Keep each rake centred
    // on its siding while matching the moving fleet's coupled lengths.
    const kind=livery==='icf'?'icf-sleeper':'lhb';
    const pitch=((livery==='icf'?2.23:2.4)+.048)*EXPRESS_CAR_SCALE;
    for(const [i,[x,z,turn]] of coaches.entries()){
      const move=(i-(coaches.length-1)*.5)*(pitch-2.37);
      const s=yard(art,x,z,turn),[cx,cz]=s.at(0,move);
      const a=s.grade(0,move-.65),b=s.grade(0,move+.65);
      (art.parkedTrains??=[]).push({kind,x:cx,y:(a+b)/2+railTop,z:cz,turn:-turn,pitch:-Math.atan2(b-a,1.3)});
    }
    yield;
  }
  const lights:MapPoint[]=[[695.16,-342.01],[698.37,-352.95],[706.51,-352.18],
    [709.88,-342.72],[724.02,-340.96],[738.59,-333.09]];
  for(const [x,z] of lights){
    const ground=art.floor(x,z),top=ground+.94;
    art.cylinder(x,z,.025,.94,ground,'#6e7771',8,.020);
    art.box(x,z,.13,.077,.05,top,'#b4ad95',0,'metal');
    art.box(x,z,.10,.06,.017,top-.006,'#e8d2a9',0,'lamp');
    art.glow(x,z,top,2.95,7.4);
  }
}

