import { yard } from './heritage-district-kit';
import { roadSurfaceLift, visitStrip } from './map-geometry';
import { smoothRoad } from './road-layout.mjs';
import {
  saidabadBridgeAxis,saidabadElevatedRoads,saidabadFasciaGap,saidabadRoadLift,saidabadRamps,
} from './saidabad-roads.mjs';
import { concrete } from './saidabad-art';
import { along } from './southeast-art';
import type { Point3, Ring, SiteArt } from './site-model-kit';

const steel='#636e71',brace='#7a8381';
const southDeck=saidabadElevatedRoads[0];
const height=(art:SiteArt,x:number,z:number,road=southDeck)=>
  art.floor(x,z)+(saidabadRoadLift(x,z,road)??0)+roadSurfaceLift(road);

function pier(art:SiteArt,x:number,z:number,turn:number,deck:number,width:number){
  const a=yard(art,x,z,turn),base=a.grade(0,0)+.008;
  if(deck<base+.42)return;
  const cap=deck-.183,h=cap-base;
  a.box(0,0,.123,.152,h,base,concrete);
  a.box(0,0,.159,.189,.088,base,'#9c998a');
  a.box(0,0,.145,.178,.04,cap-.084,'#bfb9aa');
  a.box(0,0,.212,width,.105,cap,concrete);
  for(const side of [-1,1]){
    a.box(0,side*width*.26,.172,.174,.022,cap+.103,'#5e6460');
    a.box(0,side*.088,.14,.037,.065,base+.052,'#99927e');
  }
}

function gantryLamp(art:SiteArt,x:number,z:number,turn:number,y:number,spread:number){
  const a=yard(art,x,z,turn);
  a.box(0,0,.145,.167,.11,y-.038,'#a39e91');
  a.box(0,0,.043,.042,.639,y+.034,'#7c8480');
  a.box(0,0,.046,spread*2,.028,y+.660,'#808682');
  for(const side of [-1,1]){
    a.box(0,side*spread,.133,.095,.039,y+.648,'#818b86');
    a.box(0,side*spread,.101,.081,.011,y+.636,'#ffe5bb','lamp');
    art.glow(...a.at(0,side*spread),y+.626,1.98,3.8);
  }
}

