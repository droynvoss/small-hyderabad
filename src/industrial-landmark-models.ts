import { gate, perimeter } from './campus-arrivals';
import { buildLallagudaWorkshop } from './lallaguda-workshop';
import { pointInPolygon } from './geo.mjs';
import { doorOn, gable, yard, type Yard } from './heritage-district-kit';
import { edgeFacing, facadeMark, namedMark, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { IndustrialLandmark, IndustrialLandmarkKey } from './industrial-landmark-places';
import survey from './industrial-landmark-survey.json';

type Part={p:Ring;h:number};
type Frame=[x:number,z:number,w:number,d:number];
type Sign={width:number;height:number;runs:[row:number,start:number,end:number][]};
type Plan={parts:Part[];front:MapPoint;grounds?:Ring;basins?:Ring[];basinAprons?:Ring[];paths?:Ring[];dome?:Frame;urduSign?:Sign};
const plans=survey as unknown as Record<Exclude<IndustrialLandmark,'rail'>,Plan>;
const warm='#dfc39c', glazing='#637879', concrete='#b4b0a4';

function foundation(art:SiteArt,p:Ring) {
  const y=art.floor(...middle(p))+.055,foot=Math.min(y,...p.map(v=>art.floor(...v)))-.065;
  art.prism(p,foot,y-foot,'#a39c8d',concrete);
  return y;
}

function sign(face:Wall,caption:string,height:number,paint:string,letters='#eee3cc',maxWidth=.82) {
  const width=Math.min(maxWidth,(caption.length*4+.4)*.052/face.length);
  face.ledge(.5-width/2,.5+width/2,height-.084,height+.084,.056,paint);
  if(caption==='HMT MACHINE TOOLS'){
    namedMark(face,'HMT','MACHINE TOOLS',.5,height,width*face.length*.93,.134,.069,letters,4.9);
    return;
  }
  word(face,caption,.5,height,Math.min(.026,width*face.length/(caption.length*4.38)),letters,false,.059);
}

function entranceLight(art:SiteArt,face:Wall,t:number,y:number,power=5) {
  const [x,,z]=face.point(t,y,.105);
  art.box(x,z,.09,.065,.023,y,warm,Math.atan2(face.nx,face.nz),'lamp');
  art.glow(x,z,y,2.2,power);
}

function wallYard(art:SiteArt,face:Wall,y:number,t=.5,out=0) {
  const [x,,z]=face.point(t,y,out);
  return yard(art,x,z,Math.atan2(-face.nx,face.nz));
}

function windows(face:Wall,y:number,count:number,rows:number,storey:number,tone=glazing) {
  for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
    const t=(i+.5)/count,lo=y+storey*j,high=lo+storey*.58;
    const lit=(i+2*j)%7===2;
    face.ledge(t-.31/count,t+.31/count,lo-.024,lo-.005,.035,'#d5cbba');
    face.panel(t-.27/count,t+.27/count,lo,high,lit?warm:tone,lit?'lamp':'glass',.022);
    face.panel(t-.014/count,t+.014/count,lo,high,'#a8a89b','solid',.029);
  }
}

