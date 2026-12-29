import {fence,parking} from './waterfront-grounds';
import {yard} from './heritage-district-kit';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { poleLight, walls } from './hitec-facade';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import { block, curtain, gate, lettering, nightEntry, porchStrip, roof } from './streetscape-model-kit';
import { clearsIndiraWalks, distanceToWalk, indiraLoop, indiraWalks, ntrWalk, pondTrail } from './lower-tank-bund-paths';
import { cinemaBuilders } from './rtc-cinema-models';
import { buildBoatClub, buildBundGardens, buildVenkatswamyGarden } from './tank-bund-inlet';
import { buildRajivGarden } from './rajiv-garden';
import { buildReflow } from './reflow-model';
import { buildLumbiniPark } from './lumbini-park-model';
import { createLowerTankBundActivity } from './lower-tank-bund-activity';
import survey from './lower-tank-bund-survey.json';

const park=survey.park as Ring, pond=survey.pond as Ring, skating=survey.skating as Ring, grounds=survey.stadium as Ring;
const trim='#c0b5a0', railing='#69796b', pink='#dba185', terra='#a65748';

function boundary(art:SiteArt,path:Ring,color:string,height=.22,spacing=1.8) {
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i];
    const length=Math.hypot(u-x,v-z),steps=Math.max(1,Math.ceil(length/spacing));
    for(let j=0;j<steps;j++){
      const a=j/steps,b=(j+1)/steps,px=x+(u-x)*a,pz=z+(v-z)*a,qx=x+(u-x)*b,qz=z+(v-z)*b;
      const py=art.floor(px,pz),qy=art.floor(qx,qz);
      art.beam([px,py+height,pz],[qx,qy+height,qz],.026,color);
      art.beam([px,py+.05,pz],[qx,qy+.05,qz],.020,color);
      art.box(px,pz,.069,.069,height+.045,py,color);
    }
  }
}

function bench(art:SiteArt,x:number,z:number,angle:number) {
  const y=art.floor(x,z);
  const at=(u:number,v:number)=>[x+u*Math.cos(angle)+v*Math.sin(angle),z-u*Math.sin(angle)+v*Math.cos(angle)] as const;
  for(const side of [-1,1]){
    const [px,pz]=at(side*.115,0);
    art.box(px,pz,.034,.091,.075,y,'#777667',angle);
  }
  art.box(x,z,.32,.021,.027,y+.072,'#a17e57',angle);
  const [px,pz]=at(0,-.04);
  art.box(px,pz,.32,.026,.055,y+.112,'#a17e57',angle);
}

