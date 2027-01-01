import { maternityHospital } from './petlaburj-model';
import { buildFrontage } from './landmark-boundaries';
import { buildCityWallGate } from './city-wall-gates';
import { dabirpuraGateway, puranapulGateway } from './city-wall-gate-layout';
import { parkApproach, parkWalks } from './mgbs-layout';
import { riverWall } from './afzal-gunj-details';
import type { MapPoint } from './transit-data';
import { pointInPolygon } from './geo.mjs';
import { smoothRoad } from './road-layout.mjs';
import { doorOn, flutedColumn, gable, openArch, wideSteps, yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { mgbsRoadCrossings, bridgeDeck, bridgeLength, bridgePoint, nayaCrossings, puranaCrossings } from './musi-bridges';
import type { MusiKey } from './musi-places';
import survey from './musi-survey.json';
import { buildPuraniHaveli } from './purani-haveli-model';

type Structure={id:string;p:Ring;h:number;holes?:Ring[]};
type Shop=Structure&{f:MapPoint;gap:number;kind:string};
const parts=survey.parts as unknown as Record<string,Structure[]>;
const grounds=survey.grounds as unknown as Record<string,Ring>;
const riverWater=survey.water as unknown as Ring[];
const streets=survey.streets as unknown as Record<string,{center:MapPoint;parts:Shop[]}>;
const warm='#d8c196',glass='#586663';

function stepFront(art:SiteArt,face:Wall,y:number,width:number,run=.48,height=.15) {
  const [x,,z]=face.point(.5,y,.02);
  const q=yard(art,x,z,Math.atan2(-face.nx,face.nz));
  wideSteps(art,q,0,-run/countSteps, width,height,run,y,'#ada290',countSteps);
}
const countSteps=5;

function floorBand(face:Wall,y:number,color:string,depth=.045) {
  face.ledge(0,1,y,y+.048,depth,color);
}

function carvedWing(art:SiteArt,part:Structure,palette:[string,string,string],floors:number,pointed=true,occupied=true,raised=false) {
  const f=frame(part.p),h=part.h;
  const y=raised?Math.max(...part.p.map(([x,z])=>art.floor(x,z)))+.05:art.floor(f.x,f.z);
  const base=raised?Math.min(...part.p.map(([x,z])=>art.floor(x,z)))-.07:y-.14;
  const [stone,trim,roof]=palette;
  art.prism(part.p,base,y+h-base,stone,roof,part.holes);
  const faces=walls(art,part.p);
  const level=(h-.19)/floors;
  for(const [side,face] of faces.entries()){
    floorBand(face,y+.06,'#968779',.042);
    floorBand(face,y+h-.1,trim,.059);
    const bays=Math.max(1,Math.min(19,Math.round(face.length/.64)));
    const width=Math.min(.48,face.length/bays*.66);
    if(width<.12)continue;
    for(let floor=0;floor<floors;floor++){
      const base=y+.106+floor*level;
      for(let bay=0;bay<bays;bay++){
        const t=(bay+.5)/bays;
        doorOn(art,face,t,base+level*.12,width,level*.69,trim,glass,
          pointed?'pointed':'round',occupied&&(bay+3*floor+side*5)%9===3);
        if(floors>1&&floor>0&&bay%2===0)face.ledge(t-.26/bays,t+.26/bays,base+.016,base+.041,.081,trim);
      }
      if(floor>0)floorBand(face,base-.029,trim);
    }
  }
  roofEdge(art,part.p,y+h+.022,trim,.064);
  return {f,y,faces};
}

function finial(art:SiteArt,x:number,z:number,y:number,r:number,h:number,stone:string,cap:string) {
  art.cylinder(x,z,r*.86,h*.22,y,stone,10);
  art.dome(x,z,r,h*.69,y+h*.22,cap);
  art.cylinder(x,z,r*.11,h*.19,y+h*.88,'#a1845b',8,r*.018);
}

function* college(art:SiteArt){
  const [surveyed,...wings]=parts.college;
  const outline=frame(surveyed.p),courts=yard(art,outline.x,outline.z,-outline.angle);
  const holes=[-2.39,0,2.39].flatMap(u=>[-1.58,1.58].map(v=>courts.rectangle(u,v,1.53,1.86)));
  const main={...surveyed,holes};
  const red='#a45b52',trim='#dec39c',edge='#ab8c76';
  art.grade(grounds.college,.051,'#b5ab91');
  for(const wing of wings){carvedWing(art,wing,['#ac7260','#cbb196','#aa9b89'],2);yield;}
  const {f,y,faces}=carvedWing(art,main,[red,trim,'#a49181'],3);
  const south=edgeFacing(faces,0,1);
  const [px,,pz]=south.point(.50,y,.14),turn=Math.atan2(-south.nx,south.nz),q=yard(art,px,pz,turn);
  const portal=q.rectangle(0,0,2.36,.51);
  art.prism(portal,y+.02,2.22,'#ad5f53','#b58a70');
  const face=edgeFacing(walls(art,portal),south.nx,south.nz);
  doorOn(art,face,.5,y+.12,1.46,1.70,trim,'#4e4b42','pointed');
  doorOn(art,face,.50,y+1.08,.88,.51,'#bfa182','#735f55','pointed');
  floorBand(face,y+1.89,trim,.081);floorBand(face,y+2.13,trim,.079);
  word(face,'GOVT CITY COLLEGE',.50,y+1.996,.025,'#e5cfaa',false,.051);
  stepFront(art,face,y+.022,2.2,.65,.19);
  for(const u of [-1.06,1.06]){
    const [x,z]=q.at(u,-.01);
    q.box(u,0,.28,.55,1.61,y+.59,edge);
    finial(art,x,z,y+2.20,.19,.32,trim,'#af7667');
  }
  for(const wall of faces){
    const n=Math.round(wall.length/.28);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      if(wall===south&&Math.abs(t-.5)<.17)continue;
      const [x,,z]=wall.point(t,y+main.h+.08,.008);
      art.box(x,z,.071,.071,.092,y+main.h+.034,trim);
      if(i%7===2)finial(art,x,z,y+main.h+.08,.109,.19,red,trim);
    }
  }
  for(const u of [-.7,.7]){
    const [x,z]=q.at(u,.95);
    q.box(u,.96,.12,.45,.19,y+.01,'#ada58a');poleLight(art,x,z,.65);
  }
  for(const [u,v] of [[4,4.0],[-3.95,4.4],[3.9,-3.7],[-4.6,-4.15]]){
    const p=f.at(u,v);
    if(pointInPolygon(...p,grounds.college)&&!pointInPolygon(...p,main.p))art.tree(...p,1.10,'#77835c');
  }
  const court=yard(art,...f.at(0,0),-f.angle);
  for(const u of [-1.7,1.7]){
    const plot=court.rectangle(u,0,1.09,2.1);
    if(main.holes?.some(r=>pointInPolygon(...court.at(u,0),r)))art.grade(plot,.074,'#8e9970');
  }
  const entrance=q.at(0,1.0);art.glow(...entrance,y+.56,3.0,4.4);
  const gate:MapPoint=[50.90,409.52];
  art.path([q.at(0,.24),gate,[51.02,410.29]],.42,.067,'#bcb099');
  yield* riverWall(art,[[44.39,410.30],[50.38,409.63]],.23);
  yield* riverWall(art,[[51.43,409.52],[59.52,408.74]],.23);
  for(const [a,b] of [[50.40,409.63],[51.41,409.52]]){
    const g=art.floor(a,b);
    art.box(a,b,.22,.21,.38,g-.035,trim);
    art.box(a,b,.28,.27,.058,g+.30,edge);
  }
}

