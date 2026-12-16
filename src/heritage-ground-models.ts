import { pointInPolygon, seededRandom } from './geo.mjs';
import { kotiBoundary, kotiGate, sahifaBoundary, sahifaGate } from './heritage-ground-layout';
import { archedWing, doorOn, flutedColumn, gable, yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls } from './hitec-facade';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const cream='#e3dccb',stone='#afa18a',grass='#879460';
const leaves=['#556d47','#60794a','#6e8050','#4b6949'];

export function groundBoundary(art:SiteArt,ring:Ring,gate:MapPoint,width:number,height:number,material=stone,otherGates:Ring=[]) {
  const gates=[gate,...otherGates],ends:MapPoint[]=[];
  const wall=(a:MapPoint,b:MapPoint)=>{
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(length<.005)return;
    const count=Math.ceil(length/1.2);
    const at=(t:number):MapPoint=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    for(let i=0;i<count;i++){
      const p=at(i/count),q=at((i+1)/count),dx=q[0]-p[0],dz=q[1]-p[1];
      const s=yard(art,(p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(dz,dx));
      const base=Math.min(art.floor(...p),art.floor(...q))-.035;
      const top=Math.max(art.floor(...p),art.floor(...q))+height;
      s.box(0,0,Math.hypot(dx,dz)+.008,.12,top-base,base,material,'architectural');
      s.box(0,0,Math.hypot(dx,dz)+.009,.157,.036,top,cream);
    }
  };
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    if(length<.005)continue;
    const gaps=[];
    for(const [x,z] of gates){
      const u=((x-a[0])*dx+(z-a[1])*dz)/length;
      const distance=((x-a[0])*dz-(z-a[1])*dx)/length;
      const gap=Math.sqrt(Math.max(0,width*width/4-distance*distance));
      if(gap&&u+gap>0&&u-gap<length)gaps.push([Math.max(0,u-gap),Math.min(length,u+gap)]);
    }
    const at=(d:number):MapPoint=>[a[0]+dx*d/length,a[1]+dz*d/length];
    let start=0;
    for(const [left,right] of gaps.sort((p,q)=>p[0]-q[0])){
      if(left>start+.01){wall(at(start),at(left));ends.push(at(left));}
      start=Math.max(start,right);
      if(start<length-.01)ends.push(at(start));
    }
    if(start<length-.01)wall(at(start),b);
  }
  for(const [x,z] of ends){
    const y=art.floor(x,z);
    art.box(x,z,.24,.24,height+.18,y-.045,material);
    art.box(x,z,.30,.30,.055,y+height+.135,cream);
  }
  return ends;
}