function* indiraPark(art:SiteArt) {
  art.grade(park,.021,'#647f51',[pond,skating]);
  art.water(pond,.052,'#527e77');
  const shore=[...pond,pond[0]];
  art.path(shore,.35,.078,'#8e9574');
  boundary(art,[[185.8,-99.8],[190.1,-95.8],[196.5,-91.6],[200.9,-88.3],[204.2,-85.4]],railing,.15);
  for(const [i,walk] of indiraWalks.entries()){
    art.path(walk,i===0?.63:.32,.095,'#918e72');
    art.path(walk,i===0?.51:.26,.109,i===0?'#bbad8d':'#b3a686');
    yield;
  }
  for(const walk of [indiraLoop,pondTrail]){
    for(let i=2;i<walk.length;i+=3){
      const [x,z]=walk[i],[px,pz]=walk[i-1];
      const length=Math.hypot(x-px,z-pz);
      if(length<.12)continue;
      const tx=x+(z-pz)*.44/length,tz=z-(x-px)*.44/length;
      if(!pointInPolygon(tx,tz,park)||pointInPolygon(tx,tz,pond))continue;
      poleLight(art,tx,tz,.54);
      if(i%6===2)bench(art,tx+(z-pz)*.23/length,tz-(x-px)*.23/length,Math.atan2(pz-z,x-px));
    }
  }
  yield;

  const [rx,rz]=[174.5,-115.4];
  for(let i=0;i<12;i++){
    const angle=i*2.399, radius=.38+Math.sqrt(i)*.54,x=rx+Math.cos(angle)*radius,z=rz+Math.sin(angle)*radius*.82;
    const y=art.floor(x,z);
    art.rock(x,z,.21+i%4*.115,.18+i%3*.13,y,['#978a75','#ac9d83','#827b6d'][i%3],angle);
    if(i%3===0)art.uplight(x+.31,z-.26,2,3);
  }

  const [gx,gz]=[167.5,-79.8];
  const circle=oval(gx,gz,2.55,1.47,32,-.28);
  art.grade(circle,.092,'#8a9b64');
  for(let i=0;i<circle.length;i++){
    art.path([circle[i],circle[(i+1)%circle.length]],.23,.132,
      ['#b89875','#bda684','#a2aba2','#b08a69','#d1b796','#8c998c'][Math.floor(i/3)%6]);
  }
  art.path([[166.5,-81.3],[166.6,-82.5],[164.2,-83.0]],.43,.10,'#b7ae95');
  for(const [x,z] of [[165.3,-79.9],[167.1,-79.4],[169.2,-80.3]] as Ring)
    art.rock(x,z,.35,.23,art.floor(x,z),'#9ca179',x*.4);
  yield;

  const sf=frame(skating);
  art.grade(skating,.101,'#a49f91');
  const skateTrack=oval(sf.x,sf.z,4.29,1.59,44,sf.angle);
  art.grade(skateTrack,.136,'#677f85');
  art.grade(oval(sf.x,sf.z,3.51,1.02,40,sf.angle),.166,'#bfae94');
  boundary(art,[...skating,skating[0]],'#7c8580',.17,1.1);
  for(const [x,z] of [[213.8,-100.9],[217.7,-103.8],[215,-97.3]] as Ring)poleLight(art,x,z,.82);

  const pier:Ring=[[205.5,-89.6],[207.1,-91],[207.4,-90.65],[205.77,-89.25]];
  art.grade(pier,.134,'#b7a78a');
  art.path([[206.8,-90.1],[208,-88.6],[209.4,-88.5]],.38,.111,'#b7aa88');
  for(const [x,z] of [[206.8,-90.25],[207.65,-89.2],[208.3,-88.52]] as Ring)poleLight(art,x,z,.44);

  for(const [a,b] of [[[161.7,-84.85],[162.65,-84.54]],[[206.01,-74.83],[207.07,-74.45]]] as [Ring[number],Ring[number]][]){
    gate(art,a,b,railing);
    const face=walls(art,[a,b,[b[0],b[1]+.09],[a[0],a[1]+.09]])[0];
    const y=art.floor(...a)+.48;
    face.ledge(0,1,y,y+.17,.04,'#617358');
    lettering(face,'INDIRA PARK',y+.085,'#eee6c9',.025,.5,.047);
  }
  yield;

  const random=seededRandom(41054);
  for(let i=0;i<530;i++){
    const x=157+random()*62,z=-142+random()*70;
    if(pointInPolygon(x,z,park)&&!pointInPolygon(x,z,pond)&&clearsIndiraWalks(x,z,.82)&&
      distanceToWalk(x,z,shore)>1.35&&
      Math.hypot(x-gx,z-gz)>3.25&&Math.hypot(x-rx,z-rz)>2.45){
      const height=.74+random()*1.01;
      art.tree(x,z,height,['#546e4c','#608051','#739356','#72905e'][i%4],i%15===0);
    }
    if(i%24===23)yield;
  }
}