function* haveli(art:SiteArt){
  yield* buildPuraniHaveli(art,parts.haveli,grounds.haveli);
}

function* madina(art:SiteArt){
  for(const [i,part] of parts.madina.entries()){
    const {y,faces}=carvedWing(art,part,['#bdab8a','#dfcbaa','#a89c86'],2,false);
    for(const [side,face] of faces.entries()){
      if(face.length<.49)continue;
      const n=Math.max(1,Math.round(face.length/.55));
      const canopies=['#9b6350','#527680','#9d8a56','#78806a'];
      for(let j=0;j<n;j++){
        const t=(j+.5)/n;
        const open=(i+j+side)%4!==1;
        face.ledge(t-.41/n,t+.41/n,y+.179,y+.405,.043,open?'#645952':'#9a9484');
        if(open)face.panel(t-.29/n,t+.29/n,y+.233,y+.389,canopies[(j+side)%4],'lamp',.048);
        const a=face.point(t-.49/n,y+.52,.025),b=face.point(t+.49/n,y+.52,.025);
        const c=face.point(t+.49/n,y+.454,.129),d=face.point(t-.49/n,y+.454,.129);
        art.surface([a,b,c,d],canopies[(j+i+side)%4]);
        art.beam(c,d,.016,'#d6c09e');
      }
      floorBand(face,y+.565,'#d0b894',.077);
    }
    if(i===0){
      const front=edgeFacing(faces,1,0);
      front.ledge(.20,.80,y+.559,y+.77,.08,'#7d453c');
      word(front,'MADINA',.50,y+.665,.027,'#f0dabc',false,.088,'lamp');
      const [x,,z]=front.point(.64,y,.49);art.glow(x,z,y+.36,2.8,5.5);
    }
    yield;
  }
}

function minaret(art:SiteArt,x:number,z:number,y:number,h:number,r:number,stone:string,roof:string) {
  art.cylinder(x,z,r*1.30,.083,y,stone,8);
  art.cylinder(x,z,r,h*.61,y+.07,stone,12,r*.86);
  art.cylinder(x,z,r*1.23,.07,y+h*.63,stone,12,r*1.25);
  art.cylinder(x,z,r*.75,h*.25,y+h*.65,stone,10,r*.66);
  art.cylinder(x,z,r*1.01,.059,y+h*.88,stone,12);
  finial(art,x,z,y+h*.92,r*.93,r*1.70,stone,roof);
}

function* afzal(art:SiteArt){
  const [hall,annex]=parts.afzal,colors:['#d8cebd','#f2e6ce','#b8ae92']=['#d8cebd','#f2e6ce','#b8ae92'];
  const {y,faces}=carvedWing(art,hall,colors,1);
  carvedWing(art,annex,['#c6bdab','#ded0b5','#a69d87'],1);
  const front=edgeFacing(faces,1,.35);
  for(const [i,t] of [.20,.50,.80].entries()){
    const w=front.length*.26;
    doorOn(art,front,t,y+.095,w,.66,colors[1],'#4e5b52','scallop');
    const a=front.point(t,y+.78,.063);
    art.arch(a[0],a[2],a[1],w*.42,.18,Math.atan2(front.nx,front.nz),'#b9a484',true);
    if(i!==1)doorOn(art,front,t,y+.102,w*.51,.41,'#c6b795','#837e62','pointed',true);
  }
  for(const t of [.025,.975]){
    const [x,,z]=front.point(t,y,.14);minaret(art,x,z,y,1.56,.086,colors[1],'#ddd1b6');
  }
  for(let j=1;j<=12;j++){
    const [x,,z]=front.point(j/13,y,.04);
    finial(art,x,z,y+1.05,.036,.101,colors[1],colors[1]);
  }
  floorBand(front,y+.98,colors[1],.112);stepFront(art,front,y+.005,front.length*.83,.37,.12);
  const [cx,,cz]=front.point(.5,y,.72),court=yard(art,cx,cz,Math.atan2(-front.nx,front.nz));
  art.grade(court.rectangle(0,0,front.length*.86,1.32),.071,'#c7bb9f');
  const [x,z]=court.at(0,-.09),base=art.floor(x,z);
  court.box(0,-.09,.73,.38,.094,base+.098,'#d4c5aa');
  court.box(0,-.09,.59,.25,.01,base+.197,'#7c9286');
  for(const u of [-.69,.66]){
    const [x,z]=court.at(u,.17);art.uplight(x,z,2.65,8.4);
  }
  yield;
}

