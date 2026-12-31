import footprints from './hotel-footprints.json';
import { tajDeccanRoof, type HotelSiteKey } from './hotel-district-places';
import { buildFrontage } from './landmark-boundaries';
import { drawHotelGrounds } from './hotel-grounds';
import { doorOn, flutedColumn, yard } from './heritage-district-kit';
import { namedMark, edgeFacing, equipment, poleLight, roofEdge, facadeMark, walls, word, type Wall } from './hitec-facade';
import { exterior, frame, middle, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const cornice='#eadfca';
const teal=['#487079','#597b83','#3e6069','#6d8b90'];
const gold='#d1b481';

function foundation(art:SiteArt,ring:Ring) {
  return Math.max(art.floor(...middle(ring)),...ring.map(p=>art.floor(...p)));
}

function inset(ring:Ring,ratio:number,origin=middle(ring)):Ring {
  return exterior(ring).map(([x,z])=>[origin[0]+(x-origin[0])*ratio,origin[1]+(z-origin[1])*ratio]);
}

function roofPlant(art:SiteArt,ring:Ring,y:number,style:'rows'|'pairs'='rows') {
  const f=frame(ring);
  const count=style==='rows'?4:2;
  for(let i=0;i<count;i++){
    const u=(i+.5-count/2)*Math.min(f.w*.58/count,.75);
    equipment(art,f,u,-f.d*.10,Math.min(f.w*.16,.54),Math.min(f.d*.21,.41),y,.13);
  }
}

type Rooms={count:number;height:number;bay:number;tint:string;frame:string;arch?:boolean;balcony?:boolean};

function* rooms(art:SiteArt,ring:Ring,y:number,s:Rooms) {
  const edges=walls(art,ring);
  for(const [i,face] of edges.entries()){
    if(face.length<.27)continue;
    const count=Math.max(1,Math.round(face.length/s.bay));
    for(let floor=0;floor<s.count;floor++){
      const h=y+floor*s.height;
      face.ledge(0,1,h-.044,h-.010,.043,s.frame);
      for(let col=0;col<count;col++){
        const t=(col+.5)/count,span=.42/count;
        const lit=(floor*7+col*3+i)%11<5;
        if(s.arch)doorOn(art,face,t,h+.04,face.length/count*.72,s.height*.76,s.frame,s.tint,'round');
        else {
          face.panel(t-span,t+span,h+.035,h+s.height*.80,s.frame,'solid',.026);
          face.panel(t-span*.73,t+span*.73,h+.061,h+s.height*.72,s.tint,'glass',.037);
          face.panel(t-.008/count,t+.008/count,h+.059,h+s.height*.74,'#adb3a7','solid',.047);
        }
        if(lit)face.panel(t-span*.62,t+span*.62,h+.075,h+s.height*.53,'#d8b27b','window-light',.057);
        if(s.balcony) {
          face.ledge(t-span,t+span,h+.010,h+.042,.104,s.frame);
          face.panel(t-span*.94,t+span*.94,h+.042,h+.098,'#8c8472','metal',.092);
        }
      }
      yield;
    }
  }
}

function canopy(art:SiteArt,q:ReturnType<typeof yard>,w:number,depth:number,material:string,withGarden=false) {
  const y=Math.max(q.grade(-w*.40,depth*.78),q.grade(w*.40,depth*.78),q.grade(0,0))+.59;
  const body=q.rectangle(0,depth*.48,w,depth);
  art.prism(body,y,.105,material,withGarden?'#71845a':material);
  roofEdge(art,body,y+.127,material,.048);
  for(const u of [-w*.39,w*.39])for(const v of [depth*.13,depth*.83]){
    const [x,z]=q.at(u,v),low=art.floor(x,z);
    flutedColumn(art,x,z,low+.025,Math.max(.25,y-low),.068,material);
  }
  for(const u of [-w*.33,0,w*.33]){
    art.box(...q.at(u,depth*.44),.075,.10,.019,y-.012,'#ffe1a6',q.angle,'lamp');
    art.glowAt(atHeight(q.at(u,depth*.44),y-.04),2.5,6.5);
  }
}

function atHeight([x,z]:MapPoint,y:number):Point3{return[x,y,z];}

function glassEntry(face:Wall,t:number,y:number,span:number,h:number) {
  const f=span/face.length;
  face.ledge(t-f/2,t+f/2,y+.027,y+h+.039,.055,'#a49075');
  for(let i=0;i<5;i++){
    const off=f*(i+.5)/5-f/2;
    face.panel(t+off-f*.090,t+off+f*.090,y+.044,y+h,'#527078','glass',.068);
    face.panel(t+off-f*.070,t+off+f*.070,y+.095,y+h*.79,'#d2a66c','window-light',.075);
  }
}

function poolDeck(art:SiteArt,q:ReturnType<typeof yard>,w:number,d:number,y:number,roof=false) {
  const deck=q.rectangle(0,0,w+.43,d+.57),basin=q.rectangle(0,0,w,d);
  art.prism(deck,y-.09,.09,'#a5a499','#ccbfa7',[basin]);
  art.prism(basin,y-.103,.020,'#548b99');
  art.water(basin,.0,'#438d9e',[],y-.057);
  roofEdge(art,basin,y+.013,'#e6ddc9',.031);
  const side=d/2+.21;
  for(let i=0;i<Math.ceil(w/.38);i++){
    const u=(i+.5)/Math.ceil(w/.38)*w-w/2;
    q.box(u,side,.19,.267,.044,y+.021,i%2?'#d8c9ac':'#a7c0bd');
    q.box(u,side-.08,.194,.062,.082,y+.024,'#a4bdb8');
    if(i%3===1){
      const [x,z]=q.at(u,side+.09);
      art.cylinder(x,z,.018,.25,y,'#878071',7);
      art.cylinder(x,z,.171,.067,y+.218,'#e9dec4',10,.017);
    }
  }
  for(const u of [-w*.32,w*.32]){
    for(const v of [-d*.47,d*.47]){
      art.box(...q.at(u,v),.047,.048,.018,y-.004,'#b1e0e3',q.angle,'lamp');
      art.glowAt(atHeight(q.at(u,v),y+.024),1.8,3.2);
    }
  }
  if(roof){
    const f={...q,w:w+.43,d:d+.57};
    // Glass balustrade on the outward edge keeps the blue water visible at close zoom.
    const a=f.at(-f.w/2,-f.d/2),b=f.at(f.w/2,-f.d/2);
    const edge=edgeFacing(walls(art,f.rectangle(0,0,f.w,f.d)),Math.sin(q.turn),-Math.cos(q.turn));
    edge.panel(0,1,y+.012,y+.126,'#73999a','glass',.008);
    art.beam(atHeight(a,y+.13),atHeight(b,y+.13),.023,'#596966');
    for(let i=0;i<=Math.ceil(w/.33);i++){
      const f=i/Math.ceil(w/.33),x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;
      art.cylinder(x,z,.012,.14,y,'#a6b0a9',6);
    }
  }
}

function hipRoof(art:SiteArt,q:ReturnType<typeof yard>,w:number,d:number,y:number,high:number) {
  const low=q.rectangle(0,0,w,d),top=q.rectangle(0,0,w*.81,d*.62);
  for(const [i,a] of low.entries()){
    const j=(i+1)%low.length;
    art.surface([atHeight(a,y),atHeight(low[j],y),atHeight(top[j],y+high),atHeight(top[i],y+high)],i%2?'#626760':'#727770');
    const count=Math.max(3,Math.round(Math.hypot(a[0]-low[j][0],a[1]-low[j][1])/.25));
    for(let k=1;k<count;k++){
      const t=k/count;
      const mix=(r:Ring):MapPoint=>[r[i][0]+(r[j][0]-r[i][0])*t,r[i][1]+(r[j][1]-r[i][1])*t];
      art.beam(atHeight(mix(low),y+.009),atHeight(mix(top),y+high+.009),.014,'#535b58');
    }
  }
  art.prism(top,y+high,.024,'#747870');
  roofEdge(art,low,y-.02,'#c9c5b6',.072);
}

function* kakatiya(art:SiteArt) {
  const ring=footprints.kakatiya.main as Ring,y=foundation(art,ring);
  art.prism(ring,y-.24,3.56,'#d5d1c3','#c1c0b1');
  roofEdge(art,ring,y+3.34,'#efeee1',.118);
  const wing=yard(art,-80.25,-307.22,-.106);
  art.prism(wing.rectangle(0,0,3.07,1.03),y+3.32,.46,'#d4d1c5','#b0b1a9');
  roofEdge(art,wing.rectangle(0,0,3.12,1.09),y+3.78,'#e3e1d5',.062);
  yield* rooms(art,ring,y+.60,{count:7,height:.36,bay:.42,tint:'#62767a',frame:'#e9e2d0'});
  const west=edgeFacing(walls(art,ring),-1,0);
  const east=edgeFacing(walls(art,ring),0,1);
  west.ledge(0,1,y+.03,y+.57,.070,'#c0b99f');
  const facadeBays=Math.round(west.length/.42);
  for(let i=0;i<=facadeBays;i++){
    const t=i/facadeBays,d=.071/west.length;
    west.ledge(Math.max(0,t-d),Math.min(1,t+d),y+.53,y+3.29,.105,'#ded8c9');
  }
  glassEntry(west,.49,y+.022,Math.min(west.length*.82,1.40),.53);
  namedMark(west,'ITC','KAKATIYA',.52,y+3.14,1.79,.231,.041,'#654733',2.04);
  for(let i=1;i<8;i++){
    const [x,,z]=east.point(i/8,y,.08);
    art.box(x,z,.07,.075,2.54,y+.56,'#e6e4d8');
  }
  canopy(art,yard(art,-82.02,-304.65,Math.PI/2+.10),1.92,1.10,'#c8c2aa',true);
  for(let i=0;i<4;i++){
    const x=-85.05+i*.38,z=-305.5+i*.065,base=art.floor(x,z);
    art.cylinder(x,z,.016,.84,base,'#a1a4a0',7);
    art.flag([x,base+.77,z],.30,.177,.15,i===0?'india':'plain',i%2?'#6e4445':'#ece9db');
  }
  const court=yard(art,-77.59,-304.2,-.13),py=art.floor(...court.at(0,0))+.135;
  poolDeck(art,court,1.34,.83,py);
  for(const [x,z] of [[-77.8,-305.32],[-76.6,-304.71],[-76.65,-303.77]] as MapPoint[])art.uplight(x,z,2.5,5.5);
  const events=yard(art,-72.67,-307.12,-.21);
  const hall=events.rectangle(0,0,1.68,3.12),hy=foundation(art,hall);
  art.prism(hall,hy-.10,.75,'#b8afa0','#a3a49b');
  roofEdge(art,hall,hy+.66,'#d8cbb8',.052);
  yield* rooms(art,hall,hy+.03,{count:1,height:.53,bay:.32,tint:'#506a6a',frame:'#d3c7ad'});
  equipment(art,frame(ring),-.23,.06,.48,.21,y+3.35,.09);
  for(let i=0;i<3;i++){
    const roof=yard(art,-82.98+i*.32,-308.6+i*.215,.58);
    roof.box(0,0,.25,.41,.026,y+3.33,'#858f8e','metal');
    roof.box(0,-.030,.235,.020,.008,y+3.358,'#b5c0b9');
  }
  yield* drawHotelGrounds(art,'kakatiya');
}

function* vivanta(art:SiteArt) {
  const ring=footprints.vivanta.main as Ring,y=foundation(art,ring);
  art.prism(ring,y-.17,3.64,'#ba6c48','#a9a499');
  roofEdge(art,ring,y+3.49,'#d9d7ca',.067);
  const front=yard(art,-46.44,-428.22,2.49);
  const curve:Ring=Array.from({length:15},(_,i)=>{
    const u=(i/14-.5)*2.58;
    return front.at(u,.31+.38*(1-(u/1.30)**2));
  });
  const glassFront=[...curve,front.at(1.29,-.18),front.at(-1.29,-.18)];
  art.prism(glassFront,y+.42,2.98,'#42636e','#a5a79b');
  for(let level=0;level<8;level++){
    const h=y+.48+level*.347;
    for(const [i,a] of curve.slice(0,-1).entries()){
      const b=curve[i+1];
      art.surface([atHeight(a,h+.052),atHeight(b,h+.052),atHeight(b,h+.307),atHeight(a,h+.307)],teal[(level+i)%4],'glass');
      const lip=(p:MapPoint):MapPoint=>[p[0]-.057,p[1]-.074];
      art.beam(atHeight(lip(a),h+.335),atHeight(lip(b),h+.335),.082,'#eeebdf',.14);
      art.beam(atHeight(a,h+.064),atHeight(a,h+.300),.013,'#b8c5c3');
      if((level*2+i)%8<3)art.surface([atHeight([a[0]-.012,a[1]-.02],h+.104),atHeight([b[0]-.012,b[1]-.02],h+.104),
        atHeight([b[0]-.012,b[1]-.02],h+.257),atHeight([a[0]-.012,a[1]-.02],h+.257)],'#ccb585','window-light');
    }
    yield;
  }
  const wing=yard(art,-48.05,-426.14,-.64);
  const orange=wing.rectangle(0,0,.75,1.0);
  art.prism(orange,y+.23,3.27,'#bf754e','#c17b57');
  const logo=edgeFacing(walls(art,orange),-.67,-.79);
  word(logo,'VIVANTA',.50,y+2.80,.028,'#fff0df',false,.056,'lamp');
  const other=walls(art,ring).filter(f=>f.nx>-.6||f.nz>0);
  for(const [i,f] of other.entries())for(let level=0;level<8;level++){
    const h=y+.49+level*.347;
    f.ledge(.032,.968,h+.29,h+.334,.058,'#e0dccc');
    const count=Math.max(1,Math.round(f.length/.36));
    for(let col=0;col<count;col++){
      const t=col/count;
      f.panel(t+.017,t+.86/count,h+.057,h+.277,teal[(level+i)%4],'glass',.042);
      if((col+2*level+i)%8<3)f.panel(t+.037,t+.73/count,h+.097,h+.236,'#c5a174','window-light',.056);
    }
  }
  const east=edgeFacing(walls(art,ring),.85,-.1);
  glassEntry(east,.5,y+.0,Math.min(1.48,east.length*.87),.51);
  canopy(art,yard(art,-44.0,-427.48,-1.03),1.33,.83,'#d0cec1');
  const terrace=yard(art,-47.21,-424.88,-.64);
  poolDeck(art,terrace,1.45,.72,y+3.48,true);
  equipment(art,frame(ring),.34,-.1,.52,.43,y+3.50,.16);
  for(const p of [[-47.63,-428.13],[-46.24,-429.0],[-43.86,-428.77]] as MapPoint[])art.uplight(...p,2.4,5.1);
  yield* drawHotelGrounds(art,'vivanta');
}

function* leela(art:SiteArt) {
  const ring=footprints.leela.main as Ring,y=foundation(art,ring);
  art.prism(ring,y-.36,3.73,'#c8c1b1','#b8b2a3');
  roofEdge(art,ring,y+3.40,'#d9d1bf',.083);
  yield* rooms(art,ring,y+.31,{count:8,height:.361,bay:.45,tint:'#6e7e7d',frame:'#e7ddc7',arch:true});
  const elevations=[
    {at:[-280.17,-250.33] as MapPoint,w:2.25,d:1.18,heading:1.74},
    {at:[-277.0,-247.19] as MapPoint,w:2.10,d:.99,heading:.115},
  ];
  for(const {at,w,d,heading} of elevations){
    const q=yard(art,...at,heading);
    art.prism(q.rectangle(0,0,w,d),y+3.36,.145,'#c3bdad');
    hipRoof(art,q,w+.12,d+.12,y+3.49,.43);
  }
  const front=edgeFacing(walls(art,ring),.25,1);
  front.ledge(.23,.78,y+.05,y+2.41,.027,'#e2d5bb');
  doorOn(art,front,.50,y+.05,1.02,1.99,'#e7dbbe','#778487','pointed');
  glassEntry(front,.5,y+.066,.66,.60);
  for(let t=.31;t<=.72;t+=.20){
    const [x,,z]=front.point(t,y,.162);
    flutedColumn(art,x,z,y+.052,2.03,.071,'#dacaac',cornice);
    art.uplight(x+front.nx*.3,z+front.nz*.3,3.7,8.0);
  }
  front.ledge(.396,.604,y+2.56,y+3.36,.124,'#50443b');
  facadeMark(front,'THE LEELA',.50,y+2.94,front.length*.185,.671,.142,gold);
  const [lx,,lz]=front.point(.5,y,.14);
  art.glow(lx,lz,y+1.42,3.4,6.2);
  canopy(art,yard(art,-276.25,-249.0,-1.12),1.23,.94,'#e4d7bd');
  const leisure=yard(art,-282.2,-249.15,1.69);
  const terrace=leisure.rectangle(0,0,3.44,1.32),ty=foundation(art,terrace);
  art.prism(terrace,ty-.17,.82,'#c8beac','#c2b7a1');
  poolDeck(art,leisure,2.64,.75,ty+.67,true);
  const stair=yard(art,-281.69,-247.19,.10);
  for(let i=0;i<4;i++)stair.box(0,-i*.11,.64,.14,.075*(i+1),ty-.1,'#c5bba8');
  const solar=yard(art,-278.07,-247.02,.115);
  for(let row=0;row<3;row++)for(let i=0;i<7;i++){
    const u=(i-3)*.20,v=.43+row*.138;
    solar.box(u,v,.183,.115,.015,y+3.392,'#535e64','metal');
    solar.box(u,v-.015,.171,.009,.006,y+3.409,'#7b898d');
  }
  for(let i=0;i<4;i++){
    const [x,z]=stair.at(-.7+i*.46,-.14);
    art.rock(x,z,.143,.134,art.floor(x,z)+.055,'#5a7144',i);
  }
  yield* drawHotelGrounds(art,'leela');
}

const krishnaRooms:Ring=[
  [-162.49,-133.06],[-164.46,-130.67],[-164.84,-129.38],[-164.75,-128.17],[-166.05,-127.91],
  [-165.68,-125.86],[-164.49,-126.16],[-163.92,-124.43],[-161.80,-123.0],[-162.46,-122.12],
  [-161.76,-121.55],[-159.91,-123.17],[-160.16,-124.57],[-160.87,-125.22],[-161.10,-126.19],
  [-160.80,-127.36],[-160.84,-128.05],[-161.22,-129.01],[-161.87,-129.61],[-162.3,-129.83],[-160.78,-131.86],
];

function* krishna(art:SiteArt) {
  const ring=krishnaRooms,y=foundation(art,ring);
  art.prism(ring,y-.35,2.43,'#ccbda2','#beb296');
  const upper=inset(ring,.87,[-162.4,-127.35]),top=inset(upper,.76,[-162.57,-127.53]);
  art.prism(upper,y+2.08,.93,'#d5c6a9','#b7ad98');
  art.prism(top,y+3.01,.43,'#e1d2b4','#c3b9a4');
  roofEdge(art,ring,y+2.10,'#e5d7bb',.064);
  roofEdge(art,upper,y+3.04,'#ebdbb9',.068);
  roofEdge(art,top,y+3.46,'#e5d8bb',.070);
  yield* rooms(art,ring,y+.26,{count:5,height:.348,bay:.43,tint:'#647a74',frame:'#e3d5b9',arch:true,balcony:true});
  yield* rooms(art,upper,y+2.13,{count:2,height:.407,bay:.48,tint:'#597270',frame:'#e9dec5',arch:true,balcony:true});
  yield* rooms(art,top,y+3.035,{count:1,height:.34,bay:.50,tint:'#657b77',frame:'#e5d8c0',arch:true});
  const lobby=yard(art,-165.79,-126.73,1.54);
  canopy(art,lobby,1.68,1.08,'#d2c1a2');
  const front=edgeFacing(walls(art,ring),-1,0);
  front.ledge(.37,.67,y+1.812,y+2.008,.081,'#eadabb');
  namedMark(front,'TAJ','KRISHNA',.52,y+1.91,front.length*.275,.158,.096,'#684630',1.15);
  const ballroom=yard(art,-153.78,-128.78,-.139);
  const base=ballroom.rectangle(0,0,4.18,4.20),by=foundation(art,base);
  art.prism(base,by-.13,1.25,'#c1ad91','#d3c5ab');
  yield* rooms(art,base,by+.10,{count:2,height:.42,bay:.51,tint:'#637b77',frame:'#e1d3b6',arch:true});
  for(let level=0;level<4;level++){
    const size=3.70-level*.59,top=by+1.13+level*.14;
    const ring=ballroom.rectangle(0,0,size,size);
    art.prism(ring,top,.14,level%2?'#c7baa0':'#d1c7af');
    roofEdge(art,ring,top+.147,'#e7ddc5',.050);
  }
  const passage:Ring=[[-160.52,-128.12],[-155.74,-128.48],[-155.74,-127.83],[-160.51,-127.48]];
  const py=foundation(art,passage);
  art.prism(passage,py-.08,.62,'#cbbda5','#e2d6bf');
  roofEdge(art,passage,py+.57,'#d0bfa1',.055);
  const pool=yard(art,-153.27,-123.55,-.17);
  const terrace=pool.rectangle(0,0,3.98,1.92);
  art.grade(terrace,.072,'#b7ac96');
  poolDeck(art,pool,3.23,1.04,foundation(art,terrace)+.09);
  const spill=pool.rectangle(-1.63,-.16,.26,.57);
  art.prism(spill,art.floor(...pool.at(-1.63,-.16))+.052,.24,'#958c7d');
  for(let i=0;i<4;i++)pool.box(-1.48,-.36+i*.124,.054,.041,.16,art.floor(...pool.at(-1.63,-.16))+.096,'#70aab2','glass');
  const gate=yard(art,-165.97,-122.09,.66);
  const gateRoof=gate.rectangle(0,0,.72,1.06),gy=foundation(art,gateRoof);
  art.prism(gateRoof,gy-.05,.33,'#c3b392','#d2c7ae');
  const plant=yard(art,-163.06,-128.2,1.69);
  for(const [i,[u,v]] of [[-.61,.07],[.05,.05],[.53,-.04]].entries()){
    plant.box(u,v,.29,.28,.12,y+3.445,'#aba08a');
    plant.box(u,v,.249,.234,.015,y+3.565,i===1?'#6e7771':'#85887c','metal');
  }
  for(const p of [[-163.22,-130.95],[-166.17,-126.04],[-162.62,-123.31],[-156.2,-127.0],[-152.0,-126.66]] as MapPoint[])art.uplight(...p,3.15,7.7);
  yield* drawHotelGrounds(art,'krishna');
}

function* thepark(art:SiteArt) {
  const ring=footprints.park.main as Ring,y=foundation(art,ring);
  art.prism(ring,y-.47,1.61,'#8c8f88','#bebaae');
  const podium=walls(art,ring);
  for(const f of podium){
    f.ledge(.02,.98,y+.85,y+.94,.093,'#afb1a8');
    const count=Math.max(3,Math.floor(f.length/.65));
    for(let j=0;j<count;j++){
      const t=(j+.50)/count,span=.39/count;
      f.panel(t-span,t+span,y+.05,y+.62,j%3?'#5d706e':'#a09a89','glass',.034);
      if(j%4===1)f.panel(t-span*.7,t+span*.7,y+.105,y+.53,'#c3aa84','window-light',.037);
    }
  }
  // The courtyard sits three storeys up and opens at the lake end.
  const outer:Ring=[[-26.60,-209.82],[-33.24,-212.48],[-34.12,-207.09],[-25.51,-203.09]];
  const inner:Ring=[[-27.66,-208.43],[-32.64,-210.43],[-32.88,-207.82],[-27.05,-205.41]];
  const faceColors=['#aeb8b7','#c7c9c0','#9faeaf','#d2d3c6'];
  for(let i=0;i<3;i++){
    const wing=[outer[i],outer[i+1],inner[i+1],inner[i]] as Ring;
    art.prism(wing,y+1.14,2.00,'#8e9f9e','#c3c5bb');
    roofEdge(art,wing,y+3.17,'#d0d3cb',.058);
    const f=walls(art,wing)[0];
    const o=outer[i],b=outer[i+1],outDepth=(t:number)=>.08+.092*Math.sin(Math.PI*t);
    const edge=(t:number,h:number,d=.0):Point3=>[
      o[0]+(b[0]-o[0])*t+f.nx*(outDepth(t)+d),h,
      o[1]+(b[1]-o[1])*t+f.nz*(outDepth(t)+d)];
    const pieces=Math.ceil(f.length/.32);
    for(let level=0;level<6;level++){
      const low=y+1.20+level*.315;
      for(let j=0;j<pieces;j++){
        const a=j/pieces,b=(j+1)/pieces,raised=low+.029*Math.sin(a*Math.PI);
        art.surface([edge(a,raised),edge(b,raised),edge(b,raised+.228),edge(a,raised+.228)],faceColors[(j+level+i)%4]);
        if(j%2===0)art.beam(edge(a,raised),edge(b,raised+.203),.015,'#808e8e');
        for(const offset of [.239,.575,.817]){
          if((j+level)%6===0)continue;
          const t=(j+offset)/pieces,h=raised+.066+offset*.105;
          art.surface([edge(t-.005,h,.013),edge(t,h+.028,.013),edge(t+.005,h,.013),edge(t,h-.024,.013)],'#68777b');
          if((level+j)%4===1)art.surface([edge(t-.005,h,.017),edge(t,h+.028,.017),edge(t+.005,h,.017),edge(t,h-.024,.017)],'#dbb27d','window-light');
        }
      }
      yield;
    }
    const court=walls(art,wing)[2];
    for(let floor=0;floor<6;floor++){
      const h=y+1.21+floor*.315,count=Math.ceil(court.length/.38);
      for(let j=0;j<count;j++){
        const t=(j+.5)/count,w=.42/count;
        court.panel(t-w,t+w,h+.038,h+.26,teal[j%4],'glass',.029);
        if((floor+j)%4<2)court.panel(t-w*.8,t+w*.8,h+.065,h+.218,'#d1ac79','window-light',.037);
      }
      court.ledge(0,1,h+.267,h+.298,.05,'#b2b7aa');
    }
    roofPlant(art,wing,y+3.14,'pairs');
  }
  const court=yard(art,-29.41,-207.66,.375);
  // Keep the dining terrace on the sheltered side and Aqua at the open end.
  const level=y+1.14;
  poolDeck(art,yard(art,...court.at(.37,.04),court.turn),2.58,.87,level+.062,true);
  court.box(-2.14,-.01,1.72,2.16,.047,level,'#be9673');
  for(let j=0;j<=14;j++)court.box(-2.94+j*.113,-.01,.009,2.12,.004,level+.047,'#916c58');
  for(const u of [-2.87,-1.45]){
    for(const v of [-.96,.92]){
      court.box(u,v,.045,.046,.49,level+.047,'#785746');
      art.lamp(...court.at(u,v),level+.54);
    }
    court.box(u,-.02,.046,1.95,.034,level+.51,'#68473c');
  }
  for(let i=0;i<6;i++)court.box(-2.16,-.97+i*.092,1.54,.047,.024,level+.55,'#c29668');
  for(const u of [-2.57,-1.79])for(const v of [-.66,.02,.66]){
    const [x,z]=court.at(u,v);
    art.cylinder(x,z,.025,.128,level+.047,'#524b41',7);
    art.cylinder(x,z,.126,.018,level+.175,'#f2dec0',12);
    art.cylinder(x,z,.023,.036,level+.193,'#ffebb0',6,.017,'lamp');
    for(const s of [-1,1]){
      court.box(u+s*.189,v,.108,.124,.075,level+.047,'#664434');
      court.box(u+s*.189,v,.109,.123,.024,level+.122,'#be7455');
      court.box(u+s*.239,v,.019,.124,.101,level+.134,'#945b40');
    }
  }
  for(let i=0;i<6;i++){
    const u=-.72+i*.44;
    court.box(u,-.971,.42,.19,.126,level,'#928470');
    for(const v of [-.11,.09])art.cylinder(...court.at(u+v,-.971),.097,.089,level+.126,i%2?'#617548':'#436345',7,.079);
  }
  const lake=edgeFacing(podium,.93,0);
  glassEntry(lake,.47,y+.026,.98,.57);
  const street=edgeFacing(podium,-.32,.80);
  word(street,'THE PARK',.36,y+.73,.042,'#e9ede2',false,.10,'lamp');
  canopy(art,yard(art,-32.31,-206.05,.41),1.35,.67,'#a4a99f');
  const portal=yard(art,-34.28,-207.36,1.7);
  portal.box(0,0,.80,.30,.108,y+.26,'#9da295');
  for(const side of [-1,1])portal.box(side*.365,0,.075,.27,.36,y-.08,'#a9a698');
  portal.box(0,-.045,.65,.017,.232,y-.06,'#414b49');
  for(let i=0;i<3;i++)portal.box((i-1)*.17,.027,.066,.02,.024,y+.24,'#ddae7e','lamp');
  yield* drawHotelGrounds(art,'thepark');
}

function* marriott(art:SiteArt) {
  const ring=footprints.marriott.main as Ring,y=foundation(art,ring);
  art.prism(ring,y-.28,3.55,'#c3af94','#b9b29f');
  roofEdge(art,ring,y+3.30,'#d1c4af',.09);
  yield* rooms(art,ring,y+.42,{count:7,height:.381,bay:.41,tint:'#52717a',frame:'#ddcbb0',balcony:true});
  const middleHall=yard(art,235.25,-214.05,.10);
  const atrium=middleHall.rectangle(0,0,2.38,1.06);
  art.prism(atrium,y+3.25,.32,'#b2a18a','#7d9696');
  for(let i=0;i<8;i++)middleHall.box((i-3.5)*.272,0,.024,1.04,.034,y+3.56,'#c9c6ae');
  const lake=edgeFacing(walls(art,ring),-1,.05);
  // The logo is on the solid end bay, below the parapet and clear of balconies.
  lake.ledge(.08,.33,y+.44,y+3.21,.118,'#c5a78f');
  facadeMark(lake,'MARRIOTT',.205,y+2.64,lake.length*.222,.375,.133,'#a62d37');
  const street=edgeFacing(walls(art,ring),1,-.24);
  glassEntry(street,.50,y+.018,Math.min(street.length*.8,1.13),.57);
  canopy(art,yard(art,240.04,-215.23,-Math.PI/2),1.62,1.0,'#c0b19b');
  const wing=footprints.marriott.convention as Ring,wy=foundation(art,wing);
  art.prism(wing,wy-.14,.78,'#b8a58f','#c3baaa');
  roofEdge(art,wing,wy+.67,'#d9ceba',.073);
  yield* rooms(art,wing,wy+.07,{count:1,height:.48,bay:.39,tint:'#607d7e',frame:'#d5c3a7'});
  const conference=edgeFacing(walls(art,wing),-.73,-.70);
  word(conference,'CONVENTION CENTRE',.5,wy+.55,.033,'#e9ddcb');
  const pavilion=footprints.marriott.pavilion as Ring,pay=foundation(art,pavilion);
  art.prism(pavilion,pay-.1,1.34,'#c4ad8c','#bbad94');
  yield* rooms(art,pavilion,pay+.04,{count:2,height:.49,bay:.38,tint:'#5d7475',frame:'#dcc7a7'});
  const annex=footprints.marriott.courtyard as Ring,ay=foundation(art,annex);
  art.prism(annex,ay-.22,3.06,'#989e96','#b2b5aa');
  const annexFace=edgeFacing(walls(art,annex),-.75,-.5);
  yield* rooms(art,annex,ay+.39,{count:7,height:.33,bay:.36,tint:'#476776',frame:'#d7c6ad'});
  roofEdge(art,annex,ay+2.89,'#d6c6a7',.08);
  for(const t of [.04,.21,.39,.57,.75,.94]){
    annexFace.ledge(t-.009,t+.009,ay+.38,ay+2.82,.069,'#ddcba6');
  }
  annexFace.ledge(.29,.71,ay+2.43,ay+2.79,.094,'#234537');
  facadeMark(annexFace,'COURTYARD',.50,ay+2.61,annexFace.length*.36,.28,.105,'#fff9dd');
  glassEntry(annexFace,.65,ay+.022,1.19,.36);
  annexFace.ledge(.51,.79,ay+.381,ay+.45,.285,'#bc9059');
  const a:MapPoint=[239.58,-211.62],b:MapPoint=[242.60,-209.25];
  const q=yard(art,...middle([a,b]),Math.atan2(b[1]-a[1],b[0]-a[0])),walk=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const deck=Math.max(art.floor(...a),art.floor(...b),art.floor(...q.at(0,0)))+.83;
  q.box(0,0,walk+.09,.55,.08,deck,'#a0a6a0');
  q.box(0,0,walk+.08,.58,.105,deck+.43,'#a8b4b3');
  for(const side of [-1,1]){
    q.box(0,side*.262,walk,.025,.32,deck+.095,'#6c9399','glass');
    for(let i=0;i<=10;i++){
      const u=(i/10-.5)*walk;
      q.box(u,side*.277,.020,.034,.37,deck+.07,'#b7bab0');
    }
  }
  const pool=yard(art,236.68,-212.08,.10);
  poolDeck(art,pool,1.39,.80,art.floor(...pool.at(0,0))+.11);
  for(const [x,z] of [[231.64,-214.63],[233.5,-211.93],[240.64,-215.44],[241.56,-215.11]] as MapPoint[])art.uplight(x,z,3.12,7.6);
  for(const [x,z] of [[243.78,-209.43],[241.52,-208.78]] as MapPoint[])poleLight(art,x,z,.48);
  for(const [i,[x,z]] of ([[232.40,-215.77],[232.29,-212.45]] as MapPoint[]).entries()){
    const h=art.floor(x,z);
    art.cylinder(x,z,.47,2.70-i*.12,h-.075,'#c4b39a',12);
    art.cylinder(x,z,.490,.12,h+2.60-i*.12,'#cfbda1',12,.467);
    art.profile(x,z,h+2.7-i*.12,[[.467,0],[.365,.099],[.08,.21],[0,.26]],'#ad9b7f',12);
  }
  yield* drawHotelGrounds(art,'marriott');
}

function* tajDeccan(art:SiteArt) {
  const ring=tajDeccanRoof,y=foundation(art,ring);
  art.prism(ring,y-.31,2.81,'#cec7b5','#b9b2a2');
  roofEdge(art,ring,y+2.53,'#eeeadc',.10);
  yield* rooms(art,ring,y+.25,{count:5,height:.413,bay:.46,tint:'#637d80',frame:'#e7e1d4'});
  const faces=walls(art,ring),front=edgeFacing(faces,0,1);
  glassEntry(front,.59,y+.032,Math.min(front.length*.74,1.56),.60);
  namedMark(front,'TAJ','DECCAN',.5,y+.79,1.46,.262,.079,'#765431',1.15);
  canopy(art,yard(art,-151.49,-138.84,.023),2.06,1.09,'#e2dccc');
  const poolFront=edgeFacing(faces,-.33,-1);
  poolFront.ledge(.12,.91,y+.84,y+.93,.20,'#e4dfd0');
  poolFront.ledge(.12,.91,y+1.71,y+1.78,.14,'#e7e2d6');
  for(const [x,z] of [[-154.84,-147.31],[-152.18,-146.72],[-150.44,-147.03],[-148.27,-148.05]] as MapPoint[]){
    art.uplight(x,z,3.15,7.6);
  }
  const atrium:Ring=[[-154.78,-145.64],[-153.81,-146.04],[-152.53,-145.51],[-150.88,-146.18],[-149.89,-145.24],
    [-151.44,-144.22],[-151.71,-142.80],[-152.49,-142.86],[-152.73,-144.34]];
  art.prism(atrium,y+2.50,.18,'#819293','#65878d',[],'glass');
  roofEdge(art,atrium,y+2.70,'#cbd3c8',.064);
  const skylight=yard(art,-152.37,-144.91,.43);
  for(let i=0;i<7;i++)skylight.box(-.82+i*.26,0,.023,1.12,.022,y+2.685,'#a0b0ab');
  for(const [x,z,w,d] of [[-154.71,-145.99,.60,.54],[-148.99,-146.06,.60,.45],[-150.59,-141.06,.64,.62],[-148.54,-140.85,.48,.62]]){
    equipment(art,frame(yard(art,x,z,.19).rectangle(0,0,w,d)),0,0,w,d,y+2.50,.15);
  }

  const pool:Ring=[[-156.32,-150.31],[-156.15,-150.67],[-155.80,-150.89],[-155.44,-150.98],[-155.29,-151.42],
    [-155.03,-151.62],[-154.72,-151.52],[-154.62,-151.28],[-154.65,-150.99],[-154.31,-150.72],
    [-154.37,-150.42],[-154.68,-150.21],[-155.01,-150.25],[-155.41,-149.95],[-155.78,-149.87],[-156.14,-149.99]];
  const patio=inset(pool,1.35,[-155.29,-150.65]);
  const deck=foundation(art,patio)+.06;
  art.grade(patio,.05,'#b6a88e');
  art.prism(patio,deck-.12,.12,'#a59b85','#beaf98',[pool]);
  art.prism(pool,deck-.14,.022,'#5f969c');
  art.water(pool,0,'#4096a7',[],deck-.06);
  roofEdge(art,pool,deck+.015,'#e3d3b9',.039);
  for(let n=0;n<5;n++){
    const q=yard(art,-156.25+n*.323,-149.77-n*.042,.15);
    q.box(0,0,.186,.29,.066,deck,'#d3c5a9');
    q.box(0,-.076,.178,.064,.097,deck+.02,'#86a9a4');
    if(n%2===0){
      const [x,z]=q.at(0,.15);
      art.cylinder(x,z,.019,.277,deck,'#867e65',7);
      art.cylinder(x,z,.175,.055,deck+.224,'#e9dcc1',12,.017);
    }
  }
  for(const [x,z] of [[-156.03,-150.57],[-155.48,-150.02],[-154.72,-150.46],[-154.83,-151.30]] as MapPoint[]){
    art.box(x,z,.061,.061,.018,deck-.02,'#abd4d3',0,'accent-lamp');
    art.glow(x,z,deck+.035,1.70,4.0);
  }
  // The garden sports court and pavilion occupy the separate terrace beyond the pool.
  const court=yard(art,-155.82,-155.01,-1.33);
  const surface=court.rectangle(0,0,2.36,1.17);
  art.grade(surface,.057,'#a78b65');
  const play=court.rectangle(0,0,2.11,1.00);
  art.path([...play,play[0]],.018,.059,'#e0d4b5');
  art.path([court.at(-.58,-.5),court.at(-.58,.5)],.015,.059,'#e0d4b5');
  art.path([court.at(.58,-.5),court.at(.58,.5)],.015,.059,'#e0d4b5');
  art.path([court.at(-.58,0),court.at(.58,0)],.014,.059,'#e0d4b5');
  const net=art.floor(...court.at(0,0))+.11;
  art.beam(court.point(0,-.58,net+.075),court.point(0,.58,net+.075),.018,'#ddd5bf');
  for(const side of [-1,1]){
    const [x,z]=court.at(0,side*.57);
    art.cylinder(x,z,.016,.18,art.floor(x,z),'#646754');
  }
  yield* buildFrontage(art,[[...surface,surface[0]]],{masonry:'#a49173',cap:'#c1af8d',iron:'#4f5e51',
    base:.06,rail:.17,pitch:.76,picketSpacing:.075});
  const pavilion=yard(art,-153.58,-155.42,-.21);
  const p=pavilion.rectangle(0,0,2.57,1.86),py=foundation(art,p);
  art.prism(p,py-.08,.44,'#b5a68c','#b3b8a7');
  roofEdge(art,p,py+.38,'#d3ccb7',.055);
  yield* rooms(art,p,py+.027,{count:1,height:.29,bay:.34,tint:'#687b78',frame:'#cfc1a6'});
  yield* drawHotelGrounds(art,'taj-deccan');
}

export const hotelSiteBuilders={kakatiya,vivanta,leela,krishna,thepark,marriott,'taj-deccan':tajDeccan} satisfies Record<HotelSiteKey,(art:SiteArt)=>Generator>;
