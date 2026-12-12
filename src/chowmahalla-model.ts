import type { MapPoint } from './transit-data';
import { exterior, frame, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing, roofEdge, walls, type Wall } from './hitec-facade';
import { archedWing, clock, doorOn, flutedColumn, openArch, yard, type Yard } from './heritage-district-kit';
import { buildFrontage } from './landmark-boundaries';
import { clockGate, northOpening, palaceAnnexes, palaceWalls } from './chowmahalla-layout';
import type { SiteSurvey } from './heritage-site-models';

const ochre='#d5ae73', plaster='#f2e6cb', white='#ebe6d7', stone='#b7a990';
const timber='#524035', terrace='#c6bcaa', darkGlass='#485956';
const gravel='#bdab8a', paving='#cec3ab', grass='#718e52', hedge='#536b38';

function towards(art:SiteArt,outline:Ring,[x,z]:MapPoint) {
  const f=frame(outline);
  return edgeFacing(walls(art,outline),x-f.x,z-f.z);
}

function frontage(art:SiteArt,face:Wall,offset=0) {
  const [x,,z]=face.point(.5,0,offset);
  return yard(art,x,z,Math.atan2(-face.nx,face.nz));
}

function rosette(art:SiteArt,face:Wall,t:number,y:number,r:number,depth=.045) {
  art.surface(Array.from({length:24},(_,i)=>{
    const a=i*Math.PI/12, radius=i%2===0?r:r*.79;
    return face.point(t+Math.cos(a)*radius/face.length,y+Math.sin(a)*radius,depth);
  }),plaster);
  art.surface(Array.from({length:10},(_,i)=>{
    const a=i*Math.PI/5;
    return face.point(t+Math.cos(a)*r*.32/face.length,y+Math.sin(a)*r*.32,depth+.007);
  }),'#b39365');
}

function stairs(s:Yard,width:number,front:number,top:number,pitch:number) {
  const ground=s.grade(0,front+pitch*4);
  for(let i=0;i<5;i++){
    const h=(top-ground)*(5-i)/5;
    s.box(0,front+i*pitch,width+i*.043,pitch+.012,h+.042,ground-.042, i%2?stone:paving);
  }
}

function balustrade(s:Yard,u:number,v:number,width:number,y:number,tint=plaster) {
  s.box(u,v,width,.063,.032,y,tint);
  s.box(u,v,width+.023,.083,.031,y+.107,tint);
  const count=Math.ceil(width/.10);
  for(let i=0;i<=count;i++)s.box(u+(i/count-.5)*width,v,.029,.043,.107,y+.017,tint);
}

function cupola(art:SiteArt,[x,z]:MapPoint,y:number,r:number,tint=white) {
  art.cylinder(x,z,r*.91,r*.24,y,tint,8);
  art.cylinder(x,z,r*.94,r*.17,y+r*.23,plaster,8);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    art.cylinder(x+r*.67*Math.cos(a),z+r*.67*Math.sin(a),r*.11,r*.76,y+r*.38,tint,6);
  }
  art.cylinder(x,z,r*1.04,r*.17,y+r*1.12,tint,8);
  art.dome(x,z,r*.82,r*.70,y+r*1.26,tint,false);
  art.profile(x,z,y+r*1.96,[[r*.12,0],[r*.18,r*.14],[r*.10,r*.25],[0,r*.45]],'#9d8a60',8);
}

function shell(art:SiteArt,outline:Ring,y:number,h:number,tint=ochre,roof=terrace) {
  art.prism(outline,y-.22,h+.22,tint,roof,[],'lime-plaster');
  for(const face of walls(art,outline)){
    face.ledge(0,1,y,y+.122,.046,stone);
    face.ledge(0,1,y+h-.116,y+h-.043,.074,plaster);
  }
  roofEdge(art,outline,y+h+.014,white,.053);
}