function* ashur(art:SiteArt){
  art.grade(grounds.ashur,.055,'#cebd9d');
  const q=yard(art,113.45,398.94,.03),pale='#d2c39c',green='#608269';
  art.grade(q.rectangle(.15,-.05,4.68,2.46),.077,'#c5b394');
  for(const v of [-1.22,1.12])art.path([q.at(-2.10,v),q.at(2.46,v)],.043,.086,'#aa9980');
  const [cx,cz]=q.at(.27,.1),ground=q.grade(.27,.10);
  art.prism(oval(cx,cz,.66,.63,8,Math.PI/8),ground+.06,.14,'#b4c2a8','#d1c4a6');
  art.prism(oval(cx,cz,.531,.508,8,Math.PI/8),ground+.206,.011,'#6d8e86');
  art.cylinder(cx,cz,.077,.17,ground+.168,'#c6b89e');
  for(const [i,part] of parts.ashur.slice(0,2).entries()){
    const {f,y,faces}=carvedWing(art,part,[pale,'#e4d4ad','#969984'],1,false,true,true);
    const hall=edgeFacing(faces,i===0?1:-1,0),n=i===0?5:3;
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,w=hall.length/n*.82;
      doorOn(art,hall,t,y+.10,w,part.h*.73,'#e4d5b2','#4b746c','pointed',j===2);
      if(i===0)for(let row=0;row<5;row++)for(let col=0;col<5;col++){
        const r=t+(col-2)*w*.127/hall.length;
        const low=y+.22+row*.055;
        const color=['#4c8581','#5076a0','#b8a269','#c1bb9d'][(row+col*2+j)%4];
        hall.panel(r-.019/hall.length,r+.019/hall.length,low,low+.033,color,'solid',.065);
      }
    }
    if(i===0){
      const roof=yard(art,f.x,f.z,-f.angle);
      gable(art,roof,0,0,f.w*.92,f.d*.81,y+part.h,.25,'#998565','#a29577',.16);
      floorBand(hall,y+.84,green,.09);
    }
    yield;
  }
  // The gateway is a passage through the range, with a room on either side.
  const gate=yard(art,116.38,399.02,Math.PI/2+.02);
  const low=Math.max(gate.grade(0,-.55),gate.grade(0,.55))+.061;
  openArch(art,gate,1.16,.76,low,.68,.86,1.06,pale,'#ecdfbf');
  const face=edgeFacing(walls(art,gate.rectangle(0,0,1.16,1.06)),1,0);
  const height=parts.ashur[2].h;
  for(const [u,width] of [[-.82,.48],[1.0,.84]]){
    const room=gate.rectangle(u,0,width,.85);
    art.prism(room,low-.22,height+.22,pale,'#969984');
    roofEdge(art,room,low+height+.024,'#e4d4ad',.05);
    doorOn(art,edgeFacing(walls(art,room),-1,0),.5,low+.10,.32,.43,pale,green,'round');
  }
  gate.box(0,0,1.23,1.14,.05,low+.86,'#e4d4ad');
  art.path([[119.93,399.13],[117.35,399.04],[116.38,399.02],[115.19,399]],.68,.092,'#d1c3a3');
  word(face,'BADSHAHI',.50,low+.79,.019,'#735d40',false,.025);
  yield* buildFrontage(art,[grounds.ashur],{masonry:'#baaa89',cap:'#dfcfaa',iron:green,base:.37,rail:0,pitch:1.04});
  for(const [x,z] of [[115.54,398.03],[112.58,397.28]])poleLight(art,x,z,.43);
  art.glow(cx,cz,ground+.41,2.5,5);
}

