import { yard, type Yard } from './heritage-district-kit';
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

function drawCoach(art:SiteArt,[x,z,turn]:Pose,livery:Livery) {
  const s=yard(art,x,z,turn);
  const y=(s.grade(0,-.82)+s.grade(0,.82))/2+railTop;
  const older=livery==='icf',body=older?'#537f95':'#a85d52',stripe=older?'#a8c6d0':'#c9c5b4';
  const roof=older?'#aeb4b0':'#a0a8a9';

  s.box(0,0,.284,2.224,.061,y+.089,'#4e5756');
  s.box(0,0,.319,2.203,.259,y+.138,body);
  s.box(0,0,.31,2.202,.035,y+.391,roof);
  const crown=[[-.155,.409],[-.103,.443],[0,.451],[.103,.443],[.155,.409]];
  for(let i=1;i<crown.length;i++){
    const [a,lo]=crown[i-1],[b,hi]=crown[i];
    art.surface([s.point(a,-1.10,y+lo),s.point(b,-1.10,y+hi),
      s.point(b,1.10,y+hi),s.point(a,1.10,y+lo)],i<=2?roof:'#afb5b0');
  }
  for(const side of [-1,1]){
    s.box(side*.160,0,.014,2.108,older?.102:.081,y+.252,stripe);
    for(let i=0;i<(older?9:8);i++){
      const along=(i-(older?4:3.5))*.181;
      s.box(side*.168,along,.012,older?.10:.117,.069,y+.268,i%3?'#526b73':'#607782','glass');
      if(older)s.box(side*.176,along,.010,.097,.008,y+.306,'#91a4a6');
    }
    for(const end of [-1,1]){
      s.box(side*.165,end*.976,.012,.124,.224,y+.151,older?'#7195a3':'#b47968');
      s.box(side*.173,end*.976,.011,.066,.075,y+.264,'#617c80','glass');
      s.box(side*.175,end*.985,.042,.115,.018,y+.119,'#6f7774','metal');
    }
    for(const bogie of [-.79,.79]){
      s.box(side*.093,bogie,.051,.227,.050,y+.052,'#5b6560','metal');
      for(const axle of [-.073,.073]){
        const at=s.at(side*.082,bogie+axle);
        art.ellipsoid(...at,y+.040,.026,.043,.043,'#414c4d',s.angle);
      }
    }
  }
  for(const end of [-1,1]){
    s.box(0,end*1.104,.176,.048,.207,y+.169,'#5d615d');
    s.box(0,end*1.130,.119,.017,.151,y+.201,'#787973');
    s.box(0,end*1.148,.071,.061,.037,y+.091,'#555c59','metal');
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
    for(const pose of coaches)drawCoach(art,pose,livery);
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