type HallStyle={metal:string;roof:string;trim:string;open?:boolean;quiet?:boolean;gable?:boolean};
function hall(art:SiteArt,{p,h}:Part,heading:MapPoint,style:HallStyle) {
  const f=frame(p),y=foundation(art,p),faces=walls(art,p),front=edgeFacing(faces,...heading);
  const count=Math.max(1,Math.min(7,Math.round(front.length/1.35)));
  const door=Math.min(h*.73,1.20);
  art.prism(p,y+h-.04,.045,style.trim,style.roof);
  for(const face of faces){
    const bays=Math.max(1,Math.round(face.length/.57));
    if(face===front&&style.open)face.panel(0,1,y+door,y+h,style.metal,'solid',.001);
    else face.panel(0,1,y-.012,y+h,style.metal,'solid',.001);
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays,low=y+h*.79;
      face.panel(t-.12/bays,t+.12/bays,y+(face===front&&style.open?door:.03),low-.014,style.trim,'solid',.013);
      if(face.length>1.2)face.panel(t-.35/bays,t+.35/bays,low,low+.10,
        !style.quiet&&i%6===1?warm:glazing,!style.quiet&&i%6===1?'lamp':'glass',.017);
    }
  }
  for(let i=0;i<count;i++){
    const t=(i+.5)/count;
    if(style.open){
      front.ledge(t-.5/count,t-.42/count,y,y+door,.052,style.trim);
      front.ledge(t+.42/count,t+.5/count,y,y+door,.052,style.trim);
      front.ledge(t-.42/count,t+.42/count,y+door-.041,y+door+.021,.061,style.trim);
    }else{
      front.ledge(t-.29/count,t+.29/count,y+.032,y+door,.052,style.trim);
      front.panel(t-.254/count,t+.254/count,y+.055,y+door-.035,style.quiet?'#767c70':'#75878a','metal',.064);
      for(let n=1;n<6;n++)front.panel(t-.246/count,t+.246/count,y+door*n/6,y+door*n/6+.011,style.trim,'solid',.068);
    }
    if(!style.quiet&&i%2===0)entranceLight(art,front,t,y+door+.015,style.open?5.8:3.7);
  }
  if(style.gable&&p.length<=10&&f.d>.7){
    const s=yard(art,f.x,f.z,-f.angle);
    gable(art,s,0,0,f.w*.979,f.d*.968,y+h,.11+Math.min(.25,f.d*.04),style.roof,style.metal,.23);
  }else{
    roofEdge(art,p,y+h,style.trim,.048);
    for(const u of [-.25,0,.25]){
      const cross=f.at(u*f.w,0);
      const ends=[f.at(u*f.w,-f.d*.23),f.at(u*f.w,f.d*.23)];
      if(pointInPolygon(...cross,p)&&ends.every(q=>pointInPolygon(...q,p)))
        art.box(...cross,.087,f.d*.46,.029,y+h+.008,style.quiet?'#918a78':'#b3c9c4',f.angle,'glass');
    }
  }
  return {y,front,f,door,count,faces};
}

function office(art:SiteArt,{p,h}:Part,heading:MapPoint,wall:string,trim:string,rows=2) {
  const y=foundation(art,p);
  art.prism(p,y,h,wall,'#aaa99d');
  roofEdge(art,p,y+h,trim,.059);
  const faces=walls(art,p);
  for(const face of faces){
    if(face.length<.44)continue;
    const floor=h/(rows+.72);
    windows(face,y+floor*.52,Math.max(1,Math.round(face.length/.36)),rows,floor);
    face.ledge(0,1,y+h-.13,y+h-.058,.051,trim);
  }
  return {y,front:edgeFacing(faces,...heading),faces};
}

function porch(art:SiteArt,face:Wall,y:number,w:number,accent:string) {
  const s=wallYard(art,face,y,.5,.1);
  s.box(0,.13,w,.48,.075,y+.51,accent);
  s.box(0,.13,w,.46,.048,y+.02,'#a99c89');
  for(const u of [-.43,.43])s.box(u*w,.31,.06,.059,.48,y+.066,accent);
  face.panel(.5-.30*w/face.length,.5+.30*w/face.length,y+.06,y+.48,'#577071','glass',.027);
  entranceLight(art,face,.50,y+.501,5.6);
}

function truck(art:SiteArt,s:Yard,u:number,v:number,color:string,cargo=true) {
  const y=s.grade(u,v)+.021,d=cargo?.60:.38;
  s.box(u,v,.238,d,.052,y+.047,'#505755');
  s.box(u,v+d*.34,.21,.18,.15,y+.079,color);
  s.box(u,v+d*.485,.169,.012,.059,y+.148,'#59767b','glass');
  if(cargo){
    s.box(u,v-.087,.227,.374,.193,y+.088,color);
    for(let i=0;i<4;i++)s.box(u,v-.25+i*.096,.233,.009,.17,y+.099,'#a49c88');
  }
  for(const side of [-1,1])for(const axle of [-.26,.30]){
    const [x,z]=s.at(u+side*.114,v+d*axle);
    art.ellipsoid(x,z,y+.048,.028,.045,.045,'#3d4443',s.angle);
  }
}