function* aza(art:SiteArt){
  const [part]=parts.aza,{y,faces}=carvedWing(art,part,['#ddd8c6','#f0e3c9','#bcb4a0'],2);
  art.grade(grounds.aza,.051,'#b6af92');
  const face=edgeFacing(faces,.60,.55),jade='#71996d';
  const [x,,z]=face.point(.5,y,.16),q=yard(art,x,z,Math.atan2(-face.nx,face.nz));
  const width=Math.min(face.length*.74,2.65),porticoDepth=.53;
  const bay=width/3;
  // April 2026 street view shows three deep verandah bays and four open lanterns.
  for(let i=0;i<4;i++){
    const u=(i-1.5)*bay;
    q.box(u,porticoDepth*.62,.174,.16,1.28,y+.065,'#e9e1cb','lime-plaster');
    q.box(u,porticoDepth*.62,.219,.207,.073,y+.058,'#b3ac97');
    q.box(u,porticoDepth*.62,.204,.181,.069,y+1.226,'#f0e7d0');
    q.box(u,.27,.19,.15,.21,y+1.68,'#e7dfca','lime-plaster');
    q.box(u,.27,.29,.29,.040,y+1.868,'#f1ead6');
    const [a,b]=q.at(u,.27);
    art.dome(a,b,.139,.112,y+1.902,jade);
    const [lx,lz]=q.at(u,.345);
    art.arch(lx,lz,y+1.752,.071,.087,q.angle,'#444e45',false);
  }
  for(let i=0;i<3;i++){
    const u=(i-1)*bay;
    const [a,b]=q.at(u,.185);
    art.arch(a,b,y+.227,bay*.59,.739,q.angle,'#667273',false);
    const [c,d]=q.at(u,.193);
    art.arch(c,d,y+.271,bay*.48,.613,q.angle,'#87948b',false);
    for(const offset of [-.07,0,.07])q.box(u+offset,.202,.016,.023,.49,y+.28,'#a3a491');
    const left=u-bay*.5;
    for(let j=0;j<12;j++){
      const j0=j/12,j1=(j+1)/12;
      const p=left+bay*j0,k=left+bay*j1;
      const arc=(t:number)=>y+1.0+Math.sin(Math.PI*t)*.24;
      art.surface([q.point(p,.365,arc(j0)),q.point(k,.365,arc(j1)),q.point(k,.365,y+1.38),
        q.point(p,.365,y+1.38)],'#e2dac2','lime-plaster');
    }
  }
  q.box(0,.18,width+.26,.75,.067,y+1.372,'#d1c7ad','lime-plaster');
  q.box(0,.18,width+.37,.81,.060,y+1.423,'#eee6d1','lime-plaster');
  wideSteps(art,q,0,.68,width*.89,.09,.46,y+.02,'#aa9f85',3);
  for(const side of [-1,1]){
    const [a,b]=q.at(side*(width*.5+.42),-.24);
    art.box(a,b,.39,.43,.20,y+1.49,'#e4dbc5',q.angle,'lime-plaster');
    art.cylinder(a,b,.217,.077,y+1.67,'#c9c2a9',10);
    finial(art,a,b,y+1.734,.215,.25,'#d9d4bf',jade);
  }
  for(const u of [-.71,.71])art.uplight(...q.at(u,.65),2.6,3.7);
  yield;
}

function* mch(art:SiteArt){
  const [east,...rear]=parts.mch;
  const pale='#c1b496',stone='#a99a7d';
  for(const part of rear){carvedWing(art,part,[stone,'#d1bea0','#988a75'],1,false,false);yield;}
  const {y,faces}=carvedWing(art,east,[pale,'#cfc0a0','#9b8d78'],2,false,false);
  const face=edgeFacing(faces,-1,-.30);
  const [x,,z]=face.point(.5,y,.14),q=yard(art,x,z,Math.atan2(-face.nx,face.nz));
  const width=face.length;
  // The 2025 collapse removed part of the street portico. Keep the supported end and exposed masonry.
  q.box(-width*.22,0,width*.54,.43,.13,y+.02,stone);
  for(const u of [-.42,-.26,-.10].map(k=>width*k)){
    flutedColumn(art,...q.at(u,.17),y+.15,1.12,.073,pale,'#d4c5a7');
  }
  q.box(-width*.24,.02,width*.54,.49,.11,y+1.25,'#d0bfa0');
  q.box(-width*.24,.02,width*.51,.47,.077,y+1.36,stone);
  for(let i=0;i<13;i++){
    const u=width*(i/13*.43-.015),v=.13+.13*Math.sin(i*2.3);
    const [x,z]=q.at(u,v);
    art.rock(x,z,.057+i%3*.017,.052+i%2*.041,art.floor(x,z)+.14,i%2?'#a18f75':'#b3a58a',i);
  }
  for(let k=0;k<7;k++){
    const u=width*(k/7*.57-.052);
    q.box(u,.53,.038,.064,.14,y+.074,'#8e8370');
    q.box(u,.53,.091,.027,.036,y+.170,k%2?'#b9a360':'#a9916c');
  }
  const a=q.at(-width*.39,.42),b=q.at(width*.30,.60);
  art.glow(a[0],a[1],y+.72,2.9,3.3);
  poleLight(art,...b,.56);
  yield;
}


type Crossing=(typeof puranaCrossings)[number];

