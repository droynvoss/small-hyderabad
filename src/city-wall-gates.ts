import { yard } from './heritage-district-kit';
import type { SiteArt } from './site-model-kit';
import type { Gateway } from './city-wall-gate-layout';

export function* buildCityWallGate(art:SiteArt,gate:Gateway) {
  const {at,turn,opening,height,depth,bastions}=gate;
  const q=yard(art,...at,turn),base=q.grade(0,0)+.018;
  const plaster=bastions?'#c6b596':'#c1ae8e',rim='#d5c4a3',masonry='#9f9179';
  const spring=height*.48,top=height+.29,half=opening*.5,wing=half+.25;
  for(const side of [-1,1]){
    const u=side*(half+.123);
    q.box(u,0,.246,depth,top,base-.02,plaster,'lime-plaster');
    q.box(u,0,.274,depth+.035,.076,base-.038,masonry);
    const [a,b]=q.at(side*(wing+(bastions?.115:.05)),0);
    if(bastions){
      art.cylinder(a,b,.233,top+.07,base-.026,masonry,8,.256,'lime-plaster');
      art.cylinder(a,b,.280,.057,base+top+.033,rim,8,.280);
      art.cylinder(a,b,.241,.047,base+top+.088,plaster,8,.245);
    }else{
      q.box(side*(wing+.02),0,.19,depth+.055,top+.035,base-.03,plaster,'lime-plaster');
      q.box(side*(wing+.02),0,.235,depth+.092,.053,base+top+.006,rim);
    }
    for(let n=1;n<8;n++){
      const low=base+n*.142;
      for(const face of [-1,1]){
        const v=face*(depth*.5+.004);
        art.beam([q.at(u-.115,v)[0],low,q.at(u-.115,v)[1]],
          [q.at(u+.115,v)[0],low,q.at(u+.115,v)[1]],.008,'#a39175');
      }
    }
  }
  const span=(u:number)=>base+spring+(height-spring)*Math.pow(1-Math.abs(u/half),.61);
  const front=depth*.5;
  for(let i=0;i<24;i++){
    const a=-half+opening*i/24,b=-half+opening*(i+1)/24;
    const y=span(a),z=span(b);
    for(const side of [-1,1]){
      const f=side*front;
      art.surface([q.point(a,f,y),q.point(b,f,z),q.point(b,f,base+top),q.point(a,f,base+top)],plaster,'lime-plaster');
      art.surface([q.point(a,f+side*.015,y),q.point(b,f+side*.015,z),q.point(b,f+side*.015,z+.082),q.point(a,f+side*.015,y+.082)],
        i%4===0?'#c0ad8b':rim,'lime-plaster');
    }
    art.surface([q.point(a,-front,y),q.point(b,-front,z),q.point(b,front,z),q.point(a,front,y)],'#a5967c','lime-plaster');
  }
  for(const [lift,width,thickness,color] of [[top-.072,wing*2+.045,.036,rim],[top+.004,wing*2+.092,.048,masonry],
    [top+.067,wing*2+.073,.040,rim]] as const)q.box(0,0,width,depth+.08,thickness,base+lift,color);
  // Shrink the stone returns to the existing masonry shoulders, away from live lanes.
  if(bastions){
    // The two green timber leaves are folded back along the arch passage.
    for(const side of [-1,1]){
      q.box(side*(half+.024),.084,.028,.30,.708,base+.021,'#526b5e');
      for(const rail of [.08,.36,.67])q.box(side*(half+.019),.084,.033,.312,.028,base+rail,'#7f8a75');
    }
    for(const side of [-1,1]){
      const u=side*(wing+.41);
      q.box(u,0,.35,.24,.48,base-.04,masonry,'lime-plaster');
      q.box(u,0,.38,.26,.039,base+.436,plaster);
    }
  }else{
    art.grade(q.rectangle(0,0,2.02,1.69),.039,'#aa9c83');
    art.path([q.at(0,-.82),q.at(0,0),q.at(0,.83)],.61,.056,'#c9be9e');
  }
  for(const side of [-1,1])art.uplight(...q.at(side*(half+.1),front+.27),1.9,3.2);
  yield;
}