function bilingual(face:Wall,y:number,urdu:Sign) {
  const scale=Math.min(.69/urdu.width,.092/urdu.height);
  for(const [row,start,end] of urdu.runs){
    const left=.5+(start-urdu.width/2)*face.textDirection*scale/face.length;
    const right=.5+(end-urdu.width/2)*face.textDirection*scale/face.length;
    const top=y+(urdu.height-row)*scale;
    face.panel(Math.min(left,right),Math.max(left,right),top-scale,top,'#285250','solid',.050);
  }
}

function* zinda(art:SiteArt) {
  const plan=plans.zinda,[main,...sides]=plan.parts;
  if(plan.grounds)art.grade(plan.grounds,.033,'#b1a79b');
  const p=main.p,h=main.h,y=foundation(art,p);
  art.prism(p,y,h,'#e5dfd0','#b9b8a9');
  roofEdge(art,p,y+h,'#426967',.045);
  const face=edgeFacing(walls(art,p),...plan.front), section=wallYard(art,face,y);
  face.ledge(0,1,y+.115,y+.16,.047,'#698783');
  face.ledge(0,1,y+.453,y+.494,.070,'#3e6864');
  face.ledge(0,1,y+.727,y+.763,.093,'#47716b');
  face.ledge(.04,.96,y+.783,y+.998,.045,'#dbd7c8');
  word(face,'KARKHANA ZINDA TILISMATH',.5,y+.843,Math.min(.020,face.length*.0090),'#35635c',false,.049);
  face.ledge(.38,.62,y+1.083,y+1.337,.061,'#f7f1e4');
  facadeMark(face,'ZINDA TILISMATH',.5,y+1.211,face.length*.22,.208,.073,'#23413d');
  if(plan.urduSign)bilingual(face,y+.901,plan.urduSign);
  windows(face,y+.516,7,1,.31,'#796f54');
  windows(face,y+.236,7,1,.26,'#716c59');
  for(let i=0;i<7;i++){
    const t=(i+.5)/7;
    face.ledge(t-.034,t+.037,y+.679,y+.711,.084,'#a0b2a3');
    face.ledge(t-.044,t+.044,y+1.002,y+1.068,.045,'#9eaea4');
  }
  for(const t of [.08,.20,.35,.5,.65,.80,.92]){
    face.ledge(t-.018,t+.02,y+.16,y+.453,.081,'#9cad9c');
    if(t===.5)doorOn(art,face,t,y+.019,.39,.394,'#e1dac9','#557273','round',true);
    else if(t===.20||t===.80)entranceLight(art,face,t,y+.428,4.4);
  }
  section.box(0,.22,1.29,.42,.056,y+.008,'#b8b3a7');
  section.box(0,.105,1.55,.28,.029,y+.462,'#a6bbad');
  yield;
  for(const [i,part] of sides.entries()){
    office(art,part,plan.front,i===2?'#83a2a6':'#dbd4c4',i===2?'#73a4b4':'#8b9e92',1);
  }
  for(const u of [-.85,.84]){
    const [x,z]=section.at(u,.70);
    art.ellipsoid(x,z,art.floor(x,z)+.09,.125,.11,.12,'#6e885f');
  }
}

function turbine(art:SiteArt,s:Yard,u:number,v:number,y:number) {
  s.box(u,v,.66,1.55,.09,y,'#66797c','metal');
  for(const [i,radius] of [.19,.30,.37,.32,.23].entries()){
    const z=v+(i-2)*.27;
    art.taperedRod(s.point(u,z-.16,y+.41),s.point(u,z+.16,y+.41),radius,radius*.80,
      i%2?'#6d8892':'#889ca0',16);
    art.taperedRod(s.point(u,z-.025,y+.41),s.point(u,z+.023,y+.41),radius+.025,radius+.025,'#a4b4ae',16);
  }
  s.box(u,v-.02,.91,.15,.10,y+1.14,'#aa5c45','metal');
  for(const side of [-1,1])s.box(u+side*.43,v-.02,.044,.054,.30,y+.90,'#a9654f','metal');
}