export function* buildKotiGrounds(art:SiteArt) {
  groundBoundary(art,kotiBoundary,kotiGate,1.08,.32,'#a79a83');
  const northDrive:Ring=[[241.39,225.37],kotiGate,[241.69,228.62],[241.8,231.9],[242.05,237.1],[241.94,240.05]];
  const court:Ring=[[226.44,232.48],[226.34,229.31],[229.87,228.7],[232.2,228.62],[235.03,229.04],
    [237.75,230.17],[238.4,233.94],[236.95,234.71],[232.78,233.13],[229.46,234.51]];
  art.path(northDrive,.73,.049,'#a89d89');
  art.grade(court,.032,'#c2b393');
  const s=yard(art,232.70,236.82,Math.PI-.045);
  for(const side of [-1,1]){
    const lawn:Ring=[[.96,4.02],[1.88,3.83],[3.34,4.31],[4.92,5.03],[4.91,6.89],[3.61,7.65],[1.22,7.56]].map(([u,v])=>s.at(u*side,v));
    art.grade(lawn,.049,grass);
    art.path([...lawn,lawn[0]],.11,.058,'#d0bb96');
    for(let i=0;i<10;i++){
      const u=(1.12+i*.37)*side,v=5.20+Math.sin(i*.53)*.38;
      const [x,z]=s.at(u,v);
      art.ellipsoid(x,z,art.floor(x,z)+.12,.15,.097,.15,'#526a43');
      if(i%2===0)art.ellipsoid(x,z,art.floor(x,z)+.213,.093,.041,.096,i%4?'#ac6754':'#bd8c69');
    }
    for(const v of [4.02,6.18,7.85]){
      poleLight(art,...s.at(side*.88,v),.52);
      const [x,z]=s.at(side*2.55,v);
      art.uplight(x,z,1.8,3.3);
    }
    art.tree(...s.at(side*4.78,6.89),1.22,leaves[0],true);
  }
  art.grade(oval(232.13,230.54,.75,.66,28),.07,'#8e9865');
  art.grade(oval(232.13,230.54,.24,.24,24),.081,'#b8aa8f');
  art.grade(oval(232.13,230.54,.17,.17,24),.091,'#657e83');
  art.path([[232.27,231.2],[232.48,232.21],s.at(0,4.01)],.91,.056,'#c0b094');
  art.path([[227.3,233.6],[226.33,235.43],[226.32,238.08],[224.9,239.95],[224.54,243.73],[224.17,247.14]],.44,.043,'#b6a688');
  art.path([[234.5,239.66],[233.99,241.2],[233.91,243.05],[234.8,244.45],[236.39,247.01]],.54,.049,'#b6a688');
  art.path([[241.78,239.82],[240.83,242.02],[241.1,245.07],[241.2,248.95],[240.62,252.18],[237.15,255.06]],.45,.052,'#baa98d');
  yield;
  const ovalLawn=oval(232.92,241.72,1.49,1.1,32);
  art.grade(ovalLawn,.047,'#7c8c56');
  art.path([...ovalLawn,ovalLawn[0]],.26,.054,'#b9a68b');
  const rand=seededRandom(23719);
  const groves=[[226.1,231.2,1.22,2.48],[238.54,230.63,1.85,2.8],[222.46,235.95,2.5,3.4],
    [223.88,241.86,2.13,2.1],[236.54,242.2,2.2,1.5],[240.29,232.1,1.08,3.12],
    [231.6,253.1,1.65,5.3],[237.2,255.35,1.48,4.08],[241.7,250.54,1.1,3.2]];
  for(const [cx,cz,rx,rz] of groves){
    for(let i=0;i<17;i++){
      const a=rand()*Math.PI*2,r=Math.sqrt(rand());
      const x=cx+Math.cos(a)*r*rx,z=cz+Math.sin(a)*r*rz;
      if(!pointInPolygon(x,z,kotiBoundary)||Math.hypot(x-232.7,z-236.8)<3.2)continue;
      art.tree(x,z,.36+rand()*.63,leaves[i%4],i%5===0);
    }
    yield;
  }
}

export function* buildSahifa(art:SiteArt) {
  const turn=.058, s=yard(art,289.99,321.46,turn),y=s.grade(0,0);
  groundBoundary(art,sahifaBoundary,sahifaGate,.65,.228,'#b3a98e');
  art.grade(sahifaBoundary,.038,'#baaf97');
  const hall=s.rectangle(0,.17,1.87,2.69);
  archedWing(art,hall,y+.043,.68,'#dfd6bf','#f0e5cc',2,'#b19f86');
  roofEdge(art,hall,y+.728,'#c8bba0',.055);
  const annex=s.rectangle(-.07,-1.47,1.51,.63);
  archedWing(art,annex,y+.039,.49,'#cfbfa7',cream,1);
  const west=edgeFacing(walls(art,hall),-1,-.058);
  for(let i=0;i<5;i++){
    const t=(i+.5)/5;
    doorOn(art,west,t,y+.084,.283,.459,cream,'#776b5b','scallop',true);
    west.ledge(t-.036,t+.036,y+.565,y+.615,.072,'#d3c5a7');
  }
  for(const v of [-.83,-.42,0,.42,.84]){
    const [x,z]=s.at(-1.05,v+.17);
    flutedColumn(art,x,z,y+.1,.535,.025,cream,'#c5b899');
    s.box(-1.04,v+.17,.138,.188,.033,y+.099,'#b4a98d');
  }
  s.box(-1.03,.17,.23,2.62,.077,y+.625,'#d4c8ae');
  gable(art,s,.11,.70,.95,1.45,y+.72,.08,'#9f7c66','#8c715f',.10);
  s.box(.10,-.72,.60,.36,.073,y+.728,'#b2a48c');
  for(const u of [-.59,.59]){
    const [x,z]=s.at(u,1.47),at=s.grade(u,1.47);
    art.profile(x,z,at+.03,[[.105,0],[.105,.15],[.074,.178],[.064,.65],[.09,.667],[.082,.706],[.057,.737],[.056,.83],[.073,.862],[0,.948]],cream,12);
    art.uplight(x,z,1.4,3.4);
  }
  art.path([[288.3,318.64],sahifaGate,[288.3,319.85],[288.32,321.53],[288.80,321.62]],.33,.055,'#cabda0');
  for(const [x,z] of [[288.08,320.19],[288.42,322.43],[289.55,323.49]]){
    art.tree(x,z,.37,'#61794c');
    poleLight(art,x+.14,z,.26);
  }
  yield;
}
