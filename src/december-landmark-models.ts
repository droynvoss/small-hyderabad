import { buildSahifa } from './heritage-ground-models';
import { pointInPolygon } from './geo.mjs';
import { doorOn, flutedColumn, gable, yard, wideSteps } from './heritage-district-kit';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { DecemberLandmarkKey } from './december-landmark-places';
import {
  hathiOpening, hathiPrecinct, krishnaParkBoundary, krishnaParkEntry, mehdipatnamEntry, mehdipatnamMarket,
  nanakramgudaEntry, nanakramgudaTemple, rangGarden, shyamEntry, shyamTemple,
  thammidikuntaBoundary, thammidikuntaCrossing, thammidikuntaEntry, thammidikuntaGarden, thammidikuntaIsland,
  thammidikuntaMainBank, thammidikuntaMainWater, thammidikuntaWalk,
} from './december-landmark-layout';

const paving='#b4ac97',darkStone='#857b68',cream='#e4d9c3',iron='#515c58',grass='#748858';
const close=(ring:Ring):Ring=>[...ring,ring[0]];
const lerp=([x,z]:MapPoint,[u,v]:MapPoint,t:number):MapPoint=>[x+(u-x)*t,z+(v-z)*t];

function fenceSection(art:SiteArt,a:MapPoint,b:MapPoint,masonry:boolean) {
  const count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/(masonry?.73:1.03)));
  const at=(t:number,height:number):Point3=>{
    const [x,z]=lerp(a,b,t);
    return [x,art.floor(x,z)+height,z];
  };
  for(let i=0;i<count;i++){
    const t=i/count,u=(i+1)/count;
    const plinth=masonry?.24:.093;
    const [ax,ay,az]=at(t,0),[bx,by,bz]=at(u,0);
    const n=Math.hypot(bx-ax,bz-az);
    const dx=(bz-az)/n*.035,dz=(ax-bx)/n*.035;
    const point=(p:number,h:number,side:number):Point3=>p===0?[ax+dx*side,ay+h,az+dz*side]:[bx+dx*side,by+h,bz+dz*side];
    for(const side of [-1,1])art.surface([point(0,-.025,side),point(1,-.025,side),point(1,plinth,side),point(0,plinth,side)],darkStone);
    art.surface([point(0,plinth,-1),point(1,plinth,-1),point(1,plinth,1),point(0,plinth,1)],'#ae9d82');
    if(!masonry){
      art.beam(at(t,.221),at(u,.221),.017,iron);
      for(let j=0;j<6;j++){
        const q=t+(u-t)*j/6;
        art.beam(at(q,.093),at(q,.229),j===0?.027:.011,iron);
      }
    }
  }
}

function perimeter(art:SiteArt,ring:Ring,masonry:boolean,gate?:{point:MapPoint;width:number}) {
  const opening:MapPoint[]=[];
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    if(length<.005)continue;
    if(!gate){
      fenceSection(art,a,b,masonry);
      continue;
    }
    const x=gate.point[0]-a[0],z=gate.point[1]-a[1];
    const along=(x*dx+z*dz)/length;
    const distance=(x*dz-z*dx)/length;
    const radius=gate.width*.5;
    const gap=Math.sqrt(Math.max(0,radius*radius-distance*distance));
    const start=Math.max(0,along-gap),end=Math.min(length,along+gap);
    if(end<=start){
      fenceSection(art,a,b,masonry);
      continue;
    }
    if(start>.008){
      const p=lerp(a,b,start/length);
      fenceSection(art,a,p,masonry);
      opening.push(p);
    }
    if(end<length-.008){
      const p=lerp(a,b,end/length);
      fenceSection(art,p,b,masonry);
      opening.push(p);
    }
  }
  if(opening.length===2)return opening as [MapPoint,MapPoint];
}

function pierGate(art:SiteArt,opening:[MapPoint,MapPoint],height:number,color:string,sign?:string) {
  const [a,b]=opening;
  const turn=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const crowns=opening.map(([x,z]):Point3=>{
    const y=art.floor(x,z),r=height*.27;
    art.box(x,z,r,r,height,y,color,-turn);
    art.box(x,z,r*1.34,r*1.34,height*.12,y+height,'#ded0b7',-turn);
    return [x,y+height*.86,z];
  });
  if(sign){
    const [x,z]=lerp(a,b,.5),y=(crowns[0][1]+crowns[1][1])*.5;
    const s=yard(art,x,z,turn);
    const w=Math.hypot(b[0]-a[0],b[1]-a[1])+.11;
    s.box(0,0,w,.13,.106,y-.053,'#4e605c');
    word(edgeFacing(walls(art,s.rectangle(0,0,w,.13)),-Math.sin(turn),Math.cos(turn)),sign,.5,y-.026,.021,'#fbe5b1',false,.017,'lamp');
    art.glow(x,z,y-.095,1.1,2);
  }
}

