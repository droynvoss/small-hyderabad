import { pointInPolygon, seededRandom } from './geo.mjs';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { doorOn, flutedColumn, gable, openArch, wideSteps, yard } from './heritage-district-kit';
import { exterior, frame, middle, type Ring, type SiteArt } from './site-model-kit';
import { along, bench, litWalk, railings, signAt, walk } from './southeast-art';
import type { MapPoint } from './transit-data';
import type { NeighborhoodLandmarkKey } from './neighborhood-landmark-places';
import { bathukammaWater, masabBundShore, masabStatue, ramanthapurWater } from './neighborhood-landmark-water';
import surveyed from './neighborhood-landmark-buildings.json';

const granite='#938b78',plaster='#d7ccb1',coping='#c9bca0';
const planting=['#61784f','#6e8353','#79875d','#59724e','#8b9366'];
const closed=(ring:Ring):Ring=>[...ring,ring[0]];
const part=(key:keyof typeof surveyed,index=0)=>exterior(surveyed[key][index].p as Ring);

function boundary(art:SiteArt,line:Ring,kind:'stone'|'rail'|'posts',color=granite) {
  const height=kind==='stone'?.22:.095;
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i];
    if(kind!=='posts'){
      art.beam([x,art.floor(x,z)+height*.35,z],[u,art.floor(u,v)+height*.35,v],height*.92,color,.105);
      art.beam([x,art.floor(x,z)+height*.79,z],[u,art.floor(u,v)+height*.79,v],.052,coping,.122);
    }
  }
  if(kind==='rail')railings(art,line,.16,color);
  if(kind!=='rail')along(line,kind==='posts'?1.48:1.16,([x,z],a)=>{
    const q=yard(art,x,z,a),y=art.floor(x,z);
    q.box(0,0,.14,.13,kind==='posts'?.23:.28,y-.08,color);
    q.box(0,0,.17,.16,.036,y+(kind==='posts'?.13:.20),coping);
  });
}

function* grove(art:SiteArt,ring:Ring,spacing:number,seed:number,paths:Ring[]=[],height=.66){
  const rand=seededRandom(seed);
  const x0=Math.min(...ring.map(point=>point[0])),x1=Math.max(...ring.map(point=>point[0]));
  const z0=Math.min(...ring.map(point=>point[1])),z1=Math.max(...ring.map(point=>point[1]));
  for(let z=z0;z<z1;z+=spacing){
    for(let x=x0;x<x1;x+=spacing){
      const u=x+rand()*spacing,v=z+rand()*spacing;
      if(!pointInPolygon(u,v,ring)||paths.some(path=>pointInPolygon(u,v,path))||rand()<.22)continue;
      art.tree(u,v,height*(.5+rand()*.81),planting[Math.floor(rand()*planting.length)]);
    }
    yield;
  }
}

function rockSlope(art:SiteArt,ring:Ring,seed:number,count:number){
  const rand=seededRandom(seed),bounds=frame(ring);
  for(let i=0;i<count;i++){
    const [x,z]=bounds.at((rand()-.5)*bounds.w,(rand()-.5)*bounds.d);
    if(!pointInPolygon(x,z,ring))continue;
    const r=.10+rand()**2*.36,y=art.floor(x,z);
    art.rock(x,z,r,r*(.42+.48*rand()),y-.036,
      ['#958a75','#b2a48e','#827966','#c2b29b'][i%4],rand()*6.28);
  }
}

function* mushkMahal(art:SiteArt) {
  const ring=part('mushk'),f=frame(ring),q=yard(art,f.x,f.z,-f.angle),y=art.floor(f.x,f.z);
  // The eastern edge follows the inside shoulder of the public lane.
  const parcel:Ring=[[-353,432.8],[-349.2,431.4],[-345.04,432.28],[-345.12,435.26],
    [-346.10,438.43],[-346.78,441.11],[-348.30,443.56],[-350.32,446.6],
    [-353.61,446.01],[-354.2,441.01],[-353.82,436.2]];
  art.grade(parcel,.033,'#a49679');
  const track:Ring=[[-347.14,441.70],[-347.61,441.32],[-348.40,441.09],[-349.13,440.84]];
  art.path(track,.24,.066,'#a38a6e');
  boundary(art,[...parcel.slice(2,6),[-347.04,441.55]],'posts','#8b7b61');
  boundary(art,[[-347.48,442.22],...parcel.slice(6,9)],'posts','#8b7b61');
  art.prism(ring,y-.48,.49,'#726756','#887961');
  const lower='#85725c',upper='#c0ab8d',rim='#a89476';
  const width=f.w*.93,depth=f.d*.72;
  for(const [storey,bottom,height] of [[0,y,.61],[1,y+.61,.68]]){
    for(const side of [-1,1]){
      for(let i=0;i<5;i++){
        const cell=width/5,u=(i-2)*cell;
        const edge=q.at(u,side*depth/2),wall=yard(art,...edge,-f.angle);
        const blocked=storey===0&&(i===0&&side>0||i===3&&side<0);
        const opening=blocked?.08:cell*(i===2?.73:.61);
        openArch(art,wall,cell+.007,opening,bottom,height*.87,height,
          .15,storey?upper:lower,rim);
        if(blocked)wall.box(0,0,cell*.62,.09,height*.72,bottom,'#776754');
      }
    }
    for(const end of [-1,1]){
      const edge=q.at(width*.5*end,0),wall=yard(art,...edge,-f.angle+Math.PI/2);
      openArch(art,wall,depth,.35,bottom,height*.76,height,.18,storey?upper:lower,rim);
    }
    q.box(0,0,width+.17,depth+.18,.075,bottom+height-.02,rim);
    yield;
  }
  // Retain the roof rim and fragments of the upper slab visible over the gallery.
  for(const side of [-1,1])q.box(0,side*depth*.42,width+.25,.20,.091,y+1.32,'#9c8768');
  q.box(-width*.30,0,width*.35,depth,.085,y+1.30,'#ac9677');
  q.box(.22,-depth*.11,width*.25,.31,.054,y+1.29,'#b3a184');
  for(const u of [-width*.47,-width*.29,.41,width*.47]){
    q.box(u,0,.102,depth,.63,y+.035,'#8b7861');
  }
  for(const side of [-1,1])for(let i=0;i<21;i++){
    q.box((i-10)*width/22,side*(depth*.5+.095),.049,.077,.054,y+1.252,i%3?'#ab997c':'#88775e');
  }
  rockSlope(art,parcel,48,57);
  yield* grove(art,[[-353.7,437.5],[-351.0,434.7],[-349.91,437.7],[-350.35,441.5],[-348.6,444.3],[-352.4,445.8]],1.33,61,[],.53);
}

