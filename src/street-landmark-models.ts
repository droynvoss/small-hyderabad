import { boundaryPier, gardenIron, ironBoundary } from './landmark-boundary-kit';
import { clock, flutedColumn, yard } from './heritage-district-kit';
import { edgeFacing, roofEdge, walls, word, type Wall } from './hitec-facade';
import { frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { errumApproach, errumDrives, errumEnclosure, errumOffice, errumOfficeHeight, errumOutline, healthMuseumFootprints, healthPaths,
  shalibandaAdjoining, shalibandaGate } from './street-landmark-layout';
import type { MapPoint } from './transit-data';

const ivory='#d4cbbb', light='#e0d7c5', recess='#59625e', plaster='#bdb29d';

function raisedFloor(art:SiteArt,outline:Ring,level:number,sides:string,top:string) {
  const bottom=Math.min(level-.03,...outline.map(p=>art.floor(...p)))-.035;
  art.prism(outline,bottom,level-bottom,sides,top);
}

function archPanel(art:SiteArt,face:Wall,t:number,y:number,width:number,height:number,color:string,depth:number,pointed=false) {
  const profile:Point3[]=[face.point(t-width/(2*face.length),y,depth),face.point(t+width/(2*face.length),y,depth)];
  const spring=pointed?.57:.69;
  for(let i=0;i<=10;i++){
    const a=i*Math.PI/10;
    const rise=pointed?1-Math.abs(Math.cos(a))**1.47:Math.sin(a);
    profile.push(face.point(t+Math.cos(a)*width/(2*face.length),y+height*(spring+(1-spring)*rise),depth));
  }
  art.surface(profile,color);
}

function plainGlass(face:Wall,t:number,y:number,width:number,height:number) {
  const half=width/(2*face.length);
  face.panel(t-half,t+half,y,y+height,'#656e69','glass',.030);
  face.panel(t-.013/face.length,t+.013/face.length,y,y+height,light,'solid',.040);
  face.ledge(t-half-.025,t+half+.025,y-.033,y+.016,.069,light);
}

function* masonryRuns(art:SiteArt,runs:Ring[],height:number,color:string,cap:string) {
  for(const line of runs)for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1];
    const length=Math.hypot(dx,dz),count=Math.max(1,Math.ceil(length/.56));
    const q=yard(art,...a,Math.atan2(dz,dx));
    for(let j=0;j<count;j++){
      const u=(j+.5)*length/count;
      const left=q.grade(j*length/count,0),right=q.grade((j+1)*length/count,0);
      const base=Math.min(left,right)-.041,top=Math.max(left,right)+height;
      q.box(u,0,length/count+.012,.14,top-base,base,color);
      q.box(u,0,length/count+.019,.181,.046,top,cap);
    }
    yield;
  }
}

function* errumFacade(art:SiteArt,outline:Ring,floor:number) {
  for(const face of walls(art,outline)){
    if(face.length<.29)continue;
    for(const y of [.09,.87,1.69,1.82])face.ledge(0,1,floor+y,floor+y+.065,.058,light);
    const bays=Math.max(1,Math.round(face.length/.56));
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays;
      if(face.length>.42){
        archPanel(art,face,t,floor+.23,.31,.53,light,.016);
        archPanel(art,face,t,floor+.27,.23,.43,recess,.028);
        plainGlass(face,t,floor+1.065,.246,.39);
      }
      const pilaster=t-.43/bays,half=.036/face.length;
      face.ledge(pilaster-half,pilaster+half,floor+.12,floor+1.69,.075,ivory);
    }
    yield;
  }
}

