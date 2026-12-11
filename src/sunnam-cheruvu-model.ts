import { pointInPolygon, seededRandom } from './geo.mjs';
import { gable, yard } from './heritage-district-kit';
import { edgeFacing, walls, word } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { middle, oval, type Ring, type SiteArt } from './site-model-kit';
import {
  sunnamAmenities, sunnamDrains, sunnamEntrances, sunnamFence, sunnamGrounds,
  sunnamIsland, sunnamShore, sunnamWalk,
} from './sunnam-cheruvu-layout';

function parkLight(art:SiteArt,x:number,z:number,height=.57,range=2.15,power=2.5){
  const floor=art.floor(x,z);
  art.cylinder(x,z,.021,height,floor,'#687369',8,.014);
  art.box(x,z,.074,.051,.019,floor+height-.013,'#cba477',0,'lamp');
  art.box(x,z,.088,.064,.014,floor+height+.005,'#626b63');
  art.glow(x,z,floor+height,range,power);
}

function* promenade(art:SiteArt){
  art.path([...sunnamShore,sunnamShore[0]],.24,.086,'#9a9483');
  art.path(sunnamWalk,.46,.106,'#a9a497');
  art.path(sunnamWalk,.34,.115,'#bdb19a','floodlit');
  let spacing=0,lamp=0;
  for(let i=1;i<sunnamWalk.length;i++){
    const [a,b]=sunnamWalk[i-1],[c,d]=sunnamWalk[i],length=Math.hypot(c-a,d-b);
    const dx=(c-a)/length,dz=(d-b)/length;
    for(;spacing<length;spacing+=1.65){
      const x=a+dx*spacing-dz*.25,z=b+dz*spacing+dx*.25;
      parkLight(art,x,z);
      if(++lamp%3===0){
        const bench=yard(art,x,z,Math.atan2(dz,dx));
        const base=bench.grade(0,0)+.096;
        bench.box(0,0,.25,.078,.024,base+.059,'#8b7260');
        bench.box(0,-.03,.25,.019,.052,base+.08,'#8b7260');
        for(const u of [-.084,.084])bench.box(u,0,.024,.060,.063,base,'#64706a');
      }
    }
    spacing-=length;
    if(i%5===0)yield;
  }
  yield* buildFrontage(art,sunnamFence,{
    masonry:'#928a78',cap:'#b6a595',iron:'#596a61',base:.093,rail:.22,pitch:.94,picketSpacing:.10,
  });
}

function entry(art:SiteArt,line:Ring,showName:boolean){
  art.path(line,.39,.075,'#a9a494');
  const [x,z]=line[1],angle=Math.atan2(line[2][1]-z,line[2][0]-x)-Math.PI*.5;
  const q=yard(art,x,z,angle);
  const y=q.grade(0,0);
  for(const u of [-.31,.31]){
    q.box(u,0,.13,.15,.60,y,'#a59b88');
    q.box(u,0,.153,.17,.052,y+.585,'#c6b9a0');
    const [px,pz]=q.at(u,0);
    art.lamp(px,pz,y+.64);
  }
  if(!showName)return;
  const panel=q.rectangle(0,0,.76,.10);
  art.prism(panel,y+.58,.13,'#526761');
  const outward=q.at(0,-.22);
  const face=edgeFacing(walls(art,panel),outward[0]-x,outward[1]-z);
  word(face,'SUNNAM CHERUVU',.5,y+.625,.011,'#eee1b9',false,.024,'lamp');
}

function pavilion(art:SiteArt,x:number,z:number,rotation:number){
  const q=yard(art,x,z,rotation),y=q.grade(0,0);
  q.box(0,0,.82,.62,.081,y+.065,'#ada290');
  for(const u of [-.33,.33])for(const v of [-.225,.225])q.box(u,v,.043,.053,.375,y+.145,'#9c7965');
  gable(art,q,0,0,.93,.72,y+.51,.16,'#84685b','#746762',.22);
  q.box(0,0,.108,.080,.023,y+.48,'#e1c59b','lamp');
  art.glow(x,z,y+.46,1.95,2.1);
}

