import { courtPaving, gardenTree, plantedBed, stoneWalk } from './alwal-scenery';
import { doorOn, gable, wideSteps, yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import outlines from './cantonment-layout.json';
import { picketClubGrounds } from './secunderabad-club-grounds';

const slate='#59665e',amber='#e3bb83';
const baseAt=(art:SiteArt,p:Ring)=>Math.min(...p.map(at=>art.floor(...at)))-.065;

function block(art:SiteArt,p:Ring,h:number,paint:string,cap=paint) {
  const f=frame(p),y=art.floor(f.x,f.z)+.035,base=baseAt(art,p);
  art.prism(p,base,y+h-base,paint,cap);
  return {f,y,s:yard(art,f.x,f.z,-f.angle)};
}

function masonry(art:SiteArt,p:Ring,y:number,height:number,color:string) {
  for(let h=.12;h<height;h+=.17)roofEdge(art,p,y+h,color,.023);
}

export function* trimulgherryJail(art:SiteArt) {
  const [p]=outlines.jail as Ring[];
  const {f,y}=block(art,p,.68,'#b49c86','#a27659');
  masonry(art,p,y,.65,'#998470');
  roofEdge(art,p,y+.655,'#c6b298',.059);
  for(const edge of walls(art,p)){
    if(edge.length<1.65)continue;
    const count=Math.floor(edge.length/.55);
    for(let i=0;i<count;i++){
      const t=(i+.5)/count;
      edge.panel(t-.077/count,t+.077/count,y+.31,y+.57,'#615b51','solid',.028);
      edge.ledge(t-.12/count,t+.12/count,y+.29,y+.326,.044,'#c2af97');
    }
    yield;
  }
  for(const turn of [0,Math.PI/2]){
    const wing=yard(art,f.x,f.z,-f.angle+turn);
    gable(art,wing,0,0,9.46,1.21,y+.68,.30,'#a77358','#89614d',.22);
  }
  const entrance=yard(art,489.83,-732.17,.036);
  const ep=entrance.rectangle(0,0,1.05,.29);
  art.prism(ep,y-.045,.90,'#b1977f','#a99279');
  const gate=edgeFacing(walls(art,ep),0,-1);
  doorOn(art,gate,.5,y+.05,.54,.62,'#d0ba9f','#6e604c','round');
  for(const u of [-.475,.475]){
    entrance.box(u,0,.13,.39,.95,y-.05,'#a08b73');
    entrance.box(u,0,.20,.42,.063,y+.87,'#d1b99b');
  }
  roofEdge(art,ep,y+.85,'#c7ac91',.064);
  stoneWalk(art,[[490.02,-733.5],[489.89,-732.30],[489.85,-731.86]],.34,true);
  for(const a of [-.53,.59])art.uplight(...entrance.at(a,-.32),1.85,2.8);
}

export function* secunderabadClub(art:SiteArt) {
  yield* picketClubGrounds(art);
  const rows=outlines.club as Ring[];
  const names=new Set([3,4,5,10,11,15,16]);
  for(const [i,p] of rows.entries()){
    const tall=names.has(i),h=tall?.86:.52;
    const {f,y,s}=block(art,p,h,'#c2b7a4','#ad7963');
    masonry(art,p,y,h,tall?'#b5a38c':'#b4a491');
    gable(art,s,0,0,f.w+.096,f.d+.10,y+h,.12+Math.min(f.d*.11,.27),'#a87058','#925e4d',Math.min(.14,f.w*.13));
    for(const edge of walls(art,p)){
      if(edge.length<.31)continue;
      const bays=Math.max(1,Math.floor(edge.length/.48));
      for(let n=0;n<bays;n++){
        const t=(n+.5)/bays,u=.25/bays;
        edge.panel(t-u,t+u,y+.16,y+.46,slate,'glass',.025);
        edge.ledge(t-u-.02,t+u+.02,y+.125,y+.165,.051,'#d4c9ae');
        if(n%2===0)edge.panel(t-u*.76,t+u*.83,y+.185,y+.449,amber,'window-light',.03);
        if(tall){
          edge.panel(t-u*.88,t+u*.88,y+.59,y+.75,'#66796b','glass',.018);
          edge.ledge(t-u,t+u,y+.554,y+.594,.039,'#d5c7ab');
        }
      }
    }
    yield;
  }
  const port=yard(art,346.89,-530.84,.11),y=art.floor(...port.at(0,0));
  const frontage=port.rectangle(0,0,1.54,.38);
  art.prism(frontage,y+.87,.09,'#e2d4b9');
  for(const u of [-.64,.64]){
    port.box(u,.09,.24,.34,.78,y+.095,'#b7ad99');
    port.box(u,.09,.29,.39,.11,y+.83,'#cfbfa5');
    for(let n=1;n<=5;n++)port.box(u,.268,.23,.017,.015,y+n*.143,'#9e917d');
  }
  port.box(0,-.11,1.16,.08,.66,y+.16,'#625e51');
  for(let k=-2;k<=2;k++){
    port.box(k*.201,-.054,.174,.028,.39,y+.214,k%2?'#c4a07e':'#d6bb94','window-light');
    port.box(k*.222,-.026,.026,.028,.66,y+.16,'#556958');
  }
  wideSteps(art,port,0,.66,1.27,.13,.53,y-.024,'#a5816c',7);
  for(const a of [-.64,.64])
    art.beam(port.point(a,.66,y+.21),port.point(a,.20,y+.34),.028,'#9c8769');
  art.lamp(...port.at(0,.24),y+.84);
  art.uplight(...port.at(0,.71),2.2,4.0);
  stoneWalk(art,[[341.1,-530.52],[342.5,-530.48],[344.5,-530.1],[346.79,-530.25]],.45);
  courtPaving(art,346.53,-530.12,1.22,.55,.12,'#b9aa91');
  art.grade([[339.55,-535.00],[343.34,-535.13],[343.51,-532.67],[342.40,-532.00],[339.43,-532.42]],.039,'#82916d');
  art.grade([[336.93,-523.71],[340.32,-526.71],[342.41,-525.25],[340.26,-522.86],[337.65,-520.89]],.037,'#818d6b');
  for(const [i,[x,z]] of ([[339.56,-533.92],[340.46,-534.69],[341.73,-535.03],[338.21,-522.23],[340.32,-524.84]] as Ring).entries())
    gardenTree(art,x,z,1.11+(i%3)*.21,122+i);
  for(const [i,[x,z]] of ([[343,-529.67],[343.5,-531.41],[346.19,-531.83],[351.4,-531.95],[352.8,-530.13],[351.14,-525.18]] as Ring).entries()){
    if(i===2||i===5)plantedBed(art,x,z,.32,.29,63+i);
    else gardenTree(art,x,z,1.12+i%3*.17,i+35);
    if(i%2===0)poleLight(art,x+.15,z+.15,.58);
  }
}