function* spanModel(art:SiteArt,span:Crossing,openings:number,pointed:boolean,weathered:boolean,planters=false) {
  const length=bridgeLength(span.path);
  const width=span.width;
  const stone=weathered?'#9c907e':'#b9ad97';
  const trim=weathered?'#b0a18a':'#c4b69e';
  const under=weathered?'#746e62':'#939084';
  const deck=(t:number)=>bridgeDeck(span,t,art.floor);
  const p=(t:number,lateral:number,y:number):Point3=>{
    const [x,z]=bridgePoint(span,t,lateral);
    return [x,y,z];
  };
  const segments=Math.ceil(length/.58);
  for(let i=0;i<segments;i++){
    const a=i/segments,b=(i+1)/segments,ya=deck(a),yb=deck(b);
    art.surface([p(a,-width/2,ya-.016),p(b,-width/2,yb-.016),p(b,width/2,yb-.016),p(a,width/2,ya-.016)],span.kind==='service'?'#b9a896':'#666762');
    for(const side of [-1,1]){
      const edge=width*.51*side,inner=edge-side*.084;
      art.surface([p(a,edge,ya-.173),p(b,edge,yb-.173),p(b,edge,yb+.025),p(a,edge,ya+.025)],stone);
      art.surface([p(a,inner,ya+.015),p(b,inner,yb+.015),p(b,edge,yb+.033),p(a,edge,ya+.033)],trim);
      const top=planters?.138:span.historic?.158:.122;
      const parapet=planters?'#a06f59':trim;
      art.beam(p(a,edge,ya+top),p(b,edge,yb+top),span.historic?.047:.035,parapet);
      if(planters){
        const handrail=edge-side*.011;
        art.beam(p(a,handrail,ya+.205),p(b,handrail,yb+.205),.022,'#b5b2a4');
        art.beam(p(a,handrail,ya+.162),p(b,handrail,yb+.162),.019,'#a4a395');
        art.beam(p(a,handrail,ya+.115),p(a,handrail,ya+.220),.026,'#a6a798');
        if(i%2===0&&i>0&&i<segments-1&&side===-1){
          const t=(a+b)*.5,y=deck(t),[x,z]=bridgePoint(span,t,edge-side*.054);
          const [u,v]=bridgePoint(span,b,edge);
          const heading=Math.atan2(v-z,u-x);
          art.box(x,z,.31,.087,.068,y+.026,'#a9765b',-heading);
          art.box(x,z,.277,.063,.018,y+.078,'#74654e',-heading);
          art.rock(x,z,.051,.062,y+.087,'#73855d',i*.67);
        }
      }
      const t=(a+b)*.5,y=deck(t);
      art.beam(p(t,edge,y+.021),p(t,edge,y+top),.036,stone);
      if(span.historic)for(const u of [.14,.36,.68,.87]){
        const r=a+(b-a)*u,h=deck(r);
        art.beam(p(r,edge,h+.039),p(r,edge,h+.131),.015,i%2?'#928774':'#a19683');
      }
      if(i%8===3&&(span.historic||side===1)){
        const [x,z]=bridgePoint(span,t,edge-side*.061);
        art.cylinder(x,z,.026,.49,y+.035,'#6c6d60',9,.017);
        art.lamp(x,z,y+.52);
      }
    }
    if(i%9===7)yield;
  }
  const spacing=1/openings;
  for(let i=0;i<openings;i++){
    const t=(i+.50)*spacing;
    const left=i*spacing,right=(i+1)*spacing;
    const gap=span.historic?.74:.70;
    const front=left+spacing*(1-gap)*.5,back=right-spacing*(1-gap)*.5;
    const centre=bridgePoint(span,t,0),grade=art.floor(...centre);
    const y=deck(t),foot=Math.min(grade,y-.27)-.085;
    const head=y-.124;
    const opening=Math.max(.012,head-foot-.026);
    const base=foot+opening*.38;
    const lintel=y-.175;
    const shaped=(f:number)=>span.historic
      ?base+Math.sqrt(Math.max(0,1-(2*f-1)**2))*(pointed?1-Math.abs(2*f-1)*.34:1)*(head-.055-base)
      :lintel-.025;
    const xa=bridgePoint(span,left,0),xb=bridgePoint(span,right,0);
    const turn=Math.atan2(xb[1]-xa[1],xb[0]-xa[0]);
    const sideWidth=width*.507;
    for(const side of [-1,1]){
      const s=side*sideWidth;
      art.surface([p(left,s,foot),p(front,s,foot),p(front,s,deck(front)-.13),p(left,s,deck(left)-.13)],stone);
      art.surface([p(back,s,foot),p(right,s,foot),p(right,s,deck(right)-.13),p(back,s,deck(back)-.13)],stone);
      let step=0;
      const n=span.historic?12:4;
      for(let j=0;j<n;j++){
        const next=(j+1)/n;
        const a=front+(back-front)*step,b=front+(back-front)*next;
        const low=shaped(step),high=shaped(next);
        art.surface([p(a,s,low),p(b,s,high),p(b,s,deck(b)-.13),p(a,s,deck(a)-.13)],j%4===2?trim:stone);
        if(span.historic){
          art.beam(p(a,s+side*.008,low+.017),p(b,s+side*.008,high+.017),.036,i%3===0?trim:'#a59680',.023);
        }
        if(side===1)art.surface([p(a,-s,low),p(b,-s,high),p(b,s,high),p(a,s,low)],under);
        step=next;
      }
      if(span.historic&&i%4===1){
        const [x,z]=bridgePoint(span,left+spacing*.083,s+side*.023);
        art.box(x,z,.026,.081,Math.max(.017,y-foot-.12),foot,trim,-turn);
      }
    }
    const pier=bridgePoint(span,left+spacing*.070,0);
    art.box(...pier,length*spacing*.143,width*.99,Math.max(.01,deck(left)-.165-foot),foot,under,-turn);
    if(i%4===3)yield;
  }
}

function* puranapul(art:SiteArt) {
  yield* spanModel(art,puranaCrossings[0],22,true,true);
  yield* spanModel(art,puranaCrossings[1],9,false,false);
  const footbridge=puranaCrossings[0];
  for(const [i,t] of [.12,.20,.29,.42,.54,.77,.83].entries()){
    const [x,z]=bridgePoint(footbridge,t,-.28),y=bridgeDeck(footbridge,t,art.floor);
    const stand=yard(art,x,z,1.233);
    stand.box(0,0,.28,.15,.08,y+.009,'#9c805f');
    for(const side of [-1,1])stand.box(side*.117,0,.017,.019,.208,y+.035,'#68685c');
    stand.box(0,0,.298,.192,.024,y+.235,['#aa8761','#819289','#a29a7b'][i%3]);
  }
  yield* buildCityWallGate(art,puranapulGateway);
}

function* nayapul(art:SiteArt) {
  yield* spanModel(art,nayaCrossings[0],11,true,false,true);
  yield* spanModel(art,nayaCrossings[1],8,false,false,true);
  for(const span of nayaCrossings){
    const length=bridgeLength(span.path);
    for(const end of [0,1]){
      const boundary=bridgePoint(span,end,0),inner=bridgePoint(span,end===0?.9/length:1-.9/length,0);
      const dx=(boundary[0]-inner[0])/.9,dz=(boundary[1]-inner[1])/.9;
      for(const side of [-1,1]){
        const rail=bridgePoint(span,end,side*(span.width*.5-.035));
        const tip:MapPoint=[rail[0]+dx*.49,rail[1]+dz*.49];
        const y=bridgeDeck(span,end,art.floor),top=art.floor(...tip)+.065;
        art.beam([rail[0],y+.017,rail[1]],[tip[0],top,tip[1]],.10,'#b3a68f',.075);
        art.beam([rail[0],y-.23,rail[1]],[tip[0],top-.12,tip[1]],.13,'#a29684',.31);
      }
      yield;
    }
  }
}