function templeTower(art:SiteArt,x:number,z:number,y:number,turn:number,w:number,h:number,color:string) {
  const q=yard(art,x,z,turn),lintel=h*.22;
  openArch(art,q,w,w*.51,y,lintel*.91,lintel,w*.42,'#b6a397','#d8c2a1');
  q.box(0,0,w+.10,w*.59,.045,y+lintel-.027,'#be9173');
  const pigments=['#768c8b','#bd895e','#9c7966','#7d8b6e','#ad8e68'];
  for(let tier=0;tier<5;tier++){
    const width=w*(1-tier*.128),top=y+h*(.23+tier*.126),height=h*.126;
    q.box(0,0,width,width*.63,height*.93,top,color);
    q.box(0,0,width+.080,width*.63+.071,.029,top+height*.83,'#a9846a');
    q.box(0,0,width+.061,width*.63+.060,.020,top+height*.73,'#e6ceb1');
    const tierFaces=walls(art,q.rectangle(0,0,width,width*.63));
    for(const face of tierFaces){
      const count=face.length>width*.8?5:3;
      for(let i=0;i<count;i++){
        const t=(i+.5)/count, niche=Math.min(.142,face.length/count*.72);
        doorOn(art,face,t,top+.014,niche,height*.69,'#d8c19f','#aa947b','scallop');
        const [a,,b]=face.point(t,0,.049);
        const pigment=pigments[(i+tier)%pigments.length];
        art.ellipsoid(a,b,top+height*.36,niche*.20,height*.24,niche*.16,pigment);
        art.ellipsoid(a,b,top+height*.60,niche*.107,height*.102,niche*.104,'#cfa884');
        const pole=niche*.73/face.length;
        face.ledge(t-pole,t-pole+.02,top+.018,top+height*.72,.043,'#cbb49a');
      }
    }
  }
  gable(art,q,0,0,w*.49,w*.32,y+h*.86,h*.106,'#c99c7d','#9a7966',.065);
  for(const u of [-.19,-.095,0,.095,.19]){
    art.cylinder(...q.at(u*w,0),.028,.022,y+h*.967,'#bb9967',9);
    art.dome(...q.at(u*w,0),.024,h*.054,y+h*.98,'#d5b57b');
  }
}

function* beeramguda(art:SiteArt){
  const compound:Ring=[[-1691.28,-1278.2],[-1689.9,-1278.32],[-1684.23,-1275.49],[-1681.55,-1273.49],
    [-1680.99,-1270.55],[-1683.19,-1270.07],[-1685.64,-1271.45],[-1688.62,-1271.23],[-1691.95,-1272.53],[-1692.29,-1275.68]];
  const entrance:MapPoint=[-1684.98,-1273.22];
  const entryGap:MapPoint=[-1681.12,-1271.86];
  const road:Ring=[[-1680.56,-1271.65],entryGap,[-1682.89,-1272.4],entrance,[-1686.43,-1273.76],[-1688.17,-1274.52]];
  art.grade(compound,.10,'#c8b79a');
  art.grade([[-1690.84,-1277.2],[-1685.98,-1274.74],[-1686.74,-1272.95],[-1691.59,-1275.35]],.143,'#d1c6ab');
  boundary(art,[[-1681.34,-1272.29],...compound.slice(0,4).reverse(),
    ...compound.slice(4).reverse(),[-1681.16,-1271.19]],'stone','#b6a98c');
  walk(art,road,.49,'#c7b498',.15);
  const y=art.floor(...entrance)+.10;
  templeTower(art,...entrance,y,1.91,.94,1.52,'#e0c49a');
  const entry=yard(art,...entrance,1.91);
  wideSteps(art,entry,0,-.23,.73,.075,.31,y-.05,'#a0937f',5);
  const sanctum=part('beer',5),f=frame(sanctum),q=yard(art,f.x,f.z,-f.angle),base=art.floor(f.x,f.z)+.16;
  art.prism(sanctum,base-.20,.68,'#a99c86','#cfbf9f');
  templeTower(art,...q.at(-.35,0),base+.48,-f.angle,1.05,1.06,'#ddc499');
  for(const face of walls(art,sanctum)){
    face.ledge(0,1,base+.28,base+.36,.105,'#e1d2ad');
    for(let j=0;j<Math.max(2,Math.round(face.length/.34));j++){
      const n=Math.max(2,Math.round(face.length/.34));
      doorOn(art,face,(j+.5)/n,base+.053,.135,.22,'#e0cf9f','#7e7160','round');
    }
  }
  yield;
  for(const [i,building] of surveyed.beer.entries()){
    if([3,4,5,6,7,8,9,13].includes(i))continue;
    const ring=exterior(building.p as Ring),[x,z]=middle(ring);
    const ground=art.floor(x,z),top=ground+(i===10?.39:.30);
    const blue=i===11||i===12,light=i===0||i===3;
    art.prism(ring,ground-.27,top-ground+.27,light?'#dbd0b7':'#ab9e8b',blue?'#63849c':'#b9ae98');
    roofEdge(art,ring,top,blue?'#52778e':'#d9cdb4',.061);
    if(i===10||i===11){
      const f=frame(ring),q=yard(art,f.x,f.z,-f.angle);
      for(let u=-f.w*.42;u<f.w*.44;u+=.31){
        const [a,b]=q.at(u,f.d*.43),p=art.floor(a,b);
        flutedColumn(art,a,b,p,.37,.023,plaster);
      }
    }
    if(i%4===0)yield;
  }
  const paving=yard(art,-1686.21,-1273.58,.40);
  for(let i=-5;i<=5;i++){
    art.path([paving.at(i*.28,-.37),paving.at(i*.28,.33)],.012,.163,'#a9987d');
  }
  boundary(art,[[-1683.04,-1272.01],[-1682.34,-1271.72],[-1681.66,-1271.49]],'rail','#9d8768');
  const slope:Ring=[[-1702.5,-1281],[-1696.1,-1285.6],[-1691.3,-1280],[-1693.6,-1274],[-1695.3,-1270],[-1699.1,-1271.7],[-1703,-1277.9]];
  const shelves:Ring[]=[
    [[-1701.5,-1279.2],[-1698.2,-1281.8],[-1694.03,-1280.21],[-1693.6,-1278.12],
      [-1696.05,-1276.43],[-1698.55,-1276.8]],
    [[-1701.32,-1276.45],[-1698.18,-1275.36],[-1697.78,-1272.44],[-1699.11,-1272.25],[-1700.82,-1273.91]],
    [[-1696.92,-1275.57],[-1694.68,-1276.23],[-1693.8,-1273.7],[-1694.59,-1271.0],[-1695.95,-1272.35]],
  ];
  for(const [i,shelf] of shelves.entries()){
    art.grade(shelf,.04,['#b4a995','#b6ad99','#aca18c'][i]);
    const accent=shelf.slice(0,4);
    art.path(accent,.14,.065,'#968c79');
    along(accent,.75,([x,z],heading,j)=>{
      const size=.30+j%3*.09;
      art.rock(x,z,size,.15+j%3*.045,art.floor(x,z)-.07,'#a79b84',heading);
    });
    yield;
  }
  rockSlope(art,slope,16,94);
  const ridge:Ring=[[-1696.9,-1266.8],[-1693.0,-1266.58],[-1687.16,-1266.22],[-1688.56,-1263.8],[-1695.4,-1265.15]];
  rockSlope(art,ridge,28,55);
  for(const [x,z] of [[-1693.7,-1279.4],[-1693.2,-1272.8],[-1687.9,-1270.2],[-1682.5,-1274.7],[-1687.1,-1279.1]]){
    art.tree(x,z,.57,'#788255');poleLight(art,x+.24,z-.14,.43);
  }
}