function* bhel(art:SiteArt) {
  const {parts,front}=plans.bhel;
  for(const [i,p] of parts.entries()){
    const shell=hall(art,p,front,{metal:'#a5aaa2',roof:'#c1c0b1',trim:'#d2ccba',open:i===0,gable:i===1});
    if(i===0){
      const {y,front:wall,f}=shell,s=wallYard(art,wall,y);
      sign(wall,'BHEL',y+p.h-.18,'#456c7f','#f2ebd7',.52);
      for(const offset of [-2.1,0,2.15])turbine(art,s,offset,-.92,y+.052);
      const width=Math.min(9,wall.length*.78);
      s.box(0,-1.23,width,.22,.21,y+p.h-.43,'#a75742','metal');
      for(const t of [.19,.4,.59,.80])entranceLight(art,wall,t,y+1.07,8);
      for(const t of [.24,.78]){
        const stage=wallYard(art,wall,y,t,.81);
        truck(art,stage,0,.08,'#a69c82',false);
        art.path([stage.at(-.72,.28),stage.at(.72,.28)],.033,.057,'#cbb383');
      }
      if(pointInPolygon(...f.at(0,0),p.p))equipment(art,f,0,0,1.1,.6,y+p.h+.04,.17);
    }
    yield;
  }
}

function* hmt(art:SiteArt) {
  const {parts,front}=plans.hmt;
  for(const [i,part] of parts.entries()){
    const {y,front:wall,f}=hall(art,part,front,{metal:i%2?'#a59b83':'#a69a81',roof:i%3?'#9b9382':'#9c8c73',
      trim:'#b4a58b',quiet:true,gable:i<3});
    if(i===0){
      sign(wall,'HMT MACHINE TOOLS',y+part.h-.16,'#e6e2d6','#294273',.79);
      const court=wallYard(art,wall,y);
      for(const u of [-1.65,.95]){
        const [x,z]=court.at(u,1.02),base=art.floor(x,z);
        court.box(u,1.02,.17,.19,.31,base,'#8b9080');
        art.box(x,z,.062,.058,.025,base+.313,'#e0bd8e',0,'lamp');
        art.glow(x,z,base+.33,1.36,2.3);
      }
      for(let i=0;i<8;i++){
        const x=(i-3.5)*.54;
        const pt=court.at(x,1.31+(i%3)*.085);
        art.ellipsoid(...pt,art.floor(...pt)+.065,.078+i%2*.031,.067,.086,'#747c5c');
      }
    }
    if(i===2&&f.w>3){
      const [x,z]=f.at(-f.w*.16,0);
      art.cylinder(x,z,.15,.51,y+part.h,'#867f76',10,.112);
    }
    yield;
  }
  // The disused sheds sit among mature trees and patches of scrub.
  for(const [i,pt] of ([[-162.3,-1127.4],[-159.3,-1129.6],[-156.9,-1131.1],[-153.6,-1118.2],
    [-146.7,-1114.9],[-137.3,-1112.4],[-132,-1116.9],[-129.4,-1124.2],
    [-125.4,-1129.1],[-120.8,-1127.1],[-115.3,-1128.1],[-140.3,-1147.4],
    [-136.8,-1143.8],[-132.2,-1141.4],[-130.7,-1146.1],[-126.2,-1140.5]] as MapPoint[]).entries()){
    art.tree(...pt,.53+(i%4)*.095,i%3?'#737d60':'#647a60');
  }
}

function* reddy(art:SiteArt) {
  const {parts,front}=plans.reddy;
  for(const [i,part] of parts.entries()){
    const f=frame(part.p),{y,front:wall}=office(art,part,front,'#d8d8cc','#aebbbb',i===0?3:2);
    if(i===0){
      sign(wall,'DR REDDYS FTO 3',y+part.h-.135,'#626f86');
      porch(art,wall,y,Math.min(wall.length*.46,1.92),'#a8b6b5');
      for(const u of [-.30,-.07,.18,.32])if(pointInPolygon(...f.at(u*f.w,0),part.p)){
        equipment(art,f,u*f.w,0,Math.min(1.22,f.w*.11),Math.min(.64,f.d*.2),y+part.h,.23);
      }
      const loading=wallYard(art,wall,y,.2,.51);
      truck(art,loading,0,.22,'#c3c4bb');
    }else if(i===2){
      const loading=wallYard(art,wall,y,.54,.25);
      loading.box(0,.07,Math.min(1.83,wall.length*.86),.39,.059,y+.44,'#898f9b');
      entranceLight(art,wall,.57,y+.43);
    }
    yield;
  }
}

