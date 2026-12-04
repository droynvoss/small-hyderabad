import { walls, word } from './hitec-facade';
import { nampallyRailSideStairs } from './nampally-layout';
import { yard } from './heritage-district-kit';
import { accessWalkPoints, ameerpetEntrances, mgbsEntrances, rathifileEntrance, rathifileSkywalk,
  westMgbsFootpath, westMgbsSkywalk } from './station-access-points';
import type { Point3, SiteArt } from './site-model-kit';
import type { MetroPlatform } from './metro-station-data';
import type { MapPoint } from './transit-data';

const concrete='#b9bcb2', frame='#798a8c', roof='#c2d0d3', glass='#7696a0', dark='#5c6966';
type Walk=Parameters<typeof accessWalkPoints>[0];

function coveredWalk(art:SiteArt,walk:Walk,width:number,supports:number[]) {
  const points=accessWalkPoints(walk,art.floor);
  const edge=(i:number,side:number,height:number,overhang=0):Point3=>{
    const [x,y,z]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)];
    const dx=b[0]-a[0],dz=b[2]-a[2],d=(width*.5+overhang)*side/Math.hypot(dx,dz);
    return [x+dz*d,y+height,z-dx*d];
  };
  for(let i=1;i<points.length;i++){
    const deck=(h:number,overhang=0)=>[edge(i-1,-1,h,overhang),edge(i-1,1,h,overhang),
      edge(i,1,h,overhang),edge(i,-1,h,overhang)];
    art.surface(deck(0),'#d5d3c6');
    art.surface(deck(-.12),'#a1aba7');
    art.surface(deck(.455,.08),roof,'metal');
    for(const side of [-1,1]){
      art.surface([edge(i-1,side,-.12),edge(i,side,-.12),edge(i,side,0),edge(i-1,side,0)],concrete);
      art.surface([edge(i-1,side,.10),edge(i,side,.10),edge(i,side,.34),edge(i-1,side,.34)],glass,'glass');
      for(const h of [.075,.34,.435])art.beam(edge(i-1,side,h),edge(i,side,h),.037,h>.4?roof:frame);
      const a=edge(i-1,side,0),b=edge(i,side,0),n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.42);
      for(let j=0;j<n;j++){
        const t=j/n,x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t,y=a[1]+(b[1]-a[1])*t;
        art.box(x,z,.042,.042,.46,y,frame);
      }
    }
    const [x,y,z]=points[i];
    art.beam(edge(i,-1,.461,.08),edge(i,1,.461,.08),.028,'#9eafb2');
    const [px,,pz]=points[i-1];
    art.box((x+px)*.5,(z+pz)*.5,.20,.08,.024,y+.403,'#e7d2a5',0,'lamp');
  }
  for(const i of supports){
    const [x,y,z]=points[i],base=art.floor(x,z);
    if(y-base>.17){
      art.box(x,z,.29,.24,y-base-.055,base,concrete);
      art.box(x,z,width*.72,.3,.11,y-.15,frame);
    }
  }
}

function stairFlight(art:SiteArt,foot:MapPoint,head:MapPoint,level:number,label:string|undefined,width=.58) {
  const turn=-Math.atan2(head[0]-foot[0],head[1]-foot[1]),length=Math.hypot(head[0]-foot[0],head[1]-foot[1]);
  const s=yard(art,...foot,turn),base=art.floor(...foot)+.085;
  const steps=Math.max(8,Math.round((level-base)/.033));
  if(level-base<.14)return;
  for(let i=0;i<steps;i++){
    const y=base+(level-base)*(i+1)/steps;
    s.box(0,length*(i+.5)/steps,width,length/steps+.009,.071,y-.071,concrete);
    s.box(0,length*(i+.18)/steps,width*.93,.016,.009,y+.001,i%5===0?'#cfbe8b':'#9ba7a0');
  }
  for(const x of [-width*.5,width*.5]){
    for(const h of [-.06,.20,.42])art.beam(s.point(x,0,base+h),s.point(x,length,level+h),.042,frame);
    for(const t of [0,.34,.67,1]){
      const y=base+(level-base)*t;
      s.box(x,length*t,.04,.04,.43,y,frame);
    }
  }
  art.surface([s.point(-width*.62,0,base+.46),s.point(width*.62,0,base+.46),
    s.point(width*.62,length,level+.46),s.point(-width*.62,length,level+.46)],roof,'metal');
  s.box(0,-.01,width+.12,.06,.14,base+.32,'#526e7c');
  word(walls(art,s.rectangle(0,-.01,width+.12,.06))[0],label?`ARM ${label}`:'METRO',.5,base+.397,.015,'#e6dec6',false,.018,'lamp');
  const landing=s.rectangle(0,-.18,width+.21,.41);
  art.grade(landing,.078,'#b9b4a6');
  const plaque=landing[0];
  art.box(...plaque,.091,.09,.31,art.floor(...plaque)+.078,frame);
  art.box(...plaque,.14,.10,.074,art.floor(...plaque)+.37,'#678ca6');
}

