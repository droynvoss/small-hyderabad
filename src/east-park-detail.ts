import { yard, type Yard } from './heritage-district-kit';
import { poleLight, walls } from './hitec-facade';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { lettering } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';

export type ForestPark='deer'|'shanthi'|'jatayu';
export const shanthiTrailhead:MapPoint=[1499.87,-118.17];
export const shanthiEntrance:MapPoint=[1502.91,-118.27];
const stem='#77694e',brick='#a7836b',stone='#c0ae8d',metal='#6b7c61',red='#b17c5a',warm='#f4d4a2';
const granite=['#a0967b','#af9f81','#948a71','#b7a98c'];

function shelter(art:SiteArt,[x,z]:MapPoint,turn:number,r=.82,tone='#92755a') {
  const q=yard(art,x,z,turn),y=q.grade(0,0);
  art.cylinder(x,z,r,.095,y-.022,'#b3a389',8);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,u=Math.cos(a)*r*.80,v=Math.sin(a)*r*.80;
    q.box(u,v,.087,.083,.69,y+.063,stem);
    q.box(u,v,.101,.097,.082,y+.688,stone);
    if(i%2===0)q.box(u*.92,v*.92,.21,.22,.077,y+.22,'#a79170');
  }
  art.cylinder(x,z,r*1.07,.045,y+.756,'#b9956f',8);
  art.cylinder(x,z,r*1.01,.299,y+.797,tone,8,r*.163);
  art.cylinder(x,z,r*.18,.065,y+1.08,'#aa8a68',8);
  art.box(x,z,.114,.122,.036,y+.717,warm,0,'lamp');
  art.glow(x,z,y+.72,1.85,2.1);
}

function paving(art:SiteArt,q:Yard,u:number,v:number,w:number,d:number) {
  art.grade(q.rectangle(u,v,w,d),.075,'#b5a387');
  const cols=Math.ceil(w/.36),rows=Math.ceil(d/.27);
  for(let i=0;i<rows;i++){
    const z=v+(i+.5)*d/rows-d*.5;
    for(let j=0;j<cols;j++){
      const x=u+(j+.5)*w/cols-w*.5;
      const [a,b]=q.at(x,z),y=art.floor(a,b)+.076;
      q.box(x,z,(w/cols)-.011,(d/rows)-.011,.016,y,
        ((i+j)%3===0?'#bba686':(i+j)%3===1?'#c6b79b':'#af9e84'));
    }
  }
}

function planter(art:SiteArt,[x,z]:MapPoint,r:number,tone=brick) {
  const ring=oval(x,z,r,r,12),hole=oval(x,z,r-.11,r-.11,12);
  const y=art.floor(x,z);
  art.prism(ring,y-.015,.16,tone,tone,[hole]);
  art.prism(oval(x,z,r+.025,r+.025,12),y+.137,.047,'#c5ab89','#c7b68e',[oval(x,z,r-.137,r-.137,12)]);
  art.grade(hole,.038,'#85815c');
  for(let i=0;i<12;i++){
    const angle=i*Math.PI/6,u=x+Math.cos(angle)*r*.65,v=z+Math.sin(angle)*r*.65;
    art.rock(u,v,.083,.10,art.floor(u,v)+.041,i%3===0?'#b68b57':'#78885c',angle);
  }
}

function play(art:SiteArt,q:Yard,u:number,v:number) {
  const y=q.grade(u,v);
  art.grade(q.rectangle(u,v,3.24,1.58),.034,'#af9978');
  const s=yard(art,...q.at(u-.84,v),q.turn);
  for(const a of [-.50,.50])for(const b of [-.28,.28]){
    art.beam(s.point(a,b,y+.04),s.point(a,0,y+.56),.028,'#648669');
    s.box(a,b,.076,.075,.039,y+.034,stone);
  }
  art.beam(s.point(-.53,0,y+.56),s.point(.53,0,y+.56),.030,'#a47956');
  for(const x of [-.26,.24]){
    for(const a of [-.067,.067])art.beam(s.point(x+a,0,y+.546),s.point(x+a,.017,y+.193),.008,'#797761');
    s.box(x,.017,.17,.083,.027,y+.173,'#aa725b');
  }
  const t=yard(art,...q.at(u+.62,v-.04),q.turn);
  for(const a of [-.19,.19])for(const b of [-.19,.19]){
    t.box(a,b,.046,.048,.50,y+.045,metal);
    t.box(a,b,.038,.039,.23,y+.521,red);
  }
  t.box(0,0,.47,.45,.075,y+.478,'#a88b62');
  for(const a of [-1,1])art.surface([t.point(0,0,y+.943),t.point(.317,0,y+.744),t.point(0,a*.33,y+.758)],'#a26f54');
  for(const a of [-.17,.17]){
    art.beam(t.point(.17,a,y+.535),t.point(.97,a,y+.113),.029,'#718c78');
    art.beam(t.point(-.17,a,y+.522),t.point(-.54,a,y+.065),.025,'#948c72');
  }
  for(let i=0;i<7;i++){
    t.box(-.54+i*.049,0,.062,.315,.026,y+.069+i*.066,'#aa9a7a');
    if(i<6){
      const a=.18+i*.132,b=a+.137,h=y+.526-i*.07;
      art.surface([t.point(a,-.145,h),t.point(a,.145,h),t.point(b,.145,h-.07),t.point(b,-.145,h-.07)],'#9da99a','metal');
    }
  }
}