function parkPavilion(art:SiteArt,[x,z]:MapPoint,turn:number,width=.8) {
  const s=yard(art,x,z,turn),y=s.grade(0,0);
  s.box(0,0,width+.16,.76,.09,y-.025,paving);
  for(const u of [-width*.39,width*.39])for(const v of [-.26,.26])
    s.box(u,v,.052,.055,.34,y+.05,'#776753');
  s.box(0,.24,width*.76,.11,.08,y+.095,'#9f8c70');
  gable(art,s,0,0,width+.12,.71,y+.385,.16,'#936e53','#835f4d',.18);
  art.glow(x,z,y+.32,1.45,5.7);
}

function* buildThammidikunta(art:SiteArt) {
  const entry=thammidikuntaEntry[1];
  const opening=perimeter(art,thammidikuntaBoundary,false,{point:entry,width:1.45});
  if(opening)pierGate(art,opening,.46,'#9b8d70','THAMMIDIKUNTA');
  art.grade(thammidikuntaMainBank,.023,'#a09b7d',[thammidikuntaMainWater]);
  art.grade(thammidikuntaIsland,.067,'#84935d');
  art.path(close(thammidikuntaIsland),.29,.078,'#a9a395');
  art.grade(thammidikuntaGarden,.037,'#8b9f62');
  art.path(close(thammidikuntaGarden),.42,.056,'#c1ae91');
  const loop=close(thammidikuntaWalk);
  art.path(loop,.84,.064,'#b4a289');
  art.path(thammidikuntaCrossing,.62,.065,'#b4a891');
  art.path(thammidikuntaEntry,.91,.072,'#c1ac91');
  for(const [index,a] of thammidikuntaWalk.entries()){
    const b=loop[index+1],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const count=Math.max(1,Math.ceil(length/4.7));
    for(let j=0;j<count;j++){
      const [x,z]=lerp(a,b,(j+.44)/count);
      const ox=x+(b[1]-a[1])*.57/length,oz=z-(b[0]-a[0])*.57/length;
      if(!pointInPolygon(ox,oz,thammidikuntaBoundary)||Math.hypot(ox-entry[0],oz-entry[1])<1.05)continue;
      poleLight(art,ox,oz,.45);
      if(index%2===0)art.tree(ox,oz,.47+index%4*.069,index%3?'#738c58':'#627f53');
    }
    if(index%5===0)yield;
  }
  // The southwest garden has a circular forecourt beside patterned planting beds.
  const [west,north,east,south]=thammidikuntaGarden.reduce(([w,n,e,s],[x,z])=>
    [Math.min(w,x),Math.min(n,z),Math.max(e,x),Math.max(s,z)],[Infinity,Infinity,-Infinity,-Infinity]);
  const x=(west+east)/2,z=(north+south)/2;
  for(const [i,[u,v,rx,rz]] of [[-.48,-1.47,.67,.50],[.89,-.85,.55,.73],[-.58,.35,.57,.62],[.80,1.28,.40,.71]].entries()){
    const bed=oval(x+u,z+v,rx,rz,21,.4*i);
    if(!bed.every(([x,z])=>pointInPolygon(x,z,thammidikuntaGarden)))continue;
    art.grade(bed,.061,i%2?'#a48763':'#8a9465');
    art.path(close(bed),.063,.074,'#c6b49a');
    for(const [j,[a,b]] of bed.entries())if(j%3===0)art.ellipsoid(a,b,art.floor(a,b)+.12,.10,.067,.11,
      ['#a87057','#d3a76b','#789459'][i%3]);
  }
  parkPavilion(art,[x+.36,z+1.87],.62,.73);
  const island=thammidikuntaIsland;
  const cx=island.reduce((sum,[u])=>sum+u,0)/island.length,cz=island.reduce((sum,[,v])=>sum+v,0)/island.length;
  for(const [u,v] of [[-.58,-.37],[.43,-.46],[.72,.29],[-.51,.41]])art.tree(cx+u,cz+v,.44,'#708656');
  yield;
}