function* gardens(art:SiteArt){
  const rng=seededRandom(720);
  for(const lawn of sunnamGrounds){
    art.grade(lawn,.048,'#667d4e');
    const xs=lawn.map(([x])=>x),zs=lawn.map(([,z])=>z);
    const x0=Math.min(...xs),z0=Math.min(...zs),w=Math.max(...xs)-x0,d=Math.max(...zs)-z0;
    for(let k=0;k<44;k++){
      const x=x0+rng()*w,z=z0+rng()*d;
      if(!pointInPolygon(x,z,lawn)||pointInPolygon(x,z,sunnamShore))continue;
      art.tree(x,z,.31+rng()*.23,['#526f47','#6c854f','#5e7c51'][k%3],false,'canopy');
    }
    yield;
  }
  const [play,yoga,gym,lookout,jetty,shelter,westShelter]=sunnamAmenities;
  pavilion(art,...shelter,-.11);
  pavilion(art,...westShelter,.17);
  const playArea=yard(art,...play,-.4),playY=playArea.grade(0,0);
  art.grade(playArea.rectangle(0,0,1.24,.73),.075,'#9b846b');
  for(const u of [-.31,.31]){
    playArea.box(u,-.24,.039,.043,.42,playY+.071,'#ae8554');
    playArea.box(u,.24,.039,.043,.42,playY+.071,'#ae8554');
  }
  playArea.box(0,0,.79,.037,.039,playY+.466,'#a8734d');
  for(const u of [-.16,.16]){
    art.beam(playArea.point(u,0,playY+.47),playArea.point(u,0,playY+.22),.009,'#545951');
    playArea.box(u,0,.19,.076,.020,playY+.215,'#738367');
  }
  const gymArea=yard(art,...gym,-.64),gymY=gymArea.grade(0,0);
  art.grade(gymArea.rectangle(0,0,1.18,.72),.073,'#888b71');
  for(const u of [-.36,0,.36]){
    gymArea.box(u,0,.038,.05,.30,gymY+.072,'#637e7d');
    gymArea.box(u,.13,.16,.088,.028,gymY+.145,'#687464');
    art.beam(gymArea.point(u-.09,-.07,gymY+.35),gymArea.point(u+.09,-.07,gymY+.35),.022,'#829b8d');
  }
  art.grade(oval(...yoga,.78,.48,24),.081,'#b7a99a');
  for(const [x,z] of [playArea.at(.58,.29),gymArea.at(-.60,.32),[yoga[0]-.72,yoga[1]-.42]]){
    parkLight(art,x,z,.43,1.58,1.7);
  }
  const q=yard(art,...lookout,-1.09),y=q.grade(0,0);
  for(const [u,v,scale] of [[-.30,-.15,.42],[.15,.18,.33],[.33,-.20,.32]]) {
    art.rock(...q.at(u,v),scale,.37,y-.056,'#928374',u);
  }
  q.box(0,0,.86,.60,.083,y+.30,'#b5aa96');
  for(const u of [-.4,.4])art.beam(q.point(u,-.27,y+.54),q.point(u,.27,y+.54),.023,'#687367');
  const [lookoutX,lookoutZ]=q.at(.40,.26);
  art.box(lookoutX,lookoutZ,.055,.053,.025,y+.554,'#e5c38e',0,'lamp');
  art.glow(lookoutX,lookoutZ,y+.56,2.0,2.3);
  const landing=yard(art,...jetty,-.47),deck=landing.grade(0,0)+.13;
  landing.box(0,0,.91,.37,.10,deck,'#a3aa9d');
  for(const u of [-.30,.29])for(const v of [-.125,.125])
    landing.box(u,v,.047,.048,.24,deck-.02,'#576b65');
  const [dockX,dockZ]=landing.at(.33,.14);
  art.cylinder(dockX,dockZ,.021,.30,deck+.10,'#647269',7,.016);
  art.box(dockX,dockZ,.052,.049,.021,deck+.395,'#dfc292',0,'lamp');
  art.glow(dockX,dockZ,deck+.40,1.68,1.8);
  for(const [u,c] of [[-.26,'#7f6652'],[.11,'#586f78']] as const)
    art.ellipsoid(...landing.at(u,-.35),deck,.080,.042,.206,c,landing.angle);
}

function islandShrine(art:SiteArt){
  const [x,z]=middle(sunnamIsland),y=art.floor(x,z),q=yard(art,x,z,0);
  art.grade(sunnamIsland,.066,'#7a8059');
  art.path([...sunnamIsland,sunnamIsland[0]],.105,.115,'#aba293');
  q.box(0,0,.59,.48,.079,y+.065,'#b6a68b');
  q.box(0,0,.35,.32,.29,y+.142,'#d5c3a3');
  q.box(0,.169,.12,.026,.20,y+.15,'#665248');
  for(let i=0;i<4;i++){
    const w=.42-i*.073;
    q.box(0,0,w,w,.062,y+.423+i*.062,i%2?'#b59771':'#cab593');
  }
  art.cylinder(x,z,.04,.11,y+.68,'#c1a065',8,.012);
  q.box(0,.177,.08,.014,.045,y+.32,'#ead3a2','lamp');
  art.glow(x,z,y+.39,2.20,3.0);
  // The narrow access deck clears the island and the south promenade.
  const a:[number,number]=[-654.9,-518.9],b:[number,number]=[-654.7,-511.28];
  art.path([a,b],.26,.148,'#afa38c','floodlit');
  for(const t of [.12,.38,.64,.90]){
    const px=a[0]+(b[0]-a[0])*t+.12,pz=a[1]+(b[1]-a[1])*t;
    const base=art.floor(px,pz)+.17;
    art.box(px,pz,.044,.042,.134,base,'#687368');
    art.box(px,pz,.045,.043,.022,base+.106,'#edcf9e',0,'lamp');
    art.glow(px,pz,base+.12,1.22,1.15);
  }
  for(const side of [-1,1]){
    const start=art.floor(...a)+.31,end=art.floor(...b)+.31;
    art.beam([a[0]+side*.12,start,a[1]],[b[0]+side*.12,end,b[1]],.020,'#647169');
  }
}

export function* sunnamCheruvu(art:SiteArt) {
  yield* promenade(art);
  for(const [i,line] of sunnamEntrances.entries())entry(art,line,i===1);
  yield* gardens(art);
  islandShrine(art);
  for(const course of sunnamDrains){
    const [,join,...rest]=course;
    const inside=course===sunnamDrains.at(-1)?course.slice(0,2):[join,...rest];
    art.path(inside,.29,.056,'#9a9989');
    art.path(inside,.14,.061,'#628496');
  }
}

