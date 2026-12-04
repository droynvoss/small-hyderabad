import { yard } from './heritage-district-kit';
import { mindspaceCanopyHeight, mindspaceDeckWidth, mindspaceLayout, type DeckRun } from './raidurg-skywalk-layout';
import { oval, type Point3, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const timber='#78594c',deck='#b9b6a7',steel='#aab1a9',iron='#7d8b88';
const half=mindspaceDeckWidth*.5;

function edge(run:DeckRun,index:number,across:number,lift:number):Point3 {
  const {points,portals}=run,[x,y,z]=points[index];
  const previous=points[index===0&&portals?points.length-2:Math.max(0,index-1)];
  const next=points[index===points.length-1&&portals?1:Math.min(index+1,points.length-1)];
  const dx=next[0]-previous[0],dz=next[2]-previous[2],scale=across/Math.hypot(dx,dz);
  return [x-dz*scale,y+lift,z+dx*scale];
}

function* promenade(art:SiteArt,run:DeckRun) {
  const extended=half+.029,h=mindspaceCanopyHeight;
  let fixtureDistance=0;
  for(let i=1;i<run.points.length;i++){
    const prev=run.points[i-1],next=run.points[i],length=Math.hypot(next[0]-prev[0],next[2]-prev[2]);
    const p=(at:number,across:number,y:number)=>edge(run,i-1+at,across,y);
    const flat=(left:number,right:number,y:number)=>[p(0,left,y),p(0,right,y),p(1,right,y),p(1,left,y)];
    const portal=run.portals?.some(([x,,z])=>Math.min(Math.hypot(x-prev[0],z-prev[2]),Math.hypot(x-next[0],z-next[2]))<.30);
    art.surface(flat(-half,half,0),deck);
    art.surface(flat(-half,half,-.112),'#565e56','metal');
    art.beam(p(0,-half*.82,.005),p(1,-half*.82,.005),.014,'#d8bd77');
    for(const side of [-1,1]){
      const curb=side*half,outer=side*extended;
      art.surface([p(0,outer,-.112),p(1,outer,-.112),p(1,outer,.034),p(0,outer,.034)],timber);
      art.beam(p(0,outer,-.09),p(1,outer,-.09),.023,'#66564e');
      if(portal)continue;
      const railing=.102;
      art.beam(p(0,curb,railing),p(1,curb,railing),.012,steel);
      art.beam(p(0,curb,.022),p(1,curb,.022),.009,iron);
      const lightEdge=curb-side*.020;
      art.surface([p(0,lightEdge,.023),p(1,lightEdge,.023),p(1,lightEdge,.047),p(0,lightEdge,.047)],'#e1bf91','lamp');
      const pickets=Math.max(1,Math.ceil(length/.056)),a=p(0,curb,.025),b=p(1,curb,.025);
      for(let j=0;j<pickets;j++){
        const t=(j+.5)/pickets;
        art.box(a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t,.009,.009,.081,a[1]+(b[1]-a[1])*t,steel,0,'metal');
      }
    }
    if(run.roof==='station'){
      art.surface(flat(-extended,extended,h),'#c3c6be','metal');
      for(const u of [-extended,extended])art.beam(p(0,u,h),p(1,u,h),.016,iron);
    }else{
      const sails=Math.max(1,Math.ceil(length/.51)),side=i%2===0?1:-1;
      const between=(t:number,u:number,y:number):Point3=>{
        const a=p(0,u,y),b=p(1,u,y);
        return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
      };
      for(let j=0;j<sails;j++){
        const t=j/sails,next=(j+.85)/sails;
        art.surface([between(t,-side*extended,h+.015),between(next,-side*extended,h+.007),
          between((j+.55)/sails,side*extended,h-.054)],i%5===0?'#a76c67':'#934d50');
      }
      for(const u of [-extended,extended])art.beam(p(0,u,h),p(1,u,h),.014,steel);
    }
    if(!portal){
      for(const side of [-1,1])art.beam(p(0,side*extended,.015),p(0,side*extended,h),.018,iron);
      art.beam(p(0,-extended,h),p(0,extended,h),.015,steel);
    }
    fixtureDistance+=length;
    if(fixtureDistance>.86){
      art.box(prev[0],prev[2],.095,.045,.014,prev[1]+h-.053,'#f3ddbc',0,'lamp');
      fixtureDistance=0;
    }
    if(i%6===0)yield;
  }
}

function fork(art:SiteArt,[x,y,z]:Point3,[u,v]:MapPoint,index:number){
  const base=art.floor(u,v),height=y-base-.10;
  if(height<.18)return;
  const m=yard(art,x,z,index%2?.40:-.58),shoulder=base+height*.60;
  art.box(u,v,.19,.19,.041,base,'#a19e90');
  art.cylinder(u,v,.054,shoulder-base,base+.031,timber,9,.04);
  for(const side of [-1,1])art.beam([u,shoulder,v],m.point(side*.144,0,y-.078),.047,timber);
  m.box(0,0,.37,.112,.046,y-.114,'#716052','metal');
}

function landing(art:SiteArt,[x,y,z]:Point3,[u,v]:MapPoint,[lx,lz]:MapPoint){
  const end=Math.hypot(u-x,v-z),angle=-Math.atan2(u-x,v-z);
  const m=yard(art,x,z,angle),base=art.floor(u,v)+.045,steps=24;
  const difference=y-base;
  if(difference<.24)return;
  m.box(0,0,.47,.38,.074,y-.072,deck);
  const liftBase=art.floor(lx,lz);
  art.box(lx,lz,.24,.25,y-liftBase+.26,liftBase,'#738b8c',0,'glass');
  for(const side of [-1,1]){
    art.box(lx+side*.117,lz,.023,.265,y-liftBase+.265,liftBase,iron,0,'metal');
    art.beam(m.point(side*.16,.14,y+.13),m.point(side*.16,end,base+.13),.019,steel);
    art.beam(m.point(side*.16,.14,y-.05),m.point(side*.16,end,base-.05),.025,timber);
  }
  art.box(lx,lz,.28,.292,.035,y+.25,iron,0,'metal');
  art.box(lx,lz+.126,.128,.016,.20,liftBase+.025,steel,0,'metal');
  art.beam([x,y-.024,z],[lx,y-.024,lz],.12,deck);
  for(let i=0;i<steps;i++){
    const v=.12+(end-.12)*(i+.5)/steps,top=y-difference*(i+1)/steps;
    m.box(0,v,.302,(end-.12)/steps+.008,.06,top-.06,i%4===0?'#c2bdb2':'#a9aaa1');
  }
  m.box(0,end+.08,.38,.17,.038,base-.035,'#c6b783');
  art.glow(x,z,y+.12,2.1,3.9);
}

export function* drawRaidurgSkywalk(art:SiteArt) {
  const {runs,supports,landings,islands}=mindspaceLayout(art.floor);
  for(const run of runs)yield* promenade(art,run);
  supports.forEach(({deck:[x,y,z],foot},i)=>{
    fork(art,[x,y,z],foot,i);
    if(i%2===1)art.glow(x,z,y+.18,1.45,3.25);
  });
  for(const {deck,foot,lift} of landings)landing(art,deck,foot,lift);
  for(const [x,z] of islands){
    art.grade(oval(x,z,.61,.60,24),.105,'#888e7d');
    art.grade(oval(x,z,.52,.51,24),.124,'#657953');
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3,u=x+Math.cos(angle)*.32,v=z+Math.sin(angle)*.33;
      art.rock(u,v,.12,.092,art.floor(u,v)+.129,i%2?'#75845c':'#587653',angle);
    }
  }
}