function* snowWorld(art:SiteArt) {
  // Both gates reach the near carriageway. The hotel occupies the notch
  // between the two arms of the drive and has its own wall and entrance.
  const q=yard(art,161.63,-109.62,.57);
  const site:Ring=[[-2.95,-5.57],[10.78,-5.08],[12.82,-4.23],[13.28,-2.3],[13.17,2.7],
    [11.71,5.01],[9.68,5.98],[4.68,5.96],[-2.95,5.45],[-2.95,3.03],[3.42,3.03],[3.42,-3.03],[-2.95,-3.03]];
  art.grade(site.map(p=>q.at(...p)),.039,'#a6a18d');
  const drive:Ring=[[-3.41,-4.48],[3.46,-4.18],[4.29,-3.77],[4.66,-2.86],[4.66,2.39],[4.29,3.46],
    [3.3,4.01],[1.4,4.2],[-3.34,4.23]];
  const lane=drive.map(p=>q.at(...p));
  art.path(lane,1.09,.061,'#d6c9af');
  art.path(lane,.82,.082,'#817f75');
  const first=q.at(-2.95,-5.34),last=q.at(-2.95,5.19);
  fence(art,[first,...site.slice(0,9).map(p=>q.at(...p)),last]);
  const innerA=q.at(-2.95,-3.57),innerB=q.at(-2.95,3.31);
  fence(art,[innerB,...site.slice(9).map(p=>q.at(...p)),innerA]);
  gate(art,first,innerA,railing);
  gate(art,innerB,last,railing);
  art.path([q.at(4.66,1.14),q.at(6.61,1.14)],1.78,.094,'#d5c4a8');
  art.path([q.at(5.7,-3.33),q.at(5.7,4.89)],.48,.103,'#c6b89d');
  art.path([q.at(5.7,-3.33),q.at(11.84,-3.33),q.at(11.84,-2.22)],.52,.098,'#bdb39e');
  parking(art,...q.at(8.62,-3.99),.57,17);
  parking(art,...q.at(1.67,5.11),.57,12);
  for(const [u,v] of [[-2.38,4.96],[-1.08,4.98],[4.09,5.26],[5.11,-4.66],[6.68,5.45],[8.36,5.41],
    [11.36,4.7],[12.37,3.03],[12.45,1.45],[12.4,-.4],[12.4,-2.5],[-2.13,-5.23],[-.11,-5.05],[1.97,-4.98]]){
    art.tree(...q.at(u,v),1.16,'#54804d',u<5,'canopy');
    if(v<0||u<6)poleLight(art,...q.at(u+.21,v+.07),.56);
  }
  yield;
  const p=survey.snow[0].ring as Ring;
  const building=block(art,{p,h:1.46},'#ceccc0','#a8aba4',[-1,-.56]);
  const {front,grade:y,top}=building;
  const face=front;
  const towerRadius=.19;
  const panels=12;
  for(let i=0;i<panels;i++){
    const a=.065+i*.865/panels,b=a+.865/panels;
    const curve=(t:number)=>.09+.23*Math.sin(t*Math.PI);
    for(let row=0;row<3;row++){
      const low=y+.36+row*.30,high=low+.267;
      art.surface([face.point(a,low,curve(a)),face.point(a,high,curve(a)),face.point(b,high,curve(b)),face.point(b,low,curve(b))],
        ['#76949e','#8fa8ab','#63818d','#a6b6b4'][(i+row*3)%4],'glass');
      art.beam(face.point(a,low,curve(a)),face.point(b,low,curve(b)),.026,'#cfcec3');
    }
    art.beam(face.point(a,y+.35,curve(a)),face.point(a,top+.02,curve(a)),.027,'#d4d5ce');
  }
  for(const t of [.078,.92]){
    const [x,,z]=face.point(t,0,.26);
    art.cylinder(x,z,.16,1.55,art.floor(x,z)-.03,'#c7c5bb',14,.152);
    art.cylinder(x,z,.18,.071,top,'#a2a6a1',14);
    art.uplight(x+face.nx*.27,z+face.nz*.27,3,8);
  }
  face.ledge(.02,.98,top-.015,top+.083,.32,'#dfaa76');
  for(const s of [.048,.952]){
    face.panel(s-.035,s+.035,y+.16,top+.092,'#cb7548','solid',.079);
    face.ledge(s-.04,s+.04,top+.092,top+.147,.105,'#efd8ac');
  }
  face.ledge(.18,.82,top+.08,top+.27,.18,'#444f52');
  lettering(face,'SNOW WORLD',top+.177,'#e6f3ef',.039,.5,.192);
  nightEntry(art,face,'#d4c7b4',.53,.56,'#587c8a');
  porchStrip(art,face,.24,.94,.02,.73,'#c7c0ad',.104);
  for(const t of [.26,.87]){
    const [x,,z]=face.point(t,0,.67);
    art.tree(x,z,1.1,'#698859',true);
    poleLight(art,x+face.nx*.16,z+face.nz*.16,.49);
  }
  const [tx,,tz]=face.point(.92,0,.54);
  art.cylinder(tx,tz,towerRadius,.89,art.floor(tx,tz),'#babcb4',16,.171);
  art.cylinder(tx,tz,towerRadius+.028,.085,art.floor(tx,tz)+.85,'#c6986d',16);
  yield;
  roof(art,building,'#bfc1ba');
  for(const [i,other] of building.faces.entries()){
    if(other===face||other.length<.45)continue;
    other.ledge(.035,.965,y+1.02,top,.042,i%3===0?'#d39460':'#c0beb0');
    for(let k=.1;k<.99;k+=.30/other.length)other.panel(k,k+.014,y+.23,top,'#b0b3a9','metal',.047);
  }
}