function wallLine(art:SiteArt,edge:Ring,rail=false) {
  for(let i=1;i<edge.length;i++){
    const [a,b]=[edge[i-1],edge[i]],length=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(length/.61);
    const point=(t:number,h:number):Point3=>{
      const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
      return [x,art.floor(x,z)+h,z];
    };
    for(let j=0;j<n;j++){
      const t=j/n,end=(j+1)/n,h=rail?.14:.33;
      art.beam(point(t,h*.5),point(end,h*.5),h,'#a5997c',.103);
      art.beam(point(t,h),point(end,h),.051,'#c2ae8c',.13);
      if(j%4===0)art.beam(point(t,.01),point(t,rail?.40:.43),.13,stone);
      if(rail)for(const h of [.21,.33])art.beam(point(t,h),point(end,h),.017,metal);
    }
  }
}

function portal(art:SiteArt,[x,z]:MapPoint) {
  const q=yard(art,x,z,-.60),y=q.grade(0,0),blue='#577991',green='#8c9b70';
  paving(art,q,0,.83,2.48,1.38);
  for(const s of [-1,1]){
    for(let j=0;j<7;j++)q.box(s*.92,0,.285-(j%2)*.017,.31,.087,y+.05+j*.089,green);
    q.box(s*.92,0,.347,.37,.071,y+.67,'#aea882');
    q.box(s*1.38,.023,.62,.16,.36,y+.038,green);
    for(let j=1;j<11;j++){
      const u=s*(.05+j*.072);
      q.box(u,-.022,.012,.021,.44+(1-Math.abs(u))*.16,y+.09,'#56605a','metal');
    }
    q.box(s*.43,-.02,.70,.023,.025,y+.285,'#687064');
    q.box(s*.43,-.02,.70,.023,.025,y+.461,'#687064');
    poleLight(art,...q.at(s*1.29,.72),.86);
  }
  q.box(0,0,1.66,.09,.21,y+.664,blue);
  lettering(walls(art,q.rectangle(0,-.045,1.64,.044))[0],'BHAGYANAGAR NANDANAVANAM',y+.775,'#e6dcc3',.016,.5,.025);
}

export function* forestAmenities(art:SiteArt,key:ForestPark,gate:MapPoint) {
  if(key==='deer'){
    portal(art,gate);
    const q=yard(art,1669.23,-109.14,.53);
    paving(art,q,0,0,3.38,1.10);
    play(art,q,1.45,1.26);
    for(const p of [[1667.09,-108.42],[1670.58,-107.44],[1672.92,-108.41]] as Ring)planter(art,p,.38,'#a77c65');
    shelter(art,[1689.85,-103.35],.20,.66,'#887254');
    shelter(art,[1661.81,-79.58],.62,.64,'#9b7b5e');
    wallLine(art,[[1650.25,-97.85],[1658.86,-104.52],[1661.25,-110.82],[1663.15,-112.72]],true);
    wallLine(art,[[1667.22,-114.40],[1671.35,-113.07],[1684.4,-117.43],[1701.73,-127.15]]);
    art.path([[1666.61,-110.39],[1668.82,-109.28],[1670.18,-108.15]],.71,.079,'#baaa8f');
    yield;
  }
  if(key==='shanthi'){
    const q=yard(art,1498.40,-118.79,Math.PI/2),base=q.grade(0,0);
    paving(art,q,0,.37,2.06,2.32);
    play(art,q,-1.83,.94);
    for(const v of [1.81,2.41,3.01])for(const u of [-1.17,-.58,.08]){
      art.grade(q.rectangle(u,v,.43,.48),.053,'#837b5a');
      for(const side of [-1,1])q.box(u,v+side*.239,.461,.052,.053,base+.036,'#b59d80');
      for(let i=0;i<5;i++){
        const p=q.at(u-.14+i*.07,v+(i%2-.5)*.12);
        art.rock(...p,.063,.093,art.floor(...p)+.042,i%3===0?'#a38b54':'#70855f',i);
      }
    }
    shelter(art,[1496.06,-117.31],.24,.65,'#927956');
    art.path([[1499.87,-118.17],[1498.28,-118.61],[1496.06,-118.9],[1491.4,-118.9],[1484.36,-118.87]],.62,.076,'#bcac90');
    wallLine(art,[[1501.43,-119.78],[1501.25,-122.79],[1502.46,-126.53],[1501.57,-131.14]]);
    wallLine(art,[[1501.16,-116.67],[1500.83,-113.69],[1501.92,-109.89],[1501.47,-103.28]]);
    for(const p of [[1498.57,-117.43],[1496.49,-119.42],[1493.28,-118.4]] as Ring)poleLight(art,...p,.71);
    yield;
  }
  if(key==='jatayu'){
    const q=yard(art,1617.23,28.18,1.26);
    paving(art,q,0,-.41,2.08,1.30);
    planter(art,[1618.46,26.53],.44,'#979674');
    shelter(art,[1620.04,27.94],.65,.66,'#91846a');
    const paved=yard(art,1619.94,28.02,.29);
    paving(art,paved,0,0,1.78,1.24);
    wallLine(art,[[1615.94,26.94],[1615.27,23.8],[1614.46,20.11],[1613.47,15.24]]);
    wallLine(art,[[1618.18,28.58],[1621.4,29.44],[1625.86,29.62],[1633.32,31.28]]);
    for(const p of [[1616.90,26.91],[1619.29,29.0],[1622.87,29.32]] as Ring)poleLight(art,...p,.73);
    for(const [i,p] of ([[1626.61,18.42],[1642,25.1],[1652.53,27.17]] as Ring).entries()){
      for(let n=0;n<5;n++){
        const dx=(n-2)*.113;
        art.rock(p[0]+dx,p[1]+(n%3)*.11,.18+(n%3)*.061,.16+n*.035,art.floor(p[0]+dx,p[1]),granite[i%4],i+n);
      }
    }
    yield;
  }
}