export function* steelFlyover(art:SiteArt){
  const axis=smoothRoad(saidabadBridgeAxis,1.35) as Ring;
  const medianTop=.116;
  const medianProfile={elevationAt:(x:number,z:number)=>height(art,x,z),maxSegment:1.35,
    omitAt:(x:number,z:number)=>(saidabadRoadLift(x,z,southDeck)??0)<.07};
  const point=(v:number[],offset=0):Point3=>[v[0],v[1]+offset,v[2]];
  // One divider above the seam, with a continuous underside between the two
  // road meshes. Paint the concrete blocks in the opening-day livery.
  visitStrip(axis,.115,medianTop,medianProfile,(left,right,nextLeft,nextRight)=>{
    art.surface([point(left),point(nextLeft),point(nextRight),point(right)],'#c6b58e');
    art.surface([point(right),point(nextRight),point(nextRight,-.255),point(right,-.255)],'#696b63');
    art.surface([point(left,-.255),point(nextLeft,-.255),point(nextLeft),point(left)],'#696b63');
  });
  visitStrip(axis,.125,medianTop+.001,{...medianProfile,marks:{length:.24,spacing:.56}},
    (left,right,nextLeft,nextRight)=>{
      art.surface([point(left),point(nextLeft),point(nextRight),point(right)],'#dfbd58');
      art.surface([point(right),point(nextRight),point(nextRight,-.114),point(right,-.114)],'#c9a247');
      art.surface([point(left,-.114),point(nextLeft,-.114),point(nextLeft),point(left)],'#c9a247');
    });
  yield;
  for(let i=1;i<axis.length;i++){
    const [x,z]=axis[i-1],[u,v]=axis[i],dx=u-x,dz=v-z,length=Math.hypot(dx,dz),angle=Math.atan2(dz,dx);
    const steps=Math.ceil(length/2.3);
    for(let j=0;j<steps;j++){
      const a=j/steps,b=(j+1)/steps;
      const start=yard(art,x+dx*a,z+dz*a,angle),end=yard(art,x+dx*b,z+dz*b,angle);
      const ya=height(art,...start.at(0,0)),yb=height(art,...end.at(0,0));
      if(ya-start.grade(0,0)<.33||yb-end.grade(0,0)<.33)continue;
      for(const side of [-.51,-.20,.20,.51]){
        art.beam(start.point(0,side,ya-.128),end.point(0,side,yb-.128),.059,steel,.046);
        art.beam(start.point(0,side,ya-.151),end.point(0,side,yb-.151),.024,brace,.086);
      }
      art.beam(start.point(0,-.54,ya-.15),start.point(0,.54,ya-.15),.029,steel);
      if(j%2===0){
        art.beam(start.point(0,-.48,ya-.146),end.point(0,.48,yb-.146),.025,brace);
        art.beam(start.point(0,.48,ya-.146),end.point(0,-.48,yb-.146),.025,brace);
      }
    }
    if(i%3===0)yield;
  }

  along(axis,3.35,([x,z],turn,i)=>{
    if(z<426||z>634||([467.9,540.15,586.2].some(crossing=>Math.abs(z-crossing)<1.48)))return;
    pier(art,x,z,turn,height(art,x,z),1.17);
    if(i%2===0){
      const q=yard(art,x,z,turn),y=q.grade(0,0)+.23;
      for(const side of [-1,1]){
        q.box(0,side*.097,.077,.041,.044,y,'#edccaa','lamp');
        art.glow(...q.at(0,side*.24),y+.035,1.72,2.65);
      }
    }
  });
  along(axis,7.3,([x,z],turn,i)=>{
    if(z<432||z>628||saidabadFasciaGap(x,z,southDeck))return;
    if(i%2===0)gantryLamp(art,x,z,turn,height(art,x,z)+medianTop,.38);
  });
  yield;

  for(const [i,points] of [saidabadRamps.up,saidabadRamps.down].entries()){
    const route=points as Ring,road=saidabadElevatedRoads[i+4];
    along(route,2.9,([x,z],turn,j)=>{
      const join=road.mergeAt;
      if(!join||Math.hypot(x-join[0],z-join[1])<3.35)return;
      const top=height(art,x,z,road);
      pier(art,x,z,turn,top,.43);
      if(j%3===1&&top-art.floor(x,z)>.47){
        const q=yard(art,x,z,turn);
        q.box(0,.17,.077,.07,.40,top,'#7c8178');
        q.box(0,.11,.102,.24,.028,top+.38,'#e7d3a8','lamp');
        art.glow(...q.at(0,.02),top+.367,1.56,2.7);
      }
    });
    for(let j=1;j<route.length;j++){
      const [x,z]=route[j-1],[u,v]=route[j],turn=Math.atan2(v-z,u-x);
      const length=Math.hypot(u-x,v-z),count=Math.ceil(length/1.7);
      for(let k=0;k<count;k++){
        const t=k/count,end=(k+1)/count,ax=x+(u-x)*t,az=z+(v-z)*t,bx=x+(u-x)*end,bz=z+(v-z)*end;
        const a=yard(art,ax,az,turn),b=yard(art,bx,bz,turn);
        const ay=height(art,ax,az,road),by=height(art,bx,bz,road);
        if(ay-a.grade(0,0)<.29||by-b.grade(0,0)<.29||
          Math.min(Math.hypot(ax-road.mergeAt![0],az-road.mergeAt![1]),Math.hypot(bx-road.mergeAt![0],bz-road.mergeAt![1]))<2.7)continue;
        for(const side of [-.132,.132])
          art.beam(a.point(0,side,ay-.107),b.point(0,side,by-.107),.060,steel,.064);
      }
    }
    yield;
  }

}