function liftTower(art:SiteArt,point:MapPoint,level:number,turn=0) {
  const s=yard(art,...point,turn),base=art.floor(...point)+.035,top=level+.43;
  if(top-base<.48)return;
  s.box(0,0,.35,.40,top-base,base,glass,'glass');
  s.box(0,.172,.303,.08,top-base,base,concrete);
  for(const x of [-.17,.17])for(const z of [-.185,.185])s.box(x,z,.043,.043,top-base,base,frame);
  s.box(0,0,.43,.46,.061,top,roof,'metal');
  s.box(0,-.205,.22,.022,.26,base+.025,dark);
  s.box(0,-.22,.205,.02,.033,base+.296,'#ddd2aa','lamp');
}

function ameerpetArms(art:SiteArt,platform:MetroPlatform,level:number) {
  const {heading,p}=platform,axis=Math.sin(heading),along=Math.cos(heading);
  const s=yard(art,...p,-heading);
  for(const [i,{lift,stairs}] of ameerpetEntrances.entries()){
    const offset=(point:MapPoint)=>{
      const x=point[0]-p[0],z=point[1]-p[1];
      return [x*along-z*axis,x*axis+z*along] as const;
    };
    const [u,v]=offset(stairs),[lu,lv]=offset(lift);
    const head=lv+Math.sign(v-lv)*.28,side=Math.sign(u),to=side*1.46;
    stairFlight(art,stairs,s.at(u,head),level,'ABCD'[i],.66);
    liftTower(art,lift,level,-heading);
    const center=(u+to)*.5,len=Math.abs(u-to)+.32;
    s.box(center,head,len,.62,.11,level-.11,concrete);
    s.box(center,head,len,.72,.07,level+.44,roof,'metal');
    s.box(center,head-.306,len,.045,.26,level+.074,glass,'glass');
    s.box(center,head+.306,len,.045,.26,level+.074,glass,'glass');
    s.box(lu,(head+lv)*.5,.47,Math.abs(head-lv)+.36,.11,level-.11,concrete);
    s.box(center,head,len*.6,.14,.025,level+.407,'#e7d2a5','lamp');
  }
}

function nampallyArms(art:SiteArt,platform:MetroPlatform){
  const levelAt:[number,number]=platform.p,level=art.floor(...levelAt)+.94;
  const approaches:[foot:MapPoint,head:MapPoint,concourse:MapPoint][]=[
    [nampallyRailSideStairs,[52.89,147.08],[54.30,145.69]],
    [[53.03,135.28],[53.04,137.32],[54.45,137.37]],
    [[56.73,134.90],[56.65,136.65],[56.02,137.27]],
  ];
  for(const [foot,head,concourse] of approaches){
    const points=[concourse,head].map(([x,z]):[number,number,number]=>[x,z,.94]);
    coveredWalk(art,{kind:'walkway',points,levelAt:[levelAt]},.53,[]);
    stairFlight(art,foot,head,level,undefined,.48);
  }
}

export function addStationAccessStructures(art:SiteArt,station:string,platforms:MetroPlatform[],level:number) {
  if(station==='metro-nampally'){
    const platform=platforms.find(candidate=>candidate.line==='metro-red');
    if(platform)nampallyArms(art,platform);
  }
  if(station==='metro-ameerpet'){
    const platform=platforms.find(candidate=>candidate.line==='metro-red');
    if(platform)ameerpetArms(art,platform,art.floor(...platform.p)+.94);
  }
  if(station==='metro-mahatma-gandhi-bus-station'){
    coveredWalk(art,westMgbsSkywalk,.91,[0,2]);
    const foot=westMgbsFootpath.points.map(([x,z]):MapPoint=>[x,z]);
    art.path(foot,.43,.119,'#c7c3af');
    art.path(foot,.32,.125,'#a5ac9e');
    const y=accessWalkPoints(westMgbsSkywalk,art.floor)[0][1];
    stairFlight(art,mgbsEntrances[0].stairs,[210.71,284.75],y,'A',.77);
    liftTower(art,mgbsEntrances[0].lift,y);
    const armB=mgbsEntrances[1],grade=art.floor(...armB.lift);
    stairFlight(art,armB.stairs,[244.29,297.08],grade+.84,'B',.70);
    liftTower(art,armB.lift,grade+.84,.35);
  }
  if(station==='metro-secunderabad-east'){
    coveredWalk(art,rathifileSkywalk,.68,[0,4,6]);
    stairFlight(art,rathifileEntrance.stairs,[428.44,-331.46],level,'C',.56);
    liftTower(art,rathifileEntrance.lift,level,.48);
  }
}
