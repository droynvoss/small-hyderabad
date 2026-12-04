import * as T from 'three';
import { createPedestrians } from './site-pedestrians';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { gable, yard } from './heritage-district-kit';
import { seededRandom } from './geo.mjs';
import type { MapPoint } from './transit-data';
import type { CitySite } from './city-site-places';
import survey from './civic-and-school-survey.json';

const paths=survey.deer.paths as Ring[];
const entrance:[number,number]=[1260.30,766.86];
const forecourt:Ring=[[1257.98,770.56],[1261.63,771.88],[1263.12,767.39],[1259.42,765.99]];
const entryWalk:Ring=[[1261.8,770.65],[1261.55,769.7],[1261.21,768.9],[1261.53,767.92],[1261.76,766.9]];
const boarding:Ring=[[1263.1,764.09],[1261.46,763.69],[1259.28,763.43],paths[1][39]];
const loop=[...boarding,...paths[1].slice(37,39).reverse(),...paths[0].slice().reverse(),...paths[1].slice(5,40),
  ...boarding.slice(0,-1).reverse().map(([x,z]):MapPoint=>[x,z-.19])];
const meadow:[number,number,number,number][]=[
  [1263.5,735.6,2.65,1.89],[1266.5,688.8,3.45,2.41],[1273.4,715.6,3.26,2.39],
  [1282.7,692.5,3.56,2.48],[1290.9,746.1,2.98,2.13],[1281.8,723.8,2.86,2.02],
];
const wood='#59493b',iron='#4d5249',ochre='#a88e68',sand='#ad9675';

const woodland:[number,number,number,number][]=[
  [1258.4,663,6.5,5.1],[1275.4,674,10.7,6.4],[1286.6,683.2,5.3,6.5],
  [1267.5,699.1,6.7,5.5],[1282.7,708.7,7.6,5.2],[1266.5,721.4,8.0,5.1],
  [1287.5,731.7,4.1,5.7],[1265.6,755.5,6.6,4.6],[1280.56,748.17,6.2,5.0],
  [1300.7,707.5,4.3,12.2],[1300.7,735.9,4.0,8.5],
];
const trackEdges=[...paths,boarding].flatMap(path=>path.slice(1).map((point,i)=>{
  const [x,z]=path[i],dx=point[0]-x,dz=point[1]-z;
  return {x,z,dx,dz,length:dx*dx+dz*dz};
}));

function* scrubWoodland(art:SiteArt){
  const random=seededRandom(71130),trees:Ring=[];
  for(const [i,[x,z,w,d]] of woodland.entries()){
    const shape:Ring=oval(x,z,w,d,14,.43*i).map(([u,v])=>{
      const scale=.81+random()*.25;
      return [x+(u-x)*scale,z+(v-z)*scale];
    });
    art.grade(shape,.025,['#89946e','#87916b','#92966e','#838e65'][i%4]);
    for(let n=0;n<32;n++){
      const angle=random()*Math.PI*2,radius=Math.sqrt(random()),u=x+Math.cos(angle)*w*radius,v=z+Math.sin(angle)*d*radius;
      if(meadow.some(([a,b,rx,rz])=>((u-a)/(rx+.45))**2+((v-b)/(rz+.45))**2<1))continue;
      if(trackEdges.some(({x,z,dx,dz,length})=>{
        const t=Math.max(0,Math.min(1,((u-x)*dx+(v-z)*dz)/length));
        return (u-x-t*dx)**2+(v-z-t*dz)**2<.63**2;
      }))continue;
      if(trees.some(([a,b])=>(u-a)**2+(v-b)**2<1.23**2))continue;
      trees.push([u,v]);
      const k=random(),y=art.floor(u,v);
      if(k<.58)art.tree(u,v,.39+random()*.61,['#647550','#708258','#77845c','#808c61'][n%4],false,'canopy');
      else art.rock(u,v,.14+random()*.17,.11+random()*.14,y+.022,k>.80?'#849061':'#6e7d57',angle,'canopy');
    }
    yield;
  }
}