function* buildRangMahal(art:SiteArt) {
  const opening=perimeter(art,rangGarden,true,{point:[224.168,247.144],width:1.18});
  if(opening)pierGate(art,opening,.29,'#9d8d75');
  const s=yard(art,225.28,248.67,.058),y=s.grade(0,0),base='#e3d9c5',trim='#f2ead8',shade='#a99a82';
  art.path([[222.304,246.794],[224.168,247.144],[225.23,247.42],s.at(0,0)],.63,.054,paving);
  art.grade(rangGarden,.023,'#a89c7f');
  art.path([s.at(0,-1.45),s.at(0,1.13),[225.64,252.46],[226.64,253.57]],.48,.057,'#c5b39a');
  const width=3.07,depth=.51,pass=.67,apex=.69;
  const cut=(t:number):[number,number]=>{
    const angle=Math.PI*t,scallop=1+.043*Math.cos(angle*10);
    return [Math.cos(angle)*pass*.5*scallop,y+.42+Math.sin(angle)*(.27)*scallop];
  };
  for(const side of [-1,1]){
    s.box(side*.492,0,.318,depth,.84,y-.022,base,'lime-plaster');
    for(const face of [-1,1]){
      const v=face*depth*.485;
      const shell=s.rectangle(side*1.115,face*.19,.89,.12);
      s.box(side*1.12,face*.145,.91,.10,.56,y+.015,'#ada18d');
      s.box(side*1.106,face*.115,.92,.28,.10,y+.56,base);
      const visible=edgeFacing(walls(art,shell),-Math.sin(s.turn)*face,Math.cos(s.turn)*face);
      for(const t of [.17,.49,.82]) doorOn(art,visible,t,y+.052,.245,.495,trim,'#80735c','scallop',true);
      for(const u of [.71,1.02,1.34,1.55])flutedColumn(art,...s.at(side*u,v),y+.045,.522,.032,base,trim);
      for(const u of [.388,.59])flutedColumn(art,...s.at(side*u,face*.33),y+.045,.416,.032,base,trim);
      const niching=edgeFacing(walls(art,s.rectangle(side*.49,0,.32,.525)),-Math.sin(s.turn)*face,Math.cos(s.turn)*face);
      doorOn(art,niching,.5,y+.059,.207,.38,trim,shade,'scallop');
      s.box(side*.48,face*.272,.15,.02,.033,y+.64,'#746753');
    }
  }
  for(let i=0;i<42;i++){
    const a=cut(i/42),b=cut((i+1)/42);
    for(const face of [-1,1]){
      const v=face*depth*.5;
      art.surface([s.point(a[0],v,a[1]),s.point(b[0],v,b[1]),s.point(b[0],v,y+.845),s.point(a[0],v,y+.845)],base,'lime-plaster');
      art.surface([s.point(a[0],v+face*.012,a[1]),s.point(b[0],v+face*.012,b[1]),
        s.point(b[0]*1.065,v+face*.012,b[1]+.044),s.point(a[0]*1.065,v+face*.012,a[1]+.044)],trim);
    }
    art.surface([s.point(a[0],-depth/2,a[1]),s.point(a[0],depth/2,a[1]),s.point(b[0],depth/2,b[1]),s.point(b[0],-depth/2,b[1])],'#beb29b');
  }
  for(const [u,w,roof] of [[0,1.32,.845],[-1.11,.93,.615],[1.11,.93,.615]]){
    s.box(u,0,w+.09,.66,.041,y+roof,trim);
    s.box(u,0,w+.02,.59,.053,y+roof+.041,base);
    for(const side of [-1,1]){
      for(let t=-w/2+.026;t<w/2;t+=.058){
        s.box(u+t,side*.283,.022,.039,.086,y+roof+.087,trim);
        s.box(u+t,side*.314,.024,.139,.038,y+roof-.015,'#746554');
      }
      s.box(u,side*.283,w+.032,.055,.028,y+roof+.17,trim);
    }
  }
  s.box(0,0,width,.69,.04,y-.024,'#baa88d');
  art.glow(...s.at(0,-.25),y+apex*.61,2.0,4.5);
  yield;
  const model=yard(art,226.66,253.55,.06),m=model.grade(0,0);
  model.box(0,0,.93,.72,.077,m,shade);
  model.box(0,0,.83,.59,.072,m+.077,cream);
  model.box(0,0,.58,.41,.25,m+.142,base);
  gable(art,model,0,.025,.62,.43,m+.377,.075,'#ad9b83',shade);
  gable(art,model,0,.241,.38,.195,m+.351,.095,cream,shade);
  for(const u of [-.156,-.093,-.031,.031,.093,.156])flutedColumn(art,...model.at(u,.31),m+.142,.223,.011,trim);
  wideSteps(art,model,0,.51,.4,.052,.115,m+.02,base,5);
  for(const d of [-.17,.17]){
    for(const u of [-.23,0,.23]){
      const [x,z]=model.at(u,d*1.2);
      art.box(x,z,.066,.021,.083,m+.224,'#756f62',model.angle);
    }
  }
  for(const side of [-1,1])for(const v of [-1.11,1.09,1.99,2.89,3.78,4.6]){
    const u=side*.83,x=u+Math.sin(v*.5)*.045;
    const patch=s.rectangle(x,v,.63,.63);
    art.grade(patch,.047,grass);
    art.path(close(patch),.044,.058,'#a99670');
    for(let t=-2;t<=2;t++){
      const [a,b]=s.at(x+t*.102,v);
      art.ellipsoid(a,b,art.floor(a,b)+.082,.071,.064,.139,'#60794c');
      if(t%2===0)art.ellipsoid(a,b,art.floor(a,b)+.143,.050,.032,.071,t===0?'#bb8663':'#a46c57');
    }
    if(v===1.09||v===3.78){
      s.box(side*.47,v,.21,.08,.041,s.grade(side*.47,v)+.063,'#a89779');
      poleLight(art,...s.at(side*1.16,v),.35);
    }
  }
  for(const [x,z,r] of [[223.82,248.63,.68],[224.02,250.58,.69],[224.13,252.42,.61],
    [224.45,253.61,.58],[227.66,249.28,.58],[227.55,251.32,.62],[227.34,252.73,.58]]){
    art.tree(x,z,r,'#64794f',true);
  }
  yield;
}