function milkTank(art:SiteArt,s:Yard,u:number,v:number,r:number) {
  const y=s.grade(u,v)+.075,[x,z]=s.at(u,v);
  art.cylinder(x,z,r,.59,y,'#b4bfb7',16);
  art.dome(x,z,r,.115,y+.59,'#c8c9bc',false);
  for(const t of [.08,.34,.57])art.cylinder(x,z,r+.014,.020,y+t,'#969f96',16);
  s.box(u,v+r,.054,.055,.63,y+.06,'#737e7a','metal');
  for(let i=0;i<7;i++)s.box(u,v+r+.027,.122,.028,.015,y+.103+i*.077,'#acb1a6');
}

// Yard access follows the mapped service lanes. Keep these openings in the
// fence even at a distance, where separate gates and verge trees fade out.
function* dairy(art:SiteArt) {
  const {parts,front}=plans.dairy;
  const [admin,...plant]=parts;
  const {y,front:wall}=office(art,admin,front,'#c9cdc2','#768c92',3);
  sign(wall,'VIJAYA BHAVAN',y+.50,'#d4d6cb','#3f6562');
  porch(art,wall,y,Math.min(1.74,wall.length*.54),'#91a8a4');
  for(const t of [.16,.84])entranceLight(art,wall,t,y+.42);
  const campus:Ring=[[786.45,-315.26],[794.91,-316.83],[803.47,-319.24],[809.2,-319.87],
    [813.85,-313.7],[816.46,-303.08],[806.88,-302],[799.3,-300.21],[798.66,-300.34],
    [786.1,-307.02]];
  // The southern edge follows a service road. Keep the walls behind the curb.
  const fences:Ring[]=[
    [[786.27,-310.27],[786.45,-315.26],[794.91,-316.83],[803.47,-319.24],[809.2,-319.87],
     [813.68,-313.7],[814.24,-310.59],[814.04,-310.42]],
    [[813.59,-309.44],[814.6,-304.25],[814.68,-303.62],[808.85,-302.62],[801.25,-300.97]],
    [[799.99,-300.49],[798.59,-300.68],[786.36,-307.17],[786.31,-309.05]],
  ];
  yield* perimeter(art,fences,'#315b63');
  gate(art,786.29,-309.66,1.54,1.22,'VIJAYA DAIRY','#f1f0e0');
  gate(art,800.62,-300.73,-.36,1.32,'VIJAYA DAIRY','#f1f0e0');
  for(const [i,part] of plant.entries()){
    const large=i===10||i===11;
    const {y,front:face}=hall(art,part,i===0||i===10?[0,1]:i===11?[1,0]:front,
      {metal:i%3?'#d8d6c8':'#bbcfce',roof:i%2?'#bbbdba':'#abbec4',trim:'#719093',quiet:!large});
    if(large||i===0||i===19){
      const size=Math.min(.556,face.length*.6),width=size*.85;
      face.ledge(.5-width/face.length/2,.5+width/face.length/2,y+part.h-size*.73,y+part.h+size*.34,.085,'#ffffff');
      facadeMark(face,'VIJAYA DAIRY',.5,y+part.h-size*.19,width*.94,size,.095,'#145985');
    }
    yield;
  }
  // Cold chain loading court and paired tank farm, away from the service lane.
  art.grade([[790.21,-310.05],[793.14,-310.69],[794.43,-304.17],[792.37,-304.68]],.051,'#c6c1b2');
  art.path([[792.32,-310.92],[792.99,-308.19],[794.79,-306.03]],.58,.067,'#b4ada3');
  const bay=yard(art,791.76,-308.84,-.203);
  for(let j=-2;j<=2;j++){
    bay.box(j*.35,.07,.013,.85,.015,bay.grade(j*.35,0)+.059,'#f7edce');
    if(j<2)truck(art,bay,j*.35+.174,0,j%2?'#f7f6ee':'#92b4c8');
  }
  const tanks=yard(art,811.31,-314.04,-.22);
  art.grade(tanks.rectangle(0,0,3.24,1.59),.066,'#abaea9');
  for(const v of [-.36,.36]){
    for(const x of [-1.08,-.36,.36,1.08])milkTank(art,tanks,x,v,.262);
    art.beam(tanks.point(-1.32,v,.78+tanks.grade(-1.32,v)),tanks.point(1.32,v,.78+tanks.grade(1.32,v)),.044,'#95a1a3');
  }
  art.path([[810.18,-311.94],[809.35,-312.21],[810.03,-313.63]],.26,.076,'#b6b4a7');
  const trees:Ring=[];
  for(const [x,z,n,dx,dz] of [[787,-308.89,11,.31,.165],[787.17,-308.11,9,.34,.17],
    [787.35,-307.19,9,.35,.18],[789.7,-306.45,8,.35,.17],[791.79,-305.22,6,.39,.19],
    [795.1,-315.65,8,.116,.382],[788.2,-314.95,13,.414,-.08],
    [809.9,-317.68,6,.31,.47],[806.83,-304.86,4,.102,.354],[809.01,-308.44,7,.136,.46]]){
    for(let j=0;j<n;j++)trees.push([x+j*dx,z+j*dz]);
  }
  for(const [j,[x,z]] of trees.entries()){
    if(!pointInPolygon(x,z,campus)||parts.some(s=>pointInPolygon(x,z,s.p)))continue;
    art.tree(x,z,.59+(j*7%11)*.038,['#396d49','#698449','#4e7b45'][j%3],false,'canopy');
  }
}