function blackbuck(art:SiteArt,x:number,z:number,turn:number,male:boolean,statue=false) {
  const d=yard(art,x,z,turn),y=d.grade(0,0)+(statue?.27:.042);
  const coat=statue?'#b58c58':male?'#5d4435':'#ac855b',white=statue?'#ceaa73':'#e4d8ba';
  art.rock(x,z,.15,.073,y+.138,coat,d.angle);
  art.ellipsoid(x,z,y+.126,.128,.035,.050,white,d.angle);
  art.beam(d.point(.09,0,y+.143),d.point(.162,0,y+.228),.040,coat);
  art.rock(...d.at(.176,0),.049,.035,y+.218,coat,d.angle);
  art.rock(...d.at(.213,0),.027,.026,y+.205,white,d.angle);
  for(const u of [-.091,.085])for(const v of [-.033,.033]){
    const bend=u<0?.015:-.012;
    art.beam(d.point(u,v,y+.137),d.point(u+bend,v,y+.071),.014,coat);
    art.beam(d.point(u+bend,v,y+.071),d.point(u-.022,v,y+.014),.009,coat);
    d.box(u-.021,v,.022,.016,.013,y+.003,iron);
  }
  for(const s of [-1,1]){
    art.beam(d.point(.158,s*.02,y+.241),d.point(.127,s*.059,y+.259),.012,coat);
    if(male){
      let previous=d.point(.16,s*.024,y+.244);
      for(let k=1;k<=6;k++){
        const t=k/6;
        const next=d.point(.16-.066*t+.006*Math.sin(t*12),s*(.024+t*.023+.006*Math.cos(t*12)),y+.244+.10*t);
        art.beam(previous,next,.012-.005*t,iron);
        previous=next;
      }
    }
  }
}

function gateway(art:SiteArt) {
  const q=yard(art,...entrance,.26),base=q.grade(0,0),front=-1.12;
  art.grade(forecourt,.046,'#b4a081');
  for(const s of [-1,1]){
    for(const v of [0,.54]){
      const y=q.grade(s*1.01,v);
      q.box(s*1.01,v,.16,.17,.75,y,wood);
      q.box(s*1.01,v,.21,.22,.09,y,'#827762');
    }
    q.box(s*.90,.27,.27,.90,.16,base+.67,'#53493c');
    for(let i=0;i<10;i++)q.box(s*(.20+i*.082),.36,.016,.027,.43,base+.069,iron);
    q.box(s*.57,.36,.80,.031,.049,base+.08,iron);
    q.box(s*.57,.36,.80,.031,.038,base+.39,iron);
  }
  for(let i=0;i<9;i++)q.box((i-4)*.245,.24,.052,.91,.07,base+.77,wood);
  q.box(0,-.16,2.20,.129,.21,base+.59,'#524437');
  const face=edgeFacing(walls(art,q.rectangle(0,-.16,2.20,.129)),.26,-.97);
  word(face,'MAHAVIR HARINA VANASTHALI',.5,base+.718,.015,'#e1ab65',false,.021);
  word(face,'NATIONAL PARK',.5,base+.633,.012,'#ddc499',false,.023);
  const [x,z]=q.at(0,front),y=art.floor(x,z);
  art.cylinder(x,z,.70,.19,y+.02,'#928774',28);
  art.cylinder(x,z,.72,.04,y+.21,'#b2a68d',28);
  art.cylinder(x,z,.65,.045,y+.25,'#818a58',28);
  art.cylinder(x,z,.16,.048,y+.294,'#b7aa91',12);
  art.ellipsoid(x,z,y+.38,.101,.07,.087,'#e1d8be');
  art.ellipsoid(x,z,y+.46,.059,.104,.044,'#eee5d4');
  art.rock(x,z,.046,.059,y+.54,'#f0e7d5');
  for(const s of [-1,1]){
    blackbuck(art,...q.at(s*.42,front),s>0?Math.PI-.56:.56,s>0,true);
    art.uplight(...q.at(s*.66,front-.51),2.1,3.8);
  }
  for(let i=0;i<10;i++){
    const angle=i*Math.PI/5;
    const u=x+Math.cos(angle)*.86,v=z+Math.sin(angle)*.86;
    const a=x+Math.cos(angle+Math.PI/5)*.86,b=z+Math.sin(angle+Math.PI/5)*.86;
    const floor=art.floor(u,v),next=art.floor(a,b);
    art.cylinder(u,v,.018,.17,floor+.040,'#a38c60',6);
    art.beam([u,floor+.189,v],[a,next+.189,b],.009,'#9d895f');
  }
  for(const [x,z] of [[1258.22,769.6],[1262.52,768.70],[1264.3,765.25],[1267.3,769.85]] as Ring)
    poleLight(art,x,z,.43);
}