function* balapur(art:SiteArt){
  const ring=part('bal'),f=frame(ring),q=yard(art,f.x,f.z,-f.angle),base=art.floor(f.x,f.z)+.13;
  const width=f.w*.91,depth=f.d*.87,front=-depth*.5;
  art.prism(ring,base-.25,.257,'#908475','#c7b49b');
  q.box(0,0,width,depth,.055,base+.018,'#b89269');
  for(const u of [-width*.43,-width*.14,width*.14,width*.43]){
    for(const v of [front,depth*.46]){
      const [x,z]=q.at(u,v);flutedColumn(art,x,z,base+.055,.46,.044,'#e4cfa0','#ac7a58');
    }
  }
  q.box(0,depth*.46,width,.078,.39,base+.052,'#d5ae83');
  q.box(0,.29,.49,.34,.15,base+.04,'#ac6f4e');
  q.box(0,.29,.41,.26,.081,base+.17,'#dbc199');
  gable(art,q,0,0,width+.12,depth+.18,base+.53,.13,'#729dbb','#547c9b');
  const opening=walls(art,q.rectangle(0,0,width+.05,depth+.03))[0];
  opening.ledge(0,1,base+.47,base+.56,.067,'#204561');
  word(opening,'BALAPUR GANESH',.5,base+.518,.020,'#fff0c4',false,.071,'lamp');
  wideSteps(art,q,0,front-.03,width*.76,.112,.27,base-.049,'#b6a68f',4);
  const lane:Ring=[[364.25,1052.83],[364.18,1053.30],[364.39,1053.82],[364.4,1054.02]];
  walk(art,lane,.73,'#b9a881',.11);
  boundary(art,[[363.61,1053.75],[363.45,1054.14],[363.49,1055.39],[364.74,1055.65],[365.19,1055.28],[365.39,1054.24]],'stone','#ac9278');
  art.grade([[362.77,1052.53],[364.78,1052.93],[365.16,1053.48],[363.74,1053.76],[362.79,1053.35]],.073,'#b1a28d');
  art.tree(363.02,1054.61,.77,'#647f50');
  for(const p of [[363.1,1053.73],[365.57,1053.77]])poleLight(art,p[0],p[1],.56);
}


function minaret(art:SiteArt,x:number,z:number,y:number) {
  art.cylinder(x,z,.159,.17,y,'#b5a18c',10,.141);
  art.cylinder(x,z,.138,1.23,y+.16,'#d7c7a9',12,.112);
  for(const [i,level] of [.32,.48,.65,.81,.98,1.16].entries()){
    const radius=.16-i*.0025;
    art.cylinder(x,z,radius,.037,y+level,'#a89578',16,radius);
    art.cylinder(x,z,radius-.01,.033,y+level+.034,'#dcc9a7',16,radius+.013);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      art.ellipsoid(x+(radius-.017)*Math.cos(a),z+(radius-.017)*Math.sin(a),y+level+.10,
        .018,i%2?.029:.021,.017,i%2?'#ddcbb0':'#b4a287');
    }
  }
  art.cylinder(x,z,.144,.21,y+1.38,'#d3c3a3',12,.138);
  art.dome(x,z,.174,.29,y+1.58,'#ded2b8');
  art.cylinder(x,z,.016,.11,y+1.85,'#9b855a',8,.006);
}