// Saidabad has a long production shed and a separate office at the lane mouth.
// https://www.lords.ac.in/industrial-visit-to-parle-g/
function* parle(art:SiteArt){
  const {parts:[shed,admin],grounds,front}=plans.parle;
  const ring=grounds!;
  art.grade(ring,.051,'#ccc2b1');
  const west:MapPoint=[449.21,524.68],east:MapPoint=[450.06,524.7];
  yield* perimeter(art,[[west,ring[0],...ring.slice(4).reverse(),[452.613,524.94]],[[451.18,524.43],ring[2],east]],'#526b7a');
  art.path([[449.61,524.14],[449.61,524.76],[449.67,525.08]],.416,.068,'#d3cab9');
  art.path([[452.99,524.25],[451.89,524.1],[451.74,525.16]],.465,.073,'#c7bca9');
  const {y,front:f}=hall(art,shed,front,{metal:'#ede3ce',roof:'#9cb2bd',trim:'#4d6a81',gable:true});
  const size=Math.min(f.length*.56,.86);
  f.ledge(.5-size/(2*f.length),.5+size/(2*f.length),y+.676,y+1.076,.084,'#bf212d');
  facadeMark(f,'PARLE',.5,y+.874,size*.94,.376,.095,'#ffffff');
  const {y:low,front:officeFace}=office(art,admin,front,'#e7e6d7','#6f9aaa',1);
  doorOn(art,officeFace,.45,low+.008,.28,.29,'#eee8d5','#426776','round',true);
  entranceLight(art,officeFace,.68,low+.26);
  const parking=yard(art,449.02,524.86);
  for(let i=0;i<2;i++)art.parkVehicle('scooter',...parking.at(i*.136,0),.13,.197,.073);
  for(let i=0;i<6;i++){
    const x=450.136-i*.026,z=527.55+i*.59;
    art.tree(x,z,.461+(i%3)*.061,'#4d7744',false,'canopy');
  }
}