function courtLine(art:SiteArt,x:number,z:number,w:number,d:number,angle:number,offset:number,color:string,width=.036) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const point=(u:number,v:number):Ring[number]=>[x+u*c+v*s,z-u*s+v*c];
  const corners=[point(-w/2,-d/2),point(w/2,-d/2),point(w/2,d/2),point(-w/2,d/2)];
  art.path([...corners,corners[0]],width,offset,color);
  art.path([point(-w/2,0),point(w/2,0)],width,offset,color);
}

function* ntrStadium(art:SiteArt) {
  art.grade(grounds,.046,'#b4a381');
  art.path([...ntrWalk,ntrWalk[0]],.77,.070,'#ab9a7b');
  boundary(art,[[210.4,-67],[219.8,-94.65],[236.9,-89],[227.1,-60],[212.5,-65.55]],'#8e836a',.235,1.5);
  gate(art,[211.5,-66.0],[212.7,-65.55],'#737a68');
  const sign=walls(art,[[211.4,-66],[212.7,-65.53],[212.74,-65.62],[211.44,-66.09]])[0];
  const y=art.floor(212,-65.7);
  sign.ledge(.03,.97,y+.47,y+.64,.036,'#5f6e60');
  lettering(sign,'NTR STADIUM',y+.556,'#f3e6cb',.025,.5,.043);
  const angle=.27;
  const pad:Ring=[[222.1,-90],[230.45,-87.7],[226.65,-76.1],[218.55,-78.28]];
  art.grade(pad,.095,'#ad7e64');
  for(const [x,z] of [[225.1,-87.03],[222.55,-79.35]] as Ring){
    const c=Math.cos(angle),s=Math.sin(angle);
    const points:Ring=[[-1.45,-1.11],[1.45,-1.11],[1.45,1.11],[-1.45,1.11]]
      .map(([u,v])=>[x+u*c+v*s,z-u*s+v*c]);
    art.grade(points,.116,'#68837a');
    courtLine(art,x,z,2.58,1.94,angle,.128,'#d0c6aa');
  }
  art.grade([[220.73,-88.8],[221.27,-88.65],[217.8,-77.42],[217.28,-77.58]],.102,'#c7b898');
  for(const [x,z] of [[219.3,-83.4],[221,-86.3],[218.4,-80.1],[217.7,-68.5],[227.8,-70.4],[231.46,-82.1],[229.6,-88.2]] as Ring)
    poleLight(art,x,z,1.08);
  yield;

  const random=seededRandom(1114);
  for(let i=0;i<28;i++){
    const t=.042+i/30,x=219.3+16.8*t,z=-94.5+5.7*t;
    art.tree(x,z,.69+random()*.85,'#6b8257');
    if(i%2===0)art.tree(235.5-8.6*t,-87.6+27*t,.72+random()*.77,'#658058');
  }
  for(const [x,z] of [[217.7,-71],[221.1,-72.4],[224.8,-69.7],[218.9,-75.4]] as Ring){
    art.grade(oval(x,z,.68,.41,11,angle),.06,'#bbaa88');
  }
}