export function* roadsAndBuildingsOffice(art:SiteArt) {
  const f=frame(errumOffice),y=art.floor(f.x,f.z)+.085;
  raisedFloor(art,errumOffice,y,'#aaa79b','#bcb5a6');
  art.prism(errumOffice,y,errumOfficeHeight,'#bebcaf','#a6a498');
  const faces=walls(art,errumOffice),entry=edgeFacing(faces,1,-.19);
  for(const face of faces){
    for(let storey=0;storey<7;storey++){
      const base=y+storey*.346;
      face.ledge(0,1,base+.038,base+.102,.070,'#d1cdbe');
      const bays=Math.max(3,Math.round(face.length/.46));
      for(let i=0;i<bays;i++){
        const left=(i+.13)/bays,right=(i+.83)/bays;
        if(face===entry&&storey<2&&right>.38&&left<.63)continue;
        face.panel(left,right,base+.124,base+.276,storey===0?'#777d70':'#667677','glass',.036);
        face.ledge(right,right+.032,base+.117,base+.285,.048,'#c5c2b2');
      }
    }
    face.ledge(0,1,y+errumOfficeHeight-.054,y+errumOfficeHeight+.050,.073,'#c6c2b3');
    yield;
  }
  entry.ledge(.388,.612,y+.031,y+.603,.052,'#a89e89');
  entry.panel(.423,.578,y+.11,y+.501,'#52605e','glass',.066);
  for(const t of [.413,.498,.584]){
    entry.ledge(t-.004,t+.004,y+.088,y+.515,.078,'#ad9270');
  }
  entry.ledge(.365,.635,y+.55,y+.645,.35,'#d0c6b4');
  word(entry,'ROADS AND BUILDINGS',.50,y+.598,.022,'#4f5956',false,.365);
  for(const t of [.39,.61]){
    const [x,,z]=entry.point(t,y,.27);
    art.box(x,z,.10,.10,.51,y+.043,'#c6bca9',f.angle);
  }
  const [sx,,sz]=entry.point(.50,y,.21);
  const stairs=yard(art,sx,sz,Math.atan2(entry.nz,entry.nx));
  for(let i=0;i<3;i++){
    const u=.15-i*.10;
    const top=Math.max(y-.016+i*.032,stairs.grade(u,0)+.032);
    raisedFloor(art,stairs.rectangle(u,0,.12,1.01),top,'#aca695','#c1b8a9');
  }
  const roof=yard(art,f.x,f.z,-f.angle),top=y+errumOfficeHeight;
  roof.box(0,0,f.w*.52,f.d*.29,.102,top,'#bcb8aa');
  roof.box(f.w*.3,f.d*.20,.35,.41,.180,top,'#a29d8e');
  for(const side of [-1,1])for(let i=0;i<7;i++)
    roof.box(-f.w*.30+i*f.w*.096,side*f.d*.31,.145,.14,.068,top,'#97998f');
}