function* mint(art:SiteArt) {
  const {parts,front}=plans.mint;
  const [admin,...shops]=parts,h=admin.h;
  const {y,front:wall}=office(art,admin,front,'#c5a283','#d4b98f',2);
  const s=wallYard(art,wall,y);
  sign(wall,'INDIA GOVERNMENT MINT',y+h*.68,'#795b4a','#eee4ce');
  porch(art,wall,y,Math.min(wall.length*.60,1.88),'#a07151');
  const [x,z]=s.at(-wall.length*.37,-.18);
  art.cylinder(x,z,.28,h+.11,y,'#ad765f',14);
  const flag=s.at(.04,-.76);
  art.cylinder(...flag,.020,.76,y+h,'#d1cec0',7);
  const [flyX,flyZ]=s.at(.31,-.76);
  art.flag([flag[0],y+h+.757,flag[1]],.266,.177,Math.atan2(flyZ-flag[1],flyX-flag[0]),'india');
  art.grade(s.rectangle(0,1.25,wall.length*1.25,2.75),.037,'#bab09d');
  for(const side of [-1,1]){
    for(let i=0;i<2;i++){
      const at=s.at(side*wall.length*.65,1.01+i*.84);
      art.tree(...at,.85+i*.10,'#67856b',true);
      art.uplight(...at,1.86,4);
    }
  }
  yield;
  for(const [i,part] of shops.entries()){
    hall(art,part,front,{metal:'#c3a68d',roof:'#b9b2a5',trim:'#d1b99b',gable:i%3===0});
    if(i%3===2)yield;
  }
}

function rim(art:SiteArt,p:Ring,y:number,water:string) {
  const [x,z]=middle(p);
  const inner:Ring=p.map(([u,v])=>[u*0.977+x*.023,v*.977+z*.023]);
  art.grade(p,.048,'#b7b0a1');
  art.surface(inner.map(([u,v])=>[u,y+.038,v]),water,'glass');
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length];
    art.surface([[a[0],art.floor(...a)+.048,a[1]],[b[0],art.floor(...b)+.048,b[1]],
      [b[0],y+.115,b[1]],[a[0],y+.115,a[1]]],'#a7aaa0');
    art.beam([a[0],y+.115,a[1]],[b[0],y+.115,b[1]],.084,'#9fa8a1');
  }
}

function* nagole(art:SiteArt) {
  const plan=plans.nagole;
  for(const apron of plan.basinAprons??[])art.grade(apron,.061,'#a7a69a');
  const basins=plan.basins??[];
  for(const [i,p] of basins.entries()){
    const f=frame(p),s=yard(art,f.x,f.z,-f.angle);
    // Sample the interior as well as the corners so the flat basin surface
    // clears DEM bumps and the distant water layer beneath it.
    let high=Math.max(art.floor(...middle(p)),...p.map(q=>art.floor(...q)));
    for(let u=-f.w/2;u<f.w/2;u+=2)for(let v=-f.d/2;v<f.d/2;v+=2){
      const pt=s.at(u,v);
      if(pointInPolygon(...pt,p))high=Math.max(high,art.floor(...pt));
    }
    const y=high+.04;
    rim(art,p,y,i<2?'#526e6b':i%3===0?'#526f62':'#5e746f');
    const slots=i===0?2:i===1?7:i>4?9:4;
    for(let j=1;j<slots;j++){
      const u=f.w*(j/slots-.5);
      if(!pointInPolygon(...s.at(u,0),p))continue;
      s.box(u,0,.039,f.d*.88,.050,y+.071,'#a7aca1');
      if(i===1){
        s.box(u,.12,.39,.41,.10,y+.113,'#688686');
        const [x,z]=s.at(u,-f.d*.17);
        for(let k=0;k<3;k++){
          const foam=oval(x+Math.sin(k*2)*.29,z+Math.cos(k*2)*.29,.16+k*.07,.055,12,s.angle);
          art.surface(foam.map(q=>[q[0],y+.041+k*.0003,q[1]]),'#9eb0a5');
        }
      }
    }
    if(i%2===0)yield;
  }
  for(const [i,path] of (plan.paths??[]).entries()){
    art.path(path,.58,.051,'#b6ae9e');
    for(const [j,point] of path.entries())if((j+i)%2===0)poleLight(art,...point,.63);
  }
  for(const [i,part] of plan.parts.entries()){
    const {y,front}=office(art,part,plan.front,'#d1ccbc','#90a6a4',1);
    if(i===0)sign(front,'NAGOLE STP',y+part.h-.09,'#6c8985');
    entranceLight(art,front,.5,y+part.h*.74);
  }
}