function* khilwatMubarak(art:SiteArt,outline:Ring,north:MapPoint,south:MapPoint) {
  const f=frame(outline),y=art.floor(f.x,f.z), h=1.66;
  shell(art,outline,y,h,'#dfbb83');
  const northWall=towards(art,outline,north),southWall=towards(art,outline,south);
  for(const [side,face] of [northWall,southWall].entries()){
    const front=frontage(art,face);
    const width=face.length;
    const bays=5,pitch=width*.173;
    front.box(0,.11,width*.96,.36,.205,y-.024,stone);
    stairs(front,width*(side===0?.65:.80),.33,y+.18,.095);
    face.ledge(.02,.98,y+1.29,y+1.365,.119,plaster);
    face.ledge(.025,.975,y+1.52,y+1.61,.172,white);
    for(let bay=0;bay<bays;bay++){
      const u=(bay-2)*pitch,t=.5+u/width;
      const topY=y+(bay%2?.17:.20);
      const inner=bay%2===1?'#554635':'#47382e';
      doorOn(art,face,t,topY,pitch*.81,bay===2?.89:.77,plaster,inner,'scallop');
      face.panel(t-.22*pitch/width,t+.22*pitch/width,topY+.05,topY+.53,timber,'solid',.073);
      for(const dir of [-1,1]){
        const edge=t+dir*pitch*.273/width;
        face.ledge(edge-.010,edge+.010,topY+.023,topY+.60,.079,'#9d7d55');
        rosette(art,face,t+dir*pitch*.238/width,y+1.17,.053);
      }
      rosette(art,face,t,y+1.245,.095);
      if(side===0||bay%2===0)art.uplight(...front.at(u,.64),3.9,9);
    }
    for(const v of [-.458,-.346,-.173,0,.173,.346,.458]){
      if(v===0)continue;
      const [x,,z]=face.point(.5+v,y,.153);
      flutedColumn(art,x,z,y+.142,1.34,.055,plaster,white);
    }
    balustrade(front,0,.018,width*.72,y+h-.025);
    for(const s of [-1,1]){
      const offset=s*width*.415;
      front.box(offset,-.22,.82,.73,.215,y+h-.015,'#d7b884','lime-plaster');
      front.box(offset,-.22,.88,.80,.061,y+h+.185,plaster);
      cupola(art,front.at(offset,-.19),y+h+.24,.241,plaster);
    }
    if(side===0){
      // The two court elevations share a raised hall roof and a stepped terrace.
      front.box(0,-2.03,width*.67,1.76,.175,y+h,'#bbb2a3','architectural');
      front.box(0,-2.06,width*.622,.062,.017,y+h+.178,'#d0c6b4');
      for(const u of [-.23,-.11,0,.11,.23]){
        front.box(width*u,-2.02,.019,1.67,.009,y+h+.176,'#a69e90');
      }
      for(const side of [-1,1]){
        front.box(side*width*.39,-2.05,.32,1.75,.078,y+h,'#cfc0a5','architectural');
      }
      front.box(0,-.79,width*.33,.58,.045,y+h,'#c3b79f','architectural');
    }
    yield;
  }
  for(const face of walls(art,outline)){
    if(Math.abs(face.nz)>.5)continue;
    const count=Math.max(2,Math.round(face.length/.7));
    for(let i=0;i<count;i++){
      const t=(i+.5)/count;
      doorOn(art,face,t,y+.36,.36,.46,plaster,darkGlass,'pointed');
      doorOn(art,face,t,y+1.03,.27,.32,plaster,'#7b7968','round',i%3===1);
    }
  }
}