const shopTones=['#b3a790','#a9a08e','#c2ad8d','#b5a695','#aeb19d','#bcab95','#a99f90'];
const canopyTones=['#918554','#9d6956','#557886','#727e63','#9b7967','#aaa38b'];
const trade:Record<string,string>={spices:'SPICES',convenience:'KIRANA',clothes:'TEXTILES',fabric:'FABRICS',
  houseware:'HOUSEWARE',stationery:'STATIONERY',wholesale:'WHOLESALE',general:'GENERAL STORE',jewelry:'JEWELLERS',hardware:'HARDWARE',dry_fruit:'DRY FRUITS'};

function shopfront(art:SiteArt,shop:Shop,n:number,wholesale:boolean) {
  const {p,h,f,gap}=shop,[x,z]=middle(p),y=art.floor(x,z);
  const wallsHere=walls(art,p);
  const front=edgeFacing(wallsHere,f[0]-x,f[1]-z);
  art.prism(p,y-.07,h+.07,shopTones[n%shopTones.length],shopTones[(n+3)%shopTones.length],shop.holes);
  const stories=Math.min(6,Math.max(1,Math.round(h/.293)));
  for(const [i,wall] of wallsHere.entries()){
    if(wall.length<.34)continue;
    const count=Math.min(10,Math.max(1,Math.round(wall.length/.37)));
    for(let level=0;level<stories;level++){
      if(wall===front&&level===0)continue;
      const low=y+h*level/stories+.095;
      if(level>0||wall===front)floorBand(wall,low-.084,shopTones[(n+2)%shopTones.length],.027);
      for(let j=0;j<count;j++){
        const t=(j+.5)/count;
        wall.panel(t-.265/count,t+.265/count,low,low+Math.min(.136,h/stories*.52),
          (j+level+i+n)%5===3?warm:glass,(j+level+i+n)%5===3?'lamp':'glass',.014);
        if(level>0&&j%3===1)wall.ledge(t-.31/count,t+.31/count,low-.018,low+.009,.042,'#c7baa0');
      }
    }
  }
  const nBays=Math.max(1,Math.min(6,Math.round(front.length/.45)));
  const fascia=Math.min(y+.324,y+h-.054),lip=Math.min(.143,gap*.78);
  const color=canopyTones[n%canopyTones.length];
  for(let j=0;j<nBays;j++){
    const t=(j+.5)/nBays,open=(n+j)%4!==2;
    front.panel(t-.43/nBays,t+.43/nBays,y+.035,fascia-.042,open?'#695c4e':'#8d9188','solid',.019);
    if(wholesale){
      front.ledge(t-.45/nBays,t-.39/nBays,y+.03,fascia-.03,.036,'#c2af95');
      front.ledge(t+.39/nBays,t+.45/nBays,y+.03,fascia-.03,.037,'#c2af95');
      if(open){
        front.panel(t-.31/nBays,t+.29/nBays,y+.082,y+.142,['#a38c60','#83634e','#c0ad77'][(j+n)%3],'solid',.024);
        front.ledge(t-.31/nBays,t+.29/nBays,y+.078,y+.102,.048,'#987d62');
      }else{
        for(let panel=1;panel<=4;panel++){
          const height=y+.055+panel*.038;
          if(height<fascia-.075)front.panel(t-.40/nBays,t+.40/nBays,height,height+.007,'#787e77','solid',.024);
        }
      }
    }
    front.panel(t-.35/nBays,t+.35/nBays,fascia-.12,fascia-.065,open?'#e0c191':'#a3a697',open?'lamp':'solid',.024);
    if(lip>.036){
      const a=front.point(t-.48/nBays,fascia+.018,.026),b=front.point(t+.48/nBays,fascia+.018,.026);
      const c=front.point(t+.48/nBays,fascia-.025,lip),d=front.point(t-.48/nBays,fascia-.025,lip);
      art.surface([a,b,c,d],color);
      art.beam(c,d,.013,'#c5b094');
    }
    if(wholesale&&open&&lip>.10&&(j+n)%3===0){
      const [a,,b]=front.point(t,y,lip*.55),bottom=art.floor(a,b)+.061;
      art.box(a,b,.093,.095,.072,bottom,'#ab8c63',n*.65);
      art.box(a-.031,b,.06,.073,.046,bottom+.060,'#d2b37d',n*.65);
    }
  }
  front.ledge(.013,.987,fascia+.025,fascia+.088,.032,color);
  if(wholesale&&front.length>.53&&(shop.kind||n%10===4)){
    const caption=trade[shop.kind]??(n%2?'WHOLESALE':'PROVISIONS');
    word(front,caption,.50,fascia+.055,Math.min(.010,front.length/(caption.length*5.5)),'#ecdfbc',false,.037);
  }
  if(n%7===0&&lip>.04){
    const [a,,b]=front.point(.50,fascia,lip*.68);
    art.glow(a,b,fascia-.05,1.61,2.6);
  }
}

function* shopBlock(art:SiteArt,which:keyof typeof streets) {
  const {parts}=streets[which];
  for(const [i,shop] of parts.entries()){
    shopfront(art,shop,i,which==='market');
    if(i%4===3)yield;
  }
}