function* buildHathiBowli(art:SiteArt) {
  const {center:[x,z],angle,length,width}=hathiOpening;
  const s=yard(art,x,z,angle);
  const outside=s.rectangle(0,0,length+.22,width+.22),inside=s.rectangle(0,0,length+.032,width+.032);
  const y=Math.max(...outside.map(([x,z])=>art.floor(x,z)))+.018;
  art.prism(outside,y-1.06,1.14,'#8b7e65','#a79a7c',[inside]);
  art.prism(inside,y-1.08,.065,'#716853','#6e6a53');
  for(const rise of [-.83,-.62,-.41,-.20]){
    for(const [i,a] of inside.entries()){
      const b=inside[(i+1)%inside.length];
      art.beam([a[0],y+rise,a[1]],[b[0],y+rise,b[1]],.019,'#726855');
    }
  }
  // Three open bays and the remains of the water-lifting wall.
  const faceV=-width*.57;
  s.box(0,faceV,1.04,.105,.166,y+.50,'#a8987a');
  for(const u of [-.46,-.153,.153,.46])s.box(u,faceV,.097,.108,.487,y+.067,'#a49676');
  for(const u of [-.302,0,.302])for(const side of [-1,1]){
    const start=s.point(u+side*.113,faceV+.058,y+.321);
    const shoulder=s.point(u+side*.081,faceV+.058,y+.439);
    const apex=s.point(u,faceV+.058,y+.543);
    art.beam(start,shoulder,.069,'#b7a78b');
    art.beam(shoulder,apex,.061,'#b7a78b');
  }
  for(const a of [s.at(-.26,.19),s.at(.26,.15),s.at(.05,.27)])art.rock(...a,.12,.075,y-.97,'#8b7c5e');
  perimeter(art,hathiPrecinct,false);
  yield;
}