function* musheerabad(art:SiteArt){
  const q=yard(art,348.8,-147.94,-1.78),y=art.floor(348.8,-147.94)+.15;
  const yardRing:Ring=[[343.72,-150.0],[350.36,-151.14],[351.03,-149.92],[351.62,-146.23],
    [347.71,-145.47],[344.16,-144.96]];
  art.grade(yardRing,.10,'#c1b39e');
  boundary(art,[[344.01,-146.58],...yardRing.slice(0,3),[351.29,-148.04]],'stone','#9e937b');
  boundary(art,[[351.44,-146.83],...yardRing.slice(3),[344.11,-145.65]],'stone','#9e937b');
  const passage:Ring=[[351.71,-147.44],[351.27,-147.42],[350.45,-147.59],[349.93,-147.67]];
  walk(art,passage,.38,'#c7b8a0',.136);
  for(let i=0;i<4;i++){
    const run=yard(art,346.24+i*.86,-145.88-i*.14,-.16),h=art.floor(...run.at(0,0))+.026;
    openArch(art,run,.78,.54,h,.41,.47,.22,'#bdae96','#d5c3a4');
    run.box(0,.225,.78,.37,.053,h+.46,'#b2a38d');
    run.box(0,.34,.78,.085,.42,h,'#928572');
  }
  // The north sarai sits inside the wall, following the original low roof line.
  const northSarai=yard(art,348.04,-150.45,-.172);
  for(let i=0;i<5;i++){
    const u=(i-2)*.49,at=northSarai.at(u,0),base=art.floor(...at)+.043;
    const bay=yard(art,...at,northSarai.turn);
    openArch(art,bay,.48,.32,base,.275,.34,.08,'#c9b99d','#e3d3b6');
    bay.box(0,-.142,.50,.083,.32,base,'#ad9d82');
    bay.box(0,-.072,.50,.33,.063,base+.329,'#b7a78d');
  }
  walk(art,[[343.5,-146.08],[344.16,-146.17],[345.4,-146.63],[346.55,-147.1]],.53,'#bfaf95',.137);
  q.box(0,0,3.91,2.13,.36,y-.30,'#9b8b77');
  q.box(0,.85,3.79,.30,.99,y,'#beb19b');
  for(const s of [-1,1])q.box(s*1.75,.01,.23,1.88,.99,y,'#c7baa3');
  for(let i=0;i<5;i++){
    const u=(i-2)*.68,position=q.at(u,-.84);
    const archYard=yard(art,...position,q.turn);
    openArch(art,archYard,.69,i===2?.51:.45,y,.82,.99,.17,plaster,'#e4d7bb');
    for(const sign of [-1,1]){
      const x=u+sign*.26;
      q.box(x,-.969,.048,.059,.49,y+.06,'#aa977b');
      q.box(x,-.999,.071,.078,.057,y+.52,'#b8a384');
      art.beam(q.point(x,-.985,y+.58),q.point(x,-1.098,y+.72),.045,'#bea989');
      art.beam(q.point(x,-1.098,y+.72),q.point(x,-1.035,y+.833),.048,'#d1bd9d');
      art.box(...q.at(x,-1.048),.082,.088,.039,y+.819,'#e1cdb0',q.angle);
    }
  }
  q.box(0,0,3.72,2.08,.139,y+.95,'#cebfa8');
  q.box(0,-.96,3.78,.11,.103,y+1.03,'#d4c3a6');
  for(let i=0;i<19;i++){
    const [x,z]=q.at((i-9)*.184,-1.006);
    art.arch(x,z,y+1.086,.148,.119,-q.turn+Math.PI,'#e8dabe',true);
    art.arch(x,z,y+1.088,.095,.079,-q.turn+Math.PI,'#a89a86',true);
  }
  for(const u of [-1.78,1.78])minaret(art,...q.at(u,-.75),y);
  yield;

  // The covered prayer passage sits in front of the older hall.
  const court=yard(art,346.47,-148.02,-.17),base=art.floor(346.47,-148.02)+.105;
  const courtFloor=court.rectangle(0,0,3.15,1.82);
  art.prism(courtFloor,base-.24,.26,'#9b9080','#d5cbb8');
  for(const side of [-1,1]){
    for(let i=0;i<7;i++){
      const [x,z]=court.at((i-3)*.47,side*.83);
      flutedColumn(art,x,z,base,.67,.041,'#d7cfbb','#b8a889');
    }
    court.box(0,side*.87,3.36,.14,.12,base+.61,'#af9f84');
    court.box(0,side*.91,3.40,.055,.061,base+.702,'#cfc3ad');
  }
  for(let i=0;i<8;i++){
    const t=i/8,v=Math.PI*t,v2=Math.PI*(i+1)/8;
    const z=Math.cos(v)*.88,z2=Math.cos(v2)*.88;
    const h=base+.76+.26*Math.sin(v),h2=base+.76+.26*Math.sin(v2);
    art.surface([court.point(-1.63,z,h),court.point(1.63,z,h),court.point(1.63,z2,h2),court.point(-1.63,z2,h2)],
      i%2?'#889a92':'#a4b1a4','metal');
    for(const u of [-1.6,-.8,0,.8,1.6])art.beam(court.point(u,z,h+.012),court.point(u,z2,h2+.012),.019,'#798780');
  }
  const westGate=yard(art,344.12,-146.03,1.36);
  openArch(art,westGate,1.05,.63,art.floor(344.12,-146.03),.58,.74,.19,'#caba9e','#ab987a');
  const east=yard(art,351.25,-147.41,1.45),gateY=east.grade(0,0);
  for(const u of [-.37,0,.37]){
    const bay=yard(art,...east.at(u,0),east.turn);
    openArch(art,bay,.37,u===0?.24:.21,gateY,u===0?.54:.43,.63,.18,'#bfae94','#ded0b4');
  }
  east.box(0,0,1.17,.26,.051,gateY+.62,'#d6c4a3');
  for(const u of [-.52,-.25,.25,.52]){
    const at=east.at(u,-.076);
    art.cylinder(...at,.038,.235,gateY+.65,'#c9b797',10,.031);
    art.cylinder(...at,.045,.028,gateY+.80,'#e0cca9',10);
    art.dome(...at,.042,.087,gateY+.879,'#d5c2a1');
  }
  const rooms:Ring[]=[
    [[343.98,-149.82],[344.51,-149.91],[344.60,-149.15],[344.04,-149.06]],
    [[344.55,-149.90],[345.20,-149.96],[345.29,-148.83],[344.63,-148.75]],
  ];
  for(const room of rooms){
    const [x,z]=middle(room),base=art.floor(x,z);
    art.prism(room,base-.12,.41,'#a99a81','#c0af92');
    roofEdge(art,room,base+.29,'#c6b59c',.058);
  }
}

