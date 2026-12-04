import { yard } from './heritage-district-kit';
import { poleLight } from './hitec-facade';
import { roadSurfaceLift } from './map-geometry';
import {
  saidabadBridgeAxis,saidabadElevatedRoads,saidabadFasciaGap,saidabadRoadLift,saidabadRamps,
} from './saidabad-roads.mjs';
import { concrete,iron,canopy,patterns } from './saidabad-art';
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
  const axis=saidabadBridgeAxis as Ring;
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
    if(i%2===0)gantryLamp(art,x,z,turn,height(art,x,z),.38);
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
        for(const side of [-.203,.203]){
          art.beam(a.point(0,side,ay-.075),b.point(0,side,by-.075),.075,steel,.057);
          art.beam(a.point(0,side,ay+.041),b.point(0,side,by+.041),.075,concrete,.042);
        }
      }
    }
    yield;
  }

  const fronts:Ring[]=[
    [[391.61,414.52],[391.51,421.7],[391.19,426.92],[390.81,429.53]],
    [[415.87,474.48],[416.99,479.7],[418.31,484.65]],
    [[427.61,542.45],[429.64,548.83],[432.52,556.72]],
    [[441.94,579.96],[443.07,583.08],[444.04,584.66]],
    [[460.49,649.15],[459.89,652.15],[459.41,654.43]],
  ];
  for(const frontage of fronts){
    patterns(art,frontage);
    along(frontage,4.3,([x,z])=>poleLight(art,x,z,.59));
    yield;
  }
  for(const [x,z,a] of [[429.1,541.63,-.4],[415.68,473.21,.23],[445.35,586.41,.39],[460.24,652.16,1.74]])
    canopy(art,x,z,a,.76,.24,'#777f74');
  for(const [x,z,turn] of [[387.78,454.47,.6],[413.41,467.14,1.2],[430.92,540.81,1.31],[444.79,588.37,.76]]){
    const q=yard(art,x,z,turn),y=q.grade(0,0)+.10;
    q.box(0,0,.047,.047,.54,y,iron);
    q.box(0,0,.09,.053,.162,y+.441,'#4f5551');
    for(const [i,color] of ['#b56558','#d7b071','#72a688'].entries())
      q.box(0,.032,.047,.019,.039,y+.455+i*.045,color, i===2?'accent-lamp':'solid');
  }
}