function visitorShelter(art:SiteArt,x:number,z:number,w:number,d:number,turn:number,caption:string) {
  const q=yard(art,x,z,turn),base=q.grade(0,0);
  q.box(0,0,w,d,.14,base-.08,'#b4a187');
  q.box(0,-d*.32,w-.20,d*.30,.38,base+.06,'#b0a58f');
  for(const u of [-.44,0,.44])for(const v of [-.43,.43])q.box(w*u,d*v,.08,.08,.45,base+.06,iron);
  gable(art,q,0,0,w+.22,d+.22,base+.51,.15,'#65806d','#567466');
  const face=edgeFacing(walls(art,q.rectangle(0,d*.51,w,.052)),-Math.sin(turn),Math.cos(turn));
  word(face,caption,.5,base+.47,.016,'#e9dcc0');
  art.uplight(...q.at(0,d*.79),2.1,2.2);
}

function lookout(art:SiteArt) {
  const q=yard(art,1292.65,729.8,.42),base=q.grade(0,0);
  for(const x of [-.42,.42])for(const z of [-.35,.35]){
    q.box(x,z,.11,.11,1.32,base-.21,'#8e8370');
    art.beam(q.point(x,z,base+.02),q.point(-x,z,base+.98),.032,iron);
    art.beam(q.point(x,z,base+.30),q.point(x,-z,base+.97),.029,iron);
  }
  q.box(0,0,1.02,.87,.10,base+1.04,'#938165');
  for(const x of [-.47,.47])for(const z of [-.40,.40])q.box(x,z,.060,.06,.53,base+1.12,wood);
  for(const x of [-.47,.47])q.box(x,0,.05,.83,.04,base+1.36,wood);
  q.box(0,-.40,.95,.05,.04,base+1.36,wood);
  for(let i=0;i<12;i++)q.box(.17,.42+i*.071,.35,.100,.036,base+1.067-i*.083,iron);
  gable(art,q,0,0,1.15,1.01,base+1.63,.23,'#826855','#70594b');
}

export function* vanasthaliPark(art:SiteArt) {
  for(const [i,path] of paths.entries()){
    if(i===2)continue;
    art.path(path,i===3?.29:.53,.043,i===4?'#b19a74':sand);
    yield;
  }
  art.path(boarding,.68,.052,'#b4a07f');
  art.path(entryWalk,.34,.056,'#c2af91');
  gateway(art);
  yield;
  visitorShelter(art,1266.61,768.86,2.67,1.32,-1.28,'TICKETS');
  visitorShelter(art,1268.17,769.27,2.05,.84,-1.22,'SAFARI');
  visitorShelter(art,1269.07,765.85,1.62,.95,-1.28,'NATURE CENTRE');
  const sign=yard(art,1256.1,760.6,-.10),y=sign.grade(0,0);
  for(const side of [-1,1]){
    sign.box(side*.85,0,.065,.078,.55,y,iron);
    sign.box(side*.87,.22,.40,.033,.22,y+.16,'#48677a');
  }
  sign.box(0,0,1.77,.078,.13,y+.49,iron);
  word(edgeFacing(walls(art,sign.rectangle(0,0,1.77,.078)),0,1),'JUNGLE SAFARI',.5,y+.554,.018,'#d7b67c');
  lookout(art);
  yield;
  yield* scrubWoodland(art);
  for(const [i,[x,z,w,d]] of meadow.entries()){
    art.grade(oval(x,z,w,d,15,i*.24),.028,i%2?'#92926b':'#a3986c');
    for(let animal=0;animal<5;animal++){
      const angle=animal*2.2+i*.61,radius=.29+animal*.34;
      blackbuck(art,x+Math.cos(angle)*radius,z+Math.sin(angle)*radius*.72,angle,animal===0);
    }
    for(let j=0;j<12;j++){
      const a=j*2.4+i,r=.85+(j%4)*.14,u=x+Math.cos(a)*w*r,v=z+Math.sin(a)*d*r;
      art.rock(u,v,.12+(j%3)*.05,.10+(j%4)*.028,art.floor(u,v),j%3===0?'#a29475':'#75805c',a);
    }
    yield;
  }
}