function* ramakrishna(art:SiteArt) {
  const temple=block(art,{p:survey.math[0].ring as Ring,h:.83},pink,'#cf9c82',[.95,.30]);
  const {front,grade:y,top,axis}=temple;
  const angle=Math.atan2(front.nx,front.nz);
  for(const offset of [.015,.24,.58]){
    front.ledge(.01,.99,y+offset,y+offset+.062,.057,offset===.015?trim:terra);
  }
  const [x,,z]=front.point(.5,0,.053);
  art.arch(x,z,y+.128,1.08,.585,angle,terra,false);
  const [ax,,az]=front.point(.5,0,.064);
  art.arch(ax,az,y+.133,.83,.453,angle,'#f0bd9e',false);
  const [dx,,dz]=front.point(.5,0,.074);
  art.arch(dx,dz,y+.133,.62,.38,angle,'#483a35',false);
  const [lx,,lz]=front.point(.5,0,.081);
  art.arch(lx,lz,y+.16,.54,.295,angle,'#b99465',false,'window-light');
  for(const t of [.10,.23,.77,.90]){
    const [px,,pz]=front.point(t,0,.23);
    art.cylinder(px,pz,.069,.58,y+.095,'#e3bc98',10,.06);
    art.cylinder(px,pz,.09,.052,y+.64,'#eed1ac',10);
    art.cylinder(px,pz,.094,.043,y+.075,terra,10);
  }
  front.ledge(.025,.975,y+.677,y+.762,.29,terra);
  front.ledge(.04,.96,y+.735,y+.78,.31,'#e0ad8c');
  for(let i=0;i<4;i++)front.ledge(.19-i*.021,.81+i*.021,y+.104-.026*i,y+.131-.026*i,.31+.088*i,trim);
  for(const t of [.169,.831]){
    const [px,,pz]=front.point(t,0,-.34);
    art.box(px,pz,.64,.62,.255,top-.024,pink,axis.angle);
    art.box(px,pz,.69,.67,.083,top+.208,terra,axis.angle);
    art.cylinder(px,pz,.282,.12,top+.29,'#e2ad8e',12);
    art.dome(px,pz,.302,.245,top+.41,'#dec0a2');
    art.cylinder(px,pz,.027,.104,top+.655,'#b28861',8,.009);
    for(const delta of [-.12,.12]){
      const [bx,,bz]=front.point(t+delta/front.length,0,-.034);
      art.arch(bx,bz,top+.033,.109,.166,angle,'#8c5747');
    }
  }
  roof(art,temple,terra,false);
  porchStrip(art,front,.07,.94,.26,1.31,'#b7a895',.109);
  for(let row=0;row<7;row++)for(let col=0;col<16;col++){
    const [x,,z]=front.point(.08+col*.054,0,.54+row*.103);
    if((row+col)%2===0)art.box(x,z,.147,.074,.009,art.floor(x,z)+.111,'#d4c0a6',axis.angle);
  }
  for(const t of [.06,.95]){
    const [px,,pz]=front.point(t,0,.61);
    art.uplight(px,pz,3,7);
    const [tx,,tz]=front.point(t,0,1.05);
    art.tree(tx,tz,.92,'#69875c',true);
  }
  yield;

  for(const [index,part] of survey.math.slice(1).entries()){
    const p=part.ring as Ring;
    const building=block(art,{p,h:[.70,1.05,1.47,.97][index]},['#d1b7a0','#cdb79f','#c7af98','#d3bfa8'][index],'#b3aa96',[.85,.3]);
    yield* curtain(building,index<1?2:3,{band:'punched',pitch:.36,colors:['#638084','#748989','#849796'],frame:'#ddc8a9'},.24);
    nightEntry(art,building.front,'#bb927a',.27,.53);
    roof(art,building,'#b5977e');
    yield;
  }
  for(const [x,z] of [[176.3,-71.4],[177.5,-69.3],[178.0,-67.2],[179.2,-65.3],[181.05,-68.9]] as Ring)
    poleLight(art,x,z,.47);
}

export const lowerTankBundBuilders={
  'lower-tank-bund:lumbini':buildLumbiniPark,
  'lower-tank-bund:club':buildBoatClub,
  'lower-tank-bund:bund':buildBundGardens,
  'lower-tank-bund:point':buildVenkatswamyGarden,
  'lower-tank-bund:rajiv':buildRajivGarden,
  'lower-tank-bund:reflow':buildReflow,
  'lower-tank-bund:park':indiraPark,
  'lower-tank-bund:snow':snowWorld,
  'lower-tank-bund:stadium':ntrStadium,
  'lower-tank-bund:math':ramakrishna,
  ...cinemaBuilders,
};
export { createLowerTankBundActivity };