function academicBlock(art:SiteArt,ring:Ring,height:number,color:string,heading:MapPoint,caption?:string) {
  const [x,z]=middle(ring),y=art.floor(x,z),top=y+height;
  art.prism(ring,y-.45,height+.45,color,'#afad9d');
  roofEdge(art,ring,top,'#d2c9ae',.09);
  const faces=walls(art,ring),front=edgeFacing(faces,...heading);
  for(const face of faces){
    const floors=Math.max(2,Math.round(height/.37)),bays=Math.max(1,Math.round(face.length/.43));
    for(let level=0;level<floors;level++){
      const h=y+.16+level*(height-.22)/floors;
      face.ledge(0,1,h-.067,h-.025,.043,'#b8ad95');
      for(let i=0;i<bays;i++){
        const t=(i+.5)/bays,d=.32/bays,windowTop=h+.19;
        face.panel(t-d,t+d,h-.01,windowTop,'#dbd1b8','solid',.026);
        face.panel(t-d*.84,t+d*.84,h+.015,windowTop-.027,'#617479','glass',.036);
        face.panel(t-.018/bays,t+.018/bays,h+.006,windowTop-.019,'#ddd4bd','solid',.041);
        if((i+level*3)%8===2)face.panel(t-d*.79,t+d*.79,h+.024,windowTop-.037,'#ddbc81','window-light',.04);
      }
    }
  }
  if(caption){
    const [a,,b]=front.point(.51,y,.43);
    const q=yard(art,a,b,Math.atan2(-front.nx,front.nz));
    q.box(0,0,Math.min(front.length*.80,1.84),.89,.108,y+.52,'#c9c5af');
    for(const u of [-.66,-.22,.22,.66]){
      const [px,pz]=q.at(u,.34);flutedColumn(art,px,pz,art.floor(px,pz),.55,.031,'#c5bdad');
    }
    if(front.length>1.1)word(front,caption,.5,y+.693,Math.min(.026,front.length/125),'#4d686b',false,.04);
  }
}

// Plot edges follow the aerial survey west of the teaching campus.
const researchPlots:Ring[]=[
[[-599.37,890.55],[-591.8,896.12],[-604.05,911.04],[-610.07,901.91]],
  [[-591.35,896.45],[-586.23,900.13],[-594.36,913.49],[-603.61,911.38]],
  [[-609.63,902.8],[-603.61,911.93],[-610.41,918.95],[-616.76,913.6]],
  [[-603.61,912.16],[-595.25,917.61],[-602.83,925.19],[-610.29,919.4]],
  [[-616.65,914.16],[-610.52,919.29],[-616.87,926.53],[-622.77,920.96]],
  [[-610.63,919.84],[-603.05,925.63],[-607.73,932.09],[-616.53,927.19]],
  [[-602.61,926.08],[-594.36,931.2],[-599.49,937.89],[-607.29,932.54]],
  [[-594.03,931.98],[-586.67,936.33],[-592.35,944.01],[-599.04,938.56]],
  [[-594.69,917.73],[-587.01,923.52],[-594.14,930.65],[-602.27,925.41]],
  [[-586.67,923.52],[-580.32,927.53],[-586.34,935.66],[-593.47,930.98]],
  [[-585.67,899.46],[-579.54,903.02],[-585.0,910.93],[-591.46,907.26]],
  [[-579.21,903.58],[-572.19,908.04],[-577.31,915.83],[-584.55,911.15]],
  [[-571.74,908.15],[-564.27,913.27],[-569.73,920.18],[-576.98,916.17]],
  [[-563.72,913.38],[-558.03,917.06],[-563.61,924.63],[-569.29,920.51]],
  [[-591.69,907.81],[-585.33,911.6],[-589.46,918.06],[-595.47,914.72]],
  [[-584.78,911.82],[-577.65,916.39],[-581.88,923.07],[-589.12,918.51]],
  [[-577.31,916.61],[-570.18,920.96],[-575.53,928.53],[-581.43,923.52]],
  [[-569.62,921.18],[-563.83,925.08],[-570.51,933.43],[-575.08,928.98]],
  [[-563.16,925.41],[-557.03,929.31],[-562.38,936.22],[-569.85,933.77]],
  [[-570.29,934.21],[-562.94,936.66],[-569.07,945.24],[-576.53,942.23]],
  [[-561.82,936.88],[-555.81,940.56],[-562.05,948.13],[-568.4,945.57]],
  [[-577.2,942.68],[-569.51,946.02],[-575.86,953.26],[-583.22,948.47]],
  [[-569.07,946.46],[-562.94,948.8],[-569.18,955.6],[-575.19,953.59]],
  [[-556.81,930.2],[-550.9,933.54],[-555.58,940.0],[-561.38,936.33]],
];

function* agriculture(art:SiteArt){
  for(const [i,building] of surveyed.college.entries()){
    const ring=exterior(building.p as Ring);
    academicBlock(art,ring,[1.18,.78,.98,.86,1.04,.72,.66][i],
      ['#d4c6aa','#bbaf96','#e0d1b1','#c6bbab'][i%4],[.7,.67],i===0?'COLLEGE OF AGRICULTURE':undefined);
    yield;
  }
  const avenue:Ring=[[-489.55,934.8],[-491.24,932.67],[-492.55,930.3],[-493.27,929.15]];
  walk(art,avenue,.53,'#bdb59d',.119);
  const plaza:Ring=[[-493.94,929.28],[-491.44,928.58],[-490.17,930.19],[-491.63,931.59]];
  art.grade(plaza,.12,'#b7ae95');
  for(const [x,z] of [[-490.62,929.6],[-492.08,932.47],[-493.12,933.42],[-497.82,935.12],[-512.15,915.72]]){
    art.tree(x,z,.64,'#6c8253');poleLight(art,x+.52,z,.64);
  }
  boundary(art,[[-505.47,899.14],[-501.99,902.27],[-496.61,902.96],[-492.05,906.25],[-487.43,909.27],[-480.57,910.41]],'stone','#a69e86');

  const soils=['#7d905d','#9f985f','#968563','#a38963','#718962','#89986a','#9d8b66','#ada17c'];
  for(const [i,ring] of researchPlots.entries()){
    const center=middle(ring);
    const [a,b,c,d]=ring.map(([x,z]):MapPoint=>[x+(center[0]-x)*.04,z+(center[1]-z)*.04]);
    art.grade(ring,.047,'#a8997c');
    art.grade([a,b,c,d],.065,soils[i%soils.length]);
    if(i%4!==1){
      for(let j=1;j<14;j++){
        const t=j/14;
        art.path([[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],
          [d[0]+(c[0]-d[0])*t,d[1]+(c[1]-d[1])*t]],.048,.077,
          j%3===0?'#a8a67d':'#828258');
      }
    }
    if(i%3===0)yield;
  }
  const campusGroves:Ring[]=[
    [[-521,910],[-517,907],[-511,910],[-513,913],[-517,918],[-520,916]],
    [[-511,916],[-507.7,917.1],[-504.2,920.7],[-506.53,922.8],[-510.6,918.6]],
    [[-500.8,910],[-496,912.2],[-492.7,918.1],[-494.5,920.3],[-498.6,917.4]],
    [[-496.5,930.6],[-494,934.3],[-496.3,936],[-500.4,938.5],[-502.8,935.6]],
  ];
  for(const [i,ring] of campusGroves.entries())yield* grove(art,ring,.92,i+31,[],.57);
}