function* courtGallery(art:SiteArt,outline:Ring,pool:MapPoint,west:boolean) {
  const f=frame(outline),y=art.floor(f.x,f.z),h=west?.78:.88;
  shell(art,outline,y,h,west?'#ceb68a':'#d8bb8b');
  let n=0;
  for(const face of walls(art,outline)){
    if(face.length<.37)continue;
    const [x,,z]=face.point(.5,y);
    const inside=face.nx*(pool[0]-x)+face.nz*(pool[1]-z)>0;
    const count=Math.max(1,Math.round(face.length/(inside?.69:.82)));
    const pitch=face.length/count;
    face.ledge(.015,.985,y+.095,y+.145,.092,plaster);
    if(inside&&face.length>2){
      const edge=frontage(art,face);
      // Restore the room break rhythm visible on the long gallery terraces.
      edge.box(0,-.09,face.length*.96,.047,.094,y+h-.019,plaster);
      for(let bay=0;bay<count;bay++){
        const u=(bay+.5-count/2)*pitch;
        edge.box(u,-.36,pitch*.72,.42,.034,y+h-.004,bay%3===0?'#c2b49f':'#d0c4af','architectural');
        if(bay%3===1)edge.box(u,-.41,pitch*.53,.28,.076,y+h+.032,'#c5b8a5','architectural');
      }
    }
    for(let i=0;i<count;i++){
      if(++n%17===0)yield;
      const t=(i+.5)/count;
      doorOn(art,face,t,y+.15,pitch*(inside?.79:.53),inside?.49:.40,plaster,inside?'#5e503c':'#615e53',inside?'scallop':'round');
      if(!inside)continue;
      const [cx,,cz]=face.point((i+.05)/count,y,.106);
      flutedColumn(art,cx,cz,y+.10,.56,.032,white);
      if(i%3!==0){
        const [lx,,lz]=face.point(t,y,.34);
        face.panel(t-.043/count,t+.043/count,y+.449,y+.496,'#b58d54','lamp',.072);
        if(i%3===1)art.uplight(lx,lz,2.4,6);
      }
      if(i%4===0){
        face.ledge(t-.16/count,t+.16/count,y+h+.02,y+h+.128,.094,'#c4b49a');
        rosette(art,face,t,y+.704,.036);
      }
    }
  }
}

type MahalOrder = 'afzal'|'tahniyat'|'ionic';

function* mahal(art:SiteArt,outline:Ring,pool:MapPoint,order:MahalOrder) {
  const f=frame(outline),face=towards(art,outline,pool);
  const s=frontage(art,face),y=art.floor(f.x,f.z);
  const ionic=order==='ionic', afzal=order==='afzal';
  const width=ionic?Math.min(face.length*.67,2.82):face.length*.89;
  const h=ionic?1.10:afzal?1.74:1.48, base=ionic?.14:afzal?.24:.19;
  const canopy=width*.98, pitch=width/7;
  shell(art,outline,y,h,ionic?'#d0ad78':afzal?'#d8ab6e':'#d8b278');
  const depth=ionic?.23:.37;
  s.box(0,depth*.38,width+.10,depth*1.55,base+.05,y-.05,stone);
  stairs(s,width*(ionic?.56:.77),depth+.10,y+base,ionic?.060:.085);
  s.box(0,depth*.37,canopy+.12,depth*1.53,.09,y+h-.135,plaster);
  s.box(0,depth*.36,canopy+.19,depth*1.58,.041,y+h-.05,white);
  balustrade(s,0,depth*.90,canopy,y+h+.005);
  const trimBand=y+h*.79;
  for(const side of [-1,1]){
    const u=side*width*.395;
    s.box(u,-.24,ionic?.41:.70,.52,ionic?.075:.185,y+h-.025,ochre,'lime-plaster');
    s.box(u,-.24,ionic?.48:.77,.60,.045,y+h+(ionic?.035:.16),plaster);
    if(!ionic)for(const k of [-1,1]){
      const [x,z]=s.at(u+k*.25,-.06);
      art.profile(x,z,y+h+.205,[[.04,0],[.044,.043],[.030,.071],[0,.12]],white,8);
    }
  }
  const columns=6;
  for(let col=0;col<columns;col++){
    const u=width*.69*(col/(columns-1)-.5),[x,z]=s.at(u,depth*.90);
    const r=ionic?.035:.055, low=y+base, shaft=h-base-.12;
    flutedColumn(art,x,z,low,shaft,r,white,plaster);
    if(ionic)for(const d of [-1,1]){
      const [a,b]=s.at(u+r*d*.6,depth*.92);
      art.cylinder(a,b,r*.50,r*.35,low+shaft-r*.4,white,8);
    }else{
      art.profile(x,z,low+shaft-.125,[[r*.8,0],[r*1.25,.045],[r*1.45,.076],[r*1.28,.113]],plaster,8);
    }
  }
  for(let i=0;i<5;i++){
    const t=.5+(i-2)*pitch/face.length, hw=pitch*.42/face.length;
    const bottom=y+base+.059,top=trimBand;
    face.ledge(t-hw,t+hw,bottom-.044,top+.038,.071,plaster);
    face.panel(t-hw*.87,t+hw*.87,bottom,top,darkGlass,'glass',.077);
    for(const q of [-.5,0,.5]){
      const u=t+q*hw;
      face.panel(u-.005/face.length,u+.005/face.length,bottom,top,'#c8c2a9','solid',.084);
    }
    for(let row=1;row<5;row++){
      const v=bottom+(top-bottom)*row/5;
      face.panel(t-hw,t+hw,v,v+.012,'#c6c1aa','solid',.085);
    }
    if(i%2===0)art.uplight(...s.at((i-2)*pitch,depth+.48),3.3,7);
  }
  for(const side of [-1,1]){
    const t=.5+side*width*.40/face.length;
    doorOn(art,face,t,y+base+.07,.27,h*.45,plaster,timber,'round');
  }
  for(const wall of walls(art,outline)){
    if(wall.nx*face.nx+wall.nz*face.nz>.92||wall.length<.49)continue;
    const n=Math.max(1,Math.round(wall.length/.72));
    for(let i=0;i<n;i++){
      doorOn(art,wall,(i+.5)/n,y+.17,Math.min(.32,wall.length/n*.61),h*.47,plaster,'#69665a','round',i%4===1);
    }
    yield;
  }
}