function* buildMehdipatnam(art:SiteArt) {
  const opening=perimeter(art,mehdipatnamMarket,true,{point:mehdipatnamEntry[1],width:1.21});
  if(opening)pierGate(art,opening,.31,'#a6977c','RYTHU BAZAAR');
  art.path(mehdipatnamEntry,.58,.056,paving);
  art.grade(mehdipatnamMarket,.020,'#a6a08d');
  const roofs=['#9b9d8f','#909c94','#a59e8a','#8f9997'];
  const sheds=[[-252.15,109.40,3.72,.61],[-252.70,110.32,4.62,.66],[-253.22,111.31,5.27,.69],
    [-252.90,113.01,6.27,.70],[-252.90,113.95,6.15,.59]];
  for(const [row,[x,z,w,d]] of sheds.entries()){
    const s=yard(art,x,z,.039),y=s.grade(0,0);
    s.box(0,0,w,d,.07,y-.022,'#aca28b');
    gable(art,s,0,0,w+.11,d+.105,y+.365,.15,roofs[row%4],'#7d8379');
    for(let u=-w*.47;u<w*.50;u+=.44){
      for(const v of [-d*.44,d*.44])s.box(u,v,.027,.03,.33,y+.032,'#666f62');
      s.box(u+.10,.045,.28,.24,.09,y+.11,'#876e4d');
      for(let j=0;j<3;j++){
        const [vx,vz]=s.at(u+.04+j*.065,.055);
        art.ellipsoid(vx,vz,y+.224,.04,.025,.073,['#aa6944','#768a4c','#9d8e50'][(j+row)%3]);
      }
      if(Math.round(u/.44)%3===0)art.glow(...s.at(u,0),y+.31,1.56,3.8);
    }
    yield;
  }
}

function* buildNanakramguda(art:SiteArt) {
  const gate=perimeter(art,nanakramgudaTemple,true,{point:nanakramgudaEntry[1],width:.82});
  if(gate)pierGate(art,gate,.44,'#b9a38a');
  art.grade(nanakramgudaTemple,.024,'#aaa08b');
  art.path(nanakramgudaEntry,.56,.068,paving);
  const s=yard(art,-1293.42,-201.16,-.015),y=s.grade(0,0);
  s.box(0,0,4.28,2.78,.19,y-.08,'#91846e');
  s.box(-.72,0,2.67,2.52,.67,y+.08,'#bca98f');
  s.box(-.72,0,2.77,2.62,.094,y+.744,'#d0bda0');
  for(const v of [-.98,0,.98])for(const u of [.67,1.78])
    s.box(u,v,.14,.14,.61,y+.091,'#a69a83');
  s.box(1.22,0,1.29,2.36,.14,y+.69,'#ad6041');
  for(let i=0;i<5;i++)s.box(-1.08,0,1.18-i*.175,.93-i*.14,.105,y+.83+i*.105,i%2?'#b28b62':'#c1a078');
  art.cylinder(...s.at(-1.08,0),.044,.15,y+1.36,'#b09351',10,.021);
  art.cylinder(...s.at(2.45,-.06),.029,.84,y+.012,'#b29a58',9,.019);
  for(const v of [-.80,.0,.80])art.glow(...s.at(1.62,v),y+.58,1.67,5.9);
  const basin=oval(-1295.82,-200.08,.33,.44,20);
  art.grade(basin,.055,'#6f7667');
  fenceSection(art,[-1296.05,-199.78],[-1295.62,-199.70],true);
  yield;
}