const bankPaths:Record<string,MapPoint[][]>={
  'west-bank':[
    [[-87,428.0],[-82.6,423.5],[-80.2,417.7],[-75.0,413.6],[-67.5,411.5],[-55.0,408.7],[-44.0,405.2],[-33.8,403.6],[-28.2,400.9],[-20.6,397.8],[-12.5,393.9],[-4.7,390.1],[5.5,387.5],[11,386.9],[20,389.9],[28,387.9],[37,387.2],[54,383.6],[66.6,380.8]],
    [[-81.4,430.1],[-71.0,424.0],[-63.9,420.1],[-54.1,419.3],[-43.0,417.2],[-29.0,413.4],[-21.1,410.0],[-7.3,402.6],[6.5,399.5],[11.2,401.8],[17.0,403.2],[29.9,401.7],[39.0,398.5],[57,394.2],[67.7,392.2]],
  ],
  'centre-bank':[
    [[66.6,380.8],[78.4,379.5],[83.0,381.5],[91.0,380.3],[99.8,379.4],[110.0,377.1],[116.0,375.3],[126.2,370.9],[137.0,366.6]],
    [[67.7,392.2],[78.2,390.4],[86.6,387.7],[94.0,386.7],[104.1,385.6],[119.1,381.4],[128.1,378.2],[137.9,372.9]],
  ],
  'east-bank':[
    [[137.0,366.6],[147.8,362.9],[157.2,360.7],[168.8,353.1],[176.7,348.8],[185.2,341.5],[190.0,336.2],[196.7,334.4]],
    [[137.9,372.9],[148.4,369.2],[159.2,366.4],[172.1,358.8],[181.6,352.6],[186.9,349.3],[195.7,339.5]],
  ],
};

function dryBankPath(art:SiteArt,path:MapPoint[],side:number,offset:number,width:number,height:number,color:string) {
  const rounded=smoothRoad(path,.82) as MapPoint[];
  let dry:MapPoint[]=[];
  const paint=()=>{if(dry.length>1)art.path(dry,width,height,color);dry=[];};
  for(const [i,b] of rounded.slice(1).entries()){
    const a=rounded[i],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.48);
    for(let j=0;j<steps;j++){
      const t=j/steps,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t+side*offset;
      if(riverWater.some(water=>pointInPolygon(x,z-side*width*.53,water))){paint();continue;}
      dry.push([x,z]);
    }
  }
  paint();
}

function* riverbanks(art:SiteArt,key:string){
  if(key==='centre-bank'){
    // Set the retaining top behind the north riverfront road, stopping before the junction.
    yield* riverWall(art,[[76.78,378.42],[89.94,374.95],[97.72,372.79],[103.43,370.79],[106.16,369.54],[110.18,367.45],[113.51,365.37]],.24);
  }
  for(const [bank,path] of bankPaths[key].entries()){
    const side=bank?1:-1;
    dryBankPath(art,path,side,0,.41,.031,bank?'#9d9980':'#a19b82');
    dryBankPath(art,path,side,.45,.54,.021,'#959c7d');
    for(const [i,b] of path.slice(1).entries()){
      const a=path[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),parts=Math.ceil(d/.92);
      const step=(u:number,v:number):MapPoint=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+side*v];
      for(let j=0;j<parts;j++){
        const t=(j+.23)/parts,[x,z]=step(t,.29);
        if((x>-76&&x<-66)||(x>114&&x<128)||(x>34&&x<44)||(x>170&&x<188))continue;
        if(riverWater.some(water=>pointInPolygon(x,z,water)))continue;
        const ground=art.floor(x,z);
        if(j%3===0&&i%3!==1)art.rock(x,z,.074+.058*Math.abs(Math.sin(x*4.97)),.084,ground-.023,
          ['#999384','#a49b85','#8b8977'][(i+j)%3],i+1.3*j);
        if(j%7===4&&i%2===0){
          const [u,v]=step(t,.92);
          art.tree(u,v,.26+.19*Math.abs(Math.sin(i+j*3.52)),j%2?'#748369':'#889371');
        }
        if(j===parts>>1&&i%4===1&&d>4){
          const [u,v]=step(t,.48);poleLight(art,u,v,.55);
        }
      }
      if(i%3===2)yield;
    }
  }
}