export function* errumManzil(art:SiteArt) {
  const landing:MapPoint=[-110.55,-161.90];
  const floor=Math.max(art.floor(...landing),...errumOutline.map(p=>art.floor(...p)))+.12;
  raisedFloor(art,errumOutline,floor,'#a58d7e','#d1c5b1');
  art.prism(errumOutline,floor,1.81,'#c6bdac','#9e9a8d');
  roofEdge(art,errumOutline,floor+1.835,ivory,.086);
  yield* errumFacade(art,errumOutline,floor);
  for(const [x,z,turn,w,d] of [[-111.45,-164.72,-.19,4.18,.74],[-109.16,-162.57,1.39,3.84,.76],
    [-111.86,-157.94,-.18,4.43,1.04],[-108.58,-165.49,1.39,2.45,.72],[-107.71,-157.36,1.39,1.15,.83]]){
    const roof=yard(art,x,z,turn);
    roof.box(0,0,w,d,.041,floor+1.81,'#aba697');
    for(const s of [-1,1])roof.box(0,s*d*.44,w,.039,.047,floor+1.851,'#bdb3a1');
    roof.box(-w*.24,0,.16,.23,.138,floor+1.852,'#929084');
  }

  for(const drive of errumDrives){
    art.path(drive,.56,.068,'#929189');
    yield;
  }
  art.path(errumApproach,.48,.089,'#bcb2a0');
  const stair=yard(art,...landing,-.19);
  const low=stair.grade(-1.23,0)+.118,high=Math.max(low+.28,floor+.14);
  for(let i=0;i<13;i++){
    const u=-1.18+i*.089,center=stair.at(u,0);
    const top=low+(high-low)*(i+1)/13;
    raisedFloor(art,stair.rectangle(u,0,.104,1.18),Math.max(top,art.floor(...center)+.10),'#9d8776','#c7b6a4');
  }
  for(const side of [-1,1]){
    art.beam(stair.point(-1.23,side*.635,low+.20),stair.point(-.07,side*.635,high+.20),.044,'#62635a');
    for(let i=0;i<=5;i++){
      const u=-1.23+i*.229,level=low+(high-low)*i/5;
      stair.box(u,side*.638,.058,.070,.20,level,'#78766e');
    }
  }

  // The entrance sits between projecting wings. Keep the three arches above the stair legible.
  const porch=yard(art,-110.16,-161.98,1.37);
  const porchPlan=porch.rectangle(0,.10,1.86,.63),front=edgeFacing(walls(art,porchPlan),-.98,.18);
  raisedFloor(art,porchPlan,high+.02,'#b09d8b','#c6b5a1');
  for(const u of [-.80,-.30,.27,.80])flutedColumn(art,...porch.at(u,.39),high+.01,.68,.057,light);
  for(const t of [.22,.50,.78]){
    archPanel(art,front,t,high+.08,.46,.54,light,-.018);
    archPanel(art,front,t,high+.12,.35,.45,recess,-.013);
    for(let bar=-2;bar<=2;bar++){
      const centre=t+bar*.037/front.length;
      front.panel(centre-.008/front.length,centre+.008/front.length,high+.13,high+.48,'#777b73','metal',.005);
    }
  }
  porch.box(0,.13,1.97,.65,.11,high+.70,light);
  porch.box(0,.34,1.89,.14,.046,high+1.012,light);
  for(let i=0;i<20;i++)porch.box(-.88+i*.093,.36,.023,.041,.25,high+.775,'#bdbeb1');
  for(const u of [-.81,.81]){
    flutedColumn(art,...porch.at(u,.25),high+.80,.67,.043,light);
    art.dome(...porch.at(u,.075),.081,.14,floor+1.82,'#c5bfac',false);
  }
  front.ledge(.11,.89,floor+1.78,floor+1.87,.11,light);
  archPanel(art,front,.5,floor+1.85,.68,.26,light,.066);

  const forecourt=oval(-112.03,-161.86,.61,.72,16,.19);
  art.grade(forecourt,.097,'#8a9273');
  art.path([...forecourt,forecourt[0]],.045,.107,'#c0b29b');
  for(const [i,[x,z]] of ([[-112.54,-162.18],[-112.47,-161.63],[-112.22,-162.47],[-112.18,-161.24]] as Ring).entries())
    art.rock(x,z,.133+(i%2)*.034,.146,art.floor(x,z)+.085,'#788466',i*.43,'canopy');
  for(const [i,[x,z]] of ([[-106.18,-164.24],[-106.12,-160.01],[-105.08,-160.65],[-106.56,-157.89],
    [-110.91,-155.94],[-115.38,-155.79],[-114.82,-168.48],[-111.36,-168.73]] as Ring).entries())
    art.tree(x,z,.74+i%3*.136,['#6d7b5f','#788263','#62745a'][i%3]);
  yield* masonryRuns(art,errumEnclosure,.29,'#aa9c8a','#c6b7a3');
  for(const run of errumEnclosure)for(const p of [run[0],run.at(-1)!])boundaryPier(art,p,.15,.42,plaster,light);
}