function* buildKrishnaKanth(art:SiteArt) {
  const opening=perimeter(art,krishnaParkBoundary,false,{point:krishnaParkEntry[1],width:1.24});
  if(opening)pierGate(art,opening,.43,'#aaa08a');
  art.path(krishnaParkEntry,.77,.055,paving);
  const gardens:Ring[]=[
    [[-381.000,-384.900],[-377.000,-383.900],[-375.970,-383.432]],
    [[-373.929,-382.504],[-373.700,-382.400],[-370.300,-380.680],[-367.400,-382.800],[-364.744,-384.792]],
    [[-355.106,-397.989],[-354.500,-399.900],[-356.895,-400.497]],
    [[-356.750,-371.400],[-357.450,-374.300],[-358.200,-379.700],[-362.320,-381.700],[-367.400,-382.800]],
    [[-381.000,-384.900],[-381.350,-389.140],[-380.160,-392.480],[-378.200,-395.280],[-376.186,-396.940]],
    [[-371.109,-399.393],[-370.000,-399.800]],
  ];
  for(const line of gardens){
    art.path(line,.63,.047,'#ad9e80');
    for(const [i,[x,z]] of line.entries())if(i%2===0)poleLight(art,x+.46,z-.13,.43);
    yield;
  }
  for(const [x,z,a] of [[-356.62,-375.1,.61],[-357.1,-378.65,.37],[-374.42,-383.38,1.03]]){
    parkPavilion(art,[x,z],a,1.02);
    art.tree(x-.67,z+.45,.81,'#718351');
  }

  const water:Ring[]=[
    [[-367.270,-397.930],[-365.220,-395.880],[-364.190,-393.900],[-363.560,-393.900],[-361.880,-396.040],[-361.730,-397.410],[-362.570,-398.290],[-365.460,-399.730],[-367.690,-399.830],[-368.130,-399.260],[-367.270,-397.930]],
    [[-374.890,-393.970],[-371.570,-389.990],[-368.890,-388.100],[-368.130,-387.920],[-367.270,-388.120],[-365.930,-389.240],[-365.040,-391.420],[-365.170,-392.290],[-367.290,-395.640],[-370.780,-398.630],[-371.480,-399.190],[-373.660,-399.090],[-375.410,-398.330],[-375.870,-397.690],[-375.640,-395.430],[-374.890,-393.970]],
    [[-361.860,-383.660],[-361.060,-383.490],[-360.490,-383.780],[-357.970,-387.510],[-356.440,-390.700],[-355.030,-395.910],[-355.150,-397.590],[-357.140,-398.320],[-357.900,-398.260],[-358.720,-397.390],[-364.970,-386.580],[-365.010,-385.890],[-364.550,-385.130],[-361.860,-383.660]],
  ];
  const groves:[number,number,number,number][]=[
    [-380.1,-387.1,1.7,3.1],[-377.3,-396.4,2.3,2.0],[-370.0,-400.5,2.7,.7],
    [-364.4,-401.0,2.5,2.9],[-358.8,-396.0,2.9,3.0],[-359.2,-383.0,2.8,2.4],
    [-369.55,-384.05,2.34,1.41],[-362.4,-376.1,1.7,2.1],
  ];
  for(const [i,[x,z,width,depth]] of groves.entries()){
    for(let j=0;j<7;j++){
      const a=j*2.399+i,scale=.39+j*.07;
      const tx=x+Math.cos(a)*width*scale,tz=z+Math.sin(a)*depth*scale;
      if(!pointInPolygon(tx,tz,krishnaParkBoundary)||water.some(pond=>pointInPolygon(tx,tz,pond)))continue;
      art.tree(tx,tz,.43+.091*(j%5),j%3?'#637c54':'#7f8e57');
    }
    yield;
  }
  // December works are still earthworks, with the surviving paths and basins retained.
  const works:Ring[]=[
    [[-377.400,-394.700],[-377.300,-391.600],[-374.600,-388.800],[-371.000,-388.200],[-370.292,-388.611],[-371.847,-389.715],[-375.189,-393.720],[-376.002,-395.285],[-376.132,-396.412],[-377.400,-394.700]],
  ];
  for(const area of works)art.grade(area,.032,'#a09273');
}

function* buildSriKrupa(art:SiteArt) {
  // Replace individual godown footprints, keeping the active service lanes between rows open.
  const stores:[number,number,number,number,number][]=[
    [428.05,324.61,1.06,1.26,.129],[429.20,324.81,1.17,1.15,.15],[430.34,324.98,1.06,1.24,.16],
    [433.77,317.65,1.07,2.80,.16],[435.15,318.06,1.13,2.96,.16],
    [438.74,318.61,1.76,2.59,.17],[440.39,318.81,1.16,2.54,.17],
  ];
  for(const [i,[x,z,w,d,a]] of stores.entries()){
    const s=yard(art,x,z,a),y=s.grade(0,0),front=i<3?1:-1;
    const tone=['#a19d8c','#aeab96','#bcb2a0'][i%3];
    s.box(0,0,w,d,.46,y-.045,tone);
    gable(art,s,0,0,w+.055,d+.041,y+.409,.15,['#9b9390','#859398','#928873'][i%3],'#7c8177');
    for(const u of [-w*.24,w*.24]){
      s.box(u,front*(d*.5+.014),w*.43,.024,.289,y+.019,'#5e6660');
      s.box(u,front*(d*.5+.032),w*.48,.023,.053,y+.302,['#8c765b','#706956','#81735d'][i%3]);
      for(let j=0;j<4;j++)
        s.box(u,front*(d*.5+.031),w*.39,.014,.013,y+.068+j*.047,'#75796e');
      art.glow(...s.at(u,front*(d*.5+.20)),y+.204,1.4,4.8);
    }
    if(i===0||i===4){
      const face=edgeFacing(walls(art,s.rectangle(0,0,w,d)),Math.sin(-a)*front,Math.cos(a)*front);
      word(face,i===0?'SRI KRUPA':'SPICE GODOWN',.50,y+.37,.038,'#ead9b6',false,.025,'lamp');
    }
    const landing=front*(d*.5+.15);
    art.grade(s.rectangle(0,landing,w+.018,.26),.042,'#a89f89');
    for(const u of [-w*.43,w*.43])s.box(u,landing,.045,.06,.17,s.grade(u,landing)+.035,'#8b795b');
    yield;
  }
}