function* sundarayya(art:SiteArt) {
  const perimeter:Ring=[[345.16,74.35],[346.07,79.63],[349.13,79.13],[353,77.81],[357.46,72.34],
    [353.61,69.42],[349.08,66.14],[346.34,70.24]];
  const lawn:Ring=[[346.44,74.31],[347.9,72.12],[350.5,71.78],[352.42,72.82],[353.93,74.33],[352.71,76.38],
    [350.52,77.27],[347.85,76.39]];
  art.grade(perimeter,.053,'#788566');
  art.grade(lawn,.077,'#93a174');
  const loop:Ring=[[346.41,74.2],[346.8,71.85],[348.63,70.2],[350.6,70.2],[352.66,71.39],[354.81,72.94],
    [354.24,74.82],[352.8,76.79],[350.6,77.72],[348.27,77.45],[346.92,76.04],[346.41,74.2]];
  walk(art,loop,.26,'#baa98c',.118);
  walk(art,[[348.65,80.1],[348.99,79.24],[349.77,78.38],[349.86,77.64],[349.74,76.02],[350.22,74.42],[351.5,73.36],[352.85,72.17]],.26,'#c0af8d',.131);
  const openEdge:Ring=[[349.21,79.06],...perimeter.slice(3),...perimeter.slice(0,2),[348.16,79.26]];
  boundary(art,openEdge,'rail','#62766a');
  along(loop,1.95,([x,z],a,i)=>{if(i%2===0)bench(art,x+.19,z-.16,a);});
  litWalk(art,loop,2.6,.22);
  const [x,z]=[348.65,79.28],q=yard(art,x,z,-.30),y=art.floor(x,z);
  for(const u of [-.45,.45])q.box(u,0,.104,.13,.48,y-.04,'#a0977a');
  yield* grove(art,perimeter,.66,13,[lawn],.69);
  const ring=part('sund'),f=frame(ring),base=art.floor(f.x,f.z),height=1.37;
  academicBlock(art,ring,height,'#caac91',[-.77,-.64]);
  const front=edgeFacing(walls(art,ring),-.77,-.64);
  front.ledge(.06,.96,base+.5,base+.685,.143,'#9e6259');
  word(front,'SUNDARAYYA VIGNANA KENDRAM',.51,base+.574,Math.min(.033,front.length/160),'#f1dec0',false,.152,'lamp');
  for(const t of [.15,.42,.55,.72,.89])front.ledge(t-.015,t+.015,base+.02,base+1.34,.112,'#bfb398');
  const top=base+height,roof=yard(art,f.x,f.z,-f.angle);
  for(let i=0;i<3;i++)for(let j=0;j<9;j++){
    const u=-f.w*.34+j*f.w*.082,v=(i-1)*f.d*.23;
    roof.box(u,v,f.w*.076,f.d*.19,.056,top+.026,i%2?'#4f6879':'#516d84');
    roof.box(u,v,f.w*.071,.013,.009,top+.083,'#95a3a4');
  }
  const [px,,pz]=front.point(.5,base,.19);
  walk(art,[[px,pz],[px+front.nx*.45,pz+front.nz*.45]],.76,'#bfae95',.127);
}


function* ramanthapur(art:SiteArt) {
  const bank:Ring=[[817.9,45.19],[812.2,46.3],[807.6,47.41],[802.8,48.57],[797.75,49.85],
    [793.14,50.95],[788.5,52.27],[785.1,53.2],[783.16,54.12]];
  const shoulder:Ring=[[783.48,52.23],[785.78,51.84],[793.0,50.3],[800.56,48.36],[806.81,46.77],
    [814.48,45.01],[818.22,44.09],...bank];
  art.grade(shoulder,.072,'#ae9978');
  walk(art,bank,.48,'#cbb79c',.113);
  art.lakeWalk(bank,.113);
  const crest:Ring=[[817.69,44.76],[810.02,46.34],[801.78,48.30],[793.11,50.56],[785.13,52.51],[783.64,53.1]];
  boundary(art,crest,'stone','#a09277');
  along(crest,.64,([x,z],heading,i)=>{
    if(i%4!==0)art.rock(x+Math.sin(heading)*.27,z-Math.cos(heading)*.27,.11+(i%3)*.062,
      .11,art.floor(x,z)-.066,i%2?'#9a9074':'#b5a78c',heading);
  });
  const back=ramanthapurWater.slice(0,18);
  for(let i=1;i<back.length;i++){
    const [x,z]=back[i-1],[u,v]=back[i];
    // Riparian cover follows the irregular urban edge and leaves the inlets open.
    if(i===3||i===11||i===15)continue;
    const side=Math.atan2(v-z,u-x);
    const shift=(p:MapPoint):MapPoint=>[p[0]+Math.sin(side)*.18,p[1]-Math.cos(side)*.18];
    along([shift([x,z]),shift([u,v])],.62,([a,b],heading,j)=>{
      if((j+i)%3===0)art.tree(a,b,.33+(j%4)*.07,planting[(i+j)%5]);
      else art.ellipsoid(a,b,art.floor(a,b)+.059,.142,.092,.18,planting[(i+j)%5],heading);
    });
    yield;
  }
  const east:Ring=[[817.83,46.7],[818.48,45.54],[818.3,44.67],[817.8,44.38]];
  walk(art,east,.47,'#b9a991',.12);
  const q=yard(art,817.54,44.7,-.48),y=art.floor(817.54,44.7);
  q.box(0,0,.49,.43,.127,y-.081,'#978c75');
  for(let i=-2;i<=2;i++)q.box(i*.075,0,.016,.34,.021,y+.048,'#6f796e');
  const west:Ring=[[782.15,54.2],[783.51,53.36],[784.52,52.86]];
  walk(art,west,.42,'#bfac8c',.113);
}