function* imlibunPark(art:SiteArt){
  const outline:MapPoint[]=[[178.68,323.02],[179.53,321.33],[181.63,319.19],[184.93,317.91],
    [188.45,320.61],[191.26,318.48],[196.66,316.41],[200.83,313.95],[204.43,315.42],
    [208.21,316.84],[203.11,322.56],[198.39,326.63],[193.48,331.02],[188.87,332.76],
    [185.41,331.23],[181.32,331.76],[179.27,327.98]];
  art.grade(outline,.043,'#778866');
  for(const path of [parkApproach,...parkWalks]){
    const walk=smoothRoad(path,.40) as MapPoint[];
    art.path(walk,.47,.131,'#ada489');
    art.path(walk,.326,.140,'#bcb295');
    yield;
  }
  const greens:MapPoint[]=[
    [183.02,323.26],[184.36,322.47],[185.89,322.09],[186.93,322.94],[182.95,325.11],
    [185.79,324.80],[188.51,322.28],[186.42,327.55],[188.19,327.47],[190.64,326.83],
    [183.41,329.73],[187.71,330.16],[190.84,330.17],[193.13,329.01],[197.37,325.56],
    [199.73,324.41],[197.39,322.95],[198.68,319.44],[199.82,318.45],[200.75,320.46],
    [195.94,319.82],[202.70,316.91],[201.46,315.28],[203.34,320.72],[205.29,318.39],
  ];
  for(const [i,[x,z]] of greens.entries()){
    art.tree(x,z,.31+(i*19%29)*.014,['#6d8360','#81936e','#708764'][i%3],i%9===5);
    if(i%3===0){
      const y=art.floor(x-.24,z-.14);
      art.rock(x-.24,z-.14,.135,.088,y+.04,'#8a9680',i*.64);
    }
    if(i%7===6)yield;
  }
  const court=yard(art,193.77,326.17,-.52),low=court.grade(0,0);
  art.cylinder(...court.at(0,0),.63,.055,low+.08,'#b3a18a',16);
  art.cylinder(...court.at(0,0),.465,.07,low+.136,'#a39075',16);
  art.cylinder(...court.at(0,0),.28,.045,low+.205,'#b2a087',16);
  for(const [i,[x,z]] of [[193.22,316.02],[194.22,319.42],[189.36,325.34],[186.20,326.98],
      [182.84,321.82],[191.09,329.25],[197.91,322.63],[201.39,316.49]].entries()){
    const q=yard(art,x,z,i*.58),y=q.grade(0,0);
    poleLight(art,...q.at(.15,.17),.63);
    if(i%3!==1)q.box(.31,.12,.31,.10,.051,y+.166,'#ab9c80');
    q.box(.29,.12,.135,.10,.037,y+.127,'#8b8879');
  }

  const bank:MapPoint[]=[[181.82,331.68],[185.05,331.37],[188.18,332.30],[191.42,332.10],
    [197.50,327.54],[202.31,323.20],[206.84,319.05],[208.80,317.19]];
  for(const [i,b] of bank.slice(1).entries()){
    const a=bank[i],distance=Math.hypot(b[0]-a[0],b[1]-a[1]),bars=Math.ceil(distance/.53);
    for(let j=0;j<bars;j++){
      const t=(j+.46)/bars,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
      if(riverWater.some(water=>pointInPolygon(x,z,water)))continue;
      const y=art.floor(x,z);
      art.box(x,z,distance/bars*.96,.127,.118,y+.011,j%3===2?'#999280':'#aaa190',-Math.atan2(b[1]-a[1],b[0]-a[0]));
    }
    yield;
  }
  for(const [i,bridge] of mgbsRoadCrossings.entries()){
    const side=i===0?1:-1;
    for(let j=0;j<14;j++){
      const t=j/14,k=(j+1)/14,a=bridgePoint(bridge,t,side*.416),b=bridgePoint(bridge,k,side*.416);
      const y=bridgeDeck(bridge,t,art.floor),top=bridgeDeck(bridge,k,art.floor);
      art.beam([a[0],y+.072,a[1]],[b[0],top+.072,b[1]],.082,'#b9b2a1');
      if(j%4===1){
        art.box(...a,.109,.106,.126,y-.024,'#b5ad9e');
        if(j===5||j===9)art.lamp(...a,y+.52);
      }
    }
    yield;
  }
}

function* imlibunBanks(art:SiteArt){
  const patches:{color:string;outline:MapPoint[];shrubSize:number}[]=[
    {color:'#829174',shrubSize:.28,outline:[[191.6,286.4],[194.27,282.8],[198.97,280.79],
      [204.00,278.58],[209.45,276.58],[213.6,274.77],[213.92,277.5],[212.4,280.24],
      [209.68,282.58],[205.53,283.78],[201.42,284.77],[196.73,287.02],[193.36,289.42]]},
    {color:'#7b8c70',shrubSize:.24,outline:[[227.52,274.58],[231.14,275.6],[235.81,277.54],
      [239.38,278.11],[243.88,279.1],[248.18,279.94],[245.86,281.67],[241.09,283.23],
      [236.93,285.27],[233.27,284.36],[230.02,280.96]]},
    {color:'#959b7b',shrubSize:.19,outline:[[236.68,293.92],[238.69,295.24],[241.41,297.12],
      [240.62,298.73],[237.78,298.84],[235.65,299.94],[232.43,300.62],[231.23,299.53],
      [233.44,296.67]]},
  ];
  for(const [index,{outline,color,shrubSize}] of patches.entries()){
    art.grade(outline,.021,color);
    const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1]);
    const [left,right,top,bottom]=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
    for(let x=left+.52;x<right;x+=1.81)for(let z=top+.59;z<bottom;z+=1.42){
      const u=x+.67*Math.sin(x*2.31+z*1.37),v=z+.63*Math.cos(x*.77+z*1.69);
      if(!pointInPolygon(u,v,outline)||riverWater.some(water=>pointInPolygon(u,v,water)))continue;
      const size=shrubSize*(.67+.61*Math.abs(Math.sin(x*2.27+z*.77)));
      art.rock(u,v,size,.12+size*.41,art.floor(u,v)+.033,
        ['#647b59','#728767','#80906e'][Math.floor(x*7+z*3+index)%3],z);
    }
    yield;
  }
}
export const musiBuilders:Record<MusiKey,(art:SiteArt)=>Generator>={
  'musi:maternity':maternityHospital,'musi:college':college,'musi:haveli':haveli,'musi:madina':madina,'musi:afzal':afzal,
  'musi:dabirpura':art=>buildCityWallGate(art,dabirpuraGateway),
  'musi:ashur':ashur,'musi:aza':aza,'musi:mch':mch,'musi:puranapul':puranapul,'musi:nayapul':nayapul,
  'musi:imlibun':imlibunPark,
  'musi:imlibun-banks':imlibunBanks,
  'musi:market':art=>shopBlock(art,'market'),
  'musi:afzal-streets':art=>shopBlock(art,'afzal-streets'),
  'musi:darul-streets':art=>shopBlock(art,'darul-streets'),
  'musi:west-bank':art=>riverbanks(art,'west-bank'),
  'musi:centre-bank':art=>riverbanks(art,'centre-bank'),
  'musi:east-bank':art=>riverbanks(art,'east-bank'),
};