export function* healthMuseum(art:SiteArt) {
  const floor=art.floor(42.20,62.31)+.155;
  for(const [i,outline] of healthMuseumFootprints.entries()){
    const main=i===1,h=main?1.34:.83;
    raisedFloor(art,outline,floor,'#a89985','#cbb8a7');
    art.prism(outline,floor,h,main?'#d2b8ac':'#cdb5a8','#aaa89a');
    roofEdge(art,outline,floor+h,main?'#d3c0b1':'#c2aa9d',.088);
    for(const face of walls(art,outline)){
      face.ledge(0,1,floor+h-.12,floor+h-.058,.058,'#c4a99b');
      if(main||face.length<.62)continue;
      const bays=Math.max(1,Math.round(face.length/.54));
      for(let j=0;j<bays;j++){
        const t=(j+.5)/bays;
        archPanel(art,face,t,floor+.21,.29,.38,'#ddc2b5',.027,true);
        archPanel(art,face,t,floor+.23,.193,.295,'#6f7167',.044,true);
      }
    }
    yield;
  }
  const front=edgeFacing(walls(art,healthMuseumFootprints[1]),0,1);
  archPanel(art,front,.5,floor+.10,.89,1.10,'#b99a8d',.018,true);
  archPanel(art,front,.5,floor+.11,.79,1.011,'#e0c2b4',.034,true);
  front.panel(.34,.66,floor+.094,floor+.56,'#4c544e','glass',.047);
  for(const t of [.34,.50,.66])front.ledge(t-.012,t+.012,floor+.093,floor+.572,.062,'#aca994');
  front.ledge(.34,.66,floor+.361,floor+.38,.069,'#aaa690');
  front.ledge(.225,.775,floor+.57,floor+.698,.075,'#537987');
  word(front,'HEALTH MUSEUM',.5,floor+.622,.013,'#e5ddd1',false,.085);
  // The survivor above the entrance is a gilded medallion flanked by animals.
  const crestY=floor+.823;
  const shield=Array.from({length:18},(_,i)=>{
    const a=i*Math.PI/9;
    return front.point(.50+.047*Math.cos(a),crestY+.069*Math.sin(a),.066);
  });
  art.surface(shield,'#bd9a50');
  for(const side of [-1,1]){
    const p=front.point(.50+side*.089,crestY-.023,.072);
    art.ellipsoid(p[0],p[2],p[1],.041,.022,.019,'#b99754');
    art.beam(front.point(.50+side*.058,crestY+.001,.078),front.point(.50+side*.060,crestY+.044,.079),.023,'#d1ae65');
    art.beam(front.point(.50+side*.109,crestY-.015,.078),front.point(.50+side*.137,crestY+.032,.079),.012,'#ae8f4e');
  }
  for(const path of healthPaths)art.path(path,.30,.066,'#c1b3a0');
  const gate=yard(art,42.19,62.58,.016);
  for(let i=0;i<4;i++){
    const level=floor+.08-i*.031;
    raisedFloor(art,gate.rectangle(0,i*.076,.68,.086),level,'#a99485','#c4b7a7');
  }
  yield* ironBoundary(art,[[gate.at(-.46,.155),gate.at(-.28,.155)],
    [gate.at(.28,.155),gate.at(.46,.155)]],{...gardenIron,plinth:.028,height:.233,postPitch:.30,picketPitch:.048});
  for(const s of [-1,1]){
    const p=gate.at(s*.39,.07),y=art.floor(...p);
    art.profile(...p,y+.05,[[.047,0],[.048,.070],[.098,.076],[.126,.13],[.114,.15]],'#a47664',12);
    art.rock(...p,.091,.09,y+.166,'#71816a');
  }
}