function* masab(art:SiteArt,_survey?:unknown,_site?:unknown,sculpted=false) {
  const {point:[x,z],plinth}=masabStatue;
  // Leave room between the water and the existing western carriageway.
  const landward:Ring=[[1293.94,1263.3],[1294.71,1269.9],[1294.98,1278.7],[1295.15,1288.1],
    [1295.34,1297.5],[1295.87,1308.2],[1296.16,1317.4],[1296.08,1325.1],
    [1295.99,1330.61],[1295.96,1331.71],[1295.91,1338.6],[1295.73,1344.7],[1295.62,1347.0]];
  const bank:Ring=masabBundShore.slice(0,15).map(([a,b])=>[a+.16,b]);
  const terrace:Ring=[[1293.47,1330.75],[1294.31,1330.40],[1295.48,1330.57],[1295.46,1332.32],
    [1294.25,1332.43],[1293.48,1332.16]];
  const q=yard(art,x,z,0);
  const y=art.floor(x,z);
  art.prism(terrace,y-.23,.32,'#96927e','#bdb498');
  const apron:Ring=[[1293.63,1330.78],[1294.30,1330.52],[1295.14,1330.63],[1295.15,1332.18],
    [1294.30,1332.30],[1293.67,1332.08]];
  art.grade(apron,.104,'#c8bea4');
  q.box(0,0,.75,.62,.103,y+.09,'#958c75');
  q.box(0,0,.67,.53,.065,y+.186,'#ada28a');
  q.box(0,0,.59,.49,.031,y+plinth-.031,'#c0b59b');
  if(!sculpted)art.profile(x,z,y+plinth,[[0,.205],[.084,.19],[.30,.105],[.38,.063],[.46,.045],[.49,0]],'#a99c80',16);
  const path:Ring=landward.map(([a,b])=>[a-.33,b]);
  walk(art,path,.32,'#b4ac95',.081);
  art.lakeWalk(path,.081);
  walk(art,[[1295.99,1331.21],[1295.54,1331.21],[1295.10,1331.19],[1294.85,1331.04]],.47,'#c6baa1',.112);
  boundary(art,bank,'rail','#6b786c');
  for(const edge of [landward.slice(0,9),landward.slice(9)]){
    boundary(art,edge,'stone','#8e8a76');
    yield;
  }
  for(const at of [[1295.97,1330.92],[1295.96,1331.49]] as Ring){
    art.box(...at,.108,.13,.33,art.floor(...at)+.02,'#afa38b');
  }
  boundary(art,[landward[0],bank[0]],'stone','#8e8a76');
  boundary(art,[landward[landward.length-1],[1294.06,1346.94],bank[bank.length-1]],'rail','#68786e');
  litWalk(art,path,4.6,.14);
  const gardenBeds:Ring[]=[bank.slice(0,8),bank.slice(11)];
  for(const line of gardenBeds){
    const beds:Ring=line.map(([a,b]):MapPoint=>[a+.22,b]);
    art.path(beds,.39,.059,'#788062');
  }
  const naturalShore:Ring[]=[
    [[1290.5,1349.6],[1287.8,1351.1],[1281.6,1352.85],[1273,1352.77],[1264.8,1352.87]],
    [[1236.7,1319],[1229.2,1323.24],[1234.13,1332.24],[1240.65,1341.86]],
  ];
  for(const [i,line] of [bank,...naturalShore].entries()){
    along(line,i===0?1.13:1.25,([a,b],heading,j)=>{
      if(b>1329.7&&b<1332.75)return;
      const dx=i===0?.34:i===2?-.36:0,dz=i===1?.20:0;
      art.ellipsoid(a+dx,b+dz,art.floor(a+dx,b+dz)+.123,.16,.17,.25,planting[j%5],heading);
      if(j%3!==1)art.tree(a+dx+(i===0?.26:0),b+dz,.47+(j%5)*.118,planting[(j+1)%5]);
    });
    yield;
  }
  for(const b of [1328.49,1333.64,1337.19,1340.88])bench(art,1295.41,b,Math.PI*.5);
  signAt(art,1295.56,1330.53,1.53,.71,'MASAB LAKE PARK','#67796a');
}

function pathClearings(routes:Ring[],width:number):Ring[] {
  const outlines:Ring[]=[];
  for(const route of routes)for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[u,v]=route[i],length=Math.hypot(u-x,v-z)||1;
    const dx=(v-z)*width/length,dz=(x-u)*width/length;
    outlines.push([[x+dx,z+dz],[u+dx,v+dz],[u-dx,v-dz],[x-dx,z-dz]]);
  }
  return outlines;
}