function* dukes(art:SiteArt) {
  const {parts,front}=plans.dukes;
  for(const [i,part] of parts.entries()){
    const {y,front:wall}=hall(art,part,front,{metal:i>1?'#b8ae9a':'#c2bbb0',
      roof:i===0?'#a1a6a1':'#b7ac99',trim:'#bfc2b3',open:i===0,gable:i===1});
    if(i===0){
      sign(wall,'DUKES',y+part.h-.14,'#9a604e','#f0d6a6',.56);
      const s=wallYard(art,wall,y,.5,.27);
      for(const u of [-.51,.49]){
        truck(art,s,u,.34,u>0?'#bd9d67':'#a86152');
        s.box(u+.17,.19,.032,.55,.011,s.grade(u,.19)+.038,'#d8c39d');
      }
      entranceLight(art,wall,.50,y+.62,5);
    }
    yield;
  }
}

function airDome(art:SiteArt,[x,z,w,d]:Frame) {
  const s=yard(art,x,z),y=s.grade(0,0)+.063;
  const rib=(v:number)=>Array.from({length:19},(_,i)=>{
    const a=i*Math.PI/18;
    return s.point(Math.cos(a)*w/2,v,y+Math.sin(a)*w*.365);
  });
  const rows=Array.from({length:12},(_,i)=>rib((i/11-.5)*d));
  for(let i=1;i<rows.length;i++)for(let j=1;j<rows[i].length;j++){
    const a=rows[i-1],b=rows[i];
    art.surface([a[j-1],a[j],b[j],b[j-1]],i%2?'#c7c9bf':'#b7c1b9');
    art.beam(b[j-1],b[j],.031,'#e0dfce');
  }
  art.surface([...rows[0]].reverse(),'#a7b1ad');
  art.surface(rows.at(-1)!.map(([a,b,c])=>[a,b,c+.012]),'#718484');
  art.glow(x,z+d*.48,y+.78,2.6,5.5);
  art.box(x,z+d*.50,.26,.037,.060,y+.73,warm,0,'lamp');
}

function* gmr(art:SiteArt) {
  // RGIA pavement owns the maintenance apron and its stand markings.
  const {parts,front,dome}=plans.gmr;
  for(const [i,part] of parts.entries()){
    const {y,front:wall}=hall(art,part,front,{metal:'#c7cdca',roof:'#b9bfbb',trim:'#d9dcd4',open:i===0});
    if(i===0){
      const width=Math.min(2.58,wall.length*.65);
      wall.ledge(.5-width/(2*wall.length),.5+width/(2*wall.length),y+part.h-.63,y+part.h+.26,.073,'#eff2ea');
      facadeMark(wall,'GMR AERO TECHNIC LIMITED',.5,y+part.h-.18,width*.91,.784,.082,'#184c7b');
      const apron=yard(art,-155.2,1900.68);
      for(const [n,u] of [-9.1,-3.75,3.52,10.58].entries()){
        const [x,z]=apron.at(u,0),base=art.floor(x,z)+.094;
        if(n!==0)truck(art,apron,u,.31,'#d1ae73',false);
        art.glow(x,z,base+.59,2.14,4.1);
      }
    }else if(i===1)sign(wall,'AERO TECHNIC',y+part.h-.18,'#a9b7b9','#3e5962');
    yield;
  }
  if(dome)airDome(art,dome);
}

export const industrialLandmarkBuilders:Record<IndustrialLandmarkKey,(art:SiteArt)=>Generator> = {
  'industrial:rail':buildLallagudaWorkshop,'industrial:zinda':zinda,'industrial:bhel':bhel,'industrial:hmt':hmt,
  'industrial:reddy':reddy,'industrial:dairy':dairy,'industrial:parle':parle,'industrial:mint':mint,'industrial:nagole':nagole,
  'industrial:dukes':dukes,'industrial:gmr':gmr,
};

