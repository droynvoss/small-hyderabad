import { yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { isbExecutiveHeight } from './eastern-and-isb-sites';
import { solarRow } from './isb-academic-art';
import { parkedCar } from './saidabad-art';
import { exterior, frame, oval, type Ring, type SiteArt } from './site-model-kit';

const cream='#d8c5a8', sandstone='#b2967b', concrete='#c4b9a2';

export function* isbExecutiveCentre(art:SiteArt,footprint:Ring) {
  const outline=exterior(footprint),f=frame(outline);
  const level=art.floor(f.x,f.z);
  const base=Math.min(level,...outline.map(point=>art.floor(...point)))-.07;
  const top=level+isbExecutiveHeight;
  art.prism(outline,base,top-base,'#b3b3a5','#b5b0a1');
  roofEdge(art,outline,top,'#d0cbb9',.091);
  const faces=walls(art,outline);
  const front=edgeFacing(faces,.15,-.99);
  for(const face of faces){
    const bays=Math.max(2,Math.round(face.length/.62));
    for(let floor=0;floor<3;floor++){
      const y=level+.16+floor*.39;
      face.panel(.012,.988,y+.037,y+.27,floor===0?'#4d6269':'#627980','glass',.031);
      face.ledge(.01,.99,y+.27,y+.38,.05,'#bebdb0');
      for(let bay=0;bay<=bays;bay++){
        const t=(bay+.1)/(bays+.2),half=.028/face.length;
        face.panel(Math.max(.005,t-half),Math.min(.995,t+half),y+.029,y+.29,'#b4b7ab','metal',.069);
        if(bay<bays&&(floor+bay)%3!==1)
          face.panel(t+.04/bays,t+.83/bays,y+.061,y+.24,'#cfac78','lamp',.042);
      }
    }
    yield;
  }
  const [x,,z]=front.point(.50,level,.27);
  const heading=Math.atan2(front.nx,front.nz);
  const entry=yard(art,x,z,-heading);
  entry.box(0,.20,3.3,.74,.085,level+.69,'#b8b6a5');
  entry.box(0,.23,3.23,.66,.021,level+.675,'#a08469');
  for(const u of [-1.51,-.82,.82,1.51]){
    entry.box(u,.46,.108,.115,.67,level+.015,'#d2cbb7');
    art.uplight(...entry.at(u,.52),1.8,2.1);
  }
  entry.box(0,.29,1.54,.49,.052,level+.021,'#b4a38e');
  entry.box(0,.54,1.62,.19,.028,level+.008,'#bcad97');
  word(front,'MOTILAL OSWAL',.5,level+1.33,.044,'#4a534e',false,.045);
  for(const slot of [-.38,-.13,.11,.36]){
    const [sx,sz]=f.at(slot*f.w,-f.d*.40);
    solarRow(art,sx,sz,f.w*.20,.45,top+.04,f.angle);
  }
  for(const u of [-3.9,3.88]){
    art.box(...f.at(u,.22),1.41,.55,.22,top,'#a9a695',f.angle);
  }
}

export function villageEntrance(art:SiteArt,facade:Wall,level:number) {
  if(facade.length<.75)return;
  const width=Math.min(.70,facade.length*.47);
  const half=width/(2*facade.length);
  const [x,,z]=facade.point(.5,level,.14);
  const heading=Math.atan2(facade.nx,facade.nz);
  const entry=yard(art,x,z,-heading);
  const y=Math.max(level-.02,art.floor(x,z));
  facade.panel(.5-half,.5+half,y+.06,y+.32,'#605749','glass',.034);
  entry.box(0,.11,width+.10,.45,.045,y+.009,concrete);
  entry.box(0,.25,width+.15,.23,.023,y+.002,concrete);
  entry.box(0,.015,width+.10,.32,.083,y+.318,cream);
  for(const sign of [-1,1])entry.box(sign*width*.46,.12,.048,.051,.31,y+.043,sandstone);
  art.glow(x,z,y+.302,1.15,1.4);
}

type VillageCourt={center:[number,number];width:number;depth:number;route:Ring};
export const isbVillageCourts:Record<string,VillageCourt>={
  student1:{center:[-1304.31,-351.17],width:2.2,depth:1.48,
    route:[[-1302.05,-354.60],[-1302.54,-353.72],[-1302.87,-351.67],[-1303.27,-351.24]]},
  student2:{center:[-1346.16,-356.36],width:.86,depth:2.33,
    route:[[-1346.54,-355.35],[-1348.23,-355.52],[-1348.82,-355.60]]},
  student3:{center:[-1352.08,-322.74],width:1.24,depth:3.09,
    route:[[-1353.95,-323.22],[-1352.63,-322.96],[-1351.39,-322.8]]},
  student4:{center:[-1312.16,-311.74],width:1.39,depth:1.42,
    route:[[-1314.58,-311.32],[-1313.34,-311.66],[-1312.26,-311.37],[-1311.46,-311.26]]},
};

function* villageCourts(art:SiteArt) {
  for(const {center,width,depth,route} of Object.values(isbVillageCourts)){
    const court=yard(art,...center,.154);
    const patch=court.rectangle(0,0,width,depth);
    art.grade(patch,.070,'#82936a');
    art.path([...patch,patch[0]],.12,.083,concrete);
    art.path(route,.14,.086,concrete);
    for(const sign of [-1,1]){
      const at=court.at(sign*width*.48,-depth*.24);
      const [x,z]=at;
      poleLight(art,...at,.38);
      art.box(...court.at(sign*width*.39,depth*.31),.24,.064,.048,art.floor(x,z)+.076,'#9c8266',court.angle);
    }
    const [x,z]=court.at(0,depth*.24);
    art.tree(x,z,.56,'#6a8259');
    yield;
  }
}

function pool(art:SiteArt,x:number,z:number,width:number,depth:number) {
  const q=yard(art,x,z,.154);
  const y=q.grade(0,0);
  const basin=q.rectangle(0,0,width,depth);
  art.prism(q.rectangle(0,0,width+.88,depth+.58),y-.11,.214,'#b1a591','#d4c4a9',[basin]);
  art.water(basin,0,'#5890a4',[],y+.072);
  const lip=q.rectangle(0,0,width+.055,depth+.055);
  roofEdge(art,lip,y+.107,'#e1d5bc',.033);
  for(const sign of [-1,1]){
    const [lx,lz]=q.at(sign*(width*.50+.25),depth*.31);
    poleLight(art,lx,lz,.55);
  }
}

function sportsField(art:SiteArt,x:number,z:number,w:number,d:number,kind:'football'|'tennis'|'basketball') {
  const q=yard(art,x,z,.154);
  const football=kind==='football',tennis=kind==='tennis';
  const line='#dddcc3';
  const court=q.rectangle(0,0,w,d);
  art.grade(court,.077,football?'#54734e':tennis?'#566f7b':'#507675',[],'floodlit');
  if(football){
    for(let lane=0;lane<4;lane++){
      art.grade(q.rectangle(0,(lane-1.5)*d/4,w,d/8),.081,'#627d53',[],'floodlit');
    }
  }
  const playing=q.rectangle(0,0,w*.84,d*.86);
  art.path([...playing,playing[0]],.024,.090,line);
  art.path([q.at(-w*.42,0),q.at(w*.42,0)],.026,.090,line);
  if(!tennis){
    const circle=oval(x,z,w*.14,w*.14,20);
    art.path([...circle,circle[0]],.021,.091,line);
  }
  for(const sign of [-1,1]){
    const paint=q.rectangle(0,sign*d*(football?.365:.345),w*(football?.48:.39),d*.13);
    art.path([...paint,paint[0]],.020,.091,line);
    if(football){
      const a=q.point(-w*.115,sign*d*.432,q.grade(0,sign*d*.432)+.08);
      const b=q.point(w*.115,sign*d*.432,a[1]);
      const upperA:[number,number,number]=[a[0],a[1]+.19,a[2]];
      const upperB:[number,number,number]=[b[0],b[1]+.19,b[2]];
      art.beam(a,upperA,.025,line);
      art.beam(b,upperB,.025,line);
      art.beam(upperA,upperB,.023,line);
    }
  }
  if(tennis){
    const a=q.point(-w*.42,0,q.grade(0,0)+.17),b=q.point(w*.42,0,q.grade(0,0)+.17);
    art.beam(a,b,.021,'#bbc7bb');
  }
  for(const sign of [-1,1]){
    const [a,b]=q.at(sign*(w*.5+.15),sign*(d*.36));
    poleLight(art,a,b,football?1.20:.68);
  }
}

function* recreation(art:SiteArt) {
  pool(art,-1352.54,-340.39,1.66,2.48);
  art.grade([[-1359.15,-352.49],[-1355.12,-352.02],[-1355.56,-348.45],[-1359.71,-348.99]],.068,'#6b8a72');
  sportsField(art,-1357.13,-350.47,1.25,2.40,'tennis');
  sportsField(art,-1358.94,-350.75,1.25,2.40,'tennis');
  sportsField(art,-1351.69,-349.77,3.03,5.42,'football');
  sportsField(art,-1348.03,-347.85,2.47,1.48,'basketball');
  yield;
  art.path([[-1354.13,-339.19],[-1352.67,-339.10],[-1351.45,-338.89],[-1350.68,-338.79]],.21,.086,concrete);
  art.path([[-1347.60,-344.93],[-1348.10,-344.28],[-1348.13,-343.47]],.25,.081,concrete);
  const bays=yard(art,-1346.89,-345.37,.16);
  for(let i=0;i<8;i++){
    const u=(i-3.5)*.276;
    art.grade(bays.rectangle(u,0,.239,.43),.080,'#86877d');
    art.path([bays.at(u-.125,-.215),bays.at(u-.125,.216)],.016,.086,'#d5ceaf');
    if(i%3!==2)parkedCar(art,...bays.at(u,0),bays.angle,['#8d9289','#beb9a7','#687680'][i%3]);
  }
}

const gate=[-1257.43,-345.56] as const;
const gateTurn=.28;
function campusEntry(art:SiteArt) {
  const q=yard(art,...gate,gateTurn);
  const plaster='#d9d5c4';
  const clearWidth=1.25;
  const pylonWidth=.27;
  const y=q.grade(0,0)+.048;
  for(const side of [-1,1]){
    const v=side*(clearWidth/2+pylonWidth/2);
    const level=q.grade(0,v)+.045;
    q.box(0,v,.37,pylonWidth,y+1.22-level,level,plaster);
    q.box(.19,v,.024,.13,.206,level+.105,'#4e6064','glass');
    q.box(.205,v,.019,.021,.202,level+.105,'#b2afa0');
    q.box(.15,v+side*.24,.14,.24,.19,level,plaster);
    art.uplight(...q.at(.22,v),1.88,2.75);
  }
  q.box(0,0,.30,clearWidth+.04,.15,y+.53,plaster);
  const sign=edgeFacing(walls(art,q.rectangle(0,0,.304,clearWidth)),.96,.28);
  word(sign,'INDIAN SCHOOL OF BUSINESS',.5,y+.602,.0104,'#475153',false,.014);
  for(let row=0;row<2;row++){
    const [x,z]=q.at(-.13+row*.22,0);
    art.glow(x,z,y+.52,1.38,2.4);
  }
}

export function* drawIsbGrounds(art:SiteArt) {
  yield* villageCourts(art);
  yield* recreation(art);
  pool(art,-1324.85,-356.16,1.25,.6);
  campusEntry(art);
  yield;

  art.path([[-1340.15,-327.71],[-1340.15,-324.64],[-1340.69,-322.06],[-1341.04,-319.65],[-1341.42,-317.45]],.23,.091,concrete);
  art.path([[-1343.58,-322.85],[-1343.17,-321.92],[-1340.78,-320.47],[-1339.88,-320.12]],.19,.088,concrete);
  art.path([[-1342.76,-320.94],[-1342.26,-319.48],[-1340.98,-318.80],[-1340.02,-316.38]],.19,.088,concrete);
  art.path([[-1342.26,-319.48],[-1342.85,-318.18],[-1341.42,-317.45]],.19,.088,concrete);
  art.path([[-1340.02,-316.38],[-1339.53,-315.79],[-1330.69,-314.90]],.24,.088,concrete);
  for(const [x,z] of [[-1315.0,-339.55],[-1322.9,-348.90],[-1334.8,-349.05],[-1339.2,-345.50],
    [-1341.8,-332.15],[-1337.94,-326.37],[-1330.12,-323.23],[-1323.58,-324.56],[-1317.6,-327.56],
    [-1306.40,-334.95],[-1298.05,-333.27],[-1290.5,-338.7],[-1283,-346.6],[-1272.76,-348.53],
    [-1263.10,-347.52],[-1339.95,-320.31],[-1342.63,-318.18],[-1331.0,-314.91]]){
    poleLight(art,x,z,.59);
  }
}