export function* shalibandaClockTower(art:SiteArt) {
  const s=yard(art,...shalibandaGate,1.24),y=s.grade(0,0)+.125;
  const trim='#c3b8a4',stone='#9d9485',depth=.55;
  const approach:Ring=[[33.48,613.96],[33.03,614.18],shalibandaGate,[32.31,614.77],[31.92,615.02]];
  art.path(approach,.23,.114,'#aba08b');
  for(const side of [-1,1]){
    const foot=s.at(side*.42,0),base=s.grade(side*.42,0)-.055;
    s.box(side*.42,0,.25,depth,.66+y-base,base,stone);
    s.box(side*.44,.015,.28,depth+.058,.10,y+.035,trim);
    s.box(side*.43,0,.29,depth+.065,.044,y+.57,trim);
    art.rock(...foot,.071,.059,base+.12,'#ada18e');
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
    for(const sign of [-1,1]){
      const p=(angle:number,r:number)=>s.point(Math.cos(angle)*r,sign*depth/2,y+.36+Math.sin(angle)*r*.67);
      art.surface([p(a,.293),p(b,.293),p(b,.54),p(a,.54)],i%3===0?'#b6a995':stone);
      if(sign<0||i<2||i>4)art.surface([p(a,.295),p(b,.295),p(b,.334),p(a,.334)],trim);
    }
    art.surface([s.point(.294*Math.cos(a),-depth/2,y+.36+.197*Math.sin(a)),
      s.point(.294*Math.cos(b),-depth/2,y+.36+.197*Math.sin(b)),
      s.point(.294*Math.cos(b),depth/2,y+.36+.197*Math.sin(b)),
      s.point(.294*Math.cos(a),depth/2,y+.36+.197*Math.sin(a))], '#a29785');
  }
  const plinth=s.rectangle(0,0,.92,.62);
  art.prism(plinth,y+.70,.215,trim,'#b5a991');
  roofEdge(art,plinth,y+.876,'#d4c8b3',.073);
  const clockStage=s.rectangle(0,0,.72,.65);
  art.prism(clockStage,y+.904,.68,'#bcb19c','#a69a84');
  const faces=walls(art,clockStage);
  for(const [i,face] of faces.entries()){
    face.ledge(.03,.97,y+.935,y+.981,.054,trim);
    face.ledge(.03,.97,y+1.49,y+1.54,.041,trim);
    for(const t of [.14,.86])for(let j=0;j<5;j++){
      const h=y+1.014+j*.092;
      const p=face.point(t,h,.047);
      art.surface([p,face.point(t-.059,h+.033,.046),face.point(t,h+.069,.046),face.point(t+.059,h+.033,.046)],'#a1927e');
    }
    if(i%2===0)clock(art,face,.50,y+1.236,.175,.057);
    else archPanel(art,face,.5,y+1.043,.25,.392,'#77766a',.028,true);
  }
  s.box(0,0,.84,.75,.066,y+1.567,trim);
  const cupola=s.rectangle(0,0,.52,.46);
  art.prism(cupola,y+1.63,.30,trim,'#a79d88');
  for(const face of walls(art,cupola))for(const t of [.275,.50,.725])
    archPanel(art,face,t,y+1.668,.078,.184,'#696b61',.02,true);
  art.dome(...s.at(0,0),.292,.24,y+1.926,'#827d6f',false);
  art.cylinder(...s.at(0,0),.028,.115,y+2.12,'#948772',8,.009);
  yield;

  const shopBase=art.floor(...middle(shalibandaAdjoining))+.11;
  raisedFloor(art,shalibandaAdjoining,shopBase,'#a2917e','#a79987');
  art.prism(shalibandaAdjoining,shopBase,.89,'#bcaf99','#9a9688');
  const shop=edgeFacing(walls(art,shalibandaAdjoining),1,-1);
  shop.panel(.12,.88,shopBase+.04,shopBase+.57,'#85776b','metal',.037);
  for(let i=0;i<8;i++)shop.ledge(.12,.88,shopBase+.067+i*.058,shopBase+.076+i*.058,.061,'#a09684');
  shop.ledge(.05,.94,shopBase+.593,shopBase+.647,.163,'#7a9080');
  shop.ledge(.05,.94,shopBase+.80,shopBase+.88,.052,'#cec1a7');
}