function* buildShyam(art:SiteArt) {
  perimeter(art,shyamTemple,true,{point:shyamEntry[1],width:.89});
  art.grade(shyamTemple,.053,'#a9a8a0');
  art.path(shyamEntry,.58,.068,'#b9b1a4');
  const s=yard(art,346.54,169.54,.052),y=s.grade(0,0);
  s.box(-.62,-.85,3.37,1.73,.72,y-.12,cream);
  s.box(-.62,-.85,3.46,1.78,.089,y+.60,'#c4c9be');
  const shrine=s.rectangle(0,-.02,2.47,1.19);
  art.prism(shrine,y-.15,.94,'#d5cebc','#ded8c4');
  s.box(0,.66,2.53,.15,.067,y+.725,cream);
  for(const u of [-.91,-.53,.51,.89])s.box(u,.60,.073,.093,.53,y+.20,'#e5dcca');
  s.box(0,.68,.61,.025,.49,y+.25,'#494a3e');
  s.box(0,.705,.62,.022,.057,y+.701,'#bd884c','lamp');
  wideSteps(art,s,0,1.22,1.48,.29,.5,y+.039,'#c3bdb4',8);
  for(const u of [-.75,.75]){
    art.beam(s.point(u,1.31,y+.225),s.point(u,.686,y+.486),.023,'#7e8581');
    for(const v of [.72,1,1.29])s.box(u,v,.028,.028,.27,y+.027,'#919897');
  }
  for(let i=0;i<5;i++){
    const w=1.75-i*.265,h=y+.79+i*.143;
    s.box(0,-.12,w,.696-i*.104,.13,h,i%2?'#e3d8c1':'#eee5d2');
    for(const side of [-1,1])s.box(side*w*.31,.256-i*.049,.098,.059,.082,h+.034,'#c3b7a0');
  }
  for(const u of [-.14,0,.14])art.cylinder(...s.at(u,-.115),.037,.10,y+1.53,'#bba16e',10,.020);
  // The June 2022 courtyard panorama shows seating beneath a sheet canopy and a tree pavilion.
  const court=yard(art,345.11,170.66,.07),cy=court.grade(0,0);
  for(const u of [-.83,.83])for(const v of [-.53,.53])court.box(u,v,.034,.036,.33,cy+.014,'#929b92');
  gable(art,court,0,0,1.82,1.21,cy+.36,.111,'#a9b4ad','#9ba6a0',.08);
  for(const u of [-.55,0,.55])court.box(u,.18,.302,.171,.075,cy+.081,'#656f69');
  art.cylinder(...s.at(1.19,1.14),.245,.074,y+.013,'#bdb7aa',14);
  art.tree(...s.at(1.19,1.14),.68,'#788956');
  art.glow(...s.at(0,.71),y+.67,2,7.5);
  art.glow(...court.at(0,0),cy+.31,1.7,4.8);
  yield;
}

export const decemberLandmarkBuilders:Record<DecemberLandmarkKey,(art:SiteArt)=>Generator<void>>={
  'december-landmark:thammidikunta':buildThammidikunta,
  'december-landmark:rang-mahal':buildRangMahal,
  'december-landmark:sahifa':buildSahifa,
  'december-landmark:hathi-bowli':buildHathiBowli,
  'december-landmark:mehdipatnam':buildMehdipatnam,
  'december-landmark:nanakramguda-temple':buildNanakramguda,
  'december-landmark:krishna-kanth':buildKrishnaKanth,
  'december-landmark:sri-krupa':buildSriKrupa,
  'december-landmark:shyam-mandir':buildShyam,
};