function shrub(art:SiteArt,x:number,z:number,r:number,flowers=false) {
  const y=art.floor(x,z)+.15;
  art.rock(x,z,r,r*.65,y,hedge,x+z);
  if(flowers)for(let i=0;i<3;i++){
    const a=i*2.1;
    art.rock(x+r*.45*Math.cos(a),z+r*.45*Math.sin(a),r*.18,r*.12,y+r*.53,i===1?'#ede3b8':'#a55d52');
  }
}

function broadleaf(art:SiteArt,x:number,z:number,height:number,tint:string) {
  const y=art.floor(x,z);
  art.cylinder(x,z,height*.045,height*.65,y,'#78684d',7,height*.03);
  for(let i=0;i<5;i++){
    const a=i*Math.PI*.4;
    art.rock(x+Math.cos(a)*height*.22,z+Math.sin(a)*height*.21,height*.28,
      height*.31,y+height*(.63+(i%3)*.075),i%2===0?tint:'#557646',a+x);
  }
  art.rock(x,z,height*.30,height*.35,y+height*.83,tint,z);
}

function lantern(art:SiteArt,[x,z]:MapPoint,base=.10) {
  const y=art.floor(x,z)+base;
  art.cylinder(x,z,.031,.45,y,'#4e5142',6,.020);
  art.box(x,z,.074,.074,.112,y+.42,'#cdb989',0,'lamp');
  art.cylinder(x,z,.056,.052,y+.527,'#4b5146',6,.018);
  art.glow(x,z,y+.478,1.85,3.6);
}

function bench(s:Yard,u:number,v:number) {
  const y=s.grade(u,v)+.10;
  s.box(u,v,.29,.102,.033,y+.081,'#685743');
  s.box(u,v+.050,.29,.019,.087,y+.105,'#685743');
  for(const d of [-.095,.095])s.box(u+d,v,.023,.091,.104,y,'#686250');
}

