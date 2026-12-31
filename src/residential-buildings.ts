import { pointInPolygon } from './geo.mjs';
import { edgeFacing, roofEdge, walls, word, type Wall } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { exterior, frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
type Building={p:Ring;h:number;holes?:Ring[]};
type House=Building&{f:MapPoint};
type CourtKind='tennis'|'basketball';
const offWhite='#e0d8c4', shadedWhite='#cfc9b8', paving='#b9b09b';
const glazing='#647a7d', warm='#e2c69b';
const lineWhite='#e0dcca';

export function founded(art:SiteArt,block:Building,wall:string,roof:string,bottom='#a69a83') {
  const basePoints=exterior(block.p).map(p=>art.floor(...p));
  const y=art.floor(...middle(block.p))+.07;
  const low=Math.min(y,...basePoints)-.055;
  art.prism(block.p,low,y-low,bottom,bottom,block.holes);
  art.prism(block.p,y,block.h,wall,roof,block.holes);
  return y;
}

export function faceBox(art:SiteArt,face:Wall,t:number,y:number,w:number,d:number,h:number,tone:string) {
  const [x,,z]=face.point(t,y,d*.5);
  art.box(x,z,w,d,h,y,tone,Math.atan2(face.nx,face.nz));
}

export function branded(face:Wall,label:string,y:number,start:number,end:number,color:string,letters='#efe7d6',depth=.044) {
  const size=Math.min(.043,face.length*(end-start)/(label.length*4.9));
  face.ledge(start,end,y-size*3.14,y+size*3.14,depth,color);
  word(face,label,(start+end)*.5,y,size,letters,false,depth+.007,'lamp');
}

export function* tower(art:SiteArt,block:Building,index:number,entry?:MapPoint) {
  const y=founded(art,block,index%4===1?'#d0c7b2':'#ded8c7','#bbb8ab');
  const fronts=walls(art,block.p);
  const [cx,cz]=middle(block.p);
  const accent=entry?edgeFacing(fronts,entry[0]-cx,entry[1]-cz):edgeFacing(fronts,index%2===0?.8:-.55,index%2===0?.65:-.72);
  const rows=Math.round(block.h/(entry ? .32 : .34));
  const base=.27, row=(block.h-base-.13)/rows;
  roofEdge(art,block.p,y+block.h+.028,'#e2ddcc',.075);
  for(const [side,face] of fronts.entries()){
    if(face.length<.31)continue;
    const wide=face.length>=1.05, bays=Math.max(1,Math.min(8,Math.round(face.length/.44)));
    const bay=face.length/bays;
    const rail=(index+side)%3===1;
    face.ledge(0,1,y+.065,y+.279,.038,'#bdb6a3');
    if(entry&&bays>=5&&rows>=9){
      const trim=['#ac755b','#778b91','#af9369'][index%3];
      for(const t of [1/bays,1-1/bays])
        face.ledge(t-.12/bays,t+.12/bays,y+.28,y+block.h+.085,.102,trim);
    }else if(wide&&face===accent){
      face.ledge(.045,.104,y+.26,y+block.h+.016,.053,
        ['#698995','#aaa294','#9a9e95'][index%3]);
      face.ledge(.90,.961,y+.22,y+block.h+.013,.065,'#c2b8a3');
    }
    for(let level=0;level<rows;level++){
      const h=y+base+row*level;
      if(wide)face.ledge(.026,.976,h-.020,h+.012,.050,'#e4ddc9');
      for(let j=0;j<bays;j++){
        const t=(j+.5)/bays, half=.30/bays;
        const lit=(j*13+level+side*5+index*7)%19===3;
        face.panel(t-half,t+half,h+.051,h+row*.83,lit?warm:glazing,lit?'lamp':'glass',.016);
        if(rail&&wide&&j%2===0&&bay>.24){
          face.ledge(t-half*1.16,t+half*1.16,h+.026,h+.056,.080,'#c4beaa');
          face.panel(t-half,t+half,h+.059,h+.109,'#7a8885','metal',.085);
          face.panel(t-half,t+half,h+.103,h+.116,'#d2c9b5','solid',.090);
        }
      }
    }
    yield;
  }
  accent.ledge(.27,.76,y+.001,y+.258,.063,'#d3cbb5');
  accent.panel(.36,.68,y+.016,y+.208,'#71847c','glass',.073);
  faceBox(art,accent,.5,y+.248,Math.min(1.14,accent.length*.42),.25,.052,offWhite);
  const [x,,z]=accent.point(.52,y,.30);
  art.glow(x,z,y+.22,2.95,5.1);
  const f=frame(block.p);
  for(const u of [-.37,.37]) {
    const roof=f.at(f.w*u*.64,0);
    if(![-.23,.23].every(x=>[-.17,.17].every(z=>pointInPolygon(...f.at(f.w*u*.64+x,z),block.p))))continue;
    art.box(...roof,.45,.32,.18,y+block.h,'#cbc8b7',f.angle);
    art.box(...roof,.34,.24,.057,y+block.h+.18,'#959b96',f.angle);
  }
  const forecourt:Ring=[accent.point(.30,0,.05),accent.point(.74,0,.05),accent.point(.74,0,.34),accent.point(.30,0,.34)]
    .map(([x,,z])=>[x,z]);
  if(!entry)art.grade(forecourt,.039,paving);
  if(index%3===1)art.uplight(x,z,3.0,5.1);
}

const villaWalls=['#c7b498','#c9c4b2','#d5c5aa','#d3c9b3','#c0ab90','#d8cdb6'];
const villaBands=['#a78e70','#a8a299','#b19979','#b89e7b','#99876f','#bda27c'];

export function villa(art:SiteArt,v:House,index:number) {
  const tone=villaWalls[index%villaWalls.length], accent=villaBands[index%villaBands.length];
  const center=middle(v.p),tall=v.h>.44;
  const y=founded(art,v,tone,index%4===2?'#b5b2a5':'#c3b9a5');
  const faces=walls(art,v.p), facing=edgeFacing(faces,v.f[0]-center[0],v.f[1]-center[1]);
  for(const [side,face] of faces.entries()){
    if(face.length<.37)continue;
    const n=face.length>.87?2:1;
    for(let i=0;i<n;i++){
      const t=(i+.50)/n,span=Math.min(.175/n,.11/face.length);
      face.panel(t-span,t+span,y+.13,y+.26,'#62716f','glass',.016);
      if(tall){
        const lit=art.roomDark===undefined&&(index+side*4+i)%11===4;
        face.ledge(t-span*1.37,t+span*1.37,y+v.h*.55,y+v.h*.87,.019,shadedWhite);
        face.panel(t-span,t+span,y+v.h*.596,y+v.h*.829,lit?warm:glazing,lit?'lamp':'glass',.024);
      }
    }
    face.ledge(.025,.975,y+v.h-.037,y+v.h+.017,.023,shadedWhite);
  }
  if(!tall||facing.length<.48)return;
  facing.panel(.46,.90,y+v.h*.52,y+v.h*.91,accent,'solid',.014);
  facing.panel(.57,.74,y+v.h*.601,y+v.h*.824,'#647775','glass',.029);
  facing.ledge(.10,.89,y+v.h*.459,y+v.h*.509,.055,offWhite);
  facing.panel(.11,.47,y+.04,y+.285,'#747165','solid',.020);
  facing.ledge(.25,.30,y+.045,y+.288,.038,shadedWhite);
  facing.panel(.16,.21,y+.218,y+.244,'#d4bd93','lamp',.027);
  if(index%3!==0)facing.panel(.055,.44,y+v.h*.532,y+v.h*.616,'#8c9084','metal',.054);
  if(index%7===3){
    const f=frame(v.p), roof=f.at(.09,0);
    if(f.w>.67&&f.d>.61&&pointInPolygon(...roof,v.p))
      art.box(...roof,.26,.19,.041,y+v.h+.02,'#677a7f',f.angle,'metal');
  }
}

export function court(art:SiteArt,plan:Ring,kind:CourtKind,tone:string) {
  const f=frame(plan);
  const w=Math.min(f.w,f.d),d=Math.max(f.w,f.d);
  const turn=-f.angle+(f.w>f.d?Math.PI/2:0), s=yard(art,f.x,f.z,turn);
  art.grade(plan,.052,kind==='tennis'?'#a97b6f':'#6f997b');
  art.grade(s.rectangle(0,0,w*.84,d*.86),.056,tone);
  const trace=(p:MapPoint[])=>art.path(p.map(([u,v])=>s.at(u,v)),.018,.064,lineWhite);
  const line=(a:MapPoint,b:MapPoint)=>trace([a,b]);
  const edges=s.rectangle(0,0,w*.75,d*.82);
  art.path([...edges,edges[0]],.017,.063,lineWhite);
  line([-w*.38,0],[w*.38,0]);
  if(kind==='tennis'){
    for(const u of [-w*.28,w*.28])line([u,-d*.405],[u,d*.405]);
    for(const v of [-d*.19,d*.19])line([-w*.28,v],[w*.28,v]);
    line([0,-d*.19],[0,d*.19]);
    for(const u of [-w*.41,w*.41]){
      const [x,z]=s.at(u,0), y=s.grade(u,0);
      art.cylinder(x,z,.019,.134,y,'#76807a',6);
    }
    art.beam(s.point(-w*.41,0,s.grade(-w*.41,0)+.124),s.point(w*.41,0,s.grade(w*.41,0)+.124),.015,'#b7b7a1');
  }else{
    const circle=oval(f.x,f.z,w*.112,w*.112,20);
    art.path([...circle,circle[0]],.017,.065,lineWhite);
    for(const side of [-1,1]){
      const v=side*d*.37, [x,z]=s.at(0,v), y=s.grade(0,v);
      art.grade(s.rectangle(0,side*d*.319,w*.28,d*.177),.059,'#a58270');
      const arc:MapPoint[]=Array.from({length:17},(_,i)=>[
        Math.cos(i*Math.PI/16)*w*.37, v-side*Math.sin(i*Math.PI/16)*d*.29,
      ]);
      trace(arc);
      art.cylinder(x,z,.017,.31,y,'#758080',8);
      s.box(0,v,.24,.030,.096,y+.27,'#dddbcc');
      const hoop=oval(...s.at(0,v-side*.061),.045,.045,12);
      for(let i=0;i<hoop.length;i++){
        const [a,b]=[hoop[i],hoop[(i+1)%hoop.length]];
        art.beam([a[0],y+.276,a[1]],[b[0],y+.276,b[1]],.009,'#b67650');
      }
    }
  }
  const fence=s.rectangle(0,0,w*.956,d*.957);
  for(const [i,a] of fence.entries()){
    const b=fence[(i+1)%fence.length],steps=Math.max(1,Math.floor(Math.hypot(b[0]-a[0],b[1]-a[1])/.48));
    for(let n=0;n<steps;n++){
      const p:MapPoint=[a[0]+(b[0]-a[0])*n/steps,a[1]+(b[1]-a[1])*n/steps];
      art.cylinder(...p,.010,.235,art.floor(...p)+.03,'#5d7569',5);
    }
    if(i%2===0){
      const y=art.floor(...a);
      art.cylinder(...a,.016,.63,y,'#495e60',6);
      s.box(i===0?-w*.478:w*.478,i===0?-d*.4785:d*.4785,.114,.041,.04,y+.63,'#f8eecb','lamp');
      art.glow(...a,y+.63,2.8,5.2);
    }
    art.beam([a[0],art.floor(...a)+.245,a[1]],[b[0],art.floor(...b)+.245,b[1]],.014,'#5d7569');
  }
}