function* pranavayu(art:SiteArt) {
  const perimeter:Ring=[[-473.2,-1431.8],[-475.7,-1435.6],[-477.15,-1440.1],[-478.9,-1445.8],
    [-481.42,-1451.2],[-484.65,-1457.0],[-486.1,-1464.1],[-486.19,-1470.79],[-487.47,-1476.28],
    [-486.42,-1478.54],[-474.7,-1477.93],[-467.57,-1476.2],[-464.5,-1480.71],[-459.72,-1486.44],
    [-453.41,-1484.76],[-448.14,-1482.33],[-443.52,-1478.98],
    [-444.53,-1473.04],[-438.74,-1471.32],[-439.25,-1467.77],[-440.21,-1464.19],[-436.80,-1459.96],
    [-431.08,-1458.70],[-430.72,-1455.10],[-433.76,-1450.78],[-436.97,-1446.10],[-443.44,-1447.14],
    [-449.67,-1448.19],[-453.68,-1449.06],[-458.95,-1450.38],[-461.92,-1447.72],[-462.15,-1444.62],
    [-464.2,-1442.34],[-465.91,-1436.21],[-468.48,-1432.27]];
  const circuit=closed(perimeter);
  const loops:Ring[]=[
    circuit,
    [[-467.58,-1476.23],[-467.65,-1472.4],[-466.03,-1468.11],[-461.17,-1464.86],[-455.9,-1465.77],
      [-449.65,-1468.6],[-444.71,-1472.82]],
    [[-456.9,-1465.55],[-457.4,-1460.4],[-455.4,-1457.18],[-450.4,-1454.91],[-446.45,-1452.78],[-440.55,-1449]],
    [[-481.87,-1451.8],[-478.34,-1451.0],[-474.3,-1452.19],[-469.0,-1454.49],[-464.92,-1453.05],[-462.38,-1448.91]],
    [[-448.2,-1482.31],[-451.65,-1487.64],[-448.04,-1491.08],[-442.73,-1493.34],[-439.99,-1497.79]],
  ];
  const clearings:Ring[]=[
    [[-481.9,-1472.1],[-475.2,-1473.02],[-476.81,-1467.65],[-479.76,-1467.22]],
    [[-448.4,-1467.2],[-442.55,-1467.23],[-441.45,-1464.1],[-445.97,-1462.1]],
    [[-474.6,-1454.7],[-472.0,-1457.1],[-467.5,-1457.60],[-466.3,-1450.0],[-470.8,-1445.6],[-473.4,-1447.6]],
  ];
  for(const ring of clearings)art.grade(ring,.067,'#a39370');
  for(const [i,line] of loops.entries()){
    art.path(line,i===0?.29:.21,.084,'#bca582');
    yield;
  }
  const buffers=pathClearings(loops,.34);
  yield* grove(art,perimeter,1.19,22,[...clearings,...buffers],.67);
  const outerGrove:Ring=[[-488,-1480],[-483,-1489],[-471,-1486],[-459,-1491],[-447,-1487],
    [-436,-1481],[-434,-1466],[-426,-1457],[-432,-1445],[-438,-1444],[-452,-1446],
    [-461,-1441],[-466,-1438],[-474,-1437],[-482,-1459]];
  yield* grove(art,outerGrove,2.55,92,[perimeter,...buffers],.57);
  for(const [i,ring] of clearings.entries())rockSlope(art,ring,i+17,36);

  const entrance:Ring=[[-474.39,-1429.86],[-473.31,-1431.63],[-472.11,-1431.99]];
  walk(art,entrance,.57,'#bfae8b',.1);
  const g=yard(art,-473.33,-1431.70,.49),y=g.grade(0,0);
  for(const u of [-.47,.47]){
    g.box(u,0,.17,.22,.56,y-.09,'#9d9279');
    g.box(u,0,.21,.24,.052,y+.46,'#c1b194');
  }
  g.box(0,0,1.11,.078,.158,y+.467,'#586d54');
  word(walls(art,g.rectangle(0,0,1.11,.078))[0],'PRANAVAYU',.5,y+.518,.022,'#eadfba',false,.019);
  boundary(art,[[-474.0,-1431.8],...perimeter.slice(1,10)],'posts','#788166');
  boundary(art,[[-472.71,-1431.93],...perimeter.slice(26).reverse()],'posts','#788166');
  for(const p of [[-481.3,-1451.0],[-459.77,-1450.53],[-442.25,-1463.50],[-464.97,-1470.54]]){
    bench(art,p[0],p[1],.63);
  }
}

function* bathukamma(art:SiteArt) {
  const outer:Ring=[[498.47,121.98],[499.69,118.97],[501.92,115.62],[503.37,114.60],[506.21,114.81],
    [509.34,115.43],[513.41,116.78],[515.3,118.18],[515.62,119.59],[514.91,122.42],[513.41,126.0],
    [511.4,129.02],[509.65,130.87],[506.91,129.18],[503.45,126.99],[500.4,124.82],[498.54,123.49]];
  art.grade(outer,.081,'#acac8c',[bathukammaWater]);
  const loop:Ring=[[499.39,121.95],[500.33,119.23],[502.45,116.17],[503.42,115.28],[506.23,115.39],
    [509.42,116.1],[513.17,117.53],[514.61,118.71],[514.84,119.89],[514.25,122.53],[512.72,126.15],
    [510.81,128.95],[509.72,130.0],[506.88,128.39],[503.91,126.45],[500.29,124.15],[499.13,122.97],[499.39,121.95]];
  walk(art,loop,.54,'#cabb9f',.139);
  boundary(art,[[498.67,122.94],...outer.slice(0,13),[508.36,130.04]],'rail','#7a8476');
  boundary(art,[[507.66,129.67],...outer.slice(13),[498.67,123.49]],'stone','#c0b598');
  const terraces:Ring=[[501.83,123.8],[503.36,124.75],[504.81,125.8],[506.63,127.17]];
  for(let i=0;i<5;i++){
    const line=terraces.map(([x,z]):MapPoint=>[x-i*.063,z+i*.074]);
    art.path(line,.12,.111+i*.025,i%2?'#aaa28e':'#bbad93');
  }
  const entry:Ring=[[509.32,131.62],[509.57,131.16],[509.70,130.42],[509.74,129.98]];
  walk(art,entry,.63,'#baac93',.134);
  walk(art,[[497.96,123.28],[498.36,123.32],[499.16,123.1]],.48,'#b9aa90',.129);
  litWalk(art,loop,2.45,-.13);
  for(const [i,[x,z]] of [[503.46,115.54],[507.06,115.65],[512.45,117.81],[514.91,119.25],[512.64,125.3],[499.04,122.37]].entries()){
    art.tree(x,z,.38+(i%3)*.076,planting[i%5]);
    if(i%2===0)bench(art,x+.26,z+.13,.8);
  }
  yield;
}

export const neighborhoodLandmarkBuilders:Record<NeighborhoodLandmarkKey,(art:SiteArt)=>Generator<void>>={
  'neighborhood-landmark:mushk':mushkMahal,
  'neighborhood-landmark:beer':beeramguda,
  'neighborhood-landmark:bal':balapur,
  'neighborhood-landmark:mosque':musheerabad,
  'neighborhood-landmark:college':agriculture,
  'neighborhood-landmark:ram':ramanthapur,
  'neighborhood-landmark:masab':masab,
  'neighborhood-landmark:forest':pranavayu,
  'neighborhood-landmark:bath':bathukamma,
  'neighborhood-landmark:sund':sundarayya,
};