function formalCourt(art:SiteArt,lawn:Ring,pool:Ring,north:boolean) {
  const f=frame(pool),s=yard(art,f.x,f.z,-f.angle);
  // frame follows the long axis, so the pools retain their surveyed orientation.
  const y=art.floor(f.x,f.z);
  art.grade(lawn,.127,grass,[pool]);
  art.grade(pool,.133,'#506461');
  art.water(pool,0,north?'#436c68':'#548180',[],y+.157);
  const border=exterior(pool);
  for(let i=0;i<border.length;i++){
    const [x,z]=border[i],[a,b]=border[(i+1)%border.length];
    art.beam([x,y+.173,z],[a,y+.173,b],.070,stone,.054);
    art.beam([x,y+.201,z],[a,y+.201,b],.044,plaster,.031);
  }
  const stations=north?3:5;
  for(let i=0;i<stations;i++){
    const u=(i/(stations-1)-.5)*f.w*.78,[x,z]=s.at(u,0);
    art.cylinder(x,z,north?.091:.124,.039,y+.158,plaster,10);
    art.profile(x,z,y+.185,[[.039,0],[.030,.037],[.061,.073],[.074,.097]],plaster,10);
    const jet:Point3[]=[];
    for(let j=0;j<=6;j++){
      const t=j/6;jet.push(s.point(u+.10*t,0,y+.267+.085*Math.sin(t*Math.PI)));
    }
    for(let j=1;j<jet.length;j++)art.beam(jet[j-1],jet[j],.008,'#d6e5da');
  }
  for(const side of [-1,1]){
    const v=side*(f.d/2+.26), run=[s.at(-f.w*.60,v),s.at(f.w*.60,v)];
    art.path(run,.47,.145,paving,'floodlit');
    for(let i=0;i<=10;i++){
      const u=(i/10-.5)*f.w*.97;
      const [a,b]=s.at(u,side*(f.d/2+.063));
      const at=art.floor(a,b)+.190;
      art.cylinder(a,b,.043,.053,at,'#987157',7,.060);
      art.rock(a,b,.053,.065,at+.055,'#4f693d',i);
      shrub(art,...s.at(u,side*(f.d/2+.59)),.12,i%2===1);
      if(i%5===0){
        lantern(art,s.at(u,side*(f.d/2+.53)),.13);
        if(i!==5)bench(s,u,side*(f.d/2+.37));
      }
      if(i===2||i===8)art.tree(...s.at(u,side*(f.d/2+.83)),north?.79:.65,'#586f40',north);
    }
  }
  for(const end of [-1,1]){
    const u=end*(f.w/2+.35);
    art.path([s.at(u,-f.d/2-.52),s.at(u,f.d/2+.52)],.45,.142,paving,'floodlit');
  }
}

function* clockTower(art:SiteArt) {
  const [[a,b],[x,z]]=clockGate;
  const w=Math.hypot(x-a,z-b),s=yard(art,(a+x)/2,(b+z)/2,Math.atan2(z-b,x-a));
  const y=s.grade(0,0)-.02;
  openArch(art,s,w,.94,y,1.02,1.34,.43,white,plaster);
  s.box(0,0,1.43,.67,.53,y+1.30,white,'lime-plaster');
  s.box(0,0,1.51,.73,.074,y+1.77,plaster);
  for(const side of [-1,1]){
    for(const u of [-1.35,-.83,-.44,.44,.83,1.35]){
      s.box(u,side*.247,.094,.093,1.22,y+.06,white,'lime-plaster');
    }
    const lower=s.rectangle(0,0,w,.43);
    const [nx,nz]=s.at(0,side);
    const [cx,cz]=s.at(0,0);
    const front=edgeFacing(walls(art,lower),nx-cx,nz-cz);
    for(const v of [-1,1]){
      doorOn(art,front,.5+v*.196,y+.59,.31,.41,white,timber,'pointed');
      front.ledge(.5+v*.196-.046,.5+v*.196+.046,y+.59,y+.655,.18,stone);
    }
    balustrade(s,0,side*.24,w-.13,y+1.401,white);
    for(const u of [-1.51,-1.09,-.69,.69,1.09,1.51])cupola(art,s.at(u,side*.08),y+1.51,.087);
    for(const u of [-.66,.66])art.uplight(...s.at(u,side*.62),3.5,9);
    yield;
  }
  const clockBlock=s.rectangle(0,0,.67,.61);
  art.prism(clockBlock,y+1.835,.52,white,plaster,[],'lime-plaster');
  for(const face of walls(art,clockBlock)){
    face.ledge(0,1,y+1.835,y+1.916,.073,plaster);
    face.ledge(0,1,y+2.28,y+2.36,.074,white);
    clock(art,face,.5,y+2.105,.139);
  }
  art.dome(...s.at(0,0),.327,.243,y+2.38,white,false);
  art.profile(...s.at(0,0),y+2.62,[[.037,0],[.043,.104],[0,.19]],'#9f8a62',8);
}

function bandstand(art:SiteArt,x:number,z:number,scale:number) {
  const y=art.floor(x,z);
  art.cylinder(x,z,.39*scale,.105,y+.078,stone,8);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    art.cylinder(x+.29*scale*Math.cos(a),z+.29*scale*Math.sin(a),.019,.36*scale,y+.18,white,6);
  }
  art.profile(x,z,y+.18+.36*scale,[[.44*scale,0],[.39*scale,.05],[.33*scale,.08],[.05,.20],[0,.24]],'#b2aa95',8);
}

