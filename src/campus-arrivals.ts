import { yard } from './heritage-district-kit';
import { buildFrontage } from './landmark-boundaries';
import { walls, word } from './hitec-facade';
import type { Ring, SiteArt } from './site-model-kit';

// Gates follow the local kerb tangent. Only the side columns touch the ground.
export function gate(art:SiteArt,x:number,z:number,angle:number,width:number,title:string,trim='#506769'){
  const q=yard(art,x,z,angle),y=Math.max(q.grade(-width/2,0),q.grade(width/2,0))+.62;
  for(const u of [-width/2,width/2]){
    const ground=q.grade(u,0)-.03;
    q.box(u,0,.14,.33,y-ground,ground,'#c3b69c');
    q.box(u,.177,.09,.016,.37,y-.41,trim);
    q.box(u,.19,.032,.012,.26,y-.34,'#ffe3ad','lamp');
  }
  q.box(0,0,width+.35,.68,.055,y,'#d8d5c8');
  const fascia=q.rectangle(0,0,width+.24,.57);
  art.prism(fascia,y+.052,.17,trim,'#acb5ae');
  for(const f of walls(art,fascia))if(f.length>width)
    word(f,title,.5,y+.088,Math.min(.021,width/(title.length*5)), '#fff5d5',false,.011,'lamp');
  art.glow(x,z,y-.05,1.8,2.3);
}

export function* perimeter(art:SiteArt,runs:Ring[],iron='#55645f'){
  yield* buildFrontage(art,runs,{base:.157,rail:.118,pitch:1.65,picketSpacing:.22,
    masonry:'#bcb5a4',cap:'#e1dac5',iron});
}

export function shuttleBay(art:SiteArt,x:number,z:number,angle:number,count:number,school=false){
  const q=yard(art,x,z,angle),step=.49,width=count*step;
  art.grade(q.rectangle(0,0,width+.15,1.64),.057,'#858986');
  for(let i=0;i<=count;i++){
    const u=i*step-width/2;
    art.path([q.at(u,-.73),q.at(u,.73)],.018,.069,'#efe1b6');
    if(i===count||i===3)continue;
    const [a,b]=q.at(u+step/2,0);
    art.parkBus(a,art.floor(a,b)+.074,b,angle+Math.PI/2,school?'school':'coach',.86,i+1);
  }
}