export function vanasthaliActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage) {
  const group=new T.Group();
  group.name='site-activity';
  const crowd=createPedestrians(art,site.center,coverage,[{path:entryWalk,count:4,speed:.13,offset:.06}]);
  group.add(crowd.group);
  const van=new T.Group();
  group.add(van);
  const blocks:[number,number,number,number,number,number,string][]=[
    [0,.092,0,.63,.15,.253,'#716c47'],[.233,.202,0,.16,.167,.238,'#a49867'],
    [.264,.254,0,.063,.087,.210,'#475b58'],[-.093,.324,0,.45,.046,.27,'#b7ad7e'],
    [-.105,.181,0,.374,.05,.221,'#9c865d'],[.312,.095,0,.035,.061,.263,'#5e6055'],
    [-.323,.105,0,.025,.064,.258,'#58594c'],
  ];
  for(const side of [-1,1]){
    for(const x of [-.27,-.09,.10])blocks.push([x,.255,side*.119,.023,.126,.023,'#777961']);
    blocks.push([.312,.128,side*.081,.024,.034,.039,'#dccc8a']);
    blocks.push([-.319,.135,side*.096,.021,.035,.031,'#9f5347']);
  }
  const material=new T.MeshStandardMaterial({roughness:.88});
  applySiteCoverage(material,coverage,true);
  const body=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,blocks.length);
  const wheels=new T.InstancedMesh(new T.CylinderGeometry(.069,.069,.042,10).rotateX(Math.PI/2),material,4);
  const pose=new T.Object3D(),tint=new T.Color(),point=new T.Vector3(),heading=new T.Vector3();
  for(const [i,[x,y,z,w,h,d,color]] of blocks.entries()){
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.updateMatrix();
    body.setMatrixAt(i,pose.matrix);body.setColorAt(i,tint.set(color));
  }
  pose.scale.setScalar(1);
  for(let i=0;i<4;i++){
    pose.position.set(i%2?.20:-.208,.070,i<2?-.115:.115);pose.updateMatrix();
    wheels.setMatrixAt(i,pose.matrix);wheels.setColorAt(i,tint.set('#494943'));
  }
  van.add(body,wheels);
  const travel=new T.CatmullRomCurve3(loop.map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal');
  travel.arcLengthDivisions=450;
  const length=travel.getLength(),speed=.68,pause=5,acceleration=2.6;
  const driving=length/speed+acceleration;
  const update=(time:number)=>{
    crowd.update(time);
    const phase=(time+pause*.5)%(driving+pause)-pause;
    const distance=phase<=0?0:phase<acceleration?speed*phase*phase/(2*acceleration):
      phase>driving-acceleration?length-speed*(driving-phase)**2/(2*acceleration):speed*(phase-acceleration*.5);
    travel.getPointAt(distance/length,point);
    travel.getTangentAt(distance/length,heading);
    van.position.set(point.x-site.center[0],art.floor(point.x,point.z)+.056,point.z-site.center[1]);
    van.rotation.y=-Math.atan2(heading.z,heading.x);
  };
  update(0);
  return {group,update,maxSpan:108};
}