export function* buildChowmahalla(art:SiteArt,geo:SiteSurvey) {
  const [khilwat,mahtab,westGallery,eastGallery,aftab,tahniyat,afzal]=geo.shapes!;
  const [northLawn,southLawn,centralLawn,rearGarden]=geo.grounds!;
  const [northPool,southPool]=geo.water!;
  const north=frame(northPool),south=frame(southPool);
  const northCenter:MapPoint=[north.x,north.z],southCenter:MapPoint=[south.x,south.z];

  yield* khilwatMubarak(art,khilwat,northCenter,southCenter);
  yield* courtGallery(art,westGallery,northCenter,true);
  yield* courtGallery(art,eastGallery,northCenter,false);
  for(const [outline,order] of [[afzal,'afzal'],[tahniyat,'tahniyat'],[mahtab,'ionic'],[aftab,'ionic']] as const){
    yield* mahal(art,outline,southCenter,order);
  }
  for(const {outline,height} of palaceAnnexes){
    const f=frame(outline);
    archedWing(art,outline,art.floor(f.x,f.z),height,'#c7b18d',plaster,1,terrace);
    art.uplight(f.x+(f.x>70?-.88:.88),f.z,2.5,5);
    yield;
  }

  formalCourt(art,northLawn,northPool,true);
  yield;
  formalCourt(art,southLawn,southPool,false);
  yield;
  art.grade(centralLawn,.127,'#71854e');
  art.grade(rearGarden,.121,'#697f4d');

  // Visitor paths link the gates, the courtyard loops and the two routes around Khilwat.
  const approaches:{points:Ring;width:number;stone?:boolean}[]=[
    {points:[[72.53,506.91],[72.16,507.54],[72.04,508.71],[71.96,509.68],[72.01,512.59]],width:.61},
    {points:[[69.67,509.92],[70.02,509.22],[72.04,508.71],[74.29,509.50],[73.15,519.94],[69.06,519.53],[69.67,509.92]],width:.48},
    {points:[[64.80,521.66],[65.39,521.63],[66.21,521.69],[67.54,521.84],[70.98,522.06],[73.65,522.32]],width:.64,stone:true},
    {points:[[70.98,522.06],[71.15,520.26],[71.62,518.03]],width:.76,stone:true},
    {points:[[67.54,521.84],[67.26,524.40],[67.12,527.10],[67.02,530.12],[66.92,533.72],[66.15,535.92],[66.32,537.05]],width:.51},
    {points:[[73.91,522.28],[73.63,525.88],[73.46,527.21],[73.18,527.69],[72.68,532.15],[72.37,534.82],[72.18,536.90]],width:.54},
    {points:[[67.12,527.10],[67.98,527.70],[70.55,527.99],[73.18,527.69]],width:.65,stone:true},
    {points:[[66.32,537.05],[69.48,537.05],[72.18,536.90],[71.50,544.94],[68.85,545.35],[65.68,544.45],[66.32,537.05]],width:.61},
    {points:[[72.18,536.90],[72.51,535.70]],width:.43,stone:true},
    {points:[[66.32,537.05],[66.23,538.96],[66.14,540.95],[65.68,544.45],[65.41,547.47],[65.16,549.51],[64.12,551.26],[64.02,553.91]],width:.57},
    {points:[[71.50,544.94],[71.03,546.68],[71.07,548.70],[71.64,550.04],[70.84,551.81]],width:.55},
    {points:[[65.16,549.51],[68.34,550.08],[71.64,550.04]],width:.60},
  ];
  for(const {points,width,stone:hard} of approaches)art.path(points,width,.156,hard?paving:gravel,'floodlit');
  art.path([[69.48,537.05],[69.38,538.51]],.43,.160,paving,'floodlit');
  art.path([[68.69,546.28],[68.85,545.35],[68.97,543.77]],.51,.160,paving,'floodlit');
  art.grade([[69.47,520.03],[72.22,520.25],[72.01,522.21],[69.25,521.95]],.17,paving,[],'floodlit');
  art.grade([[69.03,527.69],[72.07,528.00],[71.98,529.27],[68.93,528.95]],.174,paving,[],'floodlit');
  yield;

  for(const [x,z,h] of [
    [69.85,511.20,.87],[73.57,511.38,1.05],[69.45,517.62,1.11],[73.17,517.83,1.2],
    [66.85,520.55,.94],[66.69,522.78,1.03],[74.80,520.52,1.44],[74.60,521.49,1.29],
    [67.40,529.38,.90],[67.51,531.49,1.28],[72.24,530.19,1.26],[72.07,531.30,1.08],[71.89,532.52,1.31],
    [66.73,538.12,.73],[71.46,538.38,.91],[66.34,542.74,.94],[71.24,543.65,1.17],
    [64.87,550.94,1.26],[65.26,553.94,1.33],[69.87,551.75,1.36],[70.79,553.64,1.22],
    [67.07,554.14,1.08],[69.56,554.26,1.23],[71.74,552.49,1.43],
  ]){
    if(z>519&&z<523)art.tree(x,z,h,'#466538',true);
    else broadleaf(art,x,z,h,'#45643d');
  }
  const forecourtBeds: Ring[]=[
    [[66.19,520.27],[67.47,520.39],[67.29,521.36],[66.08,521.25]],
    [[66.05,521.99],[67.27,522.11],[67.16,523.06],[65.94,522.95]],
    [[67.74,520.62],[69.01,520.75],[68.88,521.70],[67.65,521.59]],
    [[72.74,520.98],[73.88,521.06],[73.76,522.01],[72.66,521.87]],
  ];
  for(const outline of forecourtBeds){
    const f=frame(outline);
    art.grade(outline,.169,'#637846');
    for(const side of [-.36,.36])for(const row of [-.34,0,.34]){
      shrub(art,...f.at(f.w*row,f.d*side),.12,true);
    }
  }
  for(const [start,end] of [
    [[70.45,509.88],[71.52,509.98]],[[72.44,510.07],[73.37,510.15]],
    [[69.86,518.70],[70.92,518.82]],[[71.86,518.93],[72.55,519.01]],
    [[67.30,529.22],[66.91,532.97]],[[72.36,529.36],[71.99,533.29]],
    [[66.82,537.40],[69.06,537.62]],[[69.92,537.71],[71.72,537.89]],
    [[66.11,543.53],[68.54,543.77]],[[69.43,543.86],[71.01,544.01]],
  ] as [MapPoint,MapPoint][]){
    art.path([start,end],.16,.159,'#556c3d','floodlit');
    const count=Math.ceil(Math.hypot(end[0]-start[0],end[1]-start[1])/.27);
    for(let i=0;i<=count;i++){
      const t=i/count;
      shrub(art,start[0]+t*(end[0]-start[0]),start[1]+t*(end[1]-start[1]),.11,i%3===0);
    }
    yield;
  }
  for(const p of [[67.95,521.65],[73.41,522.02],[67.33,527.55],[72.60,528.23],
    [66.58,534.41],[72.62,533.48],[65.99,537.10],[71.98,537.62],[65.98,544.50],[71.31,545.05],
    [64.20,552.61],[70.83,551.35]] as MapPoint[])lantern(art,p);
  bandstand(art,65.99,552.47,1);
  bandstand(art,70.30,552.84,1);
  const [x,z]=[67.72,552.67], y=art.floor(x,z);
  const basin=oval(x,z,.68,.47,24);
  art.prism(oval(x,z,.76,.55,24),y+.086,.110,stone,paving,[basin]);
  art.prism(basin,y+.091,.046,'#536860');
  art.water(basin,0,'#4f756c',[],y+.172);
  art.profile(x,z,y+.173,[[.13,0],[.08,.13],[.24,.19],[.20,.23],[.036,.25]],plaster,16);
  yield;

  yield* buildFrontage(art,palaceWalls,{masonry:'#bcb49d',cap:'#ded2b7',iron:'#524c42',base:.38,rail:0,pitch:1.05});
  for(const [x,z] of northOpening){
    const y=art.floor(x,z);
    art.box(x,z,.19,.22,.58,y-.03,white,0,'lime-plaster');
    art.box(x,z,.24,.27,.046,y+.54,plaster);
  }
  yield* clockTower(art);
}

